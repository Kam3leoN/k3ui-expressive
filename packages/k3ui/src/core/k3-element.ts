import { LitElement, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { hasSlot } from './slots.js';
import { debug } from '../debug/logger.js';
import { subscribeLocaleChange } from './locale-bus.js';
import {
  FORWARDED_ARIA,
  type ForwardedAria,
  type ForwardedAriaBindings,
  forwardedAriaBindings,
  readForwardedAria,
} from './aria-forward.js';

/**
 * Spacing density.
 * - 'default' / 'compact' — generic components
 * - '0' · '-1' · '-2' · '-3' — M3 list/menu density (0 = roomiest)
 * String forms (''0''…) match reflected HTML attributes.
 */
export type Density =
  | 'default'
  | 'compact'
  | 0
  | -1
  | -2
  | -3
  | '0'
  | '-1'
  | '-2'
  | '-3';

/**
 * Base Lit element for all K3ui components.
 * Provides density, slot helpers, locale refresh, and debug hooks.
 */
export { FORWARDED_ARIA, type ForwardedAria } from './aria-forward.js';

export class K3Element extends LitElement {
  @property({ reflect: true })
  density: Density = 'default';

  static override get observedAttributes(): string[] {
    return [...new Set([...super.observedAttributes, ...FORWARDED_ARIA])];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    /* Re-render so the inner control picks the new value up (components that
       declare the attribute as a property still get it through super). */
    if (old !== value && (FORWARDED_ARIA as readonly string[]).includes(name)) this.requestUpdate();
    super.attributeChangedCallback(name, old, value);
  }

  /** Host value of a forwarded ARIA attribute ('undefined' when absent or empty). */
  protected forwardedAria(name: ForwardedAria): string | undefined {
    return readForwardedAria(this, name);
  }

  /** All forwarded ARIA bindings for the inner control (optionally omit component-owned attrs). */
  protected forwardedAriaBindings(omit?: readonly ForwardedAria[]): ForwardedAriaBindings {
    return forwardedAriaBindings(this, omit);
  }

  private unsubLocale: (() => void) | null = null;

  private onLocaleChange = (): void => {
    /* Defer so playground / host can rewrite light-DOM i18n first */
    queueMicrotask(() => this.requestUpdate());
  };

  protected hasSlot(name?: string): boolean {
    return hasSlot(this, name);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubLocale ??= subscribeLocaleChange(this.onLocaleChange);
  }

  override disconnectedCallback(): void {
    this.unsubLocale?.();
    this.unsubLocale = null;
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (import.meta.env?.DEV) {
      debug.verbose(this.localName, 'updated', [...changed.keys()]);
    }
  }

  protected emit<T>(name: string, detail?: T, cancelable = false): boolean {
    return this.dispatchEvent(
      new CustomEvent(name, {
        detail,
        bubbles: true,
        composed: true,
        cancelable,
      }),
    );
  }
}
