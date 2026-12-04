/**
 * Playground doc assistant — BYOK LLM config + free local mode.
 * Default: local (no key, catalog tools only).
 * Optional: Groq / Gemini with the visitor's own key.
 */

const KEY_STORE = 'k3ui.doc.assistant.llm.key';
const MODEL_STORE = 'k3ui.doc.assistant.llm.model';
const PROVIDER_STORE = 'k3ui.doc.assistant.llm.provider';
const MIGRATED_LOCAL = 'k3ui.doc.assistant.llm.migrated-local-v1';
const LEGACY_GROQ_KEY = 'k3ui.doc.assistant.groq.key';
const LEGACY_GROQ_MODEL = 'k3ui.doc.assistant.groq.model';

export type LlmProvider = 'local' | 'gemini' | 'groq';

export const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta';
export const GROQ_API = 'https://api.groq.com/openai/v1';

/** @deprecated */
export const LLM_API = GEMINI_API;

export const GEMINI_MODELS: readonly [string, string][] = [
  ['gemini-2.5-flash', 'Gemini 2.5 Flash'],
  ['gemini-2.0-flash', 'Gemini 2.0 Flash'],
  ['gemini-2.5-flash-lite', 'Gemini 2.5 Flash-Lite'],
  ['gemini-flash-latest', 'Gemini Flash (latest)'],
] as const;

export const GROQ_MODELS: readonly [string, string][] = [
  ['llama-3.3-70b-versatile', 'Llama 3.3 70B'],
  ['llama-3.1-8b-instant', 'Llama 3.1 8B'],
  ['openai/gpt-oss-20b', 'GPT-OSS 20B'],
  ['qwen/qwen3-32b', 'Qwen3 32B'],
] as const;

export const LOCAL_MODELS: readonly [string, string][] = [
  ['local-catalog', 'Catalog tools (offline)'],
] as const;

export const LLM_MODELS = LOCAL_MODELS;

export const DEFAULT_PROVIDER: LlmProvider = 'local';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
export const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
export const DEFAULT_LOCAL_MODEL = 'local-catalog';
export const DEFAULT_LLM_MODEL = DEFAULT_LOCAL_MODEL;

export interface AssistantConfig {
  key: string;
  model: string;
  provider: LlmProvider;
}

