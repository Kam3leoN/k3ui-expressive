import { html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  devicePixelSnapCss,
  emitLifecycle,
  focusRingEscapeStyles,
  handleFocusNavKey,
  isRtl,
  normalizeLabel,
  watchDevicePixelRatio,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  ButtonGroupConnectedGapDp,
  ButtonGroupSpecs,
  type ButtonGroupLabels,
  type ButtonGroupOrientation,
  type ButtonGroupSelection,
  type ButtonGroupShape,
  type ButtonGroupSize,
  type ButtonGroupVariant,
} from './button-group.specs.js';
import {
  isButtonGroupWidthMorphable,
  measureGroupPinnedWidthPx,
  planPressWidths,
  readCompressionLimitPx,
} from './button-group.press.js';
import { buttonGroupStyles } from './button-group.styles.js';
import {
  createButtonGroupState,
  reduceButtonGroup,
  type ButtonGroupState,
} from './button-group.state.js';

export type {
  ButtonGroupLabels,
  ButtonGroupOrientation,
  ButtonGroupSelection,
  ButtonGroupShape,
  ButtonGroupSize,
  ButtonGroupVariant,
} from './button-group.specs.js';
export { ButtonGroupSpecs } from './button-group.specs.js';
export {
  isButtonGroupWidthMorphable,
  planPressWidths,
  readCompressionLimitPx,
} from './button-group.press.js';

type GroupChild = HTMLElement & {
  selected?: boolean;
  variant?: string;
  size?: string;
  shape?: string;
  disabled?: boolean;
  radio?: boolean;
  value?: string;
};

/**
 * Material 3 Expressive button group.
 *
 * Matches Android 'MaterialButtonGroup' + Compose 'ButtonGroup' /
 * 'ButtonGroupDefaults' (standard gap + 15% press expand on 'k3-button' and
 * narrow/wide 'k3-icon-button'; connected 2dp joins, no size morph;
 * default-width icon buttons stay square).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ButtonGroup.kt
 *   tokens/StandardButtonGroupSmallTokens.kt · ConnectedButtonGroupSmallTokens.kt
 *   (VERSION 41.1.19)
 * @see https://github.com/material-components/material-components-android/blob/master/docs/components/ButtonGroup.md
 * @see https://m3.material.io/components/button-groups/guidelines
 * @see ./button-group.specs.ts
 * @see ./button-group.press.ts
 * Deviations: press width morph in `button-group.press.ts`; `segmented` attr
 *   aliases to connected chrome (K3ui BC).
 */
export class K3ButtonGroup extends K3Element {
  static override styles = [hostReset, focusRingEscapeStyles, buttonGroupStyles];

