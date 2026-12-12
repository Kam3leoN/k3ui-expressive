/**
 * App bar doc page — scroll sandboxes + live size / align / subtitle +
 * live scroll-behavior (Fixed + Revealed on small, Fixed + Unfixed on
 * medium / large — the Material 3 scrolling pairs).
 *
 * Sandboxes use an overlay layout: the scroller sits under the bar and its
 * content starts below `k3-top-app-bar.expandedHeight`, so a collapsing bar
 * never moves the scroller and the content follows it 1:1.
 *
 * Wiring uses event delegation on `#page-app-bar` so it survives M3 shell
 * restructure (nodes move / reconnect after stamp). Call
 * `wireAppBarOverviewLive()` on every visit to the page.
 */
import type { K3TopAppBar } from '../src/components/navigation/top-app-bar.js';
import { type TopAppBarScrollBehavior } from '../src/components/navigation/top-app-bar.specs.js';

type ScrollAppBar = HTMLElement & {
  scrollTarget: HTMLElement | Window | Document | string | null;
  scrollBehavior: TopAppBarScrollBehavior;
  updateComplete: Promise<boolean>;
  expandedHeight?: number;
};

type LiveSize = 'small' | 'medium' | 'large';
type FlexMode = 'collapsed' | 'expanded';

const OVERLAY_PAD = '--app-bar-scroll-demo-bar-h';
const overlayBars = new WeakSet<Element>();

/** Content top padding = bar height before scroll collapse (overlay sandbox). */
function syncOverlayPadding(bar: ScrollAppBar, demo: HTMLElement): void {
  const h = bar.expandedHeight ?? 0;
  if (!(h > 0)) return;
  const next = `${Math.round(h * 100) / 100}px`;
  if (demo.style.getPropertyValue(OVERLAY_PAD) !== next) {
    demo.style.setProperty(OVERLAY_PAD, next);
  }
}

function wireOverlayPadding(bar: ScrollAppBar, demo: HTMLElement): void {
  syncOverlayPadding(bar, demo);
  if (overlayBars.has(bar) || typeof ResizeObserver === 'undefined') return;
  overlayBars.add(bar);
  /* Size / subtitle / Flexible preview change the height — scroll collapse does not. */
  new ResizeObserver(() => syncOverlayPadding(bar, demo)).observe(bar);
}

function wireAppBarScrollDemos(): void {
  document
    .querySelectorAll<ScrollAppBar>('k3-top-app-bar[data-app-bar-scroll]')
    .forEach((bar) => {
      const demo = bar.closest<HTMLElement>('.app-bar-scroll-demo');
      const scroller = demo?.querySelector<HTMLElement>('.app-bar-scroll-demo__scroller');
      if (scroller) bar.scrollTarget = scroller;
      if (demo) wireOverlayPadding(bar, demo);
    });
}

function liveBar(block: HTMLElement): K3TopAppBar | null {
  const el = block.querySelector<HTMLElement>('[data-ab-live-target]');
  if (!el) return null;
  return (el.matches('k3-top-app-bar') ? el : el.querySelector('k3-top-app-bar')) as K3TopAppBar | null;
}

function scrollLiveBar(block: HTMLElement): ScrollAppBar | null {
  const el = block.querySelector<HTMLElement>('[data-ab-scroll-target]');
  if (!el) return null;
  return (
    el.matches('k3-top-app-bar') ? el : el.querySelector('k3-top-app-bar')
  ) as ScrollAppBar | null;
}

function subtitleSwitchOn(block: HTMLElement): boolean {
  const sw = block.querySelector<HTMLElement & { selected?: boolean }>(
    '[data-ab-subtitle-switch]',
  );
  if (!sw) return true;
  return sw.hasAttribute('selected') || !!sw.selected;
}

function flexibleSwitchEl(
  block: HTMLElement,
): (HTMLElement & { selected?: boolean; disabled?: boolean }) | null {
  return block.querySelector('[data-ab-flexible-switch]');
}

/** Flexible only applies to medium / large (disabled on small). Default off. */
export function flexibleSwitchOn(block: HTMLElement): boolean {
  const size = parseLiveSize(block.getAttribute('data-ab-live'));
  if (size === 'small') return false;
  const sw = flexibleSwitchEl(block);
  if (!sw) return false;
  return sw.hasAttribute('selected') || !!sw.selected;
}

