/**
 * ARIA attributes authors set on a custom-element host that belong on the inner
 * native control (APG “forwarding”). The host keeps the attribute; shadow controls mirror it.
 */

export const FORWARDED_ARIA = [
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-expanded',
  'aria-haspopup',
  'aria-controls',
  'aria-current',
  'aria-live',
  'aria-busy',
  'aria-keyshortcuts',
  'aria-roledescription',
  'aria-disabled',
] as const;

export type ForwardedAria = (typeof FORWARDED_ARIA)[number];

export interface ForwardedAriaBindings {
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  ariaExpanded?: string;
  ariaHaspopup?: string;
  ariaControls?: string;
  ariaCurrent?: string;
  ariaLive?: string;
  ariaBusy?: string;
  ariaKeyshortcuts?: string;
  ariaRoledescription?: string;
  ariaDisabled?: string;
}

const BINDING_MAP: Record<ForwardedAria, keyof ForwardedAriaBindings> = {
  'aria-label': 'ariaLabel',
  'aria-labelledby': 'ariaLabelledby',
  'aria-describedby': 'ariaDescribedby',
  'aria-expanded': 'ariaExpanded',
  'aria-haspopup': 'ariaHaspopup',
  'aria-controls': 'ariaControls',
  'aria-current': 'ariaCurrent',
  'aria-live': 'ariaLive',
  'aria-busy': 'ariaBusy',
  'aria-keyshortcuts': 'ariaKeyshortcuts',
  'aria-roledescription': 'ariaRoledescription',
  'aria-disabled': 'ariaDisabled',
};

/** Host value of a forwarded ARIA attribute (undefined when absent or empty). */
export function readForwardedAria(host: Element, name: ForwardedAria): string | undefined {
  return host.getAttribute(name) || undefined;
}

/** Bindings for shadow controls — omit names the component owns (e.g. aria-expanded). */
export function forwardedAriaBindings(
  host: Element,
  omit?: readonly ForwardedAria[],
): ForwardedAriaBindings {
  const skip = new Set(omit ?? []);
  const out: ForwardedAriaBindings = {};
  for (const name of FORWARDED_ARIA) {
    if (skip.has(name)) continue;
    const v = host.getAttribute(name);
    if (!v) continue;
    out[BINDING_MAP[name]] = v;
  }
  return out;
}

type InternalsAria = ElementInternals & {
  setRole?: (role: string) => void;
  ariaLabelledByElements?: readonly Element[] | null;
  ariaDescribedByElements?: readonly Element[] | null;
};

function resolveIdRefs(host: HTMLElement, ids: string): Element[] {
  const root = host.ownerDocument ?? document;
  return ids
    .split(/\s+/)
    .map((id) => root.getElementById(id))
    .filter((el): el is HTMLElement => el != null);
}

/** Mirror forwarded ARIA + optional role onto ElementInternals (when supported). */
export function syncInternalsAriaFromHost(
  host: HTMLElement,
  internals: ElementInternals,
  opts?: { role?: string; omit?: readonly ForwardedAria[] },
): void {
  const aria = internals as InternalsAria;
  if (opts?.role && typeof aria.setRole === 'function') {
    try {
      aria.setRole(opts.role);
    } catch {
      /* invalid role for internals */
    }
  }
  const skip = new Set(opts?.omit ?? []);
  const set = (attr: ForwardedAria, apply: (v: string) => void): void => {
    if (skip.has(attr)) return;
    const v = host.getAttribute(attr);
    if (v == null || v === '') return;
    try {
      apply(v);
    } catch {
      /* reflection unsupported */
    }
  };
  set('aria-label', (v) => {
    internals.ariaLabel = v;
  });
  set('aria-labelledby', (v) => {
    const els = resolveIdRefs(host, v);
    if (els.length && 'ariaLabelledByElements' in aria) {
      aria.ariaLabelledByElements = els;
    }
  });
  set('aria-describedby', (v) => {
    const els = resolveIdRefs(host, v);
    if (els.length && 'ariaDescribedByElements' in aria) {
      aria.ariaDescribedByElements = els;
    }
  });
  set('aria-current', (v) => {
    internals.ariaCurrent = v as ARIAMixin['ariaCurrent'];
  });
  set('aria-busy', (v) => {
    internals.ariaBusy = v === 'true' ? 'true' : 'false';
  });
}