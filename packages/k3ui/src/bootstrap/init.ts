import { VERSION } from '../version.js';
import { debug, type DebugLevel } from '../debug/logger.js';
import { i18n, normalizeLocale, type LocaleCode } from '../i18n/index.js';
import { syntaxLazy, loadSyntax } from '../syntax/lazy-api.js';
import type { K3Syntax } from '../syntax/index.js';
import {
  themeApi,
  type ColorMode,
  type MotionScheme,
  type ColorVariant,
  type ContrastPreference,
  type ColorSpecVersion,
  type ThemeOptions,
} from '../theme/apply.js';
import { registry } from '../registry/register.js';
import { setMissingComponentsMode, type MissingComponentsMode } from '../registry/missing.js';
import { haptic } from '../core/haptic.js';
/* Type-only imports (erased at build time): `typeof import('…')` types break API Extractor (vite:dts rollupTypes). */
import type { gestures as GesturesNs } from '../core/gestures/index.js';
import type { keyboard as KeyboardNs } from '../core/keyboard.js';
import type { mouse as MouseNs } from '../core/mouse.js';
import type { dnd as DndNs } from '../core/dnd.js';
import { overlayStack } from '../core/overlay-stack.js';
import { yieldToMain } from '../core/yield.js';
import { watchIconLigatures } from '../icons/ligature.js';
import { installInvokerCommandsPolyfill } from '../core/invoker-commands.js';
import { showSnackbar, snackbarQueue } from '../components/feedback/snackbar-queue.js';
import { showToast, toastManager } from '../components/feedback/toast-api.js';
// Styles are imported from src/index.ts / playground — keep runtime free of CSS side-effects.

type GesturesApi = typeof GesturesNs;
type KeyboardApi = typeof KeyboardNs;
type MouseApi = typeof MouseNs;
type DndApi = typeof DndNs;

declare global {
  var __K3_DND__: DndApi | undefined;
}

/** Resolve dnd after a sortable host (or 'import('k3ui/dnd')') has loaded the module. */
function resolveDnd(): DndApi {
  if (globalThis.__K3_DND__) return globalThis.__K3_DND__;
  throw new Error(
    'K3UI.dnd is loaded with sortable hosts (card-set, chip-set, list) or `import "k3ui/dnd"`',
  );
}

/**
 * 'K3UI.init()' options. Every call **deep-merges** into the previous ones, so
 * 'init({ theme: { mode: 'dark' } })' later on keeps the seed, locale, etc.
 * Unknown keys and invalid values are reported with 'console.warn' and ignored.
 */
export interface InitOptions {
  /** Catalog code or BCP 47 tag ('fr-FR' → 'fr'). Detected from the browser when omitted. */
  locale?: LocaleCode | (string & {});
  /** Writes 'dir' on '<html>' — components mirror their layout (menus, sheets, tabs…). */
  direction?: 'ltr' | 'rtl';
  theme?: {
    /** Source colour, '#rgb' or '#rrggbb'. */
    seed?: string;
    /** Second seed for 'variant: 'cmf'' (MCU Spec 2026 dual-source). */
    secondarySeed?: string;
    mode?: ColorMode;
    motion?: MotionScheme;
    variant?: ColorVariant;
    /** 'auto' follows the OS 'prefers-contrast' setting. */
    contrast?: ContrastPreference;
    /** Material color spec — '2025' (default) · '2026' (CMF) · '2021' (legacy). */
    specVersion?: ColorSpecVersion;
    /** Pure black dark theme for OLED screens (dark mode only). */
    amoled?: boolean;
    /** Stronger focus ring tokens on the theme target. */
    strongFocus?: boolean;
    /** Root `density` attribute (default · compact · 0…-3). */
    density?: 'default' | 'compact' | '0' | '-1' | '-2' | '-3';
  };
  motion?: {
    /**
     * 'system' (default) follows 'prefers-reduced-motion'; 'always' turns
     * motion down for everyone ('<html data-k3-reduce-motion>'). The OS
     * preference can never be overridden upwards.
     */
    reduce?: 'system' | 'always';
  };
  interaction?: {
    /** Press ripples (default 'true'). */
    ripple?: boolean;
  };
  overlays?: {
    /** Lock page scroll while a modal dialog / sheet is open (default 'false'). */
    scrollLock?: boolean;
  };
  debug?: boolean | { level?: DebugLevel };
  /**
   * Elements to define. ''all'' — the whole catalog (default of 'k3ui');
   * ''auto'' — only the k3 elements present in the document, then any added
   * later (default of 'k3ui/lazy'); or an explicit list of tags. Children a
   * component renders always come along.
   */
  components?: 'all' | 'auto' | string[];
  /**
   * Custom packs only — what happens when the page uses a K3UI element the
   * pack was built without. ''auto'' (default): banner + outline on
   * development hosts, 'console.error' elsewhere. ''overlay'' shows the
   * banner everywhere, ''console'' never, ''silent'' only fires the
   * 'k3-missing-component' event.
   */
  missingComponents?: MissingComponentsMode;
  /** Disable haptic feedback globally (mobile vibrate) */
  haptic?: boolean;
}

