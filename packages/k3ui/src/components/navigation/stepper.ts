import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { K3Element, isRtl } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { stepperStyles } from './stepper.styles.js';
import { K3Step } from './step.js';
import { K3StepPanel } from './step-panel.js';
import './stepper-actions.js';

if (!customElements.get('k3-step')) customElements.define('k3-step', K3Step);
if (!customElements.get('k3-step-panel')) customElements.define('k3-step-panel', K3StepPanel);

export type StepperOrientation = 'horizontal' | 'vertical' | 'auto';
export type StepHeaderPosition = 'above' | 'below';
export type StepLabelPosition = 'below' | 'end';

const ORIENTATIONS: readonly StepperOrientation[] = ['horizontal', 'vertical', 'auto'];
const HEADER_POSITIONS: readonly StepHeaderPosition[] = ['above', 'below'];
const LABEL_POSITIONS: readonly StepLabelPosition[] = ['below', 'end'];

/**
 * Wizard-like workflow — API aligned with Material 3 Expressive 'Material 3'
 * (@see https://Material 3 Expressive.github.io/Material 3 Expressive/#/components/stepper.html).
 *
 * ```html
 * <k3-stepper>
 *   <k3-step for="s1">Name</k3-step>
 *   <k3-step for="s2">Done</k3-step>
 *   <k3-step-panel id="s1">
 *     …
 *     <div slot="actions">
 *       <k3-stepper-next>Next</k3-stepper-next>
 *     </div>
 *   </k3-step-panel>
 *   <k3-step-panel id="s2">Done</k3-step-panel>
 * </k3-stepper>
 * ```
 */
export class K3Stepper extends K3Element {
  static override styles = [hostReset, stepperStyles];

  @property({ attribute: 'header-position', reflect: true })
  headerPosition: StepHeaderPosition = 'above';

  @property({ attribute: 'label-position', reflect: true })
  labelPosition: StepLabelPosition = 'end';

  @property({ type: Boolean, reflect: true }) linear = false;

  @property({ reflect: true }) orientation: StepperOrientation = 'horizontal';

  @state() private resolvedOrientation: 'horizontal' | 'vertical' = 'horizontal';
  @state() private selectedIndexState: number | null = null;

  private mq: MediaQueryList | null = null;
  private readonly onMqChange = () => this.applyAutoOrientation();
  private stepsCache: K3Step[] = [];

  /** Steps in document order. */
  get steps(): readonly K3Step[] {
    return this.stepsCache;
  }

  /** Currently selected step. */
  get selectedStep(): K3Step | null {
    return this.selectedIndexState !== null
      ? (this.stepsCache[this.selectedIndexState] ?? null)
      : null;
  }

  /** Zero-based index of the selected step ('-1' when none). */
  get selectedIndex(): number {
    return this.selectedIndexState ?? -1;
  }

  /** Move to the previous step. */
  movePrevious(): boolean {
    return this.moveTo((this.selectedIndexState ?? 1) - 1);
  }

  /** Move to the next step. */
  moveNext(): boolean {
    return this.moveTo((this.selectedIndexState ?? -1) + 1);
  }

  /**
   * Move to the step at 'index'.
   * @returns whether navigation succeeded
   */
  moveTo(index: number): boolean {
    if (this._moveTo(index)) {
      this.dispatchEvent(new Event('change', { bubbles: true }));
      this.emit('k3-change', { index, step: this.selectedStep });
      return true;
    }
    return false;
  }

  /**
   * @internal — selection without change events (used by step click + moveTo).
   */
  _moveTo(index: number): boolean {
    const selected = this.selectedStep;
    if (selected && selected.index === index) return true;

    const target = this.stepsCache[index];
    if (!target || target.disabled) return false;
    if (index < 0 || index >= this.stepsCache.length) return false;

    if (selected) {
      const valid = this.checkValidity();
      if (this.linear) {
        if (index < selected.index) {
          if (!target.completed || !target.editable) return false;
        } else if (index > selected.index + 1) {
          if (!target.completed) return false;
        } else if (!valid && !selected.optional) {
          return false;
        }
      }
      selected.completed = true;
    }

    this.selectedIndexState = index;
    this.applySelection();
    return true;
  }

  /** Reset all steps and select the first enabled step. */
  reset(): void {
    this.stepsCache.forEach((s) => s.reset());
    const index = this.stepsCache.findIndex((s) => !s.disabled);
    if (index !== this.selectedIndexState) {
      this.selectedIndexState = index >= 0 ? index : null;
      this.applySelection();
      this.dispatchEvent(new Event('change', { bubbles: true }));
      this.emit('k3-change', { index: this.selectedIndex, step: this.selectedStep });
    }
  }

  private checkValidity(): boolean {
    let valid = false;
    if (this.selectedStep) {
      valid = this.selectedStep.panel?.querySelector('form')?.checkValidity() ?? true;
      if (this.selectedStep.optional) valid = true;
      this.selectedStep.invalid = !valid;
    }
    return valid;
  }

  private applySelection(): void {
    const idx = this.selectedIndexState;
    for (const step of this.stepsCache) {
      step.selected = step.index === idx;
      if (step.panel) step.panel.active = step.index === idx;
    }
    if (this.selectedStep && this.matches(':focus-within') && !this.selectedStep.matches(':focus')) {
      this.selectedStep.focus();
    }
  }

  private refreshSteps(): void {
    this.stepsCache = [...this.querySelectorAll(':scope > k3-step')].filter(
      (el): el is K3Step => el instanceof K3Step,
    );
    this.stepsCache.forEach((s, i) => {
      s.index = i;
    });
    this.updateDisplayOrder();
    this.updateLabelPosition();

    if (!this.stepsCache.some((s) => s.selected)) {
      const first = this.stepsCache.find((s) => !s.disabled);
      if (first) {
        this.selectedIndexState = first.index;
        this.applySelection();
      }
    } else {
      const sel = this.stepsCache.find((s) => s.selected);
      this.selectedIndexState = sel ? sel.index : null;
      this.applySelection();
    }
  }

