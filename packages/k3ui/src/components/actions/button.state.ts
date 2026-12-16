/**
 * Button interaction state — press + standalone toggle selection.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Button.kt
 *   (toggleable / InteractionSource press), tokens/FilledButtonTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/buttons/overview
 * Deviations: web uses `toggle` + `selected` attributes (not Compose
 *   `MutableInteractionSource`); group selection is owned by `k3-button-group`
 *   (`inGroup`) so the button does not self-toggle when `data-bg` is set;
 *   `busy` (loading / progress) blocks activation like disabled for clicks.
 */

/** Visual / interaction phase for press morph. */
export type ButtonPhase = 'idle' | 'pressed';

/** Immutable model — no DOM, no timers. */
export interface ButtonState {
  readonly phase: ButtonPhase;
  readonly selected: boolean;
  readonly toggle: boolean;
  /** True when a parent button-group owns selection (`data-bg`). */
  readonly inGroup: boolean;
  readonly disabled: boolean;
  /** Loading / determinate progress — blocks activate. */
  readonly busy: boolean;
}

/** Inputs the element translates from pointer / click. */
export type ButtonEvent =
  | { readonly type: 'press-start' }
  | { readonly type: 'press-end' }
  | { readonly type: 'activate' }
  | {
      readonly type: 'reconfigure';
      readonly selected?: boolean;
      readonly toggle?: boolean;
      readonly inGroup?: boolean;
      readonly disabled?: boolean;
      readonly busy?: boolean;
    };

/**
 * Whether this button owns its own toggle (standalone, not group-managed).
 * @param s - Current state.
 */
export function buttonOwnsToggle(s: Pick<ButtonState, 'toggle' | 'inGroup'>): boolean {
  return s.toggle && !s.inGroup;
}

/**
 * Whether activation (click) is allowed.
 * @param s - Current state.
 */
export function buttonCanActivate(
  s: Pick<ButtonState, 'disabled' | 'busy'>,
): boolean {
  return !s.disabled && !s.busy;
}

/**
 * Create the initial idle state.
 * @param partial - Overrides for defaults.
 */
export function createButtonState(
  partial: Partial<ButtonState> = {},
): ButtonState {
  return {
    phase: 'idle',
    selected: false,
    toggle: false,
    inGroup: false,
    disabled: false,
    busy: false,
    ...partial,
  };
}

/**
 * Pure transition for button press / toggle.
 * @param s - Current state.
 * @param e - Event from the element.
 * @returns Next state (same object when nothing changes).
 */
export function reduceButton(s: ButtonState, e: ButtonEvent): ButtonState {
  switch (e.type) {
    case 'reconfigure': {
      const next: ButtonState = {
        phase: s.phase,
        selected: e.selected ?? s.selected,
        toggle: e.toggle ?? s.toggle,
        inGroup: e.inGroup ?? s.inGroup,
        disabled: e.disabled ?? s.disabled,
        busy: e.busy ?? s.busy,
      };
      if (
        next.selected === s.selected &&
        next.toggle === s.toggle &&
        next.inGroup === s.inGroup &&
        next.disabled === s.disabled &&
        next.busy === s.busy
      ) {
        return s;
      }
      return next;
    }
    case 'press-start': {
      if (s.disabled || s.busy || s.phase === 'pressed') return s;
      return { ...s, phase: 'pressed' };
    }
    case 'press-end': {
      if (s.phase !== 'pressed') return s;
      return { ...s, phase: 'idle' };
    }
    case 'activate': {
      if (!buttonCanActivate(s)) return s;
      if (!buttonOwnsToggle(s)) return s;
      return { ...s, selected: !s.selected };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
