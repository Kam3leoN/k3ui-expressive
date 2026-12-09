/**
 * Discord-style command picker for the assistant input.
 *
 *  - Type `/` → commands (name, option hint, description).
 *  - Pick one (↑ ↓ then Tab / Enter, or click) → `/k3ui ` and the option's
 *    autocomplete list appears; typing filters it (`/k3ui bout` → Boutons…).
 *  - Enter on a value picks the highlighted one and sends; Tab only fills.
 *  - Enter on an optional option left empty sends the bare command.
 *  - Escape closes the menu without closing the dialog.
 *
 * Built from `<k3-list>` / `<k3-list-item>`; focus never leaves the input.
 */
import type { CommandRegistry, SuggestionItem, Suggestions } from './commands.js';

type TranslateFn = (key: string, fallback?: string) => string;
type FieldEl = HTMLElement & { value?: string };

export interface CommandMenuOptions {
  field: FieldEl;
  /** Positioned ancestor the popup is appended to (just under the field). */
  container: HTMLElement;
  registry: CommandRegistry;
  t: TranslateFn;
  /** `above` when the field sits at the bottom (dialog footer). Default `below`. */
  placement?: 'above' | 'below';
}

export interface CommandMenu {
  readonly open: boolean;
  refresh(): void;
  close(): void;
  dispose(): void;
}

let menuSeq = 0;

