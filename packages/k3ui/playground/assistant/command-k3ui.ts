/**
 * `/k3ui [composant]` — list K3ui components, or show one.
 *
 *   /k3ui            → every K3ui component, grouped by category (chips)
 *   /k3ui buttons    → card for that component (id, English or French name:
 *   /k3ui boutons      “boutons”, “Boutons”, “k3-button”… all resolve)
 */
import {
  CATALOG_KEYWORDS,
  DOC_CATEGORIES,
  DOC_COMPONENTS,
  catalogEntryMatches,
  catalogEntryProduct,
  normalizeCatalogQuery,
  stemCatalogQuery,
  type DocComponent,
} from '../catalog.js';
import { USAGE_BY_PAGE } from '../usage-snippets.js';
import type { CommandChoice, CommandEmbed, SlashCommand } from './commands.js';

type TranslateFn = (key: string, fallback?: string) => string;

/** K3ui components only (no k3ux, no style / resource pages). */
export function k3uiComponents(): DocComponent[] {
  return DOC_COMPONENTS.filter(
    (c) =>
      catalogEntryProduct(c) === 'k3ui' && c.category !== 'Styles' && c.category !== 'Resources',
  );
}

const categoryRank = (c: DocComponent) => (DOC_CATEGORIES as readonly string[]).indexOf(c.category);

function byCatalogOrder(t: TranslateFn) {
  return (a: DocComponent, b: DocComponent) =>
    categoryRank(a) - categoryRank(b) ||
    t(a.titleKey, a.title).localeCompare(t(b.titleKey, b.title));
}

/** Tags of a component (from its Usage snippet), e.g. `k3-button`. */
export function componentTags(c: DocComponent): string[] {
  return USAGE_BY_PAGE[c.id]?.components ?? [];
}

/**
 * Ranked matches for what the user typed — ids, English titles, French
 * titles, tags and the catalog aliases (`boutons` → `buttons`).
 */
export function matchK3uiComponents(
  query: string,
  t: TranslateFn,
): Array<{ component: DocComponent; score: number }> {
  const pool = k3uiComponents();
  const q = normalizeCatalogQuery(query).replace(/^<|>$/g, '');
  if (!q) {
    return pool.sort(byCatalogOrder(t)).map((component) => ({ component, score: 1 }));
  }
  const stem = stemCatalogQuery(q);
  const scored = pool.map((c) => {
    const family = c.id.split('-')[0] ?? c.id;
    const isRoot = c.id === family;
    const names = [c.id, c.title, t(c.titleKey, c.title), ...componentTags(c)].map(
      normalizeCatalogQuery,
    );
    const aliases = (CATALOG_KEYWORDS[c.id] ?? CATALOG_KEYWORDS[family] ?? []).map(
      normalizeCatalogQuery,
    );
    const words = names.flatMap((n) => n.split(/[\s-]+/));
    let score = 0;
    if (names.includes(q) || names.includes(stem)) score = 100;
    else if (aliases.includes(q) || aliases.includes(stem)) score = isRoot ? 95 : 60;
    else if (names.some((n) => n.startsWith(q))) score = 80;
    else if (words.some((w) => w.startsWith(q))) score = 70;
    else if (aliases.some((a) => a.startsWith(q))) score = isRoot ? 65 : 45;
    else if (names.some((n) => n.includes(q) || n.includes(stem))) score = 50;
    else if (catalogEntryMatches(c, c.category, q, t)) score = 20;
    /* Same tier: the family root (`buttons`) before its variants (`buttons-menu`). */
    if (score > 0 && score < 100 && isRoot) score += 1;
    return { component: c, score };
  });
  const order = byCatalogOrder(t);
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || order(a.component, b.component));
}

/** Best component for a typed value, or `undefined` when nothing is close. */
export function resolveK3uiComponent(query: string, t: TranslateFn): DocComponent | undefined {
  const top = matchK3uiComponents(query, t)[0];
  return top && top.score >= 50 ? top.component : undefined;
}