  @property({
    reflect: true,
    converter: {
      fromAttribute: (v: string | null): ButtonGroupVariant => {
        if (v === 'connected' || v === 'segmented') return 'connected';
        return 'standard';
      },
      toAttribute: (v: ButtonGroupVariant) => (v === 'segmented' ? 'connected' : v),
    },
  })
  variant: ButtonGroupVariant = 'standard';
  @property({ reflect: true }) selection: ButtonGroupSelection = 'single';
  @property({ reflect: true }) size: ButtonGroupSize = 'sm';
  @property({ reflect: true }) shape: ButtonGroupShape = 'round';
  @property({ reflect: true }) orientation: ButtonGroupOrientation = 'horizontal';
  @property({ reflect: true }) labels: ButtonGroupLabels = 'always';
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true, attribute: 'equal-width' }) equalWidth = false;
  /** Push 'size' / 'shape' onto children (off by default). */
  @property({ type: Boolean, reflect: true }) sync = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property() label = '';

  private slotObserver?: MutationObserver;
  /** Natural widths before a standard press expand. */
  private restWidths: number[] | null = null;
  /** Indices last touched by press morph (pressed + immediate neighbors). */
  private pressTouched: number[] = [];
  private releaseTimer: ReturnType<typeof setTimeout> | null = null;
  /** Skip observer re-entrancy while we apply selection ourselves. */
  private syncingSelection = false;
  private _unwatchDpr: (() => void) | null = null;

  /**
   * Snap connected 2dp joins to integer device pixels (Windows 125% hairline).
   * Same helper as split-button / list / button-grid.
   */
  private applyGapToken = (): void => {
    if (this.variant === 'connected') {
      this.style.setProperty(
        '--k3-btn-group-connected-gap',
        devicePixelSnapCss(ButtonGroupConnectedGapDp),
      );
    } else {
      this.style.removeProperty('--k3-btn-group-connected-gap');
    }
  };

  private childrenOf(): GroupChild[] {
    /* Direct buttons, or the same nested in a light-DOM tip wrapper. */
    const sel = ButtonGroupSpecs.childSelector;
    const tip = ButtonGroupSpecs.tooltipWrapSelector;
    return [
      ...this.querySelectorAll(`:scope > ${sel}, :scope > ${tip} > ${sel}`),
    ].filter((el): el is GroupChild => el instanceof HTMLElement);
  }

  /** Slotted root for connected chrome ('data-bg' / ::slotted) — tip wrap or button. */
  private slotRootOf(el: GroupChild): HTMLElement {
    const p = el.parentElement;
    const tip = ButtonGroupSpecs.tooltipWrapSelector;
    if (p && p !== this && p.localName === tip) return p;
    return el;
  }

  private selectedChildren(): GroupChild[] {
    return this.childrenOf().filter((el) => !!el.selected || el.hasAttribute('selected'));
  }

  /** Values of currently selected children (attribute / property `value`, else label). */
  selectedValues(): string[] {
    return this.selectedChildren().map((el) => this.childValue(el));
  }

  private childValue(el: GroupChild): string {
    const v = (el.value ?? el.getAttribute('value') ?? '').trim();
    if (v) return v;
    return normalizeLabel(el.textContent ?? '');
  }

  private isSelected(el: GroupChild): boolean {
    return !!el.selected || el.hasAttribute('selected');
  }

  private groupEl(): HTMLElement | null {
    return this.renderRoot.querySelector('.group');
  }

  private syncPositions(): void {
    const list = this.childrenOf();
    const n = list.length;
    list.forEach((el, i) => {
      let pos = 'middle';
      if (n === 1) pos = 'only';
      else if (i === 0) pos = 'first';
      else if (i === n - 1) pos = 'last';
      const root = this.slotRootOf(el);
      root.setAttribute('data-bg', pos);
      if (root !== el) el.setAttribute('data-bg', pos);
      this.syncTipMirror(el);
    });
  }

  /**
   * Mirror selection / connected / press chrome onto a wrapping 'k3-tooltip'
   * so ::slotted([selected]) radius tokens and tip fill layout stay in sync.
   */
  private syncTipMirror(el: GroupChild): void {
    const root = this.slotRootOf(el);
    if (root === el) return;
    const connected = this.variant === 'connected';
    root.toggleAttribute('data-connected', connected);
    root.toggleAttribute('data-group-select', this.selection !== 'none');
    root.setAttribute('data-orient', this.orientation);
    root.toggleAttribute('selected', this.isSelected(el));
    root.toggleAttribute('data-pressed', el.hasAttribute('data-pressed'));
    if (this.disabled || el.disabled || el.hasAttribute('disabled')) {
      root.setAttribute('disabled', '');
    } else {
      root.removeAttribute('disabled');
    }
  }

  /* ── Press morph (standard · k3-button only) ── */

  private setChildWidth(el: HTMLElement, w: number): void {
    const px = `${Math.max(0, w)}px`;
    /*
     * Animate width only — min/max lock instantly. Transitioning all three
     * desyncs for a frame and the centered host visibly slides L/R.
     */
    const apply = (node: HTMLElement) => {
      node.style.minWidth = px;
      node.style.maxWidth = px;
      node.style.width = px;
      node.style.flex = `0 0 ${px}`;
    };
    apply(el);
    /* Tip wrapper is the flex item — keep it in sync with the morphing child. */
    const root = this.slotRootOf(el as GroupChild);
    if (root !== el) apply(root);
    /* Icon-button paint tracks --k3-ib-w; keep shell + face in sync on morph. */
    if (el.localName === 'k3-icon-button') {
      el.style.setProperty('--k3-ib-w', px);
    }
  }

  private clearChildWidth(el: HTMLElement): void {
    const clear = (node: HTMLElement) => {
      node.style.removeProperty('width');
      node.style.removeProperty('min-width');
      node.style.removeProperty('max-width');
      node.style.removeProperty('flex');
    };
    clear(el);
    const root = this.slotRootOf(el as GroupChild);
    if (root !== el) clear(root);
    if (el.localName === 'k3-icon-button') {
      el.style.removeProperty('--k3-ib-w');
    }
  }

  private clearPressWidths(immediate = true): void {
    if (this.releaseTimer != null) {
      clearTimeout(this.releaseTimer);
      this.releaseTimer = null;
    }
    const list = this.childrenOf();
    const group = this.groupEl();

    if (
      !immediate &&
      this.restWidths &&
      this.restWidths.length === list.length &&
      this.pressTouched.length
    ) {
      for (const i of this.pressTouched) {
        const el = list[i];
        const w = this.restWidths[i];
        if (el && w != null) this.setChildWidth(el, w);
      }
      this.releaseTimer = setTimeout(
        () => this.clearPressWidths(true),
        ButtonGroupSpecs.pressReleaseMs,
      );
      return;
    }

    /*
     * Nothing was pinned (no press since the last clear): skip the snap and its
     * forced reflow — first render / variant changes used to lay out the whole
     * document once per group.
     */
    if (!this.restWidths && !this.pressTouched.length) return;
    this.setAttribute('data-press-snap', '');
    for (const el of list) this.clearChildWidth(el);
    group?.style.removeProperty('width');
    this.style.removeProperty('width');
    this.style.removeProperty('min-width');
    this.style.removeProperty('max-width');
    this.removeAttribute('data-pressing');
    void this.offsetWidth;
    this.removeAttribute('data-press-snap');
    this.restWidths = null;
    this.pressTouched = [];
  }

  private readGroupGapPx(group: HTMLElement): number {
    const cs = getComputedStyle(group);
    const gap = parseFloat(cs.gap);
    if (Number.isFinite(gap) && gap >= 0) return gap;
    const col = parseFloat(cs.columnGap);
    if (Number.isFinite(col) && col >= 0) return col;
    return ButtonGroupSpecs.standardGapDefaultDp;
  }

  private pinGroupWidth(rest: readonly number[]): void {
    const group = this.groupEl();
    if (!group) return;
    const pinned = `${measureGroupPinnedWidthPx(rest, this.readGroupGapPx(group))}px`;
    /*
     * Pin both .group and the host. Demo stages center the host — if only
     * .group is fixed while host width wobbles, the whole block slides L/R.
     */
    group.style.width = pinned;
    this.style.width = pinned;
    this.style.minWidth = pinned;
    this.style.maxWidth = pinned;
    this.setAttribute('data-pressing', '');
  }

  /**
   * Standard only — Compose 'animateWidth':
   * pressed shell +15%, neighbors only, capped by compressionLimit.
   * Default-width icon buttons excluded; narrow/wide participate (transport).
   */
  private applyPressLayout(): void {
    if (this.variant !== 'standard') {
      this.clearPressWidths(true);
      return;
    }

    const list = this.childrenOf();
    const pressedIdx = list.findIndex((el) => el.hasAttribute('data-pressed'));
    if (pressedIdx < 0) {
      this.clearPressWidths(false);
      return;
    }
    if (list.length < 2 || !isButtonGroupWidthMorphable(list[pressedIdx]!)) {
      this.clearPressWidths(true);
      return;
    }

    if (this.releaseTimer != null) {
      clearTimeout(this.releaseTimer);
      this.releaseTimer = null;
    }

    /*
     * Width transition is px→px only. First press must pin rest widths and
     * reflow before growing — otherwise the expand snaps (auto→px).
     */
    const capturingRest =
      !this.restWidths || this.restWidths.length !== list.length;
    if (capturingRest) {
      /* Measure the flex item (tip wrap or button) — not only the inner CE. */
      this.restWidths = list.map((el) =>
        this.slotRootOf(el).getBoundingClientRect().width,
      );
      this.pinGroupWidth(this.restWidths);
      list.forEach((el, i) => {
        if (isButtonGroupWidthMorphable(el)) {
          this.setChildWidth(el, this.restWidths![i]!);
        }
      });
      void this.offsetWidth;
    }

    const rest = this.restWidths;
    if (!rest) {
      this.clearPressWidths(true);
      return;
    }

    const plan = planPressWidths({
      restWidths: rest,
      pressedIdx,
      compressionLimits: list.map((el) =>
        isButtonGroupWidthMorphable(el) ? readCompressionLimitPx(el) : 0,
      ),
    });
    if (!plan) {
      this.clearPressWidths(true);
      return;
    }

    this.pinGroupWidth(rest);

    const touchSet = new Set(plan.touched);
    list.forEach((el, i) => {
      if (!touchSet.has(i) || !isButtonGroupWidthMorphable(el)) {
        /* Keep untouched morphable shells pinned at rest while a press is active. */
        if (isButtonGroupWidthMorphable(el) && this.restWidths?.[i] != null) {
          this.setChildWidth(el, this.restWidths[i]!);
        } else {
          this.clearChildWidth(el);
        }
        return;
      }
      this.setChildWidth(el, plan.widths[i]!);
    });
    this.pressTouched = plan.touched.filter((i) => isButtonGroupWidthMorphable(list[i]!));
  }

  /* ── Child chrome / a11y ── */

  private syncChildChrome(): void {
    const radio = this.selection === 'single';
    const groupSelect = this.selection !== 'none';
    const hideLabels = this.labels === 'selected';
    const connected = this.variant === 'connected';

    for (const el of this.childrenOf()) {
      if (!isButtonGroupWidthMorphable(el)) this.clearChildWidth(el);
      if (this.sync) {
        if (el.size !== this.size) el.size = this.size;
        if (el.shape !== this.shape) el.shape = this.shape;
      }
      el.radio = radio;
      el.toggleAttribute('data-radio', radio);
      /* Selectable groups remap unselected filled→tonal; selection=none keeps paint */
      el.toggleAttribute('data-group-select', groupSelect);
      el.toggleAttribute('data-connected', connected);
      /* Icon-button cells swap W/H in horizontal so they match a rotated vertical */
      el.setAttribute('data-orient', this.orientation);
      if (this.disabled) {
        el.disabled = true;
        el.setAttribute('disabled', '');
      }
      el.toggleAttribute('data-hide-label', hideLabels && !this.isSelected(el));
      this.syncTipMirror(el);
    }

    this.syncPositions();
    this.applyPressLayout();
    this.syncHostA11y();
  }

  private syncHostA11y(): void {
    const named =
      !!this.label.trim() ||
      !!this.getAttribute('aria-label')?.trim() ||
      !!this.getAttribute('aria-labelledby')?.trim();

    this.setAttribute('role', this.selection === 'single' ? 'radiogroup' : 'group');

    if (this.label.trim()) {
      this.setAttribute('aria-label', this.label.trim());
    } else if (!named) {
      this.setAttribute('aria-label', 'Button group');
    }
    this.toggleAttribute('aria-disabled', this.disabled);
  }

  private onSlotClick = async (e: Event): Promise<void> => {
    if (this.disabled || this.selection === 'none') return;
    const list = this.childrenOf();
    const t = (e.target as HTMLElement | null)?.closest?.(
      ButtonGroupSpecs.childSelector,
    ) as GroupChild | null;
    if (!t || !this.contains(t) || t.disabled || t.hasAttribute('disabled')) return;
    const index = list.indexOf(t);
    if (index < 0) return;
    if (!emitLifecycle(this, 'select-start', { source: 'user' })) return;

    const before: ButtonGroupState = createButtonGroupState(list.length, {
      selection: this.selection,
      required: this.required,
      disabled: this.disabled,
      selected: list.map((el) => this.isSelected(el)),
    });
    const after = reduceButtonGroup(before, { type: 'select', index });
    if (after.selected.every((on, i) => on === before.selected[i])) {
      emitLifecycle(this, 'select-end', { source: 'user' });
      return;
    }

    this.syncingSelection = true;
    try {
      list.forEach((el, i) => {
        const on = after.selected[i] === true;
        el.selected = on;
        el.toggleAttribute('selected', on);
      });
      this.syncChildChrome();
    } finally {
      this.syncingSelection = false;
    }

    await new Promise((r) => setTimeout(r, 180));
    emitLifecycle(this, 'select-end', { source: 'user' });
    this.emit('k3-change', { selected: t, values: this.selectedValues() });
  };

  private onSlotChange = (): void => {
    queueMicrotask(() => this.syncChildChrome());
  };

  /** Arrow / Home / End — shared focus-nav (orientation follows group). */
  private onKeydown = (e: KeyboardEvent): void => {
    if (this.disabled) return;
    const list = this.childrenOf().filter(
      (el) => !el.disabled && !el.hasAttribute('disabled'),
    ) as HTMLElement[];
    if (list.length < 2) return;
    const rtl = isRtl(this);
    const nav = handleFocusNavKey(e, list, {
      orientation: this.orientation === 'vertical' ? 'vertical' : 'horizontal',
      wrap: true,
      homeEnd: true,
      rtl,
    });
    if (nav.handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.applyGapToken();
    this._unwatchDpr?.();
    this._unwatchDpr = watchDevicePixelRatio(this.applyGapToken);
    this.addEventListener('keydown', this.onKeydown);
    this.slotObserver = new MutationObserver((records) => {
      if (this.syncingSelection) {
        if (records.some((r) => r.attributeName === 'data-pressed')) {
          this.applyPressLayout();
        }
        return;
      }
      const pressOnly = records.every(
        (r) => r.type === 'attributes' && r.attributeName === 'data-pressed',
      );
      if (pressOnly) this.applyPressLayout();
      else this.syncChildChrome();
    });
    this.slotObserver.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['selected', 'data-pressed'],
    });
  }

  override disconnectedCallback(): void {
    this._unwatchDpr?.();
    this._unwatchDpr = null;
    this.removeEventListener('keydown', this.onKeydown);
    this.slotObserver?.disconnect();
    this.slotObserver = undefined;
    this.clearPressWidths(true);
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.applyGapToken();
    this.syncChildChrome();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('variant') ||
      changed.has('selection') ||
      changed.has('size') ||
      changed.has('shape') ||
      changed.has('labels') ||
      changed.has('disabled') ||
      changed.has('label') ||
      changed.has('required') ||
      changed.has('sync')
    ) {
      if (changed.has('variant')) {
        this.clearPressWidths(true);
        this.applyGapToken();
      }
      this.syncChildChrome();
    }
  }

  override render() {
    const labelledBy = this.getAttribute('aria-labelledby');
    return html`<div
      part="container"
      class="group k3-focus-escape"
      role="presentation"
      aria-labelledby=${ifDefined(labelledBy || undefined)}
      @click=${this.onSlotClick}
    >
      <slot @slotchange=${this.onSlotChange}></slot>
    </div>`;
  }
}

export default K3ButtonGroup;

if (!customElements.get('k3-button-group')) {
  customElements.define('k3-button-group', K3ButtonGroup);
}