export function attachCommandMenu(opts: CommandMenuOptions): CommandMenu {
  const { field, container, registry, t, placement = 'below' } = opts;
  const id = `assistant-cmd-menu-${++menuSeq}`;

  const menu = document.createElement('div');
  menu.className = 'assistant-cmd-menu';
  menu.id = id;
  menu.hidden = true;
  menu.innerHTML = `
    <div class="assistant-cmd-head"></div>
    <k3-list class="assistant-cmd-list" role="listbox"></k3-list>
    <p class="assistant-cmd-empty" hidden></p>`;
  container.append(menu);
  const head = menu.querySelector('.assistant-cmd-head') as HTMLElement;
  const list = menu.querySelector('.assistant-cmd-list') as HTMLElement;
  const empty = menu.querySelector('.assistant-cmd-empty') as HTMLElement;
  empty.textContent = t('playground.assistant.cmd.noMatch', 'No results');
  field.setAttribute('aria-controls', id);
  field.setAttribute('aria-expanded', 'false');

  let state: Suggestions | null = null;
  let active = 0;
  /** Arrow keys used since the list last changed (Enter then picks even if optional). */
  let navigated = false;
  /** Text at which Escape closed the menu — stays closed until it changes. */
  let dismissedAt: string | null = null;

  const text = () => String(field.value ?? '');

  const optionHint = (s: Suggestions['items'][number]) => {
    if (s.kind !== 'command') return '';
    return (s.command.options ?? [])
      .map((o) => (o.required ? `<${o.name}>` : `[${o.name}]`))
      .join(' ');
  };

  const renderHead = (s: Suggestions) => {
    head.replaceChildren();
    head.classList.toggle('is-commands', s.mode === 'commands');
    if (s.mode === 'commands') {
      head.textContent = t('playground.assistant.cmd.header', 'Commands');
      return;
    }
    const name = document.createElement('strong');
    name.textContent = `/${s.command!.name}`;
    const opt = document.createElement('span');
    opt.className = 'assistant-cmd-opt';
    opt.textContent = s.option!.name;
    const desc = document.createElement('span');
    desc.textContent = s.option!.required
      ? s.option!.description
      : `${s.option!.description} · ${t('playground.assistant.cmd.optional', 'optional')}`;
    head.append(name, opt, desc);
  };

  const renderItem = (item: SuggestionItem, index: number): HTMLElement => {
    const row = document.createElement('k3-list-item');
    row.setAttribute('interactive', '');
    row.setAttribute('role', 'option');
    row.id = `${id}-opt-${index}`;
    row.dataset.index = String(index);
    if (item.kind === 'command') {
      const icon = document.createElement('span');
      icon.slot = 'leading';
      icon.className = 'ms notranslate';
      icon.setAttribute('translate', 'no');
      icon.setAttribute('aria-hidden', 'true');
      icon.dataset.k3Icon = item.command.icon || 'code';
      const label = document.createElement('span');
      label.slot = 'headline';
      const name = document.createElement('strong');
      name.textContent = item.label;
      label.append(name);
      const hint = optionHint(item);
      if (hint) {
        const h = document.createElement('span');
        h.className = 'assistant-cmd-param';
        h.textContent = ` ${hint}`;
        label.append(h);
      }
      const sub = document.createElement('span');
      sub.slot = 'supporting';
      sub.textContent = item.command.description;
      row.append(icon, label, sub);
    } else {
      const label = document.createElement('span');
      label.slot = 'headline';
      label.textContent = item.choice.name;
      row.append(label);
      if (item.choice.description) row.setAttribute('meta', item.choice.description);
    }
    return row;
  };

  const highlight = () => {
    list.querySelectorAll<HTMLElement>('k3-list-item').forEach((row, i) => {
      const on = i === active;
      row.toggleAttribute('data-active', on);
      row.setAttribute('aria-selected', String(on));
      if (on) {
        field.setAttribute('aria-activedescendant', row.id);
        row.scrollIntoView?.({ block: 'nearest' });
      }
    });
  };

  const close = () => {
    if (menu.hidden && !state) return;
    menu.hidden = true;
    state = null;
    field.setAttribute('aria-expanded', 'false');
    field.removeAttribute('aria-activedescendant');
  };

  const refresh = () => {
    const value = text();
    if (dismissedAt !== null) {
      if (value === dismissedAt) return;
      dismissedAt = null;
    }
    const next = registry.suggest(value);
    if (!next) {
      close();
      return;
    }
    state = next;
    active = 0;
    navigated = false;
    renderHead(next);
    list.replaceChildren(...next.items.map(renderItem));
    empty.hidden = next.items.length > 0;
    /* Hug the field (above it in a footer, below it otherwise). */
    const fr = field.getBoundingClientRect();
    const cr = container.getBoundingClientRect();
    menu.dataset.placement = placement;
    if (placement === 'above') {
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.round(cr.bottom - fr.top + 8)}px`;
    } else {
      menu.style.bottom = 'auto';
      menu.style.top = `${Math.round(fr.bottom - cr.top + 4)}px`;
    }
    menu.hidden = false;
    field.setAttribute('aria-expanded', 'true');
    highlight();
  };

  const accept = (item: SuggestionItem) => {
    field.value = registry.accept(item);
    refresh();
    queueMicrotask(() => field.focus());
  };

  const onKey = (e: KeyboardEvent) => {
    if (menu.hidden || !state || e.isComposing) return;
    const n = state.items.length;
    const item = state.items[active];
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!n) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
        navigated = true;
        highlight();
        break;
      case 'Tab':
        if (!item || e.shiftKey) return;
        accept(item);
        break;
      case 'Enter': {
        if (!item) return; /* nothing to pick → normal send */
        if (state.mode === 'commands') {
          /* Command with options → fill it and show its autocomplete. */
          if (item.command.options?.length && registry.accept(item).trim() !== text().trim()) {
            accept(item);
            break;
          }
          field.value = registry.accept(item);
          close();
          return; /* let the field submit the form */
        }
        /* Options: an untouched optional value sends the bare command (`/k3ui` → list). */
        const optionalEmpty = !state.query && !state.option?.required && !navigated;
        if (!optionalEmpty) field.value = registry.accept(item);
        close();
        return; /* pick + send in one Enter (Tab only fills) */
      }
      case 'Escape':
        dismissedAt = text();
        close();
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
  };

  const onInput = () => refresh();
  /* Keep focus in the field while clicking the menu. */
  const onMenuDown = (e: PointerEvent) => e.preventDefault();
  const onMenuClick = (e: MouseEvent) => {
    const row = (e.target as Element).closest<HTMLElement>('k3-list-item');
    const index = Number(row?.dataset.index);
    const item = state?.items[index];
    if (item) accept(item);
  };
  let blurTimer = 0;
  const onFocusOut = () => {
    window.clearTimeout(blurTimer);
    blurTimer = window.setTimeout(() => {
      if (!field.matches(':focus-within')) close();
    }, 150);
  };
  const onFocusIn = () => {
    window.clearTimeout(blurTimer);
    if (text().startsWith('/')) refresh();
  };

  field.addEventListener('keydown', onKey, true);
  field.addEventListener('input', onInput);
  field.addEventListener('k3-input', onInput);
  field.addEventListener('focusout', onFocusOut);
  field.addEventListener('focusin', onFocusIn);
  menu.addEventListener('pointerdown', onMenuDown);
  menu.addEventListener('click', onMenuClick);

  return {
    get open() {
      return !menu.hidden;
    },
    refresh,
    close,
    dispose() {
      window.clearTimeout(blurTimer);
      field.removeEventListener('keydown', onKey, true);
      field.removeEventListener('input', onInput);
      field.removeEventListener('k3-input', onInput);
      field.removeEventListener('focusout', onFocusOut);
      field.removeEventListener('focusin', onFocusIn);
      menu.remove();
    },
  };
}