  private isVertical(): boolean {
    return this.resolvedOrientation === 'vertical';
  }

  private updateDisplayOrder(): void {
    const vertical = this.isVertical();
    this.toggleAttribute('data-vertical', vertical);

    this.stepsCache.forEach((step, i, arr) => {
      step.setLayoutFlags({
        vertical,
        first: i === 0,
        last: i === arr.length - 1,
        labelBelow: this.labelPosition === 'below',
      });
      if (vertical) {
        step.style.order = String(i * 2);
        if (step.panel) {
          step.panel.style.order = String(i * 2 + 1);
          step.panel.setLayoutFlags({ vertical: true, last: i === arr.length - 1 });
        }
      } else {
        step.style.order = '';
        if (step.panel) {
          step.panel.style.order = '';
          step.panel.setLayoutFlags({ vertical: false, last: i === arr.length - 1 });
        }
      }
    });

    /* Panels without a matching step still need layout flags cleared */
    for (const panel of this.querySelectorAll(':scope > k3-step-panel')) {
      if (!(panel instanceof K3StepPanel)) continue;
      const linked = this.stepsCache.some((s) => s.panel === panel);
      if (!linked) panel.setLayoutFlags({ vertical, last: true });
    }
  }

  private updateLabelPosition(): void {
    const below = this.labelPosition === 'below';
    this.stepsCache.forEach((s) => s.toggleAttribute('data-label-below', below));
  }

  private normalizeAttrs(): void {
    if (!ORIENTATIONS.includes(this.orientation)) this.orientation = 'horizontal';
    if (!HEADER_POSITIONS.includes(this.headerPosition)) this.headerPosition = 'above';
    if (!LABEL_POSITIONS.includes(this.labelPosition)) this.labelPosition = 'end';
  }

  private applyAutoOrientation(): void {
    if (this.orientation !== 'auto') return;
    this.resolvedOrientation = this.mq?.matches ? 'vertical' : 'horizontal';
    this.updateDisplayOrder();
  }

  private syncOrientationWatch(): void {
    this.mq?.removeEventListener('change', this.onMqChange);
    this.mq = null;
    if (this.orientation === 'auto') {
      this.mq = window.matchMedia('(max-width: 599.98px)');
      this.mq.addEventListener('change', this.onMqChange);
      this.resolvedOrientation = this.mq.matches ? 'vertical' : 'horizontal';
    } else {
      this.resolvedOrientation = this.orientation === 'vertical' ? 'vertical' : 'horizontal';
    }
    this.updateDisplayOrder();
  }

  private onSlotChange = (): void => {
    this.refreshSteps();
  };

  private onHeaderChange = (e: Event): void => {
    e.stopPropagation();
    this.dispatchEvent(new Event('change', { bubbles: true }));
    this.emit('k3-change', { index: this.selectedIndex, step: this.selectedStep });
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const count = this.stepsCache.length;
    if (!count) return;
    const rtl = isRtl(this);
    const vertical = this.isVertical();
    let next = -1;
    const cur = this.selectedIndexState ?? 0;

    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    else if (vertical) {
      if (e.key === 'ArrowDown') next = cur + 1;
      else if (e.key === 'ArrowUp') next = cur - 1;
    } else {
      if (e.key === 'ArrowRight') next = rtl ? cur - 1 : cur + 1;
      else if (e.key === 'ArrowLeft') next = rtl ? cur + 1 : cur - 1;
    }
    if (next < 0) return;

    /* Wrap like Material 3 Expressive SelectionManager */
    next = ((next % count) + count) % count;
    /* Skip disabled */
    for (let n = 0; n < count; n++) {
      const i = (next + n) % count;
      if (!this.stepsCache[i]?.disabled) {
        e.preventDefault();
        if (this.moveTo(i)) this.stepsCache[i]?.focus();
        return;
      }
    }
  };

  private renderHeader() {
    return html`
      <div
        class="header"
        part="header"
        role="tablist"
        aria-orientation=${this.isVertical() ? 'vertical' : 'horizontal'}
        @change=${this.onHeaderChange}
        @keydown=${this.onKeyDown}
      >
        <slot name="step" @slotchange=${this.onSlotChange}></slot>
      </div>
    `;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.normalizeAttrs();
    this.syncOrientationWatch();
  }

  override disconnectedCallback(): void {
    this.mq?.removeEventListener('change', this.onMqChange);
    this.mq = null;
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('headerPosition') || changed.has('labelPosition') || changed.has('orientation')) {
      this.normalizeAttrs();
    }
    if (changed.has('orientation')) {
      this.syncOrientationWatch();
    }
    if (changed.has('labelPosition')) {
      this.updateLabelPosition();
    }
    if (changed.has('headerPosition') || changed.has('resolvedOrientation')) {
      this.updateDisplayOrder();
    }
  }

  override firstUpdated(): void {
    this.refreshSteps();
  }

  override render() {
    const vertical = this.isVertical();
    const header = this.renderHeader();
    const panels = html`
      <div class="panels" part="panels">
        <slot name="panel" @slotchange=${this.onSlotChange}></slot>
      </div>
    `;

    if (vertical) {
      return html`${header}${panels}`;
    }

    return html`
      ${this.headerPosition === 'above' ? header : nothing} ${panels}
      ${this.headerPosition === 'below' ? header : nothing}
    `;
  }
}

export default K3Stepper;

if (!customElements.get('k3-stepper')) {
  customElements.define('k3-stepper', K3Stepper);
}
