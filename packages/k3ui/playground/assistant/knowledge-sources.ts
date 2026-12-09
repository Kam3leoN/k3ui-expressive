/**
 * Playground knowledge feed — built-in FAQ + catalog + doc pages + the
 * visitor's own data, all indexed locally by `knowledge.ts`.
 *
 * Also exposes `window.K3Assistant` so anyone can push data from the console
 * or from their own page script:
 *   K3Assistant.addMarkdown('## Horaires ?\nDu lundi au vendredi, 9h–18h.')
 *   K3Assistant.add([{ id: 'tva', title: 'TVA', text: '20 %' }])
 *   await K3Assistant.load('/ma-faq.json')
 */
import { DOC_COMPONENTS, catalogEntryProduct, findComponent } from '../catalog.js';
import faqFr from './faq.fr.md?raw';
import faqEn from './faq.en.md?raw';
import type { SlashCommand } from './commands.js';
import {
  KnowledgeBase,
  htmlToEntries,
  loadKnowledge,
  parseKnowledgeMarkdown,
  parseKnowledgeText,
  readInlineKnowledge,
  type KnowledgeEntry,
} from './knowledge.js';

type TranslateFn = (key: string, fallback?: string) => string;

export const docKnowledge = new KnowledgeBase();

const USER_STORE = 'k3ui.doc.assistant.knowledge.user';
const USER_SOURCE = 'user';
const META_SOURCES = 'k3-assistant-knowledge';

let ready: Promise<KnowledgeBase> | null = null;
let builtFor = '';

function currentLang(): string {
  return (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
}

function catalogEntries(t: TranslateFn): KnowledgeEntry[] {
  return DOC_COMPONENTS.map((c) => {
    const title = t(c.titleKey, c.title);
    const blurb = t(c.blurbKey, '');
    const family = c.id.split('-')[0] ?? c.id;
    return {
      id: `catalog:${c.id}`,
      title,
      text: blurb ? `${title} — ${blurb}` : title,
      keywords: [c.id, family, c.category, `k3-${c.id}`, catalogEntryProduct(c)],
      href: `#/${c.id}`,
      source: 'catalog',
    };
  });
}

/** Generated from the catalog, so the figures never go stale. */
function statsEntries(): KnowledgeEntry[] {
  const pages = DOC_COMPONENTS.filter((c) => c.category !== 'Styles' && c.category !== 'Resources');
  const k3ux = pages.filter((c) => catalogEntryProduct(c) === 'k3ux').length;
  const k3ui = pages.length - k3ux;
  return [
    {
      id: 'stats:count:fr',
      title: 'Combien de composants ?',
      questions: ['nombre de composants', 'combien de pages', 'taille du catalogue'],
      text: `La doc compte ${pages.length} pages de composants : ${k3ui} pour K3ui et ${k3ux} pour K3ux. Tapez « liste » (ou « liste k3ux ») pour les parcourir.`,
      lang: 'fr',
      source: 'faq',
    },
    {
      id: 'stats:count:en',
      title: 'How many components?',
      questions: ['number of components', 'how many pages', 'catalog size'],
      text: `The docs cover ${pages.length} component pages: ${k3ui} for K3ui and ${k3ux} for K3ux. Type “list” (or “list k3ux”) to browse them.`,
      lang: 'en',
      source: 'faq',
    },
  ];
}

/** Doc pages already stamped in the DOM (translated), else the deferred JSON. */
async function docPageEntries(t: TranslateFn): Promise<KnowledgeEntry[]> {
  const out: KnowledgeEntry[] = [];
  const seen = new Set<string>();
  const titleOf = (id: string) => {
    const c = findComponent(id);
    return c ? t(c.titleKey, c.title) : id;
  };
  document.querySelectorAll<HTMLElement>('article.comp-page[data-page]').forEach((article) => {
    const id = article.dataset.page;
    if (!id || !article.firstElementChild) return;
    seen.add(id);
    out.push(...htmlToEntries(id, article.innerHTML, { title: titleOf(id) }));
  });

  const url = document.querySelector<HTMLMetaElement>('meta[name="k3-doc-pages"]')?.content;
  if (url) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const pages = (await res.json()) as Record<string, string>;
        for (const [id, html] of Object.entries(pages)) {
          if (seen.has(id)) continue;
          out.push(...htmlToEntries(id, html, { title: titleOf(id) }));
        }
      }
    } catch {
      /* offline — FAQ + catalog still answer */
    }
  }
  return out;
}

