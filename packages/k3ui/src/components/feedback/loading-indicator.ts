import { html, css, svg, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { K3Element, emitLifecycle, prefersReducedMotion } from '../../core/index.js';
import { observeActiveVisibility } from '../../core/visibility.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { springSettleMs, springValueAt } from '../../motion/spring-physics.js';
import {
  MATERIAL_SHAPE_SVG,
  determinateLoadingShape,
  morphMaterialShapes,
  type MaterialShapeName,
} from '../../shapes/index.js';
import {
  createLoadingIndicatorState,
  reduceLoadingIndicator,
  type LoadingIndicatorEvent,
  type LoadingIndicatorState,
} from './loading-indicator.state.js';

/**
 * Canonical M3 Expressive indeterminate cycle
 * SoftBurst → Cookie9 → Pentagon → Pill → Sunny → Cookie4 → Oval
 */
const CYCLE: MaterialShapeName[] = [
  'SoftBurst',
  'Cookie9Sided',
  'Pentagon',
  'Pill',
  'Sunny',
  'Cookie4Sided',
  'Oval',
];

/*
 * Compose LoadingIndicator.kt (indeterminate LaunchedEffect): a morph starts
 * every MorphIntervalMillis on spring(0.6, 200, visibilityThreshold 0.1) —
 * ≈ 297 ms, then the shape holds until the next interval. Each finished
 * morph adds a quarter turn; drawn rotation = progress × 90° + that angle
 * (+ the linear global revolution, CSS below). The spring overshoots and the
 * morph extrapolates past the target shape.
 */
const MORPH_INTERVAL_MS = 650;
const MORPH_SPRING = { dampingRatio: 0.6, stiffness: 200 } as const;
const MORPH_SPRING_MS = springSettleMs(MORPH_SPRING, { threshold: 0.1 });
const MORPH_PERIOD_MS = Math.max(MORPH_INTERVAL_MS, MORPH_SPRING_MS);
/** Reduced motion keeps the gentle linear cycle (no spring, kick or spin). */
const REDUCED_MORPH_MS = 650;
const REDUCED_HOLD_MS = 80;
/** Full background revolution (Compose GlobalRotationDurationMillis). */
const SPIN_MS = 4666;
/** Per-morph rotation kick (Compose: progress × 90°, starting at 90°). */
const KICK_DEG = 90;

/**
 * M3 Expressive loading indicator — morphing shapes (indeterminate) or
 * determinate circle→burst.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — LoadingIndicator.kt,
 *   tokens/LoadingIndicatorTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/progress-indicators/overview
 * Deviations: morph shape cycle uses K3ui Material shapes; Contained variant
 *   via `contained` attribute.
 */
export class K3LoadingIndicator extends K3Element {
  static override styles = [
    hostReset,
    css`
      :host {
        --k3-loading-size: 3rem; /* 48dp container */
        display: inline-flex;
        width: var(--k3-loading-size);
        height: var(--k3-loading-size);
        vertical-align: middle;
      }
      :host([contained]) {
        background: var(--k3-sys-color-primary-container);
        border-radius: 50%;
      }
      .box {
        width: 100%;
        height: 100%;
        display: grid;
        place-items: center;
        line-height: 0;
      }
      svg {
        width: 79.166%; /* 38/48 active indicator */
        height: 79.166%;
        display: block;
        overflow: visible;
        /* Crisp edges when scaled / rotated (avoids fuzzy morph outlines) */
        shape-rendering: geometricPrecision;
        text-rendering: geometricPrecision;
      }
      .spin,
      .kick {
        transform-box: fill-box;
        transform-origin: center;
        backface-visibility: hidden;
      }
      /* Background revolution on the compositor — no per-frame Lit render. */
      .spin {
        /* --k3-loading-spin-animation: none under reduce (see _motion.scss) */
        animation: var(
          --k3-loading-spin-animation,
          k3-loading-spin var(--k3-loading-spin-duration, ${SPIN_MS}ms) linear infinite
        );
        will-change: transform;
      }
      :host([data-paused]) .spin {
        animation-play-state: paused;
      }
      /* Determinate: no revolution — rotation follows the value (−180° at 100 %) */
      :host([data-determinate]) .spin {
        animation: none;
      }
      @keyframes k3-loading-spin {
        from {
          transform: translateZ(0) rotate(0deg);
        }
        to {
          transform: translateZ(0) rotate(360deg);
        }
      }
      path {
        fill: var(--k3-sys-color-primary);
        /* Soften stair-steps on curved morph silhouettes */
        paint-order: fill;
        stroke: none;
      }
      :host([contained]) path {
        fill: var(--k3-sys-color-on-primary-container);
      }
      @media (prefers-reduced-motion: reduce) {
        .spin {
          animation: none;
        }
        .spin,
        .kick {
          transform: none !important;
        }
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) contained = false;

  /**
   * Determinate progress, 0 → 'max'. Unset (default) = indeterminate.
   * Determinate: Circle → SoftBurst morph, rotating −180° over the range
   * (LoadingIndicatorDefaults.DeterminateIndicatorPolygons), role=progressbar.
   */
  @property({ type: Number }) value?: number | null;

  /** Upper bound for 'value' (default 1). */
  @property({ type: Number }) max = 1;

  @state() private pathD = MATERIAL_SHAPE_SVG.SoftBurst;
  @state() private kickDeg = KICK_DEG;

  private loadingSnapshot(): LoadingIndicatorState {
    const f = this.fraction;
    return createLoadingIndicatorState({
      mode: f === null ? 'indeterminate' : 'determinate',
      progress: f ?? 0,
      contained: this.contained,
      paused: this.hasAttribute('data-paused'),
    });
  }

  /**
   * Applies one loading-indicator transition from {@link reduceLoadingIndicator}.
   * @param e - Event for the reducer.
   */
  private applyLoadingEvent(e: LoadingIndicatorEvent): LoadingIndicatorState {
    const next = reduceLoadingIndicator(this.loadingSnapshot(), e);
    if (next.paused) this.setAttribute('data-paused', '');
    else this.removeAttribute('data-paused');
    return next;
  }

  private fromIdx = 0;
  /** Compose morphRotationTargetAngle — starts at a quarter turn. */
  private accumulatedKick = KICK_DEG;
  private raf = 0;
  private timer = 0;
  private morphStart = 0;
  private reduced = false;
  /** On screen and tab visible — the morph cycle only starts once that is known. */
  private active = false;
  private unobserve: (() => void) | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.reduced = prefersReducedMotion();
    if (this.reduced && this.fraction === null) {
      /* Reduced motion: no kick rotation at all (as before the Compose port). */
      this.accumulatedKick = 0;
      this.kickDeg = 0;
    }
    this.active = false;
    /* First report starts the cycle — hidden / off-screen instances never morph. */
    this.unobserve = observeActiveVisibility(this, this.onActiveChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unobserve?.();
    this.unobserve = null;
    this.stopCycle();
  }

  /** Determinate fraction 0–1, or null when indeterminate. */
  private get fraction(): number | null {
    const v = this.value;
    if (v === undefined || v === null || Number.isNaN(v)) return null;
    const max = this.max > 0 ? this.max : 1;
    return Math.min(1, Math.max(0, v / max));
  }

  /** Off-screen / hidden tab: freeze the spin and the morph cycle (no CPU, no events). */
  private onActiveChange = (active: boolean): void => {
    if (active === this.active) {
      if (!active) this.applyLoadingEvent({ type: 'pause' });
      return;
    }
    this.active = active;
    this.applyLoadingEvent({ type: active ? 'resume' : 'pause' });
    if (active) this.scheduleNext(0);
    else this.stopCycle();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (!changed.has('value') && !changed.has('max')) return;
    const f = this.fraction;
    this.toggleAttribute('data-determinate', f !== null);
    if (f !== null) {
      this.stopCycle();
      this.pathD = determinateLoadingShape(f);
      this.kickDeg = -180 * f;
    } else if (changed.has('value') && changed.get('value') != null) {
      /* Back to indeterminate — restart the cycle from its first frame. */
      this.fromIdx = 0;
      this.accumulatedKick = KICK_DEG;
      this.kickDeg = KICK_DEG;
      this.pathD = MATERIAL_SHAPE_SVG[CYCLE[0]!];
      this.scheduleNext(0);
    }
  }

  private stopCycle(): void {
    if (this.timer) clearTimeout(this.timer);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.timer = 0;
    this.raf = 0;
  }

  /** Next morph after 'delay' ms (indeterminate, on screen only). */
  private scheduleNext(delay: number): void {
    if (this.timer || this.raf || !this.active || this.fraction !== null) return;
    this.timer = window.setTimeout(
      () => {
        this.timer = 0;
        this.runMorph();
      },
      Math.max(0, delay),
    );
  }

  private runMorph(): void {
    const from = CYCLE[this.fromIdx]!;
    const toIdx = (this.fromIdx + 1) % CYCLE.length;
    const to = CYCLE[toIdx]!;
    const kickBase = this.accumulatedKick;
    const reduced = this.reduced;
    const morphMs = reduced ? REDUCED_MORPH_MS : MORPH_SPRING_MS;
    emitLifecycle(this, 'morph-start', { source: 'auto', from, to });
    this.morphStart = performance.now();

    const tick = (now: number): void => {
      /* Compose samples the spring at whole milliseconds of play time. */
      const local = Math.floor(now - this.morphStart);
      if (local < morphMs) {
        const progress = reduced
          ? local / REDUCED_MORPH_MS
          : springValueAt(MORPH_SPRING, local, 0, 1);
        this.pathD = morphMaterialShapes({ from, to, progress, extrapolate: !reduced });
        if (!reduced) this.kickDeg = kickBase + KICK_DEG * progress;
        this.raf = requestAnimationFrame(tick);
        return;
      }
      this.raf = 0;
      this.fromIdx = toIdx;
      this.accumulatedKick = (kickBase + KICK_DEG) % 360;
      if (!reduced) this.kickDeg = this.accumulatedKick;
      this.pathD = MATERIAL_SHAPE_SVG[to];
      emitLifecycle(this, 'morph-end', { source: 'auto', shape: to });
      /* Interval is start-to-start (Compose delay(MorphIntervalMillis)). */
      const next = reduced
        ? REDUCED_HOLD_MS
        : this.morphStart + MORPH_PERIOD_MS - performance.now();
      this.scheduleNext(next);
    };
    this.raf = requestAnimationFrame(tick);
  }

  override render() {
    const f = this.fraction;
    const label = i18n.t('loading.label');
    /* Indeterminate keeps role=status; determinate is a real progressbar. */
    return html`
      <div class="box" part="container">
        <svg
          viewBox="0 0 1 1"
          role=${f === null ? 'status' : 'progressbar'}
          aria-label=${label}
          aria-valuemin=${f === null ? nothing : '0'}
          aria-valuemax=${f === null ? nothing : '100'}
          aria-valuenow=${f === null ? nothing : String(Math.round(f * 100))}
          part="shape"
          shape-rendering="geometricPrecision"
        >
          <g class="spin">
            <g
              class="kick"
              style=${styleMap({ transform: `rotate(${this.kickDeg}deg)` })}
            >
              ${svg`<path d=${this.pathD}></path>`}
            </g>
          </g>
        </svg>
      </div>
    `;
  }
}
export default K3LoadingIndicator;

if (!customElements.get('k3-loading-indicator')) {
  customElements.define('k3-loading-indicator', K3LoadingIndicator);
}
