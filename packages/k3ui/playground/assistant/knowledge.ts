/**
 * K3 knowledge base — free, offline question answering for the doc assistant.
 *
 * No network, no model, no dependency: a BM25 index over "entries" (FAQ items,
 * doc passages, catalog blurbs, or anything the site owner feeds in) plus a
 * tiny small-talk layer. The answer is *extracted* from the best entry (never
 * invented), with a confidence level so the UI can say "not sure" instead of
 * failing.
 *
 * This file has no playground imports on purpose: it can move as-is into a
 * package (k3ux `<k3-assistant>`) so K3ui users plug their own data in.
 *
 * Feeding data (all optional, all combinable):
 *   - `kb.add(entries)` with `KnowledgeEntry[]`
 *   - `parseKnowledgeMarkdown(md)` — `## Question` + answer paragraphs
 *   - `htmlToEntries(pageId, html)` — split a page by its h2/h3 headings
 *   - `loadKnowledge(url)` — fetch a `.json` / `.md` file (same origin, free)
 *   - `readInlineKnowledge()` — `<script type="application/json" data-k3-knowledge>`
 *     or `<script type="text/markdown" data-k3-knowledge>` in the page
 */

export interface KnowledgeEntry {
  /** Unique id (re-adding the same id replaces the entry). */
  id: string;
  /** Short title (heading, component name, FAQ question). */
  title: string;
  /** Answer / passage text — plain text, light Markdown allowed. */
  text: string;
  /** Other ways to ask the same thing (FAQ). Weighted ×3. */
  questions?: string[];
  /** Extra search terms. Weighted ×2. */
  keywords?: string[];
  /** Link to offer with the answer (`#/buttons`, `/pricing`, `https://…`). */
  href?: string;
  /** BCP 47 language of the entry (`fr`, `en`…). Other languages rank lower. */
  lang?: string;
  /** Free label (`faq`, `doc`, `catalog`, `user`…) — `removeSource()` uses it. */
  source?: string;
}

export interface KnowledgeHit {
  entry: KnowledgeEntry;
  score: number;
  /** Share of the question's meaningful words found in the entry (0–1). */
  coverage: number;
}

export interface KnowledgeAnswer {
  text: string;
  entry: KnowledgeEntry;
  confidence: 'high' | 'low';
  /** Next best entries (for "see also" / suggestions). */
  related: KnowledgeHit[];
}

export interface SearchOptions {
  limit?: number;
  lang?: string;
}

/* ------------------------------------------------------------------ text */

const STOPWORDS = new Set(
  /* fr */
  (
    'a au aux avec ce ces cet cette comment dans de des du elle en est et etre eux il ils je la le les leur lui ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que quel quelle quelles quels qui sa se ses son sur ta te tes toi ton tu un une vos votre vous y ' +
    'faire fait peut peux puis puisje estce c ca cela ceci voici voila veux voudrais aimerais besoin svp stp merci bien tres plus aussi alors donc quoi comme si sont ont avoir ai as avez' +
    ' ' +
    /* en */
    'a an and are as at be by can could do does for from how i if in into is it its me my of on or our please should so that the their them then there these this to us was we what when where which who why will with would you your'
  ).split(/\s+/),
);

/** Words that mark a sentence as a question (kept out of the index too). */
const QUESTION_WORDS =
  /^(comment|pourquoi|quel|quelle|quels|quelles|qu|que|quoi|ou|quand|combien|est-ce|peut-on|puis-je|how|why|what|which|where|when|can|could|does|do|is|are|should)\b/i;

