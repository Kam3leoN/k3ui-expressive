import { css } from 'lit';

export const swapPanelStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    width: 100%;
    max-width: 28rem;
    color: var(--k3-sys-color-on-surface);
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    padding: var(--k3-sys-spacing-space200, 1rem);
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    background: var(--k3-sys-color-surface-container-low);
  }

  .row {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    padding: var(--k3-sys-spacing-space200, 1rem);
    border-radius: var(--k3-sys-shape-corner-large, 1rem);
    background: var(--k3-sys-color-surface-container);
  }

  .row-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
  }

  .row-label {
    font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
    line-height: var(--k3-sys-typescale-label-medium-line-height, 1rem);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .row-main {
    display: flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space150, 0.75rem);
  }

  .amount {
    flex: 1 1 auto;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--k3-sys-color-on-surface);
    font-size: var(--k3-sys-typescale-headline-small-size, 1.5rem);
    font-weight: 500;
    line-height: var(--k3-sys-typescale-headline-small-line-height, 2rem);
    font-variant-numeric: tabular-nums;
    padding: 0;
  }

  .amount::placeholder {
    color: var(--k3-sys-color-on-surface-variant);
    opacity: 0.56;
  }

  .amount:disabled {
    opacity: 0.56;
  }

  .output {
    flex: 1 1 auto;
    min-width: 0;
    font-size: var(--k3-sys-typescale-headline-small-size, 1.5rem);
    font-weight: 500;
    line-height: var(--k3-sys-typescale-headline-small-line-height, 2rem);
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    white-space: nowrap;
  }

  .output-roll {
    display: inline-block;
    transition: transform 280ms cubic-bezier(0.2, 0, 0, 1), opacity 280ms ease;
  }

  .output-roll.is-enter {
    animation: k3-swap-roll 320ms cubic-bezier(0.2, 0, 0, 1);
  }

  @keyframes k3-swap-roll {
    from {
      transform: translateY(40%);
      opacity: 0.35;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .output-roll,
    .output-roll.is-enter {
      transition: none;
      animation: none;
    }
  }

  .max {
    padding: var(--k3-sys-spacing-space50, 0.25rem) var(--k3-sys-spacing-space100, 0.5rem);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-secondary-container);
    color: var(--k3-sys-color-on-secondary-container);
    font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
    font-weight: 600;
  }

  .max:hover {
    filter: brightness(1.05);
  }

  .max:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    flex-shrink: 0;
    padding: var(--k3-sys-spacing-space50, 0.25rem) var(--k3-sys-spacing-space100, 0.5rem)
      var(--k3-sys-spacing-space50, 0.25rem) var(--k3-sys-spacing-space50, 0.25rem);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-surface-container-highest);
    color: var(--k3-sys-color-on-surface);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: 600;
  }

  .chip:hover {
    background: color-mix(
      in srgb,
      var(--k3-sys-color-on-surface) 8%,
      var(--k3-sys-color-surface-container-highest)
    );
  }

  .chip:focus-visible {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 2px;
  }

  .chip-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-primary-container);
    color: var(--k3-sys-color-on-primary-container);
    font-size: 0.875rem;
    font-weight: 700;
    overflow: hidden;
  }

  .chip-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .chip-symbol {
    padding-inline: var(--k3-sys-spacing-space50, 0.25rem);
  }

  .chip .ms {
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
    font-size: 1.125rem;
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    color: var(--k3-sys-color-on-surface-variant);
  }

  .flip-wrap {
    display: flex;
    justify-content: center;
    margin-block: calc(var(--k3-sys-spacing-space50, 0.25rem) * -1);
    z-index: 1;
  }

  .flip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-surface-container-highest);
    color: var(--k3-sys-color-primary);
    box-shadow: var(--k3-sys-elevation-level1);
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline-variant) 60%, transparent);
    transition: transform 320ms cubic-bezier(0.2, 0, 0, 1);
  }

  .flip.is-flipped {
    transform: rotate(180deg);
  }

  .flip:hover {
    background: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 8%,
      var(--k3-sys-color-surface-container-highest)
    );
  }

  .flip:focus-visible {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 2px;
  }

  .flip .ms {
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
    font-size: 1.25rem;
    font-variation-settings: 'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 24;
  }

  @media (prefers-reduced-motion: reduce) {
    .flip {
      transition: none;
    }
  }

  .balance {
    font-size: var(--k3-sys-typescale-label-small-size, 0.6875rem);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .meta {
    display: flex;
    flex-direction: column;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    padding: var(--k3-sys-spacing-space100, 0.5rem) var(--k3-sys-spacing-space150, 0.75rem);
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--k3-sys-spacing-space100, 0.5rem);
    font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .meta-value {
    color: var(--k3-sys-color-on-surface);
    font-variant-numeric: tabular-nums;
  }

  .expires {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
  }

  .ring {
    width: 1rem;
    height: 1rem;
    transform: rotate(-90deg);
  }

  .ring-track {
    fill: none;
    stroke: color-mix(in srgb, var(--k3-sys-color-outline-variant) 70%, transparent);
    stroke-width: 3;
  }

  .ring-prog {
    fill: none;
    stroke: var(--k3-sys-color-primary);
    stroke-width: 3;
    stroke-linecap: round;
    transition: stroke-dashoffset 200ms linear;
  }

  @media (prefers-reduced-motion: reduce) {
    .ring-prog {
      transition: none;
    }
  }

  .alert {
    padding: var(--k3-sys-spacing-space150, 0.75rem) var(--k3-sys-spacing-space200, 1rem);
    border-radius: var(--k3-sys-shape-corner-medium, 0.75rem);
    background: var(--k3-sys-color-error-container);
    color: var(--k3-sys-color-on-error-container);
    font-size: var(--k3-sys-typescale-body-small-size, 0.75rem);
    line-height: var(--k3-sys-typescale-body-small-line-height, 1rem);
  }

  .submit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 3rem;
    margin-top: var(--k3-sys-spacing-space50, 0.25rem);
    padding: 0 var(--k3-sys-spacing-space300, 1.5rem);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-primary);
    color: var(--k3-sys-color-on-primary);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    font-weight: 600;
    letter-spacing: var(--k3-sys-typescale-label-large-tracking, 0.005em);
    box-shadow: var(--k3-sys-elevation-level1);
  }

  .submit:hover:not(:disabled) {
    box-shadow: var(--k3-sys-elevation-level2);
    filter: brightness(1.04);
  }

  .submit:focus-visible {
    outline: 2px solid var(--k3-sys-color-primary);
    outline-offset: 3px;
  }

  .submit:disabled {
    cursor: not-allowed;
    opacity: 0.38;
    box-shadow: none;
  }

  .shimmer {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    overflow: hidden;
    opacity: 0;
  }

  .row.is-quoting .shimmer {
    opacity: 1;
  }

  .shimmer::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      105deg,
      transparent 30%,
      color-mix(in srgb, var(--k3-sys-color-on-surface) 8%, transparent) 50%,
      transparent 70%
    );
    transform: translateX(-100%);
    animation: k3-swap-shimmer 1.2s ease-in-out infinite;
  }

  @keyframes k3-swap-shimmer {
    to {
      transform: translateX(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shimmer::after {
      animation: none;
      opacity: 0.35;
      transform: none;
      background: color-mix(in srgb, var(--k3-sys-color-on-surface) 6%, transparent);
    }
  }
`;
