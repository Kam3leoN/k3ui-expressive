/**
 * Interaction sound FX (click / hover / enter / leave) — no npm deps.
 * Inspired by K3ui v1 SoundFXManager; mute is independent of music player.
 */

export type SoundFxEvent = 'click' | 'hover' | 'enter' | 'leave';

export interface SoundFxOptions {
  /** Master enable for interaction SFX (not music). Default true unless muted in storage. */
  enabled: boolean;
  volume: number;
  /** Base URL ending with `/` for sound files (name + .mp3|.ogg). */
  soundsPath: string;
  formats: string[];
  clickEnabled: boolean;
  hoverEnabled: boolean;
  enterEnabled: boolean;
  leaveEnabled: boolean;
  /** Persist mute in localStorage. */
  persistMute: boolean;
}

const STORAGE_KEY = 'k3-sfx-muted';
const SAFE_SEGMENT = /^[a-zA-Z0-9_-]+$/;

const DEFAULTS: SoundFxOptions = {
  enabled: true,
  volume: 0.5,
  soundsPath: './assets/sounds/',
  formats: ['ogg', 'mp3', 'wav'],
  clickEnabled: true,
  hoverEnabled: true,
  enterEnabled: true,
  leaveEnabled: true,
  persistMute: true,
};

const ATTR: Record<SoundFxEvent, string> = {
  click: 'data-k3-sound-click',
  hover: 'data-k3-sound-hover',
  enter: 'data-k3-sound-enter',
  leave: 'data-k3-sound-leave',
};

const MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  aac: 'audio/aac',
};

function readMutedPreference(): boolean | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === null) return null;
    return v === '1' || v === 'true';
  } catch {
    return null;
  }
}

function writeMutedPreference(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    /* private mode */
  }
}

function isSafeSoundName(name: string): boolean {
  if (!name || name.includes('..') || name.includes('\\') || name.includes(':')) {
    return false;
  }
  const segments = name.split('/').filter(Boolean);
  if (!segments.length || segments.length !== name.split('/').filter((s) => s.length > 0).length) {
    return false;
  }
  return segments.every((s) => SAFE_SEGMENT.test(s));
}

function isSafeFormat(format: string): boolean {
  return SAFE_SEGMENT.test(format);
}

type ListenerBundle = Map<string, EventListener>;

/** Tags that play click on `k3-click`. */
const CLICK_TAGS = new Set(['k3-button', 'k3-icon-button', 'k3-fab-menu-item']);
/** Tags that play click on chip activate / remove. */
const CHIP_TAGS = new Set(['k3-chip']);
/** Nav shells that play click on destination change. */
const NAV_TAGS = new Set(['k3-nav-rail', 'k3-nav-bar']);
/** Menu hosts / items that play click on select (same tone as nav-rail). */
const MENU_TAGS = new Set(['k3-menu-item', 'k3-nav-menu']);
/**
 * Overlays that play enter/leave on open/close lifecycle.
 * Tooltips are excluded — hover open stacks with click/nav tones (double beep).
 */
const OVERLAY_TAGS = new Set(['k3-dialog', 'k3-snackbar', 'k3-toast']);

/**
 * Procedural UI tones matched to https://sujaysn.dev (Web Audio sine beeps).
 * `click` ← navigate · `enter` ← open · `leave` ← close.
 */
interface ToneNote {
  frequency: number;
  start: number;
  duration: number;
}

interface TonePreset {
  notes: ToneNote[];
  /** Multiplier on master gain (sujay uses 0.6 for navigate). */
  gain?: number;
}

/** Master gain before per-tone multiplier — same as sujaysn.dev. */
const TONE_MASTER_GAIN = 0.06;

