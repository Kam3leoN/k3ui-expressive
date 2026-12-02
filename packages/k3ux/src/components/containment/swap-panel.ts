import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import {
  SwapPanelSpecs,
  isSwapIconUrl,
  parseSwapQuote,
  parseSwapToken,
  resolveSwapStatus,
  type SwapQuote,
  type SwapStatus,
  type SwapToken,
} from './swap-panel.specs.js';
import { swapPanelStyles } from './swap-panel.styles.js';

export {
  SwapPanelSpecs,
  isSwapIconUrl,
  parseSwapQuote,
  parseSwapToken,
  resolveSwapStatus,
  type SwapQuote,
  type SwapStatus,
  type SwapToken,
} from './swap-panel.specs.js';

const RING_R = 5.5;
const RING_C = 2 * Math.PI * RING_R;

/**
 * Controlled token swap panel — amount, quote meta, flip, submit.
 *
 * ```html
 * <k3-swap-panel
 *   from='{"name":"Ethereum","symbol":"ETH","balance":1.2}'
 *   to='{"name":"USD Coin","symbol":"USDC"}'
 *   amount="0.5"
 *   status="ready"
 *   quote='{"output":"1820.4","rate":"1 ETH = 3640.8 USDC"}'
 * ></k3-swap-panel>
 * ```
 *
 * @fires k3-amount-change — `{ amount }`
 * @fires k3-flip — when the flip control is activated
 * @fires k3-select-token — `{ side: 'from'|'to' }`
 * @fires k3-submit — when the submit button is pressed
 */
export class K3SwapPanel extends K3Element {
  static override styles = [hostReset, swapPanelStyles];