function readStoredUserKnowledge(): KnowledgeEntry[] {
  try {
    const raw = localStorage.getItem(USER_STORE);
    return raw ? parseKnowledgeText(raw, { source: USER_SOURCE }) : [];
  } catch {
    return [];
  }
}

async function build(t: TranslateFn): Promise<KnowledgeBase> {
  const lang = currentLang();
  docKnowledge.removeSource('faq').removeSource('catalog').removeSource('doc');
  docKnowledge.add(parseKnowledgeMarkdown(faqFr, { source: 'faq', lang: 'fr' }));
  docKnowledge.add(parseKnowledgeMarkdown(faqEn, { source: 'faq', lang: 'en' }));
  docKnowledge.add(statsEntries());
  docKnowledge.add(catalogEntries(t));
  docKnowledge.add(readInlineKnowledge());
  if (!docKnowledge.hasSource(USER_SOURCE)) {
    docKnowledge.add(readStoredUserKnowledge());
  }
  const meta = document.querySelector<HTMLMetaElement>(`meta[name="${META_SOURCES}"]`)?.content;
  for (const src of (meta || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)) {
    docKnowledge.add(await loadKnowledge(src));
  }
  docKnowledge.add(await docPageEntries(t));
  builtFor = lang;
  return docKnowledge;
}

/** Build once (lazily, on the first question); rebuild if the UI language changed. */
export function ensureKnowledge(t: TranslateFn): Promise<KnowledgeBase> {
  if (!ready || builtFor !== currentLang()) {
    ready = build(t).catch(() => docKnowledge);
  }
  return ready;
}

/** Visitor import (settings button) — kept in localStorage. Returns entry count. */
export function importUserKnowledge(text: string): number {
  const entries = parseKnowledgeText(text, { source: USER_SOURCE });
  if (!entries.length) return 0;
  docKnowledge.removeSource(USER_SOURCE).add(entries);
  try {
    localStorage.setItem(USER_STORE, text);
  } catch {
    /* quota / private mode — still active for this visit */
  }
  return entries.length;
}

export function clearUserKnowledge(): void {
  docKnowledge.removeSource(USER_SOURCE);
  try {
    localStorage.removeItem(USER_STORE);
  } catch {
    /* ignore */
  }
}

export function userKnowledgeCount(): number {
  return readStoredUserKnowledge().length;
}

export interface K3AssistantApi {
  add(entries: KnowledgeEntry[]): number;
  addMarkdown(md: string, lang?: string): number;
  load(url: string): Promise<number>;
  clear(source?: string): void;
  ask(question: string): ReturnType<KnowledgeBase['answer']>;
  /** Register a Discord-style slash command (set by ui.ts). */
  command?(def: SlashCommand): void;
  /** Names of the registered commands. */
  commands?(): string[];
}

declare global {
  interface Window {
    K3Assistant?: K3AssistantApi;
  }
}

/** `window.K3Assistant` — feed the assistant from any script. */
export function exposeKnowledgeApi(): K3AssistantApi {
  const api: K3AssistantApi = {
    add(entries) {
      const list = entries.map((e) => ({ source: 'api', ...e }));
      docKnowledge.add(list);
      return list.length;
    },
    addMarkdown(md, lang) {
      const list = parseKnowledgeMarkdown(md, { source: 'api', lang });
      docKnowledge.add(list);
      return list.length;
    },
    async load(url) {
      const list = await loadKnowledge(url, { source: 'api' });
      docKnowledge.add(list);
      return list.length;
    },
    clear(source = 'api') {
      docKnowledge.removeSource(source);
    },
    ask(question) {
      return docKnowledge.answer(question, { lang: currentLang() });
    },
  };
  window.K3Assistant = api;
  return api;
}
