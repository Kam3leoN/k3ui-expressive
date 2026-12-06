import type { ComponentApiTables } from '../doc-tables.js';

/** API tables — `page-buttons` (`k3-button`). */
export const BUTTONS_API: ComponentApiTables = {
  properties: [
    /* Chrome */
    ['variant', "'filled'|'tonal'|'elevated'|'outlined'|'text'", 'filled', 'Visual style'],
    ['size', "'xs'|'sm'|'md'|'lg'|'xl'", 'sm', 'Height scale (default sm=40)'],
    ['shape', "'round'|'square'", 'round', 'Corner family'],
    [
      'block',
      'boolean',
      'false',
      'Full-width adaptive — surface stretches; icon + label stay centered',
    ],
    ['disabled', 'boolean', 'false', 'Disables press'],
    [
      'disabled-interactive',
      'boolean',
      'false',
      'With disabled: stay focusable (aria-disabled) for tooltips',
    ],
    [
      'loading',
      'boolean',
      'false',
      'Busy — circular progress in icon slot (indeterminate unless progress set)',
    ],
    [
      'progress',
      'number',
      '—',
      'Determinate 0–1 in icon slot (implies busy; percent >1 accepted)',
    ],
    /* Toggle a11y — aria-pressed only when toggle / group / radio */
    ['toggle', 'boolean', 'false', 'Click flips selected + k3-change · aria-pressed'],
    [
      'selected',
      'boolean',
      'false',
      'Selected look (aria-pressed only when toggle / group)',
    ],
    ['radio', 'boolean', 'false', 'Attr data-radio — group single-select → role=radio'],
    /* Form (ElementInternals FormSubmitter) */
    [
      'type',
      "'button'|'submit'|'reset'",
      'button',
      'Form-associated — submit/reset via ElementInternals',
    ],
    ['name', 'string', "''", 'Submitter name (with value) when type=submit'],
    ['value', 'string', "''", 'Submitter / toggle value'],
    /* Link mode */
    ['href', 'string', "''", 'Link mode — renders an anchor'],
    ['target', 'string', "''", 'Link target (_blank…)'],
    ['rel', 'string', "''", 'Link rel (default noopener noreferrer when _blank)'],
    ['download', 'string', "''", 'Download file name (with href)'],
  ],
  events: [
    ['k3-click', '{ source, selected }', 'Activated (click / keyboard)'],
    ['k3-change', '{ selected, value }', 'Toggle selection changed'],
  ],
  slots: [
    ['(default)', 'Label text'],
    ['icon', 'Leading icon'],
    ['trailing-icon', 'Trailing icon'],
  ],
  'css-parts': [
    ['container', 'Inner button / link surface'],
    ['icon', 'Leading icon wrapper'],
    ['progress', 'Circular progress in the icon slot while busy'],
    ['label', 'Label wrapper'],
    ['trailing-icon', 'Trailing icon wrapper'],
  ],
};

/** API tables — `page-buttons-icon` (`k3-icon-button`). */
export const BUTTONS_ICON_API: ComponentApiTables = {
  properties: [
    [
      'variant',
      "'filled'|'tonal'|'outlined'|'standard'",
      'filled',
      'Color style (Material 3 Expressive default = filled)',
    ],
    [
      'size',
      "'xs'|'sm'|'md'|'lg'|'xl'",
      'sm',
      'H 32/40/56/96/136 — XS & S target ≥48dp',
    ],
    ['shape', "'round'|'square'", 'round', 'Resting corners · select morphs'],
    [
      'width',
      "'narrow'|'default'|'wide'",
      'default',
      'Painted width (default = H · see specs)',
    ],
    /* Toggle a11y */
    ['toggle', 'boolean', 'false', 'Click flips selected + k3-change · aria-pressed'],
    ['selected', 'boolean', 'false', 'Toggle / group selected'],
    ['disabled', 'boolean', 'false', 'Disables press'],
    [
      'disabled-interactive',
      'boolean',
      'false',
      'With disabled: stay focusable (aria-disabled) for tooltips',
    ],
    ['label', 'string', "''", 'Accessible name (required — action, not glyph)'],
    /* Form */
    ['name', 'string', "''", 'Submitter name when type=submit'],
    ['value', 'string', "''", 'Value for groups / forms'],
    [
      'type',
      "'button'|'submit'|'reset'",
      'button',
      'Form-associated — submit/reset via ElementInternals',
    ],
    ['radio', 'boolean', 'false', 'data-radio — exclusive in groups'],
  ],
  events: [
    ['k3-click', '{ selected }', 'Activated'],
    ['k3-change', '{ selected, value }', 'Toggle selection changed'],
  ],
  methods: [
    ['select', '() => void', 'Select without k3-change'],
    ['deselect', '() => void', 'Deselect without k3-change'],
    ['toggleSelected', '() => void', 'Flip without k3-change'],
  ],
  slots: [
    ['(default)', 'Icon (Material Symbol / svg) · aria-hidden'],
    ['selected-icon', 'Optional icon while selected (toggle)'],
  ],
};
