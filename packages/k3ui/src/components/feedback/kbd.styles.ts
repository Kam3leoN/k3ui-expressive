import { css, unsafeCSS } from 'lit';
import { KbdSpecs } from './kbd.specs.js';

const { tile, radius, fontWeight, tracking, fontFallback, padBlockEnd, opticalOffset, size, light } =
  KbdSpecs;

const v = {
  tile: unsafeCSS(tile),
  radius: unsafeCSS(radius),
  weight: unsafeCSS(String(fontWeight)),
  tracking: unsafeCSS(tracking),
  fontFallback: unsafeCSS(fontFallback),
  padBlockEnd: unsafeCSS(padBlockEnd),
  opticalOffset: unsafeCSS(opticalOffset),
  smPad: unsafeCSS(size.sm.padInline),
  smFs: unsafeCSS(size.sm.fontSize),
  smGap: unsafeCSS(size.sm.gap),
  mdPad: unsafeCSS(size.md.padInline),
  mdFs: unsafeCSS(size.md.fontSize),
  mdGap: unsafeCSS(size.md.gap),
  lgPad: unsafeCSS(size.lg.padInline),
  lgFs: unsafeCSS(size.lg.fontSize),
  lgGap: unsafeCSS(size.lg.gap),
  fg: unsafeCSS(light.fg),
  gradient: unsafeCSS(light.gradient),
  shadow: unsafeCSS(light.shadow),
};

/**
 * Shadow styles for <k3-kbd>.
 * Theme tokens on :root (`tokens/_kbd.scss`); fallbacks from `KbdSpecs`.
 *
 * Font is forced off Material Symbols — list-item / menus often set the icon
 * font on `::slotted([slot=trailing])`.
 */
export const kbdStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    color: var(--k3-kbd-fg, ${v.fg});
    font-family: var(--k3-kbd-font, ${v.fontFallback}) !important;
    font-size: var(--k3-kbd-size, ${v.mdFs});
    font-weight: var(--k3-kbd-weight, ${v.weight});
    font-feature-settings: normal;
    font-variation-settings: normal;
    text-transform: none;
    letter-spacing: var(--k3-kbd-tracking, ${v.tracking});
    /* Local size knobs (tile stays locked — never overridden by size=) */
    --k3-kbd-h: var(--k3-kbd-tile, ${v.tile});
    --k3-kbd-min: var(--k3-kbd-tile, ${v.tile});
    --k3-kbd-pad: ${v.mdPad};
    --k3-kbd-radius: ${v.radius};
    --k3-kbd-size: ${v.mdFs};
    --k3-kbd-gap: ${v.mdGap};
  }

  :host([size='sm']) {
    --k3-kbd-pad: ${v.smPad};
    --k3-kbd-size: ${v.smFs};
    --k3-kbd-gap: ${v.smGap};
  }

  :host([size='lg']) {
    --k3-kbd-pad: ${v.lgPad};
    --k3-kbd-size: ${v.lgFs};
    --k3-kbd-gap: ${v.lgGap};
  }

  .chord {
    display: inline-flex;
    align-items: center;
    gap: var(--k3-kbd-gap);
    flex-wrap: wrap;
    font: inherit;
  }

  /* Visually hidden chord separator (kept for a11y / part=sep) */
  .sep {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .key {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    flex: 0 0 auto;
    position: relative;
    top: ${v.opticalOffset};
    min-width: var(--k3-kbd-min);
    width: max-content;
    height: var(--k3-kbd-h);
    min-height: var(--k3-kbd-h);
    max-height: var(--k3-kbd-h);
    padding-inline: var(--k3-kbd-pad);
    padding-block: 0 ${v.padBlockEnd};
    margin: 0;
    border: 0;
    border-radius: var(--k3-kbd-radius);
    background: var(--k3-kbd-key-gradient, ${v.gradient});
    box-shadow: var(--k3-kbd-key-shadow, ${v.shadow});
    color: inherit;
    font: inherit;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    user-select: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .key {
      top: 0;
    }
  }
`;