function categoryLabel(category: string, t: TranslateFn): string {
  return t(`playground.nav.${category.toLowerCase()}`, category);
}

function componentEmbed(c: DocComponent, t: TranslateFn): CommandEmbed {
  const title = t(c.titleKey, c.title);
  const tags = componentTags(c);
  const usage = USAGE_BY_PAGE[c.id];
  const fields = [
    {
      name: t('playground.assistant.cmd.fieldCategory', 'Category'),
      value: categoryLabel(c.category, t),
    },
    { name: t('playground.assistant.cmd.fieldId', 'Id'), value: c.id },
  ];
  if (tags.length) {
    fields.push({
      name: t('playground.assistant.cmd.fieldTag', 'Tag'),
      value: tags.map((tag) => `<${tag}>`).join(' · '),
    });
  }
  return {
    title,
    href: `#/${c.id}`,
    description: t(c.blurbKey, ''),
    fields,
    actions: [
      {
        label: t('playground.assistant.cmd.open', 'Open page'),
        icon: 'arrow_forward',
        variant: 'filled',
        href: `#/${c.id}`,
      },
      ...(usage
        ? [
            {
              label: t('playground.assistant.cmd.code', 'Show code'),
              icon: 'code',
              variant: 'tonal' as const,
              run: (): CommandEmbed => ({
                title: `${title} — Usage`,
                href: `#/${c.id}`,
                code: { language: 'html', code: usage.html.trim() },
              }),
            },
          ]
        : []),
    ],
  };
}

function listEmbed(t: TranslateFn): CommandEmbed {
  const all = k3uiComponents().sort(byCatalogOrder(t));
  const groups = new Map<string, DocComponent[]>();
  for (const c of all) groups.set(c.category, [...(groups.get(c.category) ?? []), c]);
  return {
    title: t('playground.assistant.cmd.listTitle', 'K3ui components ({n})').replace(
      '{n}',
      String(all.length),
    ),
    description: t('playground.assistant.cmd.listHint', 'Type /k3ui <component> or tap a name.'),
    chipGroups: [...groups].map(([category, list]) => ({
      name: `${categoryLabel(category, t)} (${list.length})`,
      chips: list.map((c) => ({ label: t(c.titleKey, c.title), command: `/k3ui ${c.id}` })),
    })),
  };
}

function notFoundEmbed(query: string, t: TranslateFn): CommandEmbed {
  const near = matchK3uiComponents(query, t).slice(0, 6);
  return {
    tone: 'error',
    title: t('playground.assistant.cmd.notFound', 'No K3ui component matches “{q}”.').replace(
      '{q}',
      query,
    ),
    description: near.length
      ? t('playground.assistant.cmd.didYouMean', 'Did you mean:')
      : t('playground.assistant.cmd.tryList', 'Type /k3ui to see them all.'),
    chipGroups: near.length
      ? [
          {
            name: '',
            chips: near.map(({ component: c }) => ({
              label: t(c.titleKey, c.title),
              command: `/k3ui ${c.id}`,
            })),
          },
        ]
      : undefined,
  };
}

export function createK3uiCommand(t: TranslateFn): SlashCommand {
  const optionName = t('playground.assistant.cmd.k3ui.option', 'component');
  return {
    name: 'k3ui',
    icon: 'widgets',
    description: t('playground.assistant.cmd.k3ui.desc', 'List K3ui components, or show one'),
    options: [
      {
        name: optionName,
        description: t(
          'playground.assistant.cmd.k3ui.optionDesc',
          'Component name or id (e.g. buttons)',
        ),
        required: false,
        autocomplete: (value): CommandChoice[] =>
          matchK3uiComponents(value, t).map(({ component: c }) => ({
            name: t(c.titleKey, c.title),
            value: c.id,
            description: c.id,
          })),
      },
    ],
    run(args) {
      const value = (args[optionName] ?? '').trim();
      if (!value) return listEmbed(t);
      const c = resolveK3uiComponent(value, t);
      return c ? componentEmbed(c, t) : notFoundEmbed(value, t);
    },
  };
}
