/**
 * Material 3 Expressive enter helpers (Lit 'css') — matched to component recipes:
 *
 * | Surface | Motion | Spring / easing |
 * |---|---|---|
 * | Menu / flyout / date·time picker | scaleY expand | spatial-fast (all schemes; no fluid droplet) |
 * | FAB menu items (separate) | scaleX + stagger | same FastSpatial tokens — not this helper |
 * | Snackbar | scaleY from bottom | standard (no bounce) — Material 3 Expressive |
 * | Dialog basic | scaleY from center | spatial-fast; fluid = swell/squash keyframes |
 * | Dialog fullscreen | translateY | spatial default (mild overshoot) |
 * | Sheet bottom | translateY slide | open: spatial-default · close: effects-fast (scheme-aware) |
 * | Sheet side | translateX from docked edge | open: spatial-default · close: effects-fast (m3epg) |
 *
 * Under 'data-k3-motion=fluid', soft springs remap via CSS vars + gooey keyframes.
 *
 * @see https://m3.material.io/styles/motion/transitions
 * @see https://m3.material.io/styles/motion/overview/how-it-works
 */

import { css, unsafeCSS, type CSSResult } from 'lit';

/** Spatial fast — duration + easing (scheme-aware aliases). */
export const motionSpatialFast = css`
  var(--k3-sys-motion-duration-spatial-fast)
    var(--k3-sys-motion-easing-spatial-fast, var(--k3-sys-motion-easing-spatial))
`;

/** Spatial default — partial-screen (sheets use decelerate instead). */
export const motionSpatialDefault = css`
  var(--k3-sys-motion-duration-spatial-default)
    var(--k3-sys-motion-easing-spatial, var(--k3-sys-motion-easing-expressive-spatial))
`;

/** Effects fast — opacity / color (no overshoot). */
export const motionEffectsFast = css`
  var(--k3-sys-motion-duration-effects-fast)
    var(--k3-sys-motion-easing-effects-fast, var(--k3-sys-motion-easing-effects))
`;

/** Standard (no bounce) — snackbar transform. */
export const motionStandardMedium = css`
  var(--k3-sys-motion-duration-medium1, 250ms)
    var(--k3-sys-motion-easing-standard, cubic-bezier(0.2, 0, 0, 1))
`;

/**
 * @deprecated Legacy FastSpatial alias — menus/dialogs only.
 * Sheets use {@link motionSheetSlideEnter} / {@link motionSheetSlideExit}.
 */
export const motionSheetEnter = motionSpatialFast;

/** @deprecated Prefer {@link motionSheetSlideExit}. */
export const motionSheetExit = motionSpatialFast;

/**
 * Sheet open (m3epg) — default spatial spring.
 * Remaps with the motion scheme: expressive / fluid / standard via CSS vars.
 * Milder than spatial-fast (avoids the hard edge-lift of FastSpatial on translate).
 */
export const motionSheetSlideEnter = motionSpatialDefault;

/**
 * Sheet close (m3epg) — fast effects spring (no overshoot).
 * Scheme-aware via `--k3-sys-motion-easing-effects-fast`.
 */
export const motionSheetSlideExit = motionEffectsFast;

/** @deprecated Use {@link motionSheetSlideEnter}. */
export const motionSheetSlide = motionSheetSlideEnter;

/** Dialog enter — same FastSpatial spring as menus (overshoot). */
export const motionDialogEnter = motionSpatialFast;

/** Dialog exit — FastSpatial (collapse); opacity uses effects separately. */
export const motionDialogExit = motionSpatialFast;

/** Dialog surface height collapse — effects fast (no overshoot). */
export const motionDialogSurfaceExit = motionEffectsFast;

/** Basic dialog — scaleY + centering translate (overshoot from spatial-fast). */
export const enterDialogBasicKeyframes = css`
  @keyframes k3-dialog-enter-basic {
    from {
      transform: translate(-50%, -50%) scaleY(0);
    }
    to {
      transform: translate(-50%, -50%) scaleY(1);
    }
  }
  /* Fluid — swell from slightly below, soft squash (droplet arrival). */
  @keyframes k3-dialog-enter-fluid {
    from {
      transform: translate(-50%, calc(-50% + 0.75rem)) scale(0.94, 0.78);
    }
    to {
      transform: translate(-50%, -50%) scale(1, 1);
    }
  }
`;

