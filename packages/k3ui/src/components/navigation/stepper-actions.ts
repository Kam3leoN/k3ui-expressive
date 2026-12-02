import { html, css } from 'lit';
import { K3Element } from '../../core/index.js';
import type { K3Stepper } from './stepper.js';

type StepperAction = 'next' | 'previous' | 'reset';

/**
 * Nest inside a clickable host ('k3-button' / '<button>') to drive the nearest
 * 'k3-stepper' — mirrors M3 Expressive 'stepper-next|previous|reset'.
 */
abstract class K3StepperActionBase extends K3Element {
  static override styles = css`
    :host {
      display: contents;
    }
  `;

  private readonly action: StepperAction;
  private parentEl: Element | null = null;

  protected constructor(action: StepperAction) {
    super();
    this.action = action;
  }

  private readonly onParentClick = (): void => {
    const stepper = this.closest('k3-stepper') as K3Stepper | null;
    if (!stepper) return;
    switch (this.action) {
      case 'next':
        stepper.moveNext();
        break;
      case 'previous':
        stepper.movePrevious();
        break;
      case 'reset':
        stepper.reset();
        break;
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.parentEl = this.parentElement;
    this.parentEl?.addEventListener('click', this.onParentClick);
  }

  override disconnectedCallback(): void {
    this.parentEl?.removeEventListener('click', this.onParentClick);
    this.parentEl = null;
    super.disconnectedCallback();
  }

  override render() {
    return html`<slot></slot>`;
  }
}

/** Move the nearest stepper to the next step. */
export class K3StepperNext extends K3StepperActionBase {
  constructor() {
    super('next');
  }
}

/** Move the nearest stepper to the previous step. */
export class K3StepperPrevious extends K3StepperActionBase {
  constructor() {
    super('previous');
  }
}

/** Reset the nearest stepper. */
export class K3StepperReset extends K3StepperActionBase {
  constructor() {
    super('reset');
  }
}

export default K3StepperNext;

if (!customElements.get('k3-stepper-next')) {
  customElements.define('k3-stepper-next', K3StepperNext);
}
if (!customElements.get('k3-stepper-previous')) {
  customElements.define('k3-stepper-previous', K3StepperPrevious);
}
if (!customElements.get('k3-stepper-reset')) {
  customElements.define('k3-stepper-reset', K3StepperReset);
}
