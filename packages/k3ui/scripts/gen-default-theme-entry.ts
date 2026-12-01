import { themeCssVars } from '../src/theme/mcu-scheme.ts';

const light = themeCssVars({ seed: '#3F51B5', dark: false, variant: 'tonalspot', contrast: 'default', specVersion: '2025' });
const dark = themeCssVars({ seed: '#3F51B5', dark: true, variant: 'tonalspot', contrast: 'default', specVersion: '2025' });
const amoled = themeCssVars({ seed: '#3F51B5', dark: true, variant: 'tonalspot', contrast: 'default', specVersion: '2025', amoled: true });

export default {
  meta: { seed: '#3F51B5', variant: 'tonalspot', contrast: 'default', spec: '2025' },
  light,
  dark,
  amoled,
};