/**
 * Shared keyframe — spring easing supplies the bounce (no mid stops).
 * Menus / flyouts / docked pickers use this for all schemes (incl. fluid):
 * gooey droplet open/close looked wrong; spatial tokens still remap under fluid.
 */
export const enterScaleYKeyframes = css`
  @keyframes k3-enter-scale-y {
    from {
      transform: scaleY(0);
    }
    to {
      transform: scaleY(1);
    }
  }
`;

export interface EnterScaleYOptions {
  /** CSS transform-origin (default 'top center'). */
  origin?: string;
  /**
   * Settled open transform. Default 'none' so nested 'position:fixed'
   * flyouts stay viewport-anchored. Use 'scaleY(1)' for popover hosts
   * that are the positioned surface themselves.
   */
  openTransform?: 'none' | 'scaleY(1)';
  /**
   * Exit surface while 'data-closing' is set (keep open class/attr until
   * 'waitForMotion' resolves). Default targets the open selector when it is
   * a simple descendant; flyouts use '[data-placed]' while place clears later.
   */
  closingSelector?: string;
}

/**
 * Closed → open scaleY enter (menus, flyouts, dropdown panels).
 *
 * Same recipe under expressive / fluid / standard (scheme remaps spatial tokens).
 *
 * @example
 * ```ts
 * static styles = [
 *   enterScaleY('.panel', '.panel.open'),
 *   css'…',
 * ];
 * ```
 */
/** Exit target while host has 'data-closing' (menus keep '.open' / '[data-placed]'). */
function defaultClosingSelector(closedSelector: string, openSelector: string): string {
  /* openSelector already scoped with :host([…]) — do not nest another :host */
  if (openSelector.trimStart().startsWith(':host')) {
    if (openSelector.includes('[data-placed]')) {
      return `:host([data-closing]) ${closedSelector}[data-placed]`;
    }
    return `:host([data-closing]) ${closedSelector}`;
  }
  return `:host([data-closing]) ${openSelector}`;
}

export function enterScaleY(
  closedSelector: string,
  openSelector: string,
  options: EnterScaleYOptions = {},
): CSSResult {
  const origin = options.origin ?? 'top center';
  const openTransform = options.openTransform ?? 'none';
  const closing =
    options.closingSelector ?? defaultClosingSelector(closedSelector, openSelector);
  return css`
    ${enterScaleYKeyframes}
    ${unsafeCSS(closedSelector)} {
      opacity: 0;
      transform: scaleY(0.8);
      transform-origin: ${unsafeCSS(origin)};
      transition:
        opacity ${motionEffectsFast},
        transform ${motionSpatialFast};
    }
    ${unsafeCSS(openSelector)} {
      opacity: 1;
      transform: ${unsafeCSS(openTransform)};
      /* Animation owns enter transform — no transition fight / stutter */
      transition: opacity ${motionEffectsFast};
      animation: k3-enter-scale-y ${motionSpatialFast} backwards;
    }
    /* Exit — keep open class/attr + data-closing until waitForMotion */
    ${unsafeCSS(closing)} {
      opacity: 0;
      transform: scaleY(0.8);
      animation: none;
      transition:
        opacity ${motionEffectsFast},
        transform ${motionSpatialFast};
    }
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(closedSelector)},
      ${unsafeCSS(openSelector)},
      ${unsafeCSS(closing)} {
        transition: none !important;
        animation: none !important;
      }
      ${unsafeCSS(openSelector)} {
        transform: none;
        opacity: 1;
      }
      ${unsafeCSS(closing)} {
        transform: scaleY(0.8);
        opacity: 0;
      }
    }
  `;
}

export interface EnterScaleYPopoverOptions extends Pick<EnterScaleYOptions, 'origin'> {
  /**
   * Exit selector (default ':host([data-closing])').
   * Modal pickers animate '.surface' while the host stays full-viewport.
   */
  closingSelector?: string;
}

/**
 * Popover / ':host([open])' enter — keeps 'scaleY(1)' when open + '@starting-style'
 * (date/time docked pickers, Material 3 Expressive popover pattern).
 *
 * Same spring contract as 'enterScaleY' / 'enterDialogMotion':
 * - Enter: **animation** owns transform (spatial-fast overshoot) — do not also
 *   transition 'transform' or the bounce fights and dies.
 * - Exit ('data-closing'): transition transform with spatial-fast spring.
 */
