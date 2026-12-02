import { html, nothing, type PropertyValues } from 'lit';
import { property, queryAll, state } from 'lit/decorators.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import {
  PriceFlowSpecs,
  formatPriceFlowValue,
  resolvePriceFlowDigits,
} from './price-flow.specs.js';
import { priceFlowStyles } from './price-flow.styles.js';

export {
  PriceFlowSpecs,
  formatPriceFlowValue,
  resolvePriceFlowDigits,
} from './price-flow.specs.js';

const SLIDE_CLASSES = ['slide-out-up', 'slide-out-down', 'slide-in-up', 'slide-in-down'] as const;

/**
 * Digit slide odometer — each place animates independently when `value` changes.
 * No currency unit is rendered.
 *
 * ```html
 * <k3-price-flow value="42"></k3-price-flow>
 * ```
 */
export class K3PriceFlow extends K3Element {
  static override styles = [hostReset, priceFlowStyles];

  /** Numeric value to display (non-negative integer). */
  @property({ type: Number }) value: number = PriceFlowSpecs.defaultValue;

  /** Number of digit places (1–8). */
  @property({ type: Number }) digits: number = PriceFlowSpecs.defaultDigits;

  @state() private displayPrev = formatPriceFlowValue(
    PriceFlowSpecs.defaultValue,
    PriceFlowSpecs.defaultDigits,
  );
  @state() private displayNext = formatPriceFlowValue(
    PriceFlowSpecs.defaultValue,
    PriceFlowSpecs.defaultDigits,
  );

  @queryAll('.digit') private digitEls!: NodeListOf<HTMLElement>;

  private pendingStagger: number[] = [];
  private lastValue: number = PriceFlowSpecs.defaultValue;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', PriceFlowSpecs.accessibility.role);
    const d = resolvePriceFlowDigits(this.digits);
    this.displayPrev = formatPriceFlowValue(this.value, d);
    this.displayNext = this.displayPrev;
    this.lastValue = this.value;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const id of this.pendingStagger) window.clearTimeout(id);
    this.pendingStagger = [];
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('digits')) {
      const next = resolvePriceFlowDigits(this.digits);
      if (next !== this.digits) this.digits = next;
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!changed.has('value') && !changed.has('digits')) return;

    const digits = resolvePriceFlowDigits(this.digits);
    const next = formatPriceFlowValue(this.value, digits);
    const prev = formatPriceFlowValue(this.lastValue, digits);

    if (next === prev) {
      this.displayPrev = next;
      this.displayNext = next;
      this.lastValue = this.value;
      return;
    }

    this.displayPrev = prev;
    this.displayNext = next;

    void this.updateComplete.then(() => {
      if (!this.isConnected) return;
      this.runDigitAnimations(prev, next, this.value >= this.lastValue);
      this.lastValue = this.value;
    });
  }

  private runDigitAnimations(prev: string, next: string, increasing: boolean): void {
    for (const id of this.pendingStagger) window.clearTimeout(id);
    this.pendingStagger = [];

    if (prefersReducedMotion()) return;

    const digits = this.digitEls;
    for (let i = 0; i < digits.length; i++) {
      if (prev[i] === next[i]) continue;
      const digit = digits[i]!;
      const prevEl = digit.querySelector('.digit-prev') as HTMLElement | null;
      const nextEl = digit.querySelector('.digit-next') as HTMLElement | null;
      if (!prevEl || !nextEl) continue;

      const delay = i * PriceFlowSpecs.staggerMs;
      const run = () => this.animateDigit(prevEl, nextEl, increasing);
      if (delay <= 0) run();
      else {
        const id = window.setTimeout(run, delay);
        this.pendingStagger.push(id);
      }
    }
  }

  private animateDigit(
    prevEl: HTMLElement,
    nextEl: HTMLElement,
    increasing: boolean,
  ): void {
    for (const c of SLIDE_CLASSES) {
      prevEl.classList.remove(c);
      nextEl.classList.remove(c);
    }
    // Force reflow so animation restarts.
    void prevEl.offsetWidth;

    if (increasing) {
      prevEl.classList.add('slide-out-up');
      nextEl.classList.add('slide-in-up');
    } else {
      prevEl.classList.add('slide-out-down');
      nextEl.classList.add('slide-in-down');
    }

    const onEnd = () => {
      for (const c of SLIDE_CLASSES) {
        prevEl.classList.remove(c);
        nextEl.classList.remove(c);
      }
      prevEl.removeEventListener('animationend', onEnd);
    };
    prevEl.addEventListener('animationend', onEnd);
  }

  override render() {
    const digits = resolvePriceFlowDigits(this.digits);
    const prev = this.displayPrev.padStart(digits, '0').slice(-digits);
    const next = this.displayNext.padStart(digits, '0').slice(-digits);
    return html`
      <span class="root" aria-label=${next}>
        ${Array.from({ length: digits }, (_, i) => html`
          <span class="digit" part="digit">
            <span class="digit-prev" aria-hidden="true">${prev[i] ?? '0'}</span>
            <span class="digit-next">${next[i] ?? '0'}</span>
          </span>
        `)}
      </span>
      ${nothing}
    `;
  }
}

export default K3PriceFlow;

if (!customElements.get('k3-price-flow')) {
  customElements.define('k3-price-flow', K3PriceFlow);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-price-flow': K3PriceFlow;
  }
}