function flexModeWrap(block: HTMLElement): HTMLElement | null {
  return block.querySelector('.ab-flex-mode');
}

function flexibleTipEl(
  block: HTMLElement,
): (HTMLElement & { disabled?: boolean; content?: string }) | null {
  return block.querySelector('[data-ab-flexible-tip]');
}

/** Enable Flexible on medium/large; force off+disabled on small; reveal mode group. */
export function syncFlexibleControl(block: HTMLElement): void {
  const sw = flexibleSwitchEl(block);
  const tip = flexibleTipEl(block);
  const size = parseLiveSize(block.getAttribute('data-ab-live'));
  if (sw) {
    if (size === 'small') {
      /* Petit → Flexible off + disabled (Compose: no small flexible). */
      sw.selected = false;
      sw.removeAttribute('selected');
      sw.disabled = true;
      sw.setAttribute('disabled', '');
    } else {
      sw.disabled = false;
      sw.removeAttribute('disabled');
    }
  }
  if (tip) {
    /* Tip only while Flexible is unavailable (small). */
    const tipOn = size === 'small';
    tip.disabled = !tipOn;
    if (tipOn) tip.removeAttribute('disabled');
    else tip.setAttribute('disabled', '');
  }
  const flexOn = size !== 'small' && flexibleSwitchOn(block);
  const wrap = flexModeWrap(block);
  if (wrap) {
    if (flexOn) {
      wrap.hidden = false;
      wrap.setAttribute('data-open', '');
    } else {
      resetFlexModeToExpanded(block);
      wrap.removeAttribute('data-open');
      /* After collapse transition, keep hidden for a11y when off. */
      window.setTimeout(() => {
        if (!flexibleSwitchOn(block) || parseLiveSize(block.getAttribute('data-ab-live')) === 'small') {
          wrap.hidden = true;
        }
      }, 320);
      if (size === 'small') wrap.hidden = true;
    }
  }
}

function parseLiveSize(raw: string | null): LiveSize {
  if (raw === 'medium' || raw === 'large') return raw;
  return 'small';
}

function parseFlexMode(raw: string | null): FlexMode {
  return raw === 'collapsed' ? 'collapsed' : 'expanded';
}

export function flexModeOn(block: HTMLElement): FlexMode {
  const chip = selectedOpt(block, '[data-ab-flex-mode-opt]');
  return parseFlexMode(chip?.getAttribute('data-flex-mode') ?? 'expanded');
}

/** When Flexible turns off, Collapsed/Expanded resets to Expanded for the next reveal. */
function resetFlexModeToExpanded(block: HTMLElement): void {
  for (const el of block.querySelectorAll<HTMLElement>('[data-ab-flex-mode-opt]')) {
    const on = el.getAttribute('data-flex-mode') === 'expanded';
    if (on) el.setAttribute('selected', '');
    else el.removeAttribute('selected');
    (el as HTMLElement & { selected?: boolean }).selected = on;
  }
}

function flexModeLabel(block: HTMLElement, mode: FlexMode): string {
  const chip = block.querySelector(`[data-ab-flex-mode-opt][data-flex-mode="${mode}"]`);
  return chip?.querySelector('span')?.textContent?.trim() || mode;
}

/** Size chip label (i18n: Small/Petit · Medium/Moyen · Large/Grand). */
function sizeLabel(block: HTMLElement, size: LiveSize): string {
  const chip = block.querySelector(`[data-ab-size-opt][data-size="${size}"]`);
  const fromChip = chip?.querySelector('span')?.textContent?.trim();
  if (fromChip) return fromChip;
  if (size === 'large') return 'Large';
  if (size === 'medium') return 'Medium';
  return 'Small';
}

/**
 * Live headline: Petit | Moyen [flexible [collapsed|expanded]] | Large …
 * (subtitle stays on the subtitle switch — not in the title).
 */
function liveTitle(block: HTMLElement, size: LiveSize, flexible: boolean): string {
  const base = sizeLabel(block, size);
  if (size === 'small' || !flexible) return base;
  const mode = flexModeOn(block);
  return `${base} flexible ${flexModeLabel(block, mode)}`;
}