/** Synonym groups — expanded on the query side (weight 0.5). */
const SYNONYMS: readonly string[][] = [
  ['bouton', 'button', 'btn'],
  ['couleur', 'color', 'colour', 'teinte', 'seed'],
  ['theme', 'palette', 'scheme'],
  ['sombre', 'dark', 'nuit'],
  ['clair', 'light'],
  ['dialog', 'dialogue', 'modal', 'modale', 'popup'],
  ['icone', 'icon', 'symbol', 'symbols'],
  ['police', 'font', 'typo', 'typographie', 'typography'],
  ['installer', 'install', 'installation', 'npm'],
  ['espace', 'espacement', 'spacing', 'marge', 'margin', 'padding'],
  ['animation', 'motion', 'mouvement', 'transition'],
  ['champ', 'field', 'input', 'saisie', 'formulaire', 'form'],
  ['menu', 'dropdown'],
  ['notification', 'toast', 'snackbar', 'alerte', 'alert'],
  ['carte', 'card'],
  ['liste', 'list'],
  ['onglet', 'tab', 'tabs'],
  ['curseur', 'slider'],
  ['interrupteur', 'switch', 'toggle'],
  ['calendrier', 'calendar', 'date', 'datepicker'],
  ['accessibilite', 'accessibility', 'a11y', 'aria'],
  ['gratuit', 'free', 'prix', 'price', 'cout', 'licence', 'license', 'mit'],
  ['langue', 'language', 'locale', 'traduction', 'translation', 'i18n'],
  ['taille', 'poids', 'size', 'bundle', 'kb', 'lazy'],
];

