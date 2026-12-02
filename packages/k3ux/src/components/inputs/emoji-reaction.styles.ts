import { css } from 'lit';

/**
 * Emoji reaction chrome — chips, burst particles, picker popover.
 */
export const emojiReactionStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    box-sizing: border-box;
    position: relative;
    overflow: visible;
    --k3-emoji-chip: 40px;
    --k3-emoji-gap: var(--k3-sys-spacing-space100, 0.5rem);
    --k3-emoji-font: 1.125rem;
    color: var(--k3-sys-color-on-surface);
    user-select: none;
    -webkit-user-select: none;
  }

  :host([size='sm']) {
    --k3-emoji-chip: 32px;
    --k3-emoji-font: 0.95rem;
    --k3-emoji-gap: var(--k3-sys-spacing-space50, 0.25rem);
  }

  :host([size='md']) {
    --k3-emoji-chip: 40px;
    --k3-emoji-font: 1.125rem;
  }

  :host([size='lg']) {
    --k3-emoji-chip: 48px;
    --k3-emoji-font: 1.35rem;
    --k3-emoji-gap: var(--k3-sys-spacing-space150, 0.75rem);
  }

  .row {
    position: relative;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--k3-emoji-gap);
    overflow: visible;
  }

  .chip {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    min-height: var(--k3-emoji-chip);
    min-width: var(--k3-emoji-chip);
    padding: 0 var(--k3-sys-spacing-space150, 0.75rem);
    margin: 0;
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline) 24%, transparent);
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-surface-container-high, var(--k3-sys-color-surface));
    color: var(--k3-sys-color-on-surface);
    box-shadow: var(--k3-sys-elevation-level0);
    cursor: pointer;
    font: inherit;
    line-height: 1;
    transition:
      background-color var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
      border-color var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
      box-shadow var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
      transform var(--k3-sys-motion-duration-short2, 100ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .chip:hover {
    background: var(--k3-sys-color-surface-container-highest, var(--k3-sys-color-surface));
  }

  .chip:focus {
    outline: none;
  }

  .chip:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .chip[aria-pressed='true'] {
    border-color: color-mix(in srgb, var(--k3-sys-color-primary) 55%, transparent);
    background: color-mix(in srgb, var(--k3-sys-color-primary-container) 72%, transparent);
    color: var(--k3-sys-color-on-primary-container);
    box-shadow: var(--k3-sys-elevation-level1);
  }

  .emoji {
    font-size: var(--k3-emoji-font);
    line-height: 1;
  }

  .count {
    font: var(--k3-sys-typescale-label-medium);
    font-variant-numeric: tabular-nums;
    min-width: 1ch;
  }

  .add {
    min-width: var(--k3-emoji-chip);
    padding: 0;
    color: var(--k3-sys-color-on-surface-variant);
  }

  .add-glyph {
    display: grid;
    place-items: center;
    width: calc(var(--k3-emoji-chip) * 0.55);
    height: calc(var(--k3-emoji-chip) * 0.55);
    font-family: var(
      --k3-sys-icon-font,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-size: calc(var(--k3-emoji-chip) * 0.55);
    font-weight: normal;
    font-style: normal;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 0,
      'wght' var(--k3-sys-icon-wght, 400),
      'GRAD' var(--k3-sys-icon-grad, 0),
      'opsz' var(--k3-sys-icon-opsz, 24);
  }

  .add-glyph[data-k3-icon]::before {
    content: attr(data-k3-icon);
    font-family: inherit;
    font-size: inherit;
    font-variation-settings: inherit;
    font-feature-settings: 'liga';
    line-height: 1;
    speak: never;
  }

  .picker {
    position: absolute;
    z-index: 50;
    top: calc(100% + var(--k3-sys-spacing-space100, 0.5rem));
    inset-inline-start: 0;
    display: none;
    flex-wrap: wrap;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    max-width: 16rem;
    padding: var(--k3-sys-spacing-space100, 0.5rem);
    border-radius: var(--k3-sys-shape-corner-large, 1rem);
    background: var(--k3-sys-color-surface-container-high, var(--k3-sys-color-surface));
    border: 1px solid color-mix(in srgb, var(--k3-sys-color-outline) 20%, transparent);
    box-shadow: var(--k3-sys-elevation-level2);
    overflow: visible;
  }

  .picker[data-open],
  .picker:popover-open {
    display: flex;
  }

  .picker-item {
    display: inline-grid;
    place-items: center;
    width: var(--k3-emoji-chip);
    height: var(--k3-emoji-chip);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: transparent;
    cursor: pointer;
    font-size: var(--k3-emoji-font);
    line-height: 1;
    transition: background-color var(--k3-sys-motion-duration-short2, 100ms)
      var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .picker-item:hover {
    background: color-mix(in srgb, var(--k3-sys-color-on-surface) 8%, transparent);
  }

  .picker-item:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .burst-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
    z-index: 20;
  }

  .burst-particle {
    position: absolute;
    left: 0;
    top: 0;
    font-size: var(--k3-emoji-font);
    line-height: 1;
    pointer-events: none;
    will-change: transform, opacity;
  }

  @media (prefers-reduced-motion: reduce) {
    .chip {
      transition: none;
    }
  }
`;