export interface K3UIGlobal {
  version: string;
  init: typeof init;
  debug: typeof debug;
  i18n: typeof i18n;
  theme: typeof themeApi;
  registry: typeof registry;
  haptic: typeof haptic;
  /** Present after a sortable host or 'import 'k3ui/dnd'' has loaded. */
  readonly dnd: DndApi;
  readonly gestures: GesturesApi;
  readonly keyboard: KeyboardApi;
  readonly mouse: MouseApi;
  snackbar: {
    show: typeof showSnackbar;
    queue: typeof snackbarQueue;
  };
  toast: typeof showToast & { manager: typeof toastManager };
  /** Syntax highlighting (private Prism instance, Okaidia tokens). */
  syntax: K3Syntax;
}

declare global {
  interface Window {
    K3UI?: K3UIGlobal;
    K3UI_OPTIONS?: InitOptions;
    K3UI_MANUAL?: boolean;
  }
}

/* ── Validation ───────────────────────────────────────────────────────── */

type Schema = { readonly [key: string]: Schema | ((v: unknown) => boolean) };

const oneOf =
  (...values: readonly unknown[]) =>
  (v: unknown): boolean =>
    values.includes(v);
const isBool = (v: unknown): boolean => typeof v === 'boolean';

const SCHEMA: Schema = {
  locale: (v) => typeof v === 'string' && normalizeLocale(v) != null,
  direction: oneOf('ltr', 'rtl'),
  theme: {
    seed: (v) => typeof v === 'string' && /^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v),
    mode: oneOf('light', 'dark', 'auto', 'system'),
    /* Legacy 'fluid' accepted then coerced → expressive in theme.apply. */
    motion: oneOf('expressive', 'standard', 'fluid'),
    variant: oneOf('tonalspot', 'vibrant', 'fidelity', 'expressive', 'monochrome', 'neutral', 'rainbow', 'fruitsalad'),
    contrast: oneOf('default', 'medium', 'high', 'auto'),
    specVersion: oneOf('2021', '2025'),
    amoled: isBool,
  },
  motion: { reduce: oneOf('system', 'always') },
  interaction: { ripple: isBool },
  overlays: { scrollLock: isBool },
  debug: (v) => typeof v === 'boolean' || (typeof v === 'object' && v !== null),
  components: (v) => v === 'all' || v === 'auto' || (Array.isArray(v) && v.every((t) => typeof t === 'string')),
  missingComponents: oneOf('auto', 'overlay', 'console', 'silent'),
  haptic: isBool,
};

/** Keys that must never be copied from user / JSON input (prototype pollution). */
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v) as unknown;
  return proto === Object.prototype || proto === null;
}

