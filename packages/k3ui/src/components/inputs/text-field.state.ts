/**
 * Text field interaction state — focus, float, value, clear / reveal.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TextField.kt /
 *   OutlinedTextField.kt (interaction source, label float),
 *   tokens/FilledTextFieldTokens.kt · OutlinedTextFieldTokens.kt
 *   (VERSION 41.1.19)
 * @see https://m3.material.io/components/text-fields/specs
 * Deviations: `standard` underline variant is a K3ui extension (no float);
 *   password reveal / clearable are web affordances not in Compose TextField.
 */

/** Visual focus phase. */
export type TextFieldPhase = 'idle' | 'focused';

/** Immutable model — no DOM. */
export interface TextFieldState {
  readonly phase: TextFieldPhase;
  readonly value: string;
  readonly disabled: boolean;
  readonly readonly: boolean;
  /** Outlined / filled float; standard never floats. */
  readonly floatEnabled: boolean;
  readonly hasPrefix: boolean;
  readonly hasSuffix: boolean;
  /** Temporal types keep the label floated (native mask). */
  readonly forceFloated: boolean;
  readonly revealPassword: boolean;
  readonly clearable: boolean;
  readonly passwordToggle: boolean;
  readonly isPassword: boolean;
}

/** Inputs from focus / input / clear / reveal. */
export type TextFieldEvent =
  | { readonly type: 'focus' }
  | { readonly type: 'blur' }
  | { readonly type: 'input'; readonly value: string }
  | { readonly type: 'clear' }
  | { readonly type: 'toggle-reveal' }
  | {
      readonly type: 'reconfigure';
      readonly value?: string;
      readonly disabled?: boolean;
      readonly readonly?: boolean;
      readonly floatEnabled?: boolean;
      readonly hasPrefix?: boolean;
      readonly hasSuffix?: boolean;
      readonly forceFloated?: boolean;
      readonly revealPassword?: boolean;
      readonly clearable?: boolean;
      readonly passwordToggle?: boolean;
      readonly isPassword?: boolean;
    };

/**
 * Whether the label should float (Compose / Material Web).
 * @param s - Current state.
 */
export function textFieldFloated(s: TextFieldState): boolean {
  if (!s.floatEnabled) return false;
  return (
    s.phase === 'focused' ||
    !!s.value ||
    s.hasPrefix ||
    s.hasSuffix ||
    s.forceFloated
  );
}

/**
 * Whether the clear affordance is shown.
 * @param s - Current state.
 */
export function textFieldShowClear(s: TextFieldState): boolean {
  return (
    s.clearable &&
    !!s.value &&
    !s.disabled &&
    !s.readonly &&
    !(s.isPassword && s.passwordToggle)
  );
}

/**
 * Whether the password reveal toggle is shown.
 * @param s - Current state.
 */
export function textFieldShowPasswordToggle(s: TextFieldState): boolean {
  return s.isPassword && s.passwordToggle;
}

/**
 * Whether input mutations are allowed.
 * @param s - Current state.
 */
export function textFieldCanEdit(
  s: Pick<TextFieldState, 'disabled' | 'readonly'>,
): boolean {
  return !s.disabled && !s.readonly;
}

/**
 * Create the initial idle empty state.
 * @param partial - Overrides for defaults.
 */
export function createTextFieldState(
  partial: Partial<TextFieldState> = {},
): TextFieldState {
  return {
    phase: 'idle',
    value: '',
    disabled: false,
    readonly: false,
    floatEnabled: true,
    hasPrefix: false,
    hasSuffix: false,
    forceFloated: false,
    revealPassword: false,
    clearable: false,
    passwordToggle: true,
    isPassword: false,
    ...partial,
  };
}

/**
 * Pure transition for text-field focus / value / reveal.
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTextField(
  s: TextFieldState,
  e: TextFieldEvent,
): TextFieldState {
  switch (e.type) {
    case 'reconfigure': {
      const next: TextFieldState = {
        phase: s.phase,
        value: e.value ?? s.value,
        disabled: e.disabled ?? s.disabled,
        readonly: e.readonly ?? s.readonly,
        floatEnabled: e.floatEnabled ?? s.floatEnabled,
        hasPrefix: e.hasPrefix ?? s.hasPrefix,
        hasSuffix: e.hasSuffix ?? s.hasSuffix,
        forceFloated: e.forceFloated ?? s.forceFloated,
        revealPassword: e.revealPassword ?? s.revealPassword,
        clearable: e.clearable ?? s.clearable,
        passwordToggle: e.passwordToggle ?? s.passwordToggle,
        isPassword: e.isPassword ?? s.isPassword,
      };
      return next;
    }
    case 'focus': {
      if (s.disabled || s.phase === 'focused') return s;
      return { ...s, phase: 'focused' };
    }
    case 'blur': {
      if (s.phase !== 'focused') return s;
      return { ...s, phase: 'idle' };
    }
    case 'input': {
      if (!textFieldCanEdit(s)) return s;
      if (e.value === s.value) return s;
      return { ...s, value: e.value };
    }
    case 'clear': {
      if (!textFieldCanEdit(s) || !s.value) return s;
      return { ...s, value: '' };
    }
    case 'toggle-reveal': {
      if (!textFieldShowPasswordToggle(s) || s.disabled) return s;
      return { ...s, revealPassword: !s.revealPassword };
    }
    default: {
      const _never: never = e;
      return _never;
    }
  }
}
