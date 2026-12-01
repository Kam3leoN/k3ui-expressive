/**
 * Toggle / group a11y helpers — shared by 'k3-button' and 'k3-icon-button'.
 *
 * Plain action buttons must NOT expose 'aria-pressed' (screen readers would
 * announce every button as a toggle). Only toggle / group / radio controls do.
 */

export interface ToggleA11yFlags {
  toggle?: boolean;
  radio?: boolean;
  /** True when hosted in 'k3-button-group' ('data-bg'). */
  inGroup?: boolean;
  selected?: boolean;
}

/** Self-toggle, group child, or radio — any “pressed/checked” control. */
export function isToggleControl(flags: ToggleA11yFlags): boolean {
  return !!(flags.toggle || flags.inGroup || flags.radio);
}

/**
 * Value for 'aria-pressed', or 'null' when the attribute must be omitted.
 * Radios use 'aria-checked' instead.
 */
export function ariaPressedAttr(flags: ToggleA11yFlags): 'true' | 'false' | null {
  if (!isToggleControl(flags) || flags.radio) return null;
  return flags.selected ? 'true' : 'false';
}
