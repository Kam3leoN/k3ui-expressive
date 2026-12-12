/**
 * Playground / docs persistence — any key under `k3ui.doc.*`.
 *
 * ```ts
 * docStore.set('theme.seed', '#3F51B5');
 * docStore.get('theme.mode', 'light');
 * ```
 */
const PREFIX = 'k3ui.doc.';

function fullKey(key: string): string {
  return key.startsWith(PREFIX) ? key : PREFIX + key;
}

export const docStore = {
  /** Read JSON value or fallback */
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(fullKey(key));
      if (raw == null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  /** Persist JSON-serializable value */
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(fullKey(key), JSON.stringify(value));
    } catch {
      /* quota / private mode */
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(fullKey(key));
    } catch {
      /* ignore */
    }
  },

  /** All keys without prefix */
  keys(): string[] {
    const out: string[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
      }
    } catch {
      /* ignore */
    }
    return out;
  },
};

/** Well-known doc keys */
export const DocKeys = {
  themeSeed: 'theme.seed',
  themeSecondarySeed: 'theme.secondarySeed',
  themeMode: 'theme.mode',
  themeMotion: 'theme.motion',
  themeSpec: 'theme.spec',
  themeVariant: 'theme.variant',
  themeContrast: 'theme.contrast',
  /** Pure black dark theme (OLED). */
  themeAmoled: 'theme.amoled',
  themeSeedIdx: 'theme.seedIdx',
  /** Last “From an image” extraction — { seeds, thumbnail }. */
  themeFromImage: 'theme.fromImage',
  uiDir: 'ui.dir',
  uiLocale: 'ui.locale',
  uiContainer: 'ui.container',
  uiGrid: 'ui.grid',
  /** Animations enabled (default true). false → data-k3-reduce-motion */
  uiAnimations: 'ui.animations',
  /** Shell-wide snowfall overlay (independent from Snow demo page). */
  uiSnow: 'ui.snow',
  /** Shell-wide sparkle-mouse trail (independent from Sparkle mouse demo page). */
  uiSparkle: 'ui.sparkle',
  /** Full-surface background pattern: `tires` | `none` (extensible). */
  uiBackground: 'ui.background',
  /** Modal scrim opacity percent 0–100 (M3 default 32). */
  uiScrimOpacity: 'ui.scrimOpacity',
  /** Modal scrim style: `solid` | `blur-dark` | `blur-light`. */
  uiScrimStyle: 'ui.scrimStyle',
  /** Shell app bar fill: `solid` | `blur`. */
  uiAppbarFill: 'ui.appbarFill',
  /** Shell app bar glass tint percent when blur (maps to --k3-appbar-blur-fill). */
  uiAppbarBlurOpacity: 'ui.appbarBlurOpacity',
  /** Shell app bar elevation shadow (nav-rail level1). */
  uiAppbarShadow: 'ui.appbarShadow',
  /** Docs pack: k3ui (UI) or k3ux (UX animations) */
  docProduct: 'doc.product',
} as const;
