import { debug } from '../debug/logger.js';
import { yieldToMain } from '../core/yield.js';
import { applyMotionSchemeVars } from './css-vars.js';
import defaultSchemes from './default-schemes.json';
import { AMOLED_SURFACE_TONES, DEFAULT_SEED } from './theme-constants.js';

export { AMOLED_SURFACE_TONES, DEFAULT_SEED };

export {
  COLOR_ROLES,
  COLOR_ROLE_GROUPS,
  colorRoleToCssVar,
  type ColorRoleKey,
  type ColorRoleGroup,
} from './roles.js';
export {
  buildSemanticCssVars,
  SEMANTIC_COLOR_ROLES,
  SEMANTIC_SEEDS,
  type SemanticName,
} from './semantic.js';

/**
 * Color scheme preference:
 * - 'light' / 'dark' — fixed
 * - 'auto' — local time 07:00–17:59 light, else dark
 * - 'system' — 'prefers-color-scheme' (OS)
 */
export type ColorMode = 'light' | 'dark' | 'auto' | 'system';
export type MotionScheme = 'expressive' | 'standard';

/**
 * Coerce legacy 'fluid' (and unknown) → expressive.
 * Prefer this when reading prefs / attributes so old stores do not crash.
 */
export function resolveMotionScheme(
  motion: string | undefined | null,
): MotionScheme {
  return motion === 'standard' ? 'standard' : 'expressive';
}

/** Auto mode daylight window (local hours, inclusive start / exclusive end). */
/** 'auto' mode: light from 07:00 (inclusive) to 18:00 (exclusive), local time. */
export const AUTO_LIGHT_START_H = 7;
export const AUTO_LIGHT_END_H = 18;

/**
 * MCU scheme variants (Material Theme Builder).
 * Rainbow & Fruit Salad ship in MCU files but are omitted from the 0.2.7 barrel —
 * rebuilt locally from the same recipes.
 * 'cmf' = Color Match Formula (MCU Spec 2026, dual-seed).
 */
export type ColorVariant =
  | 'tonalspot'
  | 'vibrant'
  | 'fidelity'
  | 'expressive'
  | 'content'
  | 'monochrome'
  | 'neutral'
  | 'rainbow'
  | 'fruitsalad'
  | 'cmf';

/** Theme Builder contrast — maps to MCU 'contrastLevel' −1…1. */
export type ContrastLevel = 'default' | 'medium' | 'high';

/** {@link ContrastLevel} or 'auto' — OS 'prefers-contrast' decides. */
export type ContrastPreference = ContrastLevel | 'auto';

/**
 * Material color spec.
 * - '2025' = Material 3 Expressive (default): Expressive keeps seed hue on primary.
 * - '2026' = MCU refinements; only **CMF** uses 2026 for real — other variants
 *   fall back to 2025 inside MCU ('maybeFallbackSpecVersion').
 * - '2021' = legacy hues (Expressive rotated primary +240°).
 */
export type ColorSpecVersion = '2021' | '2025' | '2026';

export const DEFAULT_COLOR_SPEC: ColorSpecVersion = '2025';

/** Layout density on the theme target (mirrors K3Element / M3 list density). */
export type ThemeDensity = 'default' | 'compact' | '0' | '-1' | '-2' | '-3';

export interface ThemeOptions {
  seed?: string;
  /**
   * Second seed for 'variant: 'cmf'' (MCU SchemeCmf tertiary / dual-source).
   * Defaults to 'seed' when omitted.
   */
  secondarySeed?: string;
  mode?: ColorMode;
  /** Legacy `'fluid'` is coerced to `'expressive'`. */
  motion?: MotionScheme | 'fluid';
  variant?: ColorVariant;
  /** 'auto' follows 'prefers-contrast: more' (→ 'high') and updates live. */
  contrast?: ContrastPreference;
  /** Material color spec (default '2025'). */
  specVersion?: ColorSpecVersion;
  /**
   * Pure black dark theme for OLED screens: background and surfaces go to
   * #000, containers step up from a near-black ladder (see {@link AMOLED_SURFACE_TONES}).
   * Dark only: ignored while the resolved mode is light. Default 'false'.
   */
  amoled?: boolean;
  /** Stronger focus ring tokens (`strong-focus`). */
  strongFocus?: boolean;
  /** Root `density` attribute + compact touch-target tokens when compact. */
  density?: ThemeDensity;
  target?: HTMLElement | Document;
}

