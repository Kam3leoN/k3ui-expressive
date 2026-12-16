/**
 * Dialog open/closed state (Compose BasicAlertDialog / AlertDialog).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — AlertDialog.kt
 *   · BasicAlertDialog.kt, tokens/DialogTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/dialogs/overview
 * Deviations: web `variant` basic|fullscreen + `size` standard|large|hub
 *   (Compose BasicAlertDialog + Adaptive fullscreen); Escape / backdrop
 *   dismiss via APG + FocusTrap (Compose DialogProperties).
 */

/** Visibility phase. */
export type DialogPhase = 'closed' | 'open';

/** Immutable model — no DOM. */
export interface DialogState {
  readonly phase: DialogPhase;
  /** Target while enter/exit motion runs. */
  readonly target: DialogPhase;
  readonly disabled: boolean;
}

/** Inputs from show/hide / reconfigure. */
export type DialogEvent =
  | { readonly type: 'request-open' }
  | { readonly type: 'request-close' }
  | { readonly type: 'dismiss' }
  | { readonly type: 'open-complete' }
  | { readonly type: 'close-complete' }
  | {
      readonly type: 'reconfigure';
      readonly phase?: DialogPhase;
      readonly target?: DialogPhase;
      readonly disabled?: boolean;
    };

/**
 * Whether the dialog is fully open.
 * @param s - Current state.
 */
export function dialogIsOpen(s: Pick<DialogState, 'phase'>): boolean {
  return s.phase === 'open';
}

/**
 * Whether open is allowed.
 * @param s - Current state.
 */
export function dialogCanOpen(s: Pick<DialogState, 'disabled'>): boolean {
  return !s.disabled;
}

/**
 * Create the initial closed dialog state.
 * @param partial - Overrides for defaults.
 */
export function createDialogState(
  partial: Partial<DialogState> = {},
): DialogState {
  const phase = partial.phase ?? 'closed';
  return {
    phase,
    target: partial.target ?? phase,
    disabled: partial.disabled ?? false,
  };
}

/**
 * Pure transition for dialog open/close.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceDialog(s: DialogState, e: DialogEvent): DialogState {
  switch (e.type) {
    case 'reconfigure': {
      const phase = e.phase ?? s.phase;
      const next: DialogState = {
        phase,
        target: e.target ?? phase,
        disabled: e.disabled ?? s.disabled,
      };
      if (
        next.phase === s.phase &&
        next.target === s.target &&
        next.disabled === s.disabled
      ) {
        return s;
      }
      return next;
    }
    case 'request-open': {
      if (!dialogCanOpen(s) || s.target === 'open') return s;
      return { ...s, target: 'open' };
    }
    case 'request-close':
    case 'dismiss': {
      if (s.target === 'closed') return s;
      return { ...s, target: 'closed' };
    }
    case 'open-complete': {
      if (s.phase === 'open' && s.target === 'open') return s;
      return { ...s, phase: 'open', target: 'open' };
    }
    case 'close-complete': {
      if (s.phase === 'closed' && s.target === 'closed') return s;
      return { ...s, phase: 'closed', target: 'closed' };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
