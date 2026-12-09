/**
 * Free local doc assistant — no API key, no network.
 * Matches intent → catalog tools → short FR/EN reply.
 */
import { resolveAssistantPageId } from '../catalog.js';
import {
  runAssistantTool,
  type ToolOutcome,
  type TranslateFn,
} from './tools.js';
import type { ChatMsg, RunHooks } from './brain.js';
import { looksLikeQuestion, smallTalk } from './knowledge.js';

export type LocalPlan = {
  tools: Array<{ name: string; args: Record<string, unknown> }>;
  replyKey: string;
};

function isFr(t: TranslateFn): boolean {
  const lang = document.documentElement.lang || '';
  if (lang.startsWith('fr')) return true;
  if (lang.startsWith('en')) return false;
  const sample = t('playground.assistant.title', 'Assistant');
  return /assistant/i.test(sample) ? false : true;
}

function stripNoise(q: string): string {
  /* Keep k3-* / k3ux-* tags intact for page resolve. */
  const tags = [...q.matchAll(/\bk3(?:ux)?-[a-z0-9-]+\b/gi)].map((m) => m[0]!);
  let rest = q.replace(/\bk3(?:ux)?-[a-z0-9-]+\b/gi, ' ');
  rest = rest
    .replace(
      /\b(comment|utiliser|use|how|to|the|le|la|les|un|une|du|de|des|pour|with|avec|quoi|c'est|c’est|what|is|ouvre|open|montre|show|page|markup|snippet|usage|propose|suggest|liste|list|composants?|components?|animation|please|svp)\b/gi,
      ' ',
    )
    .replace(/[?!.,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return [...tags, rest].filter(Boolean).join(' ').trim();
}

/** Hub keyword → page id (checked before CE tags). */
function extractHubHint(q: string): string | null {
  if (/\b(home|accueil|hub)\b/i.test(q)) return 'home';
  if (
    /\b(quick[\s-]?start|getting[\s-]?started|d[eé]marrage|start)\b/i.test(q)
  ) {
    return 'quick-start';
  }
  if (/\b(pack[\s-]?builder|pack|builder)\b/i.test(q)) return 'pack';
  if (
    /\b(showcase|demos?|exemples?|examples?|motifs?)\b/i.test(q)
  ) {
    return 'showcase';
  }
  if (/\b(sponsors?|partenaires?)\b/i.test(q)) return 'sponsors';
  if (/\b(overview|aper[cç]u)\b/i.test(q)) return 'overview';
  if (/\b(browsers?|navigateurs?)\b/i.test(q)) return 'browsers';
  return null;
}

/** Best page id guess from a free-form question. */
function extractPageHint(q: string): string | null {
  const hub = extractHubHint(q);
  if (hub) return hub;
  const tag = q.match(/\bk3(?:ux)?-[a-z0-9-]+\b/i)?.[0];
  if (tag) {
    const id = resolveAssistantPageId(tag);
    if (id) return id;
  }
  const cleaned = stripNoise(q);
  if (cleaned) {
    const id =
      resolveAssistantPageId(cleaned) ||
      resolveAssistantPageId(cleaned.replace(/\s+/g, '-'));
    if (id) return id;
  }
  return resolveAssistantPageId(q);
}

function extractTokenQuery(q: string): string | null {
  const m =
    q.match(
      /\b(space\d+|level\d+|space\d*00|headline-?\w*|body-?\w*|label-?\w*|title-?\w*|corner-?\w*|duration-?\w*|layout|spacing|elevation|shape|typography|motion|grid|gutter)\b/i,
    ) || q.match(/\b(\d+)\s*dp\b/i);
  return m ? m[1]! : null;
}

function wantsOpen(q: string): boolean {
  return /\b(ouvre|ouvrir|open|montre|show|navigate|va\s+sur|go\s+to)\b/i.test(q);
}

function wantsMarkup(q: string): boolean {
  return /\b(markup|snippet|usage|html|exemple|example|comment\s+utiliser|how\s+(do\s+i\s+)?use|propose|suggest|code)\b/i.test(
    q,
  );
}

function wantsList(q: string): boolean {
  return /\b(liste|list|tous|all|catalogue|catalog)\b/i.test(q);
}

function wantsSpecs(q: string): boolean {
  return /\b(specs?|api|props?|attributs?|events?|méthodes?|methods?)\b/i.test(q);
}

function productFilter(q: string): 'k3ui' | 'k3ux' | 'all' {
  if (/\b(k3ux|animation|animations|media)\b/i.test(q)) return 'k3ux';
  if (/\b(k3ui|core)\b/i.test(q)) return 'k3ui';
  return 'all';
}

/** Exported for unit tests. */
export function planLocalTurn(user: string): LocalPlan {
  const q = user.trim();
  if (smallTalk(q)) return { tools: [], replyKey: 'talk' };
  const token = extractTokenQuery(q);
  if (token || /\b(token|spacing|elevation|shape|typography|motion|layout|gutter)\b/i.test(q)) {
    return {
      tools: [
        {
          name: 'explain_token',
          args: { query: token || stripNoise(q) || 'spacing' },
        },
      ],
      replyKey: 'token',
    };
  }

  if (wantsList(q)) {
    return {
      tools: [
        {
          name: 'list_components',
          args: { product: productFilter(q) },
        },
      ],
      replyKey: 'list',
    };
  }

  const query = stripNoise(q) || q;
  const resolved = extractPageHint(q);

  if (wantsOpen(q)) {
    if (resolved) {
      return {
        tools: [{ name: 'open_page', args: { pageId: resolved } }],
        replyKey: 'open',
      };
    }
    return {
      tools: [
        { name: 'search_docs', args: { query, limit: 5 } },
        { name: 'open_page', args: { pageId: '__first_hit__' } },
      ],
      replyKey: 'open',
    };
  }

  if (wantsMarkup(q) || wantsSpecs(q)) {
    const tools: LocalPlan['tools'] = [];
    if (!resolved) {
      tools.push({ name: 'search_docs', args: { query, limit: 5 } });
    }
    const pageId = resolved || '__search__';
    if (wantsMarkup(q)) {
      tools.push({
        name: 'suggest_markup',
        args: { pageId },
      });
    }
    if (wantsSpecs(q)) {
      tools.push({ name: 'get_page_specs', args: { pageId } });
    }
    return { tools, replyKey: wantsMarkup(q) ? 'markup' : 'specs' };
  }

  /* Bare tag / hub page / component name → open the page. */
  if (
    resolved &&
    (extractHubHint(q) != null ||
      /^k3(?:ux)?-/i.test(q.trim()) ||
      q.trim() === resolved)
  ) {
    return {
      tools: [{ name: 'open_page', args: { pageId: resolved } }],
      replyKey: 'open',
    };
  }

  /* Free-form question → knowledge base first, catalog hits as backup. */
  if (looksLikeQuestion(q)) {
    return {
      tools: [
        { name: 'answer_question', args: { question: q } },
        { name: 'search_docs', args: { query, limit: 5 } },
      ],
      replyKey: 'answer',
    };
  }

  return {
    tools: [{ name: 'search_docs', args: { query, limit: 8 } }],
    replyKey: 'search',
  };
}

type AnswerPayload = {
  answer: string | null;
  title?: string;
  href?: string;
  confidence?: 'high' | 'low';
  related?: Array<{ title: string; href?: string }>;
  suggestions?: Array<{ title: string; href?: string }>;
};

function parseAnswer(text: string): AnswerPayload | null {
  try {
    return JSON.parse(text) as AnswerPayload;
  } catch {
    return null;
  }
}

function hasSearchHits(text: string): boolean {
  try {
    const hits = JSON.parse(text) as unknown[];
    return Array.isArray(hits) && hits.length > 0;
  } catch {
    return false;
  }
}

/** Knowledge-base answer → chat text (link + "see also"). */
function formatAnswerReply(p: AnswerPayload, fr: boolean): string {
  const parts: string[] = [];
  if (p.confidence === 'low') {
    parts.push(
      fr
        ? 'Je ne suis pas certain, mais voici ce que j’ai trouvé :'
        : 'Not 100% sure, but here’s what I found:',
    );
  }
  parts.push(p.answer || '');
  if (p.href) {
    parts.push(`${fr ? 'En savoir plus' : 'Learn more'} → ${p.href}`);
  }
  const related = (p.related || []).filter((r) => r.href && r.href !== p.href);
  if (related.length) {
    parts.push(
      `${fr ? 'Voir aussi' : 'See also'} : ${related
        .slice(0, 2)
        .map((r) => `${r.title} (${r.href})`)
        .join(' · ')}`,
    );
  }
  return parts.filter(Boolean).join('\n\n');
}

/** Nothing found anywhere — guide the visitor instead of an error. */
function formatNoAnswer(p: AnswerPayload | null, fr: boolean): string {
  const near = (p?.suggestions || []).filter((s) => s.href);
  const head = fr
    ? 'Je n’ai pas encore la réponse à cette question.'
    : 'I don’t have an answer to that yet.';
  const tips = fr
    ? 'Essayez un nom de composant (« bouton », « dialog »), « liste », ou reformulez en quelques mots.'
    : 'Try a component name (“button”, “dialog”), “list”, or rephrase in a few words.';
  if (!near.length) return `${head}\n${tips}`;
  return (
    `${head} ${fr ? 'Peut-être :' : 'Maybe:'}\n` +
    near.map((s, i) => `${i + 1}. ${s.title} → ${s.href}`).join('\n') +
    `\n${tips}`
  );
}

function firstHitId(searchText: string): string | null {
  try {
    const hits = JSON.parse(searchText) as Array<{ id?: string }>;
    return Array.isArray(hits) && hits[0]?.id ? hits[0]!.id! : null;
  } catch {
    return null;
  }
}

function formatSearchReply(
  text: string,
  fr: boolean,
  t: TranslateFn,
): string {
  try {
    const hits = JSON.parse(text) as Array<{
      id: string;
      title: string;
      href: string;
      blurb?: string;
    }>;
    if (!Array.isArray(hits) || !hits.length) {
      return fr
        ? 'Aucun résultat dans le catalogue. Essayez un autre mot-clé.'
        : 'No catalog matches. Try another keyword.';
    }
    const lines = hits.slice(0, 6).map((h, i) => {
      const title = h.title || t(`doc.${h.id}.title`, h.id);
      return `${i + 1}. ${title} → ${h.href}`;
    });
    return (
      (fr ? 'Voici ce que j’ai trouvé :' : 'Here’s what I found:') +
      '\n' +
      lines.join('\n')
    );
  } catch {
    return text;
  }
}

function formatTokenReply(text: string, fr: boolean, ok: boolean): string {
  if (!ok) {
    return fr
      ? `${text}\nAstuce : space200, level2, layout, elevation…`
      : `${text}\nTip: space200, level2, layout, elevation…`;
  }
  try {
    const j = JSON.parse(text) as Record<string, unknown>;
    if (j.css && j.token) {
      return fr
        ? `Token ${j.token} → ${j.css}${j.dp != null ? ` (${j.dp} dp)` : ''}. Préférez --k3-sys-* / --k3-layout-gutter aux px hardcodés.`
        : `Token ${j.token} → ${j.css}${j.dp != null ? ` (${j.dp} dp)` : ''}. Prefer --k3-sys-* / --k3-layout-gutter over hardcoded px.`;
    }
    if (j.category) {
      return fr
        ? `Catégorie ${j.category} — voir le résultat outil / pages Styles.`
        : `Category ${j.category} — see the tool result / Styles pages.`;
    }
    return text.slice(0, 500);
  } catch {
    return text.slice(0, 500);
  }
}

function formatMarkupReply(
  text: string,
  fr: boolean,
  pageId: string,
  ok: boolean,
): string {
  if (!ok) {
    return fr
      ? `Pas de snippet Usage pour « ${pageId} ». Ouvrez la page doc ou reformulez.`
      : `No Usage snippet for “${pageId}”. Open the doc page or rephrase.`;
  }
  try {
    const j = JSON.parse(text) as { html?: string; pageId?: string };
    const html = (j.html || '').trim();
    const head = fr
      ? `Snippet Usage officiel pour ${j.pageId || pageId} :`
      : `Official Usage snippet for ${j.pageId || pageId}:`;
    return html ? `${head}\n\n${html}` : head;
  } catch {
    return text.slice(0, 1200);
  }
}

/**
 * Run one local turn (tools + formatted reply). Streams reply via onDelta.
 */
export async function runLocalTurn(
  history: ChatMsg[],
  user: string,
  t: TranslateFn,
  hooks: RunHooks = {},
): Promise<{ reply: string; messages: ChatMsg[] }> {
  const fr = isFr(t);
  const plan = planLocalTurn(user);
  const messages: ChatMsg[] = [
    ...history.slice(-12),
    { role: 'user', content: user },
  ];

  let searchText = '';
  let lastPageId = '';
  let markupText = '';
  let markupOk = false;
  let tokenText = '';
  let tokenOk = false;
  let listText = '';
  let openText = '';
  let answerText = '';
  let answerOk = false;

  for (const step of plan.tools) {
    let args = { ...step.args };
    if (args.pageId === '__first_hit__' || args.pageId === '__search__') {
      const id = firstHitId(searchText);
      if (!id) {
        hooks.onToolStart?.(step.name);
        hooks.onToolEnd?.(step.name, {
          ok: false,
          text: fr
            ? 'Aucun composant trouvé pour ouvrir / snipper.'
            : 'No component found to open / snip.',
        });
        continue;
      }
      args = { ...args, pageId: id };
    }

    hooks.onToolStart?.(step.name);
    const outcome: ToolOutcome = await runAssistantTool(
      step.name,
      JSON.stringify(args),
      t,
    );
    hooks.onToolEnd?.(step.name, outcome);

    messages.push({
      role: 'assistant',
      content: '',
      tool_calls: [
        {
          id: `local_${step.name}`,
          type: 'function',
          function: { name: step.name, arguments: JSON.stringify(args) },
        },
      ],
    });
    messages.push({
      role: 'tool',
      tool_call_id: `local_${step.name}`,
      name: step.name,
      content: outcome.text,
    });

    if (step.name === 'search_docs') searchText = outcome.text;
    if (step.name === 'open_page') {
      openText = outcome.text;
      if (outcome.ok) {
        try {
          lastPageId =
            (JSON.parse(outcome.text) as { opened?: string }).opened || '';
        } catch {
          /* ignore */
        }
      }
    }
    if (step.name === 'suggest_markup') {
      markupText = outcome.text;
      markupOk = outcome.ok;
      lastPageId = String(args.pageId || lastPageId);
    }
    if (step.name === 'explain_token') {
      tokenText = outcome.text;
      tokenOk = outcome.ok;
    }
    if (step.name === 'list_components') listText = outcome.text;
    if (step.name === 'answer_question') {
      answerText = outcome.text;
      answerOk = outcome.ok;
    }
    if (step.name === 'get_page_specs' && outcome.ok) {
      lastPageId = String(args.pageId || lastPageId);
    }
  }

  /** Ask the knowledge base when the planned tools came back empty. */
  const fallback = async (): Promise<string> => {
    hooks.onToolStart?.('answer_question');
    const out = await runAssistantTool(
      'answer_question',
      JSON.stringify({ question: user }),
      t,
    );
    hooks.onToolEnd?.('answer_question', out);
    const p = parseAnswer(out.text);
    return out.ok && p?.answer ? formatAnswerReply(p, fr) : formatNoAnswer(p, fr);
  };

  let reply = '';
  switch (plan.replyKey) {
    case 'talk':
      reply = smallTalk(user, fr ? 'fr' : 'en') || '';
      break;
    case 'answer': {
      const p = parseAnswer(answerText);
      if (answerOk && p?.answer) {
        reply = formatAnswerReply(p, fr);
      } else if (hasSearchHits(searchText)) {
        reply = formatSearchReply(searchText, fr, t);
      } else {
        reply = formatNoAnswer(p, fr);
      }
      break;
    }
    case 'token':
      reply = formatTokenReply(tokenText, fr, tokenOk);
      break;
    case 'list':
      reply = formatSearchReply(listText, fr, t);
      break;
    case 'open': {
      if (lastPageId && openText) {
        try {
          const j = JSON.parse(openText) as { title?: string; href?: string };
          reply = fr
            ? `Page ouverte : ${j.title || lastPageId} (${j.href}).`
            : `Opened: ${j.title || lastPageId} (${j.href}).`;
        } catch {
          reply = fr ? 'Page ouverte.' : 'Page opened.';
        }
      } else if (hasSearchHits(searchText)) {
        reply = formatSearchReply(searchText, fr, t);
      } else {
        reply = await fallback();
      }
      break;
    }
    case 'markup':
      reply = formatMarkupReply(
        markupText,
        fr,
        lastPageId || firstHitId(searchText) || '…',
        markupOk,
      );
      break;
    case 'specs':
      reply = fr
        ? `Specs pour ${lastPageId || '…'} — voir le résultat outil (props / events).`
        : `Specs for ${lastPageId || '…'} — see the tool result (props / events).`;
      break;
    default:
      reply = hasSearchHits(searchText)
        ? formatSearchReply(searchText, fr, t)
        : await fallback();
      break;
  }

  /* Enrich plain "how to use X" search with markup when one clear hit */
  if (plan.replyKey === 'search' && wantsMarkup(user) === false) {
    const id = firstHitId(searchText);
    if (id && /\b(utiliser|use|markup|snippet|comment)\b/i.test(user)) {
      hooks.onToolStart?.('suggest_markup');
      const snip = await runAssistantTool(
        'suggest_markup',
        JSON.stringify({ pageId: id }),
        t,
      );
      hooks.onToolEnd?.('suggest_markup', snip);
      messages.push({
        role: 'assistant',
        content: '',
        tool_calls: [
          {
            id: 'local_suggest_markup',
            type: 'function',
            function: {
              name: 'suggest_markup',
              arguments: JSON.stringify({ pageId: id }),
            },
          },
        ],
      });
      messages.push({
        role: 'tool',
        tool_call_id: 'local_suggest_markup',
        name: 'suggest_markup',
        content: snip.text,
      });
      reply = formatMarkupReply(snip.text, fr, id, snip.ok);
    }
  }

  messages.push({ role: 'assistant', content: reply });
  hooks.onDelta?.(reply);
  return { reply, messages };
}
