/**
 * Doc sections rendered exclusively via `<k3-table>` (Specs, Properties, …).
 */
import { COMPONENT_SPECS, type SpecRow } from './specs.js';
import { BUTTONS_API, BUTTONS_ICON_API } from './doc-api/buttons.js';
import { TEXT_FIELD_API } from './doc-api/text-field.js';

export type DocTableId =
  | 'specs'
  | 'properties'
  | 'methods'
  | 'events'
  | 'slots'
  | 'css-parts'
  | 'options'
  | 'init'
  | 'theming'
  | 'keyboard'
  | 'motion';

/** Motivated absence — table skipped, reason retained for audits. */
export type DocTableNa = { na: string };

export interface DocTableSection {
  id: DocTableId;
  title: string;
  /** Comma-separated header labels for k3-table `columns` */
  columns: string;
  rows: string[][];
}

const SPEC_COLS = 'Token, Value, Notes';
const PROP_COLS = 'Name, Type, Default, Description';
const METHOD_COLS = 'Name, Signature, Description';
const EVENT_COLS = 'Name, Detail, Description';
const SLOT_COLS = 'Name, Description';
const PART_COLS = 'Name, Description';
const OPTION_COLS = 'Name, Type, Default, Description';
const THEMING_COLS = 'Token, Default, Description';
const KEYBOARD_COLS = 'Key, Action';
const MOTION_COLS = 'Interaction, Effect, Reduced motion';

export function isDocTableNa(v: unknown): v is DocTableNa {
  return !!v && typeof v === 'object' && 'na' in v && typeof (v as DocTableNa).na === 'string';
}

function specsToRows(rows: SpecRow[]): string[][] {
  return rows.map((r) => [r.token, r.value, r.note ?? '']);
}

function section(
  id: DocTableId,
  title: string,
  columns: string,
  rows: string[][],
): DocTableSection | null {
  if (!rows.length) return null;
  return { id, title, columns, rows };
}

/** Curated Properties / Methods / Events / Slots / CSS parts per page id. */
export type ComponentApiTables = Partial<
  Record<Exclude<DocTableId, 'specs'>, string[][] | DocTableNa>
>;

