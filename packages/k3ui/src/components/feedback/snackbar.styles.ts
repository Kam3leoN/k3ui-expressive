import { css, unsafeCSS } from 'lit';

/*
 * Scheme-aware springs — follow data-k3-motion (expressive / standard / fluid)
 * via --k3-sys-motion-* aliases (remap in _motion.scss).
 */
const SPRING_SPATIAL_FAST = unsafeCSS(
  'var(--k3-sys-motion-easing-spatial-fast, var(--k3-sys-motion-easing-spatial))',
);
const SPRING_SPATIAL_DEFAULT = unsafeCSS(
  'var(--k3-sys-motion-easing-spatial, var(--k3-sys-motion-easing-expressive-spatial))',
);
const SPRING_EFFECTS_DEFAULT = unsafeCSS(
  'var(--k3-sys-motion-easing-effects, var(--k3-sys-motion-easing-expressive-effects))',
);
const DUR_SPATIAL_FAST = unsafeCSS('var(--k3-sys-motion-duration-spatial-fast, 350ms)');
const DUR_SPATIAL_DEFAULT = unsafeCSS(
  'var(--k3-sys-motion-duration-spatial-default, 500ms)',
);
const DUR_EFFECTS_DEFAULT = unsafeCSS(
  'var(--k3-sys-motion-duration-effects-default, 200ms)',
);
const FAST_OUT_SLOW_IN = unsafeCSS('cubic-bezier(0.4, 0, 0.2, 1)');
const EMPHASIZED_ACCELERATE = unsafeCSS('cubic-bezier(0.3, 0, 0.8, 0.15)');

/**
 * Material 3 Expressive Snackbar styles — 'standard' (M3 bar) and 'expressive' (icon
 * button that stretches from the center). Every shape is full radius except
 * the stacked long-action layout (two rows → extra-large corners).
 *
 * @see https://m3.material.io/components/snackbar/specs
 */
