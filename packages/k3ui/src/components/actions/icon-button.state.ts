/**
 * Icon button interaction state — press + standalone toggle selection.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — IconButton.kt
 *   (toggleable IconToggleButton), tokens/IconButtonTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/icon-buttons/specs
 * Deviations: group selection owned by `k3-button-group` (`inGroup`); web
 *   `toggle` / `selected` attributes instead of Compose `checked` callback.
 */

/** Visual / interaction phase for press morph. */
export type IconButtonPhase = 'idle' | 'pressed';

/** Immutable model — no DOM. */
export interface IconButtonState {
  readonly phase: IconButtonPhase;
  readonly selected: boolean;
  readonly toggle: boolean;
  readonly inGroup: boolean;
  readonly disabled: boolean;
}

/** Inputs from pointer / click. */
export type IconButtonEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly toggle?: boolean;
      readonly inGroup?: boolean;
      readonly disabled?: boolean;
    };

/**
 * Whether this icon button owns its own toggle.
 * @param s - Current state.
 */
export function iconButtonOwnsToggle(
  s: Pick<IconButtonState, 'toggle' | 'inGroup'>,
): boolean {
  return s.toggle && !s.inGroup;
}

/**
 * Create the initial idle state.
 * @param partial - Overrides for defaults.
 */
export function createIconButtonState(
  partial: Partial<IconButtonState> = {},
): IconButtonState {
  return {
    phase: 'idle',
    selected: false,
    toggle: false,
    inGroup: false,
    disabled: false,
    ...partial,
  };
}

/**
 * Pure transition for icon-button press / toggle.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceIconButton(
  s: IconButtonState,
  e: IconButtonEvent,
): IconButtonState {
  switch (e.type) {
    case 'reconfigure': {
      const next: IconButtonState = {
        phase: s.phase,
        selected: e.selected ?? s.selected,
        toggle: e.toggle ?? s.toggle,
        inGroup: e.inGroup ?? s.inGroup,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.selected === s.selected &&
        next.toggle === s.toggle &&
        next.inGroup === s.inGroup &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (s.disabled) return s;
      if (!iconButtonOwnsToggle(s)) return s;
      return { ...s, selected: !s.selected };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