const CONTRAST_LEVEL: Record<ContrastLevel, number> = {
  default: 0,
  medium: 0.5,
  high: 1,
};

type McuModule = typeof import('./mcu-scheme.js');

let mcuModule: McuModule | null = null;
let mcuLoading: Promise<McuModule> | null = null;

async function loadMcu(): Promise<McuModule> {
  if (mcuModule) return mcuModule;
  if (!mcuLoading) {
    mcuLoading = import('./mcu-scheme.js').then((mod) => {
      mcuModule = mod;
      return mod;
    });
  }
  return mcuLoading;
}

function normalizeHex(hex: string): string {
  return hex.trim().toUpperCase();
}

/** True when args match the precomputed indigo · tonalspot · contrast default · 2025 scheme. */
export function matchesDefaultScheme(args: {
  seed?: string;
  secondarySeed?: string;
  variant?: ColorVariant;
  contrast?: ContrastLevel;
  specVersion?: ColorSpecVersion;
}): boolean {
  const seed = normalizeHex(args.seed ?? DEFAULT_SEED);
  if (seed !== normalizeHex(DEFAULT_SEED)) return false;
  const variant = args.variant ?? 'tonalspot';
  if (variant !== 'tonalspot') return false;
  const contrast = args.contrast ?? 'default';
  if (contrast !== 'default') return false;
  const spec = args.specVersion ?? DEFAULT_COLOR_SPEC;
  if (spec !== '2025') return false;
  const secondary = args.secondarySeed;
  if (secondary && normalizeHex(secondary) !== seed) return false;
  return true;
}

function cssVarsFromDefaultJson(dark: boolean, amoled: boolean): Record<string, string> {
  if (dark && amoled) return { ...defaultSchemes.amoled };
  if (dark) return { ...defaultSchemes.dark };
  return { ...defaultSchemes.light };
}

function resolveCssVars(args: {
  seed: string;
  dark: boolean;
  variant: ColorVariant;
  contrast: ContrastLevel;
  spec: ColorSpecVersion;
  secondarySeed?: string;
  amoled: boolean;
}): Record<string, string> | null {
  if (
    matchesDefaultScheme({
      seed: args.seed,
      secondarySeed: args.secondarySeed,
      variant: args.variant,
      contrast: args.contrast,
      specVersion: args.spec,
    })
  ) {
    return cssVarsFromDefaultJson(args.dark, args.amoled);
  }
  if (!mcuModule) return null;
  return mcuModule.schemeToCssVars(
    args.seed,
    args.dark,
    args.variant,
    args.contrast,
    args.spec,
    args.secondarySeed,
    args.amoled,
  );
}

/** 'auto': light from 07:00 inclusive to 18:00 exclusive (local). */
export function resolveAutoByClock(now: Date = new Date()): 'light' | 'dark' {
  const h = now.getHours();
  return h >= AUTO_LIGHT_START_H && h < AUTO_LIGHT_END_H ? 'light' : 'dark';
}

function resolveMode(mode: ColorMode): 'light' | 'dark' {
  if (mode === 'auto') return resolveAutoByClock();
  if (mode === 'system') {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }
  return mode === 'dark' ? 'dark' : 'light';
}

