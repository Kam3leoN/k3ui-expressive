import { css } from 'lit';

/**
 * Music toggle — disc, ring, center control, waveform.
 */
export const musicToggleStyles = css`
  :host {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--k3-sys-spacing-space200, 1rem);
    box-sizing: border-box;
    vertical-align: middle;
    --k3-music-size: 96px;
    --k3-music-bar-h: 28px;
    color: var(--k3-sys-color-on-surface);
    user-select: none;
    -webkit-user-select: none;
  }

  .player {
    position: relative;
    width: var(--k3-music-size);
    height: var(--k3-music-size);
  }

  .ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    pointer-events: none;
  }

  .ring-track {
    fill: none;
    stroke: color-mix(in srgb, var(--k3-sys-color-outline-variant) 70%, transparent);
    stroke-width: 3;
  }

  .ring-progress {
    fill: none;
    stroke: var(--k3-sys-color-primary);
    stroke-width: 3;
    stroke-linecap: round;
    transition: stroke-dashoffset var(--k3-sys-motion-duration-short4, 200ms)
      var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1));
  }

  .seek {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: transparent;
    cursor: pointer;
  }

  .seek:focus {
    outline: none;
  }

  .seek:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 3px;
  }

  .disc {
    position: absolute;
    inset: 10%;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    overflow: hidden;
    background: var(--k3-sys-color-surface-container-highest);
    box-shadow: var(--k3-sys-elevation-level2);
    display: grid;
    place-items: center;
    pointer-events: none;
  }

  .disc-cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
  }

  .disc-fallback {
    width: 42%;
    height: 42%;
    border-radius: inherit;
    background: color-mix(in srgb, var(--k3-sys-color-on-surface) 12%, transparent);
  }

  .disc.is-spinning {
    animation: k3-music-spin 8s linear infinite;
  }

  .center {
    position: absolute;
    inset: 34%;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: color-mix(in srgb, var(--k3-sys-color-surface) 88%, transparent);
    color: var(--k3-sys-color-on-surface);
    box-shadow: var(--k3-sys-elevation-level1);
    cursor: pointer;
    z-index: 2;
  }

  .center:hover {
    background: var(--k3-sys-color-surface);
  }

  .center:focus {
    outline: none;
  }

  .center:focus-visible {
    outline: 2px solid var(--k3-sys-color-secondary);
    outline-offset: 2px;
  }

  .glyph {
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    font-family: var(
      --k3-sys-icon-font,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-size: 1.35rem;
    font-weight: normal;
    font-style: normal;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    font-feature-settings: 'liga';
    font-variation-settings:
      'FILL' 1,
      'wght' var(--k3-sys-icon-wght, 400),
      'GRAD' var(--k3-sys-icon-grad, 0),
      'opsz' var(--k3-sys-icon-opsz, 24);
  }

  .glyph[data-k3-icon]::before {
    content: attr(data-k3-icon);
    font-family: inherit;
    font-size: inherit;
    font-variation-settings: inherit;
    font-feature-settings: 'liga';
    line-height: 1;
    speak: never;
  }

  .meta {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--k3-sys-spacing-space50, 0.25rem);
    max-width: 14rem;
    text-align: center;
  }

  .title {
    margin: 0;
    font: var(--k3-sys-typescale-title-small);
    color: var(--k3-sys-color-on-surface);
  }

  .artist {
    margin: 0;
    font: var(--k3-sys-typescale-body-small);
    color: var(--k3-sys-color-on-surface-variant);
  }

  .wave {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 2px;
    height: var(--k3-music-bar-h);
    width: min(100%, calc(var(--k3-music-size) * 1.35));
  }

  .bar {
    flex: 1 1 0;
    min-width: 2px;
    max-width: 4px;
    height: 30%;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--k3-sys-color-primary);
    transform-origin: center bottom;
    opacity: 0.72;
  }

  .wave.is-playing .bar {
    animation: k3-music-bar 0.9s ease-in-out infinite alternate;
  }

  @keyframes k3-music-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes k3-music-bar {
    from {
      height: 22%;
      opacity: 0.45;
    }
    to {
      height: 100%;
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .disc.is-spinning {
      animation: none;
    }
    .wave.is-playing .bar {
      animation: none;
      height: 45%;
      opacity: 0.7;
    }
    .ring-progress {
      transition: none;
    }
  }
`;