/** Flexible Collapsed/Expanded → setCollapsed spring (no scrollBehavior writes). */
function paintFlexModeVisual(
  bar: K3TopAppBar,
  block: HTMLElement,
  flexible: boolean,
  opts?: { animate?: boolean },
): void {
  if (!flexible || !bar.hasAttribute('data-two-rows')) {
    bar.clearCollapsedPreview();
    return;
  }
  bar.setCollapsed(flexModeOn(block) === 'collapsed', {
    animate: opts?.animate === true,
  });
}

function selectFlexModeChip(block: HTMLElement, chip: HTMLElement): void {
  for (const el of block.querySelectorAll<HTMLElement>('[data-ab-flex-mode-opt]')) {
    const on = el === chip;
    if (on) el.setAttribute('selected', '');
    else el.removeAttribute('selected');
    (el as HTMLElement & { selected?: boolean }).selected = on;
  }
}

/** Show / hide the live bar subtitle from the switch (or sync state). */
export function applyAppBarSubtitle(block: HTMLElement, on: boolean): void {
  const bar = liveBar(block);
  if (!bar) return;
  if (on) {
    const text =
      block.getAttribute('data-ab-subtitle')?.trim() ||
      (typeof bar.subtitle === 'string' ? bar.subtitle.trim() : '') ||
      'Subtitle';
    bar.subtitle = text;
    bar.setAttribute('subtitle', text);
  } else {
    bar.removeAttribute('subtitle');
    /* Lit string converter may set null when the attr is removed — keep ''. */
    bar.subtitle = '';
  }
  /*
   * Compose expandedHeight flips with subtitle (112↔136 / 120↔152). While
   * Flexible preview is on, remasure + re-paint after Lit/bindScroll or the
   * stale --k3-top-app-bar-expanded-row clips the title.
   */
  const flexible = flexibleSwitchOn(block);
  void bar.updateComplete.then(() => {
    bar.refreshTitles();
    queueMicrotask(() => paintFlexModeVisual(bar, block, flexible, { animate: false }));
  });
}

/** Apply Petit / Moyen / Grand, then re-apply current align + subtitle. */
export function applyAppBarSize(block: HTMLElement, chip: HTMLElement): void {
  const size = parseLiveSize(chip.getAttribute('data-size'));
  block.setAttribute('data-ab-live', size);
  const sub = chip.getAttribute('data-ab-subtitle')?.trim();
  if (sub) block.setAttribute('data-ab-subtitle', sub);
  syncFlexibleControl(block);

  const alignChip =
    selectedOpt(block, '[data-ab-live-opt]') ??
    block.querySelector<HTMLElement>('[data-ab-live-opt]');
  if (alignChip) applyAppBarAlign(block, alignChip);
  else applyAppBarSubtitle(block, subtitleSwitchOn(block));
  syncScrollOptions(block);
}

/** Refresh title when Flexible is toggled (no-op on small — switch is disabled). */
export function applyAppBarFlexible(block: HTMLElement, on?: boolean): void {
  const sw = flexibleSwitchEl(block);
  if (typeof on === 'boolean' && sw) {
    sw.selected = on;
    if (on) sw.setAttribute('selected', '');
    else sw.removeAttribute('selected');
  }
  syncFlexibleControl(block);
  const alignChip =
    selectedOpt(block, '[data-ab-live-opt]') ??
    block.querySelector<HTMLElement>('[data-ab-live-opt]');
  if (alignChip) {
    applyAppBarAlign(block, alignChip, {
      flexible: typeof on === 'boolean' ? on : undefined,
    });
  }
}

/** Apply Collapsed / Expanded — paint-only (never remount align / bindScroll). */
export function applyAppBarFlexMode(block: HTMLElement, chip: HTMLElement): void {
  selectFlexModeChip(block, chip);
  const bar = liveBar(block);
  if (!bar) return;
  const size = parseLiveSize(block.getAttribute('data-ab-live'));
  const flexible = flexibleSwitchOn(block);
  const title = bar.querySelector('[slot="headline"]');
  if (title) title.textContent = liveTitle(block, size, flexible);
  bar.refreshTitles();
  queueMicrotask(() => paintFlexModeVisual(bar, block, flexible, { animate: true }));
}

