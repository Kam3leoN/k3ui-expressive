import { css } from 'lit';

/**
 * High-contrast borders for interactive surfaces (forced-colors mode).
 * Include alongside focusRingStyles / stateLayerStyles on action controls.
 *
 * System `@media (forced-colors: active)` cannot be forced from JS — the
 * playground Accessibility page simulates it with `.a11y-forced-colors-preview`
 * (Canvas / CanvasText / Highlight / GrayText token remap on the preview host).
 */
export const forcedColorsInteractiveStyles = css`
  @media (forced-colors: active) {
    :host(:focus-within) .k3-focus-ring:focus-visible,
    .k3-focus-ring:focus-visible,
    .k3-state-layer:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
    button:disabled,
    [aria-disabled='true'] {
      border: 1px solid GrayText;
    }
  }
`;