/** Strip paste noise (quotes, Bearer, whitespace / zero-width). */
export function sanitizeApiKey(raw: string): string {
  return String(raw || '')
    .replace(/^\uFEFF/, '')
    .replace(/^["'\s]+|["'\s]+$/g, '')
    .replace(/^Bearer\s+/i, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '')
    .trim();
}

function modelsFor(provider: LlmProvider): readonly [string, string][] {
  if (provider === 'groq') return GROQ_MODELS;
  if (provider === 'gemini') return GEMINI_MODELS;
  return LOCAL_MODELS;
}

function defaultModel(provider: LlmProvider): string {
  if (provider === 'groq') return DEFAULT_GROQ_MODEL;
  if (provider === 'gemini') return DEFAULT_GEMINI_MODEL;
  return DEFAULT_LOCAL_MODEL;
}

function migrateLegacyStores(): void {
  try {
    /* One-shot: previous Groq/Gemini defaults → free local (no payment). */
    if (!localStorage.getItem(MIGRATED_LOCAL)) {
      localStorage.setItem(PROVIDER_STORE, 'local');
      localStorage.setItem(MODEL_STORE, DEFAULT_LOCAL_MODEL);
      localStorage.setItem(MIGRATED_LOCAL, '1');
    }
    if (!localStorage.getItem(KEY_STORE)) {
      const old = localStorage.getItem(LEGACY_GROQ_KEY);
      if (old) {
        localStorage.setItem(KEY_STORE, sanitizeApiKey(old));
      }
      localStorage.removeItem(LEGACY_GROQ_KEY);
    }
    localStorage.removeItem(LEGACY_GROQ_MODEL);
  } catch {
    /* private mode */
  }
}

export function getAssistantConfig(): AssistantConfig {
  migrateLegacyStores();
  let key = '';
  let model = DEFAULT_LOCAL_MODEL;
  let provider: LlmProvider = DEFAULT_PROVIDER;
  try {
    key = sanitizeApiKey(localStorage.getItem(KEY_STORE) || '');
    const p = localStorage.getItem(PROVIDER_STORE);
    if (p === 'gemini' || p === 'groq' || p === 'local') provider = p;
    model = localStorage.getItem(MODEL_STORE) || defaultModel(provider);
  } catch {
    /* private mode */
  }
  if (!modelsFor(provider).some(([id]) => id === model)) {
    model = defaultModel(provider);
  }
  return { key, model, provider };
}

export function saveAssistantConfig(
  partial: Partial<AssistantConfig>,
): void {
  try {
    if (partial.provider) {
      localStorage.setItem(PROVIDER_STORE, partial.provider);
      localStorage.setItem(MIGRATED_LOCAL, '1');
    }
    if (partial.key !== undefined) {
      const clean = sanitizeApiKey(partial.key);
      if (clean) localStorage.setItem(KEY_STORE, clean);
      else localStorage.removeItem(KEY_STORE);
      localStorage.removeItem(LEGACY_GROQ_KEY);
    }
    if (partial.model) {
      localStorage.setItem(MODEL_STORE, partial.model);
      localStorage.removeItem(LEGACY_GROQ_MODEL);
    }
  } catch {
    /* ignore */
  }
}

/** Cloud providers need a key; local never does. */
export const hasAssistantKey = (): boolean => {
  const { provider, key } = getAssistantConfig();
  return provider === 'local' ? true : !!key;
};

export const canRunAssistant = hasAssistantKey;

export function geminiHeaders(key: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'x-goog-api-key': sanitizeApiKey(key),
  };
}

export function parseProviderError(
  _provider: LlmProvider,
  status: number,
  body: string,
): string {
  let detail = '';
  try {
    detail =
      (JSON.parse(body) as { error?: { message?: string } })?.error?.message ||
      '';
  } catch {
    detail = body.slice(0, 180);
  }
  if (status === 402 || /prepayment|credits are depleted/i.test(detail)) {
    return 'credits_depleted';
  }
  if (
    (status === 400 || status === 401 || status === 403) &&
    (/api key|auth key|invalid|please pass/i.test(detail) || !detail)
  ) {
    return 'invalid_key';
  }
  if (status === 401 || status === 403) return 'invalid_key';
  if (status === 404) return 'model_not_found';
  if (status === 429) return 'rate_limit';
  if (status >= 500) return 'server';
  return detail ? `http_${status}:${detail}` : `http_${status}`;
}

export async function testLlmKey(
  key: string,
  model?: string,
  provider?: LlmProvider,
): Promise<{ ok: boolean; message: string }> {
  const cfg = getAssistantConfig();
  const prov = provider || cfg.provider;
  if (prov === 'local') {
    return { ok: true, message: 'local' };
  }
  const trimmed = sanitizeApiKey(key);
  if (!trimmed) return { ok: false, message: 'empty' };
  if (trimmed.length < 20) return { ok: false, message: 'too_short' };
  const mod = model || cfg.model || defaultModel(prov);
  try {
    if (prov === 'groq') {
      const r = await fetch(`${GROQ_API}/models`, {
        headers: { Authorization: `Bearer ${trimmed}` },
      });
      if (!r.ok) {
        return {
          ok: false,
          message: parseProviderError(prov, r.status, await r.text()),
        };
      }
      const j = (await r.json().catch(() => ({}))) as { data?: unknown[] };
      const n = Array.isArray(j?.data) ? j.data.length : 0;
      return { ok: true, message: String(n) };
    }
    const r = await fetch(
      `${GEMINI_API}/models/${encodeURIComponent(mod)}:generateContent`,
      {
        method: 'POST',
        headers: geminiHeaders(trimmed),
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
          generationConfig: { maxOutputTokens: 8, temperature: 0 },
        }),
      },
    );
    if (!r.ok) {
      return {
        ok: false,
        message: parseProviderError(prov, r.status, await r.text()),
      };
    }
    return { ok: true, message: '1' };
  } catch {
    return { ok: false, message: 'network' };
  }
}

/** @deprecated */
export const testGroqKey = testLlmKey;
export {
  modelsFor as modelsForProvider,
  defaultModel as defaultModelForProvider,
};
