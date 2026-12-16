import { html, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  K3Element,
  runOpenClose,
  hasNamedSlot,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { searchStyles } from './search.styles.js';
import {
  createSearchState,
  reduceSearch,
  searchShowClear,
  type SearchEvent,
  type SearchState,
} from './search.state.js';

/**
 * Google-style search — pill (shape full) · leading icon · clearable.
 *
 * Optional 'trailing' slot (after a divider) for mic / lens / actions.
 * Suggestions panel via 'suggestions' slot.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SearchBar.kt,
 *   tokens/SearchBarTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/search/specs
 * Deviations: slotted suggestions panel; clearable is a K3ui affordance.
 *
 * @fires k3-input · k3-change · k3-clear
 */
export class K3Search extends K3Element {
  static override styles = [hostReset, searchStyles];

  @property() value = '';
  @property() placeholder = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Show trailing clear when there is a value (default on). */
  @property({ type: Boolean, reflect: true }) clearable = true;

  @state() private open = false;
  @state() private focused = false;
  @state() private hasTrailing = false;
  @state() private hasSuggestions = false;

  @query('.control') private controlEl!: HTMLInputElement;

  private blurCloseTimer = 0;

  /** Snapshot for the pure reducer (no DOM). */
  private searchSnapshot(): SearchState {
    return createSearchState({
      focused: this.focused,
      suggestionsOpen: this.open,
      value: this.value,
      disabled: this.disabled,
      clearable: this.clearable,
      hasSuggestions: this.hasSuggestions,
    });
  }

  /**
   * Applies one search transition from {@link reduceSearch}.
   * @param e - Event for the reducer.
   */
  private applySearchEvent(e: SearchEvent): SearchState {
    const next = reduceSearch(this.searchSnapshot(), e);
    this.focused = next.focused;
    this.open = next.suggestionsOpen;
    if (next.value !== this.value) this.value = next.value;
    return next;
  }

  private get showClear(): boolean {
    return searchShowClear(this.searchSnapshot());
  }

  private syncSlots = (): void => {
    this.hasTrailing = hasNamedSlot(this, 'trailing');
    this.hasSuggestions = hasNamedSlot(this, 'suggestions');
    if (!this.hasSuggestions && this.open) this.closeSuggestions();
  };

  private syncHostState(): void {
    this.toggleAttribute('data-focused', this.focused);
    this.toggleAttribute('data-populated', !!this.value);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    queueMicrotask(() => {
      this.syncSlots();
      this.syncHostState();
    });
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.shadowRoot?.querySelector('slot[name="trailing"]')?.addEventListener(
      'slotchange',
      this.syncSlots,
    );
    this.shadowRoot
      ?.querySelector('slot[name="suggestions"]')
      ?.addEventListener('slotchange', this.syncSlots);
    /* Non-passive — must preventDefault so shell-scroll does not steal the wheel. */
    this.shadowRoot?.querySelector('.panel')?.addEventListener(
      'wheel',
      this.onSuggestionsWheel as EventListener,
      { passive: false },
    );
    this.syncHostState();
  }

  override disconnectedCallback(): void {
    window.clearTimeout(this.blurCloseTimer);
    super.disconnectedCallback();
  }

  /** Open the suggestions panel (no-op if the slot is empty). */
  openSuggestions(): void {
    this.syncSlots();
    if (!this.hasSuggestions || this.disabled) return;
    void runOpenClose(this, 'open', async () => {
      this.applySearchEvent({ type: 'open-suggestions' });
    }, { source: 'api' });
  }

  /** Close the suggestions panel. */
  closeSuggestions(): void {
    if (!this.open) return;
    void runOpenClose(this, 'close', async () => {
      this.applySearchEvent({ type: 'close-suggestions' });
    }, { source: 'api' });
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      changed.has('value') ||
      changed.has('focused') ||
      changed.has('clearable') ||
      changed.has('disabled')
    ) {
      this.syncHostState();
    }
  }

  /** Focus the inner input. */
  focus(options?: FocusOptions): void {
    this.controlEl?.focus(options);
  }

  private onFocus = (): void => {
    window.clearTimeout(this.blurCloseTimer);
    const wasOpen = this.open;
    this.applySearchEvent({ type: 'focus' });
    if (this.open && !wasOpen) {
      void runOpenClose(this, 'open', async () => undefined, { source: 'api' });
    }
  };

  private onBlur = (): void => {
    this.applySearchEvent({ type: 'blur' });
    /* Delay so a click inside suggestions can fire first. */
    window.clearTimeout(this.blurCloseTimer);
    this.blurCloseTimer = window.setTimeout(() => this.closeSuggestions(), 150);
  };

  private onInput = (e: Event): void => {
    const v = (e.target as HTMLInputElement).value;
    const beforeOpen = this.open;
    this.applySearchEvent({ type: 'input', value: v });
    this.emit('k3-input', { value: v });
    this.syncSlots();
    if (this.open && !beforeOpen) {
      void runOpenClose(this, 'open', async () => undefined, { source: 'api' });
    } else if (!this.open && beforeOpen) {
      void runOpenClose(this, 'close', async () => undefined, { source: 'api' });
    }
  };

  private onChange = (): void => {
    this.emit('k3-change', { value: this.value });
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      if (this.open) {
        e.preventDefault();
        this.closeSuggestions();
      }
      return;
    }
    if (e.key === 'ArrowDown' && this.hasSuggestions) {
      this.openSuggestions();
    }
  };

  private clearValue = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    const before = this.value;
    this.applySearchEvent({ type: 'clear' });
    if (this.value === before) return;
    this.emit('k3-input', { value: '' });
    this.emit('k3-change', { value: '' });
    this.emit('k3-clear');
    this.closeSuggestions();
    queueMicrotask(() => this.controlEl?.focus());
  };

  /** Keep focus in the field when clicking a suggestion row. */
  private onSuggestionsMouseDown = (e: MouseEvent): void => {
    e.preventDefault();
  };

  /**
   * Wheel over slotted list items must scroll the suggestions host — not
   * '.shell-scroll' behind the overlay (shadow scrollports + slots are flaky).
   */
  private onSuggestionsWheel = (e: WheelEvent): void => {
    const path = e.composedPath();
    const scrollHost = path.find(
      (n): n is HTMLElement => n instanceof HTMLElement && n.slot === 'suggestions',
    );
    const el =
      scrollHost ??
      (
        this.shadowRoot?.querySelector('.panel > slot') as HTMLSlotElement | null
      )?.assignedElements()[0];
    if (!(el instanceof HTMLElement)) return;
    const { scrollHeight, clientHeight } = el;
    if (scrollHeight <= clientHeight + 1) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const delta =
      e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * clientHeight : e.deltaY;
    el.scrollTop += delta;
    e.preventDefault();
    e.stopPropagation();
  };

  override render() {
    const ph = this.placeholder || i18n.t('search.placeholder', 'Search');

    return html`
      <div class="field" part="field">
        <span class="leading" part="leading-icon" aria-hidden="true">
          <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="search"></span>
        </span>

        <input
          class="control"
          part="input"
          type="search"
          .value=${this.value}
          placeholder=${ph}
          ?disabled=${this.disabled}
          autocomplete="off"
          spellcheck="false"
          aria-label=${ph}
          @input=${this.onInput}
          @change=${this.onChange}
          @keydown=${this.onKeyDown}
          @focus=${this.onFocus}
          @blur=${this.onBlur}
        />

        <button
          type="button"
          class=${classMap({ clear: true, has: this.showClear })}
          part="clear"
          tabindex=${this.showClear ? 0 : -1}
          aria-label=${i18n.t('search.clear', 'Clear search')}
          aria-hidden=${this.showClear ? 'false' : 'true'}
          ?disabled=${this.disabled}
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${this.clearValue}
        >
          <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="close"></span>
        </button>

        <span class=${classMap({ divider: true, has: this.hasTrailing })} part="divider"></span>
        <span
          class=${classMap({ trailing: true, has: this.hasTrailing })}
          part="trailing"
        >
          <slot name="trailing" @slotchange=${this.syncSlots}></slot>
        </span>
      </div>

      <div
        class=${classMap({
          panel: true,
          open: this.open && this.hasSuggestions,
          empty: !this.hasSuggestions,
        })}
        part="suggestions"
        @mousedown=${this.onSuggestionsMouseDown}
      >
        <slot name="suggestions" @slotchange=${this.syncSlots}></slot>
      </div>
    `;
  }
}

export default K3Search;

if (!customElements.get('k3-search')) {
  customElements.define('k3-search', K3Search);
}
