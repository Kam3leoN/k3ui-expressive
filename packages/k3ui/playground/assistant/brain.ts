/**
 * Doc assistant brain — Gemini (native) or Groq (OpenAI-compatible) + tools.
 */
import {
  getAssistantConfig,
  GEMINI_API,
  GROQ_API,
  geminiHeaders,
  canRunAssistant,
  parseProviderError,
  sanitizeApiKey,
  type LlmProvider,
} from './config.js';
import {
  ASSISTANT_TOOLS,
  runAssistantTool,
  type ToolOutcome,
  type TranslateFn,
} from './tools.js';
import { runLocalTurn } from './local.js';

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export type ChatMsg =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string; tool_calls?: ToolCall[] }
  | { role: 'tool'; content: string; tool_call_id: string; name?: string };

export interface RunHooks {
  onDelta?: (text: string) => void;
  onToolStart?: (name: string) => void;
  onToolEnd?: (name: string, outcome: ToolOutcome) => void;
  signal?: AbortSignal;
}

const SYSTEM = `You are the K3ui documentation assistant for the Material 3 Expressive playground (packages k3ui + k3ux).

You help developers search components, open the right doc page, explain design tokens, and suggest official Usage markup.

Rules:
- Prefer tools over guessing: search_docs before inventing page ids; suggest_markup for HTML/JS; explain_token for spacing/elevation/shape/type/motion/layout.
- When the user asks to open or show a component, call open_page after you know the correct pageId.
- Answers: short (1–4 sentences) in the user's language (French or English). Use bullet lists only when listing several options.
- Never invent CSS pixel values — point to --k3-sys-spacing-* / --k3-layout-gutter.
- Never invent custom element APIs — use get_page_specs or suggest_markup.
- Markup must match Usage snippets (data-k3-icon, K3UI.init, etc.).
- If a tool fails, say so briefly and suggest one next step.
- Do not mention internal tool names unless useful.`;

type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args?: Record<string, unknown> } }
  | {
      functionResponse: {
        name: string;
        response: Record<string, unknown>;
      };
    };

interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

const GEMINI_TOOLS = [
  {
    functionDeclarations: ASSISTANT_TOOLS.map((t) => ({
      name: t.function.name,
      description: t.function.description,
      parameters: t.function.parameters,
    })),
  },
];

function friendlyCode(provider: LlmProvider, code: string): string {
  if (code === 'credits_depleted') {
    return provider === 'gemini'
      ? 'Gemini prepaid credits are empty (HTTP 402). Create a Free-tier project without billing at aistudio.google.com/projects, or buy credits — paid projects do not fall back to free. Or switch provider to Groq (free).'
      : 'Provider credits exhausted. Retry later or pick another provider.';
  }
  if (code === 'invalid_key') {
    return provider === 'gemini'
      ? 'Invalid Gemini API key. AI Studio → key details → Copy key (AIza… or AQ.…).'
      : 'Invalid Groq API key. Check console.groq.com/keys.';
  }
  if (code === 'model_not_found') {
    return 'Model not found. Pick another model in Settings.';
  }
  if (code === 'rate_limit') {
    return 'Rate limit reached. Retry in a moment.';
  }
  if (code === 'server') {
    return 'The AI provider is having issues. Retry shortly.';
  }
  return code.startsWith('http_') ? `API error (${code})` : code;
}

function friendlyHttp(
  provider: LlmProvider,
  status: number,
  body: string,
): string {
  return friendlyCode(provider, parseProviderError(provider, status, body));
}

