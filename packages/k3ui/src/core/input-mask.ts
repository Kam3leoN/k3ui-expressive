/** Input mask presets for {@link K3TextField} (`mask-preset` attribute). */

export type InputMaskPreset = 'phone' | 'iban' | 'card' | 'siret';

export interface InputMaskPresetConfig {
  maxlength: number;
  inputmode: string;
  pattern?: string;
  placeholder?: string;
}

export const INPUT_MASK_PRESETS: Record<InputMaskPreset, InputMaskPresetConfig> = {
  phone: {
    maxlength: 14,
    inputmode: 'tel',
    pattern: '[0-9 +().-]*',
    placeholder: '+33 6 12 34 56 78',
  },
  iban: {
    maxlength: 34,
    inputmode: 'text',
    pattern: '[A-Za-z0-9 ]*',
    placeholder: 'FR76 …',
  },
  card: {
    maxlength: 23,
    inputmode: 'numeric',
    pattern: '[0-9 ]*',
    placeholder: '1234 5678 9012 3456',
  },
  siret: {
    maxlength: 17,
    inputmode: 'numeric',
    pattern: '[0-9 ]*',
    placeholder: '123 456 789 00012',
  },
};

export function normalizeMaskPreset(raw: string | null | undefined): InputMaskPreset | null {
  if (!raw) return null;
  const k = raw.trim().toLowerCase();
  if (k in INPUT_MASK_PRESETS) return k as InputMaskPreset;
  return null;
}

/** Strip to digits (and leading + for phone) then apply light grouping. */
export function formatMaskValue(preset: InputMaskPreset, raw: string): string {
  const v = raw;
  switch (preset) {
    case 'phone': {
      const digits = v.replace(/[^\d+]/g, '');
      return digits;
    }
    case 'iban':
      return v.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    case 'card': {
      const d = v.replace(/\D/g, '').slice(0, 19);
      return d.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    }
    case 'siret': {
      const d = v.replace(/\D/g, '').slice(0, 14);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
      if (d.length <= 9) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
      return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`;
    }
    default:
      return v;
  }
}