/** Apply Left / Centered to the live bar (attributes + properties). */
export function applyAppBarAlign(
  block: HTMLElement,
  chip: HTMLElement,
  opts?: { flexible?: boolean },
): void {
  const bar = liveBar(block);
  if (!bar) return;
  const align = chip.getAttribute('data-align') === 'center' ? 'center' : 'start';
  const size = parseLiveSize(block.getAttribute('data-ab-live'));
  syncFlexibleControl(block);
  const flexible =
    typeof opts?.flexible === 'boolean'
      ? size !== 'small' && opts.flexible
      : flexibleSwitchOn(block);

  if (size === 'small') {
    const variant = align === 'center' ? 'center-aligned' : 'small';
    bar.variant = variant;
    bar.setAttribute('variant', variant);
  } else {
    /* Compose only ships medium/large flexible — keep those variants. */
    const variant = size === 'large' ? 'large-flexible' : 'medium-flexible';
    bar.variant = variant;
    bar.setAttribute('variant', variant);
  }

  const title = bar.querySelector('[slot="headline"]');
  if (title) title.textContent = liveTitle(block, size, flexible);
  bar.refreshTitles();

  bar.elevated = false;
  bar.removeAttribute('elevated');
  bar.align = align;
  bar.titleAlign = align;
  bar.setAttribute('align', align);
  bar.setAttribute('title-align', align);
  bar.setAttribute('data-title-align', align);
  applyAppBarSubtitle(block, subtitleSwitchOn(block));
  void bar.updateComplete.then(() => {
    bar.refreshTitles();
    /* After bindScroll (variant change) so collapse CSS is not cleared mid-paint. */
    queueMicrotask(() => paintFlexModeVisual(bar, block, flexible, { animate: false }));
  });
}

function parseScrollBehavior(raw: string | null): TopAppBarScrollBehavior {
  if (raw === 'enter-always' || raw === 'exit-until-collapsed' || raw === 'pinned') {
    return raw;
  }
  return 'pinned';
}

/**
 * Material 3 scrolling: every app bar can stay in place (pinned); a small
 * bar can hide and reappear (enter-always); medium / large flexible compress
 * into a small bar that stays small until the page is back at the top
 * (exit-until-collapsed). The component accepts any pair (as Compose does);
 * the docs only offer the ones the guidelines describe.
 */
export function scrollBehaviorsFor(size: LiveSize): TopAppBarScrollBehavior[] {
  return size === 'small' ? ['pinned', 'enter-always'] : ['pinned', 'exit-until-collapsed'];
}

/** Every scroll option of a live block, parked ones included (first sync sees all). */
const scrollOptsByBlock = new WeakMap<HTMLElement, HTMLElement[]>();
/** Placeholder of an option parked for the current size (keeps its group slot). */
const parkedScrollOpt = new WeakMap<HTMLElement, Comment>();

function scrollOpts(block: HTMLElement): HTMLElement[] {
  let opts = scrollOptsByBlock.get(block);
  if (!opts) {
    opts = [...block.querySelectorAll<HTMLElement>('[data-ab-scroll-opt]')];
    if (opts.length) scrollOptsByBlock.set(block, opts);
  }
  return opts;
}

/**
 * Offer only the two behaviors of the live size. Options are parked (not
 * hidden) so the connected group re-shapes its first / last segments; a
 * moving choice follows the size (Revealed ↔ Unfixed), Fixed stays Fixed.
 */
export function syncScrollOptions(block: HTMLElement): void {
  const opts = scrollOpts(block);
  if (!opts.length) return;
  const allowed = scrollBehaviorsFor(parseLiveSize(block.getAttribute('data-ab-live')));
  const behaviorOf = (el: HTMLElement): TopAppBarScrollBehavior =>
    parseScrollBehavior(el.getAttribute('data-scroll'));
  const isOn = (el: HTMLElement): boolean =>
    el.hasAttribute('selected') || !!(el as HTMLElement & { selected?: boolean }).selected;
  const current = opts.find(isOn);
  const was = current ? behaviorOf(current) : 'pinned';
  const next = allowed.includes(was) ? was : allowed[1]!;
  for (const el of opts) {
    const keep = allowed.includes(behaviorOf(el));
    const mark = parkedScrollOpt.get(el);
    /* The markup ships the small pair (Unfixed hidden) until the first sync. */
    if (keep) el.hidden = false;
    if (keep && mark) {
      mark.replaceWith(el);
      parkedScrollOpt.delete(el);
    } else if (!keep && !mark && el.isConnected) {
      const placeholder = document.createComment(`scroll-opt ${behaviorOf(el)}`);
      el.replaceWith(placeholder);
      parkedScrollOpt.set(el, placeholder);
    }
    const on = behaviorOf(el) === next;
    if (on) el.setAttribute('selected', '');
    else el.removeAttribute('selected');
    (el as HTMLElement & { selected?: boolean }).selected = on;
  }
  if (next !== was) {
    const chip = opts.find((el) => behaviorOf(el) === next);
    if (chip) applyAppBarScrollBehavior(block, chip);
  }
}

