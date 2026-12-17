import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DOC_COMPONENTS } from '../../playground/catalog.js';
import { enhanceAllDemos } from '../../playground/demo-enhance.js';
import {
  AUTO_DOC_M3_PAGES,
  AUTO_DOC_M3_TABS,
  HAND_MADE_DOC_M3_PAGES,
  docM3BadgesFor,
  isAutoDocM3Page,
} from '../../playground/doc-m3-auto-pages.js';
import {
  AUTO_SHELL_ATTR,
  AUTO_TAB_ATTR,
  AUTO_COMPLETE_ATTR,
  DEMO_ENHANCED_ATTR,
  autoDocContract,
  completeAutoDocPage,
  prepareAutoDocPageBody,
  shortLiveLabel,
  upgradeAutoDocPage,
} from '../../playground/doc-m3-auto-shell.js';
import { docPageTabsFor, docRouteHash, parseDocRoute } from '../../playground/doc-route.js';

/**
 * Generic M3 doc shell: every component / utility / animation / style page
 * of the real index.html is upgraded (after the boot demo enhancer) to the
 * Buttons layout — hero · tabs · feature list · TOC · themed frames · live
 * option groups.
 */
const root = path.resolve(__dirname, '../../playground');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const subset = new Set<string>(JSON.parse(fs.readFileSync(path.join(root, 'icons.json'), 'utf8')));
const pageIds = [...AUTO_DOC_M3_PAGES];
const upgraded = new Map<string, boolean>();

function article(id: string): HTMLElement {
  return document.querySelector<HTMLElement>(`.comp-page[data-page="${id}"]`)!;
}

beforeAll(() => {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.body.replaceWith(document.adoptNode(parsed.body));
  enhanceAllDemos(document);
  for (const id of pageIds) {
    const ok = upgradeAutoDocPage(article(id), id) && completeAutoDocPage(article(id), id);
    upgraded.set(id, ok);
  }
}, 120_000);

describe('auto doc pages registry', () => {
  it('covers every catalog page except the hand-made shells and resources', () => {
    const expected = DOC_COMPONENTS.filter(
      (c) => c.category !== 'Resources' && !HAND_MADE_DOC_M3_PAGES.has(c.id),
    ).map((c) => c.id);
    expect(pageIds.sort()).toEqual([...new Set(expected)].sort());
    for (const id of HAND_MADE_DOC_M3_PAGES) expect(isAutoDocM3Page(id)).toBe(false);
  });

  it('badges: official / custom / foundation / utility + Expressive + k3ux', () => {
    expect(docM3BadgesFor('switch').kind).toBe('official');
    expect(docM3BadgesFor('loading')).toEqual({ kind: 'official', expressive: true, k3ux: false });
    expect(docM3BadgesFor('ripple').kind).toBe('custom');
    expect(docM3BadgesFor('typography')).toMatchObject({ kind: 'foundation', expressive: true });
    expect(docM3BadgesFor('confetti').k3ux).toBe(true);
  });
});

describe('routes', () => {
  it('auto pages expose Overview · Specs · Accessibility deep links', () => {
    expect(docPageTabsFor('switch')).toEqual(AUTO_DOC_M3_TABS);
    expect(parseDocRoute('switch')).toEqual({ pageId: 'switch', tab: 'overview' });
    expect(parseDocRoute('switch/specs')).toEqual({ pageId: 'switch', tab: 'specs' });
    expect(parseDocRoute('switch/develop')).toEqual({ pageId: 'switch', tab: 'specs' });
    expect(parseDocRoute('switch/accessibility')).toEqual({
      pageId: 'switch',
      tab: 'accessibility',
    });
    /* No guidelines pane on generated pages. */
    expect(parseDocRoute('switch/guidelines')).toEqual({ pageId: 'switch', tab: 'overview' });
    expect(docRouteHash('switch', 'specs')).toBe('#/switch/specs');
    expect(docRouteHash('switch', 'overview')).toBe('#/switch');
  });

  it('leaves hand-made shells on their own tab sets', () => {
    expect(docPageTabsFor('buttons')).toContain('guidelines');
    expect(parseDocRoute('buttons/guidelines')).toEqual({ pageId: 'buttons', tab: 'guidelines' });
  });
});