  @property({
    converter: {
      fromAttribute: (v) => v ?? '',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? null)),
    },
  })
  from: string | SwapToken | null = null;

  @property({
    converter: {
      fromAttribute: (v) => v ?? '',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? null)),
    },
  })
  to: string | SwapToken | null = null;

  @property() amount: string = SwapPanelSpecs.defaultAmount;

  @property({
    converter: {
      fromAttribute: (v) => v ?? '',
      toAttribute: (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? null)),
    },
  })
  quote: string | SwapQuote | null = null;

  @property() status: SwapStatus = SwapPanelSpecs.defaultStatus;

  @property({ type: Number }) slippage?: number;

  @property() error = '';

  @property({ attribute: 'pay-label' }) payLabel: string = SwapPanelSpecs.defaultPayLabel;

  @property({ attribute: 'receive-label' }) receiveLabel: string =
    SwapPanelSpecs.defaultReceiveLabel;

  @property({ attribute: 'submit-label' }) submitLabel: string =
    SwapPanelSpecs.defaultSubmitLabel;

  @state() private flipped = false;
  @state() private expireFrac = 1;
  @state() private rollKey = 0;

  private fromCache: SwapToken | null = null;
  private toCache: SwapToken | null = null;
  private quoteCache: SwapQuote | null = null;
  private expireTimer = 0;
  private expireStart = 0;
  private expireEnd = 0;
  private lastOutput = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', SwapPanelSpecs.accessibility.role);
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', SwapPanelSpecs.accessibility.ariaLabel);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clearExpireTimer();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('status')) this.status = resolveSwapStatus(this.status);
    if (changed.has('from')) this.fromCache = parseSwapToken(this.from);
    if (changed.has('to')) this.toCache = parseSwapToken(this.to);
    if (changed.has('quote')) {
      this.quoteCache = parseSwapQuote(this.quote);
      const out = this.quoteCache?.output ?? '';
      if (out && out !== this.lastOutput) {
        this.lastOutput = out;
        this.rollKey += 1;
      }
      this.setupExpireTimer();
    }
  }

  private clearExpireTimer(): void {
    if (this.expireTimer) {
      window.clearInterval(this.expireTimer);
      this.expireTimer = 0;
    }
  }

  private setupExpireTimer(): void {
    this.clearExpireTimer();
    const iso = this.quoteCache?.expiresAt;
    if (!iso) {
      this.expireFrac = 1;
      return;
    }
    const end = Date.parse(iso);
    if (!Number.isFinite(end)) {
      this.expireFrac = 1;
      return;
    }
    this.expireEnd = end;
    this.expireStart = Math.min(Date.now(), end - 1);
    this.tickExpire();
    this.expireTimer = window.setInterval(() => this.tickExpire(), 200);
  }

  private tickExpire(): void {
    const now = Date.now();
    const span = Math.max(1, this.expireEnd - this.expireStart);
    const left = this.expireEnd - now;
    this.expireFrac = Math.max(0, Math.min(1, left / span));
    if (left <= 0) this.clearExpireTimer();
  }

  private onAmountInput = (e: Event): void => {
    const value = (e.target as HTMLInputElement).value;
    this.dispatchEvent(
      new CustomEvent('k3-amount-change', {
        bubbles: true,
        composed: true,
        detail: { amount: value },
      }),
    );
  };

  private onMax = (): void => {
    const bal = this.fromCache?.balance;
    if (bal === undefined || !Number.isFinite(bal)) return;
    const amount = String(bal);
    this.dispatchEvent(
      new CustomEvent('k3-amount-change', {
        bubbles: true,
        composed: true,
        detail: { amount },
      }),
    );
  };

  private onFlip = (): void => {
    this.flipped = !this.flipped;
    this.dispatchEvent(
      new CustomEvent('k3-flip', { bubbles: true, composed: true, detail: {} }),
    );
  };

  private onSelect = (side: 'from' | 'to') => (): void => {
    this.dispatchEvent(
      new CustomEvent('k3-select-token', {
        bubbles: true,
        composed: true,
        detail: { side },
      }),
    );
  };

  private onSubmit = (): void => {
    if (this.status === 'quoting' || this.status === 'submitting') return;
    this.dispatchEvent(
      new CustomEvent('k3-submit', { bubbles: true, composed: true, detail: {} }),
    );
  };

  private renderTokenIcon(token: SwapToken | null): TemplateResult {
    const icon = token?.icon;
    if (icon && isSwapIconUrl(icon)) {
      return html`<span class="chip-icon" aria-hidden="true"
        ><img src=${icon} alt=""
      /></span>`;
    }
    if (icon) {
      return html`<span class="chip-icon" aria-hidden="true">${icon}</span>`;
    }
    const initial = (token?.symbol || token?.name || '?').slice(0, 1).toUpperCase();
    return html`<span class="chip-icon" aria-hidden="true">${initial}</span>`;
  }

  private renderChip(token: SwapToken | null, side: 'from' | 'to'): TemplateResult {
    const symbol = token?.symbol || SwapPanelSpecs.defaultSelectTokenLabel;
    return html`
      <button
        type="button"
        class="chip"
        part="token-chip"
        aria-label=${`${SwapPanelSpecs.defaultSelectTokenLabel}: ${symbol}`}
        @click=${this.onSelect(side)}
      >
        ${this.renderTokenIcon(token)}
        <span class="chip-symbol">${symbol}</span>
        <span
          class="ms notranslate"
          translate="no"
          lang="zxx"
          data-k3-icon="expand_more"
          aria-hidden="true"
        ></span>
      </button>
    `;
  }

  private renderMeta(): TemplateResult | typeof nothing {
    const q = this.quoteCache;
    if (!q) return nothing;
    const expiresMs = q.expiresAt ? Math.max(0, Date.parse(q.expiresAt) - Date.now()) : 0;
    const expiresSec = Math.ceil(expiresMs / 1000);
    const dash = RING_C * (1 - this.expireFrac);

    return html`
      <div class="meta" part="meta">
        <div class="meta-row">
          <span>${SwapPanelSpecs.defaultRateLabel}</span>
          <span class="meta-value">${q.rate}</span>
        </div>
        ${q.fee
          ? html`<div class="meta-row">
              <span>${SwapPanelSpecs.defaultFeeLabel}</span>
              <span class="meta-value">${q.fee}</span>
            </div>`
          : nothing}
        ${q.priceImpact
          ? html`<div class="meta-row">
              <span>${SwapPanelSpecs.defaultImpactLabel}</span>
              <span class="meta-value">${q.priceImpact}</span>
            </div>`
          : nothing}
        ${this.slippage !== undefined && Number.isFinite(this.slippage)
          ? html`<div class="meta-row">
              <span>Slippage</span>
              <span class="meta-value">${this.slippage}%</span>
            </div>`
          : nothing}
        ${q.expiresAt
          ? html`<div class="meta-row">
              <span>${SwapPanelSpecs.defaultExpiresLabel}</span>
              <span class="meta-value expires">
                <svg class="ring" viewBox="0 0 16 16" aria-hidden="true">
                  <circle class="ring-track" cx="8" cy="8" r=${RING_R}></circle>
                  <circle
                    class="ring-prog"
                    cx="8"
                    cy="8"
                    r=${RING_R}
                    stroke-dasharray=${RING_C}
                    stroke-dashoffset=${dash}
                  ></circle>
                </svg>
                ${expiresSec}s
              </span>
            </div>`
          : nothing}
      </div>
    `;
  }

  override render() {
    const from = this.fromCache;
    const to = this.toCache;
    const quoting = this.status === 'quoting';
    const submitting = this.status === 'submitting';
    const submitDisabled = quoting || submitting;
    const output = this.quoteCache?.output ?? '—';
    const hasBalance = from?.balance !== undefined && Number.isFinite(from.balance);

    return html`
      <div class="panel" part="panel">
        <div class="row" part="from-row">
          <div class="row-top">
            <span class="row-label">${this.payLabel}</span>
            ${hasBalance
              ? html`
                  <span class="balance">
                    ${from!.balance}
                    <button type="button" class="max" part="max" @click=${this.onMax}>
                      ${SwapPanelSpecs.defaultMaxLabel}
                    </button>
                  </span>
                `
              : nothing}
          </div>
          <div class="row-main">
            <input
              class="amount"
              part="amount"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              placeholder="0"
              .value=${this.amount}
              ?disabled=${submitting}
              aria-label=${this.payLabel}
              @input=${this.onAmountInput}
            />
            ${this.renderChip(from, 'from')}
          </div>
        </div>

        <div class="flip-wrap">
          <button
            type="button"
            class="flip ${this.flipped ? 'is-flipped' : ''}"
            part="flip"
            aria-label=${SwapPanelSpecs.defaultFlipLabel}
            @click=${this.onFlip}
          >
            <span
              class="ms notranslate"
              translate="no"
              lang="zxx"
              data-k3-icon="swap_horiz"
              aria-hidden="true"
            ></span>
          </button>
        </div>

        <div class="row ${quoting ? 'is-quoting' : ''}" part="to-row">
          <div class="shimmer" aria-hidden="true"></div>
          <div class="row-top">
            <span class="row-label">${this.receiveLabel}</span>
          </div>
          <div class="row-main">
            <div class="output" part="output" aria-live="polite">
              <span class="output-roll" data-roll=${String(this.rollKey)}>${output}</span>
            </div>
            ${this.renderChip(to, 'to')}
          </div>
        </div>

        ${this.renderMeta()}

        ${this.error || this.status === 'error'
          ? html`<div class="alert" part="error" role="alert">
              ${this.error || 'Something went wrong'}
            </div>`
          : nothing}

        <button
          type="button"
          class="submit"
          part="submit"
          ?disabled=${submitDisabled}
          @click=${this.onSubmit}
        >
          ${submitting ? 'Submitting…' : quoting ? 'Fetching quote…' : this.submitLabel}
        </button>
      </div>
    `;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!changed.has('quote') || prefersReducedMotion()) return;
    const el = this.renderRoot.querySelector('.output-roll') as HTMLElement | null;
    if (!el) return;
    el.classList.remove('is-enter');
    void el.offsetWidth;
    el.classList.add('is-enter');
  }
}

export default K3SwapPanel;

if (!customElements.get('k3-swap-panel')) {
  customElements.define('k3-swap-panel', K3SwapPanel);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-swap-panel': K3SwapPanel;
  }
}