/** Apply Fixée / Non fixée / Révélé (merged live cadre or legacy scroll-only block). */
export function applyAppBarScrollBehavior(block: HTMLElement, chip: HTMLElement): void {
  const bar = (scrollLiveBar(block) ?? liveBar(block)) as ScrollAppBar | null;
  if (!bar) return;
  const behavior = parseScrollBehavior(chip.getAttribute('data-scroll'));
  bar.scrollBehavior = behavior;
  bar.setAttribute('scroll-behavior', behavior);

  /* Merged size live keeps Petit/Moyen/… title — do not overwrite with scroll label. */
  if (!block.hasAttribute('data-ab-live')) {
    const title = bar.querySelector('[slot="headline"]');
    const label =
      chip.querySelector('span')?.textContent?.trim() ||
      behavior;
    if (title) title.textContent = label;
  }

  const scroller = block.querySelector<HTMLElement>('.app-bar-scroll-demo__scroller');
  if (scroller) scroller.scrollTop = 0;
  bar.scrollTarget = scroller;
  void bar.updateComplete.then(() => {
    if (!block.hasAttribute('data-ab-live')) return;
    queueMicrotask(() =>
      paintFlexModeVisual(bar as K3TopAppBar, block, flexibleSwitchOn(block), {
        animate: false,
      }),
    );
  });
}

function selectedOpt(
  block: HTMLElement,
  sel: string,
): HTMLElement | null {
  const opts = [...block.querySelectorAll<HTMLElement>(sel)];
  if (!opts.length) return null;
  const marked =
    opts.find((o) => o.hasAttribute('selected')) ??
    opts.find((o) => (o as HTMLElement & { selected?: boolean }).selected);
  return marked ?? opts[0]!;
}

function syncAllLiveAlign(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-ab-live]').forEach((block) => {
    const sizeChip = selectedOpt(block, '[data-ab-size-opt]');
    if (sizeChip) {
      const size = parseLiveSize(sizeChip.getAttribute('data-size'));
      block.setAttribute('data-ab-live', size);
      const sub = sizeChip.getAttribute('data-ab-subtitle')?.trim();
      if (sub) block.setAttribute('data-ab-subtitle', sub);
    }
    syncFlexibleControl(block);
    const chip = selectedOpt(block, '[data-ab-live-opt]');
    if (chip) applyAppBarAlign(block, chip);
    else applyAppBarSubtitle(block, subtitleSwitchOn(block));
  });
}

function syncAllLiveScroll(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-ab-live]').forEach((block) => {
    syncScrollOptions(block);
    const chip = selectedOpt(block, '[data-ab-scroll-opt]');
    if (chip) applyAppBarScrollBehavior(block, chip);
  });
}

