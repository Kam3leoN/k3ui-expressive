import { css } from 'lit';

/** Host + surface styles for 'k3-button' (button and link modes). */
export const buttonStyles = css`
  :host {
    /* Small (default) — M3 Expressive */
    --k3-btn-height: 2.5rem; /* 40 */
    --k3-btn-pad-inline: 1rem; /* 16 */
    --k3-btn-pad-inline-start: var(--k3-btn-pad-inline);
    --k3-btn-pad-inline-end: var(--k3-btn-pad-inline);
    --k3-btn-gap: 0.5rem;
    --k3-btn-icon: 1.25rem; /* 20 */
    --k3-btn-outline-width: 0.0625rem; /* 1dp — XS / SM / MD */
    --k3-btn-hit: var(--k3-sys-touch-target, 3rem); /* ≥48dp */
    --k3-btn-font-size: var(--k3-sys-typescale-label-large-size);
    --k3-btn-font-weight: var(--k3-sys-typescale-label-large-weight);
    /* Pill = half height — interpolates cleanly with square/pressed */
    --k3-btn-radius-round: calc(var(--k3-btn-height) / 2);
    --k3-btn-radius-square: 0.75rem; /* 12 */
    --k3-btn-radius-pressed: 0.5rem; /* 8 — still rounded, never 0 */
    --k3-btn-radius: var(--k3-btn-radius-round);
    /* Alias for connected button-group outer corners */
    --k3-btn-corner: var(--k3-btn-radius);
    /*
     * Shape morph spec. Compose Button: DefaultEffects spring, chosen upstream
     * to prevent any bounce on press. Toggles / group selection (ToggleButton)
     * switch to FastSpatial below.
     */
    --k3-btn-shape-duration: var(--k3-sys-motion-spring-default-effects-duration, 200ms);
    --k3-btn-shape-easing: var(
      --k3-sys-motion-spring-default-effects-easing,
      cubic-bezier(0.34, 0.8, 0.34, 1)
    );
    position: relative;
    z-index: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    max-width: 100%;
    box-sizing: border-box;
    /* XS/SM paint under 48 — host hit area still meets M3 touch target */
    min-height: max(var(--k3-btn-height), var(--k3-btn-hit));
    min-width: max(var(--k3-btn-height), var(--k3-btn-hit));
    /* Label is light-DOM — must set on :host (not only shadow button) */
    user-select: none;
    -webkit-user-select: none;
    cursor: pointer;
  }
  /* Focus ring above neighbors (connected 2dp / standard XS–S gaps < ring) */
  :host(:focus-within) {
    z-index: 4;
  }
  /* Adaptive / full-width — surface fills host; content stays centered */
  :host([block]) {
    display: flex;
    width: 100%;
    max-width: 100%;
  }
  :host([block]) .container {
    width: 100%;
    max-width: none;
  }
  /* Group segment — host is the layout slot that press-morphs */
  :host([data-bg]) {
    min-width: 0;
    min-height: var(--k3-btn-height);
    overflow: visible;
  }
  :host([data-connected]) {
    display: flex;
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    min-height: var(--k3-btn-height);
  }
  :host([size='xs']) {
    --k3-btn-height: 2rem;
    --k3-btn-pad-inline: 0.75rem; /* 12 */
    --k3-btn-gap: 0.25rem;
    --k3-btn-icon: 1.25rem;
    --k3-btn-radius-square: 0.75rem;
    --k3-btn-radius-pressed: 0.5rem;
  }
  :host([size='md']) {
    --k3-btn-height: 3.5rem; /* 56 */
    --k3-btn-pad-inline: 1.5rem; /* 24 */
    --k3-btn-gap: 0.5rem;
    --k3-btn-icon: 1.5rem;
    --k3-btn-font-size: var(--k3-sys-typescale-title-medium-size);
    --k3-btn-font-weight: var(--k3-sys-typescale-title-medium-weight);
    --k3-btn-radius-square: 1rem; /* 16 */
    --k3-btn-radius-pressed: 0.75rem; /* 12 */
  }
  :host([size='lg']) {
    --k3-btn-height: 6rem; /* 96 */
    --k3-btn-pad-inline: 3rem; /* 48 */
    --k3-btn-gap: 0.75rem;
    --k3-btn-icon: 2rem;
    --k3-btn-outline-width: 0.125rem; /* 2dp */
    --k3-btn-font-size: var(--k3-sys-typescale-headline-small-size);
    --k3-btn-font-weight: var(--k3-sys-typescale-headline-medium-emphasized-weight);
    --k3-btn-radius-square: 1.75rem; /* 28 */
    --k3-btn-radius-pressed: 1rem; /* 16 */
  }
  :host([size='xl']) {
    --k3-btn-height: 8.5rem; /* 136 */
    --k3-btn-pad-inline: 4rem; /* 64 */
    --k3-btn-gap: 1rem;
    --k3-btn-icon: 2.5rem;
    --k3-btn-outline-width: 0.1875rem; /* 3dp */
    --k3-btn-font-size: var(--k3-sys-typescale-headline-large-size);
    --k3-btn-font-weight: var(--k3-sys-typescale-headline-medium-emphasized-weight);
    --k3-btn-radius-square: 1.75rem;
    --k3-btn-radius-pressed: 1rem;
  }

  /*
   * Optical padding with icon — Material Web / Compose ButtonWithIcon:
   * leading side tighter than label-only (16↔24 baseline; 12↔16 Expressive SM).
   * LG/XL token leading-space stays symmetric.
   */
  :host([data-has-icon][size='xs']) {
    --k3-btn-pad-inline-start: 0.5rem; /* 8 */
  }
  :host([data-has-icon]:not([size])),
  :host([data-has-icon][size='sm']) {
    --k3-btn-pad-inline-start: 0.75rem; /* 12 */
  }
  :host([data-has-icon][size='md']) {
    --k3-btn-pad-inline-start: 1rem; /* 16 */
  }
  :host([data-has-trailing][size='xs']) {
    --k3-btn-pad-inline-end: 0.5rem;
  }
  :host([data-has-trailing]:not([size])),
  :host([data-has-trailing][size='sm']) {
    --k3-btn-pad-inline-end: 0.75rem;
  }
  :host([data-has-trailing][size='md']) {
    --k3-btn-pad-inline-end: 1rem;
  }

  /* Resting shape from attribute */
  :host([shape='round']) {
    --k3-btn-radius: var(--k3-btn-radius-round);
  }
  :host([shape='square']) {
    --k3-btn-radius: var(--k3-btn-radius-square);
  }
  /*
   * Toggle select: round↔square (soft) — skip while pressed so press radius
   * wins (same specificity otherwise). Connected groups use seam vars.
   */
  :host([shape='round'][selected]:not([data-connected]):not([data-pressed])) {
    --k3-btn-radius: var(--k3-btn-radius-square);
  }
  :host([shape='square'][selected]:not([data-connected]):not([data-pressed])) {
    --k3-btn-radius: var(--k3-btn-radius-round);
  }
  /*
   * Press radius morph — size (H/W) never changes.
   * Solo + standard groups (M3: press changes width AND shape). Connected
   * keeps shared seam radii from the group host.
   */
  :host([data-pressed]:not([data-connected])) {
    --k3-btn-radius: var(--k3-btn-radius-pressed);
  }
  /* ToggleButton (solo toggle, selectable / connected groups) — FastSpatial */
  :host([toggle]),
  :host([data-group-select]),
  :host([data-connected]) {
    --k3-btn-shape-duration: var(--k3-sys-motion-spring-fast-spatial-duration, 350ms);
    --k3-btn-shape-easing: var(
      --k3-sys-motion-spring-fast-spatial-easing,
      var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9))
    );
  }

  :host([disabled]) {
    pointer-events: none;
    opacity: 0.38;
  }

  /* Focusable for tooltips explaining why — activation still blocked in JS */
  :host([disabled][disabled-interactive]) {
    pointer-events: auto;
  }

  /* Elevated: elevation 1 → 0 when disabled (M3 specs) */
  :host([disabled]) .elevated {
    box-shadow: none;
  }

  /* Busy — keep paint / focus; block press morph + wait cursor */
  :host([loading]),
  :host([progress]) {
    cursor: wait;
  }

  .container {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--k3-btn-gap);
    box-sizing: border-box;
    height: var(--k3-btn-height);
    min-height: var(--k3-btn-height);
    max-width: 100%;
    padding-inline-start: var(--k3-btn-pad-inline-start);
    padding-inline-end: var(--k3-btn-pad-inline-end);
    /* Reset native <button> / <a> chrome */
    margin: 0;
    border: none;
    appearance: none;
    -webkit-appearance: none;
    text-decoration: none;
    color: inherit;
    font: inherit;
    cursor: inherit;
    /* Per-corner overrides for connected button groups (logical) */
    border-start-start-radius: var(--k3-btn-rss, var(--k3-btn-radius));
    border-start-end-radius: var(--k3-btn-rse, var(--k3-btn-radius));
    border-end-end-radius: var(--k3-btn-ree, var(--k3-btn-radius));
    border-end-start-radius: var(--k3-btn-res, var(--k3-btn-radius));
    font-size: var(--k3-btn-font-size);
    font-weight: var(--k3-btn-font-weight);
    letter-spacing: 0.00625rem;
    line-height: 1;
    white-space: nowrap;
    /* Ripple clips itself — content never scales with shell morph */
    overflow: visible;
    user-select: none;
    -webkit-user-select: none;
    /* Shape morph — --k3-btn-shape-* (scheme-aware spring tokens) */
    transition:
      border-radius var(--k3-btn-shape-duration) var(--k3-btn-shape-easing),
      background-color var(--k3-sys-motion-duration-effects-default, 200ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
      box-shadow var(--k3-sys-motion-duration-effects-default, 200ms)
        var(--k3-sys-motion-easing-effects, cubic-bezier(0.2, 0, 0, 1)),
      gap var(--k3-sys-motion-duration-spatial-fast, 350ms)
        var(--k3-sys-motion-easing-spatial-fast, cubic-bezier(0.42, 1.67, 0.21, 0.9));
  }
  /*
   * Standard group press — shell tracks host width; label/icon keep
   * intrinsic size (overflow into the gap, never reflow / shrink).
   */
  :host([data-bg]:not([data-connected])) .container {
    width: 100%;
    max-width: none;
  }
  :host([data-bg]:not([data-connected])) .container > .icon,
  :host([data-bg]:not([data-connected])) .container > .label,
  :host([data-bg]:not([data-connected])) .container > .trailing {
    flex-shrink: 0;
  }
  /* Paint fills the flex segment (hover / selected stay in-bounds) */
  :host([data-connected]) .container {
    display: flex;
    width: 100%;
    flex: 1 1 auto;
  }
  .container > k3-ripple {
    z-index: 0;
  }
  .container > .icon,
  .container > .label,
  .container > .trailing {
    position: relative;
    z-index: 1;
  }

  /*
   * labels=selected — smooth icon↔label (grid 0fr/1fr, not max-width 0→100%).
   * Gap collapses with the label so the morph isn’t snappy.
   */
  :host([data-hide-label]) .container {
    gap: 0;
  }
  .label.has {
    display: grid;
    grid-template-columns: 1fr;
    opacity: 1;
    /* Collapse path needs min-width:0; visible labels must not shrink under glyphs */
    min-width: max-content;
    transition:
      grid-template-columns var(--k3-sys-motion-duration-spatial-fast)
        var(--k3-sys-motion-easing-spatial-fast, var(--k3-sys-motion-easing-spatial)),
      opacity var(--k3-sys-motion-duration-effects-fast)
        var(--k3-sys-motion-easing-effects-fast, var(--k3-sys-motion-easing-effects));
  }
  .label-clip {
    overflow: visible;
    min-width: max-content;
  }
  /* labels=selected morph — clip only while collapsing icon↔label */
  :host([data-hide-label]) .label.has {
    grid-template-columns: 0fr;
    opacity: 0;
    pointer-events: none;
    min-width: 0;
  }
  :host([data-hide-label]) .label-clip {
    overflow: hidden;
    min-width: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .label.has {
      transition-duration: 0.01ms;
    }
    :host([data-hide-label]) .container {
      transition-duration: 0.01ms;
    }
  }

  .filled {
    background: var(--k3-sys-color-primary);
    color: var(--k3-sys-color-on-primary);
  }
  .tonal {
    background: var(--k3-sys-color-secondary-container);
    color: var(--k3-sys-color-on-secondary-container);
  }
  /* Default outlined — on-surface-variant label (M3 color table) */
  .outlined {
    background: transparent;
    color: var(--k3-sys-color-on-surface-variant);
    box-shadow: inset 0 0 0 var(--k3-btn-outline-width)
      var(--k3-sys-color-outline-variant);
  }
  /* M3 elevated: surface-container-low + elevation level1 (1dp).
   * Parent should be surface (or patterned) — same fill as the button kills the lift.
   * Shadow values match --k3-sys-elevation-level1 (comma fallbacks break var()). */
  .elevated {
    background: var(--k3-sys-color-surface-container-low);
    color: var(--k3-sys-color-primary);
    box-shadow:
      0 1px 2px 0 rgb(0 0 0 / 0.3),
      0 1px 3px 1px rgb(0 0 0 / 0.15);
  }
  .text {
    background: transparent;
    color: var(--k3-sys-color-primary);
  }
  :host([variant='text']) {
    --k3-btn-pad-inline: 0.75rem;
  }

  /*
   * Standalone toggle — M3 Expressive color matrix
   * @see https://m3.material.io/components/buttons/specs (Toggle unselected / selected)
   * Text has no toggle tokens — keep primary. Groups use data-group-select below.
   */
  :host([toggle]:not([selected]):not([data-bg])) .filled {
    background: var(--k3-sys-color-surface-container);
    color: var(--k3-sys-color-on-surface-variant);
  }
  :host([toggle]:not([selected]):not([data-bg])) .tonal {
    background: var(--k3-sys-color-secondary-container);
    color: var(--k3-sys-color-on-secondary-container);
  }
  :host([toggle]:not([selected]):not([data-bg])) .elevated {
    background: var(--k3-sys-color-surface-container-low);
    color: var(--k3-sys-color-primary);
  }
  :host([toggle]:not([selected]):not([data-bg])) .outlined {
    background: transparent;
    color: var(--k3-sys-color-on-surface-variant);
    box-shadow: inset 0 0 0 var(--k3-btn-outline-width)
      var(--k3-sys-color-outline-variant);
  }

  /* Selected standalone (toggle or forced selected outside a select group) */
  :host([selected]:not([data-group-select])) .filled,
  :host([selected]:not([data-group-select])) .elevated {
    background: var(--k3-sys-color-primary);
    color: var(--k3-sys-color-on-primary);
    box-shadow: none;
  }
  :host([selected]:not([data-group-select])) .tonal {
    background: var(--k3-sys-color-secondary);
    color: var(--k3-sys-color-on-secondary);
    box-shadow: none;
  }
  :host([selected]:not([data-group-select])) .outlined {
    background: var(--k3-sys-color-inverse-surface);
    color: var(--k3-sys-color-inverse-on-surface);
    box-shadow: none;
  }

  /*
   * ToggleButtonDefaults — selectable groups only (data-group-select).
   * Unchecked filled/tonal → secondary-container · outlined → outline
   * Checked → primary / on-primary · selection="none" keeps variant paint
   * @see https://m3.material.io/components/button-groups/specs
   */
  :host([data-group-select][data-bg]:not([selected])) .filled,
  :host([data-group-select][data-bg]:not([selected])) .tonal {
    background: var(--k3-sys-color-secondary-container);
    color: var(--k3-sys-color-on-secondary-container);
    box-shadow: none;
  }
  :host([data-group-select][data-bg]:not([selected])) .outlined {
    background: transparent;
    color: var(--k3-sys-color-on-surface-variant);
    box-shadow: inset 0 0 0 var(--k3-btn-outline-width)
      var(--k3-sys-color-outline-variant);
  }
  :host([data-group-select][selected]) .filled,
  :host([data-group-select][selected]) .tonal,
  :host([data-group-select][selected]) .outlined,
  :host([data-group-select][selected]) .elevated,
  :host([data-connected][selected]) .container {
    background: var(--k3-sys-color-primary);
    color: var(--k3-sys-color-on-primary);
    box-shadow: none;
  }

  .label:not(.has) {
    display: none;
  }
  .label.has .label-clip {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
  }

  .icon,
  .trailing {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: var(--k3-btn-icon);
    height: var(--k3-btn-icon);
    overflow: hidden;
  }
  .icon:not(.has),
  .trailing:not(.has) {
    display: none;
  }

  /* Loading / progress — circular indicator replaces leading icon */
  .icon.loading > slot {
    display: none !important;
  }
  .icon.loading > .icon-progress,
  .icon.loading > k3-progress {
    display: block;
    width: var(--k3-btn-icon);
    height: var(--k3-btn-icon);
    color: inherit;
    /* Match button surface fg (on-primary / primary / …) */
    --k3-progress-active: currentColor;
    --k3-progress-track: color-mix(in srgb, currentColor 28%, transparent);
    --k3-progress-stop: currentColor;
  }

  /* Slotted icons (Material Symbols, svg, img…) */
  ::slotted([slot='icon']),
  ::slotted([slot='trailing-icon']) {
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    width: var(--k3-btn-icon);
    height: var(--k3-btn-icon);
    font-size: var(--k3-btn-icon);
    line-height: 1;
    font-family: 'Material Symbols Rounded', 'Material Symbols Outlined', sans-serif;
    font-weight: normal;
    font-style: normal;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    speak: never;
    font-variation-settings:
      'FILL' 0,
      'wght' 400,
      'GRAD' 0,
      'opsz' 24;
    -webkit-font-smoothing: antialiased;
  }
  :host([selected]) ::slotted([slot='icon']),
  :host([selected]) ::slotted([slot='trailing-icon']) {
    font-variation-settings:
      'FILL' 1,
      'wght' 400,
      'GRAD' 0,
      'opsz' 24;
  }
  ::slotted(svg[slot='icon']),
  ::slotted(svg[slot='trailing-icon']) {
    width: var(--k3-btn-icon);
    height: var(--k3-btn-icon);
    fill: currentColor;
  }
`;
