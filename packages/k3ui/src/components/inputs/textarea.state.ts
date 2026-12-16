/**
 * Textarea interaction state — multiline text field (shared float model).
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TextField.kt
 *   (multi-line BasicTextField), tokens/FilledTextFieldTokens.kt ·
 *   OutlinedTextFieldTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/text-fields/specs
 * Deviations: `grow` / `autosize` (`field-sizing: content`) is a CSS web
 *   extension; Compose uses softWrap + minLines / maxLines.
 */

import {
  createTextFieldState,
  reduceTextField,
  textFieldCanEdit,
  textFieldFloated,
  textFieldShowClear,
  type TextFieldEvent,
  type TextFieldState,
} from './text-field.state.js';

/** Immutable multiline model — extends text-field with grow / rows. */
export interface TextAreaState extends TextFieldState {
  readonly grow: boolean;
  readonly rows: number;
}

/** Inputs from focus / input / grow sync. */
export type TextAreaEvent =
  | TextFieldEvent
  | {
      readonly type: 'reconfigure-area';
      readonly grow?: boolean;
      readonly rows?: number;
      readonly value?: string;
      readonly disabled?: boolean;
      readonly readonly?: boolean;
      readonly floatEnabled?: boolean;
      readonly hasPrefix?: boolean;
      readonly hasSuffix?: boolean;
      readonly forceFloated?: boolean;
      readonly clearable?: boolean;
    };

/**
 * Create the initial multiline state (float on, 4 rows).
 * @param partial - Overrides for defaults.
 */
export function createTextAreaState(
  partial: Partial<TextAreaState> = {},
): TextAreaState {
  const base = createTextFieldState({
    passwordToggle: false,
    isPassword: false,
    ...partial,
  });
  return {
    ...base,
    grow: partial.grow ?? false,
    rows: partial.rows ?? 4,
  };
}

export {
  textFieldCanEdit as textAreaCanEdit,
  textFieldFloated as textAreaFloated,
  textFieldShowClear as textAreaShowClear,
};

/**
 * Pure transition for textarea (delegates text-field events).
 * @param s - Current state.
 * @param e - Event from the element.
 */
export function reduceTextArea(
  s: TextAreaState,
  e: TextAreaEvent,
): TextAreaState {
  if (e.type === 'reconfigure-area') {
    const next: TextAreaState = {
      ...s,
      grow: e.grow ?? s.grow,
      rows: e.rows ?? s.rows,
      value: e.value ?? s.value,
      disabled: e.disabled ?? s.disabled,
      readonly: e.readonly ?? s.readonly,
      floatEnabled: e.floatEnabled ?? s.floatEnabled,
      hasPrefix: e.hasPrefix ?? s.hasPrefix,
      hasSuffix: e.hasSuffix ?? s.hasSuffix,
      forceFloated: e.forceFloated ?? s.forceFloated,
      clearable: e.clearable ?? s.clearable,
    };
    return next;
  }
  const next = reduceTextField(s, e);
  if (next === s) return s;
  return { ...next, grow: s.grow, rows: s.rows };
}
