/**
 * Playground sheet demos — connected button-groups ↔ k3-sheet show/hide.
 * Selection stays until scrim / Escape / close (`k3-close-end`).
 */

type SheetEl = HTMLElement & {
  show: () => Promise<boolean>;
  hide: () => Promise<boolean>;
  modal?: boolean;
};

type GroupChild = HTMLElement & { selected?: boolean; value?: string };

const SHEET_GROUP_IDS = [
  'sheet-bottom-group',
  'sheet-side-docked-group',
  'sheet-side-modal-group',
  'sheet-side-detached-group',
] as const;

const SHEET_CLOSE_BUTTONS: ReadonlyArray<readonly [string, string]> = [
  ['sheet-bottom-close', 'bottom'],
  ['sheet-skip-close', 'skip'],
  ['sheet-peek-close', 'peek'],
  ['sheet-bottom-full-close', 'full'],
  ['sheet-side-start-docked-close', 'side-start-docked'],
  ['sheet-side-end-docked-close', 'side-end-docked'],
  ['sheet-side-start-modal-close', 'side-start-modal'],
  ['sheet-side-close', 'side-end-modal'],
  ['sheet-side-start-detached-close', 'side-start-detached'],
  ['sheet-side-end-detached-close', 'side-end-detached'],
];

function sheetMap(): Record<string, SheetEl | null> {
  return {
    bottom: document.getElementById('sheet-bottom') as SheetEl | null,
    skip: document.getElementById('sheet-skip') as SheetEl | null,
    peek: document.getElementById('sheet-peek') as SheetEl | null,
    full: document.getElementById('sheet-bottom-full') as SheetEl | null,
    'side-start-docked': document.getElementById('sheet-side-start-docked') as SheetEl | null,
    'side-end-docked': document.getElementById('sheet-side-end-docked') as SheetEl | null,
    'side-start-modal': document.getElementById('sheet-side-start-modal') as SheetEl | null,
    'side-end-modal': document.getElementById('sheet-side') as SheetEl | null,
    'side-start-detached': document.getElementById('sheet-side-start-detached') as SheetEl | null,
    'side-end-detached': document.getElementById('sheet-side-end-detached') as SheetEl | null,
  };
}

function clearDemoButton(btn: GroupChild | null | undefined): void {
  if (!btn) return;
  btn.selected = false;
  btn.removeAttribute('selected');
}

function findDemoButton(key: string): GroupChild | null {
  for (const id of SHEET_GROUP_IDS) {
    const group = document.getElementById(id);
    if (!group) continue;
    for (const child of Array.from(group.children)) {
      const btn = child as GroupChild;
      if (String(btn.value ?? btn.getAttribute('value') ?? '') === key) return btn;
    }
  }
  return null;
}

function clearOtherDemoButtons(exceptKey: string): void {
  for (const id of SHEET_GROUP_IDS) {
    const group = document.getElementById(id);
    if (!group) continue;
    for (const child of Array.from(group.children)) {
      const btn = child as GroupChild;
      const v = String(btn.value ?? btn.getAttribute('value') ?? '');
      if (v && v !== exceptKey) clearDemoButton(btn);
    }
  }
}

/** Wire sheet overview demos (button-groups + close actions). */
export function wireSheetDemos(): void {
  const sheetByDemo = sheetMap();

  /* Lit Boolean default modal=true — force docked demos to standard (no scrim). */
  for (const key of ['side-start-docked', 'side-end-docked'] as const) {
    const docked = sheetByDemo[key];
    if (docked) docked.modal = false;
  }

  const hideOtherSheets = (exceptKey: string): void => {
    for (const [key, sheet] of Object.entries(sheetByDemo)) {
      if (key !== exceptKey && sheet) void sheet.hide();
    }
  };

  const wireSheetGroup = (groupId: string): void => {
    document.getElementById(groupId)?.addEventListener('k3-change', ((e: Event) => {
      if (e.target !== e.currentTarget) return;
      const detail = (e as CustomEvent<{ selected?: GroupChild; values?: string[] }>).detail;
      const values = detail?.values ?? [];
      const key = String(values[0] ?? detail?.selected?.value ?? '').trim();
      if (!key || values.length === 0) {
        const group = e.currentTarget as HTMLElement;
        for (const child of Array.from(group.children)) {
          const btn = child as GroupChild;
          const v = String(btn.value ?? btn.getAttribute('value') ?? '');
          if (v && sheetByDemo[v]) void sheetByDemo[v]?.hide();
        }
        return;
      }
      clearOtherDemoButtons(key);
      hideOtherSheets(key);
      const selected = detail?.selected ?? findDemoButton(key);
      if (selected) {
        selected.selected = true;
        selected.setAttribute('selected', '');
      }
      void sheetByDemo[key]?.show();
    }) as EventListener);
  };

  for (const id of SHEET_GROUP_IDS) wireSheetGroup(id);

  for (const [key, sheet] of Object.entries(sheetByDemo)) {
    sheet?.addEventListener('k3-close-end', (() => {
      clearDemoButton(findDemoButton(key));
    }) as EventListener);
  }

  for (const [id, key] of SHEET_CLOSE_BUTTONS) {
    document.getElementById(id)?.addEventListener('k3-click', ((e: Event) => {
      if (e.target !== e.currentTarget) return;
      void sheetByDemo[key]?.hide();
    }) as EventListener);
  }
}