function contextNote(): string {
  const hash = location.hash.replace(/^#\/?/, '') || 'home';
  const locale =
    (window as Window & { K3UI?: { i18n?: { locale?: string } } }).K3UI?.i18n
      ?.locale || document.documentElement.lang || 'en';
  return `Current playground page: #/${hash}. UI locale: ${locale}. Catalog covers k3ui (core) and k3ux (animations / media).`;
}

function toGeminiContents(messages: ChatMsg[]): GeminiContent[] {
  const out: GeminiContent[] = [];
  for (const m of messages) {
    if (m.role === 'system') continue;
    if (m.role === 'user') {
      out.push({ role: 'user', parts: [{ text: m.content || '' }] });
      continue;
    }
    if (m.role === 'assistant') {
      const parts: GeminiPart[] = [];
      if (m.content) parts.push({ text: m.content });
      if (m.tool_calls?.length) {
        for (const tc of m.tool_calls) {
          let args: Record<string, unknown> = {};
          try {
            args = JSON.parse(tc.function.arguments || '{}') as Record<
              string,
              unknown
            >;
          } catch {
            args = {};
          }
          parts.push({ functionCall: { name: tc.function.name, args } });
        }
      }
      if (!parts.length) parts.push({ text: '' });
      out.push({ role: 'model', parts });
      continue;
    }
    if (m.role === 'tool') {
      let response: Record<string, unknown> = { result: m.content };
      try {
        response = { result: JSON.parse(m.content) };
      } catch {
        response = { result: m.content };
      }
      out.push({
        role: 'user',
        parts: [
          {
            functionResponse: {
              name: m.name || 'tool',
              response,
            },
          },
        ],
      });
    }
  }
  return out;
}

interface StreamResult {
  content: string;
  toolCalls: ToolCall[];
}

async function streamGemini(
  messages: ChatMsg[],
  hooks: RunHooks,
): Promise<StreamResult> {
  const { key, model } = getAssistantConfig();
  const cleanKey = sanitizeApiKey(key);
  if (!cleanKey) throw new Error('NO_KEY');

  const url = `${GEMINI_API}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
  const res = await fetch(url, {
    method: 'POST',
    headers: geminiHeaders(cleanKey),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: `${SYSTEM}\n\nContext: ${contextNote()}` }],
      },
      contents: toGeminiContents(messages),
      tools: GEMINI_TOOLS,
      toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
      generationConfig: { temperature: 0.3, maxOutputTokens: 900 },
    }),
    signal: hooks.signal,
  });
  if (!res.ok) throw new Error(friendlyHttp('gemini', res.status, await res.text()));
  if (!res.body) throw new Error('Empty response from Gemini.');

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let content = '';
  const calls: ToolCall[] = [];
  let callSeq = 0;

  const ingestJson = (raw: string) => {
    let j: {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
            functionCall?: {
              name?: string;
              args?: Record<string, unknown>;
            };
          }>;
        };
      }>;
      error?: { message?: string; code?: number };
    };
    try {
      j = JSON.parse(raw) as typeof j;
    } catch {
      return;
    }
    if (j.error?.message) {
      throw new Error(
        friendlyHttp('gemini', j.error.code || 400, JSON.stringify(j)),
      );
    }
    const parts = j.candidates?.[0]?.content?.parts;
    if (!parts) return;
    for (const p of parts) {
      if (typeof p.text === 'string' && p.text) {
        content += p.text;
        hooks.onDelta?.(p.text);
      }
      if (p.functionCall?.name) {
        callSeq += 1;
        calls.push({
          id: `call_${callSeq}`,
          type: 'function',
          function: {
            name: p.functionCall.name,
            arguments: JSON.stringify(p.functionCall.args || {}),
          },
        });
      }
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let sep: number;
    while ((sep = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, sep).replace(/\r$/, '');
      buf = buf.slice(sep + 1);
      if (!line || line.startsWith(':')) continue;
      if (line.startsWith('data:')) {
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        ingestJson(data);
      } else if (line.startsWith('{') || line.startsWith('[')) {
        ingestJson(line);
      }
    }
  }
  if (buf.trim()) {
    const leftover = buf.trim().replace(/^data:\s*/, '');
    if (leftover && leftover !== '[DONE]') ingestJson(leftover);
  }
  return { content, toolCalls: calls };
}

async function streamGroq(
  messages: ChatMsg[],
  hooks: RunHooks,
): Promise<StreamResult> {
  const { key, model } = getAssistantConfig();
  const cleanKey = sanitizeApiKey(key);
  if (!cleanKey) throw new Error('NO_KEY');

  const payloadMsgs: ChatMsg[] = [
    { role: 'system', content: SYSTEM },
    { role: 'system', content: `Context: ${contextNote()}` },
    ...messages,
  ];

  const res = await fetch(`${GROQ_API}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cleanKey}`,
    },
    body: JSON.stringify({
      model,
      messages: payloadMsgs,
      tools: ASSISTANT_TOOLS,
      tool_choice: 'auto',
      temperature: 0.3,
      max_tokens: 900,
      stream: true,
    }),
    signal: hooks.signal,
  });
  if (!res.ok) throw new Error(friendlyHttp('groq', res.status, await res.text()));
  if (!res.body) throw new Error('Empty response from Groq.');

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let content = '';
  const calls: Record<number, { id: string; name: string; args: string }> = {};

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      let j: {
        choices?: Array<{
          delta?: {
            content?: string;
            tool_calls?: Array<{
              index?: number;
              id?: string;
              function?: { name?: string; arguments?: string };
            }>;
          };
        }>;
      };
      try {
        j = JSON.parse(data) as typeof j;
      } catch {
        continue;
      }
      const d = j.choices?.[0]?.delta;
      if (!d) continue;
      if (typeof d.content === 'string' && d.content) {
        content += d.content;
        hooks.onDelta?.(d.content);
      }
      if (Array.isArray(d.tool_calls)) {
        for (const tc of d.tool_calls) {
          const i = typeof tc.index === 'number' ? tc.index : 0;
          if (!calls[i]) calls[i] = { id: '', name: '', args: '' };
          if (tc.id) calls[i]!.id = tc.id;
          if (tc.function?.name) calls[i]!.name += tc.function.name;
          if (tc.function?.arguments) calls[i]!.args += tc.function.arguments;
        }
      }
    }
  }

  const toolCalls: ToolCall[] = Object.entries(calls)
    .filter(([, v]) => v.name)
    .map(([i, v]) => ({
      id: v.id || `call_${i}`,
      type: 'function' as const,
      function: { name: v.name, arguments: v.args || '{}' },
    }));
  return { content, toolCalls };
}

async function streamOnce(
  messages: ChatMsg[],
  hooks: RunHooks,
): Promise<StreamResult> {
  const { provider } = getAssistantConfig();
  return provider === 'groq'
    ? streamGroq(messages, hooks)
    : streamGemini(messages, hooks);
}

export async function runAssistantTurn(
  history: ChatMsg[],
  user: string,
  t: TranslateFn,
  hooks: RunHooks = {},
): Promise<{ reply: string; messages: ChatMsg[] }> {
  if (!canRunAssistant()) throw new Error('NO_KEY');

  const { provider } = getAssistantConfig();
  if (provider === 'local') {
    return runLocalTurn(history, user, t, hooks);
  }

  const messages: ChatMsg[] = [
    ...history.slice(-12),
    { role: 'user', content: user },
  ];

  let reply = '';
  for (let round = 0; round < 4; round++) {
    const { content, toolCalls } = await streamOnce(messages, hooks);
    if (content) reply += content;
    if (!toolCalls.length) {
      messages.push({ role: 'assistant', content });
      return { reply, messages };
    }
    messages.push({ role: 'assistant', content, tool_calls: toolCalls });
    for (const tc of toolCalls) {
      hooks.onToolStart?.(tc.function.name);
      const outcome = await runAssistantTool(
        tc.function.name,
        tc.function.arguments,
        t,
      );
      hooks.onToolEnd?.(tc.function.name, outcome);
      messages.push({
        role: 'tool',
        tool_call_id: tc.id,
        name: tc.function.name,
        content: outcome.text,
      });
    }
  }
  if (!reply) {
    reply = t(
      'playground.assistant.loopFail',
      'I could not finish that request. Please try again.',
    );
  }
  return { reply, messages };
}

export function slimHistory(messages: ChatMsg[]): ChatMsg[] {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => {
      if (m.role !== 'assistant') return m;
      return {
        role: 'assistant' as const,
        content: (m as { content: string }).content || '',
      };
    })
    .filter((m) => m.role === 'user' || !!(m as { content?: string }).content)
    .slice(-10);
}