/** ms until next auto light↔dark boundary (07:00 or 18:00 local). */
function msUntilNextAutoSwitch(now: Date = new Date()): number {
  const next = new Date(now.getTime());
  next.setSeconds(0, 0);
  next.setMinutes(0);
  const h = now.getHours();
  if (h < AUTO_LIGHT_START_H) {
    next.setHours(AUTO_LIGHT_START_H);
  } else if (h < AUTO_LIGHT_END_H) {
    next.setHours(AUTO_LIGHT_END_H);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(AUTO_LIGHT_START_H);
  }
  const ms = next.getTime() - now.getTime();
  return ms > 0 ? ms : 60_000;
}

/**
 * CSS custom properties of a resolved scheme — pure (no DOM).
 * Default indigo / tonalspot / 2025 reads from 'default-schemes.json' (no MCU).
 * Custom seeds require MCU: call 'await themeApi.prepare()' first, or use
 * {@link themeCssVarsAsync}.
 */
export function themeCssVars(
  options: {
    seed?: string;
    secondarySeed?: string;
    dark?: boolean;
    variant?: ColorVariant;
    contrast?: ContrastLevel;
    specVersion?: ColorSpecVersion;
    /** Pure black surfaces (dark only). */
    amoled?: boolean;
  } = {},
): Record<string, string> {
  const seed = options.seed ?? DEFAULT_SEED;
  const dark = options.dark ?? false;
  const variant = options.variant ?? 'tonalspot';
  const contrast = options.contrast ?? 'default';
  const spec = options.specVersion ?? DEFAULT_COLOR_SPEC;
  const amoled = options.amoled ?? false;
  const vars = resolveCssVars({
    seed,
    dark,
    variant,
    contrast,
    spec,
    secondarySeed: options.secondarySeed,
    amoled,
  });
  if (vars) return vars;
  throw new Error(
    'themeCssVars: custom seed/variant requires MCU — call await themeApi.prepare() first (or use themeCssVarsAsync)',
  );
}

/** Async variant — loads MCU on demand for non-default schemes. */
export async function themeCssVarsAsync(
  options: {
    seed?: string;
    secondarySeed?: string;
    dark?: boolean;
    variant?: ColorVariant;
    contrast?: ContrastLevel;
    specVersion?: ColorSpecVersion;
    amoled?: boolean;
  } = {},
): Promise<Record<string, string>> {
  const seed = options.seed ?? DEFAULT_SEED;
  const dark = options.dark ?? false;
  const variant = options.variant ?? 'tonalspot';
  const contrast = options.contrast ?? 'default';
  const spec = options.specVersion ?? DEFAULT_COLOR_SPEC;
  const amoled = options.amoled ?? false;
  if (
    matchesDefaultScheme({
      seed,
      secondarySeed: options.secondarySeed,
      variant,
      contrast,
      specVersion: spec,
    })
  ) {
    return cssVarsFromDefaultJson(dark, amoled);
  }
  const mcu = await loadMcu();
  return mcu.themeCssVars(options);
}

/** Per-target live listeners (OS colour / contrast changes, 'auto' clock). */
interface TargetBinding {
  cleanup: () => void;
  /** Last written scheme — skips identical re-applies (e.g. k3-theme connect + first update). */
  signature: string;
}

const bindings = new WeakMap<HTMLElement, TargetBinding>();
/** Options of the document-level theme only — a local target never leaks into it. */
let lastOptions: ThemeOptions = {};

function resolveContrast(contrast: ContrastPreference): ContrastLevel {
  if (contrast !== 'auto') return contrast in CONTRAST_LEVEL ? contrast : 'default';
  if (typeof matchMedia === 'function' && matchMedia('(prefers-contrast: more)').matches) return 'high';
  return 'default';
}

function bindListeners(target: HTMLElement, merged: ThemeOptions, signature: string): void {
  bindings.get(target)?.cleanup();
  const mode = merged.mode ?? 'auto';
  const contrast = merged.contrast ?? 'default';
  const cleanups: Array<() => void> = [];
  const reapply = (): void => themeApi.apply({ ...merged, target });

  const watch = (query: string): void => {
    if (typeof matchMedia !== 'function') return;
    const mql = matchMedia(query);
    if (typeof mql.addEventListener !== 'function') return;
    mql.addEventListener('change', reapply);
    cleanups.push(() => mql.removeEventListener('change', reapply));
  };
  if (mode === 'system') watch('(prefers-color-scheme: dark)');
  if (contrast === 'auto') watch('(prefers-contrast: more)');
  if (mode === 'auto' && typeof setTimeout === 'function') {
    const timer = setTimeout(reapply, msUntilNextAutoSwitch());
    cleanups.push(() => clearTimeout(timer));
  }
  bindings.set(target, { signature, cleanup: () => cleanups.forEach((fn) => fn()) });
}