const TONE_PRESETS: Record<string, TonePreset> = {
  /* sujay `navigate` */
  click: {
    gain: 0.6,
    notes: [
      { frequency: 783.99, start: 0, duration: 0.06 },
      { frequency: 1046.5, start: 0.045, duration: 0.09 },
    ],
  },
  navigate: {
    gain: 0.6,
    notes: [
      { frequency: 783.99, start: 0, duration: 0.06 },
      { frequency: 1046.5, start: 0.045, duration: 0.09 },
    ],
  },
  /* sujay `open` */
  enter: {
    notes: [{ frequency: 523.25, start: 0, duration: 0.12 }],
  },
  open: {
    notes: [{ frequency: 523.25, start: 0, duration: 0.12 }],
  },
  /* sujay `close` */
  leave: {
    notes: [{ frequency: 392, start: 0, duration: 0.12 }],
  },
  close: {
    notes: [{ frequency: 392, start: 0, duration: 0.12 }],
  },
  theme: {
    notes: [
      { frequency: 659.25, start: 0, duration: 0.09 },
      { frequency: 987.77, start: 0.06, duration: 0.14 },
    ],
  },
  success: {
    notes: [
      { frequency: 523.25, start: 0, duration: 0.1 },
      { frequency: 659.25, start: 0.08, duration: 0.1 },
      { frequency: 783.99, start: 0.16, duration: 0.18 },
    ],
  },
};

/**
 * Document-scoped interaction sound manager.
 */
export class SoundFxController {
  private options: SoundFxOptions;
  private active: HTMLAudioElement[] = [];
  private listeners = new WeakMap<HTMLElement, ListenerBundle>();
  private wired = new WeakSet<HTMLElement>();
  private root: ParentNode | null = null;
  private observer: MutationObserver | null = null;
  private unlocked = false;
  private uiBound = false;
  private uiCleanups: Array<() => void> = [];
  private audioCtx: AudioContext | null = null;

  constructor(options: Partial<SoundFxOptions> = {}) {
    const mutedPref = options.persistMute === false ? null : readMutedPreference();
    this.options = {
      ...DEFAULTS,
      ...options,
      enabled:
        options.enabled ??
        (mutedPref === null ? DEFAULTS.enabled : !mutedPref),
    };
  }

  getOptions(): Readonly<SoundFxOptions> {
    return { ...this.options };
  }

  /** Mute/unmute interaction SFX (does not affect `k3-audio-player`). */
  setMuted(muted: boolean): void {
    this.options.enabled = !muted;
    if (this.options.persistMute) writeMutedPreference(muted);
    if (muted) this.stopAll();
  }

  isMuted(): boolean {
    return !this.options.enabled;
  }

  setVolume(volume: number): void {
    this.options.volume = Math.min(1, Math.max(0, volume));
  }

  setSoundsPath(path: string): void {
    this.options.soundsPath = path.endsWith('/') ? path : `${path}/`;
  }

  updateOptions(partial: Partial<SoundFxOptions>): void {
    this.options = { ...this.options, ...partial };
    if (partial.enabled === false) this.stopAll();
  }

