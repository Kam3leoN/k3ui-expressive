import { html, css, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, hasSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  createDividerState,
  reduceDivider,
  type DividerEvent,
  type DividerState,
} from './divider.state.js';

/** Label typography for the middle-title horizontal divider. */
export type DividerSize = 'sm' | 'md' | 'lg' | 'xl';

/** Horizontal label alignment when a title is present. */
export type DividerAlign = 'start' | 'center' | 'end';

function isDividerSize(v: string): v is DividerSize {
  return v === 'sm' || v === 'md' || v === 'lg' || v === 'xl';
}

function isDividerAlign(v: string): v is DividerAlign {
  return v === 'start' || v === 'center' || v === 'end';
}

/**
 * Divider — horizontal (default) or vertical hairline.
 *
 * With a 'label' (or default slot), renders the Jannah-style **middle title**
 * pattern: line · title · line (large format via 'size').
 *
 * ```html
 * <k3-divider></k3-divider>
 * <k3-divider inset></k3-divider>
 * <k3-divider size="lg">Shop Now</k3-divider>
 * <k3-divider label="Shop Now" size="xl"></k3-divider>
 * ```
 *
 * Tokens: '--k3-divider-space' · '--k3-divider-inset-start-size' ·
 * '--k3-divider-inset-end-size' (list-driven) · '--k3-divider-gap' ·
 * '--k3-divider-thickness'.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — Divider.kt
 *   (HorizontalDivider / VerticalDivider), tokens/DividerTokens.kt
 *   (VERSION 41.1.19)
 * @slot - Optional title when 'label' is empty (horizontal labeled mode)
 * @csspart line - Hairline segment(s)
 * @csspart label - Middle title
 * @cssprop --k3-divider-space - Block margin around a plain hr
 * @cssprop --k3-divider-gap - Space between lines and title
 * @cssprop --k3-divider-thickness - Line thickness (default 1px)
 * @see https://m3.material.io/components/divider/overview
 * Deviations: labeled middle-title pattern is a K3ui extension; Compose-port
 *   layers: `divider.state.ts` · `divider.tokens.ts`.
 */
export class K3Divider extends K3Element {
  static override styles = [
    hostReset,
    css`
      :host {
        display: block;
        width: 100%;
        color: var(--k3-sys-color-on-surface);
        font-family: var(--k3-ref-typeface-brand, var(--k3-ref-typeface-plain));
        --k3-divider-gap: var(--k3-sys-spacing-space200, 1rem);
        --k3-divider-thickness: 1px;
        --k3-divider-line: var(--k3-sys-color-outline);
      }

      hr {
        border: 0;
        border-block-start: var(--k3-divider-thickness) solid
          var(--k3-sys-color-outline-variant);
        margin: var(--k3-divider-space, 0.5rem) 0;
      }

      :host([inset]:not([data-labeled])) hr {
        margin-inline-start: var(--k3-divider-inset-start-size, 1rem);
        margin-inline-end: var(--k3-divider-inset-end-size, 0);
      }

      :host([vertical]) {
        display: inline-block;
        width: auto;
        height: 100%;
      }

      :host([vertical]) hr {
        height: 100%;
        width: 0;
        border-inline-start: var(--k3-divider-thickness) solid
          var(--k3-sys-color-outline-variant);
        border-block-start: 0;
        margin: 0 0.5rem;
      }

      /* Middle-title pattern (Shop Now) */
      :host([data-labeled]) {
        display: flex;
        align-items: center;
        gap: var(--k3-divider-gap);
        width: 100%;
        margin-block: var(--k3-divider-space, 0.5rem);
      }

      :host([data-labeled][inset]) {
        padding-inline-start: var(--k3-divider-inset-start-size, 1rem);
        padding-inline-end: var(--k3-divider-inset-end-size, 0);
        box-sizing: border-box;
      }

      .line {
        flex: 1 1 0;
        min-width: var(--k3-sys-spacing-space200, 1rem);
        height: 0;
        border: 0;
        border-block-start: var(--k3-divider-thickness) solid var(--k3-divider-line);
        margin: 0;
        align-self: center;
      }

      :host([align='start']) .line--start,
      :host([align='end']) .line--end {
        flex: 0 0 0;
        min-width: 0;
        border: 0;
      }

      .title {
        flex: 0 0 auto;
        margin: 0;
        padding: 0;
        color: var(--k3-sys-color-on-surface);
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: 0.01em;
        white-space: nowrap;
        text-align: center;
      }

      /* Ladder: sm 24 · md 32 · lg 45 · xl 57. */
      :host([size='sm']) .title {
        font-size: var(--k3-sys-typescale-headline-small-size, 1.5rem);
        font-weight: 700;
        line-height: var(--k3-sys-typescale-headline-small-line-height, 2rem);
      }

      :host([size='md']) .title,
      :host(:not([size])) .title {
        font-size: var(--k3-sys-typescale-headline-large-size, 2rem);
        font-weight: 700;
        line-height: var(--k3-sys-typescale-headline-large-line-height, 2.5rem);
      }

      :host([size='lg']) .title {
        font-size: var(--k3-sys-typescale-display-medium-size, 2.8125rem);
        font-weight: 700;
        line-height: var(--k3-sys-typescale-display-medium-line-height, 3.25rem);
      }

      :host([size='xl']) .title {
        font-size: var(--k3-sys-typescale-display-large-size, 3.5625rem);
        font-weight: 700;
        line-height: var(--k3-sys-typescale-display-large-line-height, 4rem);
      }
    `,
  ];

