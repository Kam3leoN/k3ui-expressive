/**
 * Scroll-wheel time surface (Compose TimeScroll / Material 3 Expressive).
 *
 * Built on {@link K3ScrollWheel}. Always “vibrant” expressive styling via tokens.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt (TimeScrollImpl)
 * @see https://m3.material.io/components/time-pickers/overview
 * Deviations: optional seconds column when `show-seconds`; period uses the same
 *   AM/PM radiogroup pattern as the dial (not SideControlColumn).
 *
 * @fires k3-change — `{ hour?, minute?, second? }` when a wheel settles
 */

import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { K3Element, focusRingStyles } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { i18n } from '../../i18n/index.js';
import './scroll-wheel.js';
import type { ScrollWheelChangeDetail } from './scroll-wheel.js';
import { timePickerScrollStyles } from './time-picker-scroll.styles.js';
import type { TimePickerPeriod } from './time-picker.types.js';
import {
  displayHour,
  hour24FromDisplay,
  pad2,
  periodLabels,
  snapToStep,
  steppedRange,
} from './time-picker.utils.js';
import {
  createTimePickerScrollState,
  reduceTimePickerScroll,
  type TimePickerScrollEvent,
  type TimePickerScrollState,
} from './time-picker-scroll.state.js';

/**
 * Hour / minute [/ second] scroll wheels for `k3-time-picker`.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TimePicker.kt
 *   (TimeScrollImpl), tokens/TimePickerTokens.kt (VERSION 41.1.19)
 */
export class K3TimePickerScroll extends K3Element {
  static override styles = [hostReset, focusRingStyles, timePickerScrollStyles];

  @property({ reflect: true }) format: '12' | '24' = '12';
  @property({ type: Number }) hour: number | null = null;
  @property({ type: Number }) minute: number | null = null;
  @property({ type: Number }) second: number | null = null;
  @property() period: TimePickerPeriod = 'am';
  @property({ type: Boolean, attribute: 'show-seconds', reflect: true }) showSeconds = false;
  @property({ type: Number, attribute: 'minute-step' }) minuteStep = 1;
  @property({ type: Number, attribute: 'second-step' }) secondStep = 1;
  @property({ type: Boolean, reflect: true }) disabled = false;

  private scrollSnapshot(): TimePickerScrollState {
    return createTimePickerScrollState({
      format: this.format,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
      period: this.period,
      showSeconds: this.showSeconds,
      minuteStep: this.minuteStep,
      secondStep: this.secondStep,
      disabled: this.disabled,
    });
  }

  /**
   * Applies one scroll-surface transition from {@link reduceTimePickerScroll}.
   * @param e - Event for the reducer.
   */
  private applyScrollEvent(e: TimePickerScrollEvent): TimePickerScrollState {
    return reduceTimePickerScroll(this.scrollSnapshot(), e);
  }

  private hourValue(): string {
    const d = displayHour(this.hour, this.format);
    if (d == null) return this.format === '24' ? '00' : '12';
    return pad2(d);
  }

  private minuteValue(): string {
    const m = this.minute ?? 0;
    return pad2(snapToStep(m, this.minuteStep));
  }

  private secondValue(): string {
    const s = this.second ?? 0;
    return pad2(snapToStep(s, this.secondStep));
  }

  private hourMin(): number {
    return this.format === '24' ? 0 : 1;
  }

  private hourMax(): number {
    return this.format === '24' ? 23 : 12;
  }

  private onHour = (e: Event): void => {
    const detail = (e as CustomEvent<ScrollWheelChangeDetail>).detail;
    const display = Number(detail.value);
    if (!Number.isFinite(display)) return;
    const hour = hour24FromDisplay(display, this.period, this.format);
    this.applyScrollEvent({ type: 'set-hour', hour });
    this.emit('k3-change', { hour });
  };

  private onMinute = (e: Event): void => {
    const detail = (e as CustomEvent<ScrollWheelChangeDetail>).detail;
    const minute = Number(detail.value);
    if (!Number.isFinite(minute)) return;
    this.applyScrollEvent({ type: 'set-minute', minute });
    this.emit('k3-change', { minute });
  };

  private onSecond = (e: Event): void => {
    const detail = (e as CustomEvent<ScrollWheelChangeDetail>).detail;
    const second = Number(detail.value);
    if (!Number.isFinite(second)) return;
    this.applyScrollEvent({ type: 'set-second', second });
    this.emit('k3-change', { second });
  };

  private setPeriod(next: TimePickerPeriod): void {
    if (this.disabled || this.period === next) return;
    this.applyScrollEvent({ type: 'set-period', period: next });
    this.period = next;
    if (this.hour != null) {
      const display = displayHour(this.hour, '12');
      if (display != null) {
        const hour = hour24FromDisplay(display, next, '12');
        this.emit('k3-change', { hour });
      }
    }
  }

  override render() {
    const minutes = steppedRange(this.minuteStep).map((n) => pad2(n));
    const seconds = steppedRange(this.secondStep).map((n) => pad2(n));
    const { am, pm } = periodLabels(i18n.locale);
    return html`
      <div class="fields">
        <k3-scroll-wheel
          part="hour"
          .min=${this.hourMin()}
          .max=${this.hourMax()}
          .pad=${2}
          .value=${this.hourValue()}
          ?loop=${true}
          ?disabled=${this.disabled}
          aria-label=${i18n.t('timepicker.hour')}
          @k3-change=${this.onHour}
        ></k3-scroll-wheel>
        <span class="sep" aria-hidden="true">:</span>
        <k3-scroll-wheel
          part="minute"
          .items=${minutes}
          .value=${this.minuteValue()}
          ?loop=${true}
          ?disabled=${this.disabled}
          aria-label=${i18n.t('timepicker.minute')}
          @k3-change=${this.onMinute}
        ></k3-scroll-wheel>
        ${this.showSeconds
          ? html`
              <span class="sep" aria-hidden="true">:</span>
              <k3-scroll-wheel
                part="second"
                .items=${seconds}
                .value=${this.secondValue()}
                ?loop=${true}
                ?disabled=${this.disabled}
                aria-label=${i18n.t('timepicker.second')}
                @k3-change=${this.onSecond}
              ></k3-scroll-wheel>
            `
          : nothing}
      </div>
      ${this.format === '12'
        ? html`
            <div
              class="period"
              role="radiogroup"
              aria-label=${i18n.t('timepicker.period')}
            >
              <button
                type="button"
                class="k3-focus-ring"
                role="radio"
                aria-checked=${this.period === 'am' ? 'true' : 'false'}
                ?disabled=${this.disabled}
                @click=${() => this.setPeriod('am')}
              >
                ${am}
              </button>
              <button
                type="button"
                class="k3-focus-ring"
                role="radio"
                aria-checked=${this.period === 'pm' ? 'true' : 'false'}
                ?disabled=${this.disabled}
                @click=${() => this.setPeriod('pm')}
              >
                ${pm}
              </button>
            </div>
          `
        : nothing}
    `;
  }
}

export default K3TimePickerScroll;

if (!customElements.get('k3-time-picker-scroll')) {
  customElements.define('k3-time-picker-scroll', K3TimePickerScroll);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-time-picker-scroll': K3TimePickerScroll;
  }
}