export function enterScaleYPopover(
  openSelector: string,
  options: EnterScaleYPopoverOptions = {},
): CSSResult {
  const origin = options.origin ?? 'top center';
  const closing = options.closingSelector ?? ':host([data-closing])';
  return css`
    ${enterScaleYKeyframes}
    ${unsafeCSS(openSelector)} {
      opacity: 1;
      /* Settled = none — keeping scaleY(1) leaves a transform on scrollports (glitch). */
      transform: none;
      transform-origin: ${unsafeCSS(origin)};
      /* Animation owns enter transform — same as menus / k3-dialog basic */
      transition:
        opacity ${motionEffectsFast},
        overlay ${motionEffectsFast} allow-discrete,
        display ${motionEffectsFast} allow-discrete;
      animation: k3-enter-scale-y ${motionSpatialFast} backwards;
    }
    @starting-style {
      ${unsafeCSS(openSelector)} {
        opacity: 0;
        transform: scaleY(0.8);
      }
    }
    /* Exit — elastic scaleY collapse (pair with data-closing before hide). */
    ${unsafeCSS(closing)} {
      opacity: 0;
      transform: scaleY(0.8);
      animation: none;
      transition:
        opacity ${motionEffectsFast},
        transform ${motionSpatialFast},
        overlay ${motionEffectsFast} allow-discrete,
        display ${motionEffectsFast} allow-discrete;
    }
    /*
     * Reduced OS preference — brute. data-k3-motion=standard keeps a short
     * non-overshooting spring via token remap in _motion.scss (no selector war).
     */
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(openSelector)},
      ${unsafeCSS(closing)} {
        transition: none !important;
        animation: none !important;
      }
      ${unsafeCSS(openSelector)} {
        transform: scaleY(1);
        opacity: 1;
      }
      ${unsafeCSS(closing)} {
        transform: scaleY(0.8);
        opacity: 0;
      }
    }
  `;
}

/**
 * Scrim / backdrop fade (effects only — no spatial overshoot).
 */
export function scrimFade(closedSelector: string, openSelector: string): CSSResult {
  return css`
    ${unsafeCSS(closedSelector)} {
      opacity: 0;
      transition: opacity ${motionEffectsFast};
    }
    ${unsafeCSS(openSelector)} {
      opacity: 1;
    }
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(closedSelector)},
      ${unsafeCSS(openSelector)} {
        transition: none !important;
      }
    }
  `;
}

export type SlideAxis = 'Y' | 'X';

/**
 * Snackbar enter — scaleY from bottom, standard easing (Material 3 Expressive, no bounce).
 * @see https://github.com/Material 3 Expressive/Material 3 Expressive/blob/main/packages/web/src/snackbar/SnackbarElement.ts
 */
export function enterSnackbarScaleY(
  closedSelector: string,
  openSelector: string,
): CSSResult {
  return css`
    ${unsafeCSS(closedSelector)} {
      opacity: 0;
      transform: scaleY(0.8);
      transform-origin: bottom center;
      transition:
        opacity var(--k3-sys-motion-duration-short3, 150ms)
          var(--k3-sys-motion-easing-standard, cubic-bezier(0.2, 0, 0, 1)),
        transform ${motionStandardMedium};
    }
    ${unsafeCSS(openSelector)} {
      opacity: 1;
      transform: scaleY(1);
    }
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(closedSelector)},
      ${unsafeCSS(openSelector)} {
        transition: none !important;
      }
      ${unsafeCSS(openSelector)} {
        transform: none;
        opacity: 1;
      }
    }
  `;
}

/**
 * Dialog basic enter — scaleY from center + expressive spatial-fast overshoot
 * (same spring as 'enterScaleY' menus). Axis expand only — not uniform scale /
 * z-axis (M3 Android within-bounds).
 *
 * Closed starts at scaleY(0.8); open runs keyframes 0→1 so the cubic can
 * overshoot past 1 then settle. Centering translate stays in every keyframe.
 *
 * @example
 * ```ts
 * static styles = [
 *   enterDialogMotion('.panel.basic', '.panel.basic.open'),
 *   css'…',
 * ];
 * ```
 */
