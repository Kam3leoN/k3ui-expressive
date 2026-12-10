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
    expect(cssText).toMatch(
      /data-title-align='center'\]:not\(\[data-two-rows\]\)\)[\s\S]*?grid-column:\s*1\s*\/\s*-1/,
    );
    expect(cssText).toMatch(
      /data-title-align='center'\]\[data-two-rows\][\s\S]*?\.expanded\s*>\s*\.headline/,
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
    expect(cssText).toMatch(
      /\[data-two-rows\]\) \.bar \{[\s\S]*?block-size:\s*var\(--k3-top-app-bar-expanded-height\)/,
    );

    el.variant = 'medium-flexible';
    el.subtitle = 'Supporting line';
    await el.updateComplete;
    expect(el.hasAttribute('data-subtitle')).toBe(true);

    el.subtitle = '';
    await el.updateComplete;
    expect(el.hasAttribute('data-subtitle')).toBe(false);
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
    await new Promise((r) => queueMicrotask(r));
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
    await new Promise((r) => queueMicrotask(r));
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
    await new Promise((r) => queueMicrotask(r));
    Object.defineProperty(scroller, 'scrollTop', { value: 40, configurable: true, writable: true });
    scroller.dispatchEvent(new Event('scroll'));
    const offset = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(offset).toBeLessThan(0);
    const sheet = (K3TopAppBar as unknown as { styles: Array<{ cssText?: string }> }).styles;
    const cssText = sheet.map((s) => s.cssText ?? '').join('\n');
    expect(cssText).toMatch(
      /data-scroll-behavior='enter-always'\]:not\(\[data-two-rows\]\)[\s\S]*?block-size:\s*max\([\s\S]*?k3-top-app-bar-offset/,
    );
    expect(cssText).toMatch(
      /data-scroll-behavior='enter-always'\]:not\(\[data-two-rows\]\)\) \.bar[\s\S]*?align-items:\s*center/,
    );
    expect(cssText).toMatch(
      /data-scroll-behavior='enter-always'\]:not\(\[data-two-rows\]\)\) \.bar[\s\S]*?translate:\s*0\s*var\(--k3-top-app-bar-offset\)/,
    );
    scroller.remove();
  });

  it('pinned two-rows collapses expanded row while staying sticky (Fixée)', async () => {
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
    await new Promise((r) => queueMicrotask(r));
    expect(el.hasAttribute('data-two-rows')).toBe(true);
    /* Fixée reuses exit-until-collapsed paint for sticky collapse. */
    expect(el.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    Object.defineProperty(scroller, 'scrollTop', {
      value: 120,
      configurable: true,
      writable: true,
    });
    scroller.dispatchEvent(new Event('scroll'));
    const offset = parseFloat(el.style.getPropertyValue('--k3-top-app-bar-offset'));
    expect(offset).toBeLessThan(0);
    scroller.remove();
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
    await new Promise((r) => queueMicrotask(r));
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
    await new Promise((r) => queueMicrotask(r));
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
    await new Promise((r) => queueMicrotask(r));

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
