import { nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from '../../core/index.js';
import { i18n } from '../../i18n/index.js';
import { themeApi, type ColorMode } from '../../theme/apply.js';
import { hostReset } from '../_shared.js';
import {
  FireworksEngine,
  resolveFireworkSkyFadeMs,
  type FireworkSkyColor,
  type FireworksConfig,
  type FireworksOptions,
  type Quality,
  type SequenceOptions,
  type SequenceSalvo,
  type ShellTypeName,
  type SkyLighting,
  type SoundMode,
} from './firework/firework-engine.js';
import {
  FireworkSpecs,
  resolveFireworkZIndex,
  type FireworkLayer,
} from './firework/firework.specs.js';
import { fireworkStyles } from './firework/firework.styles.js';

export type {
  FireworkSkyColor,
  FireworksConfig,
  FireworksOptions,
  FireworkLayer,
  Quality,
  SequenceOptions,
  SequenceSalvo,
  ShellTypeName,
  SkyLighting,
  SoundMode,
};
export { FireworksEngine, FireworkSpecs, resolveFireworkZIndex, resolveFireworkSkyFadeMs };
/** Lightweight URLs / file map — no MP3 payload. */
export {
  FIREWORK_SOUND_FILES,
  FIREWORK_SOUND_LOCAL_BASE_URL,
  FIREWORK_SOUND_REMOTE_BASE_URL,
  getFireworkSoundRemoteSources,
  type FireworkSoundSourceMap,
} from './firework/firework-audio-meta.js';
/* Exact v1 MP3 samples: import from `./firework/firework-audio.js` (lazy).
   Do not re-export here — a static re-export would ship ~300 kB in the CE chunk. */

export type FireworkPageTheme = 'light' | 'dark';

/**
 * Resolved page colour mode (k3ui theme or CSS color-scheme fallback).
 * Snapped at sky-session enter so exit can restore the initial theme.
 */
export function resolveFireworkPageTheme(
  root: HTMLElement = document.documentElement,
): FireworkPageTheme {
  const marked = root.dataset.k3ColorMode;
  if (marked === 'dark' || marked === 'light') return marked;
  if (root.style.colorScheme === 'dark') return 'dark';
  if (root.style.colorScheme === 'light') return 'light';
  if (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

/**
 * Fullscreen fireworks — vendored canvas engine.
 *
 * Imperative: `start()`, `pause()`, `launch()`, `launchBurst()`, `celebrate()`, …
 * Overlay is `pointer-events: none` (clicks pass through).
 *
 * When `dark-mode` is on (default), each tir:
 * 1. Switches to **classic k3ui dark** (same path as the theme toggle — frames included)
 * 2. Fades in the sky **layer** above the page surface but **under** UI content
 * 3. Particles stay on `layer` (front). On idle / stop: restore the **initial** theme
 *
 * Sound defaults to exact **MP3 samples** (quality). The ~300 kB sample chunk
 * loads only when sound is enabled. Remote fallback:
 * `firework-simulator-beryl.vercel.app/assets/audio/`. `sound-mode="synth"` is a
 * size trade-off with lower fidelity — not recommended for demos.
 *
 * @fires k3-firework-start — engine started / resumed
 * @fires k3-firework-stop — engine paused
 * @fires k3-firework-launch — after a manual launch / burst / sequence start
 * @fires k3-firework-sky — sky session enter / exit `{ phase, theme }`
 *
 * @see ./firework/NOTICE.md
 */
export class K3Firework extends K3Element {
  static override styles = [hostReset, fireworkStyles];

  @property({ type: Boolean, attribute: 'auto-start' }) autoStart: boolean =
    FireworkSpecs.behaviors.autoStart;
  @property({ type: Boolean, attribute: 'disable-for-reduced-motion' })
  disableForReducedMotion: boolean =
    FireworkSpecs.behaviors.disableForReducedMotion;

  @property({ type: Number }) quality: Quality = FireworkSpecs.behaviors.quality;
  @property({ reflect: true }) shell: ShellTypeName =
    FireworkSpecs.behaviors.shell;
  @property({ type: Number }) size: number = FireworkSpecs.behaviors.size;
  @property({ type: Boolean, attribute: 'auto-launch' }) autoLaunch: boolean =
    FireworkSpecs.behaviors.autoLaunch;
  @property({ type: Boolean }) finale: boolean = FireworkSpecs.behaviors.finale;
  @property({ type: Number, attribute: 'sky-lighting' }) skyLighting: SkyLighting =
    FireworkSpecs.behaviors.skyLighting;
  @property({ type: Boolean, attribute: 'long-exposure' }) longExposure: boolean =
    FireworkSpecs.behaviors.longExposure;
  @property({ type: Boolean }) trails: boolean = FireworkSpecs.behaviors.trails;
  @property({ type: Boolean }) imprints: boolean = FireworkSpecs.behaviors.imprints;
  @property({ type: Number, attribute: 'scale-factor' }) scaleFactor: number =
    FireworkSpecs.behaviors.scaleFactor;
  @property({ type: Boolean, attribute: 'sound' }) soundEnabled: boolean =
    FireworkSpecs.behaviors.soundEnabled;
  @property({ attribute: 'sound-mode' }) soundMode: SoundMode =
    FireworkSpecs.behaviors.soundMode;
  /**
   * Classic k3ui dark + sky layer on each tir. Default on (absent = true).
   * Set `dark-mode="false"` to skip the theme switch.
   */
  @property({
    attribute: 'dark-mode',
    reflect: true,
    converter: {
      fromAttribute: (v: string | null): boolean => {
        if (v === null) return true;
        return v !== 'false' && v !== '0';
      },
      toAttribute: (v: boolean): string | null => (v ? '' : 'false'),
    },
  })
  darkMode: boolean = FireworkSpecs.behaviors.darkMode;
  @property({ reflect: true }) layer: FireworkLayer =
    FireworkSpecs.behaviors.layer;
  @property({ type: Number, attribute: 'z-index' }) zIndex?: number;
  @property({ type: Boolean, attribute: 'high-dpi' }) highDPI: boolean =
    FireworkSpecs.behaviors.highDPI;

  private engine: FireworksEngine | null = null;
  private soundGestureBound = false;
  private sampleSources: import('./firework/firework-audio-meta.js').FireworkSoundSourceMap | undefined;
  private samplesLoad: Promise<void> | null = null;

  /** Resolved theme at session enter — restore target. */
  private themeSnapshot: FireworkPageTheme | null = null;
  /** Document theme mode preference (`system` / `auto` / …) at enter. */
  private modePrefSnapshot: ColorMode | null = null;
  private skySession = false;
  private idlePoll = 0;
  private sawActivityInSession = false;
  private skyExitArmed = false;
  private skyExiting = false;
  /** Scoped demo-frame / hero themes snapped at enter. */
  private frameSnapshots: Array<{
    el: HTMLElement;
    mode: FireworkPageTheme;
    kind: 'demo' | 'hero';
  }> = [];

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', FireworkSpecs.accessibility.role);
    this.setAttribute('aria-hidden', 'true');
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute(
        'aria-label',
        i18n.t('firework.ariaLabel', 'Firework'),
      );
    }
    void this.updateComplete.then(async () => {
      if (this.disableForReducedMotion && prefersReducedMotion()) return;
      await this.ensureEngineAsync();
      if (this.autoStart) this.start();
    });
  }

  override disconnectedCallback(): void {
    this.clearIdlePoll();
    if (this.skySession) {
      void this.endSkySession({ force: true });
    }
    this.engine?.destroy();
    this.engine = null;
    this.skySession = false;
    this.themeSnapshot = null;
    this.modePrefSnapshot = null;
    this.frameSnapshots = [];
    super.disconnectedCallback();
  }

  override updated(changed: Map<string, unknown>): void {
    if (!this.engine) return;
    if (
      changed.has('quality') ||
      changed.has('shell') ||
      changed.has('size') ||
      changed.has('autoLaunch') ||
      changed.has('finale') ||
      changed.has('skyLighting') ||
      changed.has('longExposure') ||
      changed.has('trails') ||
      changed.has('imprints') ||
      changed.has('scaleFactor') ||
      changed.has('soundEnabled')
    ) {
      this.engine.setConfig(this.toConfigPatch());
    }
    if (changed.has('autoLaunch') && this.autoLaunch && this.darkMode) {
      this.beginSkySession();
    }
    if (changed.has('darkMode') && !this.darkMode && this.skySession) {
      void this.endSkySession();
    }
    if (changed.has('layer') || changed.has('zIndex')) {
      const z = resolveFireworkZIndex(
        this.layer,
        this.zIndex,
        this.zIndex != null,
      );
      const root = document.querySelector('.firework-root') as HTMLElement | null;
      if (root) root.style.zIndex = String(z);
    }
  }

  private toConfigPatch(): Partial<FireworksConfig> {
    return {
      quality: this.quality,
      shell: this.shell,
      size: this.size,
      autoLaunch: this.autoLaunch,
      finale: this.finale,
      skyLighting: this.skyLighting,
      longExposure: this.longExposure,
      trails: this.trails,
      imprints: this.imprints,
      scaleFactor: this.scaleFactor,
      soundEnabled: this.soundEnabled,
    };
  }

  private toEngineOptions(): FireworksOptions {
    const z = resolveFireworkZIndex(
      this.layer,
      this.zIndex,
      this.zIndex != null,
    );
    const useExactSamples = this.soundMode !== 'synth';
    return {
      ...this.toConfigPatch(),
      zIndex: z,
      /* Front: sky under UI (0). Behind: engine uses zIndex-1 so particles stay above sky. */
      ...(this.layer === 'front'
        ? { skyZIndex: FireworkSpecs.behaviors.zIndexSky }
        : {}),
      autoStart: false,
      highDPI: this.highDPI,
      transparentBackground: true,
      soundMode: this.soundMode,
      soundBaseUrl: useExactSamples
        ? FireworkSpecs.sound.defaultBaseUrl
        : FireworkSpecs.sound.localBaseUrl,
      soundSources: useExactSamples ? this.sampleSources : undefined,
      container: document.body,
    };
  }

  getEngine(): FireworksEngine {
    return this.ensureEngine();
  }

  get isRunning(): boolean {
    return !!this.engine && !this.engine.paused;
  }

  get isActive(): boolean {
    return this.engine?.isActive ?? false;
  }

  /** true while classic-dark + sky layer session is active. */
  get isSkyActive(): boolean {
    return this.skySession;
  }

  /** Start / resume the animation loop. */
  start(): void {
    if (this.disableForReducedMotion && prefersReducedMotion()) return;
    void this.ensureEngineAsync().then((engine) => {
      engine.setConfig(this.toConfigPatch());
      engine.start();
      this.bindSoundGesture();
      if (this.autoLaunch && this.darkMode) this.beginSkySession();
      this.emit('k3-firework-start');
    });
  }

  /** Pause — restores initial theme if a sky session was open. */
  pause(): void {
    this.engine?.pause();
    this.engine?.stopSequence();
    void this.endSkySession({ force: true });
    this.emit('k3-firework-stop');
  }

  /** Alias of pause. */
  stop(): void {
    this.pause();
  }

  /** Stop sequences, clear canvas, restore theme. */
  reset(): void {
    if (!this.engine) return;
    this.engine.stopSequence();
    this.engine.pause();
    this.engine.clearIdleDisplay();
    void this.endSkySession({ force: true });
    this.emit('k3-firework-stop');
  }

  launch(opts?: {
    shell?: ShellTypeName;
    size?: number;
    x?: number;
    y?: number;
  }): void {
    this.unlockAudio();
    void this.prepareLaunch().then((engine) => {
      this.beginSkySession();
      engine.launch(opts);
      this.emit('k3-firework-launch', { type: 'launch', opts });
    });
  }

  launchBurst(
    count: number,
    opts?: { shell?: ShellTypeName; size?: number },
  ): void {
    this.unlockAudio();
    void this.prepareLaunch().then((engine) => {
      this.beginSkySession();
      engine.launchBurst(count, opts);
      this.emit('k3-firework-launch', { type: 'burst', count, opts });
    });
  }

  playSequence(salvos: SequenceSalvo[], options?: SequenceOptions): void {
    this.unlockAudio();
    void this.prepareLaunch().then((engine) => {
      this.beginSkySession();
      engine.playSequence(salvos, options);
      this.emit('k3-firework-launch', { type: 'sequence', salvos });
    });
  }

  stopSequence(): void {
    this.engine?.stopSequence();
  }

  /** Preset 2 › 3 › 2 › finale. */
  celebrate(options?: SequenceOptions): void {
    this.playSequence([...FireworkSpecs.sequences.celebrate], options);
  }

  enableSound(): void {
    this.soundEnabled = true;
    this.unlockAudio();
    void this.loadSampleSources().then(() => {
      if (this.sampleSources) this.engine?.setSoundSources(this.sampleSources);
      this.engine?.enableSound();
    });
  }

  disableSound(): void {
    this.soundEnabled = false;
    this.engine?.disableSound();
  }

  private loadSampleSources(): Promise<void> {
    if (this.soundMode === 'synth' || !this.soundEnabled) {
      return Promise.resolve();
    }
    if (this.sampleSources) return Promise.resolve();
    this.samplesLoad ??= import('./firework/firework-audio.js').then((mod) => {
      this.sampleSources = mod.getFireworkSoundSourcesWithFallback();
    });
    return this.samplesLoad;
  }

  private ensureEngine(): FireworksEngine {
    if (this.engine) return this.engine;
    this.engine = new FireworksEngine(this.toEngineOptions());
    return this.engine;
  }

  private async ensureEngineAsync(): Promise<FireworksEngine> {
    await this.loadSampleSources();
    const engine = this.ensureEngine();
    if (this.sampleSources) engine.setSoundSources(this.sampleSources);
    return engine;
  }

  /** Sync AudioContext unlock — same turn as the user gesture. */
  private unlockAudio(): void {
    if (!this.soundEnabled) return;
    try {
      const engine = this.ensureEngine();
      engine.enableSound();
      this.soundGestureBound = true;
    } catch {
      /* audio unavailable */
    }
  }

  private async prepareLaunch(): Promise<FireworksEngine> {
    const engine = await this.ensureEngineAsync();
    if (this.soundEnabled) {
      engine.enableSound();
      await engine.whenSoundReady();
    }
    return engine;
  }

  private bindSoundGesture(): void {
    if (this.soundGestureBound || !this.soundEnabled) return;
    this.soundGestureBound = true;
    const enable = (): void => {
      this.unlockAudio();
      void this.loadSampleSources().then(() => {
        if (this.sampleSources) this.engine?.setSoundSources(this.sampleSources);
        this.engine?.enableSound();
      });
      window.removeEventListener('pointerdown', enable);
      window.removeEventListener('keydown', enable);
    };
    window.addEventListener('pointerdown', enable, { once: true });
    window.addEventListener('keydown', enable, { once: true });
  }

  private snapshotThemedFrames(): void {
    if (this.frameSnapshots.length || typeof document === 'undefined') return;
    document
      .querySelectorAll<HTMLElement>('.demo-frame--themed, .demo-frame[data-demo-color-mode]')
      .forEach((el) => {
        const mode: FireworkPageTheme =
          el.dataset.demoColorMode === 'dark' ? 'dark' : 'light';
        this.frameSnapshots.push({ el, mode, kind: 'demo' });
      });
    document.querySelectorAll<HTMLElement>('[data-hero-color-mode]').forEach((el) => {
      const mode: FireworkPageTheme =
        el.dataset.heroColorMode === 'dark' ? 'dark' : 'light';
      this.frameSnapshots.push({ el, mode, kind: 'hero' });
    });
  }

  private applyThemedFrames(mode: FireworkPageTheme): void {
    if (!this.frameSnapshots.length) this.snapshotThemedFrames();
    const last = themeApi.getLastOptions();
    for (const snap of this.frameSnapshots) {
      themeApi.apply({ ...last, mode, target: snap.el });
      if (snap.kind === 'demo') snap.el.dataset.demoColorMode = mode;
      else snap.el.dataset.heroColorMode = mode;
    }
  }

  private restoreThemedFramesFrom(
    snaps: Array<{ el: HTMLElement; mode: FireworkPageTheme; kind: 'demo' | 'hero' }>,
  ): void {
    const last = themeApi.getLastOptions();
    for (const snap of snaps) {
      themeApi.apply({ ...last, mode: snap.mode, target: snap.el });
      if (snap.kind === 'demo') snap.el.dataset.demoColorMode = snap.mode;
      else snap.el.dataset.heroColorMode = snap.mode;
    }
  }

  /**
   * Write document theme via the same path as the playground toggle
   * (`<k3-theme>` + themeApi) — do not invent a parallel dark mode.
   */
  private commitDocumentTheme(mode: ColorMode): void {
    const last = themeApi.getLastOptions();
    const host = document.getElementById('theme') as
      | (HTMLElement & { colorMode?: ColorMode })
      | null;
    if (host && 'colorMode' in host) {
      host.colorMode = mode;
      host.setAttribute('color-mode', mode);
    }
    themeApi.apply({ ...last, mode });
  }

  /**
   * 1) Snapshot initial theme + frames
   * 2) Classic dark (everything together)
   * 3) Sky layer fade-in above surface / under content
   */
  private beginSkySession(): void {
    if (!this.darkMode) return;
    if (this.disableForReducedMotion && prefersReducedMotion()) return;
    const engine = this.engine;
    if (!engine) return;

    if (!this.skySession) {
      const root = document.documentElement;
      this.themeSnapshot = resolveFireworkPageTheme(root);
      this.modePrefSnapshot = themeApi.getLastOptions().mode ?? null;
      this.snapshotThemedFrames();
      this.skySession = true;
      this.sawActivityInSession = false;
      this.skyExitArmed = false;
      this.skyExiting = false;

      /* Same darkmode as the app toggle — document + frames in one beat. */
      this.commitDocumentTheme('dark');
      this.applyThemedFrames('dark');

      /* Sky above surface / under UI; particles stay on the front root. */
      engine.enterSkyBackdrop({ fadeMs: resolveFireworkSkyFadeMs() });

      this.emit('k3-firework-sky', {
        phase: 'enter',
        theme: this.themeSnapshot,
      });
    }
    this.armIdleWatch();
  }

  private armIdleWatch(): void {
    this.clearIdlePoll();
    this.idlePoll = window.setInterval(() => {
      const engine = this.engine;
      if (!engine || !this.skySession) {
        this.clearIdlePoll();
        return;
      }
      if (engine.isActive) {
        this.sawActivityInSession = true;
        this.skyExitArmed = false;
        return;
      }
      if (!this.sawActivityInSession) return;
      if (this.skyExitArmed || this.skyExiting) return;
      this.skyExitArmed = true;
      void this.endSkySession();
    }, 120);
  }

  private clearIdlePoll(): void {
    if (this.idlePoll) {
      clearInterval(this.idlePoll);
      this.idlePoll = 0;
    }
  }

  /**
   * Sky fade-out, then restore the **initial** theme preference — nothing else.
   */
  private async endSkySession(opts: { force?: boolean } = {}): Promise<void> {
    this.clearIdlePoll();
    if (!this.skySession && !opts.force) return;
    if (this.skyExiting) return;
    this.skyExiting = true;

    const engine = this.engine;
    const initial = this.themeSnapshot ?? resolveFireworkPageTheme();
    const modePref = this.modePrefSnapshot;
    const frameSnaps = [...this.frameSnapshots];
    this.skySession = false;
    this.sawActivityInSession = false;
    this.skyExitArmed = false;
    this.themeSnapshot = null;
    this.modePrefSnapshot = null;
    this.frameSnapshots = [];

    await engine?.exitSkyBackdrop({ fadeMs: resolveFireworkSkyFadeMs() });

    const restoreMode: ColorMode =
      initial === 'light'
        ? modePref === 'system' || modePref === 'auto'
          ? modePref
          : 'light'
        : modePref === 'system' || modePref === 'auto' || modePref === 'dark'
          ? modePref
          : 'dark';

    this.commitDocumentTheme(restoreMode);
    this.restoreThemedFramesFrom(frameSnaps);

    this.skyExiting = false;
    this.emit('k3-firework-sky', {
      phase: 'exit',
      theme: initial,
    });
  }

  override render() {
    return nothing;
  }
}

export default K3Firework;

if (!customElements.get('k3-firework')) {
  customElements.define('k3-firework', K3Firework);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-firework': K3Firework;
  }
}