function resolveTarget(target: ThemeOptions['target']): HTMLElement | null {
  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) return target;
  return typeof document !== 'undefined' ? document.documentElement : null;
}

function writeTheme(
  target: HTMLElement,
  merged: ThemeOptions,
  vars: Record<string, string>,
  resolved: {
    seed: string;
    secondarySeed: string | undefined;
    mode: ColorMode;
    resolved: 'light' | 'dark';
    motion: MotionScheme;
    variant: ColorVariant;
    contrast: ContrastLevel;
    contrastPref: ContrastPreference;
    spec: ColorSpecVersion;
    amoled: boolean;
    strongFocus?: boolean;
    density?: ThemeDensity;
    signature: string;
  },
): void {
  for (const [k, v] of Object.entries(vars)) {
    target.style.setProperty(k, v);
  }
  applyMotionSchemeVars(target.style, resolved.motion);
  if (resolved.strongFocus) {
    target.dataset.k3StrongFocus = '';
    target.style.setProperty('--k3-focus-ring-width', '4px');
    target.style.setProperty('--k3-focus-ring-active-width', '8px');
  } else {
    delete target.dataset.k3StrongFocus;
    target.style.removeProperty('--k3-focus-ring-width');
    target.style.removeProperty('--k3-focus-ring-active-width');
  }
  if (resolved.density && resolved.density !== 'default') {
    target.setAttribute('density', resolved.density === 'compact' ? 'compact' : String(resolved.density));
  } else {
    target.removeAttribute('density');
  }
  target.dataset.k3ColorMode = resolved.resolved;
  target.dataset.k3ColorModePref = resolved.mode;
  target.dataset.k3Motion = resolved.motion;
  target.dataset.k3ColorVariant = resolved.variant;
  target.dataset.k3Contrast = resolved.contrast;
  target.dataset.k3ColorSpec = resolved.spec;
  if (resolved.amoled) target.dataset.k3Amoled = '';
  else delete target.dataset.k3Amoled;
  if (resolved.secondarySeed) target.dataset.k3SecondarySeed = resolved.secondarySeed;
  else delete target.dataset.k3SecondarySeed;
  target.style.colorScheme = resolved.resolved;

  bindListeners(target, { ...merged, target: undefined }, resolved.signature);

  target.dispatchEvent(
    new CustomEvent('k3-theme-change', {
      bubbles: true,
      detail: {
        seed: resolved.seed,
        secondarySeed: resolved.secondarySeed,
        mode: resolved.mode,
        resolved: resolved.resolved,
        motion: resolved.motion,
        variant: resolved.variant,
        contrast: resolved.contrast,
        spec: resolved.spec,
        amoled: resolved.amoled,
      },
    }),
  );
  debug.info(
    'theme',
    `seed=${resolved.seed} mode=${resolved.mode}→${resolved.resolved} motion=${resolved.motion} variant=${resolved.variant} contrast=${resolved.contrast} spec=${resolved.spec}${resolved.amoled ? ' amoled' : ''}`,
  );
}