  /**
   * Start observing `root` (default document) for sound attributes.
   * Also binds composed k3-* events (buttons, chips, nav, overlays).
   * First user gesture unlocks autoplay for hover/enter.
   */
  attach(root: ParentNode = document): void {
    this.root = root;
    this.scan(root);
    this.bindUiComponents(root);
    if (typeof MutationObserver !== 'undefined') {
      this.observer?.disconnect();
      this.observer = new MutationObserver((records) => {
        for (const r of records) {
          r.addedNodes.forEach((n) => {
            if (n instanceof HTMLElement) {
              this.wireElement(n);
              n.querySelectorAll?.('[data-k3-sound-click],[data-k3-sound-hover],[data-k3-sound-enter],[data-k3-sound-leave]').forEach(
                (el) => {
                  if (el instanceof HTMLElement) this.wireElement(el);
                },
              );
            }
          });
        }
      });
      this.observer.observe(root instanceof Document ? root.documentElement : (root as Node), {
        childList: true,
        subtree: true,
      });
    }
    const unlock = () => {
      this.unlocked = true;
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
  }

  detach(): void {
    this.observer?.disconnect();
    this.observer = null;
    for (const stop of this.uiCleanups) stop();
    this.uiCleanups = [];
    this.uiBound = false;
    this.stopAll();
    this.root = null;
  }

  /**
   * Document-level tones for k3ui controls without `data-k3-sound-*`.
   * Skips hosts that already declare an explicit sound attribute.
   */
  bindUiComponents(root: ParentNode = document): void {
    if (this.uiBound || typeof document === 'undefined') return;
    this.uiBound = true;
    const doc = root instanceof Document ? root : document;

    const tagOf = (e: Event): string =>
      e.target instanceof Element ? e.target.localName : '';

    const targetEl = (e: Event): Element | null =>
      e.target instanceof Element ? e.target : null;

    const hasExplicit = (e: Event, attr: string): boolean =>
      !!targetEl(e)?.hasAttribute(attr);

    /** Opt-out: `data-k3-sound="off"` on the host (or an ancestor). */
    const soundOff = (e: Event): boolean =>
      !!targetEl(e)?.closest('[data-k3-sound="off"]');

    const listen = (type: string, handler: EventListener): void => {
      doc.addEventListener(type, handler, true);
      this.uiCleanups.push(() => doc.removeEventListener(type, handler, true));
    };

    listen('k3-click', (e) => {
      if (!CLICK_TAGS.has(tagOf(e))) return;
      if (soundOff(e) || hasExplicit(e, ATTR.click)) return;
      this.play('click', 'click');
    });

    const onChipTone = (e: Event) => {
      if (!CHIP_TAGS.has(tagOf(e))) return;
      if (soundOff(e) || hasExplicit(e, ATTR.click)) return;
      this.play('click', 'click');
    };
    listen('k3-change', onChipTone);
    listen('k3-remove', onChipTone);
    listen('k3-trailing-click', onChipTone);

    listen('k3-change-start', (e) => {
      if (!NAV_TAGS.has(tagOf(e))) return;
      if (soundOff(e)) return;
      const detail = (e as CustomEvent<{ expanded?: boolean }>).detail;
      /*
       * Nav-rail collapsible expand/collapse — same enter/leave tones as dialog
       * open/close. Destination changes (no `expanded` in detail) keep click.
       */
      if (detail && typeof detail.expanded === 'boolean') {
        const attr = detail.expanded ? ATTR.enter : ATTR.leave;
        if (hasExplicit(e, attr)) return;
        this.unlocked = true;
        if (detail.expanded) this.play('enter', 'enter');
        else this.play('leave', 'leave');
        return;
      }
      if (hasExplicit(e, ATTR.click)) return;
      this.play('click', 'click');
    });

    /* Leaf items only (`k3-select`) — parents that open a submenu stay silent (incl. hover). */
    listen('k3-select', (e) => {
      if (!MENU_TAGS.has(tagOf(e))) return;
      if (soundOff(e) || hasExplicit(e, ATTR.click)) return;
      this.play('click', 'click');
    });

    listen('k3-open-start', (e) => {
      if (!OVERLAY_TAGS.has(tagOf(e))) return;
      if (soundOff(e) || hasExplicit(e, ATTR.enter)) return;
      this.unlocked = true;
      this.play('enter', 'enter');
    });

    listen('k3-close-start', (e) => {
      if (!OVERLAY_TAGS.has(tagOf(e))) return;
      if (soundOff(e) || hasExplicit(e, ATTR.leave)) return;
      this.play('leave', 'leave');
    });
  }

  scan(root: ParentNode = this.root ?? document): void {
    root
      .querySelectorAll?.(
        '[data-k3-sound-click],[data-k3-sound-hover],[data-k3-sound-enter],[data-k3-sound-leave]',
      )
      .forEach((el) => {
        if (el instanceof HTMLElement) this.wireElement(el);
      });
  }

  wireElement(el: HTMLElement): void {
    if (this.wired.has(el)) return;
    const bundle: ListenerBundle = new Map();

    const bind = (event: SoundFxEvent, domEvent: string, attr: string) => {
      const name = el.getAttribute(attr);
      if (!name) return;
      const enabledKey =
        event === 'click'
          ? 'clickEnabled'
          : event === 'hover'
            ? 'hoverEnabled'
            : event === 'enter'
              ? 'enterEnabled'
              : 'leaveEnabled';
      const listener = () => {
        if (!this.options[enabledKey]) return;
        /* Hover/enter need a prior unlock (autoplay policy). */
        if ((event === 'hover' || event === 'enter') && !this.unlocked) return;
        this.play(name, event);
      };
      el.addEventListener(domEvent, listener);
      bundle.set(domEvent, listener);
    };

    bind('click', 'click', ATTR.click);
    bind('hover', 'mouseenter', ATTR.hover);
    bind('enter', 'focusin', ATTR.enter);
    bind('leave', 'mouseleave', ATTR.leave);
    /* Keyboard leave — separate map key so it does not replace mouseleave. */
    {
      const name = el.getAttribute(ATTR.leave);
      if (name && this.options.leaveEnabled) {
        const listener = () => this.play(name, 'leave');
        el.addEventListener('focusout', listener);
        bundle.set('focusout', listener);
      }
    }

    if (bundle.size) {
      this.listeners.set(el, bundle);
      this.wired.add(el);
    }
  }

  /** Play a named sound — procedural UI tones first, else file under `soundsPath`. */
  play(soundName: string, type: SoundFxEvent | 'custom' = 'custom'): void {
    if (!this.options.enabled) return;
    if (
      typeof matchMedia !== 'undefined' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches &&
      (type === 'hover' || type === 'enter' || type === 'leave')
    ) {
      return;
    }
    if (!isSafeSoundName(soundName)) return;

    if (TONE_PRESETS[soundName]) {
      this.playTone(soundName);
      return;
    }

    const audio = document.createElement('audio');
    audio.preload = 'auto';
    audio.volume = this.options.volume;
    for (const format of this.options.formats) {
      if (!isSafeFormat(format)) continue;
      const src = this.buildPath(soundName, format);
      if (!src) continue;
      const source = document.createElement('source');
      source.src = src;
      source.type = MIME[format] ?? 'audio/mpeg';
      audio.appendChild(source);
    }
    if (!audio.querySelector('source')) return;

    const cleanup = () => {
      const i = this.active.indexOf(audio);
      if (i >= 0) this.active.splice(i, 1);
      audio.remove();
    };
    audio.addEventListener('ended', cleanup);
    audio.addEventListener('error', cleanup);
    this.active.push(audio);
    try {
      const p = audio.play();
      if (p && typeof (p as Promise<void>).catch === 'function') {
        void (p as Promise<void>).catch(() => cleanup());
      }
    } catch {
      cleanup();
    }
    void type;
  }

  stopAll(): void {
    this.active.forEach((a) => {
      try {
        a.pause();
      } catch {
        /* jsdom */
      }
      a.remove();
    });
    this.active = [];
  }

  /** Sujay-style sine beeps via Web Audio (no file fetch). */
  private playTone(name: string): void {
    const preset = TONE_PRESETS[name];
    if (!preset) return;
    try {
      const AC =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
          : undefined;
      if (!AC) return;
      this.audioCtx ??= new AC();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') void ctx.resume();
      this.unlocked = true;

      const t0 = ctx.currentTime;
      const master = ctx.createGain();
      const toneGain = (preset.gain ?? 1) * TONE_MASTER_GAIN * (this.options.volume / 0.5);
      master.gain.value = toneGain;
      master.connect(ctx.destination);

      for (const note of preset.notes) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = note.frequency;
        const env = ctx.createGain();
        const start = t0 + note.start;
        env.gain.setValueAtTime(0, start);
        env.gain.linearRampToValueAtTime(1, start + 0.01);
        env.gain.exponentialRampToValueAtTime(0.001, start + note.duration);
        osc.connect(env).connect(master);
        osc.start(start);
        osc.stop(start + note.duration + 0.02);
      }
    } catch {
      /* jsdom / autoplay */
    }
  }

  private buildPath(soundName: string, format: string): string {
    const base = this.options.soundsPath.endsWith('/')
      ? this.options.soundsPath
      : `${this.options.soundsPath}/`;
    return `${base}${soundName}.${format}`;
  }
}

let singleton: SoundFxController | null = null;

/** Shared interaction SFX controller. */
export function getSoundFx(options?: Partial<SoundFxOptions>): SoundFxController {
  if (!singleton) singleton = new SoundFxController(options);
  else if (options) singleton.updateOptions(options);
  return singleton;
}

export function resetSoundFxForTests(): void {
  singleton?.detach();
  singleton = null;
}
