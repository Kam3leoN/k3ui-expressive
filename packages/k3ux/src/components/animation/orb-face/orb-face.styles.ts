import { css } from 'lit';

/**
 * Material 3 orb face — body / layers / eyes / cue use `--k3-sys-color-*`
 * so light and dark themes (and dynamic seed) recolour automatically.
 */
export const orbFaceStyles = css`
  :host {
    display: inline-grid;
    width: fit-content;
    line-height: 0;
    isolation: isolate;
    --k3-orb-face-size: 168px;
    --k3-orb-face-speed: 16s;
    --k3-orb-face-body: var(--k3-sys-color-primary);
    --k3-orb-face-layer-a: var(--k3-sys-color-primary);
    --k3-orb-face-layer-b: var(--k3-sys-color-tertiary);
    --k3-orb-face-layer-c: var(--k3-sys-color-secondary);
    --k3-orb-face-halo: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 38%,
      transparent
    );
    --k3-orb-face-rim: color-mix(
      in srgb,
      var(--k3-sys-color-on-primary) 18%,
      transparent
    );
    --k3-orb-face-shade: color-mix(
      in srgb,
      var(--k3-sys-color-on-primary) 32%,
      transparent
    );
    --k3-orb-face-sheen: color-mix(
      in srgb,
      var(--k3-sys-color-on-primary) 48%,
      transparent
    );
    --k3-orb-face-eyes: var(--k3-sys-color-on-primary);
    --k3-orb-face-eye-glow: color-mix(
      in srgb,
      var(--k3-sys-color-on-primary) 30%,
      transparent
    );
    --k3-orb-face-eye-depth: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 55%,
      #000
    );
    --k3-orb-face-cue-bg: var(--k3-sys-color-surface-container-high);
    --k3-orb-face-cue-fg: var(--k3-sys-color-on-surface);
    --k3-orb-face-cue-done: var(--k3-sys-color-tertiary);
    --k3-orb-face-cue-blocked: var(--k3-sys-color-error);
    --gaze-x: 0%;
    --gaze-y: 0%;
  }

  :host([hidden]) {
    display: none !important;
  }

  .face {
    position: relative;
    display: inline-grid;
    width: fit-content;
    line-height: 0;
    isolation: isolate;
  }

  .acting {
    position: relative;
    display: inline-grid;
    width: fit-content;
  }

  .orb {
    position: relative;
    display: block;
    width: var(--k3-orb-face-size);
    height: var(--k3-orb-face-size);
    border-radius: 9999px;
    box-shadow: 0 0 calc(var(--k3-orb-face-size) * 0.22) var(--k3-orb-face-halo);
    transition: box-shadow var(--k3-sys-motion-duration-medium2, 400ms)
      var(--k3-sys-motion-easing-standard, ease-out);
  }

  .orb[data-motion='speaking'] {
    --k3-orb-face-speed: 7s;
    --k3-orb-face-halo: color-mix(
      in srgb,
      var(--k3-sys-color-primary) 52%,
      transparent
    );
  }

  .orb[data-motion='thinking'] {
    --k3-orb-face-speed: 2.8s;
    --k3-orb-face-halo: color-mix(
      in srgb,
      var(--k3-sys-color-tertiary) 48%,
      transparent
    );
  }

  .body {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: var(--k3-orb-face-body);
    border-radius: 9999px;
    box-shadow:
      inset 0 0 0 1px var(--k3-orb-face-rim),
      inset 0 calc(var(--k3-orb-face-size) * -0.06)
        calc(var(--k3-orb-face-size) * 0.12) var(--k3-orb-face-shade);
    isolation: isolate;
    clip-path: circle(50% at 50% 50%);
    transform: translateZ(0);
  }

  .layer {
    position: absolute;
    inset: -30%;
    border-radius: 9999px;
    filter: blur(calc(var(--k3-orb-face-size) * 0.09));
  }

  .layer-1 {
    background: conic-gradient(
      from 20deg,
      var(--k3-orb-face-layer-a),
      transparent 28%,
      color-mix(in srgb, var(--k3-orb-face-layer-a) 85%, white) 48%,
      transparent 72%,
      var(--k3-orb-face-layer-a)
    );
  }

  .layer-2 {
    background: conic-gradient(
      from 200deg,
      color-mix(in srgb, var(--k3-orb-face-layer-b) 85%, transparent),
      transparent 30%,
      var(--k3-orb-face-layer-a) 55%,
      transparent 80%
    );
    mix-blend-mode: soft-light;
  }

  .layer-3 {
    inset: 10%;
    background: radial-gradient(
      circle at 45% 60%,
      color-mix(in srgb, var(--k3-orb-face-layer-c) 90%, transparent),
      transparent 60%
    );
  }

  .sheen {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at 32% 24%,
      var(--k3-orb-face-sheen),
      transparent 42%
    );
    border-radius: 9999px;
  }

  .eyes {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    color: var(--k3-orb-face-eyes);
    pointer-events: none;
    filter: drop-shadow(0 1px 2px var(--k3-orb-face-eye-depth))
      drop-shadow(0 0 3px var(--k3-orb-face-eye-glow));
  }

  :host([pose='listening']) .eyes {
    color: color-mix(in srgb, var(--k3-orb-face-eyes) 92%, white);
  }

  .gaze {
    /* Pointer tracking — keep translate here; blink scales .eyes, not this node. */
    transform: translate(var(--gaze-x, 0%), var(--gaze-y, 0%));
    transform-origin: 50% 48%;
    transform-box: view-box;
    will-change: transform;
  }

  .gaze g {
    transition: transform 220ms
      var(--k3-sys-motion-easing-standard, ease-out);
  }

  .gaze rect {
    transition:
      y 220ms var(--k3-sys-motion-easing-standard, ease-out),
      height 220ms var(--k3-sys-motion-easing-standard, ease-out),
      x 220ms var(--k3-sys-motion-easing-standard, ease-out);
  }

  .cue {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: calc(100% - 10px);
    z-index: 1;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    color: var(--k3-orb-face-cue-fg);
    pointer-events: none;
    background: var(--k3-orb-face-cue-bg);
    border-radius: var(--k3-sys-shape-corner-small, 8px);
    box-shadow: var(--k3-sys-elevation-level1);
  }

  .cue::before {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: -4px;
    width: 10px;
    height: 8px;
    content: '';
    background: inherit;
    clip-path: polygon(31% 0, 100% 0, 100% 63%, 0 100%);
  }

  .cue[data-tone='blocked'] {
    color: var(--k3-orb-face-cue-blocked);
  }

  .cue[data-tone='done'] {
    color: var(--k3-orb-face-cue-done);
  }

  .cue-wave {
    width: 64px;
    height: auto;
    aspect-ratio: 1.86;
  }

  .cue-wave svg {
    width: 78%;
    height: 66%;
  }

  .cue .ms {
    font-family: var(
      --k3-sys-icon-font-family,
      'Material Symbols Rounded',
      'Material Symbols Outlined',
      sans-serif
    );
    font-weight: var(--k3-sys-icon-weight, 400);
    font-size: 18px;
    line-height: 1;
    font-variation-settings:
      'FILL' var(--k3-sys-icon-fill, 0),
      'wght' var(--k3-sys-icon-weight, 400),
      'GRAD' var(--k3-sys-icon-grade, 0),
      'opsz' var(--k3-sys-icon-optical-size, 24);
    font-feature-settings: 'liga';
  }

  .cue .ms[data-k3-icon]::before {
    content: attr(data-k3-icon);
  }

  @media (prefers-reduced-motion: no-preference) {
    .layer-1 {
      animation: k3-orb-face-spin var(--k3-orb-face-speed) linear infinite;
    }
    .layer-2 {
      animation: k3-orb-face-spin calc(var(--k3-orb-face-speed) * 1.4) linear
        infinite reverse;
    }
    .orb[data-motion='thinking'] {
      animation: k3-orb-face-breathe 1.4s ease-in-out infinite;
    }
    .acting[data-pose='idle'] .eyes {
      animation: k3-orb-face-blink 6.8s ease-in-out infinite;
      transform-origin: 50% 48%;
    }
    .acting[data-pose='listening'] {
      animation: k3-orb-face-attend 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .acting[data-pose='thinking'] {
      animation: k3-orb-face-ponder 460ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .acting[data-pose='blocked'] {
      animation: k3-orb-face-recoil 480ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .acting[data-pose='done'] {
      animation: k3-orb-face-settle 510ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .cue {
      animation: k3-orb-face-cue-in 210ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .layer,
    .orb,
    .acting,
    .gaze,
    .cue {
      animation: none !important;
      transition: none !important;
    }
  }

  @keyframes k3-orb-face-spin {
    to {
      rotate: 360deg;
    }
  }
  @keyframes k3-orb-face-breathe {
    50% {
      scale: 1.035;
    }
  }
  @keyframes k3-orb-face-blink {
    0%,
    43%,
    47%,
    100% {
      scale: 1 1;
    }
    45% {
      scale: 1 0.12;
    }
  }
  @keyframes k3-orb-face-attend {
    38% {
      transform: translate(2%, -2%) rotate(7deg) scale(0.98, 1.04);
    }
  }
  @keyframes k3-orb-face-ponder {
    38% {
      transform: rotate(-8deg) scale(0.98, 1.035);
    }
  }
  @keyframes k3-orb-face-recoil {
    22% {
      transform: translate(-5%, -2%) rotate(-9deg) scale(1.02, 1.06);
    }
    55% {
      transform: translateX(1%) scale(1.06, 0.94);
    }
  }
  @keyframes k3-orb-face-settle {
    25% {
      transform: translateY(2%) scale(1.08, 0.94);
    }
    57% {
      transform: translateY(-6%) scale(0.97, 1.05);
    }
  }
  @keyframes k3-orb-face-cue-in {
    from {
      opacity: 0;
      transform: translate(-3px, 2px) scale(0.92);
    }
  }
`;
