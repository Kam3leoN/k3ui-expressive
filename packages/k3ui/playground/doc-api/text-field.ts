import type { ComponentApiTables } from '../doc-tables.js';

/** API tables — `page-text-field` (`k3-text-field`). */
export const TEXT_FIELD_API: ComponentApiTables = {
  properties: [
    ['label', 'string', "''", 'Floating / static label'],
    ['name', 'string', "''", 'Form name'],
    ['value', 'string', "''", 'Input value'],
    ['placeholder', 'string', "''", 'Placeholder (hidden until floated)'],
    ['variant', "'filled'|'outlined'|'standard'", 'filled', 'Chrome'],
    ['type', "'text'|…|'password'|…", 'text', 'Native input type'],
    ['multiline', 'boolean', 'false', 'Multiline native textarea — same chrome, grows with text'],
    ['rows', 'number', '3', 'Visible rows when multiline'],
    ['grow', 'boolean', 'false', 'Auto-grow height with content (field-sizing)'],
    ['autosize', 'boolean', 'false', 'Alias of grow'],
    ['supporting-text', 'string', "''", 'Helper under field'],
    ['error', 'string', "''", 'Error — replaces supporting + error colors'],
    ['prefix-text', 'string', "''", 'Affix before value'],
    ['suffix-text', 'string', "''", 'Affix after value'],
    ['max-length', 'number', 'null', 'Limit + character counter'],
    ['password-toggle', 'boolean', 'true', 'Eye toggle when type=password'],
    ['clearable', 'boolean', 'false', 'Trailing clear when value non-empty'],
    ['disabled', 'boolean', 'false', 'Disables'],
    ['readonly', 'boolean', 'false', 'Read-only'],
    ['required', 'boolean', 'false', 'Required'],
    ['autocomplete', 'string', "''", 'Native autocomplete'],
    ['pattern', 'string', "''", 'Native pattern'],
    /*
     * Form a11y — single-line Enter calls form.requestSubmit() via
     * ElementInternals (shadow input is not form-associated). no-form skips.
     */
    [
      'no-form',
      'boolean',
      'false',
      'Skip ElementInternals + Enter submit (e.g. select trigger)',
    ],
  ],
  events: [
    ['k3-input', '{ value }', 'Each keystroke'],
    ['k3-change', '{ value }', 'Commit'],
    ['k3-password-toggle', '{ revealed }', 'Password visibility toggled'],
    ['k3-clear', '—', 'Clearable trailing pressed'],
  ],
  slots: [
    ['leading-icon', '24 dp start icon'],
    ['trailing-icon', '24 dp end icon (after clear)'],
  ],
  'css-parts': [
    ['container', 'Field chrome'],
    ['outline', 'Outlined fieldset cutout'],
    ['label', 'Floating label'],
    ['input', 'Native control'],
    ['body', 'Affixes + control row'],
    ['prefix', 'Prefix affix'],
    ['suffix', 'Suffix affix'],
    ['leading-icon', 'Leading slot host'],
    ['trailing-icon', 'Trailing / clear host'],
    ['supporting', 'Helper / error row'],
    ['counter', 'n/max'],
  ],
  keyboard: [
    ['Enter', 'Single-line — requestSubmit() on the associated form (not multiline)'],
  ],
};
