import { html, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';
import {
  K3Element,
  runOpenClose,
  attachOverlayInvokerCommands,
  overlayStack,
} from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import { searchViewStyles } from './search-view.styles.js';
import type { K3Search } from './search.js';
import {
  createSearchViewState,
  reduceSearchView,
  type SearchViewEvent,
  type SearchViewState,
} from './search-view.state.js';

/**
 * Full-screen search surface — back affordance · 'k3-search' · results slot.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — SearchBar.kt /
 *   SearchView, tokens/SearchViewTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/search/specs
 * Deviations: web overlay stack + Escape; embedded `k3-search` owns input.
 *
 * @fires k3-open-start · k3-open-end · k3-close-start · k3-close-end
 * @fires k3-search-input '{ query }'
 */
export class K3SearchView extends K3Element {
  static override styles = [hostReset, ...searchViewStyles];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ attribute: 'search-placeholder' }) searchPlaceholder = '';
  /** Initial query forwarded to embedded k3-search. */
  @property() query = '';

  @query('k3-search') private searchEl!: K3Search;

  private invokerDispose: (() => void) | null = null;
  private onStackEscape = (): void => {
    void this.hide('escape');
  };

  /** Snapshot for the pure reducer (no DOM). */
  private searchViewSnapshot(): SearchViewState {
    return createSearchViewState({
      phase: this.open ? 'open' : 'closed',
      query: this.query,
    });
  }

  /**
   * Applies one search-view transition from {@link reduceSearchView}.
   * @param e - Event for the reducer.
   */
  private applySearchViewEvent(e: SearchViewEvent): SearchViewState {
    const next = reduceSearchView(this.searchViewSnapshot(), e);
    if ((next.phase === 'open') !== this.open) this.open = next.phase === 'open';
    if (next.query !== this.query) this.query = next.query;
    return next;
  }

  /** Open the full-screen search surface and focus the field. */
  async show(): Promise<void> {
    if (this.open) return;
    await runOpenClose(this, 'open', async () => {
      this.applySearchViewEvent({ type: 'open' });
      await this.updateComplete;
      overlayStack.push(this, this.onStackEscape);
      queueMicrotask(() => this.searchEl?.focus());
    });
  }

  /**
   * Close the full-screen search surface.
   * @param source - Close reason for lifecycle events.
   */
  async hide(source: 'user' | 'api' | 'escape' | 'backdrop' = 'api'): Promise<void> {
    if (!this.open) return;
    await runOpenClose(
      this,
      'close',
      async () => {
        this.applySearchViewEvent({ type: 'close' });
        overlayStack.remove(this);
        await this.updateComplete;
        this.emit('k3-search-view-close', { source });
      },
      { source },
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.invokerDispose = attachOverlayInvokerCommands(this);
    this.setAttribute('role', 'presentation');
  }

  override disconnectedCallback(): void {
    this.invokerDispose?.();
    this.invokerDispose = null;
    overlayStack.remove(this);
    super.disconnectedCallback();
  }

  private onBack = (): void => {
    void this.hide('user');
  };

  private onLayerKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && overlayStack.isTop(this)) {
      e.preventDefault();
      void this.hide('escape');
    }
  };

  private onSearchInput = (e: Event): void => {
    const detail = (e as CustomEvent<{ value?: string }>).detail;
    const query = detail?.value ?? this.searchEl?.value ?? '';
    this.applySearchViewEvent({ type: 'query', query });
    this.emit('k3-search-input', { query: this.query });
  };

  override render() {
    const ph =
      this.searchPlaceholder || i18n.t('search.placeholder', 'Search');
    const backLabel = i18n.t('searchView.back', 'Back');

    return html`
      <div
        class=${this.open ? 'layer open' : 'layer'}
        part="surface"
        aria-hidden=${this.open ? 'false' : 'true'}
        @keydown=${this.onLayerKeydown}
      >
        ${this.open
          ? html`
              <header class="header" part="header">
                <k3-icon-button
                  variant="standard"
                  aria-label=${backLabel}
                  @click=${this.onBack}
                >
                  <span
                    class="ms notranslate"
                    translate="no"
                    lang="zxx"
                    data-k3-icon="arrow_back"
                    aria-hidden="true"
                  ></span>
                </k3-icon-button>
                <div class="search-host" part="search">
                  <k3-search
                    .value=${this.query}
                    placeholder=${ph}
                    @k3-input=${this.onSearchInput}
                  ></k3-search>
                </div>
              </header>
              <div class="body k3-scroll" part="results">
                <slot name="results"></slot>
                <slot></slot>
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

export default K3SearchView;

if (!customElements.get('k3-search-view')) {
  customElements.define('k3-search-view', K3SearchView);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-search-view': K3SearchView;
  }
}