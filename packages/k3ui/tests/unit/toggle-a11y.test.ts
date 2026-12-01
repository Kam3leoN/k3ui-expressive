import { describe, it, expect } from 'vitest';
import { ariaPressedAttr, isToggleControl } from '../../src/core/toggle-a11y.js';

describe('toggle-a11y', () => {
  it('isToggleControl — toggle, group, or radio', () => {
    expect(isToggleControl({})).toBe(false);
    expect(isToggleControl({ toggle: true })).toBe(true);
    expect(isToggleControl({ inGroup: true })).toBe(true);
    expect(isToggleControl({ radio: true })).toBe(true);
  });

  it('ariaPressedAttr omitted for plain actions and radios', () => {
    expect(ariaPressedAttr({ selected: false })).toBeNull();
    expect(ariaPressedAttr({ selected: true })).toBeNull();
    expect(ariaPressedAttr({ radio: true, selected: true })).toBeNull();
  });

  it('ariaPressedAttr true/false for toggle and group', () => {
    expect(ariaPressedAttr({ toggle: true, selected: false })).toBe('false');
    expect(ariaPressedAttr({ toggle: true, selected: true })).toBe('true');
    expect(ariaPressedAttr({ inGroup: true, selected: false })).toBe('false');
    expect(ariaPressedAttr({ inGroup: true, selected: true })).toBe('true');
  });
});