function ensureDelegated(root: HTMLElement): void {
  if (root.dataset.abDelegated === '1') return;
  root.dataset.abDelegated = '1';

  root.addEventListener('k3-change', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.matches?.('[data-ab-subtitle-switch]')) {
      const block = target.closest<HTMLElement>('[data-ab-live]');
      if (!block || !root.contains(block)) return;
      const on = !!(e as CustomEvent<{ selected?: boolean }>).detail?.selected;
      applyAppBarSubtitle(block, on);
      return;
    }
    if (target?.matches?.('[data-ab-flexible-switch]')) {
      const block = target.closest<HTMLElement>('[data-ab-live]');
      if (!block || !root.contains(block)) return;
      const on = !!(e as CustomEvent<{ selected?: boolean }>).detail?.selected;
      applyAppBarFlexible(block, on);
      return;
    }
    if (!target?.matches?.('k3-button-group.btn-live-opts')) return;

    const block = target.closest<HTMLElement>('[data-ab-live]');
    if (!block || !root.contains(block)) return;
    const selected = (e as CustomEvent<{ selected?: HTMLElement }>).detail?.selected;
    if (selected?.hasAttribute?.('data-ab-scroll-opt')) {
      applyAppBarScrollBehavior(block, selected);
      return;
    }
    if (selected?.hasAttribute?.('data-ab-size-opt')) {
      applyAppBarSize(block, selected);
      return;
    }
    if (selected?.hasAttribute?.('data-ab-flex-mode-opt')) {
      applyAppBarFlexMode(block, selected);
      return;
    }
    if (
      selected?.hasAttribute?.('data-ab-live-opt') ||
      target.querySelector?.('[data-ab-live-opt]')
    ) {
      const chip =
        selected?.hasAttribute?.('data-ab-live-opt')
          ? selected
          : selectedOpt(block, '[data-ab-live-opt]');
      if (chip) applyAppBarAlign(block, chip);
      return;
    }
    if (target.querySelector?.('[data-ab-scroll-opt]')) {
      const chip = selectedOpt(block, '[data-ab-scroll-opt]');
      if (chip) applyAppBarScrollBehavior(block, chip);
      return;
    }
    if (target.querySelector?.('[data-ab-flex-mode-opt]')) {
      const chip = selectedOpt(block, '[data-ab-flex-mode-opt]');
      if (chip) applyAppBarFlexMode(block, chip);
      return;
    }
    /* Size group fired without detail.selected — fall back. */
    if (target.querySelector?.('[data-ab-size-opt]')) {
      const chip = selectedOpt(block, '[data-ab-size-opt]');
      if (chip) applyAppBarSize(block, chip);
    }
  });

  root.addEventListener(
    'click',
    (e) => {
      const flexSw = (e.target as HTMLElement | null)?.closest?.(
        '[data-ab-flexible-switch]',
      ) as (HTMLElement & { selected?: boolean; disabled?: boolean }) | null;
      if (flexSw && root.contains(flexSw) && !flexSw.disabled && !flexSw.hasAttribute('disabled')) {
        /* Backup if k3-change is missed — read state after the switch toggles. */
        queueMicrotask(() => {
          const block = flexSw.closest<HTMLElement>('[data-ab-live]');
          if (!block) return;
          applyAppBarFlexible(
            block,
            flexSw.hasAttribute('selected') || !!flexSw.selected,
          );
        });
        return;
      }
      const flexModeOpt = (e.target as HTMLElement | null)?.closest?.(
        '[data-ab-flex-mode-opt]',
      ) as HTMLElement | null;
      if (flexModeOpt && root.contains(flexModeOpt)) {
        const block = flexModeOpt.closest<HTMLElement>('[data-ab-live]');
        if (block) applyAppBarFlexMode(block, flexModeOpt);
        return;
      }
      const scrollOpt = (e.target as HTMLElement | null)?.closest?.(
        '[data-ab-scroll-opt]',
      ) as HTMLElement | null;
      if (scrollOpt && root.contains(scrollOpt)) {
        const block = scrollOpt.closest<HTMLElement>('[data-ab-live]');
        if (block) applyAppBarScrollBehavior(block, scrollOpt);
        return;
      }
      const sizeOpt = (e.target as HTMLElement | null)?.closest?.(
        '[data-ab-size-opt]',
      ) as HTMLElement | null;
      if (sizeOpt && root.contains(sizeOpt)) {
        const block = sizeOpt.closest<HTMLElement>('[data-ab-live]');
        if (block) applyAppBarSize(block, sizeOpt);
        return;
      }
      const opt = (e.target as HTMLElement | null)?.closest?.(
        '[data-ab-live-opt]',
      ) as HTMLElement | null;
      if (!opt || !root.contains(opt)) return;
      const block = opt.closest<HTMLElement>('[data-ab-live]');
      if (!block) return;
      applyAppBarAlign(block, opt);
    },
    true,
  );
}

/** Wire Overview live align playgrounds + scroll demos (idempotent, call each visit). */
export function wireAppBarOverviewLive(): void {
  const root = document.getElementById('page-app-bar');
  if (!root) return;
  ensureDelegated(root);
  syncAllLiveAlign(root);
  syncAllLiveScroll(root);
  wireAppBarScrollDemos();
}

export function initAppBarScrollDemos(): void {
  const run = (): void => {
    void customElements.whenDefined('k3-top-app-bar').then(wireAppBarOverviewLive);
  };
  run();
  window.addEventListener('hashchange', run);
}

export { wireAppBarScrollDemos };