/** Accent / case fold (`Thème` → `theme`). */
export function foldText(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’`´]/g, "'").toLowerCase();
}

const SUFFIXES = [
  'ations',
  'ation',
  'ements',
  'ement',
  'ments',
  'ment',
  'ings',
  'ing',
  'ees',
  'ers',
  'er',
  'ez',
  'es',
  'ee',
  'e',
  's',
  'x',
];

/** Very light FR/EN stemmer — same on both sides, so consistency is what counts. */
export function stemWord(word: string): string {
  if (word.length <= 3 || /\d/.test(word)) return word;
  for (const suf of SUFFIXES) {
    if (word.endsWith(suf) && word.length - suf.length >= 3) {
      return word.slice(0, -suf.length);
    }
  }
  return word;
}

/** Raw words: folded, French elisions removed, `k3-tags` kept whole + split. */
function words(value: string): string[] {
  const out: string[] = [];
  const folded = foldText(value).replace(/\b(?:l|d|j|qu|n|s|c|m|t)'/g, ' ');
  for (const raw of folded.split(/[^a-z0-9-]+/)) {
    const w = raw.replace(/^-+|-+$/g, '');
    if (!w) continue;
    if (/^k3(?:ux)?-[a-z0-9-]+$/.test(w)) {
      out.push(w);
      out.push(...w.split('-').slice(1));
      continue;
    }
    out.push(...w.split('-'));
  }
  return out.filter(Boolean);
}

/** Index terms: stopwords dropped, stemmed. */
export function tokenize(value: string): string[] {
  return words(value)
    .filter((w) => !STOPWORDS.has(w) && !QUESTION_WORDS.test(w))
    .map(stemWord);
}

const SYNONYM_INDEX: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const group of SYNONYMS) {
    const stems = group.map((w) => stemWord(foldText(w)));
    for (const s of stems) {
      const prev = map.get(s) ?? [];
      map.set(s, [...new Set([...prev, ...stems.filter((x) => x !== s)])]);
    }
  }
  return map;
})();

/** Best-effort language guess for a short question. */
export function guessLang(value: string): 'fr' | 'en' {
  const w = words(value);
  const fr = w.filter((x) =>
    /^(le|la|les|un|une|des|du|de|est|et|pour|comment|quel|quelle|je|vous|mon|ma|mes|avec|dans|sur|pourquoi|aide|bonjour|salut|merci)$/.test(
      x,
    ),
  ).length;
  const en = w.filter((x) =>
    /^(the|a|an|is|are|and|for|how|what|which|i|you|my|with|in|on|why|help|hello|hi|thanks)$/.test(
      x,
    ),
  ).length;
  if (/[éèêàùçôî]/i.test(value)) return 'fr';
  return en > fr ? 'en' : 'fr';
}

/* ------------------------------------------------------------- index */

interface IndexedDoc {
  entry: KnowledgeEntry;
  tf: Map<string, number>;
  len: number;
  /** Folded title + questions, for the phrase bonus. */
  heads: string[];
}

const FIELD_WEIGHT = { questions: 3, title: 2, keywords: 2, text: 1 } as const;
const K1 = 1.2;
const B = 0.75;

function indexEntry(entry: KnowledgeEntry): IndexedDoc {
  const tf = new Map<string, number>();
  let len = 0;
  const addField = (value: string | undefined, weight: number) => {
    if (!value) return;
    for (const term of tokenize(value)) {
      tf.set(term, (tf.get(term) ?? 0) + weight);
      len += weight;
    }
  };
  addField(entry.title, FIELD_WEIGHT.title);
  addField(entry.text, FIELD_WEIGHT.text);
  for (const q of entry.questions ?? []) addField(q, FIELD_WEIGHT.questions);
  for (const k of entry.keywords ?? []) addField(k, FIELD_WEIGHT.keywords);
  const heads = [entry.title, ...(entry.questions ?? [])].map((h) => tokenize(h).join(' '));
  return { entry, tf, len: Math.max(1, len), heads };
}

export class KnowledgeBase {
  private docs = new Map<string, IndexedDoc>();
  private df = new Map<string, number>();
  private avgLen = 1;
  private dirty = false;

  get size(): number {
    return this.docs.size;
  }

  /** Add or replace entries (same `id` → replaced). */
  add(entries: readonly KnowledgeEntry[]): this {
    for (const e of entries) {
      if (!e || !e.id || !(e.text || e.title)) continue;
      this.docs.set(e.id, indexEntry(e));
    }
    this.dirty = true;
    return this;
  }

  /** Drop every entry whose `source` matches. */
  removeSource(source: string): this {
    for (const [id, d] of this.docs) {
      if (d.entry.source === source) this.docs.delete(id);
    }
    this.dirty = true;
    return this;
  }

  hasSource(source: string): boolean {
    for (const d of this.docs.values()) {
      if (d.entry.source === source) return true;
    }
    return false;
  }

  clear(): this {
    this.docs.clear();
    this.dirty = true;
    return this;
  }

  private refresh(): void {
    if (!this.dirty) return;
    this.df.clear();
    let total = 0;
    for (const d of this.docs.values()) {
      total += d.len;
      for (const term of d.tf.keys()) {
        this.df.set(term, (this.df.get(term) ?? 0) + 1);
      }
    }
    this.avgLen = this.docs.size ? total / this.docs.size : 1;
    this.dirty = false;
  }

  private idf(term: string): number {
    const n = this.docs.size;
    const df = this.df.get(term) ?? 0;
    return Math.log(1 + (n - df + 0.5) / (df + 0.5));
  }

  search(query: string, opts: SearchOptions = {}): KnowledgeHit[] {
    this.refresh();
    const limit = Math.max(1, opts.limit ?? 5);
    const base = [...new Set(tokenize(query))];
    if (!base.length || !this.docs.size) return [];

    const weights = new Map<string, number>();
    for (const term of base) weights.set(term, 1);
    for (const term of base) {
      for (const syn of SYNONYM_INDEX.get(term) ?? []) {
        if (!weights.has(syn)) weights.set(syn, 0.5);
      }
    }
    const phrase = base.join(' ');
    const lang = opts.lang ? opts.lang.slice(0, 2).toLowerCase() : '';

    const hits: KnowledgeHit[] = [];
    for (const doc of this.docs.values()) {
      let score = 0;
      let matched = 0;
      for (const term of base) {
        const groupHit =
          doc.tf.has(term) || (SYNONYM_INDEX.get(term) ?? []).some((s) => doc.tf.has(s));
        if (groupHit) matched += 1;
      }
      for (const [term, w] of weights) {
        const f = doc.tf.get(term);
        if (!f) continue;
        const norm = f * (K1 + 1);
        const denom = f + K1 * (1 - B + (B * doc.len) / this.avgLen);
        score += w * this.idf(term) * (norm / denom);
      }
      if (score <= 0) continue;
      if (phrase.length > 3 && doc.heads.some((h) => h.includes(phrase))) {
        score *= 1.35;
      }
      const entryLang = doc.entry.lang?.slice(0, 2).toLowerCase();
      if (lang && entryLang && entryLang !== lang) score *= 0.6;
      hits.push({ entry: doc.entry, score, coverage: matched / base.length });
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, limit);
  }

  /**
   * Best extractive answer, or `null` when nothing is close enough
   * (the caller then offers suggestions instead of an error).
   */
  answer(query: string, opts: SearchOptions = {}): KnowledgeAnswer | null {
    const hits = this.search(query, { ...opts, limit: 6 });
    const top = hits[0];
    if (!top) return null;
    const terms = new Set(tokenize(query)).size;
    /* One-word questions need that word; longer ones need ~half of them. */
    const minCoverage = terms <= 1 ? 1 : terms === 2 ? 0.5 : 0.4;
    if (top.coverage < minCoverage) return null;
    const second = hits[1];
    const clearWinner = !second || top.score >= second.score * 1.15;
    const confidence: KnowledgeAnswer['confidence'] =
      top.coverage >= 0.6 && clearWinner ? 'high' : 'low';
    return {
      text: extractAnswer(top.entry, query),
      entry: top.entry,
      confidence,
      /* Only near-equivalents — weak matches would read as noise. */
      related: hits
        .slice(1)
        .filter((h) => h.coverage >= top.coverage && h.score >= top.score * 0.6)
        .slice(0, 3),
    };
  }
}

/* ----------------------------------------------------------- answers */

const MAX_FAQ = 700;
const MAX_PASSAGE = 360;

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ0-9«"(`<])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('\n'));
  return (stop > max * 0.5 ? cut.slice(0, stop + 1) : cut.trimEnd() + '…').trim();
}