const warned = new Set<string>();
function warnOnce(message: string): void {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[k3ui:init] ${message}`);
}

/** Copy of 'input' with only known keys and valid values (warns about the rest). */
function validate(input: unknown, schema: Schema, path = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!isPlainObject(input)) return out;
  for (const [key, value] of Object.entries(input)) {
    const where = path ? `${path}.${key}` : key;
    const rule = Object.hasOwn(schema, key) && !FORBIDDEN_KEYS.has(key) ? schema[key] : undefined;
    if (value === undefined) continue;
    if (!rule) {
      warnOnce(`unknown option "${where}" ignored`);
      continue;
    }
    if (typeof rule === 'function') {
      if (rule(value)) out[key] = value;
      else warnOnce(`invalid value for "${where}": ${JSON.stringify(value)} — ignored`);
      continue;
    }
    if (!isPlainObject(value)) {
      warnOnce(`"${where}" must be an object — ignored`);
      continue;
    }
    out[key] = validate(value, rule, where);
  }
  return out;
}

/** Deep merge of validated option objects (arrays and primitives replace). */
function mergeDeep<T extends Record<string, unknown>>(base: T, patch: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const prev = out[key];
    out[key] = isPlainObject(prev) && isPlainObject(value) ? mergeDeep(prev, value) : value;
  }
  return out as T;
}

/* ── Bootstrap ────────────────────────────────────────────────────────── */


let initialized = false;
/** What the first 'init()' registers when 'components' is omitted. */
let defaultComponents: 'all' | 'auto' = 'all';

/** Entry-level default for 'components' ('k3ui/lazy' sets ''auto''). Call before 'init()'. */
export function setDefaultComponents(mode: 'all' | 'auto'): void {
  defaultComponents = mode;
}
let lastOptions: InitOptions = {};
/** Serializes 'init()' calls — the auto-bootstrap and an app call often overlap. */
let queue: Promise<unknown> = Promise.resolve();

function applyDocumentSettings(patch: InitOptions): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (patch.direction) root.dir = patch.direction;
  if (patch.motion?.reduce === 'always') root.setAttribute('data-k3-reduce-motion', '');
  else if (patch.motion?.reduce === 'system') root.removeAttribute('data-k3-reduce-motion');
  if (patch.interaction?.ripple === false) root.dataset.k3Ripple = 'off';
  else if (patch.interaction?.ripple === true) delete root.dataset.k3Ripple;
}

async function runInit(input?: InitOptions): Promise<K3UIGlobal> {
  const preload =
    !initialized && typeof window !== 'undefined' && window.K3UI_OPTIONS ? window.K3UI_OPTIONS : {};
  /* What this call changes: preload (first call only) + the caller's options. */
  const patch = mergeDeep(validate(preload, SCHEMA), validate(input ?? {}, SCHEMA)) as InitOptions;
  const opts = mergeDeep(lastOptions as Record<string, unknown>, patch as Record<string, unknown>) as InitOptions;
  lastOptions = opts;

  debug.fromUrl();
  if (patch.debug !== undefined) {
    debug.enable(patch.debug);
  }

  if (patch.locale) {
    i18n.setLocale(patch.locale);
    const code = normalizeLocale(patch.locale);
    if (code) await import('../i18n/index.js').then((m) => m.ensureLocaleCatalog(code));
  } else if (!initialized) {
    const detected = i18n.detect();
    await import('../i18n/index.js').then((m) => m.ensureLocaleCatalog(detected));
  }

  applyDocumentSettings(initialized ? patch : opts);

  /*
   * Theme: first call applies everything (themeApi fills the defaults); later
   * calls only forward what they change — a re-init for the locale no longer
   * resets a theme set with 'K3UI.theme.apply()'.
   */
  if (!initialized || patch.theme) {
    const theme = { ...(initialized ? patch.theme : opts.theme) } as ThemeOptions;
    /* Cold MCU computation in slices, then a synchronous (cached) write. */
    await themeApi.prepare(theme, yieldToMain);
    themeApi.apply(theme);
  }

  if (patch.overlays?.scrollLock !== undefined) overlayStack.setScrollLock(patch.overlays.scrollLock);

  /* Let the browser breathe between the colour scheme and the component upgrades. */
  await yieldToMain();
  if (patch.missingComponents) setMissingComponentsMode(patch.missingComponents);

  const components = patch.components ?? (initialized ? [] : defaultComponents);
  if (components === 'auto') {
    /* Elements already in the page are defined before init() resolves. */
    if (typeof document !== 'undefined') await registry.observe(document).ready;
  } else {
    await registry.registerAll(components);
    /* Custom pack: keep an eye on the page for elements it was built without. */
    if (!initialized && registry.isPartial() && typeof document !== 'undefined') registry.observe(document);
  }

  if (patch.haptic !== undefined) {
    haptic.setEnabled(patch.haptic);
  }

  /* Material ligatures — block Chrome / Google Translate from rewriting glyphs (idempotent) */
  if (typeof document !== 'undefined') {
    watchIconLigatures(document);
    /* Invoker Commands polyfill when the browser lacks button.command */
    installInvokerCommandsPolyfill(document);
  }

  /* Warm interaction modules off the critical path (not in the lazy base graph). */
  void Promise.all([
    import('../core/gestures/index.js'),
    import('../core/keyboard.js'),
    import('../core/mouse.js'),
  ]).then(([g, k, m]) => {
    (globalThis as { __K3_GESTURES__?: GesturesApi }).__K3_GESTURES__ = g.gestures;
    (globalThis as { __K3_KEYBOARD__?: KeyboardApi }).__K3_KEYBOARD__ = k.keyboard;
    (globalThis as { __K3_MOUSE__?: MouseApi }).__K3_MOUSE__ = m.mouse;
    g.defineGestureElements();
  });

  initialized = true;
  debug.info('bootstrap', `init complete v${VERSION}`);

  const api: K3UIGlobal = {
    version: VERSION,
    init,
    debug,
    i18n,
    theme: themeApi,
    registry,
    haptic,
    get dnd() {
      return resolveDnd();
    },
    get gestures() {
      const g = (globalThis as { __K3_GESTURES__?: GesturesApi }).__K3_GESTURES__;
      if (!g) throw new Error('K3UI.gestures: import is warming — retry after init settles');
      return g;
    },
    get keyboard() {
      const k = (globalThis as { __K3_KEYBOARD__?: KeyboardApi }).__K3_KEYBOARD__;
      if (!k) throw new Error('K3UI.keyboard: import is warming — retry after init settles');
      return k;
    },
    get mouse() {
      const m = (globalThis as { __K3_MOUSE__?: MouseApi }).__K3_MOUSE__;
      if (!m) throw new Error('K3UI.mouse: import is warming — retry after init settles');
      return m;
    },
    syntax: syntaxLazy,
    snackbar: { show: showSnackbar, queue: snackbarQueue },
    toast: Object.assign(showToast, { manager: toastManager }),
  };

  /* Warm syntax only when a codeblock is already in the document. */
  if (typeof document !== 'undefined' && document.querySelector('k3-codeblock, k3-code-block')) {
    void loadSyntax();
  }

  if (typeof window !== 'undefined') {
    window.K3UI = api;
  }
  return api;
}

/**
 * Boot K3UI — locale, theme, registration of the components, global settings.
 * Safe to call again (hot update): options deep-merge, calls run one after
 * the other, and only what changed is re-applied.
 */
export function init(options?: InitOptions): Promise<K3UIGlobal> {
  const run = queue.then(
    () => runInit(options),
    () => runInit(options),
  );
  queue = run.catch(() => undefined);
  return run;
}

/** Options in effect after the last 'init()' (deep copy). */
export function getInitOptions(): InitOptions {
  return structuredClone(lastOptions);
}

export function shouldAutoInit(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.K3UI_MANUAL === true) return false;
  return true;
}

export async function autoBootstrap(): Promise<void> {
  if (!shouldAutoInit()) {
    debug.info('bootstrap', 'manual mode — call K3UI.init() yourself');
    return;
  }
  await init();
}
