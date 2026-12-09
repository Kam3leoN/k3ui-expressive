import { html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { K3Element, hasNamedSlot } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import {
  QuoteSpecs,
  defaultCornerForChip,
  isQuoteChip,
  isQuoteCorner,
  isQuoteLayout,
  isQuoteTiltDir,
  type QuoteChip,
  type QuoteCorner,
  type QuoteLayout,
  type QuoteTiltDir,
} from './quote.specs.js';
import { quoteStyles } from './quote.styles.js';

export type { QuoteChip, QuoteCorner, QuoteLayout, QuoteTiltDir } from './quote.specs.js';
export {
  QuoteSpecs,
  defaultCornerForChip,
  isQuoteChip,
  isQuoteCorner,
  isQuoteLayout,
  isQuoteTiltDir,
  resolveQuoteTiltDir,
} from './quote.specs.js';

/**
 * Material You quote — citation card with concave SVG author chip.
 *
 * Default 'chip="inset"' carves the author at bottom-end (bas-droite).
 * 'chip="tab"' protrudes at top-start (haut-gauche) unless corner is set.
 * Set `--k3-quote-notch-fill` to the surface behind the card so fillets match.
 *
 * ```html
 * <k3-quote author="Naruto Uzumaki">Inset · bottom-end.</k3-quote>
 * <k3-quote author="Alex" chip="tab">Tab · top-start.</k3-quote>
 * ```
 *
 * @see https://github.com/Kam3leoN/K3ui_OLD_v1
 */
export class K3Quote extends K3Element {
  static override styles = [hostReset, quoteStyles];

  /** Display name (or use 'slot="author"'). */
  @property()
  author = '';

  /**
   * Job title / subtitle (or use 'slot="role"').
   * Legacy attribute 'role' — prefer 'job-title'.
   */
  @property({ attribute: 'role' })
  job = '';

  /** Job title / subtitle — attribute 'job-title'. */
  @property({ attribute: 'job-title' })
  jobTitle = '';

  /**
   * Author chip corner. Defaults: inset → bottom-end · tab → top-start.
   */
  @property({ reflect: true })
  corner: QuoteCorner = QuoteSpecs.defaultCorner;

  /** 'inset' (carved, default) or 'tab' (protruding). */
  @property({ reflect: true })
  chip: QuoteChip = QuoteSpecs.defaultChip;

  /** True once the consumer sets corner (attr or API) — skips chip defaults. */
  private cornerExplicit = false;
  /** Guard so reflecting the chip default does not mark corner explicit. */
  private syncingDefaultCorner = false;

  /**
   * @deprecated No longer affects layout — use corner.
   * Kept so existing markup does not throw.
   */
  @property({ reflect: true })
  layout: QuoteLayout = QuoteSpecs.defaultLayout;

  /** @deprecated Tilt removed from the Material You surface. */
  @property({ type: Boolean, reflect: true })
  tilt = false;

  /** @deprecated */
  @property({ reflect: true, attribute: 'tilt-dir' })
  tiltDir: QuoteTiltDir = QuoteSpecs.defaultTiltDir;

  @state() private hasAuthorSlot = false;
  @state() private hasRoleSlot = false;

  @query('.author') private authorEl?: HTMLElement;
  @query('.author__name') private nameEl?: HTMLElement;

  private resizeObserver?: ResizeObserver;

  setAuthor(author: string): void {
    this.author = author;
  }

  setRole(job: string): void {
    this.job = job;
    if (this.jobTitle) this.jobTitle = job;
  }

  setCorner(corner: QuoteCorner): void {
    if (!isQuoteCorner(corner)) return;
    this.cornerExplicit = true;
    this.corner = corner;
  }

  setChip(chip: QuoteChip): void {
    if (!isQuoteChip(chip)) return;
    this.chip = chip;
    if (!this.cornerExplicit) this.applyDefaultCorner();
  }

  /** @deprecated */
  setLayout(layout: QuoteLayout): void {
    if (isQuoteLayout(layout)) this.layout = layout;
  }

  /** @deprecated */
  setTilt(_tilt: boolean): void {
    this.tilt = false;
  }

  /** @deprecated */
  setTiltDir(dir: QuoteTiltDir): void {
    if (isQuoteTiltDir(dir)) this.tiltDir = dir;
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    if (name === 'corner' && !this.syncingDefaultCorner) {
      this.cornerExplicit = value !== null;
    }
    super.attributeChangedCallback(name, old, value);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.cornerExplicit = this.hasAttribute('corner');
    if (!this.hasAttribute('chip')) this.chip = QuoteSpecs.defaultChip;
    if (!this.cornerExplicit) this.applyDefaultCorner();
    this.addEventListener('slotchange', this.syncSlots, true);
    this.syncSlots();
    /* Re-attached after a DOM move — the observer was dropped on disconnect. */
    if (this.hasUpdated) this.observeName();
  }

  private applyDefaultCorner(): void {
    const next = defaultCornerForChip(this.chip);
    if (this.corner === next && this.getAttribute('corner') === next) return;
    /* Lit reflects after update — keep the guard until then */
    this.syncingDefaultCorner = true;
    this.corner = next;
    void this.updateComplete.then(() => {
      this.syncingDefaultCorner = false;
    });
  }

  override disconnectedCallback(): void {
    this.removeEventListener('slotchange', this.syncSlots, true);
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    this.observeName();
  }

  private observeName(): void {
    this.fitAuthorWidth();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    if (typeof ResizeObserver !== 'undefined' && this.nameEl) {
      this.resizeObserver = new ResizeObserver(() => this.fitAuthorWidth());
      this.resizeObserver.observe(this.nameEl);
    }
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('chip') && !this.cornerExplicit) {
      this.applyDefaultCorner();
    }
    if (
      changed.has('author') ||
      changed.has('job') ||
      changed.has('jobTitle') ||
      changed.has('hasAuthorSlot') ||
      changed.has('hasRoleSlot')
    ) {
      this.fitAuthorWidth();
    }
  }

  private syncSlots = (): void => {
    const hasAuthorSlot = hasNamedSlot(this, 'author');
    const hasRoleSlot = hasNamedSlot(this, 'role');
    if (hasAuthorSlot !== this.hasAuthorSlot) this.hasAuthorSlot = hasAuthorSlot;
    if (hasRoleSlot !== this.hasRoleSlot) this.hasRoleSlot = hasRoleSlot;
  };

  /** Hug author text — MYNT: scrollWidth + 2×16 padding; drives card mask. */
  private fitAuthorWidth = (): void => {
    requestAnimationFrame(() => {
      const name = this.nameEl;
      const chip = this.authorEl;
      if (!name || !chip) return;
      if (name.hidden || (!name.textContent?.trim() && !this.hasAuthorSlot)) {
        this.style.removeProperty('--k3-quote-author-w');
        return;
      }
      const pad = 16;
      const w = Math.max(40, Math.ceil(name.scrollWidth) + pad * 2);
      this.style.setProperty('--k3-quote-author-w', `${w}px`);
    });
  };

  private filletSvg() {
    return html`
      <div class="fillet-inner">
        <svg
          viewBox=${QuoteSpecs.filletViewBox}
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <path d=${QuoteSpecs.filletPath} />
        </svg>
      </div>
    `;
  }

  override render() {
    const authorFallback = this.author.trim();
    const jobFallback = (this.jobTitle || this.job).trim();
    const showName = this.hasAuthorSlot || !!authorFallback;
    const showJob = this.hasRoleSlot || !!jobFallback;

    return html`
      <div class="wrap" part="root" role=${QuoteSpecs.accessibility.role}>
        <div class="card" part="card">
          <blockquote class="body" part="body">
            <slot @slotchange=${this.syncSlots}></slot>
          </blockquote>
          <div class="author-anchor" part="author-anchor">
            <div class="fillet fillet--a" part="fillet-a" aria-hidden="true">
              ${this.filletSvg()}
            </div>
            <div class="fillet fillet--b" part="fillet-b" aria-hidden="true">
              ${this.filletSvg()}
            </div>
            <div class="author" part="author">
              <div class="author__name" part="name" ?hidden=${!showName}>
                <slot name="author" @slotchange=${this.syncSlots}
                  >${authorFallback || nothing}</slot
                >
              </div>
              <div class="author__role" part="role" ?hidden=${!showJob}>
                <slot name="role" @slotchange=${this.syncSlots}
                  >${jobFallback || nothing}</slot
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

if (!customElements.get('k3-quote')) {
  customElements.define('k3-quote', K3Quote);
}

export default K3Quote;