export function enterDialogMotion(
  panelSelector: string,
  openSelector: string,
): CSSResult {
  return css`
    ${enterDialogBasicKeyframes}
    ${unsafeCSS(panelSelector)} {
      opacity: 0;
      transform: translate(-50%, -50%) scaleY(0.8);
      transform-origin: center center;
      transition:
        opacity ${motionEffectsFast},
        transform ${motionDialogExit};
    }
    ${unsafeCSS(openSelector)} {
      opacity: 1;
      /* Fluid remaps via --k3-dialog-enter-name / --k3-dialog-enter-transform */
      transform: var(
        --k3-dialog-enter-transform,
        translate(-50%, -50%) scaleY(1)
      );
      /* Animation owns enter transform — no transition fight / stutter */
      transition: opacity ${motionEffectsFast};
      animation: var(--k3-dialog-enter-name, k3-dialog-enter-basic) ${motionDialogEnter}
        backwards;
    }
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(panelSelector)},
      ${unsafeCSS(openSelector)} {
        transition: none !important;
        animation: none !important;
      }
      ${unsafeCSS(openSelector)} {
        transform: translate(-50%, -50%);
        opacity: 1;
      }
    }
  `;
}

/**
 * Bottom sheet — slide up/down (translateY), not scale+opacity melt.
 *
 * Closed = off-screen (`translateY(100%)`). Open = rest via `--k3-sheet-y`
 * (0 = expanded; positive = partial/peek). While `.dragging` / `.settling`,
 * inline translate owns transform.
 */
export function enterSheetBottom(baseSelector: string): CSSResult {
  const base = unsafeCSS(baseSelector);
  return css`
    ${base}:not(.open) {
      opacity: 1;
      transform: translateY(100%);
      transform-origin: bottom center;
      transition: transform ${motionSheetSlideExit};
    }
    ${base}.open {
      opacity: 1;
    }
    ${base}.open:not(.dragging):not(.settling) {
      transform: translateY(var(--k3-sheet-y, 0px));
      transform-origin: bottom center;
      transition: transform ${motionSheetSlideEnter};
    }
    /* OS reduce — docs toggle mirrored on host in sheet.ts (:host([data-k3-reduce-motion])) */
    @media (prefers-reduced-motion: reduce) {
      ${base}:not(.open),
      ${base}.open:not(.dragging):not(.settling) {
        transition: none !important;
      }
      ${base}.open:not(.dragging):not(.settling) {
        transform: translateY(var(--k3-sheet-y, 0px));
        opacity: 1;
      }
    }
  `;
}

/**
 * Side sheet — slide from the docked edge (translateX), not scale+opacity melt.
 * Matches m3epg / drawer-style enter·exit: off-screen → rest, rest → off-screen.
 *
 * Expects `.start` / `.end` on the same node as 'base' (e.g. `.sheet.side.start`).
 * RTL physical flips live in the sheet component (`:host(:dir(rtl))`).
 */
export function enterSheetSide(baseSelector: string): CSSResult {
  const base = unsafeCSS(baseSelector);
  return css`
    ${base}:not(.open) {
      opacity: 1;
      transition: transform ${motionSheetSlideExit};
    }
    /* LTR: start = left edge → slide in from -X; end = right → from +X */
    ${base}.start:not(.open) {
      transform: translateX(-100%);
    }
    ${base}.end:not(.open) {
      transform: translateX(100%);
    }
    ${base}.open {
      opacity: 1;
    }
    ${base}.open:not(.dragging):not(.settling) {
      transform: translateX(0);
      transition: transform ${motionSheetSlideEnter};
    }
    @media (prefers-reduced-motion: reduce) {
      ${base}:not(.open),
      ${base}.open:not(.dragging):not(.settling) {
        transition: none !important;
      }
      ${base}.open:not(.dragging):not(.settling) {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
}

/**
 * @deprecated Use 'enterSheetBottom(base)' (translateY slide).
 * Second arg ignored — kept for older imports.
 */
export function enterSheetSlide(
  sheetSelector: string,
  _openSelector?: string,
): CSSResult {
  return enterSheetBottom(sheetSelector);
}
