import { html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  devicePixelSnapPx,
  hasLightSlot,
  prefersReducedMotion,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { observeActiveVisibility } from '../../core/visibility.js';
import { i18n } from '../../i18n/index.js';
import {
  CIRCULAR_SIZE,
  CIRCULAR_SIZE_WAVY,
  DEFAULT_THICKNESS,
  GAP_DP,
  LINEAR_WAVE_HEIGHT,
  STOP_DP,
  STOP_INSET_THICK_DP,
  drawFlatArc,
  drawFlatBar,
  drawStop,
  drawWavyArc,
  drawWavyBar,
} from './progress-draw.js';
import {
  CIRCULAR_CYCLE_MS,
  DETERMINATE_MS,
  LINEAR_INDET_MS,
  circularIndeterminate,
  easeDeterminate,
  linearIndeterminateSegments,
} from './progress-motion.js';
import { progressStyles } from './progress.styles.js';
import {
  DEFAULT_WAVE_SPEED_DP,
  resolveWaveHeight,
  resolveWaveLength,
  waveAmpFactor,
  wavePhase,
  type ProgressVariant as WaveVariant,
  type WaveDirection,
} from './progress-wave.js';
import {
  clampProgressValue,
  createProgressState,
  progressCanSeek,
  reduceProgress,
  type ProgressEvent,
  type ProgressState,
} from './progress.state.js';

export type ProgressVariant = 'linear' | 'circular';
/** 'flat' · 'wavy' (M3 Expressive / Android 13 squiggly). */
export type ProgressShape = 'flat' | 'wavy';
export type { WaveDirection };
/** Linear chrome — where leading + trailing sit relative to the bar. */
export type ProgressLayout = 'default' | 'top' | 'bottom';
/**
 * Where the percent value renders.
 * - Circular: 'inside' (default) · 'below' / 'trailing' (under ring)
 * - Linear: always 'trailing' (layout moves the row)
 */
export type PercentPosition = 'inside' | 'below' | 'trailing';

/**
 * M3 / M3 Expressive progress indicator.
 *
 * Slots: 'leading' (label ± icon) · progress middle · 'trailing' (value%) ·
 * 'supporting' (always under — flush with the bar when there is no label).
 *
 * Linear 'layout': 'default' | 'top' | 'bottom'.
 * Circular: label top · value inside or below · supporting under everything.
 *
 * Wavy options (linear + circular) follow Android 13 squiggly /
 * [mahozad wavy-slider](https://mahozad.ir/wavy-slider/):
 * 'wave-length' · 'wave-height' · 'wave-speed' · 'wave-direction' ·
 * 'track-thickness' · 'incremental'.
 *
 * When 'interactive' (linear determinate), pointer drag + keyboard seek like a
 * slider — emits 'k3-input' while dragging and 'k3-change' on commit.
 *
 * @fires k3-input - '{ value }' while seeking (interactive)
 * @fires k3-change - '{ value }' on seek commit (interactive)
 *
 * @source androidx compose/material3 @ a5e8974a91cf — ProgressIndicator.kt ·
 *   WavyProgressIndicator.kt, tokens/CircularProgressIndicatorTokens.kt ·
 *   LinearProgressIndicatorTokens.kt · ProgressIndicatorTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/progress-indicators/specs
 * @see https://m3.material.io/components/progress-indicators/guidelines
 * Deviations: web `interactive` seek is a K3ui extension.
 */
export class K3Progress extends K3Element {
  static override styles = [hostReset, progressStyles];

  /** 'linear' (default) · 'circular' */
  @property({ reflect: true }) variant: ProgressVariant = 'linear';
  /**
   * Progress 0–1 (preferred). Values &gt; 1 with 'max === 1' are treated as
   * percent (legacy 'value="72"' → 0.72).
   */
  @property({ type: Number }) value = 0;
  @property({ type: Number }) max = 1;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  /** 'flat' (default) · 'wavy' (M3 Expressive squiggly). */
  @property({ reflect: true }) shape: ProgressShape = 'flat';
  /** Alias — sets 'shape="wavy"' when true. */
  @property({ type: Boolean, reflect: true }) wavy = false;
  /** Wavelength in dp (0 = Material 3 Expressive default: 40 linear · 15 circular). */
  @property({ type: Number, attribute: 'wave-length' }) waveLength = 0;
  /** Peak amplitude in dp (0 = Material 3 Expressive default: 3 linear · 1.6 circular). */
  @property({ type: Number, attribute: 'wave-height' }) waveHeight = 0;
  /** Wave travel speed in dp/s (0 = still). Default ~33 when wavy. */
  @property({ type: Number, attribute: 'wave-speed' }) waveSpeed = DEFAULT_WAVE_SPEED_DP;
  /** 'forward' (default) · 'reverse' — travel direction. */
  @property({ reflect: true, attribute: 'wave-direction' })
  waveDirection: WaveDirection = 'forward';
  /** Track stroke thickness in dp (0 = same as 'thickness'). */
  @property({ type: Number, attribute: 'track-thickness' }) trackThickness = 0;
  /** Grow amplitude with progress (mahozad 'incremental'). */
  @property({ type: Boolean, reflect: true }) incremental = false;
  /** Linear determinate only — drag / keyboard to set 'value'. */
  @property({ type: Boolean, reflect: true }) interactive = false;
  /** Active stroke thickness in dp (default 4). */
  @property({ type: Number }) thickness = DEFAULT_THICKNESS;
  /** Circular diameter in dp (0 = default 40 · 48 when wavy). */
  @property({ type: Number }) size = 0;
  /**
   * Linear determinate stop at trailing end (default on).
   * Lit’s Boolean converter treats a missing attribute as false — that would
   * flip the M3 default off after 'removeAttribute' / 'toggleAttribute(false)'.
   * Use 'show-stop="false"' to hide (same pattern as 'k3-status' show-icon).
   */
  @property({
    attribute: 'show-stop',
    reflect: true,
    converter: {
      fromAttribute: (v: string | null) => {
        if (v === null) return true;
        const s = v.trim().toLowerCase();
        return s !== 'false' && s !== '0' && s !== 'off';
      },
      toAttribute: (v: boolean) => (v ? '' : 'false'),
    },
  })
  showStop = true;
  /** Show determinate percent in trailing (or inside when circular). */
  @property({ type: Boolean, reflect: true, attribute: 'show-percent' })
  showPercent = false;
  /** Circular: 'inside' (default) · 'below'/'trailing'. Linear: ignored. */
  @property({ reflect: true, attribute: 'percent-position' })
  percentPosition: PercentPosition = 'inside';
  /** Linear only — 'default' (inline) · 'top' · 'bottom'. */
  @property({ reflect: true }) layout: ProgressLayout = 'default';
  /** Leading caption (also aria name). */
  @property() label = '';
  /** Optional supporting text under the chrome. */
  @property({ attribute: 'supporting-text' }) supportingText = '';
  /** @deprecated Use 'show-percent'. */
  @property({ type: Boolean, attribute: 'show-label' }) showLabel = false;

  @query('canvas') private canvas!: HTMLCanvasElement | null;
  @query('.indicator') private indicatorEl!: HTMLElement | null;
  @state() private displayProgress = 0;
  @state() private hasLeadingSlot = false;
  @state() private hasTrailingSlot = false;
  @state() private hasSupportingSlot = false;

  private raf = 0;
  private startMs = 0;
  private animFrom = 0;
  private animTo = 0;
  private animStart = 0;
  private unobserveRo: (() => void) | null = null;
  /** On screen + tab visible — continuous loops only run then. */
  private active = true;
  private unobserveActive: (() => void) | null = null;
  private reduceMotion = false;
  private dragging = false;
  private seekBound = false;

  private onActiveChange = (active: boolean): void => {
    if (active === this.active) return;
    this.active = active;
    if (active) this.kickPaint(/* restartClock */ this.indeterminate || this.isWavy);
  };

  private syncSlots = (): void => {
    this.hasLeadingSlot = hasLightSlot(this, 'leading');
    this.hasTrailingSlot = hasLightSlot(this, 'trailing');
    this.hasSupportingSlot = hasLightSlot(this, 'supporting');
  };

  /* ── Derived ─────────────────────────────────────────────── */

  private get isWavy(): boolean {
    return this.wavy || this.shape === 'wavy';
  }

  private get thicknessPx(): number {
    return Math.max(1, this.thickness || DEFAULT_THICKNESS);
  }

  private get trackThicknessPx(): number {
    return this.trackThickness > 0 ? Math.max(1, this.trackThickness) : this.thicknessPx;
  }

  private get waveVariant(): WaveVariant {
    return this.variant === 'circular' ? 'circular' : 'linear';
  }

  private get circularSizePx(): number {
    if (this.size > 0) return this.size;
    return this.isWavy ? CIRCULAR_SIZE_WAVY : CIRCULAR_SIZE;
  }

  /** Continuous rAF — indeterminate motion and/or wavy travel. */
  private get needsContinuousPaint(): boolean {
    if (this.reduceMotion || !this.active) return false;
    if (this.indeterminate) return true;
    return this.isWavy && this.waveSpeed !== 0;
  }

  private fraction(): number {
    const max = this.max > 0 ? this.max : 1;
    let v = this.value;
    if (v > 1 && max === 1) v = v / 100;
    return Math.min(1, Math.max(0, v / max));
  }

  private ampAt(progress: number): number {
    return waveAmpFactor({
      wavy: this.isWavy,
      indeterminate: this.indeterminate,
      incremental: this.incremental,
      progress,
    });
  }

  private phaseAt(now: number): number {
    return wavePhase({
      wavy: this.isWavy,
      reduceMotion: this.reduceMotion,
      waveSpeed: this.waveSpeed,
      waveLengthDp: resolveWaveLength(this.waveLength, this.waveVariant),
      direction: this.waveDirection,
      now,
      startMs: this.startMs,
    });
  }

  /* ── Seek (interactive) ──────────────────────────────────── */

  private progressSnapshot(): ProgressState {
    return createProgressState({
      value: this.value,
      max: this.max,
      determinate: !this.indeterminate,
      variant: this.variant === 'circular' ? 'circular' : 'linear',
      shape: this.isWavy ? 'wavy' : 'flat',
      interactive: this.interactive,
      disabled: false,
      phase: this.dragging ? 'seeking' : 'idle',
    });
  }

  /**
   * Applies one progress seek transition from {@link reduceProgress}.
   * @param e - Event for the reducer.
   */
  private applyProgressEvent(e: ProgressEvent): ProgressState {
    const next = reduceProgress(this.progressSnapshot(), e);
    this.value = next.value;
    return next;
  }

  private get canSeek(): boolean {
    return progressCanSeek(this.progressSnapshot());
  }

  private clampValue(raw: number): number {
    return clampProgressValue(raw, this.max > 0 ? this.max : 1);
  }

  private valueFromClientX(clientX: number): number {
    const el = this.indicatorEl ?? this;
    const rect = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    return this.clampValue(f * (this.max > 0 ? this.max : 1));
  }

  private commitSeek(v: number, emitChange: boolean): void {
    const next = this.applyProgressEvent({
      type: 'seek',
      value: this.clampValue(v),
    });
    this.displayProgress = this.fraction();
    this.emit('k3-input', { value: next.value });
    if (emitChange) this.emit('k3-change', { value: next.value });
    this.kickPaint();
  }

  private onSeekPointerDown = (e: PointerEvent): void => {
    if (!this.canSeek || e.button !== 0) return;
    e.preventDefault();
    this.dragging = true;
    this.setAttribute('data-dragging', '');
    this.setPointerCapture(e.pointerId);
    this.commitSeek(this.valueFromClientX(e.clientX), false);
  };

  private onSeekPointerMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.commitSeek(this.valueFromClientX(e.clientX), false);
  };

  private onSeekPointerUp = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    this.removeAttribute('data-dragging');
    try {
      this.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    this.commitSeek(this.valueFromClientX(e.clientX), true);
  };

  private onSeekKeyDown = (e: KeyboardEvent): void => {
    if (!this.canSeek) return;
    const max = this.max > 0 ? this.max : 1;
    const step = max * 0.05;
    const page = max * 0.1;
    let next = this.value;
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next -= step;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next += step;
        break;
      case 'PageDown':
        next -= page;
        break;
      case 'PageUp':
        next += page;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }
    e.preventDefault();
    this.commitSeek(next, true);
  };

  private syncSeekBindings(): void {
    if (this.canSeek && !this.seekBound) {
      this.addEventListener('pointerdown', this.onSeekPointerDown);
      this.addEventListener('pointermove', this.onSeekPointerMove);
      this.addEventListener('pointerup', this.onSeekPointerUp);
      this.addEventListener('pointercancel', this.onSeekPointerUp);
      this.addEventListener('keydown', this.onSeekKeyDown);
      this.seekBound = true;
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    } else if (!this.canSeek && this.seekBound) {
      this.removeEventListener('pointerdown', this.onSeekPointerDown);
      this.removeEventListener('pointermove', this.onSeekPointerMove);
      this.removeEventListener('pointerup', this.onSeekPointerUp);
      this.removeEventListener('pointercancel', this.onSeekPointerUp);
      this.removeEventListener('keydown', this.onSeekKeyDown);
      this.seekBound = false;
      this.dragging = false;
      this.removeAttribute('data-dragging');
    }
  }

  /* ── Chrome helpers ──────────────────────────────────────── */

  private percentVisible(): boolean {
    return (this.showPercent || this.showLabel) && !this.indeterminate;
  }

  private percentInside(): boolean {
    if (this.variant !== 'circular' || !this.percentVisible()) return false;
    return this.percentPosition === 'inside';
  }

  private percentTrailing(): boolean {
    return this.percentVisible() && !this.percentInside();
  }

  private cssColor(name: string, fallback: string): string {
    return getComputedStyle(this).getPropertyValue(name).trim() || fallback;
  }

  private colors() {
    return {
      active: this.cssColor('--k3-progress-active', '#6750a4'),
      track: this.cssColor('--k3-progress-track', '#e8def8'),
      stop: this.cssColor('--k3-progress-stop', '#6750a4'),
    };
  }

  private linearHeight(): number {
    const th = Math.max(this.thicknessPx, this.trackThicknessPx);
    if (!this.isWavy) return Math.max(th, STOP_DP);
    const amp = resolveWaveHeight(this.waveHeight, 'linear');
    return Math.max(LINEAR_WAVE_HEIGHT, amp * 2 + th);
  }

  private resetCanvasBox(canvas: HTMLCanvasElement, linear: boolean): void {
    if (!linear) return;
    canvas.style.width = '100%';
    canvas.style.removeProperty('max-width');
    this.style.removeProperty('--k3-progress-size');
  }

  /* ── Paint loop ──────────────────────────────────────────── */

  private kickPaint(restartClock = false): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (restartClock) this.startMs = performance.now();
    this.raf = requestAnimationFrame(this.paint);
  }

  private paint = (now?: number): void => {
    const canvas = this.canvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const t = now ?? performance.now();
    if (!this.startMs) this.startMs = t;

    this.tickDeterminate(t);

    if (this.variant === 'circular') this.paintCircular(ctx, canvas, dpr, t);
    else this.paintLinear(ctx, canvas, dpr, t);

    if (this.needsContinuousPaint) {
      this.raf = requestAnimationFrame(this.paint);
    } else if (
      !this.indeterminate &&
      !this.reduceMotion &&
      Math.abs(this.displayProgress - this.animTo) > 0.0005
    ) {
      this.raf = requestAnimationFrame(this.paint);
    }
  };

  private tickDeterminate(t: number): void {
    if (this.indeterminate) return;
    if (this.reduceMotion) {
      this.displayProgress = this.fraction();
      return;
    }
    const target = this.fraction();
    if (Math.abs(target - this.animTo) > 0.0005) {
      const delta = Math.abs(target - this.displayProgress);
      /* Small / frequent updates (media timeupdate) — snap. */
      if (delta < 0.02) {
        this.displayProgress = target;
        this.animFrom = target;
        this.animTo = target;
        this.animStart = t;
      } else {
        this.animFrom = this.displayProgress;
        this.animTo = target;
        this.animStart = t;
      }
    }
    if (Math.abs(this.displayProgress - this.animTo) > 0.0005) {
      const u = Math.min(1, (t - this.animStart) / DETERMINATE_MS);
      this.displayProgress =
        this.animFrom + (this.animTo - this.animFrom) * easeDeterminate(u);
    } else {
      this.displayProgress = this.animTo;
    }
  }

  private paintLinear(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    dpr: number,
    now: number,
  ): void {
    this.resetCanvasBox(canvas, true);
    const hostW =
      (this.shadowRoot?.querySelector('.indicator') as HTMLElement | null)
        ?.clientWidth ||
      this.clientWidth ||
      240;
    const cssW = Math.max(1, hostW);
    const cssH = this.linearHeight();
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = '100%';
    canvas.style.height = `${cssH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const { active, track, stop } = this.colors();
    const rtl = getComputedStyle(this).direction === 'rtl';
    const th = devicePixelSnapPx(this.thicknessPx, dpr);
    const trackTh = devicePixelSnapPx(this.trackThicknessPx, dpr);
    const gap = devicePixelSnapPx(GAP_DP, dpr);
    const stopSize = devicePixelSnapPx(STOP_DP, dpr);
    const waveLen = devicePixelSnapPx(
      resolveWaveLength(this.waveLength, 'linear'),
      dpr,
    );
    const edge = Math.max(th, trackTh) / 2;
    const cy = cssH / 2;
    const mapX = (x: number) => (rtl ? cssW - x : x);
    const phase = this.phaseAt(now);
    const amp =
      devicePixelSnapPx(resolveWaveHeight(this.waveHeight, 'linear'), dpr) *
      this.ampAt(this.displayProgress);
    const taper = this.incremental
      ? 0
      : devicePixelSnapPx(resolveWaveLength(this.waveLength, 'linear') * 0.75, dpr);
    const geoGap = gap + Math.max(th, trackTh);

    const drawSeg = (
      a: number,
      b: number,
      color: string,
      wavy: boolean,
      stroke = th,
    ) => {
      const x0 = mapX(Math.min(a, b));
      const x1 = mapX(Math.max(a, b));
      const left = Math.min(x0, x1);
      const right = Math.max(x0, x1);
      if (right - left < 0.5) return;
      if (wavy && amp > 0.05) {
        drawWavyBar(ctx, left, right, cy, stroke, amp, waveLen, phase, color, taper);
      } else {
        drawFlatBar(ctx, left, right, cy, stroke, color);
      }
    };

    if (this.indeterminate) {
      const cycle = this.reduceMotion
        ? 0.35
        : ((now - this.startMs) % LINEAR_INDET_MS) / LINEAR_INDET_MS;
      const span = cssW - edge * 2;
      const segs = linearIndeterminateSegments(cycle).map((s) => ({
        a: edge + s.start * span,
        b: edge + s.end * span,
      }));
      let cursor = edge;
      for (const s of segs) {
        const trackEnd = s.a - geoGap;
        if (trackEnd > cursor) drawSeg(cursor, trackEnd, track, false, trackTh);
        cursor = s.b + geoGap;
      }
      if (cssW - edge > cursor) drawSeg(cursor, cssW - edge, track, false, trackTh);
      for (const s of segs) drawSeg(s.a, s.b, active, this.isWavy, th);
      return;
    }

    const p = this.displayProgress;
    const complete = p >= 0.999;
    const stopOn = this.showStop && !complete;
    const stopInset =
      th >= 8 - 0.01 ? devicePixelSnapPx(STOP_INSET_THICK_DP, dpr) : 0;
    const stopCenter = stopOn
      ? cssW - stopInset - stopSize / 2
      : cssW - edge;
    const endLimit = stopOn ? stopCenter - geoGap : cssW - edge;
    const startLimit = edge;
    const span = Math.max(0, endLimit - startLimit);

    if (complete) {
      drawSeg(startLimit, cssW - edge, active, this.isWavy && amp > 0.05);
      return;
    }

    const activeEnd = p <= 0 ? startLimit : startLimit + Math.max(0, p * span);
    const trackStart = activeEnd + (p > 0 ? geoGap : 0);
    const trackEnd = stopOn ? stopCenter : cssW - edge;

    if (trackEnd > trackStart + 0.5) drawSeg(trackStart, trackEnd, track, false, trackTh);
    if (p <= 0) drawSeg(startLimit, startLimit + 0.01, active, false, th);
    else if (activeEnd > startLimit) drawSeg(startLimit, activeEnd, active, this.isWavy, th);
    if (stopOn) drawStop(ctx, mapX(stopCenter), cy, stopSize, stop);
  }

  private paintCircular(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    dpr: number,
    now: number,
  ): void {
    const size = this.circularSizePx;
    const th = devicePixelSnapPx(this.thicknessPx, dpr);
    const trackTh = devicePixelSnapPx(this.trackThicknessPx, dpr);
    const gap = devicePixelSnapPx(GAP_DP, dpr);
    const waveLenPx = devicePixelSnapPx(
      resolveWaveLength(this.waveLength, 'circular'),
      dpr,
    );
    const baseAmp = devicePixelSnapPx(
      resolveWaveHeight(this.waveHeight, 'circular'),
      dpr,
    );

    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    this.style.setProperty('--k3-progress-size', `${size}px`);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const { active, track } = this.colors();
    const cx = size / 2;
    const cy = size / 2;
    const amp = baseAmp * this.ampAt(this.displayProgress);
    const maxStroke = Math.max(th, trackTh);
    const radius = Math.max(1, (size - maxStroke) / 2 - (this.isWavy ? baseAmp : 0));
    const phase = this.phaseAt(now);
    const circ = 2 * Math.PI * radius;
    const gapDeg = ((gap + maxStroke) / circ) * 360;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const dir = rtl ? -1 : 1;
    const origin = -90;

    const drawActive = (start: number, sweepMag: number, wavyAmp: number) => {
      const sw = sweepMag * dir;
      if (this.isWavy && wavyAmp > 0.05) {
        drawWavyArc(ctx, cx, cy, radius, start, sw, th, wavyAmp, waveLenPx, phase, active);
      } else {
        drawFlatArc(ctx, cx, cy, radius, start, sw, th, active);
      }
    };

    const drawTrackArc = (start: number, sweepSigned: number) => {
      if (Math.abs(sweepSigned) < 0.5) return;
      drawFlatArc(ctx, cx, cy, radius, start, sweepSigned, trackTh, track);
    };

    if (this.indeterminate) {
      const cycle = this.reduceMotion
        ? 0.2
        : ((now - this.startMs) % CIRCULAR_CYCLE_MS) / CIRCULAR_CYCLE_MS;
      const { startAngle, sweep } = circularIndeterminate(cycle);
      drawTrackArc(startAngle + (sweep + gapDeg) * dir, (360 - sweep - gapDeg * 2) * dir);
      drawActive(startAngle, sweep, amp);
      return;
    }

    const p = this.displayProgress;
    if (p >= 0.999) {
      drawActive(origin, 360, amp);
      return;
    }

    const sweep = p * 360;
    if (sweep > 0.5) drawActive(origin, sweep, amp);
    const trackSweep = (360 - sweep - gapDeg * 2) * dir;
    if (Math.abs(trackSweep) > 0.5) {
      drawTrackArc(origin + (sweep + gapDeg) * dir, trackSweep);
    }
  }

  private bindRo(): void {
    this.unobserveRo?.();
    this.unobserveRo = null;
    void import('../../core/shared-resize-observer.js').then(({ observeResize }) => {
      this.unobserveRo = observeResize(this, () => this.kickPaint());
    });
  }

  /* ── Lifecycle ───────────────────────────────────────────── */

  override connectedCallback(): void {
    super.connectedCallback();
    this.reduceMotion = prefersReducedMotion();
    this.displayProgress = this.fraction();
    this.animTo = this.displayProgress;
    this.addEventListener('slotchange', this.syncSlots, true);
    this.active = true;
    this.unobserveActive = observeActiveVisibility(this, this.onActiveChange);
    this.bindRo();
    this.kickPaint(/* restartClock */ true);
  }

  override disconnectedCallback(): void {
    cancelAnimationFrame(this.raf);
    this.unobserveActive?.();
    this.unobserveActive = null;
    this.unobserveRo?.();
    this.unobserveRo = null;
    this.removeEventListener('slotchange', this.syncSlots, true);
    if (this.seekBound) {
      this.removeEventListener('pointerdown', this.onSeekPointerDown);
      this.removeEventListener('pointermove', this.onSeekPointerMove);
      this.removeEventListener('pointerup', this.onSeekPointerUp);
      this.removeEventListener('pointercancel', this.onSeekPointerUp);
      this.removeEventListener('keydown', this.onSeekKeyDown);
      this.seekBound = false;
    }
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.syncSeekBindings();
    this.kickPaint(/* restartClock */ true);
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('shape') && this.shape !== 'flat' && this.shape !== 'wavy') {
      this.shape = 'flat';
    }
    if (
      changed.has('waveDirection') &&
      this.waveDirection !== 'forward' &&
      this.waveDirection !== 'reverse'
    ) {
      this.waveDirection = 'forward';
    }
    if (changed.has('wavy') && this.wavy && this.shape !== 'wavy') {
      this.shape = 'wavy';
    } else if (changed.has('shape') && this.shape === 'wavy' && !this.wavy) {
      this.wavy = true;
    } else if (changed.has('shape') && this.shape === 'flat' && this.wavy) {
      this.wavy = false;
    }
  }

  override updated(changed: PropertyValues): void {
    if (
      changed.has('interactive') ||
      changed.has('indeterminate') ||
      changed.has('variant') ||
      changed.has('max')
    ) {
      this.syncSeekBindings();
    }
    if (this.dragging && changed.has('value')) return;

    const paintKeys = [
      'value',
      'max',
      'indeterminate',
      'variant',
      'shape',
      'wavy',
      'thickness',
      'trackThickness',
      'waveLength',
      'waveHeight',
      'waveSpeed',
      'waveDirection',
      'incremental',
      'size',
      'showStop',
    ] as const;
    if (!paintKeys.some((k) => changed.has(k))) return;

    if (changed.has('variant') && this.variant === 'linear' && this.canvas) {
      this.resetCanvasBox(this.canvas, true);
    }
    const restart =
      changed.has('indeterminate') ||
      changed.has('variant') ||
      changed.has('shape') ||
      changed.has('wavy') ||
      changed.has('waveSpeed') ||
      changed.has('waveDirection') ||
      changed.has('size');
    this.kickPaint(restart);
  }

  override render() {
    const caption = String(this.label ?? '').trim();
    const support = String(this.supportingText ?? '').trim();
    const ariaName = caption || i18n.t('progress.label');
    const pct = Math.round(this.fraction() * 100);
    const isCirc = this.variant === 'circular';
    const layout: ProgressLayout = isCirc ? 'default' : this.layout;
    const showDefaultLabel = !!caption && !this.hasLeadingSlot;
    const showDefaultPct = this.percentTrailing() && !this.hasTrailingSlot;
    const showDefaultSupport = !!support && !this.hasSupportingSlot;
    const showLead = showDefaultLabel || this.hasLeadingSlot;
    const showTrail = showDefaultPct || this.hasTrailingSlot;
    const showSupport = showDefaultSupport || this.hasSupportingSlot;
    const pctInside = this.percentInside();
    const size = this.circularSizePx;

    const leadPos =
      layout === 'top' ? 'above-start' : layout === 'bottom' ? 'below-start' : 'start';
    const trailPos =
      layout === 'top' ? 'above-end' : layout === 'bottom' ? 'below-end' : 'end';

    return html`
      <div
        class=${classMap({
          root: true,
          linear: !isCirc,
          circular: isCirc,
          [`layout-${layout}`]: !isCirc,
          'has-label': !isCirc && showLead,
          'has-trailing': !isCirc && showTrail,
          'has-below':
            !isCirc && layout === 'bottom' && (showLead || showTrail),
        })}
        part="root"
        role=${this.canSeek ? 'slider' : 'progressbar'}
        aria-label=${ariaName}
        aria-valuemin="0"
        aria-valuemax=${this.canSeek ? this.max : 100}
        aria-valuenow=${this.indeterminate
          ? nothing
          : this.canSeek
            ? this.value
            : pct}
        aria-disabled=${this.canSeek ? 'false' : nothing}
        style=${isCirc ? `--k3-progress-size:${size}px` : nothing}
      >
        <div
          class=${classMap({
            cell: true,
            leading: true,
            label: true,
            has: showLead,
            [leadPos]: !isCirc,
          })}
          part="leading"
        >
          <slot name="leading" @slotchange=${this.syncSlots}></slot>
          ${showDefaultLabel
            ? html`<span class="label-text">${caption}</span>`
            : nothing}
        </div>
        <div class="indicator" part="indicator">
          <canvas part="canvas" aria-hidden="true"></canvas>
          <div
            class=${classMap({ percent: true, inside: true, has: pctInside })}
            part="percent"
            aria-hidden="true"
          >
            ${pctInside ? html`${pct}%` : nothing}
          </div>
        </div>
        <div
          class=${classMap({
            cell: true,
            trailing: true,
            percent: true,
            has: showTrail,
            [trailPos]: !isCirc,
          })}
          part="trailing"
        >
          <slot name="trailing" @slotchange=${this.syncSlots}></slot>
          ${showDefaultPct
            ? html`<span class="value-text" aria-hidden="true">${pct}%</span>`
            : nothing}
        </div>
        <div
          class=${classMap({ supporting: true, has: showSupport })}
          part="supporting"
        >
          <slot name="supporting" @slotchange=${this.syncSlots}></slot>
          ${showDefaultSupport
            ? html`<span class="supporting-text">${support}</span>`
            : nothing}
        </div>
      </div>
    `;
  }
}

export default K3Progress;

declare global {
  interface HTMLElementTagNameMap {
    'k3-progress': K3Progress;
  }
}

if (!customElements.get('k3-progress')) {
  customElements.define('k3-progress', K3Progress);
}