export const themeApi = {
  /**
   * Write the colour scheme (CSS custom properties) and motion scheme on
   * 'target' — '<html>' by default. Document-level calls merge with the
   * previous ones; a local 'target' (e.g. '<k3-theme global="false">') inherits
   * them without becoming the default target of later calls.
   */
  apply(options: ThemeOptions = {}): void {
    const { target: requested, ...rest } = options;
    const target = resolveTarget(requested);
    if (!target) return;
    const isDocument = typeof document !== 'undefined' && target === document.documentElement;
    const merged: ThemeOptions = { ...lastOptions, ...rest };
    if (isDocument) lastOptions = merged;

    const seed = merged.seed ?? DEFAULT_SEED;
    const secondarySeed = merged.secondarySeed;
    const mode = merged.mode ?? 'auto';
    const motion = resolveMotionScheme(merged.motion);
    const variant = merged.variant ?? 'tonalspot';
    const contrastPref = merged.contrast ?? 'default';
    const contrast = resolveContrast(contrastPref);
    /* CMF always resolves under Spec 2026 inside MCU. */
    const spec =
      variant === 'cmf' ? '2026' : (merged.specVersion ?? DEFAULT_COLOR_SPEC);
    const resolved = resolveMode(mode);
    /* AMOLED only changes dark schemes — light stays byte-identical. */
    const amoled = Boolean(merged.amoled) && resolved === 'dark';
    const strongFocus = Boolean(merged.strongFocus);
    const density = merged.density ?? 'default';
    const signature = [
      seed,
      secondarySeed ?? '',
      mode,
      resolved,
      motion,
      variant,
      contrastPref,
      contrast,
      spec,
      amoled ? 'amoled' : '',
      strongFocus ? 'strong-focus' : '',
      density,
    ].join('|');

    try {
      if (bindings.get(target)?.signature === signature) return;
      const vars = resolveCssVars({
        seed,
        dark: resolved === 'dark',
        variant,
        contrast,
        spec,
        secondarySeed,
        amoled,
      });
      if (!vars) {
        /* Custom scheme — load MCU then re-enter with the same options. */
        void loadMcu()
          .then(() => themeApi.apply({ ...merged, target: requested }))
          .catch((err) => debug.error('theme', err));
        return;
      }
      writeTheme(target, merged, vars, {
        seed,
        secondarySeed,
        mode,
        resolved,
        motion,
        variant,
        contrast,
        contrastPref,
        spec,
        amoled,
        strongFocus,
        density,
        signature,
      });
    } catch (err) {
      debug.error('theme', err);
    }
  },

  /**
   * Compute the scheme 'apply(options)' would write, in short slices between
   * which 'pause()' runs (default: 'yieldToMain'). The following 'apply()' with
   * the same options reuses it — no long task on a cold start ('K3UI.init()').
   * Non-default schemes always load MCU first.
   */
  async prepare(
    options: ThemeOptions = {},
    pause: () => Promise<void> = yieldToMain,
  ): Promise<void> {
    const { target: _target, ...rest } = options;
    const merged: ThemeOptions = { ...lastOptions, ...rest };
    const contrast = resolveContrast(merged.contrast ?? 'default');
    const variant = merged.variant ?? 'tonalspot';
    const spec =
      variant === 'cmf' ? '2026' : (merged.specVersion ?? DEFAULT_COLOR_SPEC);
    const dark = resolveMode(merged.mode ?? 'auto') === 'dark';
    const seed = merged.seed ?? DEFAULT_SEED;
    const amoled = Boolean(merged.amoled) && dark;
    try {
      if (
        matchesDefaultScheme({
          seed,
          secondarySeed: merged.secondarySeed,
          variant,
          contrast,
          specVersion: spec,
        })
      ) {
        return;
      }
      const mcu = await loadMcu();
      await mcu.schemeToCssVarsAsync(
        [seed, dark, variant, contrast, spec, merged.secondarySeed, amoled],
        pause,
      );
    } catch (err) {
      debug.error('theme', err);
    }
  },

  /** Stop live updates (OS / clock) of a local 'target' — e.g. a removed '<k3-theme>'. */
  release(target: HTMLElement): void {
    bindings.get(target)?.cleanup();
    bindings.delete(target);
  },

  /** Options of the document-level theme (local targets excluded). */
  getLastOptions(): ThemeOptions {
    return { ...lastOptions };
  },
};
