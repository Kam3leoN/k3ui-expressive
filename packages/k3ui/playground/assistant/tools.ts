/**
 * Assistant tools — search / open / markup / list / tokens for the playground doc.
 * Handlers reuse catalog + usage snippets + token meta (no HTML inventé).
 */
import {
  catalogEntryProduct,
  catalogSearchHits,
  DOC_CATEGORIES,
  DOC_COMPONENTS,
  findComponent,
  isDocHubPage,
  resolveAssistantPageId,
  resolvePageId,
  type DocComponent,
} from '../catalog.js';
import { USAGE_BY_PAGE, buildUsageJs } from '../usage-snippets.js';
import { docTablesForPage } from '../doc-tables.js';
import {
  ELEVATION_TOKENS,
  ICON_SIZE_TOKENS,
  LAYOUT_BREAKPOINTS,
  M3_STYLE_CATEGORIES,
  MOTION_DURATION_TOKENS,
  SHAPE_CORNER_TOKENS,
  SPACING_TOKENS,
  TYPE_ROLES,
} from '../../src/tokens/meta.js';
import { ensureKnowledge } from './knowledge-sources.js';

export type TranslateFn = (key: string, fallback?: string) => string;

export interface ToolOutcome {
  ok: boolean;
  text: string;
}

export const ASSISTANT_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'search_docs',
      description:
        'Search the K3ui / K3ux playground documentation catalog by keyword (components, pages, blurbs).',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
          limit: { type: 'integer', description: 'Max hits (default 8, max 20)' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'open_page',
      description:
        'Navigate the playground to a documentation page by id (e.g. buttons, orb-face, color-roles).',
      parameters: {
        type: 'object',
        properties: {
          pageId: {
            type: 'string',
            description: 'Catalog page id from search_docs or list_components',
          },
        },
        required: ['pageId'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'suggest_markup',
      description:
        'Return the official Usage HTML/CSS/JS snippet for a doc page (copy-paste ready).',
      parameters: {
        type: 'object',
        properties: {
          pageId: { type: 'string', description: 'Catalog page id' },
        },
        required: ['pageId'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'list_components',
      description:
        'List documentation pages, optionally filtered by category or package (k3ui / k3ux).',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            description: `One of: ${DOC_CATEGORIES.join(', ')}`,
          },
          product: {
            type: 'string',
            enum: ['k3ui', 'k3ux', 'all'],
            description: 'Package filter (default all)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'explain_token',
      description:
        'Explain a Material 3 design token (spacing, elevation, shape, type, motion, layout breakpoints) or list a category.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Token name (e.g. space200, level2, headline-small) or category (spacing, elevation, shape, typography, motion, layout, color)',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_page_specs',
      description:
        'Return API property / event / method tables for a documentation page when available.',
      parameters: {
        type: 'object',
        properties: {
          pageId: { type: 'string' },
        },
        required: ['pageId'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'answer_question',
      description:
        'Answer a free-form question from the local knowledge base (FAQ, doc pages, catalog and site-owner data). Returns the best passage, its link and a confidence level. Use it for "how / why / can I / is it" questions before answering from memory.',
      parameters: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'The user question, verbatim' },
        },
        required: ['question'],
      },
    },
  },
] as const;

export const TOOL_LABEL: Record<string, string> = {
  search_docs: 'Recherche doc',
  open_page: 'Ouverture page',
  suggest_markup: 'Snippet Usage',
  list_components: 'Liste composants',
  explain_token: 'Token M3',
  get_page_specs: 'Specs API',
  answer_question: 'Base de connaissances',
};

function hitPayload(c: DocComponent, t: TranslateFn) {
  return {
    id: c.id,
    title: t(c.titleKey, c.title),
    blurb: t(c.blurbKey, ''),
    category: c.category,
    product: catalogEntryProduct(c),
    href: `#/${c.id}`,
  };
}

function explainSpacing(q: string): string | null {
  const lower = q.toLowerCase();
  const hit = SPACING_TOKENS.find(
    (s) =>
      s.token === lower ||
      s.css.includes(lower) ||
      `space${s.dp}` === lower ||
      String(s.dp) === lower.replace(/dp$/, ''),
  );
  if (!hit) return null;
  return JSON.stringify({
    kind: 'spacing',
    token: hit.token,
    css: hit.css,
    dp: hit.dp,
    note: 'space100 = 8dp base unit. Prefer --k3-sys-spacing-* / --k3-layout-gutter over hardcoded px.',
  });
}

function explainGeneric(query: string): ToolOutcome {
  const q = query.trim().toLowerCase();
  if (!q) return { ok: false, text: 'query is required' };

  if (
    q === 'spacing' ||
    q === 'space' ||
    q.startsWith('space') ||
    /^\d+dp$/.test(q)
  ) {
    if (q === 'spacing' || q === 'space') {
      return {
        ok: true,
        text: JSON.stringify({
          category: 'spacing',
          tokens: SPACING_TOKENS,
          note: 'space100 = 8dp. Layout gutter = --k3-layout-gutter (8dp).',
        }),
      };
    }
    const hit = explainSpacing(q);
    if (hit) return { ok: true, text: hit };
  }

  if (q === 'elevation' || q.startsWith('level')) {
    if (q === 'elevation') {
      return { ok: true, text: JSON.stringify({ category: 'elevation', tokens: ELEVATION_TOKENS }) };
    }
    const level = Number(q.replace('level', ''));
    const hit = ELEVATION_TOKENS.find((e) => e.level === level);
    if (hit) return { ok: true, text: JSON.stringify({ kind: 'elevation', ...hit }) };
  }

  if (q === 'shape' || q.includes('corner')) {
    if (q === 'shape') {
      return { ok: true, text: JSON.stringify({ category: 'shape', tokens: SHAPE_CORNER_TOKENS }) };
    }
    const hit = SHAPE_CORNER_TOKENS.find(
      (s) => s.name === q || s.css.includes(q) || s.name.replace(/-/g, '') === q.replace(/-/g, ''),
    );
    if (hit) return { ok: true, text: JSON.stringify({ kind: 'shape', ...hit }) };
  }

  if (q === 'typography' || q === 'type' || q.includes('headline') || q.includes('body') || q.includes('label') || q.includes('title')) {
    if (q === 'typography' || q === 'type') {
      return { ok: true, text: JSON.stringify({ category: 'typography', roles: TYPE_ROLES }) };
    }
    const hit = TYPE_ROLES.find((r) => r === q || r.replace(/-/g, '') === q.replace(/-/g, ''));
    if (hit) {
      return {
        ok: true,
        text: JSON.stringify({
          kind: 'typography',
          role: hit,
          css: `--k3-sys-typescale-${hit}-size`,
        }),
      };
    }
  }

  if (q === 'motion' || q.includes('duration') || q.includes('easing')) {
    if (q === 'motion') {
      return {
        ok: true,
        text: JSON.stringify({
          category: 'motion',
          durations: MOTION_DURATION_TOKENS,
          cssPrefix: '--k3-sys-motion-duration-',
        }),
      };
    }
    const hit = MOTION_DURATION_TOKENS.find(
      (d) => d === q || d.replace(/-/g, '') === q.replace(/-/g, ''),
    );
    if (hit) {
      return {
        ok: true,
        text: JSON.stringify({
          kind: 'motion',
          name: hit,
          css: `--k3-sys-motion-duration-${hit}`,
        }),
      };
    }
  }

  if (q === 'layout' || q === 'breakpoints' || q === 'grid') {
    return {
      ok: true,
      text: JSON.stringify({
        category: 'layout',
        breakpoints: LAYOUT_BREAKPOINTS,
        gutter: '--k3-layout-gutter (= space100 / 8dp)',
        columns: '--k3-layout-columns (4 / 8 / 12)',
      }),
    };
  }

  if (q === 'icons' || q === 'icon') {
    return { ok: true, text: JSON.stringify({ category: 'icons', sizes: ICON_SIZE_TOKENS }) };
  }

  if (q === 'color' || q === 'colors') {
    return {
      ok: true,
      text: JSON.stringify({
        category: 'color',
        note: 'Roles live under --k3-sys-color-*. Use K3UI.init theme.seed / theme.apply. See pages color-roles, color-palettes.',
        styleCategories: M3_STYLE_CATEGORIES,
      }),
    };
  }

  const spacing = explainSpacing(q);
  if (spacing) return { ok: true, text: spacing };

  return {
    ok: false,
    text: `No token match for "${query}". Try spacing | elevation | shape | typography | motion | layout | color, or a concrete name like space200.`,
  };
}

export async function runAssistantTool(
  name: string,
  rawArgs: string,
  t: TranslateFn,
): Promise<ToolOutcome> {
  let args: Record<string, unknown> = {};
  try {
    args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
  } catch {
    args = {};
  }

  try {
    switch (name) {
      case 'search_docs': {
        const query = String(args.query || '').trim();
        if (!query) return { ok: false, text: 'query is required' };
        const limit = Math.max(1, Math.min(20, Number(args.limit) || 8));
        /* Prefer exact CE/page resolve (k3-card → card) before fuzzy search. */
        const exactId = resolveAssistantPageId(query);
        const exact = exactId ? findComponent(exactId) : undefined;
        const rest = catalogSearchHits(
          t,
          query.replace(/^k3ux-/i, '').replace(/^k3-/i, ''),
          limit,
          'all',
        ).filter((c) => c.id !== exact?.id);
        const ordered = exact ? [exact, ...rest].slice(0, limit) : rest;
        const hits = ordered.map((c) => hitPayload(c, t));
        return {
          ok: true,
          text: hits.length
            ? JSON.stringify(hits)
            : 'No documentation matches. Try another keyword or list_components.',
        };
      }
      case 'open_page': {
        const raw = String(args.pageId || '').trim();
        const pageId = resolveAssistantPageId(raw) || resolvePageId(raw);
        if (!pageId) return { ok: false, text: 'pageId is required' };
        /* Hub / meta pages (home, quick-start, pack, showcase, …). */
        if (isDocHubPage(pageId)) {
          const href = `#/${pageId}`;
          if (location.hash !== href) location.hash = href;
          window.dispatchEvent(new HashChangeEvent('hashchange'));
          const titleKey =
            pageId === 'home'
              ? 'playground.command.home'
              : pageId === 'pack'
                ? 'doc.quick-start.pack.title'
                : pageId === 'sponsors'
                  ? 'playground.nav.sponsors'
                  : `doc.${pageId}.title`;
          const titleFallback: Record<string, string> = {
            home: 'Home',
            'quick-start': 'Quick Start',
            pack: 'Pack Builder',
            showcase: 'Showcase',
            sponsors: 'Sponsors',
            overview: 'Overview',
            browsers: 'Browsers',
          };
          return {
            ok: true,
            text: JSON.stringify({
              opened: pageId,
              title: t(titleKey, titleFallback[pageId] || pageId),
              product: 'k3ui',
              href,
            }),
          };
        }
        const c = findComponent(pageId);
        if (!c) {
          return {
            ok: false,
            text: `Unknown page "${raw}". Use search_docs or list_components first.`,
          };
        }
        const href = `#/${c.id}`;
        if (location.hash !== href) location.hash = href;
        /* Always notify — some hosts ignore a no-op hash write. */
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        return {
          ok: true,
          text: JSON.stringify({
            opened: c.id,
            title: t(c.titleKey, c.title),
            product: catalogEntryProduct(c),
            href,
          }),
        };
      }
      case 'suggest_markup': {
        const raw = String(args.pageId || '').trim();
        const pageId =
          resolveAssistantPageId(raw) || resolvePageId(raw);
        if (!pageId) return { ok: false, text: 'pageId is required' };
        const snip = USAGE_BY_PAGE[pageId];
        if (!snip) {
          const c = findComponent(pageId);
          return {
            ok: false,
            text: c
              ? `No Usage snippet registered for "${pageId}" yet. Open #/${pageId} and check the live demos.`
              : `Unknown page "${pageId}".`,
          };
        }
        return {
          ok: true,
          text: JSON.stringify({
            pageId,
            components: snip.components,
            html: snip.html,
            css: snip.css || null,
            js: buildUsageJs(snip),
          }),
        };
      }
      case 'list_components': {
        const category = String(args.category || '').trim();
        const product = String(args.product || 'all').trim().toLowerCase();
        let pool = DOC_COMPONENTS.filter(
          (c) => c.category !== 'Resources',
        );
        if (category) {
          pool = pool.filter(
            (c) => c.category.toLowerCase() === category.toLowerCase(),
          );
        }
        if (product === 'k3ui' || product === 'k3ux') {
          pool = pool.filter((c) => catalogEntryProduct(c) === product);
        }
        const items = pool.slice(0, 80).map((c) => hitPayload(c, t));
        return {
          ok: true,
          text: JSON.stringify({
            count: items.length,
            categories: DOC_CATEGORIES,
            items,
          }),
        };
      }
      case 'explain_token': {
        return explainGeneric(String(args.query || ''));
      }
      case 'get_page_specs': {
        const raw = String(args.pageId || '').trim();
        const pageId =
          resolveAssistantPageId(raw) || resolvePageId(raw);
        if (!pageId) return { ok: false, text: 'pageId is required' };
        const tables = docTablesForPage(pageId);
        if (!tables.length) {
          return {
            ok: false,
            text: `No API tables for "${pageId}".`,
          };
        }
        return {
          ok: true,
          text: JSON.stringify({
            pageId,
            tables: tables.map((s) => ({
              id: s.id,
              title: s.title,
              columns: s.columns,
              rows: s.rows.slice(0, 24),
            })),
          }),
        };
      }
      case 'answer_question': {
        const question = String(args.question || args.query || '').trim();
        if (!question) return { ok: false, text: 'question is required' };
        const kb = await ensureKnowledge(t);
        const lang = (document.documentElement.lang || 'fr').slice(0, 2);
        const answer = kb.answer(question, { lang });
        const link = (e: { title: string; href?: string }) => ({
          title: e.title,
          href: e.href,
        });
        if (!answer) {
          /* Only suggest pages that share at least half of the question's words. */
          const near = kb
            .search(question, { lang, limit: 6 })
            .filter((h) => h.coverage >= 0.5)
            .slice(0, 3);
          return {
            ok: false,
            text: JSON.stringify({
              answer: null,
              suggestions: near.map((h) => link(h.entry)),
            }),
          };
        }
        return {
          ok: true,
          text: JSON.stringify({
            answer: answer.text,
            title: answer.entry.title,
            href: answer.entry.href,
            source: answer.entry.source,
            confidence: answer.confidence,
            related: answer.related.map((h) => link(h.entry)),
          }),
        };
      }
      default:
        return { ok: false, text: `Unknown tool: ${name}` };
    }
  } catch (e) {
    return {
      ok: false,
      text: `Tool failed (${e instanceof Error ? e.message : 'error'})`,
    };
  }
}
