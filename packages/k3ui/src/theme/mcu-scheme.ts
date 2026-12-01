/**
 * MCU-backed scheme computation — loaded on demand when the theme leaves the
 * precomputed indigo / tonalspot / 2025 defaults (see 'default-schemes.json').
 */
import {
  argbFromHex,
  hexFromArgb,
  Hct,
  SchemeTonalSpot,
  SchemeExpressive,
  SchemeContent,
  SchemeVibrant,
  SchemeFidelity,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeCmf,
  MaterialDynamicColors,
  DynamicScheme,
  TonalPalette,
  sanitizeDegreesDouble,
  type DynamicColor,
} from '@material/material-color-utilities';
import { COLOR_ROLES, type ColorRoleKey } from './roles.js';
import { buildSemanticCssVars } from './semantic.js';
import { sysColorCssVars } from './css-vars.js';
import { AMOLED_SURFACE_TONES, DEFAULT_SEED } from './theme-constants.js';

export { AMOLED_SURFACE_TONES, DEFAULT_SEED };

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

export type ContrastLevel = 'default' | 'medium' | 'high';
export type ColorSpecVersion = '2021' | '2025' | '2026';

export const DEFAULT_COLOR_SPEC: ColorSpecVersion = '2025';

/** MCU Variant enum values (not always re-exported from the package barrel). */
const Variant = {
  RAINBOW: 7,
  FRUIT_SALAD: 8,
} as const;

/**
 * MCU GitHub exposes '*Dim' via 'colorSpec' methods but not as static fields
 * (unlike 'primary', 'secondary', …). Bridge them so COLOR_ROLES can resolve.
 */
const MCU_DIM_ROLES = ['primaryDim', 'secondaryDim', 'tertiaryDim', 'errorDim'] as const;
{
  const mdc = MaterialDynamicColors as unknown as Record<string, DynamicColor | undefined> & {
    colorSpec?: Record<string, (() => DynamicColor | undefined) | undefined>;
  };
  for (const key of MCU_DIM_ROLES) {
    if (mdc[key]) continue;
    const fn = mdc.colorSpec?.[key];
    if (typeof fn === 'function') {
      try {
        mdc[key] = fn.call(mdc.colorSpec);
      } catch {
        /* Spec without Dim — skip */
      }
    }
  }
}

const CONTRAST_LEVEL: Record<ContrastLevel, number> = {
  default: 0,
  medium: 0.5,
  high: 1,
};

/** Key palette colors (Theme Builder) — applied in addition to {@link COLOR_ROLES}. */
const COLOR_KEY_ROLES = [
  'primaryPaletteKeyColor',
  'secondaryPaletteKeyColor',
  'tertiaryPaletteKeyColor',
  'neutralPaletteKeyColor',
  'neutralVariantPaletteKeyColor',
] as const satisfies readonly ColorRoleKey[];

function contrastValue(level: ContrastLevel): number {
  return CONTRAST_LEVEL[level] ?? 0;
}

/** MCU SchemeRainbow recipe (not exported from 0.2.7 barrel). */
function schemeRainbow(source: Hct, dark: boolean, contrast: number): DynamicScheme {
  return new DynamicScheme({
    sourceColorHct: source,
    variant: Variant.RAINBOW,
    contrastLevel: contrast,
    isDark: dark,
    primaryPalette: TonalPalette.fromHueAndChroma(source.hue, 48),
    secondaryPalette: TonalPalette.fromHueAndChroma(source.hue, 16),
    tertiaryPalette: TonalPalette.fromHueAndChroma(
      sanitizeDegreesDouble(source.hue + 60),
      24,
    ),
    neutralPalette: TonalPalette.fromHueAndChroma(source.hue, 0),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(source.hue, 0),
  });
}

/** MCU SchemeFruitSalad recipe (not exported from 0.2.7 barrel). */
function schemeFruitSalad(source: Hct, dark: boolean, contrast: number): DynamicScheme {
  return new DynamicScheme({
    sourceColorHct: source,
    variant: Variant.FRUIT_SALAD,
    contrastLevel: contrast,
    isDark: dark,
    primaryPalette: TonalPalette.fromHueAndChroma(
      sanitizeDegreesDouble(source.hue - 50),
      48,
    ),
    secondaryPalette: TonalPalette.fromHueAndChroma(
      sanitizeDegreesDouble(source.hue - 50),
      36,
    ),
    tertiaryPalette: TonalPalette.fromHueAndChroma(source.hue, 36),
    neutralPalette: TonalPalette.fromHueAndChroma(source.hue, 10),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(source.hue, 16),
  });
}