describe('shortLiveLabel', () => {
  it('keeps short labels and cuts long ones at a separator', () => {
    expect(shortLiveLabel('Outlined')).toBe('Outlined');
    expect(shortLiveLabel('Off — track outlined, handle 16dp')).toBe('Off');
    expect(shortLiveLabel('Label surface (default)')).toBe('Label surface');
  });

  it('word-truncates when no separator fits', () => {
    const out = shortLiveLabel('Supporting text under every field when the label is long');
    expect(out.endsWith('…')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(22);
  });
});

describe('upgradeAutoDocPage (real index.html)', () => {
  it('upgrades every page', () => {
    const failed = pageIds.filter((id) => !upgraded.get(id));
    expect(failed).toEqual([]);
  });

  it('builds hero · sentinel · sticky tabs · toc shell in that order', () => {
    for (const id of pageIds) {
      const page = article(id);
      const c = autoDocContract(id);
      expect(page.getAttribute(AUTO_SHELL_ATTR), id).toBe(id);
      expect(page.getAttribute('data-doc-m3-shell'), id).toBe(id);
      const [hero, sentinel, sticky, shell] = [...page.children] as HTMLElement[];
      expect(page.children.length, id).toBe(4);
      expect(hero!.id, id).toBe(c.heroId);
      expect(hero!.matches('.doc-hero.doc-hero--split.special'), id).toBe(true);
      expect(hero!.querySelector('.doc-hero__copy h1')?.textContent?.trim(), id).toBeTruthy();
      expect(hero!.querySelectorAll('.doc-hero__badges k3-chip').length, id).toBeGreaterThan(0);
      expect(
        hero!.querySelector('.doc-hero__actions > :is(.doc-hero__sample, .doc-hero__icon-tile)'),
        id,
      ).toBeTruthy();
      expect(hero!.querySelector(`k3-icon-button#${c.heroToggleId}`), id).toBeTruthy();
      expect(sentinel!.id, id).toBe(c.sentinelId);
      expect(sticky!.querySelector(`k3-tabs#${c.tabsId}[variant="pill"]`), id).toBeTruthy();
      expect(shell!.matches('.doc-tab-shell.k3-toc-layout'), id).toBe(true);
      const toc = shell!.querySelector(`aside.k3-toc-layout__toc > k3-toc#${c.tocId}`);
      expect(toc?.getAttribute('scroll-root'), id).toBe('.shell-scroll');
      for (const tab of AUTO_DOC_M3_TABS) {
        expect(shell!.querySelector(`.k3-toc-layout__content > [${AUTO_TAB_ATTR}="${tab}"]`), id)
          .toBeTruthy();
      }
      expect(shell!.querySelector('[data-doc-mount="specs"]'), id).toBeTruthy();
      expect(shell!.querySelector('[data-doc-mount="a11y"]'), id).toBeTruthy();
      expect(page.querySelector('.comp-category'), id).toBeNull();
    }
  });

  it('is idempotent', () => {
    const page = article('switch');
    const before = page.innerHTML;
    expect(upgradeAutoDocPage(page, 'switch')).toBe(true);
    expect(completeAutoDocPage(page, 'switch')).toBe(true);
    expect(page.hasAttribute(AUTO_COMPLETE_ATTR)).toBe(true);
    expect(page.innerHTML).toBe(before);
    expect(upgradeAutoDocPage(article('buttons'), 'buttons')).toBe(false);
  });

  it('turns multi-case frames into one live stage + connected option group', () => {
    let blocks = 0;
    for (const id of pageIds) {
      article(id)
        .querySelectorAll<HTMLElement>('[data-m3-live-block]')
        .forEach((block) => {
          blocks++;
          const cases = [...block.querySelectorAll<HTMLElement>('[data-m3-live-case]')];
          const opts = [...block.querySelectorAll<HTMLElement>('[data-m3-live-opt]')];
          const group = block.querySelector('k3-button-group[data-m3-live-group]')!;
          expect(cases.length, id).toBeGreaterThanOrEqual(2);
          expect(cases.length, id).toBeLessThanOrEqual(6);
          expect(opts.length, id).toBe(cases.length);
          expect(cases.filter((c) => !c.hidden).map((c) => c.dataset.m3LiveCase), id).toEqual([
            '0',
          ]);
          expect(group.getAttribute('variant'), id).toBe('connected');
          expect(group.getAttribute('selection'), id).toBe('single');
          expect(group.hasAttribute('required'), id).toBe(true);
          expect(opts[0]!.hasAttribute('selected'), id).toBe(true);
          for (const o of opts) {
            const label = o.querySelector('[data-m3-live-label]')?.textContent ?? '';
            expect(label.length, `${id}: ${label}`).toBeGreaterThan(0);
            expect(label.length, `${id}: ${label}`).toBeLessThanOrEqual(23);
          }
          expect(block.querySelector('.doc-m3-live-caption')?.textContent?.trim(), id).toBeTruthy();
        });
    }
    expect(blocks).toBeGreaterThan(100);
  });

  it('ships the actionable split-button and determinate loading demos as live blocks', () => {
    const split = article('buttons-split').querySelector(
      '[data-m3-live-block]:has(k3-split-button[actionable])',
    );
    expect(split?.querySelectorAll('[data-m3-live-opt]').length).toBe(2);
    const loading = article('loading').querySelector(
      '[data-m3-live-block]:has(k3-loading-indicator[value])',
    );
    expect(loading?.querySelectorAll('[data-m3-live-opt]').length).toBe(3);
    expect(loading?.querySelector('k3-loading-indicator[max="80"][contained]')).toBeTruthy();
  });

  it('anchors TOC entries on visible section titles only', () => {
    /* Articles are hidden while inactive — that must not empty the TOC. */
    expect(article('switch').hidden).toBe(true);
    expect(article('switch').querySelectorAll('[data-doc-m3-toc]').length).toBeGreaterThanOrEqual(3);
    const withToc = pageIds.filter((id) => article(id).querySelector('[data-doc-m3-toc]'));
    expect(withToc.length).toBeGreaterThanOrEqual(110);
    for (const id of pageIds) {
      const overview = article(id).querySelector(`[${AUTO_TAB_ATTR}="overview"]`)!;
      overview.querySelectorAll<HTMLElement>('[data-doc-m3-toc]').forEach((t) => {
        expect(t.id, id).toMatch(new RegExp(`^${id}-ov-`));
        expect(t.hidden, id).toBe(false);
        expect(t.closest('.demo-frame, .demo-case'), id).toBeNull();
      });
    }
  });

  it('hides column titles the enhancer lifted above a frame (text-field variants)', () => {
    const overview = article('text-field').querySelector(`[${AUTO_TAB_ATTR}="overview"]`)!;
    const outlined = [...overview.querySelectorAll<HTMLElement>('.section-head')].find(
      (h) => h.textContent?.trim() === 'Outlined',
    );
    expect(outlined?.hidden).toBe(true);
    expect(outlined?.hasAttribute('data-doc-m3-toc')).toBe(false);
  });

  it('caps the hero sample at 1–2 live controls (interactive, not icon)', () => {
    const sample = article('text-field').querySelector('.doc-hero__sample')!;
    expect(sample.querySelectorAll('k3-text-field').length).toBeLessThanOrEqual(2);
    expect(sample.querySelectorAll('k3-text-field').length).toBeGreaterThanOrEqual(1);
    expect(sample.querySelector('[id]')).toBeNull();
    expect(sample.hasAttribute('inert')).toBe(false);
    expect(sample.getAttribute('aria-hidden')).toBeNull();
    /* Prefer interactive samples over icon tiles on typical component pages. */
    expect(article('switch').querySelector('.doc-hero__sample')).toBeTruthy();
    expect(article('slider').querySelector('.doc-hero__sample')).toBeTruthy();
    expect(article('switch').querySelector('.doc-hero__icon-tile')).toBeNull();
    let samples = 0;
    let icons = 0;
    for (const id of pageIds) {
      const page = article(id);
      const s = page.querySelector('.doc-hero__sample');
      const icon = page.querySelector('.doc-hero__icon-tile');
      if (s) {
        samples++;
        expect(s.hasAttribute('inert'), id).toBe(false);
        expect([...s.querySelectorAll('*')].some((n) => n.localName.startsWith('k3-')), id).toBe(
          true,
        );
      }
      if (icon) icons++;
    }
    /* Majority of auto pages should get a live sample, not an icon tile. */
    expect(samples).toBeGreaterThan(icons);
    expect(samples / (samples + icons)).toBeGreaterThan(0.6);
  });

  it('never duplicates ids it creates', () => {
    const seen = new Map<string, number>();
    document.querySelectorAll('[id]').forEach((n) => seen.set(n.id, (seen.get(n.id) ?? 0) + 1));
    const created = pageIds.flatMap((id) => {
      const c = autoDocContract(id);
      const own = [c.heroId, c.heroThemeId, c.heroToggleId, c.sentinelId, c.stickyId, c.tabsId, c.tocId];
      const anchors = [...article(id).querySelectorAll('[data-doc-m3-toc][id]')].map((n) => n.id);
      return [...own, ...anchors];
    });
    expect(created.filter((id) => seen.get(id) !== 1)).toEqual([]);
  });

  it('only renders icons the self-hosted Material Symbols subset contains', () => {
    const used = new Set<string>(['dark_mode', 'light_mode']);
    for (const id of pageIds) {
      const page = article(id);
      page
        .querySelectorAll('.doc-hero [data-k3-icon], .doc-feature-list [data-k3-icon]')
        .forEach((n) => used.add(n.getAttribute('data-k3-icon')!));
      (page.querySelector('k3-tabs.doc-page-tabs')?.getAttribute('icons') ?? '')
        .split(',')
        .filter(Boolean)
        .forEach((n) => used.add(n));
    }
    expect([...used].filter((n) => !subset.has(n)).sort()).toEqual([]);
  });
});

describe('prepareAutoDocPageBody (stamp time — before the nodes connect)', () => {
  const source = new DOMParser().parseFromString(html, 'text/html');

  const k3Count = (root: ParentNode): number =>
    [...root.querySelectorAll('*')].filter((n) => n.localName.startsWith('k3-')).length;

  function stamp(id: string): {
    live: HTMLElement;
    body: HTMLElement;
    nodes: Node[] | null;
    components: [number, number];
  } {
    const original = source.querySelector<HTMLElement>(`.comp-page[data-page="${id}"]`)!;
    const live = document.importNode(original, false) as HTMLElement;
    const tpl = document.createElement('template');
    tpl.innerHTML = original.innerHTML;
    const before = k3Count(tpl.content);
    const nodes = prepareAutoDocPageBody(live, tpl.content);
    const body = document.createElement('div');
    if (nodes) body.append(...nodes);
    return { live, body, nodes, components: [before, k3Count(body)] };
  }

  it('creates no component at stamp time — only plain structure', () => {
    for (const id of ['text-field', 'charts-bar', 'switch', 'buttons-split', 'loading', 'tree']) {
      const { components } = stamp(id);
      expect(components[1], id).toBe(components[0]);
    }
  });

  it('builds the same shell on a detached body as on the live page', () => {
    for (const id of ['text-field', 'charts-bar', 'switch', 'buttons-split', 'loading']) {
      const { live, body: detached, nodes } = stamp(id);
      expect(nodes, id).not.toBeNull();
      expect(live.getAttribute(AUTO_SHELL_ATTR), id).toBe(id);
      expect(live.getAttribute('data-doc-m3-shell'), id).toBe(id);
      expect(live.hasAttribute(DEMO_ENHANCED_ATTR), id).toBe(true);
      /* Streamed into its article, then completed at first visit. */
      live.append(...detached.childNodes);
      expect(completeAutoDocPage(live, id), id).toBe(true);
      const body = live;
      const ref = article(id);
      const count = (root: ParentNode, sel: string): number => root.querySelectorAll(sel).length;
      for (const sel of [
        '.doc-hero',
        '[data-m3-live-block]',
        '[data-m3-live-opt]',
        '.doc-feature-list li',
        '[data-doc-m3-toc]',
        '.doc-hero__sample, .doc-hero__icon-tile',
      ]) {
        expect(count(body, sel), `${id} ${sel}`).toBe(count(ref, sel));
      }
      expect(body.querySelector('.doc-hero__copy h1')?.textContent).toBe(
        ref.querySelector('.doc-hero__copy h1')?.textContent,
      );
    }
  });

  it('keeps enhancer-lifted column titles on a detached body (then hides them)', () => {
    const { body } = stamp('text-field');
    const outlined = [...body.querySelectorAll<HTMLElement>('.section-head')].find(
      (h) => h.textContent?.trim() === 'Outlined',
    );
    expect(outlined?.hidden).toBe(true);
  });

  it('leaves hand-made shells and hub pages to the regular path', () => {
    expect(stamp('buttons').nodes).toBeNull();
    expect(stamp('quick-start').nodes).toBeNull();
  });
});
