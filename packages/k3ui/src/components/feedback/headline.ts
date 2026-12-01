import { html } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { K3Element } from '../../core/index.js';
import { hostReset } from '../_shared.js';
import { headlineStyles } from './headline.styles.js';

export type HeadlineLevel = 'display' | 'headline' | 'title' | 'body' | 'label';
export type HeadlineSize = 'large' | 'medium' | 'small';

const LEVELS = new Set<HeadlineLevel>(['display', 'headline', 'title', 'body', 'label']);
const SIZES = new Set<HeadlineSize>(['large', 'medium', 'small']);

const DEFAULT_TAG: Record<HeadlineLevel, keyof HTMLElementTagNameMap> = {
  display: 'h1',
  headline: 'h2',
  title: 'h3',
  body: 'p',
  label: 'span',
};

const DEFAULT_SIZE: Record<HeadlineLevel, HeadlineSize> = {
  display: 'large',
  headline: 'large',
  title: 'medium',
  body: 'large',
  label: 'large',
};

function tagForLevel(level: HeadlineLevel): keyof HTMLElementTagNameMap {
  return DEFAULT_TAG[level] ?? 'h2';
}

/**
 * Semantic typographic title — M3 type scale in one element.
 *
 * ```html
 * <k3-headline level="headline" size="medium" emphasized>Section</k3-headline>
 * <k3-headline as="h1" level="display" size="small">Hero</k3-headline>
 * ```
 */
export class K3Headline extends K3Element {
  static override styles = [hostReset, headlineStyles];

  @property({ reflect: true }) level: HeadlineLevel = 'headline';
  @property({ reflect: true }) size: HeadlineSize = 'large';
  @property({ type: Boolean, reflect: true }) emphasized = false;
  /** Override semantic element (`h1`…`h6`, `p`, `span`). */
  @property({ reflect: true }) as: keyof HTMLElementTagNameMap | '' = '';

  private resolvedLevel(): HeadlineLevel {
    return LEVELS.has(this.level) ? this.level : 'headline';
  }

  private resolvedSize(): HeadlineSize {
    const level = this.resolvedLevel();
    return SIZES.has(this.size) ? this.size : DEFAULT_SIZE[level];
  }

  private resolvedTag(): keyof HTMLElementTagNameMap {
    const as = this.as?.trim();
    if (as) return as as keyof HTMLElementTagNameMap;
    return tagForLevel(this.resolvedLevel());
  }

  override render() {
    const level = this.resolvedLevel();
    const size = this.resolvedSize();
    const tag = this.resolvedTag();
    const classes = classMap({ text: true, [level]: true, [size]: true });
    const slot = html`<slot></slot>`;
    switch (tag) {
      case 'h1':
        return html`<h1 class=${classes} part="text">${slot}</h1>`;
      case 'h2':
        return html`<h2 class=${classes} part="text">${slot}</h2>`;
      case 'h3':
        return html`<h3 class=${classes} part="text">${slot}</h3>`;
      case 'h4':
        return html`<h4 class=${classes} part="text">${slot}</h4>`;
      case 'h5':
        return html`<h5 class=${classes} part="text">${slot}</h5>`;
      case 'h6':
        return html`<h6 class=${classes} part="text">${slot}</h6>`;
      case 'p':
        return html`<p class=${classes} part="text">${slot}</p>`;
      case 'span':
      default:
        return html`<span class=${classes} part="text">${slot}</span>`;
    }
  }
}

export default K3Headline;

if (!customElements.get('k3-headline')) {
  customElements.define('k3-headline', K3Headline);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-headline': K3Headline;
  }
}