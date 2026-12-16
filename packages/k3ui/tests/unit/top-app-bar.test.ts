import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  K3TopAppBar,
  default as TopAppBar,
} from '../../src/components/navigation/top-app-bar.js';

void TopAppBar;

describe('k3-top-app-bar', () => {
  let el: K3TopAppBar;

  beforeEach(async () => {
    el = document.createElement('k3-top-app-bar') as K3TopAppBar;
    el.scrollBehavior = 'none';
    el.textContent = 'Inbox';
    document.body.append(el);
    await el.updateComplete;
  });

  afterEach(() => el.remove());

  it('defaults to small / pinned API surface', () => {
    expect(el.variant).toBe('small');
    expect(el.size).toBe('small');
  });

  it('hosts and .bar are full-width (inline-size 100%)', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> })
      .styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(/:host\s*\{[\s\S]*?inline-size:\s*100%/);
    expect(cssText).toMatch(/\.bar\s*\{[\s\S]*?inline-size:\s*100%/);
  });

  it('playground stretches app bars full-width in demo frames', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(process.cwd(), 'playground/playground.css'), 'utf8');
    expect(css).toMatch(
      /#page-app-bar\s+\.demo-frame--cases\s*>\s*\.demo-case\s*>\s*\.demo-case-stage\s*>\s*k3-top-app-bar\s*\{[\s\S]*?width:\s*100%/,
    );
    expect(css).toMatch(/\.app-bar-scroll-demo\s*>\s*k3-top-app-bar\s*\{[\s\S]*?width:\s*100%/);
  });

  it('demo sandbox overlays the bar on its scroller (content follows the bar 1:1)', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(process.cwd(), 'playground/playground.css'), 'utf8');
    const demo = readFileSync(resolve(process.cwd(), 'playground/doc-app-bar-demo.ts'), 'utf8');
    expect(css).toMatch(/\.app-bar-scroll-demo\s*>\s*k3-top-app-bar\s*\{[\s\S]*?position:\s*absolute/);
    expect(css).toMatch(/\.app-bar-scroll-demo__scroller\s*\{[\s\S]*?position:\s*absolute/);
    expect(css).toMatch(
      /\.app-bar-scroll-demo__list\s*\{[\s\S]*?padding:\s*calc\(var\(--app-bar-scroll-demo-bar-h/,
    );
    /* Flat bar = same colour as the content behind it (fills only on scroll). */
    expect(css).toMatch(
      /\.app-bar-scroll-demo\s*\{[\s\S]*?background:\s*var\(--k3-sys-color-surface\);/,
    );
    expect(demo).toMatch(/expandedHeight/);
    expect(demo).toMatch(/--app-bar-scroll-demo-bar-h/);
  });

  it('doc-app-bar-demo wires live align after shell via delegation', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const demo = readFileSync(resolve(process.cwd(), 'playground/doc-app-bar-demo.ts'), 'utf8');
    const app = readFileSync(resolve(process.cwd(), 'playground/app.ts'), 'utf8');
    expect(demo).toMatch(/dataset\.abDelegated/);
    expect(demo).toMatch(/applyAppBarAlign/);
    expect(demo).toMatch(/applyAppBarSize/);
    expect(demo).toMatch(/applyAppBarScrollBehavior/);
    expect(demo).toMatch(/data-title-align/);
    expect(app).toMatch(/articleId === 'app-bar'[\s\S]*?wireAppBarOverviewLive/);
  });

  it('live align group uses labels=selected with left/center icons', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const html = readFileSync(resolve(process.cwd(), 'playground/index.html'), 'utf8');
    const en = readFileSync(resolve(process.cwd(), 'playground/i18n/en.json'), 'utf8');
    const fr = readFileSync(resolve(process.cwd(), 'playground/i18n/fr.json'), 'utf8');
    expect(html).toMatch(
      /labels="selected"[\s\S]*?data-i18n-aria-label="doc\.app-bar\.option\.align"[\s\S]*?data-k3-icon="format_align_left"[\s\S]*?doc\.app-bar\.align\.left[\s\S]*?data-k3-icon="format_align_center"[\s\S]*?doc\.app-bar\.align\.centered/,
    );
    expect(en).toMatch(/"doc\.app-bar\.align\.left":\s*"Left"/);
    expect(en).toMatch(/"doc\.app-bar\.align\.centered":\s*"Centered"/);
    expect(fr).toMatch(/"doc\.app-bar\.align\.left":\s*"Gauche"/);
    expect(fr).toMatch(/"doc\.app-bar\.align\.centered":\s*"Centré"/);
    expect(en).not.toMatch(/"doc\.app-bar\.align\.default"/);
    expect(fr).not.toMatch(/"doc\.app-bar\.align\.default"/);
  });

  it('merges size + scroll into one live cadre with app-bar-scroll-demo', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const html = readFileSync(resolve(process.cwd(), 'playground/index.html'), 'utf8');
    expect(html).toMatch(
      /data-ab-live="small"[\s\S]*?app-bar-scroll-demo[\s\S]*?data-ab-live-target[\s\S]*?data-ab-scroll-target[\s\S]*?data-ab-scroll-opt[\s\S]*?data-scroll="pinned"/,
    );
    expect(html).not.toMatch(/data-ab-scroll-live/);
  });

  it('maps legacy size to expressive variants', async () => {
    el.size = 'medium';
    await el.updateComplete;
    expect(el.variant).toBe('medium-flexible');
    expect(el.hasAttribute('data-two-rows')).toBe(true);
    el.size = 'large';
    await el.updateComplete;
    expect(el.variant).toBe('large-flexible');
  });

  it('maps align=center on small to center-aligned', async () => {
    el.variant = 'small';
    el.align = 'center';
    await el.updateComplete;
    expect(el.variant).toBe('center-aligned');
  });

  it('syncs data-title-align for center-aligned and flexible titleAlign', async () => {
    el.variant = 'center-aligned';
    await el.updateComplete;
    expect(el.getAttribute('data-title-align')).toBe('center');
    expect(el.shadowRoot?.querySelector('.bar')?.classList.contains('bar--center')).toBe(
      true,
    );

    el.variant = 'medium-flexible';
    el.align = 'start';
    el.titleAlign = 'start';
    await el.updateComplete;
    expect(el.getAttribute('data-title-align')).toBe('start');
    expect(el.shadowRoot?.querySelector('.bar')?.classList.contains('bar--center')).toBe(
      false,
    );

    el.titleAlign = 'center';
    await el.updateComplete;
    expect(el.getAttribute('data-title-align')).toBe('center');
    expect(el.hasAttribute('data-two-rows')).toBe(true);
  });

  it('ships centered title CSS driven by data-title-align', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> })
      .styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    /* Compose: centred on the bar, shifted off the nav / actions, truncated — never under them. */
    expect(cssText).toMatch(
      /data-title-align='center'\]\) \.bar \{[\s\S]*?grid-template-columns:\s*minmax\(max-content,\s*1fr\)\s*minmax\(0,\s*max-content\)\s*minmax\(max-content,\s*1fr\)/,
    );
    expect(cssText).toMatch(/data-title-align='center'\]\) \.bar > \.headline \{[\s\S]*?grid-column:\s*2;/);
    expect(cssText).not.toMatch(/grid-column:\s*1\s*\/\s*-1/);
    const centeredHeadline = /data-title-align='center'\]\) \.bar > \.headline \{[^}]*\}/.exec(cssText)?.[0] ?? '';
    expect(centeredHeadline).not.toContain('pointer-events');
    expect(cssText).toMatch(
      /data-title-align='center'\]\[data-two-rows\][\s\S]*?\.expanded\s*>\s*\.headline/,
    );
  });

  it('title insets follow TopAppBarLayout (16dp without nav, 4 + 48 + 4 with nav, 16dp expanded)', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    /* max(TopAppBarTitleInset, navigation width) — no :first-child margin leaking into the expanded row. */
    expect(cssText).toMatch(
      /\.navigation \{[\s\S]*?min-inline-size:\s*var\(--k3-top-app-bar-title-inset\)/,
    );
    expect(cssText).not.toMatch(/\.headline:first-child/);
    expect(cssText).toMatch(
      /\[data-two-rows\]\) \.expanded > \.headline \{[\s\S]*?grid-template-columns:\s*var\(--k3-top-app-bar-title-inset\)\s*minmax\(0,\s*1fr\)\s*var\(--k3-top-app-bar-pad-inline\)/,
    );
  });

  it('renders expanded row for flexible variants', async () => {
    el.variant = 'medium-flexible';
    el.subtitle = 'Supporting';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.expanded')).toBeTruthy();
    expect(el.hasAttribute('data-subtitle')).toBe(true);
    const expandedTitle = el.shadowRoot?.querySelector('.expanded .title-text');
    expect(expandedTitle?.textContent?.trim()).toBe('Inbox');
    expect(el.shadowRoot?.querySelector('.expanded .subtitle-text')?.textContent).toBe(
      'Supporting',
    );
  });

  it('Compose: medium/large shrink expandedHeight when subtitle is cleared', async () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    /* Tokens: medium 112→136 · large 120→152 (TopAppBarDefaults). */
    expect(cssText).toMatch(/variant='medium-flexible'[\s\S]*?expanded-height:\s*7rem/);
    expect(cssText).toMatch(
      /medium-flexible'\]\[data-subtitle\][\s\S]*?expanded-height:\s*8\.5rem/,
    );
    expect(cssText).toMatch(/variant='large-flexible'[\s\S]*?expanded-height:\s*7\.5rem/);
    expect(cssText).toMatch(
      /large-flexible'\]\[data-subtitle\][\s\S]*?expanded-height:\s*9\.5rem/,
    );
    /* Spec row via the expanded-row track — the bar hugs wrapped titles (no fixed cap). */
    expect(cssText).toMatch(
      /\[data-two-rows\]\) \.bar \{[\s\S]*?grid-template-rows:\s*var\(--k3-top-app-bar-collapsed-height\)\s*var\(--k3-top-app-bar-expanded-row\)/,
    );
    expect(cssText).not.toMatch(/max-block-size:\s*var\(--k3-top-app-bar-expanded-height\)/);

    el.variant = 'medium-flexible';
    el.subtitle = 'Supporting line';
    await el.updateComplete;
    expect(el.hasAttribute('data-subtitle')).toBe(true);
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-expanded-row'))).toBe(72);

    el.subtitle = '';
    await el.updateComplete;
    expect(el.hasAttribute('data-subtitle')).toBe(false);
    /* Never keeps the previous row (stale 72 clipped the title at 112). */
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-expanded-row'))).toBe(48);

    el.variant = 'large-flexible';
    el.subtitle = 'With subtitle';
    await el.updateComplete;
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-expanded-row'))).toBe(88);
  });

  it('expanded row hugs the headline and keeps the baseline padding (Compose Arrangement.Bottom)', async () => {
    el.variant = 'medium-flexible';
    await el.updateComplete;
    const root = el.shadowRoot!;
    const headline = root.querySelector('.expanded > .headline') as HTMLElement;
    const metrics = root.querySelector('.metrics') as HTMLElement;
    const probe = root.querySelector('.expanded .title .baseline-probe') as HTMLElement;
    expect(headline && metrics && probe).toBeTruthy();
    const rect = (top: number) => ({ top }) as DOMRect;
    /* Spec row 48 (112 − 64), titleBottomPadding 24. */
    Object.defineProperty(metrics, 'offsetHeight', { configurable: true, get: () => 48 });
    Object.defineProperty(metrics, 'offsetWidth', { configurable: true, get: () => 24 });
    const measure = (
      el as unknown as { measureExpandedRowHeight: () => number }
    ).measureExpandedRowHeight.bind(el);
    const layout = (content: number, baseline: number): void => {
      Object.defineProperty(headline, 'offsetHeight', { configurable: true, get: () => content });
      headline.getBoundingClientRect = () => rect(100);
      probe.getBoundingClientRect = () => rect(100 + baseline);
    };

    /* One line (36dp, baseline 28): row 48, the line box ends 12dp above the bottom. */
    layout(36, 28);
    expect(measure()).toBe(48);
    expect(el.style.getPropertyValue('--k3-top-app-bar-title-gap')).toBe('12px');

    /* Three wrapped lines: the bar grows to the headline (row = content, no gap). */
    layout(108, 100);
    expect(measure()).toBe(108);
    expect(el.style.getPropertyValue('--k3-top-app-bar-expanded-row')).toBe('108px');
    expect(el.style.getPropertyValue('--k3-top-app-bar-title-gap')).toBe('0px');

    /* Room to spare: the last baseline sits exactly titleBottomPadding above the bottom. */
    Object.defineProperty(metrics, 'offsetHeight', { configurable: true, get: () => 80 });
    layout(36, 28);
    expect(measure()).toBe(80);
    expect(el.style.getPropertyValue('--k3-top-app-bar-title-gap')).toBe('16px');
  });

  it('shows subtitle on small / center-aligned (single-row)', async () => {
    el.variant = 'small';
    el.subtitle = 'All inboxes';
    await el.updateComplete;
    expect(el.hasAttribute('data-subtitle')).toBe(true);
    expect(el.shadowRoot?.querySelector('.bar > .headline .subtitle.has')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('.bar > .headline .subtitle')?.textContent).toContain(
      'All inboxes',
    );

    el.variant = 'center-aligned';
    el.titleAlign = 'center';
    await el.updateComplete;
    expect(el.getAttribute('data-title-align')).toBe('center');
    expect(el.hasAttribute('data-subtitle')).toBe(true);
  });

  it('coerces slotted icon-buttons without variant to standard', async () => {
    const btn = document.createElement('k3-icon-button');
    btn.setAttribute('slot', 'leading');
    el.append(btn);
    el.dispatchEvent(new Event('slotchange', { bubbles: true }));
    await el.updateComplete;
    /* syncSlots runs on slotchange (capture) — force a sync */
    (el as unknown as { syncSlots: () => void }).syncSlots?.();
    expect(btn.getAttribute('variant')).toBe('standard');
  });

  it('reflects blur attribute via blurred property', async () => {
    expect(el.hasAttribute('blur')).toBe(false);
    expect(el.blurred).toBe(false);
    el.blurred = true;
    await el.updateComplete;
    expect(el.hasAttribute('blur')).toBe(true);
    el.removeAttribute('blur');
    await el.updateComplete;
    expect(el.blurred).toBe(false);
  });

  it('does not clobber HTMLElement.blur()', async () => {
    el.blurred = true;
    await el.updateComplete;
    expect(typeof el.blur).toBe('function');
    expect(() => el.blur()).not.toThrow();
  });

  it('applies backdrop blur styles when blur is set', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> })
      .styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(/:host\(\[blur\]\)\s*\.bar/);
    expect(cssText).toMatch(/backdrop-filter:\s*blur\(/);
    expect(cssText).toMatch(/prefers-reduced-transparency:\s*reduce/);
    expect(cssText).toContain('--k3-appbar-blur');
    expect(cssText).toMatch(/--k3-appbar-blur-fill:\s*72%/);
  });

  it('sticky only pins — blur is a separate option', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const src = readFileSync(
      resolve(process.cwd(), 'src/components/navigation/top-app-bar.styles.ts'),
      'utf8',
    );
    expect(src).toMatch(/:host\(\[sticky\]\)\s*\{[\s\S]*?position:\s*sticky/);
    expect(src).not.toMatch(
      /:host\(\[sticky\]\)\s*\.bar\s*\{[\s\S]*?backdrop-filter/,
    );
  });

  it('wires scroll-behavior data attribute for enter-always', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    scroller.innerHTML = '<div style="height:400px"></div>';
    document.body.append(scroller);
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(el.getAttribute('data-scroll-behavior')).toBe('enter-always');
    scroller.remove();
  });

  it('freezes single-row collapsible height while enter-always is collapsing', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 400, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    const barEl = el.shadowRoot?.querySelector('.bar') as HTMLElement;
    Object.defineProperty(barEl, 'offsetHeight', { configurable: true, get: () => 64 });
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    Object.defineProperty(scroller, 'scrollTop', { value: 40, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    /* Mid-collapse: bar layout height would read smaller — must not shrink the limit. */
    Object.defineProperty(barEl, 'offsetHeight', { configurable: true, get: () => 24 });
    const measure = (
      el as unknown as { measureCollapsibleHeight: () => number }
    ).measureCollapsibleHeight.bind(el);
    expect(measure()).toBeGreaterThanOrEqual(64);
    scroller.remove();
  });

  it('enter-always writes a negative height offset so layout can shrink upward', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 400, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    Object.defineProperty(scroller, 'scrollTop', { value: 40, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    const offset = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(offset).toBeLessThan(0);
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    /* Compose SingleRowTopAppBar: the row height follows the offset, content stays centred. */
    expect(cssText).toMatch(
      /data-scroll-behavior='enter-always'\]:not\(\[data-two-rows\]\)\) \.bar[\s\S]*?block-size:\s*calc\([\s\S]*?max\(0px,\s*calc\(var\(--k3-top-app-bar-collapsed-height\)\s*\+\s*var\(--k3-top-app-bar-offset\)\)\)/,
    );
    expect(cssText).toMatch(
      /data-scroll-behavior='enter-always'\]:not\(\[data-two-rows\]\)\) \.bar[\s\S]*?align-items:\s*center/,
    );
    expect(cssText).not.toMatch(/translate:\s*0\s*var\(--k3-top-app-bar-offset\)/);
    scroller.remove();
  });

  it('pinned two-rows stays expanded and fills on scroll (Fixée — Compose pinned)', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.variant = 'medium-flexible';
    el.subtitle = 'Subtitle';
    el.scrollTarget = scroller;
    el.scrollBehavior = 'pinned';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(el.hasAttribute('data-two-rows')).toBe(true);
    expect(el.getAttribute('data-scroll-behavior')).toBe('pinned');
    Object.defineProperty(scroller, 'scrollTop', {
      value: 120,
      configurable: true,
      writable: true,
    });
    scroller.dispatchEvent(new Event('scroll'));
    /* PinnedScrollBehavior never moves the height … */
    expect(el.style.getPropertyValue('--k3-top-app-bar-offset')).toBe('');
    expect(el.style.getPropertyValue('--k3-top-app-bar-expanded-title-opacity')).toBe('1');
    /* … and the container fills with surface container once content is under it. */
    expect(el.style.getPropertyValue('--k3-top-app-bar-color-fraction')).toBe('1');
    scroller.scrollTop = 0;
    scroller.dispatchEvent(new Event('scroll'));
    expect(el.style.getPropertyValue('--k3-top-app-bar-color-fraction')).toBe('0');
    scroller.remove();
  });

  it('enter-always two-rows only collapses the expanded row (small bar stays)', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.variant = 'medium-flexible';
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    Object.defineProperty(scroller, 'scrollTop', { value: 400, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    /* Compose TwoRowsTopAppBar: heightOffsetLimit = −(expanded row) = −48, never −112. */
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-48);
    expect(el.style.getPropertyValue('--k3-top-app-bar-collapsed-title-opacity')).toBe('1');
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).not.toMatch(/enter-always'\]\[data-two-rows\]\) \{/);
    scroller.remove();
  });

  it('exit-until-collapsed settles by scrolling the content with the bar', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    const calls: number[] = [];
    scroller.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts.top ?? NaN);
      scroller.scrollTop = opts.top ?? 0;
    }) as typeof scroller.scrollTo;
    document.body.append(scroller);
    el.variant = 'medium-flexible';
    el.scrollTarget = scroller;
    el.scrollBehavior = 'exit-until-collapsed';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    Object.defineProperty(scroller, 'scrollTop', { value: 20, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-20);
    /* Reduced motion → the settle jumps; below half → content back to the top (bar expanded). */
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    try {
      (el as unknown as { settle: () => void }).settle();
      expect(calls).toEqual([0]);
      scroller.scrollTop = 30;
      scroller.dispatchEvent(new Event('scroll'));
      calls.length = 0;
      (el as unknown as { settle: () => void }).settle();
      /* 30 / 48 ≥ half → content to the collapse distance (bar collapsed). */
      expect(calls).toEqual([48]);
    } finally {
      document.documentElement.removeAttribute('data-k3-reduce-motion');
      scroller.remove();
    }
  });

  it('enter-always settles with the content near the top, alone mid-list', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    const calls: number[] = [];
    scroller.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts.top ?? NaN);
    }) as typeof scroller.scrollTo;
    document.body.append(scroller);
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    const settle = (el as unknown as { settle: () => void }).settle.bind(el);
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    try {
      /* Tied (scrolled down 20 from the top): content goes back with the bar. */
      Object.defineProperty(scroller, 'scrollTop', { value: 20, configurable: true, writable: true });
      scroller.dispatchEvent(new Event('scroll'));
      settle();
      expect(calls).toEqual([0]);
      /* Mid-list reveal (untied): the bar snaps on its own, content stays. */
      calls.length = 0;
      scroller.scrollTop = 300;
      scroller.dispatchEvent(new Event('scroll'));
      scroller.scrollTop = 290;
      scroller.dispatchEvent(new Event('scroll'));
      expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-54);
      settle();
      expect(calls).toEqual([]);
      expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-64);
    } finally {
      document.documentElement.removeAttribute('data-k3-reduce-motion');
      scroller.remove();
    }
  });

  it('elastic overscroll (iOS rubber-band) neither tints nor collapses / reveals the bar', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 400, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.scrollTarget = scroller;
    el.scrollBehavior = 'enter-always';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    const offset = () => parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset') || '0');
    const scrollTo = (top: number) => {
      Object.defineProperty(scroller, 'scrollTop', { value: top, configurable: true, writable: true });
      scroller.dispatchEvent(new Event('scroll'));
    };
    try {
      /* Top bounce: −40 → 0 is not content movement. */
      scrollTo(-40);
      expect(el.hasAttribute('data-scrolled')).toBe(false);
      scrollTo(0);
      expect(offset()).toBe(0);
      expect(el.hasAttribute('data-scrolled')).toBe(false);
      /* Bottom bounce past max (320): the collapsed bar must not peek in. */
      scrollTo(320);
      expect(offset()).toBe(-64);
      scrollTo(360);
      scrollTo(320);
      expect(offset()).toBe(-64);
      expect(el.hasAttribute('data-scrolled')).toBe(true);
    } finally {
      scroller.remove();
    }
  });

  it('settles only after the finger / scrollbar thumb is released (Compose onPostFling)', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    const calls: number[] = [];
    scroller.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts.top ?? NaN);
    }) as typeof scroller.scrollTo;
    document.body.append(scroller);
    el.scrollTarget = scroller;
    el.scrollBehavior = 'exit-until-collapsed';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    const settle = (el as unknown as { settle: () => void }).settle.bind(el);
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    try {
      /* Finger down, drag 20px, hold still: no settle while touching. */
      scroller.dispatchEvent(new TouchEvent('touchstart', { bubbles: true }));
      Object.defineProperty(scroller, 'scrollTop', { value: 20, configurable: true, writable: true });
      scroller.dispatchEvent(new Event('scroll'));
      await wait(120);
      settle();
      expect(calls).toEqual([]);
      expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-20);
      /* Release → the debounced settle runs (content back to the top, bar expanded). */
      scroller.dispatchEvent(new TouchEvent('touchend', { bubbles: true }));
      await wait(120);
      expect(calls).toEqual([0]);

      /* Mouse on the scrollbar thumb: same until pointerup (window). */
      calls.length = 0;
      const down = new MouseEvent('pointerdown', { bubbles: true, button: 0 });
      Object.defineProperty(down, 'pointerType', { value: 'mouse' });
      scroller.dispatchEvent(down);
      scroller.scrollTop = 40;
      scroller.dispatchEvent(new Event('scroll'));
      await wait(120);
      expect(calls).toEqual([]);
      window.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
      await wait(120);
      /* 40 / 64 ≥ half → content to the collapse distance (bar collapsed). */
      expect(calls).toEqual([64]);
    } finally {
      document.documentElement.removeAttribute('data-k3-reduce-motion');
      scroller.remove();
    }
  });

  it('flexible headline wraps to two lines at most, then truncates (Material 3)', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    const rule = cssText.match(/:host\(\[data-two-rows\]\) \.expanded \.title \{[^}]*\}/)?.[0] ?? '';
    expect(rule).toContain('display: -webkit-box');
    expect(rule).toContain('-webkit-box-orient: vertical');
    expect(rule).toContain('-webkit-line-clamp: var(--k3-top-app-bar-headline-max-lines, 2)');
    expect(rule).toContain('overflow: hidden');
  });

  it('hands the leading / trailing icon colors to standard icon buttons', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /\.navigation ::slotted\(\*\) \{\s*--k3-icon-button-standard-color: var\(--k3-top-app-bar-leading-fg\);/,
    );
    expect(cssText).toMatch(
      /\.actions ::slotted\(\*\) \{\s*--k3-icon-button-standard-color: var\(--k3-top-app-bar-trailing-fg\);/,
    );
  });

  it('transparent option: clear container on scroll, icon buttons take a fill', async () => {
    el.transparent = true;
    await el.updateComplete;
    expect(el.hasAttribute('transparent')).toBe(true);
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /:host\(\[transparent\]\) \{\s*--k3-top-app-bar-bg: transparent;\s*--k3-top-app-bar-bg-scrolled: transparent;/,
    );
    expect(cssText).toMatch(
      /:host\(\[transparent\]\[scrolled\]\) \.navigation ::slotted\(\*\),\s*:host\(\[transparent\]\[scrolled\]\) \.actions ::slotted\(\*\) \{\s*--k3-icon-button-standard-container: var\(\s*--k3-top-app-bar-floating-button-container,\s*var\(--k3-sys-color-secondary-container\)\s*\);/,
    );
  });

  it('pads the window insets like Compose (Horizontal + Top), fill stays edge to edge', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    const bar = cssText.match(/\n\s*\.bar \{[\s\S]*?\n\s*\}/)?.[0] ?? '';
    expect(bar).toContain('padding-top: env(safe-area-inset-top, 0px)');
    expect(bar).toContain('padding-inline-start: calc(');
    expect(bar).toContain('--k3-shell-chrome-inset-start');
    expect(bar).toContain('--k3-shell-rail-inline-size');
    expect(bar).toContain('env(safe-area-inset-inline-end, env(safe-area-inset-right, 0px))');
    expect(cssText).toContain('--k3-shell-rail-inline-size');
  });

  it('pinned keeps a Flexible collapsed preview while scrolling', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.variant = 'medium-flexible';
    el.scrollTarget = scroller;
    el.scrollBehavior = 'pinned';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    el.setCollapsed(true, { animate: false });
    Object.defineProperty(scroller, 'scrollTop', { value: 50, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'))).toBe(-48);
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    scroller.remove();
  });

  it('expandedHeight ignores scroll collapse but follows a Flexible preview', async () => {
    el.variant = 'medium-flexible';
    el.scrollBehavior = 'none';
    await el.updateComplete;
    let height = 112;
    Object.defineProperty(el, 'offsetHeight', { configurable: true, get: () => height });
    expect(el.expandedHeight).toBe(112);
    el.setCollapsed(true, { animate: false });
    height = 64;
    /* A preview is a real layout change (content follows it, like Compose padding). */
    expect(el.expandedHeight).toBe(64);
    el.clearCollapsedPreview();
  });

  it('exit-until-collapsed flexible syncs expanded-row and collapses toward small', async () => {
    const scroller = document.createElement('div');
    scroller.style.cssText = 'height:80px;overflow:auto';
    Object.defineProperty(scroller, 'scrollHeight', { value: 600, configurable: true });
    Object.defineProperty(scroller, 'clientHeight', { value: 80, configurable: true });
    document.body.append(scroller);
    el.variant = 'large-flexible';
    el.subtitle = 'Subtitle';
    el.scrollTarget = scroller;
    el.scrollBehavior = 'exit-until-collapsed';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(el.hasAttribute('data-two-rows')).toBe(true);
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    const row = el.style.getPropertyValue('--k3-top-app-bar-expanded-row');
    expect(parseFloat(row)).toBeGreaterThan(8);
    Object.defineProperty(scroller, 'scrollTop', {
      value: 240,
      configurable: true,
      writable: true,
    });
    scroller.dispatchEvent(new Event('scroll'));
    const offset = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(offset).toBeLessThan(0);
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /exit-until-collapsed'\]\[data-two-rows\][\s\S]*?k3-top-app-bar-collapsed-height[\s\S]*?k3-top-app-bar-expanded-row/,
    );
    scroller.remove();
  });

  it('two-rows expanded headline does not double-translate with scroll offset', () => {
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /\[data-two-rows\]\) \.expanded > \.headline \{[\s\S]*?translate:\s*none/,
    );
    expect(cssText).not.toMatch(
      /\[data-two-rows\]\) \.expanded > \.headline \{[\s\S]*?translate:\s*0\s*var\(--k3-top-app-bar-offset\)/,
    );
  });

  it('setCollapsed preview snaps with scrollBehavior none (Flexible demo)', async () => {
    el.variant = 'medium-flexible';
    el.subtitle = 'Supporting line';
    el.scrollBehavior = 'none';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(el.hasAttribute('data-two-rows')).toBe(true);

    el.setCollapsed(false, { animate: false });
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset')) || 0).toBe(0);

    el.setCollapsed(true, { animate: false });
    const collapsed = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(collapsed).toBeLessThan(0);
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-collapsed-title-opacity'))).toBe(
      1,
    );

    el.setCollapsed(false, { animate: false });
    expect(parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset')) || 0).toBe(0);

    el.clearCollapsedPreview();
    expect(el.hasAttribute('data-scroll-behavior')).toBe(false);
  });

  it('setCollapsed animate uses default-effects snap spring', async () => {
    el.variant = 'large-flexible';
    el.subtitle = 'With subtitle';
    el.scrollBehavior = 'none';
    await el.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));

    el.setCollapsed(false, { animate: false });
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    el.setCollapsed(true, { animate: true });
    /* Allow the default-effects snap spring to advance. */
    for (let i = 0; i < 12; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    const mid = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(mid).toBeLessThan(0);
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
  });
});