export const snackbarStyles = css`
  :host {
    --k3-snackbar-height: 3rem; /* 48 dp single line */
    --k3-snackbar-icon-button: 3.5rem; /* 56 dp expressive circle */
    --k3-snackbar-icon-size: 1.75rem; /* 28 dp leading icon */
    --k3-snackbar-brand-size: 2.75rem; /* 44 dp brand mark in the circle */
    --k3-snackbar-avatar-size: 3rem; /* 48 dp avatar (expressive) */
    --k3-snackbar-standard-avatar-size: 2.5rem; /* 40 dp avatar (standard) */
    --k3-snackbar-icon-gap: 1rem;
    --k3-snackbar-avatar-gap: 0.75rem;
    --k3-snackbar-stack-peek: 0.75rem; /* 12 dp per stacked row */
    --k3-snackbar-stack-scale-step: 0.05;
    --k3-snackbar-stack-opacity-step: 0.3;

    /* Edge distance — same vars as before (playground / app chrome) */
    --_inset-bottom: max(
      1rem,
      var(
        --k3-snackbar-inset-bottom,
        calc(var(--k3-snackbar-inset, 1rem) + env(safe-area-inset-bottom, 0px))
      )
    );
    --_inset-top: max(
      1rem,
      var(
        --k3-snackbar-inset-top,
        calc(var(--k3-snackbar-inset, 1rem) + env(safe-area-inset-top, 0px))
      )
    );

    position: fixed;
    inset-inline: 0;
    top: auto;
    bottom: var(--_inset-bottom);
    z-index: 50;
    display: flex;
    justify-content: center;
    pointer-events: none;
    box-sizing: border-box;
    padding-inline-start: var(
      --k3-snackbar-inset-inline-start,
      var(--k3-snackbar-inset-inline, var(--k3-snackbar-inset, 1rem))
    );
    padding-inline-end: var(
      --k3-snackbar-inset-inline-end,
      var(--k3-snackbar-inset-inline, var(--k3-snackbar-inset, 1rem))
    );
    max-width: 100vw;
  }

  :host([edge='top']) {
    top: var(--_inset-top);
    bottom: auto;
  }

  :host([position='start']) {
    justify-content: flex-start;
  }
  :host([position='end']) {
    justify-content: flex-end;
  }

  /* ── Stack (queue with up to 3 visible) — vertical perspective ── */
  :host([data-depth]) {
    transform: translateY(calc(var(--_depth, 0) * var(--k3-snackbar-stack-peek) * -1))
      scale(calc(1 - var(--_depth, 0) * var(--k3-snackbar-stack-scale-step)));
    transform-origin: center bottom;
    opacity: calc(1 - var(--_depth, 0) * var(--k3-snackbar-stack-opacity-step));
    transition:
      transform ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      opacity ${DUR_EFFECTS_DEFAULT} ${SPRING_EFFECTS_DEFAULT};
  }
  :host([data-depth][edge='top']) {
    transform: translateY(calc(var(--_depth, 0) * var(--k3-snackbar-stack-peek)))
      scale(calc(1 - var(--_depth, 0) * var(--k3-snackbar-stack-scale-step)));
    transform-origin: center top;
  }

  /* ── Bar — shared ───────────────────────────────────────── */
  .bar {
    --_container: var(--k3-sys-color-inverse-surface, #322f35);
    --_on-container: var(--k3-sys-color-inverse-on-surface, #f5eff7);
    --_icon: var(--k3-sys-color-inverse-on-surface, #f5eff7);
    --_action: var(--k3-sys-color-inverse-primary, #d0bcff);
    --_max: var(--k3-snackbar-max-width, 37.5rem);
    --_expanded-width: min(100%, var(--_max));
    /* Start / end of the slide: just off-screen on the anchored edge */
    --_from: calc(100% + var(--_inset-bottom) + 1rem);

    position: relative;
    pointer-events: none;
    box-sizing: border-box;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: flex-start;
    min-width: 0;
    overflow: hidden;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: var(--_container);
    color: var(--_on-container);
    box-shadow: var(
      --k3-sys-elevation-level3,
      0 1px 3px 0 rgb(0 0 0 / 0.3),
      0 4px 8px 3px rgb(0 0 0 / 0.15)
    );
    font-family: var(--k3-sys-typescale-body-medium-font, inherit);
    font-size: var(--k3-sys-typescale-body-medium-size, 0.875rem);
    line-height: var(--k3-sys-typescale-body-medium-line-height, 1.25rem);
    font-weight: var(--k3-sys-typescale-body-medium-weight, 400);
    letter-spacing: var(--k3-sys-typescale-body-medium-tracking, 0.016rem);
    transform-origin: center;
    translate: 0 var(--_from);
    touch-action: none;
  }

  :host([edge='top']) .bar {
    --_from: calc(-100% - var(--_inset-top) - 1rem);
  }

  /* Wide windows hug the content (measured before the stretch) */
  @media (min-width: 600px) {
    .bar {
      --_expanded-width: min(var(--_hug, 100%), 100%, var(--_max));
    }
  }

  .bar[data-phase='expanded'],
  .bar[data-phase='icon'],
  .bar[data-phase='collapsing'] {
    pointer-events: auto;
  }

  .bar[data-variant='emphasized'] {
    --_container: var(--k3-sys-color-primary, #6750a4);
    --_on-container: var(--k3-sys-color-on-primary, #ffffff);
    --_icon: var(--k3-sys-color-on-primary, #ffffff);
    --_action: var(--k3-sys-color-primary-container, #eaddff);
  }
  .bar[data-variant='tonal'] {
    --_container: var(--k3-sys-color-primary-container, #eaddff);
    --_on-container: var(--k3-sys-color-on-primary-container, #4f378b);
    --_icon: var(--k3-sys-color-on-primary-container, #4f378b);
    --_action: var(--k3-sys-color-primary, #6750a4);
  }
  .bar[data-variant='error'] {
    --_container: var(--k3-sys-color-error-container, #f9dedc);
    --_on-container: var(--k3-sys-color-on-error-container, #8c1d18);
    --_icon: var(--k3-sys-color-on-error-container, #8c1d18);
    --_action: var(--k3-sys-color-error, #b3261e);
  }

  /* ── Standard mode ─────────────────────────────────────── */
  .bar[data-mode='standard'] {
    width: var(--_expanded-width);
    min-height: var(--k3-snackbar-height);
    padding: 0 0.5rem 0 1rem; /* M3: 16 dp label side · 8 dp action side */
    opacity: 0;
    transform: scale(0.8);
    transition:
      translate ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      opacity 150ms linear,
      transform 150ms ${FAST_OUT_SLOW_IN};
  }
  .bar[data-mode='standard'][data-leading='avatar'] {
    padding-inline-start: calc(
      (var(--k3-snackbar-height) - var(--k3-snackbar-standard-avatar-size)) / 2
    );
  }
  .bar[data-mode='standard'][data-leading='avatar'] .avatar {
    width: var(--k3-snackbar-standard-avatar-size);
    height: var(--k3-snackbar-standard-avatar-size);
  }
  .bar[data-mode='standard'][data-phase='expanded'] {
    opacity: 1;
    transform: none;
    translate: 0 0;
  }
  .bar[data-mode='standard'][data-phase='leaving'] {
    opacity: 0;
    transform: none;
    transition:
      translate 200ms ${EMPHASIZED_ACCELERATE},
      opacity 150ms linear 50ms;
  }
  /*
   * Two-line anatomy (M3 68 dp) — wrap band for the *expanded* bar only.
   * Never raise min-height during the expressive circle (icon / entering)
   * or the intro becomes a tall narrow pill instead of a perfect round.
   */
  .bar.two-line:not(.stacked) {
    --_expanded-width: min(22.5rem, 100%, var(--_max)); /* ~360 dp wrap band */
  }
  .bar.two-line:not(.stacked) .label,
  .bar[data-mode='standard'] .text:not(.has-supporting) .label {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    white-space: normal;
    overflow-wrap: anywhere;
    text-overflow: ellipsis;
  }
  .bar[data-mode='standard'].two-line:not(.stacked),
  .bar[data-mode='standard']:has(.text.has-supporting):not(.stacked) {
    min-height: 4.25rem; /* 68 dp */
  }

  /* Long action (> 128 dp) / forced: label row, then action row */
  .bar.stacked {
    flex-wrap: wrap;
    align-items: flex-start;
    min-height: 4.25rem;
    padding-block: 0.5rem;
    border-radius: var(--k3-sys-shape-corner-extra-large, 1.75rem);
    width: min(37.5rem, 100%);
  }
  .bar.stacked .text {
    flex: 0 0 100%;
    padding-block: 0.375rem;
  }
  .bar.stacked .trailing.has {
    flex: 0 0 100%;
    justify-content: flex-end;
  }

  /* ── Expressive mode ───────────────────────────────────── */
  /*
   * Height is locked to the circle diameter for the whole lifecycle —
   * only width stretches on expand (no post-appear height jump / fat padding).
   */
  .bar[data-mode='expressive'] {
    width: var(--k3-snackbar-icon-button);
    height: var(--k3-snackbar-icon-button);
    min-height: var(--k3-snackbar-icon-button);
    max-height: var(--k3-snackbar-icon-button);
    aspect-ratio: 1;
    box-sizing: border-box;
    /* Leading icon stays centered while width = circle diameter */
    padding: 0 0.5rem 0 calc((var(--k3-snackbar-icon-button) - var(--k3-snackbar-icon-size)) / 2);
    opacity: 0;
    transform: scale(0.3);
    will-change: width, transform;
    transition:
      translate ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      width ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      transform ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST},
      opacity ${DUR_EFFECTS_DEFAULT} ${SPRING_EFFECTS_DEFAULT};
  }
  .bar[data-mode='expressive'][data-leading='avatar'] {
    padding-inline-start: calc(
      (var(--k3-snackbar-icon-button) - var(--k3-snackbar-avatar-size)) / 2
    );
  }
  /* Perfect circle while rising — lock square before the stretch */
  .bar[data-mode='expressive'][data-phase='entering'],
  .bar[data-mode='expressive'][data-phase='icon'] {
    width: var(--k3-snackbar-icon-button);
    aspect-ratio: 1;
  }
  /* The circle rises from the edge (or drops from the top) while growing */
  .bar[data-mode='expressive'][data-phase='icon'],
  .bar[data-mode='expressive'][data-phase='expanded'],
  .bar[data-mode='expressive'][data-phase='collapsing'] {
    opacity: 1;
    transform: scale(1);
    translate: 0 0;
  }
  /* Width-only stretch — height stays the circle size */
  .bar[data-mode='expressive'][data-phase='expanded'] {
    width: var(--_expanded-width);
    aspect-ratio: auto;
    align-items: center;
  }
  /* Collapse → width back to the circle (height never left it) */
  .bar[data-mode='expressive'][data-phase='collapsing'] {
    width: var(--k3-snackbar-icon-button);
    aspect-ratio: 1;
  }
  /* …and leaves through the edge it came from */
  .bar[data-mode='expressive'][data-phase='leaving'] {
    opacity: 0;
    transform: scale(0.6);
    transition:
      translate 250ms ${EMPHASIZED_ACCELERATE},
      transform 250ms ${EMPHASIZED_ACCELERATE},
      opacity 150ms linear 100ms;
  }

  /* Icon / avatar scales into the circle once it has arrived */
  .bar[data-mode='expressive'] .leading {
    transform: scale(0);
    transition:
      transform ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST},
      opacity 150ms linear;
  }
  .bar[data-mode='expressive'][data-phase='icon'] .leading,
  .bar[data-mode='expressive'][data-phase='expanded'] .leading,
  .bar[data-mode='expressive'][data-phase='collapsing'] .leading {
    transform: scale(1);
    transition-delay: 220ms;
  }

  /* Brand mark: opening only — then yields to the icon / avatar for good */
  .bar[data-mode='expressive'][data-brand] .leading {
    opacity: 0;
    transform: scale(0.6);
    transition-delay: 0ms;
  }
  .bar[data-mode='expressive'][data-brand][data-phase='expanded'] .leading,
  .bar[data-mode='expressive'][data-brand][data-phase='collapsing'] .leading {
    opacity: 1;
    transform: scale(1);
    transition:
      transform ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST},
      opacity ${DUR_EFFECTS_DEFAULT} ${SPRING_EFFECTS_DEFAULT};
    transition-delay: 120ms;
  }
  .bar[data-mode='expressive'] .brand {
    transform: scale(0);
    transition:
      transform ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST},
      opacity 150ms linear;
  }
  .bar[data-mode='expressive'][data-phase='icon'] .brand {
    transform: scale(1);
    transition-delay: 220ms;
  }
  .bar[data-mode='expressive'][data-phase='expanded'] .brand,
  .bar[data-mode='expressive'][data-phase='collapsing'] .brand,
  .bar[data-mode='expressive'][data-phase='leaving'] .brand {
    opacity: 0;
    transform: scale(0.6);
  }

  /* Text and actions show once stretched — no block padding (height = circle) */
  .bar[data-mode='expressive'] .text {
    padding-block: 0;
    gap: 0.0625rem; /* 1 dp between label and supporting */
  }
  .bar[data-mode='expressive'] .text,
  .bar[data-mode='expressive'] .trailing {
    opacity: 0;
    transition: opacity 100ms linear;
  }
  .bar[data-mode='expressive'][data-phase='expanded'] .text,
  .bar[data-mode='expressive'][data-phase='expanded'] .trailing {
    opacity: 1;
    transition: opacity ${DUR_EFFECTS_DEFAULT} ${SPRING_EFFECTS_DEFAULT};
    transition-delay: 150ms;
  }

  /* ── Content ───────────────────────────────────────────── */
  .leading {
    flex: none;
    display: inline-grid;
    place-items: center;
    align-self: center;
    transform-origin: center;
  }

  .icon {
    display: grid;
    place-items: center;
    width: var(--k3-snackbar-icon-size);
    height: var(--k3-snackbar-icon-size);
    color: var(--_icon);
  }
  .icon svg {
    display: block;
    width: 100%;
    height: 100%;
    fill: currentColor;
  }
  /* Ligature fallback (names outside SNACKBAR_ICONS) */
  .icon .ms {
    display: block;
    width: var(--k3-snackbar-icon-size);
    height: calc(var(--k3-snackbar-icon-size) * 1.2);
    font-family: var(--k3-sys-icon-font-family, 'Material Symbols Rounded', sans-serif);
    font-size: var(--k3-snackbar-icon-size);
    line-height: 1.2;
    text-align: center;
    font-variation-settings:
      'FILL' 1,
      'wght' 400,
      'GRAD' 0,
      'opsz' 24;
    font-feature-settings: 'liga';
  }
  .icon ::slotted(*) {
    max-width: 100%;
    max-height: 100%;
  }

  .avatar {
    display: block;
    width: var(--k3-snackbar-avatar-size);
    height: var(--k3-snackbar-avatar-size);
    border-radius: 50%;
    object-fit: cover;
  }
  /* 48 dp avatar in 56 dp bar → 4 dp inset each side, no extra chrome */
  .bar[data-mode='expressive'] .avatar {
    width: var(--k3-snackbar-avatar-size);
    height: var(--k3-snackbar-avatar-size);
  }

  /*
   * Loader — same outer box as the indicator (32 dp), grid-centered in the
   * bar so it shares the optical center of a 28 dp icon (no baseline drift).
   */
  .loader {
    --_loader: 2rem; /* 32 dp — integer px @100/125/150 %, slightly > 28 dp icon */
    display: grid;
    place-items: center;
    align-self: center;
    width: var(--_loader);
    height: var(--_loader);
    margin: 0;
    overflow: visible;
    line-height: 0;
  }
  .loader k3-loading-indicator {
    --k3-loading-size: var(--_loader);
    --k3-sys-color-primary: var(--k3-snackbar-loader-color, var(--_action));
    display: grid;
    place-items: center;
    width: var(--_loader);
    height: var(--_loader);
    margin: 0;
    line-height: 0;
    vertical-align: unset;
  }
  /* Keep the 32 dp loader optically centered in the 56 dp circle */
  .bar[data-mode='expressive'][data-leading='loading'] {
    padding-inline-start: calc((var(--k3-snackbar-icon-button) - 2rem) / 2);
  }

  /* End of loading: the icon pops in with the fast spatial spring */
  .leading[data-pop] {
    animation: k3-snackbar-pop ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST} both;
  }
  @keyframes k3-snackbar-pop {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }

  .brand {
    position: absolute;
    inset-block: 0;
    left: calc((var(--k3-snackbar-icon-button) - var(--k3-snackbar-brand-size)) / 2);
    width: var(--k3-snackbar-brand-size);
    height: var(--k3-snackbar-brand-size);
    margin-block: auto;
    object-fit: contain;
    pointer-events: none;
    transform-origin: center;
  }

  .text {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-block: 0.875rem;
    padding-inline: 0 0.5rem;
  }
  .leading + .text {
    padding-inline-start: var(--k3-snackbar-icon-gap);
  }
  .avatar.leading + .text {
    padding-inline-start: var(--k3-snackbar-avatar-gap);
  }

  .label {
    margin: 0;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .label ::slotted(*) {
    display: inline !important;
  }
  .supporting {
    margin: 0;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    opacity: 0.8;
    font-size: var(--k3-sys-typescale-body-small-size, 0.75rem);
    line-height: var(--k3-sys-typescale-body-small-line-height, 1rem);
  }
  /* Standard bar only — expressive keeps height locked to the circle */
  .bar[data-mode='standard'] .text.has-supporting {
    padding-block: 0.5rem;
    gap: 0.125rem;
  }

  .trailing {
    display: none;
    flex: none;
    align-items: center;
  }
  .trailing.has {
    display: inline-flex;
  }
  .action {
    display: none;
    align-items: center;
  }
  .action.has {
    display: inline-flex;
  }
  ::slotted([slot='action']) {
    color: var(--_action);
  }
  .trailing-slot {
    display: none;
    align-items: center;
  }
  .trailing-slot.has {
    display: inline-flex;
  }

  /* Text button — label large 14/20 · 500 · 0.1 */
  .action-btn {
    height: 2.5rem;
    padding: 0 0.75rem;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: transparent;
    color: var(--_action);
    font-family: var(--k3-sys-typescale-label-large-font, inherit);
    font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
    line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    font-weight: var(--k3-sys-typescale-label-large-weight, 500);
    letter-spacing: 0.00625rem;
    white-space: nowrap;
  }

  /* Close — M3 icon button: glyph 24 dp · state layer 40 dp */
  .dismiss {
    display: inline-grid;
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    flex-shrink: 0;
    margin-inline-start: 0.25rem;
    border-radius: var(--k3-sys-shape-corner-full, 9999px);
    background: transparent;
    color: var(--_on-container);
  }
  .dismiss svg {
    display: block;
    width: 1.5rem;
    height: 1.5rem;
    fill: currentColor;
  }

  .action-btn:focus-visible,
  .dismiss:focus-visible {
    outline: 2px solid var(--_on-container);
    outline-offset: 2px;
  }

  /* ── Stack: quiet arrivals, hidden content behind, smooth exits ── */
  /* Only the front snackbar plays the expressive intro; arrivals behind are
     already stretched and come out from behind the front one. */
  .bar[data-enter='behind'] {
    width: var(--_expanded-width);
    transform: none;
    translate: 0 var(--k3-snackbar-stack-peek);
    opacity: 0;
    transition:
      translate ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      opacity ${DUR_EFFECTS_DEFAULT} ${SPRING_EFFECTS_DEFAULT};
    transition-delay: calc(max(var(--_depth, 1) - 1, 0) * 90ms);
  }
  .bar[data-enter='behind'][data-phase='expanded'] {
    translate: 0 0;
    opacity: 1;
  }
  :host([edge='top']) .bar[data-enter='behind']:not([data-phase='expanded']) {
    translate: 0 calc(var(--k3-snackbar-stack-peek) * -1);
  }

  /* Front leaves while others wait: slide out, same direction as the stack */
  .bar[data-exit='slide'][data-phase='leaving'] {
    width: var(--_expanded-width);
    transform: none;
    translate: 0 var(--_from);
    opacity: 0;
    transition:
      translate 300ms ${EMPHASIZED_ACCELERATE},
      opacity 200ms linear 100ms;
  }

  /* Rows behind: only the edges show, like a deck of cards */
  :host([data-depth]:not([data-depth='0'])) .bar[data-phase] .leading,
  :host([data-depth]:not([data-depth='0'])) .bar[data-phase] .text,
  :host([data-depth]:not([data-depth='0'])) .bar[data-phase] .trailing {
    opacity: 0;
  }
  :host([data-depth]) .bar[data-mode='standard'] .leading,
  :host([data-depth]) .bar[data-mode='standard'] .text,
  :host([data-depth]) .bar[data-mode='standard'] .trailing {
    transition: opacity 200ms linear;
  }

  /* ── Swipe to dismiss (touch / pen) ────────────────────── */
  .bar[data-mode][data-phase='expanded'][data-drag] {
    translate: var(--_drag-x, 0px) var(--_drag-y, 0px);
    opacity: var(--_drag-opacity, 1);
  }
  .bar[data-mode][data-phase][data-drag='active'] {
    transition: none;
  }
  .bar[data-exit='swipe'][data-phase='leaving'] {
    width: var(--_expanded-width);
    transform: none;
    translate: var(--_drag-x, 0px) var(--_drag-y, 0px);
    opacity: 0;
    transition:
      translate 220ms ${EMPHASIZED_ACCELERATE},
      opacity 220ms linear;
  }
  .bar[data-mode][data-exit='slide'] .leading,
  .bar[data-mode][data-exit='slide'] .text,
  .bar[data-mode][data-exit='slide'] .trailing,
  .bar[data-mode][data-exit='swipe'] .leading,
  .bar[data-mode][data-exit='swipe'] .text,
  .bar[data-mode][data-exit='swipe'] .trailing {
    opacity: 1;
    transform: none;
    transition: none;
  }

  /*
   * Fluid gooey — open + close (edge-pinned jelly). Swipe / reduced keep
   * their own recipes. Edge slide uses the CSS translate property (not transform).
   * 'data-fluid-scheme' is set by snackbar.ts when data-k3-motion=fluid.
   */
  :host([data-fluid-scheme]) .bar {
    transform-origin: center bottom;
  }
  :host([data-fluid-scheme][edge='top']) .bar {
    transform-origin: center top;
  }
  /* Standard — droplet rest → stretch → settle */
  :host([data-fluid-scheme]) .bar[data-mode='standard'] {
    transform: scale(1.08, 0.62);
  }
  :host([data-fluid-scheme])
    .bar[data-mode='standard'][data-phase='expanded']:not([data-enter='behind']) {
    transform: scale(1, 1);
    animation: k3-snackbar-fluid-in ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST} both;
  }
  :host([data-fluid-scheme])
    .bar[data-mode='standard'][data-phase='expanded'][data-enter='behind'] {
    transform: scale(1, 1);
  }
  :host([data-fluid-scheme])
    .bar[data-mode='standard'][data-phase='leaving']:not([data-exit='swipe']) {
    transform: scale(1.06, 0.5);
    animation: k3-snackbar-fluid-out ${DUR_SPATIAL_FAST} ${SPRING_SPATIAL_FAST} forwards;
    transition:
      translate 200ms ${EMPHASIZED_ACCELERATE},
      opacity 150ms linear 50ms;
  }
  /*
   * Expressive — fluid gooey (metaballs). The bar keeps its CSS width spring
   * but turns transparent: the .goo SVG layer (blur + alpha threshold, driven
   * by snackbar-goo.ts) draws the container — edge puddle, rising drop that
   * pinches off, bar body, swollen end bulbs. Slide / swipe exits and drag
   * keep their own recipes (no data-goo override there).
   */
  .bar[data-goo] {
    background: transparent;
    box-shadow: none;
    overflow: visible;
    isolation: isolate;
  }
  .bar[data-mode='expressive'][data-goo]:not([data-exit]):not([data-drag]) {
    opacity: 1;
    transform: none;
    translate: 0 0;
    transition:
      width ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT},
      translate ${DUR_SPATIAL_DEFAULT} ${SPRING_SPATIAL_DEFAULT};
  }
  /* Icon / brand wait for the drop to reach the circle */
  .bar[data-mode='expressive'][data-goo][data-phase='icon'] .leading,
  .bar[data-mode='expressive'][data-goo][data-phase='icon'] .brand {
    transition-delay: 380ms;
  }
  .goo {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    fill: var(--_container);
    filter: drop-shadow(0 1px 3px rgb(0 0 0 / 0.3)) drop-shadow(0 4px 8px rgb(0 0 0 / 0.15));
  }
  @keyframes k3-snackbar-fluid-in {
    0% {
      transform: scale(1.1, 0.5);
    }
    55% {
      transform: scale(0.94, 1.1);
    }
    100% {
      transform: scale(1, 1);
    }
  }
  @keyframes k3-snackbar-fluid-out {
    0% {
      transform: scale(1, 1);
    }
    40% {
      transform: scale(1.14, 0.68);
    }
    100% {
      transform: scale(1.04, 0.42);
    }
  }

  /* ── Reduced motion (OS or data-k3-reduce-motion) ──────── */
  :host([data-reduce]) .bar,
  :host([data-reduce]) .leading,
  :host([data-reduce]) .brand,
  :host([data-reduce]) .text,
  :host([data-reduce]) .trailing {
    transition: opacity 150ms linear !important;
    transform: none !important;
    translate: none !important;
    animation: none !important;
  }
  :host([data-reduce]) .leading[data-pop] {
    animation: none;
  }
  :host([data-reduce][data-depth]) {
    transition: none;
  }
  :host([data-reduce]) .bar[data-mode][data-phase='expanded'][data-drag='active'] {
    translate: var(--_drag-x, 0px) var(--_drag-y, 0px) !important;
  }
`;
