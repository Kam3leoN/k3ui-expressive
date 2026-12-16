import { describe, expect, it } from 'vitest';
import {
  createTextFieldState,
  reduceTextField,
  textFieldFloated,
  textFieldShowClear,
  textFieldShowPasswordToggle,
} from '../../src/components/inputs/text-field.state.js';

describe('text-field state (Compose TextField / OutlinedTextField)', () => {
  it('floats when focused, populated, or forced', () => {
    expect(textFieldFloated(createTextFieldState())).toBe(false);
    expect(
      textFieldFloated(createTextFieldState({ phase: 'focused' })),
    ).toBe(true);
    expect(textFieldFloated(createTextFieldState({ value: 'x' }))).toBe(true);
    expect(
      textFieldFloated(createTextFieldState({ forceFloated: true })),
    ).toBe(true);
    expect(
      textFieldFloated(createTextFieldState({ floatEnabled: false, value: 'x' })),
    ).toBe(false);
  });

  it('focus / blur / input / clear', () => {
    let s = createTextFieldState();
    s = reduceTextField(s, { type: 'focus' });
    expect(s.phase).toBe('focused');
    s = reduceTextField(s, { type: 'input', value: 'hi' });
    expect(s.value).toBe('hi');
    s = reduceTextField(s, { type: 'clear' });
    expect(s.value).toBe('');
    s = reduceTextField(s, { type: 'blur' });
    expect(s.phase).toBe('idle');
  });

  it('shows clear and password toggle per flags', () => {
    expect(
      textFieldShowClear(
        createTextFieldState({ clearable: true, value: 'a' }),
      ),
    ).toBe(true);
    expect(
      textFieldShowPasswordToggle(
        createTextFieldState({ isPassword: true, passwordToggle: true }),
      ),
    ).toBe(true);
  });

  it('blocks edit when disabled or readonly', () => {
    expect(
      reduceTextField(createTextFieldState({ disabled: true }), {
        type: 'input',
        value: 'x',
      }).value,
    ).toBe('');
    expect(
      reduceTextField(createTextFieldState({ readonly: true, value: 'a' }), {
        type: 'clear',
      }).value,
    ).toBe('a');
  });
});