/** FAQ → whole answer; long passage → the 1–2 sentences that match best. */
export function extractAnswer(entry: KnowledgeEntry, query: string): string {
  const text = entry.text.trim();
  if (entry.questions?.length || entry.source === 'faq' || text.length <= MAX_PASSAGE) {
    return clip(text, MAX_FAQ);
  }
  const q = new Set(tokenize(query));
  const sentences = splitSentences(text);
  let best = 0;
  let bestScore = -1;
  sentences.forEach((s, i) => {
    const hits = tokenize(s).filter((t) => q.has(t)).length;
    if (hits > bestScore) {
      bestScore = hits;
      best = i;
    }
  });
  const picked = [sentences[best], sentences[best + 1]].filter(Boolean).join(' ');
  return clip(picked || text, MAX_PASSAGE);
}

/* -------------------------------------------------------- small talk */

type Lang = 'fr' | 'en';

const SMALL_TALK: Array<{ test: RegExp; reply: Record<Lang, string> }> = [
  {
    test: /^(bonjour|bonsoir|salut|coucou|hello|hi|hey|yo)\b[\s!.,]*$/i,
    reply: {
      fr: 'Bonjour ! Posez-moi une question sur un composant, un thème ou l’installation — ou tapez « liste » pour voir le catalogue.',
      en: 'Hello! Ask me about a component, theming or installation — or type “list” to browse the catalog.',
    },
  },
  {
    test: /^(merci|thanks?|thank you|top|super|parfait|genial|great|cool)\b/i,
    reply: {
      fr: 'Avec plaisir ! Autre chose ?',
      en: 'You’re welcome! Anything else?',
    },
  },
  {
    test: /^(qui es[- ]tu|tu es qui|c'?est quoi (cet|ce) assistant|who are you|what are you)\b/i,
    reply: {
      fr: 'Je suis l’assistant de la doc K3ui. Je fonctionne entièrement dans votre navigateur : pas de compte, pas de clé, pas de frais. Je cherche dans la doc et la FAQ, j’ouvre les pages et je donne les snippets.',
      en: 'I’m the K3ui doc assistant. I run entirely in your browser: no account, no key, no cost. I search the docs and FAQ, open pages and hand you snippets.',
    },
  },
  {
    test: /^(aide|help|\?|besoin d'?aide|j'?ai besoin d'?aide|que sais[- ]tu faire|tu sais faire quoi|what can you do)\s*\??$/i,
    reply: {
      fr: 'Je peux :\n• répondre à une question (« comment changer la couleur ? »)\n• ouvrir une page (« ouvre dialog »)\n• donner un snippet (« markup button »)\n• lister le catalogue (« liste k3ux »)\n• expliquer un token (« space200 »)\n• commandes : tapez / (ex. « /k3ui boutons »)',
      en: 'I can:\n• answer a question (“how do I change the color?”)\n• open a page (“open dialog”)\n• give a snippet (“markup button”)\n• list the catalog (“list k3ux”)\n• explain a token (“space200”)\n• commands: type / (e.g. “/k3ui buttons”)',
    },
  },
  {
    test: /^(au revoir|bye|a\+|ciao|bonne (journee|soiree))\b/i,
    reply: {
      fr: 'À bientôt ! Je reste dans le coin si besoin.',
      en: 'See you! I’ll stay around if you need me.',
    },
  },
];

/** Canned replies for greetings / thanks / "what can you do". */
export function smallTalk(query: string, lang?: Lang): string | null {
  const q = foldText(query.trim());
  const hit = SMALL_TALK.find((s) => s.test.test(q));
  if (!hit) return null;
  return hit.reply[lang ?? guessLang(query)];
}

/** True when the text reads like a question rather than a command. */
export function looksLikeQuestion(query: string): boolean {
  const q = foldText(query.trim());
  return /\?\s*$/.test(q) || QUESTION_WORDS.test(q) || tokenize(q).length >= 4;
}

/* ------------------------------------------------------------ feeding */

/**
 * Markdown FAQ → entries.
 *
 * ```md
 * ## Comment changer la couleur principale ?
 * ? changer le thème | modifier la couleur seed
 * Appelez `K3UI.init({ theme: { seed: '#00639B' } })`.
 * → #/color-roles
 * ```
 * `## …` = question/title · lines starting with `?` = other phrasings
 * (separated by `|`) · a line starting with `→` or `->` = link · the rest = answer.
 */
export function parseKnowledgeMarkdown(
  md: string,
  defaults: Partial<KnowledgeEntry> = {},
): KnowledgeEntry[] {
  const out: KnowledgeEntry[] = [];
  const blocks = md
    .replace(/\r\n?/g, '\n')
    .split(/^#{2,3}\s+/m)
    .slice(1);
  const prefix = defaults.source ?? 'md';
  blocks.forEach((block, i) => {
    const [head = '', ...lines] = block.split('\n');
    const title = head.trim();
    if (!title) return;
    const questions: string[] = [];
    const body: string[] = [];
    let href: string | undefined;
    for (const line of lines) {
      const l = line.trim();
      if (/^\?\s*/.test(l) && l.length > 1) {
        questions.push(
          ...l
            .slice(1)
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean),
        );
      } else if (/^(→|->)\s*\S/.test(l)) {
        href = l.replace(/^(→|->)\s*/, '').trim();
      } else {
        body.push(line);
      }
    }
    const text = body.join('\n').trim();
    if (!text) return;
    out.push({
      ...defaults,
      id: `${prefix}:${i}:${foldText(title).slice(0, 40)}`,
      title,
      text,
      questions: [title, ...questions],
      href: href ?? defaults.href,
    });
  });
  return out;
}

function stripHtml(html: string): string {
  return html
    .replace(/<(script|style|template|svg|k3-codeblock|pre)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

/**
 * One HTML page → one entry per `h2`/`h3` section (plus the intro).
 * Works on raw strings, so no DOM is needed (workers / SSR / tests).
 */
export function htmlToEntries(
  pageId: string,
  html: string,
  defaults: Partial<KnowledgeEntry> & { title?: string } = {},
): KnowledgeEntry[] {
  const out: KnowledgeEntry[] = [];
  const parts = html.split(/<h[23][^>]*>/i);
  const pageTitle = defaults.title ?? pageId;
  parts.forEach((part, i) => {
    let heading = pageTitle;
    let body = part;
    if (i > 0) {
      const end = part.search(/<\/h[23]>/i);
      heading = stripHtml(end >= 0 ? part.slice(0, end) : '') || pageTitle;
      body = end >= 0 ? part.slice(end) : part;
    }
    const text = stripHtml(body);
    if (text.length < 40) return;
    out.push({
      source: 'doc',
      href: `#/${pageId}`,
      ...defaults,
      id: `doc:${pageId}:${i}`,
      title: heading === pageTitle ? pageTitle : `${pageTitle} — ${heading}`,
      text: text.slice(0, 4000),
    });
  });
  return out;
}

/** Accepts `KnowledgeEntry[]`, `{ entries: [...] }` or `[{ q, a }]` shorthand. */
export function normalizeKnowledgeJson(
  value: unknown,
  defaults: Partial<KnowledgeEntry> = {},
): KnowledgeEntry[] {
  const list = Array.isArray(value)
    ? value
    : value && typeof value === 'object' && Array.isArray((value as { entries?: unknown }).entries)
      ? (value as { entries: unknown[] }).entries
      : [];
  const prefix = defaults.source ?? 'json';
  const mapped = list
    .map((raw, i): KnowledgeEntry | null => {
      if (!raw || typeof raw !== 'object') return null;
      const r = raw as Record<string, unknown>;
      const q = r.q ?? r.question ?? r.title;
      const a = r.a ?? r.answer ?? r.text;
      if (typeof a !== 'string' || !a.trim()) return null;
      const questions = [
        ...(typeof q === 'string' ? [q] : []),
        ...(Array.isArray(r.questions) ? r.questions.map(String) : []),
      ];
      return {
        ...defaults,
        id: typeof r.id === 'string' ? r.id : `${prefix}:${i}`,
        title: typeof q === 'string' ? q : `#${i + 1}`,
        text: a,
        questions,
        keywords: Array.isArray(r.keywords) ? r.keywords.map(String) : undefined,
        href: typeof r.href === 'string' ? r.href : defaults.href,
        lang: typeof r.lang === 'string' ? r.lang : defaults.lang,
      };
    })
    .filter((e): e is KnowledgeEntry => !!e);
  return mapped;
}

/** Parse a `.md` or `.json` text by its content. */
export function parseKnowledgeText(
  text: string,
  defaults: Partial<KnowledgeEntry> = {},
): KnowledgeEntry[] {
  const trimmed = text.trim();
  if (/^[[{]/.test(trimmed)) {
    try {
      return normalizeKnowledgeJson(JSON.parse(trimmed), defaults);
    } catch {
      return [];
    }
  }
  return parseKnowledgeMarkdown(trimmed, defaults);
}

/** Fetch a knowledge file (`.json` or `.md`). Never throws — `[]` on failure. */
export async function loadKnowledge(
  url: string,
  defaults: Partial<KnowledgeEntry> = {},
): Promise<KnowledgeEntry[]> {
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    return parseKnowledgeText(await res.text(), { source: 'user', ...defaults });
  } catch {
    return [];
  }
}

/** `<script type="application/json|text/markdown" data-k3-knowledge>` blocks. */
export function readInlineKnowledge(root: ParentNode = document): KnowledgeEntry[] {
  const out: KnowledgeEntry[] = [];
  root.querySelectorAll<HTMLScriptElement>('script[data-k3-knowledge]').forEach((el, i) => {
    const lang = el.getAttribute('lang') || el.dataset.lang || undefined;
    out.push(
      ...parseKnowledgeText(el.textContent || '', {
        source: el.dataset.k3Knowledge || `inline-${i}`,
        lang,
      }),
    );
  });
  return out;
}