function buildScheme(
  seed: string,
  dark: boolean,
  variant: ColorVariant,
  contrast: ContrastLevel,
  spec: ColorSpecVersion = DEFAULT_COLOR_SPEC,
  secondarySeed?: string,
): DynamicScheme {
  const source = Hct.fromInt(argbFromHex(seed));
  const c = contrastValue(contrast);
  switch (variant) {
    case 'cmf': {
      /* SchemeCmf requires Spec 2026 — MCU throws otherwise. */
      const secondary = Hct.fromInt(argbFromHex(secondarySeed || seed));
      return new SchemeCmf([source, secondary], dark, c, '2026', 'phone');
    }
    case 'expressive':
      return new SchemeExpressive(source, dark, c, spec, 'phone');
    case 'content':
      /* Noph default — seed sits on primaryContainer (≠ Expressive hue recipe). */
      return new SchemeContent(source, dark, c, spec, 'phone');
    case 'vibrant':
      return new SchemeVibrant(source, dark, c, spec, 'phone');
    case 'fidelity':
      return new SchemeFidelity(source, dark, c, spec, 'phone');
    case 'monochrome':
      return new SchemeMonochrome(source, dark, c, spec, 'phone');
    case 'neutral':
      return new SchemeNeutral(source, dark, c, spec, 'phone');
    case 'rainbow':
      return schemeRainbow(source, dark, c);
    case 'fruitsalad':
      return schemeFruitSalad(source, dark, c);
    case 'tonalspot':
    default:
      return new SchemeTonalSpot(source, dark, c, spec, 'phone');
  }
}

export type SchemeArgs = [
  seed: string,
  dark: boolean,
  variant: ColorVariant,
  contrast: ContrastLevel,
  spec: ColorSpecVersion,
  secondarySeed?: string,
  amoled?: boolean,
];

/** Recently computed schemes — re-applying a theme (or a prepared one) is free. */
const schemeCache = new Map<string, Record<string, string>>();
const SCHEME_CACHE_MAX = 8;

function cacheScheme(key: string, vars: Record<string, string>): Record<string, string> {
  schemeCache.delete(key);
  schemeCache.set(key, vars);
  if (schemeCache.size > SCHEME_CACHE_MAX) schemeCache.delete(schemeCache.keys().next().value!);
  return vars;
}

/**
 * Computes the scheme role by role. 'pause' (async callers) runs between
 * batches so a first, cold computation never becomes one long task.
 */
function* schemeVarsSteps(
  ...[seed, dark, variant, contrast, spec, secondarySeed, amoled]: SchemeArgs
): Generator<void, Record<string, string>> {
  const scheme = buildScheme(seed, dark, variant, contrast, spec, secondarySeed);
  yield;
  const vars: Record<string, string> = {};
  const colors = MaterialDynamicColors as unknown as Record<string, DynamicColor | undefined>;
  let n = 0;
  for (const key of [...COLOR_ROLES, ...COLOR_KEY_ROLES]) {
    const dc = colors[key];
    if (!dc) continue;
    const hex = hexFromArgb(dc.getArgb(scheme));
    Object.assign(vars, sysColorCssVars(key, hex));
    if (++n % 4 === 0) yield;
  }
  if (dark && amoled) {
    for (const [key, tone] of Object.entries(AMOLED_SURFACE_TONES)) {
      Object.assign(vars, sysColorCssVars(key, hexFromArgb(scheme.neutralPalette.tone(tone))));
    }
  }
  yield;
  /* Extended semantics — same tone recipe as Error, fixed hue anchors */
  Object.assign(vars, buildSemanticCssVars(dark));
  return vars;
}

export function schemeToCssVars(
  seed: string,
  dark: boolean,
  variant: ColorVariant,
  contrast: ContrastLevel,
  spec: ColorSpecVersion = DEFAULT_COLOR_SPEC,
  secondarySeed?: string,
  amoled = false,
): Record<string, string> {
  const args: SchemeArgs = [seed, dark, variant, contrast, spec, secondarySeed, amoled];
  const key = args.map((v) => v ?? '').join('|');
  const hit = schemeCache.get(key);
  if (hit) return hit;
  const steps = schemeVarsSteps(...args);
  let r = steps.next();
  while (!r.done) r = steps.next();
  return cacheScheme(key, r.value);
}

export async function schemeToCssVarsAsync(
  args: SchemeArgs,
  pause: () => Promise<void>,
): Promise<void> {
  const key = args.map((v) => v ?? '').join('|');
  if (schemeCache.has(key)) return;
  const steps = schemeVarsSteps(...args);
  let r: IteratorResult<void, Record<string, string>>;
  do {
    await pause();
    r = steps.next();
  } while (!r.done);
  cacheScheme(key, r.value);
}

/**
 * CSS custom properties of a resolved scheme — pure (no DOM), e.g. to
 * prerender the default theme at build time or on the server.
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
  return {
    ...schemeToCssVars(
      options.seed ?? DEFAULT_SEED,
      options.dark ?? false,
      options.variant ?? 'tonalspot',
      options.contrast ?? 'default',
      options.specVersion ?? DEFAULT_COLOR_SPEC,
      options.secondarySeed,
      options.amoled ?? false,
    ),
  };
}
