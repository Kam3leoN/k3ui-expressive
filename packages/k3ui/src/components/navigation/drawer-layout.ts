import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { FocusTrap, K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { drawerLayoutStyles } from './drawer-layout.styles.js';
import {
  createDrawerLayoutState,
  drawerLayoutAutoMode,
  reduceDrawerLayout,
  type DrawerLayoutEvent,
  type DrawerLayoutState,
} from './drawer-layout.state.js';

export type DrawerLayoutMode = 'side' | 'push' | 'over' | 'auto';
export type DrawerLayoutResolvedMode = 'side' | 'push' | 'over';
export type DrawerLayoutSide = 'start' | 'end';
export type DrawerLayoutWindowClass = 'compact' | 'medium' | 'expanded';

const MODES = new Set<DrawerLayoutMode>(['side', 'push', 'over', 'auto']);

const MQ_COMPACT = '(max-width: 599.98px)';
const MQ_MEDIUM = '(min-width: 600px) and (max-width: 904.98px)';
const MQ_EXPANDED = '(min-width: 905px)';

function resolveWindowClass(): DrawerLayoutWindowClass {
  if (typeof window === 'undefined') return 'compact';
  if (window.matchMedia(MQ_EXPANDED).matches) return 'expanded';
  if (window.matchMedia(MQ_MEDIUM).matches) return 'medium';
  return 'compact';
}

function autoModeFromWindow(wc: DrawerLayoutWindowClass): DrawerLayoutResolvedMode {
  return drawerLayoutAutoMode(wc);
}

function parseMode(value: string | null | undefined): DrawerLayoutMode | '' {
  if (!value) return '';
  return MODES.has(value as DrawerLayoutMode) ? (value as DrawerLayoutMode) : '';
}

export type DrawerLayoutChangeDetail = {
  side: DrawerLayoutSide;
  opened: boolean;
};

/**
 * Material 3 app shell — start/end drawers with side · push · over · auto.
 *
 * ```html
 * <k3-drawer-layout mode="auto" start-opened>
 *   <aside slot="start">…</aside>
 *   <div slot="content">…</div>
 *   <aside slot="end">…</aside>
 * </k3-drawer-layout>
 * ```
 *
 * @source androidx compose/material3 @ a5e8974a91cf — NavigationDrawer.kt
 *   (Modal / Permanent / Dismissible) + adaptive window classes
 * @see https://m3.material.io/components/navigation-drawer/overview
 */
export class K3DrawerLayout extends K3Element {
  static override styles = [hostReset, ...drawerLayoutStyles];

  /** Default mode for both sides (`auto` follows breakpoints). */
  @property({ reflect: true }) mode: DrawerLayoutMode = 'auto';

  @property({ type: Boolean, attribute: 'start-opened', reflect: true })
  startOpened = false;

  @property({ type: Boolean, attribute: 'end-opened', reflect: true })
  endOpened = false;

  /** Optional per-side override of `mode`. */
  @property({ attribute: 'start-mode', reflect: true })
  startMode: DrawerLayoutMode | '' = '';

  @property({ attribute: 'end-mode', reflect: true })
  endMode: DrawerLayoutMode | '' = '';

  /** Scrim behind overlay drawers (default on for `over`). */
  @property({ type: Boolean, reflect: true }) scrim = true;

  @state() private windowClass: DrawerLayoutWindowClass = 'compact';
  @state() private resolvedStart: DrawerLayoutResolvedMode = 'over';
  @state() private resolvedEnd: DrawerLayoutResolvedMode = 'over';

  @query('.drawer-start', true) private startEl!: HTMLElement | null;
  @query('.drawer-end', true) private endEl!: HTMLElement | null;
  @query('.content-inner', true) private contentInnerEl!: HTMLElement | null;

  private readonly startTrap = new FocusTrap();
  private readonly endTrap = new FocusTrap();
  private lastOverSide: DrawerLayoutSide | null = null;
  private escapeBound = false;
  private mqs: MediaQueryList[] = [];

  private layoutSnapshot(): DrawerLayoutState {
    return createDrawerLayoutState({
      mode: this.mode,
      windowClass: this.windowClass,
      startOpened: this.startOpened,
      endOpened: this.endOpened,
      startMode: this.startMode,
      endMode: this.endMode,
    });
  }

  /**
   * Applies one drawer-layout open / window-class transition.
   * @param e - Event for the reducer.
   */
  private applyDrawerLayoutEvent(e: DrawerLayoutEvent): DrawerLayoutState {
    const next = reduceDrawerLayout(this.layoutSnapshot(), e);
    if (next.startOpened !== this.startOpened) this.startOpened = next.startOpened;
    if (next.endOpened !== this.endOpened) this.endOpened = next.endOpened;
    if (next.windowClass !== this.windowClass) this.windowClass = next.windowClass;
    return next;
  }

  private onMq = (): void => {
    this.applyDrawerLayoutEvent({
      type: 'set-window-class',
      windowClass: resolveWindowClass(),
    });
    this.recomputeModes();
  };

  private onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const closed = this.closeTopOverDrawer();
    if (closed) e.preventDefault();
  };

  private resolveSideMode(override: DrawerLayoutMode | ''): DrawerLayoutResolvedMode {
    const requested: DrawerLayoutMode = override || this.mode;
    if (requested === 'auto') {
      return autoModeFromWindow(this.windowClass);
    }
    if (requested === 'side' || requested === 'push' || requested === 'over') {
      return requested;
    }
    return autoModeFromWindow(this.windowClass);
  }

  private recomputeModes(): void {
    this.resolvedStart = this.resolveSideMode(this.startMode);
    this.resolvedEnd = this.resolveSideMode(this.endMode);
    this.syncHostAttrs();
  }

  private syncHostAttrs(): void {
    this.dataset.startMode = this.resolvedStart;
    this.dataset.endMode = this.resolvedEnd;
    this.dataset.window = this.windowClass;
  }

  private isOverOpen(side: DrawerLayoutSide): boolean {
    if (side === 'start') {
      return this.startOpened && this.resolvedStart === 'over';
    }
    return this.endOpened && this.resolvedEnd === 'over';
  }

  private contentShouldBeInert(): boolean {
    return this.isOverOpen('start') || this.isOverOpen('end');
  }

  private showScrim(): boolean {
    return this.scrim && this.contentShouldBeInert();
  }

  private closeTopOverDrawer(): boolean {
    if (this.lastOverSide === 'end' && this.isOverOpen('end')) {
      this.closeEnd();
      return true;
    }
    if (this.lastOverSide === 'start' && this.isOverOpen('start')) {
      this.closeStart();
      return true;
    }
    if (this.isOverOpen('end')) {
      this.closeEnd();
      return true;
    }
    if (this.isOverOpen('start')) {
      this.closeStart();
      return true;
    }
    return false;
  }

  private bindEscape(active: boolean): void {
    if (typeof window === 'undefined') return;
    if (active && !this.escapeBound) {
      window.addEventListener('keydown', this.onKey, true);
      this.escapeBound = true;
    } else if (!active && this.escapeBound) {
      window.removeEventListener('keydown', this.onKey, true);
      this.escapeBound = false;
    }
  }

  private syncModal(): void {
    const startOver = this.isOverOpen('start');
    const endOver = this.isOverOpen('end');
    this.bindEscape(startOver || endOver);

    const trapSide =
      this.lastOverSide === 'end' && endOver
        ? 'end'
        : this.lastOverSide === 'start' && startOver
          ? 'start'
          : endOver
            ? 'end'
            : startOver
              ? 'start'
              : null;

    if (trapSide === 'start' && this.startEl) {
      this.endTrap.deactivate({ restore: false });
      this.startTrap.activate(this.startEl);
    } else if (trapSide === 'end' && this.endEl) {
      this.startTrap.deactivate({ restore: false });
      this.endTrap.activate(this.endEl);
    } else {
      this.startTrap.deactivate({ restore: true });
      this.endTrap.deactivate({ restore: true });
    }

    if (this.contentInnerEl) {
      this.contentInnerEl.toggleAttribute('inert', this.contentShouldBeInert());
    }
  }

  private setOpened(side: DrawerLayoutSide, opened: boolean): void {
    const prev = side === 'start' ? this.startOpened : this.endOpened;
    if (prev === opened) return;
    this.applyDrawerLayoutEvent(
      opened ? { type: 'open', side } : { type: 'close', side },
    );
    if (opened) {
      const mode = side === 'start' ? this.resolvedStart : this.resolvedEnd;
      if (mode === 'over') this.lastOverSide = side;
    } else if (this.lastOverSide === side) {
      this.lastOverSide = this.isOverOpen(side === 'start' ? 'end' : 'start')
        ? side === 'start'
          ? 'end'
          : 'start'
        : null;
    }
    this.emit<DrawerLayoutChangeDetail>('k3-drawer-change', { side, opened });
  }

  /** Opens the start-side drawer. */
  openStart(): void {
    this.setOpened('start', true);
  }
  /** Closes the start-side drawer. */
  closeStart(): void {
    this.setOpened('start', false);
  }
  /** Toggles the start-side drawer. */
  toggleStart(): void {
    this.setOpened('start', !this.startOpened);
  }

  /** Opens the end-side drawer. */
  openEnd(): void {
    this.setOpened('end', true);
  }
  /** Closes the end-side drawer. */
  closeEnd(): void {
    this.setOpened('end', false);
  }
  /** Toggles the end-side drawer. */
  toggleEnd(): void {
    this.setOpened('end', !this.endOpened);
  }

  private onScrimClick = (): void => {
    if (this.isOverOpen('end')) this.closeEnd();
    if (this.isOverOpen('start')) this.closeStart();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (!MODES.has(this.mode)) this.mode = 'auto';
    this.startMode = parseMode(this.startMode);
    this.endMode = parseMode(this.endMode);
    this.windowClass = resolveWindowClass();
    this.recomputeModes();
    if (typeof window !== 'undefined') {
      for (const q of [MQ_COMPACT, MQ_MEDIUM, MQ_EXPANDED]) {
        const mq = window.matchMedia(q);
        mq.addEventListener('change', this.onMq);
        this.mqs.push(mq);
      }
    }
  }

  override disconnectedCallback(): void {
    for (const mq of this.mqs) mq.removeEventListener('change', this.onMq);
    this.mqs = [];
    this.bindEscape(false);
    this.startTrap.deactivate({ restore: false });
    this.endTrap.deactivate({ restore: false });
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('mode') && !MODES.has(this.mode)) this.mode = 'auto';
    if (changed.has('startMode')) this.startMode = parseMode(this.startMode);
    if (changed.has('endMode')) this.endMode = parseMode(this.endMode);
    if (
      changed.has('mode') ||
      changed.has('startMode') ||
      changed.has('endMode') ||
      changed.has('windowClass')
    ) {
      this.resolvedStart = this.resolveSideMode(this.startMode);
      this.resolvedEnd = this.resolveSideMode(this.endMode);
      this.syncHostAttrs();
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('startOpened') ||
      changed.has('endOpened') ||
      changed.has('resolvedStart') ||
      changed.has('resolvedEnd') ||
      changed.has('scrim')
    ) {
      if (changed.has('startOpened') && this.startOpened && this.resolvedStart === 'over') {
        this.lastOverSide = 'start';
      }
      if (changed.has('endOpened') && this.endOpened && this.resolvedEnd === 'over') {
        this.lastOverSide = 'end';
      }
      this.syncModal();
    }
  }

  private renderDrawer(
    side: DrawerLayoutSide,
    opened: boolean,
  ): TemplateResult {
    const part = side;
    const cls = side === 'start' ? 'drawer drawer-start k3-scroll' : 'drawer drawer-end k3-scroll';
    return html`
      <div
        class=${cls}
        part=${part}
        ?inert=${!opened}
        aria-hidden=${opened ? 'false' : 'true'}
        tabindex=${opened ? nothing : -1}
      >
        <slot name=${side}></slot>
      </div>
    `;
  }

  override render() {
    return html`
      <div class="root" part="root">
        ${this.renderDrawer('start', this.startOpened)}
        <div class="content" part="content">
          <div
            class="scrim${!this.showScrim() ? '' : ' visible'}"
            part="scrim"
            ?hidden=${!this.showScrim()}
            @click=${this.onScrimClick}
          ></div>
          <div
            class="content-inner k3-scroll"
            part="content-inner"
            ?inert=${this.contentShouldBeInert()}
          >
            <slot name="content"></slot>
          </div>
        </div>
        ${this.renderDrawer('end', this.endOpened)}
      </div>
    `;
  }
}

export default K3DrawerLayout;

if (!customElements.get('k3-drawer-layout')) {
  customElements.define('k3-drawer-layout', K3DrawerLayout);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-drawer-layout': K3DrawerLayout;
  }
}