  /** Indent the line (list / plain modes). */
  @property({ type: Boolean, reflect: true }) inset = false;

  /** Vertical hairline (labeled middle-title is ignored). */
  @property({ type: Boolean, reflect: true }) vertical = false;

  /**
   * Middle title text. Prefer the default slot for rich content;
   * 'label' is also used as the accessible name when set.
   */
  @property() label = '';

  /** Title typography: sm · md · lg · xl (grand format). */
  @property({ reflect: true }) size: DividerSize = 'md';

  /** Label placement relative to the lines. */
  @property({ reflect: true }) align: DividerAlign = 'center';

  /** Snapshot for the pure reducer (no DOM). */
  private dividerSnapshot(): DividerState {
    return createDividerState({
      orientation: this.vertical ? 'vertical' : 'horizontal',
      inset: this.inset,
      labeled: this.isLabeled(),
    });
  }

  /**
   * Applies one configuration transition from {@link reduceDivider}.
   * @param e - Event for the reducer.
   */
  private applyDividerEvent(e: DividerEvent): DividerState {
    return reduceDivider(this.dividerSnapshot(), e);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size') && !isDividerSize(this.size)) this.size = 'md';
    if (changed.has('align') && !isDividerAlign(this.align)) this.align = 'center';
    const labeled = this.isLabeled();
    this.applyDividerEvent({
      type: 'reconfigure',
      orientation: this.vertical ? 'vertical' : 'horizontal',
      inset: this.inset,
      labeled,
    });
    this.toggleAttribute('data-labeled', labeled);
    if (labeled) {
      this.setAttribute('role', 'separator');
      const name = this.label.trim() || this.lightTitleText();
      if (name) this.setAttribute('aria-label', name);
      else this.removeAttribute('aria-label');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
    }
  }

  /** Plain text / unslotted elements in light DOM (before shadow slot exists). */
  private lightTitleText(): string {
    let out = '';
    for (const n of this.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) out += n.textContent ?? '';
      else if (n.nodeType === Node.ELEMENT_NODE) {
        const el = n as Element;
        if (!el.hasAttribute('slot') || el.getAttribute('slot') === '') {
          out += el.textContent ?? '';
        }
      }
    }
    return out.trim();
  }

  private hasLightTitle(): boolean {
    return this.lightTitleText().length > 0;
  }

  private isLabeled(): boolean {
    if (this.vertical) return false;
    return Boolean(this.label.trim()) || this.hasLightTitle() || hasSlot(this);
  }

  private onSlotChange(): void {
    this.requestUpdate();
  }

  private renderLabeled(): TemplateResult {
    const text = this.label.trim();
    return html`
      <hr class="line line--start" part="line" aria-hidden="true" />
      <span class="title" part="label">
        ${text ? text : html`<slot @slotchange=${this.onSlotChange}></slot>`}
      </span>
      <hr class="line line--end" part="line" aria-hidden="true" />
      ${text ? html`<slot hidden @slotchange=${this.onSlotChange}></slot>` : nothing}
    `;
  }

  override render(): TemplateResult {
    if (this.isLabeled()) {
      return this.renderLabeled();
    }
    return html`<hr part="line" /><slot hidden @slotchange=${this.onSlotChange}></slot>`;
  }
}

export default K3Divider;

if (!customElements.get('k3-divider')) {
  customElements.define('k3-divider', K3Divider);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-divider': K3Divider;
  }
}
