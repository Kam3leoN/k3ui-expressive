import { css } from 'lit';

/** Mirrors global .k3-* type utilities inside shadow DOM. */
export const headlineStyles = css`
  :host {
    display: block;
    margin: 0;
    color: inherit;
  }
  :host([hidden]) {
    display: none !important;
  }
  .text {
    margin: 0;
    color: inherit;
  }
  .text.display.large {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-display-large-size);
    line-height: var(--k3-sys-typescale-display-large-line-height);
    font-weight: var(--k3-sys-typescale-display-large-weight);
    letter-spacing: var(--k3-sys-typescale-display-large-tracking);
  }
  .text.display.medium {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-display-medium-size);
    line-height: var(--k3-sys-typescale-display-medium-line-height);
    font-weight: var(--k3-sys-typescale-display-medium-weight);
    letter-spacing: var(--k3-sys-typescale-display-medium-tracking);
  }
  .text.display.small {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-display-small-size);
    line-height: var(--k3-sys-typescale-display-small-line-height);
    font-weight: var(--k3-sys-typescale-display-small-weight);
    letter-spacing: var(--k3-sys-typescale-display-small-tracking);
  }
  .text.headline.large {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-headline-large-size);
    line-height: var(--k3-sys-typescale-headline-large-line-height);
    font-weight: var(--k3-sys-typescale-headline-large-weight);
    letter-spacing: var(--k3-sys-typescale-headline-large-tracking);
  }
  .text.headline.medium {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-headline-medium-size);
    line-height: var(--k3-sys-typescale-headline-medium-line-height);
    font-weight: var(--k3-sys-typescale-headline-medium-weight);
    letter-spacing: var(--k3-sys-typescale-headline-medium-tracking);
  }
  .text.headline.small {
    font-family: var(--k3-ref-typeface-brand);
    font-size: var(--k3-sys-typescale-headline-small-size);
    line-height: var(--k3-sys-typescale-headline-small-line-height);
    font-weight: var(--k3-sys-typescale-headline-small-weight);
    letter-spacing: var(--k3-sys-typescale-headline-small-tracking);
  }
  .text.title.large {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-title-large-size);
    line-height: var(--k3-sys-typescale-title-large-line-height);
    font-weight: var(--k3-sys-typescale-title-large-weight);
    letter-spacing: var(--k3-sys-typescale-title-large-tracking);
  }
  .text.title.medium {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-title-medium-size);
    line-height: var(--k3-sys-typescale-title-medium-line-height);
    font-weight: var(--k3-sys-typescale-title-medium-weight);
    letter-spacing: var(--k3-sys-typescale-title-medium-tracking);
  }
  .text.title.small {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-title-small-size);
    line-height: var(--k3-sys-typescale-title-small-line-height);
    font-weight: var(--k3-sys-typescale-title-small-weight);
    letter-spacing: var(--k3-sys-typescale-title-small-tracking);
  }
  .text.body.large {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-body-large-size);
    line-height: var(--k3-sys-typescale-body-large-line-height);
    font-weight: var(--k3-sys-typescale-body-large-weight);
    letter-spacing: var(--k3-sys-typescale-body-large-tracking);
  }
  .text.body.medium {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-body-medium-size);
    line-height: var(--k3-sys-typescale-body-medium-line-height);
    font-weight: var(--k3-sys-typescale-body-medium-weight);
    letter-spacing: var(--k3-sys-typescale-body-medium-tracking);
  }
  .text.body.small {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-body-small-size);
    line-height: var(--k3-sys-typescale-body-small-line-height);
    font-weight: var(--k3-sys-typescale-body-small-weight);
    letter-spacing: var(--k3-sys-typescale-body-small-tracking);
  }
  .text.label.large {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-large-size);
    line-height: var(--k3-sys-typescale-label-large-line-height);
    font-weight: var(--k3-sys-typescale-label-large-weight);
    letter-spacing: var(--k3-sys-typescale-label-large-tracking);
  }
  .text.label.medium {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-medium-size);
    line-height: var(--k3-sys-typescale-label-medium-line-height);
    font-weight: var(--k3-sys-typescale-label-medium-weight);
    letter-spacing: var(--k3-sys-typescale-label-medium-tracking);
  }
  .text.label.small {
    font-family: var(--k3-ref-typeface-plain);
    font-size: var(--k3-sys-typescale-label-small-size);
    line-height: var(--k3-sys-typescale-label-small-line-height);
    font-weight: var(--k3-sys-typescale-label-small-weight);
    letter-spacing: var(--k3-sys-typescale-label-small-tracking);
  }
  :host([emphasized]) .text.display.large {
    font-weight: var(--k3-sys-typescale-display-large-emphasized-weight);
  }
  :host([emphasized]) .text.headline.large {
    font-weight: var(--k3-sys-typescale-headline-large-emphasized-weight);
  }
  :host([emphasized]) .text.headline.medium {
    font-weight: var(--k3-sys-typescale-headline-medium-emphasized-weight);
  }
  :host([emphasized]) .text.headline.small {
    font-weight: var(--k3-sys-typescale-headline-small-emphasized-weight);
  }
  :host([emphasized]) .text.title.large {
    font-weight: var(--k3-sys-typescale-title-large-emphasized-weight);
  }
  :host([emphasized]) .text.title.medium {
    font-weight: var(--k3-sys-typescale-title-medium-emphasized-weight);
  }
  :host([emphasized]) .text.title.small {
    font-weight: var(--k3-sys-typescale-title-small-emphasized-weight);
  }
  :host([emphasized]) .text.body.large {
    font-weight: var(--k3-sys-typescale-body-large-emphasized-weight);
  }
  :host([emphasized]) .text.body.medium {
    font-weight: var(--k3-sys-typescale-body-medium-emphasized-weight);
  }
  :host([emphasized]) .text.label.large {
    font-weight: var(--k3-sys-typescale-label-large-emphasized-weight);
  }
  :host([emphasized]) .text.label.medium {
    font-weight: var(--k3-sys-typescale-label-medium-emphasized-weight);
  }
  :host([emphasized]) .text.label.small {
    font-weight: var(--k3-sys-typescale-label-small-emphasized-weight);
  }
`;