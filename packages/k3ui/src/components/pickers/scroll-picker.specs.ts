/**
 * Spécifications `k3-scroll-picker` — colonnes rotatives de caractères.
 */

export type ScrollPickerDirection = -1 | 1;

/** Same ladder as `k3-scroll-wheel` (convention A). */
export type ScrollPickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const ScrollPickerSpecs = {
  defaultLength: 3,
  defaultAllowedChars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  defaultValue: '',
  /** XL matches Material 3 Expressive TimeScroll / the previous default field. */
  defaultSize: 'xl' as ScrollPickerSize,
  /** Opt-in — demos set `show-preview` when needed. */
  showPreview: false,
  /** Opt-in — demos set `show-submit-button` when needed. */
  showSubmitButton: false,
  submitText: 'Save',
  submittedText: 'Saved!',
  cycleAnimationMs: 260,
  accessibility: {
    label: 'Character picker',
    wheelsLabel: 'Selection columns',
    prevLabel: 'Previous character',
    nextLabel: 'Next character',
  },
} as const;