export const COMPONENT_API: Record<string, ComponentApiTables> = {
  buttons: BUTTONS_API,
  'buttons-icon': BUTTONS_ICON_API,
  fab: {
    properties: [
      ['size', "'default'|'medium'|'large'|'small'", 'default', '56 / 80 / 96 / 40 (small deprecated)'],
      ['variant', "'primary'|'surface'|'secondary'|'tertiary'", 'primary', 'Color role'],
      ['round', 'boolean', 'false', 'Circle morph (menu open)'],
      ['disabled', 'boolean', 'false', 'Disables press'],
      ['extended', 'boolean', 'false', 'Deprecated — use k3-extended-fab'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Animate in (scale + fade)'],
      ['hide', '() => Promise<boolean>', 'Animate out then hidden'],
    ],
    events: [['k3-click', '—', 'Activated']],
    slots: [
      ['icon', 'FAB icon'],
      ['(default)', 'Optional label (extended)'],
    ],
  },
  'fab-extended': {
    properties: [
      ['size', "'small'|'medium'|'large'", 'medium', '40 / 56 / 96 dp height'],
      ['variant', "'primary'|'surface'|'secondary'|'tertiary'", 'primary', 'Color role'],
      ['disabled', 'boolean', 'false', 'Disables press'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Animate in (scale + fade)'],
      ['hide', '() => Promise<boolean>', 'Animate out then hidden'],
      ['setRailCollapsed', '(collapsed, animate?) => void', 'Nav-rail pill ↔ square morph'],
    ],
    events: [['k3-click', '—', 'Activated']],
    slots: [
      ['icon', 'Leading icon'],
      ['(default)', 'Label'],
    ],
  },
  ripple: {
    properties: [
      ['disabled', 'boolean', 'false', 'No ink / hover'],
      ['unbounded', 'boolean', 'false', '40dp circle (icon buttons)'],
      ['htmlFor', 'string | null', 'null', 'Attach to element id (attr for; else parent)'],
    ],
    methods: [
      ['attach', '(control) => void', 'Imperative bind'],
      ['detach', '() => void', 'Unbind control'],
    ],
    events: { na: 'No custom events — host control owns activation' },
    slots: { na: 'No slots — paint-only overlay' },
  },
  'shape-chip': {
    properties: [
      ['shape', 'MaterialShapeName', 'Cookie7Sided', 'Material shape path'],
      ['size', "'xs'|'sm'|'md'|'lg'|'xl'", 'sm', 'Pill height ladder'],
      ['placement', "'leading'|'trailing'", 'leading', 'Shape on pill edge'],
      ['selected', 'boolean', 'false', 'Selected chrome (with toggle)'],
      ['toggle', 'boolean', 'false', 'Opt-in interactive selection'],
      ['disabled', 'boolean', 'false', 'Non-interactive when toggle'],
      ['value', 'string', "''", 'Payload for k3-change'],
      ['has-icon', 'boolean', 'false', 'Reflects slotted icon'],
    ],
    events: [['k3-change', '{ selected, value }', 'When toggle flips']],
    slots: [
      ['icon', 'Optional glyph inside shape'],
      ['(default)', 'Label'],
    ],
  },
  'fab-menu': {
    properties: [
      ['open', 'boolean', 'false', 'Expanded menu'],
      ['variant', "'primary'|'secondary'|'tertiary'", 'primary', 'M3 color set (surface = BC only)'],
      ['presentation', "'list'|'menu'", 'list', 'Expressive pills · web desktop menu'],
      ['size', "'default'|'small'|'medium'|'large'", 'default', 'Closed trigger size'],
      ['placement', "'bottom-end'|…|'top-start'", 'bottom-end', 'Corner / edge'],
      ['fixed', 'boolean', 'false', 'Viewport / contained dock'],
      ['contained', 'boolean', 'false', 'Position absolute in parent'],
      ['disabled', 'boolean', 'false', 'Disables trigger'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open with stagger motion'],
      ['hide', "(source?) => Promise<boolean>", 'Close with stagger motion'],
    ],
    events: [
      ['k3-open-start / k3-open-end', 'LifecycleDetail', 'Open lifecycle'],
      ['k3-close-start / k3-close-end', 'LifecycleDetail', 'Close lifecycle'],
    ],
    slots: [
      ['icon', 'Trigger icon (closed)'],
      ['(default)', 'k3-fab-menu-item children'],
    ],
  },
  'prev-next': {
    properties: [
      ['previous-href', 'string', "''", 'Previous link'],
      ['previous-title', 'string', "''", 'Previous page title'],
      ['previous-label', 'string', "''", 'Eyebrow override (i18n)'],
      ['next-href', 'string', "''", 'Next link'],
      ['next-title', 'string', "''", 'Next page title'],
      ['next-label', 'string', "''", 'Eyebrow override (i18n)'],
    ],
    events: [['k3-navigate', '{ direction, href }', 'Card activated']],
  },
  card: {
    properties: [
      ['variant', "'filled'|'outlined'|'elevated'", 'filled', 'Surface style'],
      ['orientation', "'vertical'|'horizontal'", 'vertical', 'Media at start when horizontal'],
      ['media-layout', "'bleed'|'inset'", 'bleed', 'Media framing'],
      ['media-position', "'start'|'after-header'", 'start', 'Media placement'],
      ['actions-align', "'start'|'end'", 'end', 'Action row alignment'],
      ['interactive', 'boolean', 'false', 'Hover border morph + k3-click'],
      ['disabled', 'boolean', 'false', 'Non-interactive'],
      ['dragged', 'boolean', 'false', 'Sortable elevate state'],
      ['drag-handle', 'boolean', 'false', 'Leading grip for sortable sets'],
      ['dismissible', 'boolean', 'false', 'Swipe dismiss'],
      ['price', 'string', "''", 'Current price text'],
      ['price-was', 'string', "''", 'Strikethrough was-price'],
      ['price-percent', 'string', "''", 'Percent chip text'],
    ],
    events: [
      ['k3-click', '—', 'When interactive'],
      ['k3-dismiss', '{ source }', 'Swipe / menu dismiss'],
    ],
    slots: [
      ['media', 'Image / video header'],
      ['avatar', 'Leading avatar'],
      ['headline', 'Title'],
      ['subhead', 'Secondary line'],
      ['(default)', 'Supporting text'],
      ['actions', 'Action buttons'],
      ['header-actions', 'Overflow actions'],
      ['price', 'Overrides price prop'],
      ['price-was', 'Overrides price-was'],
      ['price-percent', 'Overrides price-percent'],
    ],
  },
  dialog: {
    properties: [
      ['variant', "'basic'|'fullscreen'", 'basic', 'Chrome / adaptive layout'],
      [
        'size',
        "'standard'|'large'|'hub'",
        'standard',
        'Basic width · hub ≈92vw×88vh (fullscreen &lt;905 when adaptive)',
      ],
      ['open', 'boolean', 'false', 'Visibility'],
      ['adaptive', 'boolean', 'true', 'Fullscreen/hub → centered past breakpoint'],
      ['close-action', 'boolean', 'true', 'Footer Close on basic / adapted'],
    ],
    methods: [
      ['show', '(origin?) => Promise<boolean>', 'Open · optional morph-from element'],
      ['hide', '(source?) => Promise<boolean>', 'Close'],
    ],
    events: [
      ['k3-open-start', 'LifecycleDetail', 'Before open (cancelable)'],
      ['k3-open-end', 'LifecycleDetail', 'After open'],
      ['k3-close-start', 'LifecycleDetail', 'Before close (cancelable)'],
      ['k3-close-end', 'LifecycleDetail', 'After close'],
    ],
    slots: [
      ['icon', 'Optional leading icon'],
      ['headline', 'Title'],
      ['header-actions', 'Header actions (fullscreen)'],
      ['(default)', 'Body'],
      ['actions', 'Footer buttons'],
    ],
    'css-parts': [
      ['backdrop', 'Scrim'],
      ['container', 'Panel'],
      ['header', 'Header row'],
      ['close', 'Header close control'],
      ['icon', 'Icon slot host'],
      ['headline', 'Title'],
      ['header-actions', 'Header actions host'],
      ['header-divider', 'Header edge'],
      ['content', 'Scrollable body'],
      ['footer-divider', 'Footer edge'],
      ['footer', 'Actions row'],
    ],
  },
  menu: {
    properties: [
      ['open', 'boolean', 'false', 'Visibility'],
      ['variant', "'vertical'|'baseline'", 'vertical', 'Chrome / gaps'],
      [
        'position',
        "'bottom-*'|'top-*'|'end-*'|'start-*'",
        'bottom-start',
        'Panel vs trigger (side = nav-rail)',
      ],
      ['color', "'standard'|'vibrant'", 'standard', 'Surface tint'],
      [
        'density',
        '0 | -1 | -2 | -3',
        '0',
        'M3 list density (item height 48→32)',
      ],
      [
        'dismiss-ignore',
        'string (CSS selectors)',
        "''",
        'Owners that toggle the menu (e.g. #nav-rail)',
      ],
      ['open-on', "'click'|'hover'", 'click', 'Trigger interaction'],
      ['close-on-select', 'boolean', 'true', 'Hide after item select'],
      ['connected', 'boolean', 'false', 'Join items into one surface'],
      ['checkable', 'boolean', 'false', 'On k3-menu-item — leading check when selected'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open'],
      ['hide', "(source?) => Promise<boolean>", 'Close'],
    ],
    slots: [
      ['(default)', 'k3-menu-item / k3-menu-group'],
      ['trigger', 'Optional opener'],
      [
        'item › supporting-text',
        'Second line under label (M3 OK — no nested buttons/switches)',
      ],
      ['item › icon', 'Leading icon'],
      ['item › trailing', 'End meta (badge, etc.)'],
      ['item › submenu', 'Nested flyout items'],
    ],
  },
  table: {
    properties: [
      ['variant', "'outlined'|'filled'", 'outlined', 'Frame style'],
      ['density', "'default'|'compact'", 'default', 'Row height'],
      ['columns', 'string', "''", 'CSV headers (generated mode)'],
      ['rows', 'string (JSON)', "''", 'JSON string[][]'],
      ['align', 'string', "''", 'CSV start|end|center'],
      ['caption', 'string', "''", 'Optional caption'],
      ['sortable', 'boolean', 'false', 'Client sort on generated headers'],
      ['sort-column', 'number', '-1', 'Active data column index'],
      ['sort-direction', "'asc'|'desc'|'none'", 'none', 'Sort direction'],
      ['select', "'none'|'single'|'multiple'", 'none', 'Row selection (+ checkbox col)'],
      ['sticky-header', 'boolean', 'false', 'Freeze thead while scrolling'],
      ['sticky-cols', 'number', '0', 'Freeze first N columns'],
      ['page', 'number', '1', '1-based page (with page-size)'],
      ['page-size', 'number', '0', 'Rows per page · 0 = all'],
      ['virtual', 'boolean', 'false', 'Windowed rows for large sets'],
      ['hide-pagination', 'boolean', 'false', 'Use slot footer instead of built-in'],
    ],
    slots: [
      ['(default)', 'Native <table> when columns empty'],
      ['footer', 'Custom pagination / tools'],
    ],
    events: [
      ['k3-sort-change', '{ column, direction }'],
      ['k3-change', '{ selected, indices } — selection'],
      ['k3-page-change', '{ page, pageSize }'],
    ],
  },
  'buttons-group': {
    properties: [
      [
        'variant',
        "'standard'|'connected'",
        'standard',
        'Standard gaps + press morph · or connected 2dp joins',
      ],
      ['selection', "'none'|'single'|'multi'", 'single', 'Toggle mode'],
      [
        'size',
        "'xs'|'sm'|'md'|'lg'|'xl'",
        'sm',
        'Standard gap 18/12/8/8/8 · connected corners 4/8/8/16/20',
      ],
      [
        'shape',
        "'round'|'square'",
        'round',
        'Connected: round=CornerFull+inner · square=outer token / seams 4dp',
      ],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', 'Axis'],
      ['labels', "'always'|'selected'", 'always', 'Hide labels until selected'],
      ['required', 'boolean', 'false', 'Cannot clear last selection'],
      ['equal-width', 'boolean', 'false', 'Equal flex widths (opt-in)'],
      ['sync', 'boolean', 'false', 'Push size/shape onto children'],
      ['disabled', 'boolean', 'false', 'Disables all children'],
      ['label', 'string', "''", 'Accessible name (aria-label)'],
    ],
    events: [
      ['k3-change', '{ selected, values }', 'Selection changed'],
      ['k3-select-start', '—', 'Lifecycle before toggle'],
      ['k3-select-end', '—', 'Lifecycle after toggle'],
    ],
    methods: [['selectedValues', '() => string[]', 'Selected values in order']],
    slots: [['(default)', 'k3-button · k3-icon-button (styles preserved)']],
  },
  'buttons-split': {
    properties: [
      ['variant', "'filled'|'tonal'|'outlined'|'elevated'", 'filled', 'Same as buttons'],
      [
        'size',
        "'xs'|'sm'|'md'|'lg'|'xl'",
        'sm',
        '32 / 40 / 56 / 96 / 136 · gap 2 · outer H/2',
      ],
      ['label', 'string', "''", 'A11y name when leading is icon-only'],
      ['open', 'boolean', 'false', 'Trailing selected (circle morph)'],
      ['disabled', 'boolean', 'false', 'Disables both segments'],
      [
        'actionable',
        'boolean',
        'false',
        'Leading = primary-action button (focusable, own press morph, k3-click)',
      ],
    ],
    events: [
      ['k3-select', 'value', 'Menu item (bubbles)'],
      ['k3-click', '{ source }', 'Leading activated (actionable only)'],
    ],
    methods: [
      ['openMenu', '() => Promise<boolean>', 'Open trailing menu'],
      ['closeMenu', '(source?) => Promise<boolean>', 'Close menu'],
      ['toggleMenu', '() => Promise<void>', 'Toggle trailing menu'],
    ],
    slots: [
      ['(default)', 'Leading label (clickable only with actionable; omit for icon-only)'],
      ['icon', 'Leading icon'],
      ['menu', 'k3-menu-item × ≥2 (first/last edges)'],
    ],
  },
  'buttons-grid': {
    properties: [
      ['variant', "'filled'|'tonal'|'outlined'", 'filled', 'Cell / FAB style'],
      ['trigger-fab', 'boolean', 'true', 'FAB reveal vs always-open pad'],
      ['labels', 'string[] (CSV)', '1…9', 'Nine cell labels'],
    ],
    events: [['k3-select', '{ index, label }', 'Cell chosen (0-based)']],
    methods: [
      ['expand', '() => void', 'Open FAB grid'],
      ['collapse', '() => void', 'Close FAB grid'],
      ['select', '(index) => void', 'Emit + collapse FAB'],
    ],
  },
  'buttons-pad': {
    properties: [
      ['mode', "'diagonal'|'cardinal'", 'diagonal', 'Corner vs rotated cardinal'],
      ['variant', "'filled'|'tonal'|'outlined'", 'filled', 'Cell style'],
    ],
    events: [['k3-navigate', '{ direction }', 'Cell pressed']],
    methods: [['navigate', '(direction) => void', 'Emit direction']],
  },
  'buttons-smart': {
    properties: [
      ['label', 'string', "''", 'Primary label / aria-label'],
      ['active', 'boolean', 'false', 'ON squircle state'],
      ['active-subtitle', 'string', "'On'", 'Subtitle when active'],
      ['inactive-subtitle', 'string', "''", 'Subtitle when inactive'],
      ['haptic-duration', 'number', '15', 'Vibrate ms (0 = light)'],
      ['disabled', 'boolean', 'false', 'Disables toggle'],
    ],
    events: [['k3-toggle', '{ active }', 'After state change']],
    methods: [
      ['toggle', '() => void', 'Flip active'],
      ['setActive', '(active) => void', 'Set + emit'],
    ],
    slots: [['icon', 'Leading Material Symbol']],
  },
  'fab-dial': {
    properties: [
      ['open', 'boolean', 'false', 'Expanded dial'],
      ['position', "'bottom-right'|…|'top-left'", 'bottom-right', 'Corner'],
      ['layout', "'flower'|'vertical'", 'flower', 'Flower fan (prefer); vertical → use FAB Rail'],
      ['fixed', 'boolean', 'false', 'Viewport dock'],
      ['show-labels', 'boolean', 'false', 'Action labels'],
      ['scrim', 'boolean', 'true', 'Dismiss scrim'],
      ['fab-icon', 'string', 'add', 'Trigger ligature'],
      ['disabled', 'boolean', 'false', 'Disables trigger'],
    ],
    events: [['k3-item-click', '{ item }', 'Action activated']],
    slots: [['(default)', 'k3-fab-dial-item children']],
  },
  'fab-rail': {
    properties: [
      ['open', 'boolean', 'false', 'Expanded rail'],
      ['position', "'bottom-right'|…|'top-left'", 'bottom-right', 'Corner'],
      ['direction', "'up'|'down'|'left'|'right'|''", "''", 'Axis (corner default)'],
      ['fixed', 'boolean', 'false', 'Viewport dock'],
      ['auto-fit', 'boolean', 'true', 'Scale to viewport'],
      ['scrim', 'boolean', 'true', 'Dismiss scrim'],
      ['fab-icon', 'string', 'add', 'Trigger ligature'],
      ['disabled', 'boolean', 'false', 'Disables trigger'],
    ],
    events: [['k3-item-click', '{ item }', 'Action activated']],
    slots: [['(default)', 'k3-fab-rail-item children']],
  },
  counter: {
    properties: [
      ['value', 'number', '0', 'Current value'],
      ['size', "'xs'|'sm'|'md'|'lg'|'xl'", 'md', 'Circle diameter ladder'],
      ['step', 'number', '1', 'Increment amount (e.g. 10)'],
      ['min', 'number', 'undefined', 'Optional lower bound'],
      ['max', 'number', 'undefined', 'Optional upper bound'],
      ['decimals', 'number', '0', 'Display precision'],
      ['allow-negative', 'boolean', 'false', 'Values < 0 (also if min < 0)'],
      ['disabled', 'boolean', 'false', 'Non-interactive · faded'],
      ['readonly', 'boolean', 'false', 'Display only · no ±'],
    ],
    events: [
      ['k3-change', '{ value }', 'Value changed'],
      ['k3-increment', '{ value }', 'After increment'],
      ['k3-decrement', '{ value }', 'After decrement'],
    ],
    methods: [
      ['getValue', '() => number', 'Current value'],
      ['setValue', '(next) => void', 'Clamp + emit'],
    ],
  },
  signature: {
    properties: [
      ['pen-color', 'string', 'on-surface', 'Stroke color (CSS color)'],
      ['background-color', 'string', 'transparent', 'Canvas fill'],
      ['min-width / max-width', 'number', '0.5 / 2.5', 'Stroke width range'],
      ['show-clear', 'boolean', 'true', 'Clear action under pad'],
      ['show-initials', 'boolean', 'true', 'Initials input + apply'],
      ['initials', 'string', "''", 'Controlled initials (max 4)'],
      ['show-hint', 'boolean', 'true', 'Placeholder when empty'],
      ['disabled', 'boolean', 'false', 'Non-interactive · faded'],
      ['readonly', 'boolean', 'false', 'View only · no actions'],
    ],
    events: [
      ['k3-begin-stroke / k3-end-stroke', '—', 'Stroke lifecycle'],
      ['k3-clear', '—', 'Pad cleared'],
      ['k3-initials', '{ initials }', 'Initials stamped'],
      ['k3-change', '{ empty, dataUrl? }', 'After stroke end, clear, or initials'],
    ],
    methods: [
      ['isEmpty', '() => boolean', 'No strokes / stamp'],
      ['clear', '() => void', 'Wipe + emit'],
      ['applyInitials', '(text?) => void', 'Stamp initials'],
      ['toDataURL / toSVG / toData', '…', 'Export'],
      ['fromData / fromDataURL', '…', 'Restore'],
    ],
  },
  autocomplete: {
    properties: [
      ['label', 'string', "''", 'Field label'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', "''", 'Committed value'],
      ['placeholder', 'string', "''", 'Empty-state text'],
      ['options', 'AutocompleteOption[]', '[]', 'Choices (property)'],
      ['optionsAttr', 'string', "''", 'JSON options attribute'],
      ['variant', "'filled'|'outlined'|'standard'", 'outlined', 'Field chrome'],
      ['filter', "'contains'|'starts-with'", 'contains', 'Match mode'],
      ['case-sensitive', 'boolean', 'false', 'Case-sensitive match'],
      ['open-on-focus', 'boolean', 'false', 'Open panel on focus'],
      ['close-on-select', 'boolean', 'true', 'Close after pick'],
      ['hide-no-data', 'boolean', 'false', 'Hide empty-state row'],
      ['hide-loading', 'boolean', 'false', 'Hide loading row'],
      ['open', 'boolean', 'false', 'Panel open'],
      ['loading', 'boolean', 'false', 'Shows loading row'],
      ['disabled', 'boolean', 'false', 'Disables field + panel'],
      ['required', 'boolean', 'false', 'Required'],
      ['error', 'string', "''", 'Error text'],
      ['supporting-text', 'string', "''", 'Helper under field'],
    ],
    events: [
      ['k3-input', '{ value }', 'Typing'],
      ['k3-query', '{ term }', 'Lazy-load hook'],
      ['k3-change', '{ value, label }', 'Selection committed'],
      ['k3-toggle', '{ open }', 'Panel visibility'],
    ],
  },
  'wheel-picker': {
    properties: [
      ['length', 'number', '3', 'Column count'],
      ['value', 'string', 'AAA', 'Initial string'],
      ['allowed-chars', 'string', 'A–Z', 'Per-column charset'],
      ['show-preview', 'boolean', 'true', 'Live preview label'],
      ['show-submit-button', 'boolean', 'true', 'Confirm button'],
    ],
    events: [
      ['k3-change', '{ value }', 'Value updated'],
      ['k3-submit', '{ value }', 'Submit pressed'],
    ],
    methods: [
      ['getValue', '() => string', 'Current string'],
      ['setValue', '(next) => void', 'Set + emit k3-change'],
    ],
  },
  'buttons-segmented': {
    properties: [
      ['segments', 'ButtonSegmentedSegment[]', '[]', 'JSON segments'],
      ['shape', "'rounded'|'square'", 'rounded', 'Outer / segment radius'],
      ['multi-select', 'boolean', 'false', 'Multiple active segments'],
      ['show-check', 'boolean', 'false', 'Check on selected'],
      ['selected-indices', 'number[]', '[0]', 'Controlled selection'],
    ],
    events: [['k3-change', '{ indices, values }', 'User changed selection']],
    methods: [
      ['getSelectedIndices', '() => number[]', 'Current indices'],
      ['setSelectedIndices', '(indices) => void', 'Programmatic (no emit)'],
    ],
  },
  bubble: {
    properties: [
      ['placement', "'start'|'end'", 'start', 'Incoming vs outgoing'],
      ['color', 'BubbleColor', 'default', 'Body tone'],
    ],
    slots: [
      ['image', 'Avatar or thumbnail'],
      ['header', 'Name · timestamp'],
      ['(default)', 'Message body'],
      ['footer', 'Status · meta'],
    ],
    'css-parts': [
      ['root', 'Row wrapper'],
      ['body', 'Bubble surface'],
    ],
  },
  quote: {
    properties: [
      ['author', 'string', "''", 'Name (or slot author)'],
      ['job-title', 'string', "''", 'Subtitle (or slot role); legacy attr role'],
      ['corner', "'bottom-end'|'bottom-start'|'top-end'|'top-start'", 'bottom-end', 'Author chip corner'],
      ['chip', "'inset'|'tab'", 'inset', 'Carved fillets vs protruding tab'],
    ],
    slots: [
      ['(default)', 'Citation body'],
      ['author', 'Overrides author prop'],
      ['role', 'Overrides job-title / role prop'],
    ],
    'css-parts': [
      ['root', 'Outer wrapper (role=figure)'],
      ['card', 'Surface card'],
      ['body', 'blockquote'],
      ['author-anchor', 'Chip positioning host'],
      ['author', 'Author chip'],
      ['name', 'Author name'],
      ['role', 'Job title'],
      ['fillet-a', 'SVG fillet A (inset)'],
      ['fillet-b', 'SVG fillet B (inset)'],
    ],
  },
  'qr-code': {
    properties: [
      ['value', 'string', "''", 'Text to encode (see buildQrPayload)'],
      ['ecc', "'L'|'M'|'Q'|'H'", 'M', 'Error correction 7 · 15 · 25 · 30 %'],
      ['size', "'xs'|'sm'|'md'|'lg'|'xl'", 'md', 'XS 96 · SM 128 · MD 192 · LG 256 · XL 320'],
      ['fluid', 'boolean', 'false', 'Fill the container width'],
      ['margin', 'number', '2', 'Quiet zone (modules)'],
      ['dot-style', "'square'|'rounded'|'extra-rounded'|'dots'|'classy'|'diamond'|'vertical'|'horizontal'|'tiny'", 'square', 'Pattern'],
      ['eye-frame-style / eye-ball-style', "'square'|'rounded'|'extra-rounded'|'circle'|'leaf'|'diamond'", 'square', 'Finder shapes'],
      ['color / background', 'string', '#000000 / #ffffff', 'Ink and background (transparent ok)'],
      ['gradient · gradient-color · gradient-rotation', "'none'|'linear'|'radial' · string · number", 'none', 'Dots gradient'],
      ['eye-frame-color / eye-ball-color', 'string', "''", 'Finder colours (empty = dots)'],
      ['logo / logo-icon', 'string', "''", 'Image URL or preset vector icon'],
      ['logo-size · logo-margin · logo-keep-dots', 'number · number · boolean', '0.22 · 1 · false', 'Clamped to the ECC budget'],
      ['frame', "'none'|'box'|'box-top'|'bubble'|'pill'|'corners'|'clipboard'|'bag'|'phone'|'circle'|'banner'", 'none', 'CTA frame (qr.io + classic)'],
      ['frame-text · frame-color · frame-font', "string · string · 'sans'|'serif'|'mono'", 'Scan me', 'Frame phrase'],
      ['export-size · filename', 'number · string', '1024 · qr-code', 'Download defaults'],
    ],
    methods: [
      ['toSvg', '(size?) => string', 'Standalone SVG markup'],
      ['toBlob / toDataUrl', '(format?, size?) => Promise', 'png · svg · jpeg · webp'],
      ['download', '(format?, { size, filename }) => Promise<boolean>', 'Fires k3-download first'],
      ['copy', '(format?) => Promise<boolean>', 'PNG image or SVG text'],
    ],
    events: [
      ['k3-render', '{ version, modules, ecc, mask, mode, length }', 'New code drawn'],
      ['k3-error', "{ reason: 'overflow' }", 'Payload too long'],
      ['k3-download', '{ format, filename, blob, width }', 'Cancelable — save it yourself'],
      ['k3-copy', '{ format, ok }', 'After copy()'],
    ],
    'css-parts': [
      ['code', 'Wrapper of the rendered SVG'],
      ['state', 'Empty / overflow placeholder'],
    ],
  },
  codeblock: {
    properties: [
      ['label', 'string', "''", 'Single-sample tab title (falls back to language)'],
      ['language', 'string', "''", 'Language id or alias — html, php, sql, c++, c#, react…'],
      ['index', 'number', '0', 'Active sample when several slotted <pre> blocks'],
      ['theme', "'dark'|'material'|'okaidia'", 'dark', 'Token colours — dark panel (default), M3 adaptive, or okaidia alias'],
      ['show-copy', 'boolean', 'true', 'Copy icon button in the chrome'],
      ['show-download', 'boolean', 'true', 'Download icon button in the chrome'],
      ['collapsible', 'boolean', 'false', 'Faded preview + Show code'],
      ['collapsed-height', 'number', '150', 'Preview height when collapsed'],
      ['expanded', 'boolean', 'false', 'Full sample visible when collapsible'],
      ['show-toolbar', 'boolean', 'true', 'Tabs / language chrome'],
      ['code', 'string', "''", 'Source when no slot (single sample)'],
    ],
    events: [
      ['k3-copy', '{ text }', 'Copy succeeded'],
      ['k3-tab', '{ index }', 'Active sample tab changed'],
    ],
    slots: [['(default)', 'One or more <pre data-label="…"><code class="language-…">']],
    'css-parts': [
      ['shell', 'Outer layout'],
      ['header', 'Tabs chrome + actions'],
      ['panel', 'Dark rounded code surface'],
      ['tabs', 'Title k3-tabs'],
      ['actions', 'Copy / Download cluster'],
      ['copy · download', 'Icon buttons'],
      ['content', 'Highlighted pre/code'],
    ],
  },
  carousel: {
    properties: [
      [
        'layout',
        "'multi-browse'|'uncontained'|'hero'|'full-screen'",
        'multi-browse',
        'M3 layout',
      ],
      ['align', "'start'|'center'", 'start', 'Hero only'],
      ['item-width', 'number', '186', 'Preferred large width (px)'],
      ['label', 'string', "''", 'Region accessible name'],
      ['controls', 'boolean', 'false', 'Prev / next icon buttons'],
      [
        'indicators',
        "'none'|'top'|'bottom'|'left'|'right'",
        'none',
        'Page dots position',
      ],
      ['mode', "'continuous'|'loop'", 'continuous', 'End stop vs wrap'],
      ['mouse-drag', 'boolean', 'true', 'Click-drag scroll'],
      ['index', 'number', '0', 'Focal item (set to navigate)'],
    ],
    events: [
      ['k3-change-start', '{ source }', 'Before settle (cancelable)'],
      ['k3-change-end', '{ source, index }', 'After settle'],
      ['k3-change', '{ index }', 'Focal item settled'],
    ],
    slots: [['(default)', 'k3-carousel-item children']],
    'css-parts': [
      ['viewport', 'Padded clipping box'],
      ['scroller', 'Native scroll container'],
      ['controls', 'Prev / next wrapper'],
      ['indicators', 'Page dots wrapper'],
      ['dot', 'One page dot'],
    ],
    methods: [
      ['prev / next', '() => void', 'Step by one'],
      ['goTo', '(index) => void', 'Jump to item'],
    ],
  },
  coverflow: {
    properties: [
      ['label', 'string', "''", 'Region accessible name'],
      ['index', 'number', '0', 'Centred cover (set to navigate)'],
      ['mode', "'loop'|'bounded'", 'loop', 'Endless ring vs stop at the ends'],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', 'Vertical: stacked top to bottom, ↑ ↓, no reflection'],
      ['effect', "'coverflow'|'slide'", 'coverflow', 'Slide: flat row, the centred cover grows'],
      ['active-scale', 'number', '1.4', 'Slide: scale of the centred cover'],
      ['angle', 'number', '60', 'Side rotation (deg)'],
      ['gap', 'number', '0.72', 'Centre → first side cover (× width)'],
      ['spacing', 'number', '0.24', 'Between side covers (× width)'],
      ['depth', 'number', '0.62', 'Side covers depth (× width)'],
      ['visible', 'number', '4', 'Side covers per side'],
      ['no-reflection', 'boolean', 'false', 'Hide the mirror reflection'],
      ['wheel', 'boolean', 'false', 'Vertical wheel also navigates'],
      ['arrows', 'boolean', 'false', 'Previous / next buttons on the sides'],
      ['bullets', 'boolean', 'false', 'Bullets — active one 3× wider, follows the motion'],
      ['full-width', 'boolean', 'false', 'Side covers reach the container edges (top / bottom when vertical)'],
      ['lightbox', 'boolean', 'false', 'Link covers open their image in a viewer'],
    ],
    events: [
      ['k3-change', '{ index }', 'A new cover is centred'],
      ['k3-open / k3-close', '{ index }', 'Lightbox opened / closed'],
    ],
    slots: [['(default)', 'k3-coverflow-item children']],
    'css-parts': [
      ['viewport', 'Clipping, perspective, gestures'],
      ['stage', '3D stage'],
      ['arrow · arrow-prev · arrow-next', 'Side buttons'],
      ['bullets · bullet', 'Bullet row · each bullet'],
      ['lightbox · lightbox-image · lightbox-button', 'Viewer layer, image, buttons'],
    ],
    methods: [
      ['prev / next', '() => void', 'Step by one'],
      ['goTo', '(index) => void', 'Centre a cover'],
      ['open / close', '(index?) => void', 'Lightbox'],
    ],
  },
  'coverflow-item': {
    properties: [
      ['href / target / rel', 'string', "''", 'Centred cover is a link'],
      ['flip', 'boolean', 'false', 'Centred cover turns over'],
      ['flipped', 'boolean', 'false', 'Back side showing'],
      ['label', 'string', "''", 'Accessible name (else the img alt)'],
    ],
    events: [['k3-flip', '{ flipped }', 'Card turned (k3-change-start cancels)']],
    slots: [
      ['(default)', 'Front (img / video / any content)'],
      ['back', 'Back side (flip)'],
    ],
    'css-parts': [
      ['card', '3D card'],
      ['front', 'Front face (the link with href)'],
      ['back', 'Back face'],
    ],
    methods: [['toggle', '(force?) => void', 'Turn over (flip)']],
  },
  'iso-filter': {
    properties: [
      ['filter', 'string', "'*'", 'Active token (* = all)'],
      ['layout', "'masonry'|'grid'", 'masonry', 'Pack mode'],
      ['gap', 'number', '8', 'Gutter (px)'],
      ['column-width', 'number', '72', 'Target column width (masonry)'],
    ],
    methods: [
      ['setFilter', '(value) => void', 'Set filter + relayout'],
      ['refresh', '() => void', 'Re-apply filter + pack'],
    ],
    events: [['k3-filter-change', '{ filter }', 'After filter changes']],
    slots: [
      ['filters', 'Chip set / filter UI (listens to k3-change)'],
      ['(default)', 'Items with data-filter or data-category'],
    ],
    'css-parts': [
      ['toolbar', 'Filters row'],
      ['board', 'Items board'],
    ],
  },
  masonry: {
    properties: [
      ['gap', 'number', '8', 'Gutter (px)'],
      ['column-width', 'number', '180', 'Target column width'],
      ['columns', 'number', '0', 'Fixed column count (0 = auto)'],
    ],
    methods: [['layout', '() => void', 'Force re-pack']],
    slots: [['(default)', 'Tiles / cards of any height']],
    'css-parts': [['viewport', 'Positioned pack root']],
  },
  lazy: {
    properties: [
      ['trigger', "'visible'|'idle'|'interaction'|'eager'|'manual'", 'visible', 'When loading starts'],
      ['root-margin', 'string', '200px', 'Viewport margin for visible'],
      ['fallback', "'skeleton'|'indicator'|'none'", 'skeleton', 'Placeholder until ready'],
      ['animation', "'wave'|'pulse'|'none'", 'wave', 'Skeleton animation'],
      ['delay', 'number', '150', 'Indicator anti-flicker delay (ms)'],
      ['min-duration', 'number', '300', 'Min indicator display once shown (ms)'],
      ['state', "'idle'|'loading'|'ready'|'error'", 'idle', 'Reflected'],
      ['loader', '() => Promise', 'null', 'Async work after registration (JS)'],
    ],
    methods: [
      ['load', '() => Promise<void>', 'Start now (any trigger)'],
      ['retry', '() => Promise<void>', 'Try again after an error'],
    ],
    events: [
      ['k3-load-start', "{ source: 'auto' | 'api' }", 'Loading begins'],
      ['k3-load-end', '{ ok, tags }', 'Ready or failed — tags registered'],
      ['k3-error', '{ error }', 'Loader or registration failed'],
    ],
    slots: [
      ['(default)', 'Content revealed once ready'],
      ['fallback', 'Custom placeholder'],
      ['error', 'Custom error message'],
    ],
  },
  countdown: {
    properties: [
      ['time', 'number', '0', 'Duration ms (if no end-date)'],
      ['end-date', 'string', 'null', 'ISO end timestamp'],
      ['format', 'string', 'HH : mm : ss', 'Display format'],
      ['segments', 'boolean', 'false', 'Separate cells'],
      ['with-labels', 'boolean', 'false', 'Unit labels under segments'],
      ['auto-start', 'boolean', 'true', 'Start on connect'],
    ],
    events: [
      ['k3-change', '{ remaining }', 'Tick (ms left)'],
      ['k3-end', '—', 'Reached zero'],
    ],
    methods: [
      ['start / pause / reset', '() => void', 'Playback control'],
    ],
  },
  marquee: {
    properties: [
      ['mode', "'infinite'|'classic'", 'infinite', 'Seamless loop · edge-to-edge pass'],
      ['start', "'filled'|'edge'", 'filled', 'Infinite: covered at once · enters from the far edge'],
      ['direction', "'left'|'right'|'up'|'down'", 'left', 'Scroll direction (up / down need a height)'],
      ['speed', 'number', 'null', 'Px/s (MarqueeJS) — overrides duration'],
      ['duration', 'number', '20', 'Seconds per loop when speed is unset'],
      ['gap', 'number', '80', 'Px between items and copies'],
      ['separator', 'string', "''", 'Text between copies (e.g. •)'],
      ['clone-count', "'auto'|number", 'auto', 'Copies (max 15)'],
      ['pause-on-hover', 'boolean', 'false', 'Pause while hovered'],
      ['pause-on-focus', 'boolean', 'true', 'Pause while focus is inside'],
      ['pause-at-items', 'boolean', 'false', 'Dwell when each item’s start hits the near edge'],
      ['item-pause', 'number', '1.5', 'Dwell seconds when pause-at-items is on'],
      ['text-size · text-font · text-weight', 'string', "''", 'Text version: 26 · "Georgia, serif" · 700'],
      ['html', 'string', 'null', 'Untrusted HTML — sanitized (allowlist), fires k3-sanitize'],
      ['drag', 'boolean', 'false', 'Grab to move (mouse, pen, touch)'],
      ['pause-on-scroll', 'boolean', 'false', 'Pause while the page scrolls'],
      ['variant', "'plain'|'tonal'|'filled'|'outlined'", 'plain', 'Band surface (templates)'],
      ['paused · autoplay', 'boolean', 'false · true', 'Paused by API / control · start on connect'],
    ],
    methods: [
      ['start / play · pause / stop · resume · toggle', '() => void', 'Playback (stop keeps the position)'],
      ['restart', '() => void', 'Back to the starting position'],
      ['addContent · replaceContent', '(items, { html? }) => void', 'Text items, or sanitized HTML with { html: true }'],
      ['getContentList', '() => string[]', 'Text of each item (label excluded)'],
      ['recalculate', '() => void', 'Re-measure after layout changes'],
    ],
    events: [
      ['k3-pause · k3-play', '{ source }', 'Paused / resumed by the API or a control'],
      ['k3-item-pause', '{ index, offset }', 'Item dwell started (pause-at-items)'],
      ['k3-loop', '{ count }', 'A full lap was completed'],
      ['k3-sanitize', '{ removed }', 'HTML content was cleaned (what was removed)'],
    ],
    slots: [
      ['(default)', 'Items: text, links, images, chips…'],
      ['label', 'Fixed badge before the band (e.g. Live)'],
    ],
    'css-parts': [
      ['band · label', 'Surface (variant) · fixed badge'],
      ['viewport · track · set', 'Clip area · moving strip · one copy'],
    ],
  },
  firework: {
    properties: [
      ['auto-start', 'boolean', 'true', 'Start the render loop on connect'],
      ['layer', "'front'|'behind'", 'front', 'Overlay z-index front (450) or behind (−1)'],
      ['quality', '1|2|3', '2', 'Particle density'],
      ['shell', 'ShellTypeName', 'Random', 'Shell shape family'],
      ['size', 'number', '3', 'Shell size (~0–5)'],
      ['auto-launch', 'boolean', 'false', 'Random automatic salvos'],
      ['finale', 'boolean', 'false', 'Intense finale when auto-launch'],
      ['sound', 'boolean', 'false', 'Enable Web Audio (needs user gesture)'],
      [
        'sound-mode',
        "'synth'|'samples'",
        'samples',
        'Exact v1 mp3 samples (default) or synth',
      ],
      ['trails', 'boolean', 'true', 'Colored flight trails'],
      ['scale-factor', 'number', '1', 'Global zoom of the stage'],
      [
        'disable-for-reduced-motion',
        'boolean',
        'true',
        'Skip when prefers-reduced-motion',
      ],
    ],
    methods: [
      ['start / pause / reset', '() => void', 'Run · pause · clear'],
      ['launch', '(opts?) => void', 'Single shell'],
      ['launchBurst', '(n, opts?) => void', 'N shells across the sky'],
      ['celebrate', '(opts?) => void', 'Preset 2 › 3 › 2 › finale'],
      ['playSequence', '(salvos, opts?) => void', 'Custom sequence'],
      ['enableSound / disableSound', '() => void', 'Audio after gesture'],
    ],
    events: [
      ['k3-firework-start', '—', 'Loop started / resumed'],
      ['k3-firework-stop', '—', 'Paused or reset'],
      ['k3-firework-launch', '{ type, … }', 'Manual launch / burst / sequence'],
    ],
  },
  'sparkle-mouse': {
    properties: [
      ['intensity', 'number', '20', 'Trail density 0–100 %'],
      [
        'colors',
        'string[]',
        'blue-violet palette',
        'Comma list / JSON / theme roles (primary…)',
      ],
      ['size-min / size-max', 'number', '12 / 28', 'Sparkle tip-to-tip size px'],
      ['duration', 'number', '1100', 'Mean life ms'],
      ['spread', 'number', '36', 'Scatter radius around pointer path'],
      ['gravity', 'number', '0', 'Downward pull px/s² (negative = rise)'],
      ['touch', 'boolean', 'false', 'Also follow touch pointers'],
      ['disabled', 'boolean', 'false', 'Pause emission'],
      [
        'use-host-canvas',
        'boolean',
        'false',
        'Clip to host box vs fullscreen overlay',
      ],
      [
        'disable-for-reduced-motion',
        'boolean',
        'true',
        'Skip when prefers-reduced-motion',
      ],
    ],
    methods: [
      ['start / stop', '() => void', 'Follow pointer · pause'],
      ['clear', '() => void', 'Remove live sparkles'],
      ['burst', '(x, y, count?) => number', 'Spawn at viewport point'],
      ['getEngine', '() => SparkleEngine', 'Shared canvas engine'],
    ],
    events: [
      ['k3-sparkle-mouse-start', '—', 'Pointer follow began'],
      ['k3-sparkle-mouse-stop', '—', 'Pointer follow stopped'],
    ],
    'css-parts': [['canvas', 'Host canvas when use-host-canvas']],
  },
  'voice-ring': {
    properties: [
      ['size', 'number', '240', 'CSS / canvas size in px'],
      [
        'state',
        "'idle'|'listening'|'speaking'|'processing'",
        'idle',
        'Motion mode (eased)',
      ],
      [
        'emotion',
        "'positive'|'calm'|'negative'|''",
        "''",
        'Spectrum tint (empty = plain)',
      ],
      ['direction', 'number', '0', 'Lean −1…1 while level is high'],
      ['sensitivity', 'number', '0.85', 'Mic gain'],
      ['speed', 'number', '1', 'Animation speed multiplier'],
      ['rings', 'number', '6', 'Concentric spectrum ribbons'],
      ['level', 'number | () => number', '—', 'External 0…1 meter (JS)'],
      ['theme', "'auto'|'dark'|'light'", 'auto', 'Halo contrast'],
      ['auto-start', 'boolean', 'true', 'Start render loop on connect'],
      ['paused', 'boolean', 'false', 'Freeze the loop'],
    ],
    methods: [
      ['start / stop', '() => void', 'Render loop'],
      ['listen', '() => Promise<MediaStream>', 'getUserMedia + attach'],
      ['attachStream / detachStream', '(stream?) => void', 'External MediaStream'],
      ['setLevel', '(n | fn) => void', 'Drive without a mic'],
      ['teardown', '() => void', 'Stop + release audio'],
    ],
    events: [
      ['k3-voice-ring-start', '—', 'Loop started'],
      ['k3-voice-ring-stop', '—', 'Loop stopped'],
    ],
  },
  'orb-face': {
    properties: [
      ['size', 'number', '168', 'Diameter in px (clamped 40…220)'],
      [
        'pose',
        "'idle'|'listening'|'thinking'|'speaking'|'paused'|'review'|'done'|'blocked'",
        'idle',
        'Eye shape + body gesture + cue',
      ],
      ['gaze', 'boolean', 'true', 'Eyes follow the pointer (fine pointer)'],
    ],
    methods: [
      ['playTurn', '(outcome?) => void', 'Scripted listen → think → speak → outcome'],
      ['stopTurn', '() => void', 'Cancel scripted turn → idle'],
    ],
    events: [
      ['k3-orb-face-pose', '{ pose }', 'Pose changed'],
    ],
    'css-parts': [
      ['face', 'Root face host'],
      ['orb', 'Coloured sphere'],
      ['body', 'Clipped orb body'],
      ['eyes', 'SVG eyes'],
      ['cue', 'Status / waveform bubble'],
    ],
  },
  'emoji-reaction': {
    properties: [
      ['reactions', 'string | EmojiReactionItem[]', '[]', 'JSON chips: id · emoji · label · count · reacted'],
      ['size', "'sm'|'md'|'lg'", 'md', 'Chip optical size'],
      ['allow-multiple', 'boolean', 'false', 'Allow several reacted chips at once'],
      ['burst', 'boolean', 'true', 'Spawn particles on react'],
      ['burst-count', 'number', '10', 'Particle count per burst'],
      ['show-picker', 'boolean', 'false', 'Show add-reaction control'],
      ['picker-emojis', 'string | string[]', '🎉🔥…', 'JSON emoji list for the picker'],
      ['default-picker-open', 'boolean', 'false', 'Open picker on connect'],
    ],
    events: [
      ['k3-react', '{ id, reacted }', 'Chip toggled or added from picker'],
    ],
  },
  'swipe-deck': {
    properties: [
      ['items', 'string | SwipeDeckItem[]', '[]', 'JSON cards: id · title · image · body'],
      ['labels', 'string | Partial<SwipeDeckLabels>', "''", 'JSON stamp labels { left, right }'],
      ['threshold', 'number', '110', 'Swipe distance (px) to commit'],
      ['stack-size', 'number', '3', 'Visible stacked cards'],
      ['stack-offset', 'number', '14', 'Stack offset (px)'],
      ['rotation-factor', 'number', '18', 'Drag rotation intensity'],
      ['disabled', 'boolean', 'false', 'Blocks drag and keyboard'],
    ],
    methods: [
      ['reset', '() => void', 'Restore queue from items'],
    ],
    events: [
      ['k3-swipe', "{ id, direction: 'left'|'right' }", 'Front card dismissed'],
      ['k3-empty', '—', 'Active queue is empty'],
    ],
  },
  'photo-stack': {
    properties: [
      ['photos', 'string | PhotoStackPhoto[]', '[]', 'JSON photos: id · src · alt · name? · role?'],
    ],
    events: [
      ['k3-cycle', '{ order: string[] }', 'Front card moved to the back'],
    ],
  },
  'price-flow': {
    properties: [
      ['value', 'number', '0', 'Non-negative integer to display'],
      ['digits', 'number', '2', 'Digit places (1–8)'],
    ],
  },
  'power-off-slide': {
    properties: [
      ['label', 'string', 'Slide to power off', 'Shimmer track label'],
      ['duration', 'number', '2000', 'Shutting-down / reset delay (ms)'],
      ['shutting-down', 'string', 'Shutting down…', 'Copy while powered off'],
      ['disabled', 'boolean', 'false', 'Blocks drag'],
    ],
    events: [
      ['k3-power-off', '—', 'Thumb crossed the threshold'],
    ],
  },
  'music-toggle': {
    properties: [
      ['playing', 'boolean', 'false', 'Play / pause state'],
      ['default-playing', 'boolean', 'false', 'Start playing on connect'],
      ['src', 'string', "''", 'Optional audio URL'],
      ['cover', 'string', "''", 'Cover image URL'],
      ['title', 'string', "''", 'Track title'],
      ['artist', 'string', "''", 'Artist name'],
      ['bars', 'number', '24', 'Waveform bar count'],
      ['progress', 'number', '0', 'Progress 0…1'],
      ['size', 'number', '96', 'Disc diameter (px)'],
    ],
    methods: [
      ['toggle', '() => void', 'Flip play / pause'],
      ['setPlaying', '(next) => void', 'Set playing state'],
      ['seek', '(progress) => void', 'Seek 0…1'],
    ],
    events: [
      ['k3-playing-change', '{ playing }', 'Play state changed'],
      ['k3-seek', '{ progress }', 'Progress seeked (0…1)'],
    ],
  },
  'swap-panel': {
    properties: [
      ['from', 'string | SwapToken | null', 'null', 'Pay token JSON'],
      ['to', 'string | SwapToken | null', 'null', 'Receive token JSON'],
      ['amount', 'string', "''", 'Pay amount'],
      ['quote', 'string | SwapQuote | null', 'null', 'Quote JSON: output · rate · fee?'],
      ['status', "'idle'|'quoting'|'ready'|'submitting'|'error'", 'idle', 'Form status'],
      ['slippage', 'number', '—', 'Optional slippage %'],
      ['error', 'string', "''", 'Error message when status=error'],
      ['pay-label', 'string', 'You pay', 'Pay field label'],
      ['receive-label', 'string', 'You receive', 'Receive field label'],
      ['submit-label', 'string', 'Swap', 'Submit button label'],
    ],
    events: [
      ['k3-amount-change', '{ amount }', 'Amount edited'],
      ['k3-flip', '—', 'Flip control activated'],
      ['k3-select-token', "{ side: 'from'|'to' }", 'Token selector pressed'],
      ['k3-submit', '—', 'Submit pressed'],
    ],
  },
  'number-animation': {
    properties: [
      ['value', 'number', '0', 'Target count-up value'],
      ['avatars', 'string | NumberAnimationAvatar[]', '[]', 'JSON avatars: src · alt · href?'],
      ['show-avatars', 'boolean', 'true', 'Show overlapping avatar strip'],
      ['max-avatars', 'number', '5', 'Max avatars shown'],
      ['show-icon', 'boolean', 'true', 'Show star icon'],
      ['label', 'string', "''", 'Optional suffix (e.g. votes)'],
      ['src', 'string', "''", 'Optional fetch endpoint { value, avatars }'],
      ['duration', 'number', '2000', 'Count-up duration (ms)'],
    ],
    methods: [
      ['getDisplayValue', '() => number', 'Current animated value'],
    ],
    events: [
      ['k3-load', '{ value, avatars }', 'src fetch completed'],
    ],
  },
  snow: {
    properties: [
      ['auto-start', 'boolean', 'false', 'Start snowfall on connect'],
      ['snowflake-count', 'number', '150', 'Number of flakes (react-snowfall)'],
      [
        'color',
        'string',
        "''",
        'Circle fill (empty → --k3-sys-color-on-surface)',
      ],
      ['speed', '[number, number]', '[1, 3]', 'Vertical speed px/frame @60fps'],
      ['wind', '[number, number]', '[-0.5, 2]', 'Horizontal wind px/frame'],
      ['radius', '[number, number]', '[0.5, 3]', 'Flake radius px'],
      ['rotation-speed', '[number, number]', '[-1, 1]', 'Image rotation °/frame'],
      ['opacity', '[number, number]', '[1, 1]', 'Image opacity range'],
      ['change-frequency', 'number', '200', 'Frames between wind/speed retargets'],
      ['enable-3d-rotation', 'boolean', 'false', '3D tumble (circles + images)'],
      ['images', 'CanvasImageSource[]', '—', 'Custom flake images (JS property)'],
      [
        'speed-min / speed-max',
        'number',
        '—',
        'HTML helpers for speed tuple',
      ],
      ['wind-min / wind-max', 'number', '—', 'HTML helpers for wind tuple'],
      ['radius-min / radius-max', 'number', '—', 'HTML helpers for radius tuple'],
      [
        'use-host-canvas',
        'boolean',
        'false',
        'In-host canvas (parent fill) vs fullscreen overlay',
      ],
      [
        'disable-for-reduced-motion',
        'boolean',
        'true',
        'Skip animation when prefers-reduced-motion',
      ],
    ],
    methods: [
      ['start / stop / reset', '() => void', 'Run · pause · clear'],
      ['getEngine', '() => SnowEngine', 'Shared canvas engine'],
    ],
    events: [
      ['k3-snow-start', '—', 'Snowfall began'],
      ['k3-snow-stop', '—', 'Snowfall stopped or reset'],
    ],
    'css-parts': [['canvas', 'Host canvas when use-host-canvas']],
  },
  'text-bounce': {
    properties: [
      ['text', 'string', 'HELLO WORLD', 'String to split into characters'],
      ['loop', 'boolean', 'false', 'Replay forever'],
      ['loop-delay', 'number', '1000', 'Pause between loops (ms)'],
      ['stagger', 'number', '50', 'Delay between characters (ms)'],
      ['autoplay', 'boolean', 'true', 'Play on connect / when text changes'],
    ],
    methods: [
      ['play / stop / restart', '() => void', 'WAAPI control'],
    ],
  },
  'text-scramble': {
    properties: [
      ['text', 'string', '(blurb)', 'Target string to reveal'],
      [
        'chars',
        "'default'|'braille'|'blocks'|'numbers'|string",
        'default',
        'Noise set (presets or literal / a-z ranges)',
      ],
      ['from', "'left'|'center'|'right'|'random'", 'left', 'Reveal wave origin'],
      ['loop', 'boolean', 'false', 'Replay after loop-delay'],
      ['loop-delay', 'number', '2000', 'Pause between loops (ms)'],
      ['reveal-rate · settle-rate', 'number', '55 · 28', 'Reveal / settle pacing'],
      ['autoplay', 'boolean', 'true', 'Play on connect'],
    ],
    methods: [
      ['play', '(text?) => Promise<void>', 'Scramble toward text (or current)'],
      ['stop / restart', '() => void', 'Cancel or replay'],
    ],
  },
  'icons-burst': {
    properties: [
      ['trigger', "'hover'|'click'|'both'", 'hover', 'When to spawn particles'],
      ['continuous', 'boolean', 'true', 'Keep pulsing at the pointer while hovered'],
      ['block', 'boolean', 'false', 'Block host for cards / full-width targets'],
      ['clip', 'boolean', 'false', 'Keep flight inside the target (soft fade, no hard cut)'],
      ['icon', "'heart'|'star'|'like'", 'heart', 'Particle glyph'],
      ['count', 'number', '10', 'Particles per burst'],
      ['color', 'string', "''", 'Accent (also --k3-icons-burst-color)'],
      [
        '--k3-icons-burst-particle-size',
        'CSS length',
        '1.25rem',
        'Base particle size (likes / hearts / stars)',
      ],
    ],
    methods: [['burst', '(count?) => void', 'Fire at last pointer (or centre)']],
    slots: [['(default)', 'Any target surface (button, card, h1, p, …)']],
  },
  halftone: {
    properties: [
      ['mode', "'auto'|'print'|'overlay'", 'auto', 'print for images, overlay otherwise'],
      ['preset', "'poster'|'cmyk'|'riso'|'mono'", 'poster', 'Ink set (print)'],
      ['inks', 'JSON', "''", 'Custom inks [{color, angle, channel, offset}]'],
      ['shape', "'circle'|'ellipse'|'square'|'line'", 'circle', 'Dot shape (print)'],
      ['size', 'number', '10', 'Screen pitch (CSS px)'],
      ['contrast · black · dot-gain', 'number', '1.25 · 0.9 · 0', 'Tones · black generation · ink spread'],
      ['angle · misregistration', 'number', '0 · 1', 'Screen rotation · plate offset'],
      ['paper · grain · roughness', 'string · number', 'cream · 0.12 · 0', 'Stock (print)'],
      ['ink-opacity', 'number', '1', 'Ink opacity (print)'],
      ['src · alt', 'string', "''", 'Image without slot · accessible name'],
      ['intensity · color', 'number · string', '0.55 · #0a0a0a', 'Overlay opacity · dot / mono ink colour'],
      ['tone', "'dark'|'light'", 'dark', 'Ink on paper · light ink on dark stock'],
      ['animated · duration', 'boolean · number', 'false · 12000', 'Drifting register / grid (ms)'],
    ],
    methods: [
      ['toBlob', '(type?, width?) => Promise<Blob>', 'Composited print'],
      ['download', '(filename?) => Promise<void>', 'Save as PNG / JPEG'],
      ['refresh', '() => void', 'Re-print (e.g. after drawing into a slotted canvas)'],
    ],
    events: [
      ['k3-render', '{ mode, width, height, dots, ms }', 'After each print'],
      ['k3-error', "{ reason: 'load'|'cross-origin'|'canvas' }", 'Falls back to the overlay'],
    ],
    slots: [['(default)', '<img> / <canvas> / <video> to print, or any content (overlay)']],
    'css-parts': [
      ['print', 'Paper + ink plates'],
      ['screen', 'Overlay dot screen'],
    ],
  },
  'card-holo': {
    properties: [
      ['effect', "'prism'|'none'|string", 'prism', 'Built-in foil; 13 more with k3ui/holo-effects.css (GPL-3.0)'],
      [
        'effect (add-on)',
        "'holo'|'reverse'|'cosmos'|'rainbow'|'rainbow-alt'|'secret'|'v'|'vmax'|'vstar'|'full-art'|'shiny'|'radiant'|'full-art-wave'",
        '—',
        'Foils of k3ui/holo-effects.css',
      ],
      ['max-rotate', 'number', '15', 'Maximum tilt (deg), 0 = flat'],
      ['reset-delay', 'number', '250', 'Delay before settling back (ms)'],
      ['motion-range', 'number', '20', 'Device tilt reaching the card edge (deg)'],
    ],
    methods: [
      ['enableMotion', '() => Promise<boolean>', 'Follow the device tilt (call from a tap)'],
      ['disableMotion', '() => void', 'Back to pointer / touch'],
      ['motionActive', 'boolean (get)', 'Device tilt drives the card'],
    ],
    slots: [['(default)', 'Card artwork (<img>, <picture>, <svg>…)']],
    'css-parts': [
      ['card', 'Tilted card, clips the light layers'],
      ['shine', 'Foil layer (::before / ::after free for effects)'],
      ['glare', 'Light reflection'],
    ],
  },
  'card-lenticular': {
    properties: [
      ['axis', "'x'|'y'", 'x', 'Views change left → right or top → bottom'],
      ['rest-frame', 'number', '0', 'View shown at rest'],
      ['transition', 'number', '0.5', 'Switch width, 0 sharp … 1 gradual'],
      ['max-rotate', 'number', '12', 'Maximum tilt (deg), 0 = flat'],
      ['reset-delay', 'number', '400', 'Delay before the rest view (ms)'],
      ['motion-range', 'number', '20', 'Device tilt to the last view (deg)'],
      ['keyboard', 'boolean', 'true', 'Arrow / Home / End keys ("false" to turn off)'],
    ],
    methods: [
      ['show', '(index) => void', 'Go to a view and stay there'],
      ['enableMotion', '() => Promise<boolean>', 'Follow the device tilt (call from a tap)'],
      ['disableMotion', '() => void', 'Back to pointer / touch / keys'],
      ['index', 'number (get)', 'Most visible view'],
    ],
    events: [['k3-change', '{ index, label }', 'The most visible view changed']],
    slots: [['(default)', 'Views, first to last — each child gets slot="frame-N"']],
    'css-parts': [
      ['card', 'Tilted card'],
      ['frame', 'Wrapper of each view'],
      ['lens', 'Plastic ridges'],
    ],
  },
  'card-scratch': {
    properties: [
      ['type', "'line'|'circle'|'spray'|'brush'", 'line', 'Erase style'],
      ['radius', 'number', '30', 'Line width · circle radius · spray diameter (px)'],
      ['spray-points · spray-dot-size', 'number', '30 · 4', 'Spray dots per step · dot size (px)'],
      ['brush', 'string', "''", 'Brush image URL (empty = built-in)'],
      ['cover', "'silver'|'gold'|URL", 'silver', 'Scratch layer'],
      ['label', 'string', 'Scratch here', 'Engraved text (localized; "" = none)'],
      ['reveal-at', 'number', '50', 'Share (%) revealing the rest on release'],
      ['reveal-duration', 'number', '0', 'Final fade (ms), 0 = at once'],
      ['revealed', 'boolean', 'false', 'Everything revealed — set to reveal'],
    ],
    methods: [
      ['reveal', '() => void', 'Reveal everything'],
      ['reset', '() => void', 'Put an intact cover back'],
      ['percent', 'number (get)', 'Scratched share, 0 … 100'],
    ],
    events: [
      ['k3-scratch', '{ percent }', 'While scratching, and on reset'],
      ['k3-reveal', '{ percent: 100 }', 'Once, when everything is revealed'],
      ['k3-error', "{ reason: 'cover'|'brush' }", 'Image not loaded (silver / built-in brush used)'],
    ],
    slots: [['(default)', 'Content to reveal']],
    'css-parts': [
      ['content', 'Revealed content'],
      ['cover', 'Scratch layer (canvas)'],
      ['reveal', 'Keyboard “Reveal all” button'],
    ],
  },
  'charts-bar': {
    properties: [
      ['type', "'bar'|…", 'bar', 'Chart type (bar on this page)'],
      ['data', 'ChartData', '{}', 'labels + datasets'],
      ['options', 'ChartOptions', 'null', 'Merged over K3 theme defaults'],
      ['height', 'number', '280', 'Frame height (CSS px); unset → --k3-chart-height'],
      ['update-mode', 'UpdateMode', 'default', 'Update mode on data / options change'],
      ['label', 'string', "''", 'aria-label override'],
    ],
    methods: [
      ['getChart', '() => Chart|null', 'Underlying chart instance'],
      ['refresh', '(mode?) => void', 'Force a chart update'],
      ['toBase64Image', '(type?, quality?) => string', 'PNG / JPEG data URL'],
    ],
    'css-parts': [
      ['frame', 'Sized chart frame'],
      ['canvas', 'Chart canvas'],
    ],
  },
  'charts-line': {
    properties: [
      ['type', "'line'|…", 'line', 'Chart type (line on this page)'],
      ['data', 'ChartData', '{}', 'labels + datasets (fill / tension supported)'],
      ['options', 'ChartOptions', 'null', 'Merged over K3 theme defaults'],
      ['height', 'number', '280', 'Frame height (CSS px); unset → --k3-chart-height'],
    ],
    methods: [
      ['getChart / refresh / toBase64Image', '—', 'Same as Bar charts'],
    ],
    'css-parts': [
      ['frame', 'Sized chart frame'],
      ['canvas', 'Chart canvas'],
    ],
  },
  'charts-other': {
    properties: [
      [
        'type',
        "'pie'|'doughnut'|'radar'|'polarArea'|'bubble'|'scatter'",
        'pie',
        'Non bar/line chart types',
      ],
      ['data', 'ChartData', '{}', 'Type-specific datasets'],
      ['options', 'ChartOptions', 'null', 'Merged over K3 theme defaults'],
      ['height', 'number', '280', 'Frame height (CSS px); unset → --k3-chart-height'],
    ],
    methods: [
      ['getChart / refresh / toBase64Image', '—', 'Same as Bar charts'],
    ],
    'css-parts': [
      ['frame', 'Sized chart frame'],
      ['canvas', 'Chart canvas'],
    ],
  },
  breadcrumb: {
    properties: [
      ['items', 'BreadcrumbItem[]', '[]', 'Trail JSON'],
      ['variant', "'plain'|'tonal'|'filled'", 'plain', 'Crumb chrome'],
      ['separator', "'chevron'|'slash'|'dot'|'arrow'", 'chevron', 'Divider style'],
      ['size', "'sm'|'md'|'lg'", 'md', 'Type scale'],
      ['show-icons', 'boolean', 'true', 'Leading icons'],
      ['collapse-after', 'number', 'null', 'Collapse middle crumbs'],
    ],
    events: [['k3-select', '{ item, index }', 'Crumb activated']],
  },
  toc: {
    properties: [
      ['items', 'TocItem[]', '[]', 'Section links JSON'],
      ['sticky', 'boolean', 'true', 'Pin to scrollport top'],
      ['scroll-root', 'string', "''", 'Scrollport selector'],
      [
        'scroll-offset',
        'number',
        '0',
        'Anchor scroll clearance (px); or CSS --k3-toc-scroll-offset',
      ],
      ['label', 'string', "''", 'Eyebrow (i18n toc.label)'],
      ['aria-label', 'string', "''", 'Nav landmark name'],
    ],
    events: [['k3-select', '{ item, index }', 'Entry activated']],
    'css-parts': [
      ['container', 'Surface panel'],
      ['label', 'Eyebrow'],
      ['list', 'Scrollable link list'],
      ['item', 'Each anchor'],
    ],
  },
  pagination: {
    properties: [
      ['page', 'number', '1', 'Current page (1-based)'],
      ['count', 'number', '10', 'Total pages'],
      ['sibling-count', 'number', '1', 'Neighbors around current'],
      ['show-first', 'boolean', 'true', 'First button'],
      ['show-last', 'boolean', 'true', 'Last button'],
      ['show-prev', 'boolean', 'true', 'Previous button'],
      ['show-next', 'boolean', 'true', 'Next button'],
      ['disabled', 'boolean', 'false', 'Non-interactive'],
    ],
    events: [['k3-change', '{ page }', 'Page changed']],
    methods: [['goTo', '(page) => void', 'Navigate if in range']],
  },
  'pagination-alpha': {
    properties: [
      ['items', 'string[]', '[]', 'Labels for counts'],
      ['active-letter', 'string', 'A', 'Highlighted letter'],
      ['size', "'sm'|'md'|'lg'", 'md', 'Hit target scale'],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', 'Layout'],
      ['show-count', 'boolean', 'true', 'Per-letter counts'],
      ['show-disabled', 'boolean', 'true', 'Show zero-count letters'],
    ],
    events: [['k3-select', '{ letter }', 'Letter chosen']],
  },
  'index-list': {
    properties: [
      ['items', 'IndexListItem[]', '[]', 'Directory rows (or setItems)'],
      ['show-rail', 'boolean', 'true', 'A–Z scrub rail'],
      ['sticky-headers', 'boolean', 'true', 'Pin section titles'],
      ['rail-scrub', 'boolean', 'true', 'Drag on rail'],
      ['hide-empty-keys', 'boolean', 'true', 'Omit empty rail keys'],
      ['haptic', 'boolean', 'true', 'Selection tick per rail index (if enabled)'],
      ['sticky-offset', 'number', '0', 'Sticky top offset (px)'],
      ['locale', 'string', 'fr-FR', 'Uppercase / collator locale'],
    ],
    events: [['k3-section-change', '{ key }', 'Active section']],
    methods: [
      ['setItems', '(items) => void', 'Replace directory data'],
      ['scrollToKey', '(key, fromUser?) => void', 'Scroll to section'],
      ['getActiveKey', '() => string | null', 'Current section key'],
      ['refresh', '() => void', 'Rescan slotted rows'],
    ],
  },
  'scroll-to-top': {
    properties: [
      [
        'variant',
        "'primary'|'secondary'|'tertiary'|'surface'",
        'primary',
        'Same roles as k3-fab-menu trigger',
      ],
      ['threshold', 'number', '80', 'Show after scrollY > threshold'],
      ['size', 'number', '56', 'FAB diameter'],
      ['show-progress', 'boolean', 'true', 'SVG progress ring'],
      ['scroll-container', 'string', '—', 'CSS selector · empty = window'],
      ['icon', 'string', 'keyboard_arrow_up', 'Inner glyph'],
      ['scroll-duration', 'number', '450', 'Smooth scroll ms'],
    ],
    events: [['k3-scroll-top', '—', 'Scroll animation finished']],
    methods: [['scrollToTop', '() => void', 'Scroll active root to top']],
  },
  'buttons-menu': {
    properties: [
      ['label', 'string', 'Menu', 'Trigger label'],
      ['variant', "'filled'|'tonal'|'outlined'|'text'|'elevated'", 'filled', 'Trigger style'],
      ['size', "'xs'|'sm'|'md'|'lg'", 'sm', 'Height'],
      ['align', "'start'|'end'", 'start', 'Menu align'],
      ['open', 'boolean', 'false', 'Menu open'],
      ['disabled', 'boolean', 'false', 'Disables trigger'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open menu'],
      ['hide', "(source?) => Promise<boolean>", 'Close menu'],
    ],
    slots: [['(default)', 'k3-menu-item children']],
  },
  'buttons-pill': {
    properties: [
      [
        'layout',
        "'vertical'|'horizontal'",
        'vertical',
        'Icon pill + label below · or icon+label row pill',
      ],
      ['selected', 'boolean', 'false', 'Active indicator (secondary-container)'],
      ['menu-open', 'boolean', 'false', 'Keep hover pill while a flyout is open'],
      ['stretch', 'boolean', 'false', 'Full-width host (rail expanded rows)'],
      ['icon', 'string', "''", 'Material Symbols ligature (or slot=icon)'],
      ['label', 'string', "''", 'Visible label'],
      ['href', 'string', "''", 'Optional link — renders <a>'],
      ['disabled', 'boolean', 'false', 'Disables'],
    ],
    events: [
      ['k3-activate', 'href, label, selected', 'Activated (click)'],
      ['k3-press-start / k3-press-end', '—', 'Lifecycle around press'],
    ],
    slots: [
      ['(default)', 'Extra label content'],
      ['icon', 'Custom icon when icon attribute empty'],
    ],
  },
  'text-field': TEXT_FIELD_API,
  textarea: {
    properties: [
      ['label', 'string', "''", 'Floating / static label'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', "''", 'Text'],
      ['placeholder', 'string', "''", 'Placeholder (hidden until floated)'],
      ['variant', "'filled'|'outlined'|'standard'", 'filled', 'Chrome'],
      ['multiline', 'boolean', 'true', 'Locked on (extends text-field)'],
      ['rows', 'number', '4', 'Visible rows'],
      ['supporting-text', 'string', "''", 'Helper under field'],
      ['error', 'string', "''", 'Error — replaces supporting + error colors'],
      ['prefix-text', 'string', "''", 'Affix before value'],
      ['suffix-text', 'string', "''", 'Affix after value'],
      ['max-length', 'number', 'null', 'Limit + character counter'],
      ['clearable', 'boolean', 'false', 'Trailing clear when value non-empty'],
      ['disabled', 'boolean', 'false', 'Disables'],
      ['readonly', 'boolean', 'false', 'Read-only'],
      ['required', 'boolean', 'false', 'Required'],
      ['no-form', 'boolean', 'false', 'Skip ElementInternals form value'],
    ],
    events: [
      ['k3-input', '{ value }', 'Each keystroke'],
      ['k3-change', '{ value }', 'Commit'],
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
      ['input', 'Native textarea'],
      ['supporting', 'Helper / error row'],
      ['counter', 'n/max'],
    ],
  },
  'field-group': {
    properties: [
      ['label', 'string', "''", 'Legend (cuts top border)'],
      ['supporting-text', 'string', "''", 'Helper under group'],
      ['error', 'string', "''", 'Error — replaces supporting + error chrome'],
      ['disabled', 'boolean', 'false', 'Disables fieldset + known children'],
    ],
    events: { na: 'No custom events — children emit their own' },
    slots: [['(default)', 'k3-text-field · k3-select · k3-checkbox · …']],
    'css-parts': [
      ['fieldset', 'Fieldset shell'],
      ['legend', 'Legend label'],
      ['body', 'Stacked content'],
      ['supporting', 'Helper / error'],
    ],
  },
  'form-field': {
    properties: [
      ['label', 'string', "''", 'External label above the control'],
      ['supporting-text', 'string', "''", 'Helper under the control'],
      ['error', 'string', "''", 'Error — replaces supporting + error chrome'],
      ['disabled', 'boolean', 'false', 'Disables host + pointer events'],
    ],
    events: { na: 'No custom events — slotted control emits its own' },
    slots: [['(default)', 'One control (k3-text-field · k3-checkbox · k3-switch · …)']],
    'css-parts': [
      ['label', 'External label'],
      ['control', 'Slot wrapper'],
      ['supporting', 'Helper / error'],
    ],
  },
  'pin-field': {
    properties: [
      ['label', 'string', "''", 'Static label above cells'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', "''", 'Joined code'],
      ['length', 'number', '6', 'Cell count (2–12)'],
      ['charset', "'numeric'|'alpha'|'alphanumeric'", 'numeric', 'Allowed characters'],
      ['mask', 'boolean', 'false', 'Show bullets'],
      ['group-size', 'number', '0', 'Separator every N cells'],
      ['separator', 'string', "'–'", 'Between groups'],
      ['variant', "'filled'|'outlined'|'standard'", 'outlined', 'Cell chrome'],
      ['supporting-text', 'string', "''", 'Helper'],
      ['error', 'string', "''", 'Error message (red borders)'],
      ['success-text', 'string', "''", 'Success helper (with success())'],
      ['disabled', 'boolean', 'false', 'Disables'],
      ['readonly', 'boolean', 'false', 'Read-only cells'],
      ['required', 'boolean', 'false', 'Required'],
      ['autocomplete', "'one-time-code'|'off'|''", 'one-time-code', 'Native autocomplete'],
    ],
    methods: [
      ['success', '(message?: string) => void', 'Mark PIN correct — green borders'],
      ['clearSuccess', '() => void', 'Clear success chrome'],
    ],
    events: [
      ['k3-input', '{ value }', 'Each change'],
      ['k3-change', '{ value }', 'Commit'],
      ['k3-complete', '{ value }', 'All cells filled'],
      ['k3-success', '{ value, message }', 'After success()'],
    ],
    slots: { na: 'No slots — cells are generated' },
    'css-parts': [
      ['label', 'Static label'],
      ['row', 'Cell row'],
      ['cell', 'Single character input'],
      ['supporting', 'Helper / error / success'],
    ],
  },
  select: {
    properties: [
      ['label', 'string', "''", 'Passed to k3-text-field trigger'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', "''", 'Selected option value'],
      ['variant', "'outlined'|'filled'|'standard'", 'outlined', 'Trigger = text-field chrome'],
      ['placeholder', 'string', "''", 'Empty-state text'],
      ['supporting-text', 'string', "''", 'Helper under trigger'],
      ['disabled', 'boolean', 'false', 'Disables control'],
      ['required', 'boolean', 'false', 'Required'],
      ['error', 'string', "''", 'Supporting error text'],
      ['open', 'boolean', 'false', 'Menu open (reflect)'],
    ],
    methods: [
      ['syncSelection', '() => void', 'Re-sync checks from value'],
      ['show', '() => Promise<boolean>', 'Open menu'],
      ['hide', '(source?) => Promise<boolean>', 'Close menu'],
    ],
    events: [['k3-change', '{ value }', 'Selection changed']],
    slots: [['(default)', 'k3-menu-item options']],
    'css-parts': [
      ['container', 'k3-text-field trigger'],
      ['menu', 'Dropdown panel'],
      ['trailing-icon', 'Chevron'],
    ],
  },
  checkbox: {
    properties: [
      ['checked', 'boolean', 'false', 'Checked'],
      ['indeterminate', 'boolean', 'false', 'Mixed'],
      ['disabled', 'boolean', 'false', 'Disables'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', 'on', 'Form value'],
    ],
    events: [['k3-change', 'checked', 'Toggled']],
  },
  radio: {
    properties: [
      ['checked', 'boolean', 'false', 'Selected'],
      ['disabled', 'boolean', 'false', 'Disables'],
      ['name', 'string', "''", 'Group name'],
      ['value', 'string', "''", 'Option value'],
    ],
    events: [['k3-change', 'checked', 'Selected']],
  },
  switch: {
    properties: [
      ['selected', 'boolean', 'false', 'On'],
      ['disabled', 'boolean', 'false', 'Disables'],
      ['icons', 'boolean', 'false', 'Handle glyphs — close (off) / check (on)'],
      ['variant', "'' | 'status'", "''", 'status → red off / green on'],
      ['name', 'string', "''", 'Form name'],
      ['value', 'string', 'on', 'Form value'],
      ['accessibleLabel', 'string', "''", 'Accessible name (attr aria-label)'],
    ],
    events: [['k3-change', 'selected', 'Toggled']],
  },
  chip: {
    properties: [
      [
        'variant',
        "'assist'|'filter'|'input'|'suggestion'|''",
        "''",
        'input → clear; filter → check when selected',
      ],
      ['selected', 'boolean', 'false', 'Selected / filter'],
      ['elevated', 'boolean', 'false', 'Elevation 1 (not input)'],
      ['removable', 'boolean', 'false', 'Trailing close (also on when variant=input)'],
      ['disabled', 'boolean', 'false', 'Disables'],
      [
        'disabled-interactive',
        'boolean',
        'false',
        'Disabled but focusable',
      ],
      ['dragged', 'boolean', 'false', 'M3 dragged affordance'],
      [
        'drag-handle',
        'boolean',
        'false',
        'Leading ⋮⋮ grip (auto on chip-set sortable)',
      ],
      ['value', 'string', "''", 'Id for chip-set'],
      [
        'status',
        "'available'|…|'warning'|''",
        "''",
        'Static pill — table + forced tones',
      ],
      ['has-icon', 'boolean', 'false', 'Leading icon 18 / filter check'],
      ['has-avatar', 'boolean', 'false', 'Leading avatar 24 (input)'],
      ['has-trailing', 'boolean', 'false', 'Trailing icon slotted'],
    ],
    events: [
      ['k3-change', 'selected, value', 'Toggled (filter) / activated'],
      ['k3-remove', 'value', 'Remove / Backspace / Delete'],
      ['k3-trailing-click', 'value', 'Filter trailing menu button'],
    ],
    slots: [
      ['(default)', 'Label text'],
      ['icon', 'Leading icon (18)'],
      ['avatar', 'Leading avatar (24 · input)'],
      ['trailing', 'Trailing icon (filter → menu button)'],
    ],
    methods: { na: 'No public methods on k3-chip — use k3-chip-set.selectedValues()' },
    /* chip-set host attrs (documented on Chips page) */
    options: [
      [
        'k3-chip-set selection',
        "'multi'|'single'|'none'",
        'multi',
        'Selection model',
      ],
      ['k3-chip-set label', 'string', "''", 'aria-label on group'],
      [
        'k3-chip-set sortable',
        'boolean',
        'false',
        'Reorder chips via drag (attachSortable)',
      ],
      [
        'k3-chip-set › k3-reorder',
        'CustomEvent',
        '—',
        '{ from, to, item, values } after drop',
      ],
    ],
  },
  slider: {
    properties: [
      ['variant', "'standard'|'centered'|'range'", 'standard', 'Range = horizontal only (M3)'],
      ['size', "'xs'|'sm'|'md'|'lg'|'xl'", 'xs', 'Track / handle scale'],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', 'Vertical default: min at bottom'],
      ['top-to-bottom', 'boolean', 'false', 'Vertical only — min at top'],
      ['color', "'primary'|'secondary'|'tertiary'|'error'", 'primary', 'Active / handle role'],
      ['value', 'number', '0', 'Standard / centered value'],
      ['value-start', 'number', '0', 'Range start handle'],
      ['value-end', 'number', '100', 'Range end handle'],
      ['min', 'number', '0', 'Lower bound'],
      ['max', 'number', '100', 'Upper bound'],
      ['step', 'number', '1', 'Snap increment'],
      ['name', 'string', "''", 'Form name'],
      ['stops', 'boolean', 'false', 'Discrete stop indicators'],
      ['stop-labels', 'string', "''", 'Comma labels aligned to stops'],
      ['value-indicator', 'boolean', 'false', 'Bubble while dragging'],
      ['inset-icon', 'boolean', 'false', 'Icon in track (standard · md+)'],
      ['label', 'string', "''", 'Visible + a11y label'],
      ['for', 'string', "''", 'Linked input id'],
      ['for-start', 'string', "''", 'Linked start field id (range)'],
      ['for-end', 'string', "''", 'Linked end field id (range)'],
      ['disabled', 'boolean', 'false', 'Track 12% · active/handle 38% on-surface'],
    ],
    slots: [
      ['label-icon', 'Leading icon in the label row (optional)'],
      ['icon', 'Inset icon in the track (standard · md+)'],
      [
        'icon-min',
        'Alternate inset glyph at min (any icon — volume_off, mic_off, wifi_off, …)',
      ],
      ['start', 'Addon toward min (−); vertical → bottom (or top if top-to-bottom)'],
      ['end', 'Addon toward max (+)'],
    ],
    events: [
      ['k3-input', '{ value [, valueStart, valueEnd] }', 'Live updates'],
      ['k3-change', '{ value [, valueStart, valueEnd] }', 'Commit on pointer up'],
    ],
    'css-parts': [
      ['root', 'Host layout'],
      ['rail', 'start · stack · end'],
      ['stack', 'label + area (4dp gap)'],
      ['label / label-icon', 'Label row (−90° when vertical)'],
      ['start / end', 'Addon wrappers'],
      ['area', 'Interactive track hit target'],
      ['track', 'Track container'],
      ['active / inactive', 'Track segments'],
      ['handle', 'Bar handle(s) + k3-focus-ring'],
      ['stop / end-stop / stop-label', 'Stops + optional tick labels'],
      ['inset-icon', 'Optional track icon'],
      ['value-indicator', 'Drag bubble'],
    ],
  },
  'mood-calendar': {
    properties: [
      ['year', 'number', 'current', 'Active year tab'],
      ['years', 'number[]', 'n−1 · current', 'Year tabs (property)'],
      ['entries', 'MoodEntry[]', 'null', 'App data; null + demo → generated'],
      ['legend', 'MoodMeta[]', 'DEFAULT_MOOD_LEGEND', 'Colors + labels (property)'],
      ['demo', 'boolean', 'true', 'Generate fake year when entries empty'],
    ],
    events: [
      ['k3-change', '{ date, entry }', 'Day selected → opens k3-dialog'],
      ['k3-year-change', '{ year }', 'Year tab changed'],
      ['k3-filter-change', '{ mood }', 'Legend filter (null = clear)'],
    ],
  },
  'date-picker': {
    properties: [
      ['value', 'string', "''", 'yyyy-MM-dd'],
      ['for', 'string', "''", 'Single date, or one-field range (Du/Au)'],
      ['for-start', 'string', "''", 'Range start field id'],
      ['for-end', 'string', "''", 'Range end field id'],
      ['variant', "'docked'|'modal'|'auto'", 'docked', 'Single date only — range always modal'],
      ['range', 'boolean', 'false', 'Modal range · scroll months · OK needs both ends'],
      ['range-start', 'string', "''", 'Range start (yyyy-MM-dd)'],
      ['range-end', 'string', "''", 'Range end (yyyy-MM-dd)'],
      ['layout', "'paged'|'scroll'|'auto'", 'auto', 'auto → scroll when range'],
      ['months', 'number', '1', 'Paged panes / scroll viewport hint'],
      ['min-date', 'string', "''", 'Selectable lower bound'],
      ['max-date', 'string', "''", 'Selectable upper bound'],
      ['start-view', "'month'|'year'|'multi-year'", 'month', 'Initial calendar view'],
      ['start-at', 'string', "''", 'Initial visible month/year'],
      ['clearable', 'boolean', 'false', 'Show Clear action'],
      ['disabled', 'boolean', 'false', 'Blocks open'],
      ['label', 'string', "''", 'Dialog title'],
      ['open', 'boolean', 'false', 'Open state'],
      ['blackoutDates', '(d) => boolean', '—', 'JS predicate — blocked days'],
      ['specialDates', '(d) => boolean', '—', 'JS predicate — highlighted days'],
    ],
    events: [
      ['k3-input', '{ value, date, rangeStart, rangeEnd }', 'Draft changes'],
      ['k3-change', '{ value, date, rangeStart, rangeEnd }', 'Confirmed with OK'],
      ['k3-open-start', 'LifecycleDetail', 'Open begin'],
      ['k3-open-end', 'LifecycleDetail', 'Open end'],
      ['k3-close-start', 'LifecycleDetail', 'Close begin'],
      ['k3-close-end', 'LifecycleDetail', 'Close end'],
    ],
    methods: [
      ['show', '(anchor?) => Promise<boolean>', 'Open the picker'],
      ['hide', '(commit?) => Promise<boolean>', 'Close; commit writes value'],
      ['toggle', '(anchor?) => Promise<boolean>', 'Toggle open state'],
    ],
    'css-parts': [['surface', 'Dialog / popover surface']],
  },
  'time-picker': {
    properties: [
      ['value', 'string', "''", 'HH:mm or HH:mm:ss'],
      ['for', 'string', "''", 'Id of field to sync on OK'],
      ['variant', "'docked'|'modal'|'auto'", 'docked', 'Docked anchors to `for` field'],
      ['mode', "'dial'|'input'|'auto'", 'dial', 'Default selection mode'],
      ['format', "'12'|'24'|'auto'", '12', 'Hour cycle'],
      ['orientation', "'vertical'|'horizontal'|'auto'", 'vertical', 'Dial layout only'],
      ['min-time', 'string', "''", 'Earliest selectable time'],
      ['max-time', 'string', "''", 'Latest selectable time'],
      ['show-seconds', 'boolean', 'false', 'Show seconds segment'],
      ['minute-step', 'number', '1', 'Snap minutes on dial / keyboard'],
      ['second-step', 'number', '1', 'Snap seconds when shown'],
      ['disabled', 'boolean', 'false', 'Blocks open and interaction'],
      ['hide-mode-toggle', 'boolean', 'false', 'Hide dial/keyboard toggle'],
      ['hide-format-toggle', 'boolean', 'false', 'Hide 12h/24h icon toggle'],
      ['open', 'boolean', 'false', 'Open state (reflect)'],
      ['blackoutTimes', '(t) => boolean', '—', 'JS predicate — blocked times'],
    ],
    events: [
      ['k3-input', '{ value, hour, minute, second }', 'Draft changes (live)'],
      ['k3-change', '{ value, hour, minute, second }', 'Confirmed with OK'],
      ['k3-open-start / k3-open-end', 'LifecycleDetail', 'Open'],
      ['k3-close-start / k3-close-end', 'LifecycleDetail', 'Close'],
    ],
    methods: [
      ['show(anchor?)', 'Promise<boolean>', 'Open the picker'],
      ['hide(commit?)', 'Promise<boolean>', 'Close; commit=true writes value'],
      ['toggle(anchor?)', 'Promise<boolean>', 'Toggle open state'],
    ],
    'css-parts': [['surface', 'Dialog / popover surface']],
  },
  progress: {
    properties: [
      ['variant', "'linear'|'circular'", 'linear', 'Bar or ring'],
      ['value', 'number', '0', '0–1 determinate'],
      ['max', 'number', '1', 'Denominator for value'],
      ['indeterminate', 'boolean', 'false', 'Indeterminate'],
      ['shape', "'flat'|'wavy'", 'flat', 'Track paint (wavy = Material 3 Expressive squiggly)'],
      ['wavy', 'boolean', 'false', 'Alias — sets shape=wavy'],
      ['wave-length', 'number', '0', 'Wavelength dp (0 = 40 linear · 15 circular)'],
      ['wave-height', 'number', '0', 'Amplitude dp (0 = 3 linear · 1.6 circular)'],
      ['wave-speed', 'number', '33', 'Travel speed dp/s (0 = still)'],
      ['wave-direction', "'forward'|'reverse'", 'forward', 'Wave travel direction'],
      ['track-thickness', 'number', '0', 'Track stroke dp (0 = same as thickness)'],
      ['incremental', 'boolean', 'false', 'Grow amplitude with progress'],
      ['interactive', 'boolean', 'false', 'Linear determinate seek'],
      ['layout', "'default'|'top'|'bottom'", 'default', 'Linear chrome (label/value vs bar)'],
      ['show-percent', 'boolean', 'false', 'Show trailing value %'],
      [
        'percent-position',
        "'inside'|'below'|'trailing'",
        'inside',
        'Circular: inside ring (default) or below',
      ],
      ['label', 'string', "''", 'Leading caption (or slot=leading)'],
      ['supporting-text', 'string', "''", 'Under chrome (or slot=supporting)'],
      [
        'show-stop',
        'boolean',
        'true',
        'Linear determinate end stop (default on; show-stop="false" to hide)',
      ],
      ['thickness', 'number', '4', 'Stroke dp (track + active)'],
      ['size', 'number', '0', 'Circular diameter dp (0 = 40 / 48 wavy)'],
    ],
    events: [
      ['k3-input', '{ value }', 'While seeking (interactive)'],
      ['k3-change', '{ value }', 'Seek commit (interactive)'],
    ],
    slots: [
      ['leading', 'Label ± icon'],
      ['trailing', 'Value % (default from show-percent)'],
      ['supporting', 'Optional text under everything'],
    ],
  },
  loading: {
    properties: [
      ['contained', 'boolean', 'false', 'Primary-container disc + on-container fill'],
      [
        'value',
        'number',
        '—',
        'Determinate 0 → max (Circle → SoftBurst, −180°, role=progressbar); unset = indeterminate',
      ],
      ['max', 'number', '1', 'Upper bound for value'],
    ],
  },
  skeleton: {
    properties: [
      ['animation', "'wave'|'pulse'|'none'", 'wave', 'Bone shimmer'],
      ['shape', "'auto'|'circular'|'rounded'|'square'", 'auto', 'Corner of bone'],
      ['loaded', 'boolean', 'false', 'Reveal slotted content'],
      ['block', 'boolean', 'false', 'Stretch to parent width'],
    ],
    slots: [['(default)', 'Content to mimic / reveal when loaded']],
    'css-parts': [
      ['bone', 'Placeholder surface'],
      ['content', 'Slotted content wrapper'],
    ],
  },
  snackbar: {
    properties: [
      [
        'mode',
        "'expressive'|'standard'",
        'expressive',
        'Icon button that stretches from the center · M3 bar (forced by data-k3-motion=standard)',
      ],
      [
        'variant',
        "'inverse'|'emphasized'|'tonal'|'error'",
        'inverse',
        'Container color role — inverse = M3 spec',
      ],
      ['edge', "'bottom'|'top'", 'bottom', 'Edge it enters from and leaves through'],
      [
        'duration',
        "'short'|'long'|'indefinite'|number",
        'short',
        '4s · 10s · stay open · or ms (`0` = indefinite)',
      ],
      ['action', 'string', "''", 'Optional text action (or use slot)'],
      ['dismissible', 'boolean', 'false', 'Trailing close after action'],
      ['close-label', 'string', "''", 'a11y label for dismiss'],
      ['icon', 'string', "''", 'Leading Material Symbol — built-in names as SVG; expressive falls back to check_circle'],
      ['icon-path', 'string', "''", 'Custom leading SVG path (viewBox 0 -960 960 960)'],
      ['avatar', 'string', "''", 'Round image instead of the icon'],
      ['brand-icon', 'string', "''", 'Brand mark in the circle at opening only (expressive)'],
      ['supporting-text', 'string', "''", 'Second, quieter line'],
      ['hide-icon', 'boolean', 'false', 'Standard mode without leading icon'],
      ['loading', 'boolean', 'false', 'Loading indicator in place of the icon — timer waits'],
      [
        'position',
        "'center'|'start'|'end'|'auto'",
        'center',
        'Horizontal placement — center default (MDC); start/end opt-in',
      ],
      ['stacked', 'boolean', 'false', 'Force action row — also auto if action > 128 dp (standard motion)'],
      [
        'queue-behavior',
        "'queue'|'replace'|'bypass'",
        'queue',
        'One-at-a-time queue (M3) — consecutive messages wait their turn',
      ],
      ['chrome-inset', 'boolean', 'true', 'Nudge above FAB / bottom bar'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open via queue (settles after the close)'],
      ['showNow', '() => Promise<boolean>', 'Open immediately (no queue)'],
      ['hide', "(source?) => Promise<boolean>", 'Close'],
      [
        'snackbarQueue.setStack',
        '(count: number) => void',
        'No-op for count > 1 (M3: one visible snackbar only)',
      ],
    ],
    events: [
      ['k3-open-start / k3-open-end', 'LifecycleDetail', 'Open (end = fully stretched)'],
      ['k3-close-start / k3-close-end', 'LifecycleDetail', 'Close (source drag = swipe)'],
      ['k3-action', '{ source }', 'Action clicked (then dismisses)'],
    ],
    slots: [
      ['(default)', 'Label (1 line in expressive, up to 2 in standard)'],
      ['icon', 'Custom leading content (SVG, k3-avatar…)'],
      ['action', 'Optional action control'],
      ['trailing', 'Optional trailing content (before built-in close)'],
    ],
    'css-parts': [
      ['container', 'Bar surface'],
      ['brand', 'Brand mark (opening)'],
      ['icon', 'Leading icon box'],
      ['avatar', 'Leading round image'],
      ['loader', 'Loading indicator box'],
      ['text', 'Label + supporting text'],
      ['label', 'Label'],
      ['supporting', 'Second line'],
      ['trailing-group', 'Action + trailing + dismiss'],
      ['action', 'Action wrapper'],
      ['action-button', 'Built-in action button'],
      ['trailing', 'Trailing slot wrapper'],
      ['dismiss', 'Close icon button'],
    ],
  },
  toast: {
    properties: [
      [
        'position',
        "'bottom-right'|'bottom-left'|'bottom-center'",
        'bottom-right',
        'Corner the stack sits in',
      ],
      ['limit', 'number', '3', 'Max visible toasts — older fade until a slot frees'],
      ['timeout', 'number', '5000', 'Default auto-dismiss ms (`0` = indefinite)'],
    ],
    methods: [
      ['K3UI.toast.show', '(options) => Promise<string>', 'Any toast — returns id'],
      ['K3UI.toast.info / success / warning / error', '(title, options?) => Promise<string>', 'Typed shorthands'],
      ['K3UI.toast.promise', '(promise, states) => Promise<string>', 'Loading → success / error'],
      ['K3UI.toast.dismiss', '(id?) => void', 'Close one toast, or all'],
    ],
    events: [],
    slots: [],
    'css-parts': [
      ['viewport', 'Stack region'],
      ['toast', 'One toast card'],
      ['content', 'Inner flex row'],
      ['title', 'Title text'],
      ['description', 'Supporting text'],
      ['action', 'Optional action button'],
      ['close', 'Dismiss control'],
    ],
  },
  alert: {
    properties: [
      [
        'variant',
        "'secondary'|'primary'|'tertiary'|'error'|'surface'|'success'|'warning'|'info'|'note'",
        'secondary',
        'Theme roles + semantic tones',
      ],
      ['shape', "'rounded'|'square'", 'rounded', 'Corner'],
      ['label', 'string', "''", 'Heading when no label slot'],
      ['icon', 'string', 'variant default', 'Material Symbol ligature (empty hides)'],
      ['dismissible', 'boolean', 'false', 'Trailing close control'],
      ['hide-icon', 'boolean', 'false', 'Hide leading icon entirely'],
    ],
    methods: [['dismiss', '() => void', 'Hide host + emit k3-dismiss']],
    events: [['k3-dismiss', '—', 'Dismiss control activated']],
    slots: [
      ['(default)', 'Body content'],
      ['icon', 'Leading icon override'],
      ['label', 'Heading override'],
      ['action', 'Trailing action (button, link, …)'],
    ],
  },
  banner: {
    properties: [
      [
        'variant',
        "'primary'|'secondary'|'tertiary'|'error'|'warning'|'info'|'success'|'inverse'",
        'primary',
        'Full-bleed tone',
      ],
      [
        'position',
        "'fixed'|'static'",
        'fixed',
        'Viewport pin + layout push · static for in-flow demos',
      ],
      ['dismissible', 'boolean', 'false', 'Trailing close control'],
      ['color', 'string', '—', 'Forced fill (hex/CSS) — bypasses theme'],
      ['color-on', 'string', 'auto', 'Forced ink · auto WCAG on #rrggbb'],
      ['icon', 'string', 'variant default', 'Material Symbol ligature (empty hides)'],
      ['hide-icon', 'boolean', 'false', 'Hide leading icon entirely'],
    ],
    methods: [
      ['dismiss', '() => void', 'Animated leave + emit k3-dismiss'],
      ['leave', '(opts?: { remove? }) => Promise<void>', 'Slide out · optional DOM remove'],
      ['playEnter', '() => Promise<void>', 'Slide in from top + grow spacer'],
      ['show', '() => void', 'Reveal again (replays enter when fixed)'],
    ],
    events: [
      ['k3-dismiss', '—', 'Leave finished / dismiss activated'],
      ['k3-enter', '—', 'Enter animation finished'],
    ],
    slots: [
      ['(default)', 'Message — text or optional k3-marquee (k3ux)'],
      ['icon', 'Leading icon override'],
      ['action', 'Trailing action (button, link, …)'],
    ],
    'css-parts': [
      ['surface', 'Full-bleed strip · 64dp (same as small app bar)'],
      ['icon', 'Leading Material Symbol'],
      ['body', 'Message slot'],
      ['actions', 'Action + dismiss row'],
      ['dismiss', 'Close control (40dp)'],
    ],
  },
  tooltip: {
    properties: [
      ['variant', "'plain'|'rich'", 'plain', 'Plain inverse · rich surface + actions'],
      ['content', 'string', "''", 'Plain label · rich supporting text'],
      ['headline', 'string', "''", 'Rich subhead / title'],
      [
        'position',
        "'top'|'bottom'|'left'|'right'|'start'|'end'|'top-start'|'top-end'|'bottom-start'|'bottom-end'",
        'top',
        'Side of the anchor (logical start/end + corners)',
      ],
    ],
    slots: [
      ['(default)', 'Anchor content'],
      ['headline', 'Rich title (optional)'],
      ['content', 'Plain / rich body (optional)'],
      ['actions', 'Rich action buttons (k3-button)'],
    ],
  },
  kbd: {
    properties: [
      ['keys', 'string', "''", 'Chord (`Ctrl+K`) or single key — else default slot'],
      ['size', "'sm'|'md'|'lg'", 'md', 'Type / padding only — tile stays 20×20'],
    ],
    methods: [],
    events: [],
    slots: [['(default)', 'Single key label when `keys` is empty']],
    'css-parts': [
      ['chord', 'Wrapper for the key row'],
      ['key', 'Each `<kbd>` keycap (DocSearch / pnpm style)'],
      ['sep', 'Hidden `+` between chord keys (a11y / copy)'],
    ],
  },
  'command-palette': {
    properties: [
      ['open', 'boolean', 'false', 'Mirrors underlying k3-dialog open'],
      ['placeholder', 'string', "''", 'Search field placeholder'],
      ['empty-text', 'string', "''", 'Empty-state copy'],
      ['items', 'CommandPaletteItem[]', 'null', 'JS-driven rows (rebuilds light DOM)'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open dialog + focus search'],
      ['hide', '(source?) => Promise<boolean>', 'Close dialog'],
    ],
    events: [
      ['k3-command-select', '{ value, item? }', 'Row chosen'],
      ['k3-command-close', '{ source }', 'Dialog closed'],
    ],
    slots: [['(default)', '`k3-list-item` rows (+ optional group labels)']],
    'css-parts': [
      ['search', 'Search row (dialog headline)'],
      ['input', 'Search input'],
      ['results', 'Results mount in dialog body'],
      ['empty', 'No-match message'],
    ],
    theming: [
      ['--k3-command-palette-max', '40rem', 'Forwarded to dialog as --k3-dialog-max-width'],
    ],
  },
  badge: {
    properties: [
      ['value', 'string | number', "''", 'Count / label (large)'],
      ['max', 'number', '999', 'Above → "{max}+" (M3 4-char cap)'],
      ['dot', 'boolean', 'false', '6 dp notification dot'],
      [
        'position',
        "'top-end'|…|'bottom-left'",
        'top-end',
        'Corner — logical (*-start/end) or physical (*-left/right)',
      ],
      ['show-zero', 'boolean', 'false', 'Show large badge when value is 0'],
    ],
    slots: [
      ['(default)', 'Anchor (icon / button)'],
      ['badge', 'Optional custom badge content'],
    ],
    'css-parts': [['badge', 'Badge surface']],
  },
  status: {
    properties: [
      [
        'status',
        'boolean | success|error|warning|info|neutral',
        'neutral',
        'true → success · false → error · or explicit variant',
      ],
      ['value', 'string | number', "''", 'Label in the pill (default slot fallback)'],
      ['show-icon', 'boolean', 'true', 'Overhanging icon circle'],
      ['position', "'leading'|'trailing'", 'leading', 'Icon edge (logical; mirrors in RTL)'],
      ['rtl', 'boolean', 'false', 'Force dir=rtl on the host'],
      ['icon', 'string', "''", 'Material Symbol override (default per variant)'],
      ['disabled', 'boolean', 'false', 'Muted · non-interactive'],
      ['color', 'string', "''", 'Tone (circle); text/bg derive if unset'],
      ['text-color', 'string', "''", 'Label color override'],
      ['bg-color', 'string', "''", 'Pill background override'],
      ['icon-color', 'string', "''", 'Glyph color in the circle'],
      ['accessible-label', 'string', "''", 'aria-label override'],
    ],
    slots: [
      ['(default)', 'Label content (overrides value)'],
      ['icon', 'Custom icon inside the circle (replaces default glyph)'],
    ],
    'css-parts': [
      ['chip', 'Pill surface'],
      ['icon', 'Overhanging circle'],
      ['label', 'Text span'],
    ],
    theming: [
      ['--k3-status-color', '—', 'Main tone (circle + derived text/bg)'],
      ['--k3-status-text-color', '—', 'Label color'],
      ['--k3-status-bg-color', '—', 'Pill fill'],
      ['--k3-status-icon-color', '#fff', 'Glyph in circle'],
      ['--k3-status-success', '#2fc77f', 'Success tone (+ -dark)'],
      ['--k3-status-error', '#ff6b85', 'Error tone (+ -dark)'],
      ['--k3-status-warning', '#f5a524', 'Warning tone (+ -dark)'],
      ['--k3-status-info', '#4c8dff', 'Info tone (+ -dark)'],
      ['--k3-status-neutral', '#8a94a6', 'Neutral tone (+ -dark)'],
      ['--k3-status-height', '1.75rem', 'Pill min-height (28)'],
      ['--k3-status-icon-size', '2.25rem', 'Circle diameter (36)'],
      ['--k3-status-font-size', '0.9375rem', 'Label size (15)'],
      ['--k3-status-padding', '0.75rem', 'Inline padding'],
      ['--k3-status-gap', '0.625rem', 'Circle → label gap'],
    ],
  },
  avatar: {
    properties: [
      ['size', "'sm'|'md'|'lg'", 'md', 'Face size 32 · 40 · 56'],
      ['variant', "'filled'|'outlined'|'elevated'", 'filled', 'Surface'],
      ['shape', "'circle'|'rounded'|'square'", 'circle', 'Corner'],
      ['tone', "'auto'|semantic", 'auto', 'Container color (auto from name)'],
      ['name', 'string', "''", 'Accessible label + initials source'],
      ['src', 'string', "''", 'Image URL'],
      ['initials', 'string', "''", 'Override initials'],
      ['status', 'online|offline|idle|away|dnd|busy', "''", 'Presence badge'],
      ['badge-icon', 'string', "''", 'Symbol inside status badge'],
      ['interactive', 'boolean', 'false', 'Button face (menu trigger)'],
      ['max', 'number', '0', 'Group: visible avatars before +N'],
      ['layout', "'stack'|'grid'", 'stack', 'Group layout'],
    ],
    slots: [
      ['(default)', 'Optional overlay content'],
      ['fallback', 'Custom fallback instead of initials'],
      ['icon', 'Fallback icon when no name'],
      ['badge', 'Custom badge (replaces status)'],
    ],
    'css-parts': [
      ['face', 'Circle / square surface'],
      ['image', 'Loaded photo'],
      ['fallback', 'Initials or icon'],
      ['badge', 'Status / custom badge'],
      ['container', 'Group row / grid'],
      ['count', 'Overflow +N chip'],
    ],
  },
  list: {
    properties: [
      ['variant', "'standard'|'segmented'", 'segmented', 'Continuous vs M3 Expressive gaps — inherited density="-1…-3" shortens rows 4 dp per step'],
      ['selection', "'none'|'single'|'multiple'|'switch'", 'none', 'Child selection mode'],
      ['multi', 'boolean', 'false', 'Promotes none / single to multiple'],
      ['hide-selection-indicator', 'boolean', 'false', 'Keep selected surface without chrome (indicator otherwise replaces trailing content)'],
      ['value', 'string|string[]|null', '—', 'Read-only — selected (enabled) value(s)'],
      ['accordion', 'boolean', 'false', 'Exclusive expand'],
      ['embedded', 'boolean', 'false', 'Nested under expandable header'],
      ['elevated', 'boolean', 'false', 'Elevated surface'],
      ['emphasized', 'boolean', 'false', 'Title-medium emphasized typography (syncs to items)'],
      ['sortable', 'boolean', 'false', 'Drag reorder'],
      ['dismissible', 'boolean', 'false', 'Swipe dismiss + a11y menu'],
      ['label', 'string', "''", 'Accessible name'],
      ['disabled', 'boolean', 'false', 'On k3-list-item'],
      ['selected', 'boolean', 'false', 'On k3-list-item'],
      ['interactive', 'boolean', 'false', 'On k3-list-item'],
      ['expandable', 'boolean', 'false', 'On k3-list-item'],
      ['expanded', 'boolean', 'false', 'On k3-list-item'],
      ['open', 'boolean', 'false', 'On k3-list-item — alias of expanded'],
      ['swipe-actions', 'boolean', 'false', 'On k3-list-item — swipe-to-reveal (auto when action slots have content)'],
      ['reveal-threshold', 'number', '0.28', 'On k3-list-item — snap-open fraction of width'],
      ['dismiss-threshold', 'number', '0.35', 'On k3-list-item — dismiss fraction when dismissible'],
      ['leading', "''|'icon'|'avatar'|'image'|'video'", "''", 'On k3-list-item — detected from the slot when empty'],
      ['lines', "'one'|'two'|'three'|'auto'", 'auto', 'On k3-list-item'],
      ['href', 'string', "''", 'On k3-list-item — action row (link)'],
      ['target', 'string', "''", 'On k3-list-item — link target (with href)'],
      ['rel', 'string', "''", 'On k3-list-item — link relationship (with href)'],
      ['download', 'string', '—', 'On k3-list-item — download file name (with href)'],
    ],
    events: [
      ['k3-select-start', '{ item, value, selected }', 'Cancelable — before a selection change'],
      ['k3-select', '{ item, value, selected, values }', 'Row activated in a selection list'],
      ['k3-change', '{ value, values }', 'Selection changed'],
      ['k3-select-end', '{ item, value, selected, values }', 'After a selection change'],
      ['k3-expand', '{ expanded, item }', 'Row expanded / collapsed (user)'],
      ['k3-expand-start · k3-collapse-start', '{ source, item }', 'Before expand / collapse (cancelable when source = user)'],
      ['k3-expand-end · k3-collapse-end', '{ source, item }', 'After the expand motion'],
      ['k3-reveal', '{ open, side? }', 'On k3-list-item — swipe-reveal open / close'],
      ['k3-dismiss', '{ value, source }', 'Item dismissed'],
    ],
    slots: [
      ['(default)', 'k3-list-item children · k3-divider / hr (standard)'],
      ['leading · start · icon · leading-icon', 'On k3-list-item — icon, avatar, image, video'],
      ['overline · headline · supporting · supporting-text', 'On k3-list-item — text lines'],
      ['trailing · end · trailing-icon · trailing-supporting-text · meta', 'On k3-list-item — trailing content'],
      ['leading-actions', 'On k3-list-item — swipe-reveal pane (start)'],
      ['trailing-actions', 'On k3-list-item — swipe-reveal pane (end)'],
      ['expand · content · items', 'On k3-list-item — revealed body (nested k3-list = folder)'],
      ['toggle-icon', 'On k3-list-item — custom expand icon'],
    ],
  },
  'app-bar': {
    properties: [
      ['size', "'small'|'medium'|'large'", 'small', 'Bar height'],
      ['align', "'start'|'center'", 'start', 'Title align (small)'],
      ['sticky', 'boolean', 'false', 'position sticky'],
      ['blurred', 'boolean', 'false', 'Translucent fill + backdrop blur (HTML attr: blur)'],
      ['elevated', 'boolean', 'false', 'Scroll fill'],
      ['subtitle', 'string', "''", 'Medium/large subtitle'],
    ],
    slots: [
      ['leading', 'Leading actions'],
      ['headline', 'Title'],
      ['trailing', 'Trailing actions'],
    ],
  },
  'footer-bar': {
    properties: [
      ['elevated', 'boolean', 'false', 'Surface lift'],
      ['sticky', 'boolean', 'false', 'Stick to bottom'],
    ],
    slots: [['actions', 'Buttons'], ['fab', 'FAB slot']],
  },
  tabs: {
    properties: [
      [
        'variant',
        "'primary'|'secondary'|'pill'",
        'secondary',
        'Indicator — primary stack · secondary underline · pill (md3.io 56dp doc nav)',
      ],
      ['index', 'number', '0', 'Active tab'],
      ['labels', 'string', 'Tab 1,Tab 2', 'CSV labels'],
      ['icons', 'string', "''", 'CSV icon names (primary + pill)'],
    ],
    events: [['k3-change', '{ index }', 'Tab changed']],
  },
  'nav-menu': {
    properties: [['label', 'string', "''", 'Accessible name / optional heading']],
    methods: { na: 'No public methods' },
    events: [['k3-select', '{ value }', 'Destination chosen']],
    slots: [['(default)', 'k3-nav-menu-item destinations']],
    'css-parts': { na: 'No exported parts' },
  },
  'navigation-rail': {
    properties: [
      ['active', 'number', '0', 'Active index'],
      ['size', "'compact'|'large'", 'compact', 'Width — compact 96dp · large 280dp (clamped 220–360)'],
      ['narrow', 'boolean', 'false', 'Collapsed only — 80dp narrow token instead of 96dp'],
      ['expanded', 'boolean', 'false', 'Large layout (synced with size)'],
      ['collapsible', 'boolean', 'false', 'open / close rail toggle'],
      [
        'layout',
        "'modal'|'standard'|'xr'",
        'modal',
        'Chrome — modal (overlay width spring over content, no push, end radii, elev-1) · standard (flush host width) · xr (spatial floating pill). Alias: spatial → xr',
      ],
      [
        'fabPlacement',
        "'contained'|'spatialized'",
        'contained',
        'XR only — FAB inside the pill or floating above as a separate orbiter (attribute: fab-placement)',
      ],
      ['position', "'start'|'center'|'bottom'", 'start', 'Leading destinations group alignment'],
      ['appearance', "'modal'|'standard'|'xr'", 'modal', 'Deprecated alias of layout'],
    ],
    events: [
      ['k3-change', '{ index }', 'Selection'],
      ['k3-expand', '{ expanded }', 'Collapsed ↔ expanded'],
    ],
    slots: [
      ['(default)', 'Leading k3-nav-item children'],
      ['leading', 'Leading destinations (same as default)'],
      ['trailing', 'Bottom destinations — horizontal divider'],
      ['fab', 'k3-extended-fab (header morph · optional k3-fab twin hidden)'],
      ['foot', 'Deprecated alias of trailing'],
    ],
  },
  'navigation-bar': {
    properties: [
      ['active', 'number', '0', 'Active index'],
      ['layout', "'vertical'|'horizontal'", 'vertical', 'Item layout'],
    ],
    events: [['k3-change', '{ index }', 'Selection']],
    slots: [['(default)', 'k3-nav-item children']],
  },
  'navigation-drawer': {
    properties: [
      ['variant', "'standard'|'modal'", 'standard', 'Inline or scrim overlay'],
      ['position', "'start'|'end'", 'start', 'Anchor edge'],
      ['open', 'boolean', 'false', 'Open state'],
      ['dismissible', 'boolean', 'true', 'Scrim / Escape close modal'],
      ['headline', 'string', "''", 'Title above destinations'],
      ['value', 'string', "''", 'Active destination id'],
      ['width', 'string|number', '360', 'CSS length or px number'],
      ['dense', 'boolean', 'false', '36dp rows · 48dp hit'],
      ['ripple', 'boolean', 'true', 'Press feedback on items'],
      ['aria-label', 'string', 'headline | Navigation', 'Accessible name'],
    ],
    methods: [
      ['show() / hide() / toggle()', 'Promise<boolean>', 'Open or close'],
      ['setActive(id) / getActive()', 'this / string|null', 'Selection'],
      ['setBadge(id, badge)', 'this', 'Trailing badge'],
      ['expandSection / collapseSection / toggleSection', 'this', 'Nested sections'],
      ['isSectionExpanded(id)', 'boolean', 'Section open?'],
    ],
    events: [
      ['k3-change', '{ value }', 'Active destination'],
      ['k3-select', '{ id, value, label, index }', 'Destination chosen'],
      ['k3-expand / k3-collapse', '{ value, expanded }', 'Section toggled'],
      ['k3-open-* / k3-close-*', 'lifecycle', 'Modal / open motion'],
    ],
    slots: [['(default)', 'k3-navigation-drawer-item destinations']],
    'css-parts': [
      ['scrim', 'Modal backdrop'],
      ['sheet', 'Sliding / inline panel'],
      ['headline', 'Title'],
      ['nav', 'Scrollable destination list'],
    ],
  },
  stepper: {
    properties: [
      ['orientation', "'horizontal'|'vertical'|'auto'", 'horizontal', 'Layout orientation'],
      ['header-position', "'above'|'below'", 'above', 'Header vs panels (horizontal)'],
      ['label-position', "'end'|'below'", 'end', 'Label vs icon (horizontal)'],
      ['linear', 'boolean', 'false', 'Require order · validate forms'],
    ],
    methods: [
      ['moveNext()', 'boolean', 'Next step'],
      ['movePrevious()', 'boolean', 'Previous step'],
      ['moveTo(index)', 'boolean', 'Jump to index'],
      ['reset()', 'void', 'Clear steps · first enabled'],
    ],
    events: [
      ['beforeinput', 'cancelable', 'Before step selection changes'],
      ['input', '—', 'Step selected state changed'],
      ['change', '—', 'Selected step changed (Material 3 Expressive)'],
      ['k3-change', '{ index, step }', 'Selected step changed'],
    ],
    slots: [
      ['step', '`k3-step` headers (auto slot)'],
      ['panel', '`k3-step-panel` bodies (auto slot)'],
    ],
  },
  'content-pane': {
    properties: [
      ['shape', 'ContentPaneShape', 'extra-large', 'Corner shape token'],
      ['scrollable', 'boolean', 'true', 'Scrollable body (edge scrollbar)'],
      ['elevated', 'boolean', 'false', 'Optional elevation level1'],
    ],
    methods: { na: 'No public methods' },
    events: { na: 'No custom events' },
    slots: [['(default)', 'Pane body (padding on inner)']],
    'css-parts': { na: 'No exported parts' },
  },
  'split-pane': {
    properties: [
      ['value', 'number', '50', 'Start pane size (%)'],
      ['min', 'number', '0', 'Minimum value'],
      ['max', 'number', '100', 'Maximum value'],
      ['step', 'number', '1', 'Keyboard step (no detents)'],
      ['overshoot-limit', 'number', '4', 'Rubber-band overshoot'],
      ['detents', 'number[] / string', '[]', 'Snap percentages'],
      ['wrap-detents', 'boolean', 'false', 'Cycle detents on Enter/dblclick'],
      ['orientation', "'horizontal'|'vertical'|'auto'", 'horizontal', 'Layout'],
      ['label', 'string', "'Resize panes'", 'aria-label on separator'],
      ['disabled', 'boolean', 'false', 'Lock handle'],
    ],
    methods: [
      ['collapse()', 'void', 'Snap to min'],
      ['expand()', 'void', 'Snap to max'],
      ['snapToValue(value)', 'void', 'Snap to value / nearest detent'],
    ],
    events: [
      ['beforeinput', 'cancelable InputEvent', 'Before value changes'],
      ['input', 'InputEvent', 'Value changing'],
      ['change', 'Event', 'Value committed'],
      ['k3-input', '{ value }', 'Value changing'],
      ['k3-change', '{ value }', 'Value committed'],
    ],
    slots: [
      ['start', 'Start / top pane'],
      ['end', 'End / bottom pane'],
    ],
  },
  tree: {
    properties: [
      ['multi', 'boolean', 'false', 'Multiple selection with `k3-checkbox` on every item'],
      ['cascade', 'boolean', 'false', 'With multi — cascade to children / ancestors (lazy children inherit)'],
      ['label', 'string', "''", 'aria-label on tree'],
      ['density', "'default'|'0'|'-1'|'-2'|'-3'|'compact'", 'default', 'Explorer rows (26) · M3 scale 48→32'],
      ['icons', "'material'|'none'", 'material', 'Material Icon Theme file / folder icons (on demand)'],
      ['hide-connectors', 'boolean', 'false', 'Hide the SVG elbow connectors'],
      ['loader', '(item) => Promise<K3TreeNode[]>', 'null', 'Fetch lazy children on first expand'],
      ['data', 'K3TreeNode[]', 'null', 'Plain-data tree (replaces light-DOM items)'],
    ],
    methods: [
      ['expand(items?, descendants?)', 'void', 'Expand items (all if omitted)'],
      ['collapse(items?, descendants?)', 'void', 'Collapse items'],
      ['select(item, activate?)', 'void', 'Select item (+ cascade)'],
      ['deselect(item)', 'void', 'Deselect item (+ cascade)'],
      ['expandAll()', 'void', 'Expand every node'],
      ['item · loadChildren()', 'Promise<boolean>', 'Load lazy children now'],
      ['configureTreeIcons(options)', 'void', 'Icon CDN base · global resolve(ctx) override'],
    ],
    events: [
      ['change', '—', 'Selection changed (Material 3 Expressive)'],
      ['k3-change', '{ values, item, selected }', 'Selection changed'],
      ['k3-load', '{ item, waitUntil(promise) }', 'Lazy children requested (no loader)'],
      ['k3-load-end', '{ item, children }', 'Lazy children appended'],
      ['k3-load-error', '{ item, error }', 'Load failed — item stays lazy'],
    ],
    slots: [
      ['(default)', '`k3-tree-item` roots'],
      ['item · label', 'Item label'],
      ['item · icon', 'Leading icon (replaces the theme icon)'],
      ['item · selected-icon', 'Icon when selected (leaf)'],
      ['item · toggle-icon', 'Expand chevron'],
      ['item · open-toggle-icon', 'Collapse icon override'],
      ['item · (default)', 'Nested `k3-tree-item`'],
    ],
    options: [
      ['item · open', 'boolean', 'false', 'Expanded'],
      ['item · selected', 'boolean', 'false', 'Selected'],
      ['item · disabled', 'boolean', 'false', 'Disabled'],
      ['item · indeterminate', 'boolean', 'false', 'Mixed (cascade)'],
      ['item · label', 'string', "''", 'Convenience label text'],
      ['item · kind', "'file'|'folder'", "''", 'Icon kind (default: folder when expandable)'],
      ['item · icon', 'string', "''", 'Theme icon name or image URL (file or folder)'],
      ['item · open-icon', 'string', "''", 'Open-folder icon (default `<icon>-open`)'],
      ['item · lazy', 'boolean', 'false', 'Children load on first expand'],
      ['item · loading', 'boolean', 'false', 'Lazy load in progress (reflected)'],
      ['item · opening/opened', 'event', '—', 'Expand start / end'],
      ['item · closing/closed', 'event', '—', 'Collapse start / end'],
    ],
  },
  'expansion-panel': {
    properties: [
      ['open', 'boolean', 'false', 'Expanded state'],
      ['disabled', 'boolean', 'false', 'No toggle'],
      ['toggle-position', "'start'|'end'", 'start', 'Chevron side'],
      ['hide-toggle', 'boolean', 'false', 'Hide chevron'],
    ],
    events: [
      ['k3-expand-start', 'cancelable', 'Before open'],
      ['k3-expand-end', '—', 'After open motion'],
      ['k3-collapse-start', 'cancelable', 'Before close'],
      ['k3-collapse-end', '—', 'After close motion'],
    ],
    slots: [
      ['header', 'Title'],
      ['supporting', 'Subtitle'],
      ['content', 'Body (alias default)'],
      ['actions', 'Trailing header actions'],
    ],
    options: { na: 'Wrap in k3-accordion for exclusive open (multi attr)' },
  },
  truncate: {
    properties: [
      ['position', "'top'|'bottom'|'start'|'end'", 'top', 'Tooltip placement when truncated'],
    ],
    methods: { na: 'No public methods' },
    events: { na: 'No custom events' },
    slots: [['(default)', 'Single-line text']],
    'css-parts': [['text', 'Clipped text span']],
  },
  'slide-group': {
    properties: [['label', 'string', "''", 'Accessible name for the region']],
    methods: { na: 'No public methods' },
    events: { na: 'No custom events' },
    slots: [['(default)', 'Horizontal chips or controls']],
    'css-parts': { na: 'No exported parts' },
  },
  toolbar: {
    properties: [
      ['variant', "'docked'|'floating'", 'floating', 'Docked strip · floating bar'],
      ['color', "'standard'|'vibrant'", 'standard', 'Surface container vs primary container'],
      ['orientation', "'horizontal'|'vertical'", 'horizontal', 'Vertical = floating only'],
      ['arrangement', "'spread'|'center'", 'center', 'Docked: spread across the width · centred, 32dp apart'],
      ['layout', "'cluster'|'spread'", 'cluster', 'Legacy alias of arrangement (cluster = center)'],
      [
        'placement',
        "'none'|'bottom'|'top'|'start'|'end'",
        'none',
        'Position inside a position:relative container · docked accepts bottom only',
      ],
      ['fab-position', "'start'|'end'", 'end', 'Which end of the toolbar the paired FAB sits at'],
      ['flat', 'boolean', 'false', 'Floating — no level-1 shadow (elevated: false)'],
      ['elevated', 'boolean', 'false', 'Docked — top elevation shadow'],
      ['sticky', 'boolean', 'false', 'Docked — stick to scrollport bottom'],
      ['shape', "'full'|'rounded'", 'full', 'Floating: pill · Extra large 28dp'],
      ['expanded', 'boolean', 'false', 'Show slot=expand (scaleY upward · menu enter)'],
      [
        'scroll-behavior',
        "'none'|'exit'|'collapse'",
        'none',
        'exit hides on scroll down · collapse is docked only (64 → 48dp)',
      ],
      ['scroll-threshold', 'number', '40', 'Pixels of scrolling that trigger exit / collapse and the way back'],
      ['scrollTarget', 'HTMLElement | Window', 'window', 'Element that scrolls (property only)'],
      ['overflow-label', 'string', 'More options', 'Overflow button accessible name'],
      ['overflow-icon', 'string', 'more_vert', 'Overflow button Material Symbol'],
      ['label', 'string', 'Toolbar', 'Accessible name — aria-label also works'],
      ['collapsed', 'boolean', 'false', 'Read-only state — docked bar shrank on scroll'],
    ],
    methods: [
      ['show', '() => this', 'Back on screen'],
      ['hide', '() => this', 'Off screen, toolbar and FAB become inert'],
      ['isVisible', '() => boolean', 'Whether it is on screen'],
      ['setColor', "(color: 'standard'|'vibrant') => this", 'Change colour'],
      ['getColor', "() => 'standard'|'vibrant'", 'Current colour'],
      ['add', '(item: HTMLElement) => HTMLElement', 'Append an item before the overflow button'],
      ['remove', '(item: HTMLElement) => this', 'Remove an item'],
      ['getItems', '() => HTMLElement[]', 'Items, excluding the overflow button'],
      ['bar', 'HTMLElement | null', 'Property — the element with role=toolbar'],
      ['overflowButton', 'HTMLElement | null', 'Property — the overflow button, if any'],
    ],
    events: [
      ['show', '—', 'Back on screen (exit scroll or show())'],
      ['hide', '—', 'Left the screen (exit scroll or hide())'],
      ['collapse', '—', 'Docked bar shrank on scroll down'],
      ['expand', '—', 'Docked bar restored on scroll up'],
    ],
    slots: [
      ['(default)', 'Actions — icon buttons, buttons, text fields'],
      ['expand', 'Panel above actions (Meet reactions · scaleY)'],
      ['leading', 'Docked spread — start group'],
      ['trailing', 'Docked spread — end group'],
      ['fab', 'Paired FAB (8dp gap, outside the toolbar tab stop)'],
      ['overflow', 'A k3-menu anchored to the overflow button'],
    ],
    'css-parts': [
      ['toolbar', 'Outer shell (bar + FAB)'],
      ['bar', 'The role=toolbar element'],
      ['fab', 'FAB container'],
      ['overflow', 'Overflow button'],
    ],
    theming: [['--k3-toolbar-shape', 'per variant', 'Overrides the container corner shape']],
    keyboard: [
      ['Tab', 'One tab stop: enters at the active item, then the paired FAB'],
      ['ArrowLeft / ArrowRight', 'Move between items (horizontal) · reversed in RTL · stops at the ends'],
      ['ArrowUp / ArrowDown', 'Move between items (vertical floating)'],
      ['Home / End', 'First / last item'],
      ['Enter / Space', 'Activate the focused action or FAB'],
    ],
  },

  gestures: {
    options: { na: 'Programmatic detectGesture / k3-*-gesture — see Usage & Examples' },
  },
  keyboard: {
    options: { na: 'attachKeyboard · bindChord(s) — see Usage & Examples' },
  },
  'keyboard-media': {
    options: { na: 'bindMediaHotkeys — see Usage & Examples (demo may reference k3-audio-player)' },
  },
  mouse: {
    options: { na: 'attachMouse · K3UI.mouse — see Usage & Examples' },
  },
  dnd: {
    options: { na: 'attachSortable · attachDraggable · attachDroppable — see Usage & Examples' },
  },
  scrollbar: {
    options: { na: '.k3-scroll class · edgeScrollbarStyles — see Usage & Examples' },
  },
  sheet: {
    properties: [
      ['placement', "'bottom'|'side'", 'bottom', 'Sheet type'],
      ['side', "'start'|'end'", 'end', 'Side sheet edge'],
      [
        'width',
        "'standard'|'full'",
        'standard',
        'Bottom: M3 max 640dp centered · full = edge-to-edge',
      ],
      ['modal', 'boolean', 'true', 'Scrim + trap'],
      ['close-action', 'boolean', 'true', 'Trailing close icon (LTR/RTL end)'],
      ['open', 'boolean', 'false', 'Visibility'],
      [
        'rail-attached',
        'boolean',
        'false',
        'Nav-rail extension — no body portal, under rail',
      ],
      ['draggable', 'boolean', 'true', 'Drag dismiss'],
    ],
    methods: [
      ['show', '() => Promise<boolean>', 'Open'],
      ['hide', "(source?) => Promise<boolean>", 'Close'],
    ],
    events: [
      ['k3-open-start / k3-open-end', 'LifecycleDetail', 'Open'],
      ['k3-close-start / k3-close-end', 'LifecycleDetail', 'Close'],
    ],
    slots: [['headline', 'Title'], ['(default)', 'Body'], ['actions', 'Buttons']],
  },
  'color-roles': {
    init: [
      ['theme.seed', 'string (hex)', '#3F51B5', 'Dynamic color seed (MD2 Indigo 500)'],
      [
        'theme.mode',
        "'light'|'dark'|'auto'|'system'",
        'auto',
        'auto = 07–18h light · system = OS',
      ],
      [
        'theme.variant',
        "'tonalspot'|'vibrant'|'fidelity'|'expressive'|'content'|…",
        'tonalspot',
        'MCU scheme (Content = Noph default)',
      ],
      ['theme.contrast', "'default'|'medium'|'high'", 'default', 'MCU contrastLevel 0 / 0.5 / 1'],
      ['theme.motion', "'expressive'|'standard'|'fluid'", 'expressive', 'Motion scheme'],
    ],
    options: [
      ['locale', 'LocaleCode', 'detect', 'i18n locale'],
      ['components', "'all'|string[]", 'all', 'Registry load set'],
      ['debug', 'boolean|{level}', 'false', 'Logger'],
      ['haptic', 'boolean', 'true', 'Vibrate feedback'],
    ],
    methods: [
      ['K3UI.init(options?)', '() => Promise<K3UIGlobal>', 'Bootstrap'],
      ['K3UI.theme.apply(options)', 'void', 'Apply dynamic color / motion'],
      ['K3UI.i18n.setLocale(code)', 'void', 'Switch locale'],
    ],
  },
  'color-palettes': {
    init: [
      ['theme.seed', 'string (hex)', '#3F51B5', 'Dynamic color seed (MD2 Indigo 500)'],
      [
        'theme.variant',
        "'tonalspot'|'vibrant'|'fidelity'|'expressive'|'content'|…",
        'tonalspot',
        'MCU scheme (Content = Noph default)',
      ],
      ['theme.contrast', "'default'|'medium'|'high'", 'default', 'MCU contrastLevel'],
    ],
    methods: [
      ['K3UI.theme.apply(options)', 'void', 'Rebuild tonal ladders from seed'],
    ],
  },
  'color-extras': {
    init: [
      [
        '--k3-ref-palette-*',
        'CSS custom property',
        'static',
        'Reference ladders (not overwritten by theme.apply)',
      ],
    ],
    methods: [
      ['m2PaletteVar(name, tone)', 'string', 'var(--k3-ref-palette-…)'],
      ['m2PaletteHex(name, tone)', 'string|undefined', 'Raw hex swatch'],
    ],
  },
  elevation: {
    properties: [
      ['.k3-elevation-0…5', 'CSS class', '—', 'Shadow stack + surface tint'],
      ['--k3-sys-elevation-level0…5', 'CSS custom property', '—', 'box-shadow token'],
    ],
  },
  grid: {
    properties: [
      ['.k3-layout-grid', 'CSS class', '—', 'Column tracks + gutter'],
      ['.k3-container / .k3-container-none', 'CSS class', '—', 'Body max vs full-bleed (≥905)'],
      ['.k3-col-span-* / .k3-col-full', 'CSS class', '—', 'Column spans'],
      ['.k3-demo-cols-2|3|4', 'CSS class', '—', 'Equal share of columns'],
    ],
  },
  motion: {
    properties: [
      ['--k3-sys-motion-duration-*', 'CSS custom property', '—', 'Spatial / effects durations'],
      ['--k3-sys-motion-easing-*', 'CSS custom property', '—', 'Cubic-bezier / spring easings'],
      ['data-k3-reduce-motion', 'HTML attribute', '—', 'Force reduced motion on host'],
    ],
  },
  shapes: {
    properties: [
      ['--k3-sys-shape-corner-*', 'CSS custom property', '—', 'none → full corner roles'],
      ['.k3-shape-*', 'CSS class', '—', 'Unit SVG shape helpers'],
    ],
  },
  spacing: {
    properties: [
      ['--k3-sys-spacing-space*', 'CSS custom property', '—', 'space0…900 (space100 = 8dp)'],
      ['.k3-p-* / .k3-m-* / .k3-gap-*', 'CSS class', '—', 'Padding / margin / gap helpers'],
      ['--k3-layout-gutter', 'CSS custom property', 'space100', 'Inter-column gap'],
    ],
  },
  typography: {
    properties: [
      ['.k3-{role}', 'CSS class', '—', 'Type scale role (display→label)'],
      ['.k3-{role}-emphasized', 'CSS class', '—', 'Emphasized weight step'],
      ['--k3-sys-typescale-*', 'CSS custom property', '—', 'size · line-height · weight · tracking'],
    ],
  },
  'material-symbols': {
    properties: [
      ['data-k3-icon', 'string', '—', 'Ligature name (Material Symbols snake_case)'],
      ['FILL / wght / GRAD / opsz', 'font axes', '0 / 400 / 0 / 48', 'Variable font axes'],
    ],
    slots: { na: 'Ligature markup — no custom element slots' },
    events: { na: 'Browser page — click copies markup; no CE events' },
  },
};

/** Global Init table (also shown on home). */
export const INIT_SECTION: DocTableSection = {
  id: 'init',
  title: 'Init',
  columns: OPTION_COLS,
  rows: [
    ['locale', 'LocaleCode', 'detect', 'i18n locale (fr / en / …)'],
    ['theme.seed', 'string', '#3F51B5', 'Dynamic color seed (MD2 Indigo 500)'],
    [
      'theme.mode',
      "'light'|'dark'|'auto'|'system'",
      'auto',
      'auto = 07–18h light · system = OS',
    ],
    [
      'theme.variant',
      "'tonalspot'|'vibrant'|'fidelity'|'expressive'|'monochrome'|'neutral'|'rainbow'|'fruitsalad'",
      'tonalspot',
      'MCU scheme variant',
    ],
    ['theme.contrast', "'default'|'medium'|'high'", 'default', 'MCU contrastLevel 0 / 0.5 / 1'],
    ['theme.motion', "'expressive'|'standard'|'fluid'", 'expressive', 'Motion tokens'],
    ['components', "'all'|string[]", 'all', 'Which CE to register'],
    ['debug', 'boolean|{level}', 'false', 'Verbose logger'],
    ['haptic', 'boolean', 'true', 'Mobile vibrate'],
  ],
};

/** i18n keys for mounted API / theming table headings (`createDocTable`). */
export const DOC_TABLE_TITLE_I18N: Record<string, string> = {
  specs: 'doc.section.specs',
  properties: 'doc.section.properties',
  methods: 'doc.section.methods',
  events: 'doc.section.events',
  slots: 'doc.section.slots',
  'css-parts': 'doc.section.cssParts',
  options: 'doc.section.options',
  init: 'doc.section.init',
  theming: 'doc.section.theming',
  keyboard: 'doc.section.keyboard',
  motion: 'doc.section.motion',
};

const SECTION_META: { id: DocTableId; title: string; columns: string }[] = [
  { id: 'specs', title: 'Specs', columns: SPEC_COLS },
  { id: 'properties', title: 'Properties', columns: PROP_COLS },
  { id: 'methods', title: 'Methods', columns: METHOD_COLS },
  { id: 'events', title: 'Events', columns: EVENT_COLS },
  { id: 'slots', title: 'Slots', columns: SLOT_COLS },
  { id: 'css-parts', title: 'CSS parts', columns: PART_COLS },
  { id: 'options', title: 'Options', columns: OPTION_COLS },
  { id: 'init', title: 'Init', columns: OPTION_COLS },
  { id: 'theming', title: 'Theming', columns: THEMING_COLS },
  { id: 'keyboard', title: 'Keyboard', columns: KEYBOARD_COLS },
  { id: 'motion', title: 'Motion', columns: MOTION_COLS },
];

/** Resolve all doc tables for a page id. */
export function docTablesForPage(pageId: string): DocTableSection[] {
  const out: DocTableSection[] = [];
  const specs = COMPONENT_SPECS[pageId];
  if (specs?.length) {
    out.push({
      id: 'specs',
      title: 'Specs',
      columns: SPEC_COLS,
      rows: specsToRows(specs),
    });
  }
  const api = COMPONENT_API[pageId];
  if (api) {
    for (const meta of SECTION_META) {
      if (meta.id === 'specs') continue;
      const rows = api[meta.id as keyof typeof api];
      if (!rows || isDocTableNa(rows) || !rows.length) continue;
      const s = section(meta.id, meta.title, meta.columns, rows);
      if (s) out.push(s);
    }
  }
  return out;
}

/**
 * Parse a pure string-literal union (`'a'|'b'|…`) into bare values.
 * Empty `''` stays the two-quote glyph as one chip label.
 * Returns null if the cell is not that shape (mixed types, …).
 */
export function parseStringLiteralUnion(raw: string): string[] | null {
  const t = raw.trim();
  if (!t) return null;
  const parts = t.split(/\s*\|\s*/);
  if (!parts.length) return null;
  const out: string[] = [];
  for (const part of parts) {
    const m = part.match(/^(['"])(.*)\1$/);
    if (!m) return null;
    /* Keep visual '' for empty string — never emit a blank chip */
    out.push(m[2].length ? m[2] : "''");
  }
  return out.length ? out : null;
}

/** Strip a single quoted literal → chip text (`''` stays visible). */
export function formatChipLabel(raw: string): string {
  const t = raw.trim();
  if (t === "''" || t === '""') return "''";
  const m = t.match(/^(['"])(.*)\1$/);
  if (m) return m[2].length ? m[2] : "''";
  return t;
}

/**
 * material-web.dev API tables: every technical cell is chip(s).
 * Unions → one chip per literal; otherwise one chip for the whole value.
 */
export function chipLabelsForCell(raw: string): string[] {
  const t = raw.trim();
  if (!t) return [];
  return parseStringLiteralUnion(t) ?? [formatChipLabel(t)];
}

/** Prose columns — not chipped (material-web Properties has no Description col). */
const PROSE_COL = /^(description|notes?|effect|action|reduced motion)$/i;

function appendCodeChip(host: HTMLElement, text: string): void {
  const code = document.createElement('code');
  code.textContent = text;
  host.append(code);
}

/**
 * Never set display:flex on td/th — it breaks table row/column geometry.
 * Chips live in an inner wrap instead (material-web.dev style).
 */
function fillDocTableCell(cell: HTMLElement, raw: string, prose: boolean): void {
  if (!raw) {
    cell.textContent = '';
    return;
  }
  if (prose) {
    cell.textContent = raw;
    return;
  }
  const labels = chipLabelsForCell(raw);
  if (!labels.length) {
    cell.textContent = '';
    return;
  }
  const wrap = document.createElement('div');
  wrap.className = 'doc-m3-table__chips';
  for (const lit of labels) appendCodeChip(wrap, lit);
  cell.append(wrap);
}

/** Build native <table> for light-DOM pierce styles (`_table.scss` = material.io). */
function buildM3Table(section: DocTableSection): HTMLElement {
  const cols = section.columns
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const wrap = document.createElement('div');
  wrap.className = 'doc-m3-table-wrap k3-scroll k3-scroll--x';

  const table = document.createElement('table');
  table.className = 'doc-m3-table';
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  for (const c of cols) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = c;
    hr.append(th);
  }
  thead.append(hr);
  const tbody = document.createElement('tbody');
  for (const row of section.rows) {
    const tr = document.createElement('tr');
    for (let i = 0; i < cols.length; i++) {
      const cell = document.createElement(i === 0 ? 'th' : 'td');
      if (i === 0) (cell as HTMLTableCellElement).scope = 'row';
      const raw = row[i] ?? '';
      fillDocTableCell(cell, raw, PROSE_COL.test(cols[i] ?? ''));
      tr.append(cell);
    }
    tbody.append(tr);
  }
  table.append(thead, tbody);
  wrap.append(table);
  return wrap;
}

/**
 * Build an m3.material.io Specs-style table section (native table + doc-m3-table).
 */
export function createDocTable(section: DocTableSection): HTMLElement {
  const wrap = document.createElement('section');
  wrap.className = 'doc-table';
  wrap.dataset.docTable = section.id;

  const title = document.createElement('h2');
  title.className = 'doc-table-title';
  const i18nKey = DOC_TABLE_TITLE_I18N[section.id];
  if (i18nKey) title.dataset.i18n = i18nKey;
  title.textContent = section.title;

  wrap.append(title, buildM3Table(section));
  return wrap;
}

/** Mount all tables for a page (replaces prior `.doc-tables` block). */
export function mountDocTables(page: HTMLElement, pageId: string): void {
  page.querySelector('.doc-tables')?.remove();
  let sections = docTablesForPage(pageId);
  /* Styles pages already render Specs inside `.token-scale` */
  if (page.querySelector('.token-scale k3-table, .token-scale .doc-table-title')) {
    sections = sections.filter((s) => s.id !== 'specs');
  }
  if (!sections.length) return;

  const host = document.createElement('div');
  host.className = 'doc-tables';
  for (const s of sections) host.append(createDocTable(s));
  page.appendChild(host);
}

/** Mount a single table into a host (Styles token pages). */
export function mountTableIn(host: HTMLElement, section: DocTableSection): void {
  host.replaceChildren();
  const el = createDocTable(section);
  host.append(...el.children);
}
