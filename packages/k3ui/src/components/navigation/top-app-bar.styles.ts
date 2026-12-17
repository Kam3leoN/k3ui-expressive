import { css } from 'lit';

/**
 * Top app bar styles — m3epg / Compose Material3 Expressive (COMPONENT_SPEC §11).
 * Scroll behaviors write `--k3-top-app-bar-offset` and two-rows title/color fractions.
 * Two-rows bars also get `--k3-top-app-bar-expanded-row` / `--k3-top-app-bar-title-gap`
 * from the measured expanded headline (Compose TopAppBarLayout, Arrangement.Bottom).
 *
 * @see https://m3epg.kyralabs.dev/components/top-app-bar/
 */
export const topAppBarStyles = [
  css`
    :host {
      /* Specs (dp → rem @ 16) */
      --k3-top-app-bar-collapsed-height: 4rem; /* 64 */
      --k3-top-app-bar-expanded-height: 4rem;
      --k3-top-app-bar-title-bottom-padding: 0;
      --k3-top-app-bar-pad-inline: 0.25rem; /* 4 */
      --k3-top-app-bar-title-inset: 0.75rem; /* 12 */
      --k3-top-app-bar-bg: var(--k3-sys-color-surface);
      --k3-top-app-bar-bg-scrolled: var(--k3-sys-color-surface-container);
      --k3-top-app-bar-fg: var(--k3-sys-color-on-surface);
      --k3-top-app-bar-subtitle-fg: var(--k3-sys-color-on-surface-variant);
      --k3-top-app-bar-leading-fg: var(--k3-sys-color-on-surface);
      --k3-top-app-bar-trailing-fg: var(--k3-sys-color-on-surface-variant);
      --k3-top-app-bar-offset: 0px;
      --k3-top-app-bar-collapsed-title-opacity: 0;
      --k3-top-app-bar-expanded-title-opacity: 1;
      --k3-top-app-bar-color-fraction: 0;
      --k3-appbar-blur: 16px;
      --k3-appbar-blur-fill: 72%;
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      max-inline-size: 100%;
      z-index: var(--k3-z-appbar, 995);
      color: var(--k3-top-app-bar-fg);
    }

    /* —— Variants (heights) —— */
    :host([variant='small']),
    :host([variant='center-aligned']),
    :host([size='small']:not([variant])) {
      --k3-top-app-bar-expanded-height: 4rem;
    }
    :host([variant='medium-flexible']),
    :host([variant='two-rows']),
    :host([size='medium']:not([variant])) {
      --k3-top-app-bar-expanded-height: 7rem; /* 112 */
      --k3-top-app-bar-title-bottom-padding: 1.5rem; /* 24 */
    }
    :host([variant='medium-flexible'][data-subtitle]),
    :host([variant='two-rows'][data-subtitle]),
    :host([size='medium'][data-subtitle]:not([variant])) {
      --k3-top-app-bar-expanded-height: 8.5rem; /* 136 */
    }
    :host([variant='large-flexible']),
    :host([size='large']:not([variant])) {
      --k3-top-app-bar-expanded-height: 7.5rem; /* 120 */
      --k3-top-app-bar-title-bottom-padding: 1.75rem; /* 28 */
    }
    :host([variant='large-flexible'][data-subtitle]),
    :host([size='large'][data-subtitle]:not([variant])) {
      --k3-top-app-bar-expanded-height: 9.5rem; /* 152 */
    }
    :host([variant='two-rows']) {
      --k3-top-app-bar-title-bottom-padding: 0;
    }

    /*
     * Sticky under fixed k3-banner stack. Light DOM must NOT set top: 0 —
     * that covers the banner (use top: var(--k3-banner-offset, 0px) if overriding).
     */
    :host([sticky]) {
      position: sticky;
      top: var(--k3-banner-offset, 0px);
    }

    /* Scroll shrink — clip host so expanded titles never paint over content below. */
    :host([data-scroll-behavior='enter-always']),
    :host([data-scroll-behavior='exit-until-collapsed']) {
      overflow: clip;
    }

    .bar {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      inline-size: 100%;
      /* 64dp row below the top window inset (Compose pads insets outside the row). */
      min-block-size: calc(
        var(--k3-top-app-bar-collapsed-height) + env(safe-area-inset-top, 0px)
      );
      margin: 0;
      padding: 0;
      /* Compose TopAppBarDefaults.windowInsets: system bars, Horizontal + Top —
         a landscape notch / side navigation bar pads the row, the fill stays
         edge to edge (0 unless the page uses viewport-fit=cover).
         Shell chrome (rail / permanent drawer): start inset only on the row —
         pad-inline on .navigation / .actions stays separate (LLM scaffold). */
      padding-top: env(safe-area-inset-top, 0px);
      padding-inline-end: env(safe-area-inset-inline-end, env(safe-area-inset-right, 0px));
      padding-inline-start: calc(
        var(--k3-shell-chrome-inset-start, 0px) +
          var(--k3-shell-rail-inline-size, 0px) +
          env(safe-area-inset-inline-start, env(safe-area-inset-left, 0px))
      );
      border-radius: 0;
      background-color: var(--k3-top-app-bar-bg);
      color: var(--k3-top-app-bar-fg);
      transition: background-color
        var(--k3-sys-motion-spring-default-effects-duration, 200ms)
        var(
          --k3-sys-motion-spring-default-effects-easing,
          var(--k3-sys-motion-easing-effects-default, cubic-bezier(0.34, 0.8, 0.34, 1))
        );
    }

    /* Single-row scrolled / elevated / pinned data-scrolled */
    :host([scrolled]) .bar,
    :host([elevated]) .bar,
    :host([data-scrolled]:not([data-two-rows])) .bar {
      background-color: var(--k3-top-app-bar-bg-scrolled);
    }

    /*
     * Enter-always / exit-until-collapsed — single-row (Compose SingleRowTopAppBar):
     * the 64dp row height follows the offset and its content stays vertically
     * centred while it shrinks (clipped top and bottom), the window inset stays.
     */
    :host([data-scroll-behavior='enter-always']:not([data-two-rows])) .bar,
    :host([data-scroll-behavior='exit-until-collapsed']:not([data-two-rows])) .bar {
      min-block-size: 0;
      block-size: calc(
        env(safe-area-inset-top, 0px) +
          max(0px, calc(var(--k3-top-app-bar-collapsed-height) + var(--k3-top-app-bar-offset)))
      );
      overflow: clip;
      align-items: center;
    }
    :host([data-two-rows]) {
      /* Spec row; the component writes the measured row (hugs wrapped titles). */
      --k3-top-app-bar-expanded-row: calc(
        var(--k3-top-app-bar-expanded-height) - var(--k3-top-app-bar-collapsed-height)
      );
    }
    /*
     * Two-rows (Fixée preview / Non fixée / Révélé): only the expanded row
     * collapses — the 64dp small bar always stays (Compose TwoRowsTopAppBar).
     */
    :host([data-scroll-behavior='exit-until-collapsed'][data-two-rows]) .bar,
    :host([data-scroll-behavior='enter-always'][data-two-rows]) .bar {
      overflow: clip;
      grid-template-rows:
        var(--k3-top-app-bar-collapsed-height)
        max(0px, calc(var(--k3-top-app-bar-expanded-row) + var(--k3-top-app-bar-offset)));
    }

    .navigation,
    .actions {
      display: flex;
      flex: none;
      align-items: center;
      min-height: 3rem; /* 48 touch */
    }
    .navigation {
      grid-area: 1 / 1;
      /* Compose TopAppBarLayout: title starts at max(TopAppBarTitleInset, navigation). */
      min-inline-size: var(--k3-top-app-bar-title-inset);
      padding-inline-start: var(--k3-top-app-bar-pad-inline);
      color: var(--k3-top-app-bar-leading-fg);
    }
    .actions {
      grid-area: 1 / 3;
      gap: 0;
      justify-content: flex-end;
      margin-inline-start: auto;
      padding-inline-end: var(--k3-top-app-bar-pad-inline);
      color: var(--k3-top-app-bar-trailing-fg);
    }
    /* Icon colors follow the bar (Compose leading / trailing icon colors). */
    .navigation ::slotted(k3-icon-button) {
      color: var(--k3-top-app-bar-leading-fg);
    }
    .actions ::slotted(k3-icon-button) {
      color: var(--k3-top-app-bar-trailing-fg);
    }
    /* Standard icon buttons paint their own color: hand it over (wrappers too). */
    .navigation ::slotted(*) {
      --k3-icon-button-standard-color: var(--k3-top-app-bar-leading-fg);
    }
    .actions ::slotted(*) {
      --k3-icon-button-standard-color: var(--k3-top-app-bar-trailing-fg);
    }
    /*
     * Transparent option (Material 3 Expressive): the container stays clear on
     * scroll so the icon buttons float above the content — they take a
     * container fill (tonal by default) while content is under the bar.
     */
    :host([transparent]) {
      --k3-top-app-bar-bg: transparent;
      --k3-top-app-bar-bg-scrolled: transparent;
    }
    :host([transparent][scrolled]) .navigation ::slotted(*),
    :host([transparent][scrolled]) .actions ::slotted(*) {
      --k3-icon-button-standard-container: var(
        --k3-top-app-bar-floating-button-container,
        var(--k3-sys-color-secondary-container)
      );
      --k3-icon-button-standard-color: var(
        --k3-top-app-bar-floating-button-color,
        var(--k3-sys-color-on-secondary-container)
      );
    }

    .headline {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: center;
      min-inline-size: 0;
      padding-inline: var(--k3-top-app-bar-pad-inline);
    }

    .title,
    .subtitle {
      margin: 0;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .title {
      color: var(--k3-top-app-bar-fg);
      font-size: var(--k3-sys-typescale-title-large-size, 1.375rem);
      font-weight: var(--k3-sys-typescale-title-large-weight, 400);
      line-height: var(--k3-sys-typescale-title-large-line-height, 1.75rem);
      letter-spacing: var(--k3-sys-typescale-title-large-tracking, 0);
    }
    .subtitle {
      color: var(--k3-top-app-bar-subtitle-fg);
      font-size: var(--k3-sys-typescale-label-medium-size, 0.75rem);
      font-weight: var(--k3-sys-typescale-label-medium-weight, 500);
      line-height: var(--k3-sys-typescale-label-medium-line-height, 1rem);
    }
    .subtitle:not(.has) {
      display: none;
    }

    /* Two-rows and centered titles use grid */
    :host([data-two-rows]) .bar,
    :host([data-title-align='center']) .bar {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      grid-template-rows: minmax(var(--k3-top-app-bar-collapsed-height), auto);
    }

    /*
     * Centered (center-aligned / title-align="center", small and flexible rows):
     * Compose centres the title on the whole bar width, then shifts it so it never
     * overlaps the navigation (≥ TopAppBarTitleInset) or the actions, and it
     * truncates when it cannot fit. Equal flexible side tracks that never shrink
     * below their content give exactly that.
     */
    :host([data-title-align='center']) .bar {
      position: relative;
      align-items: center;
      grid-template-columns:
        minmax(max-content, 1fr)
        minmax(0, max-content)
        minmax(max-content, 1fr);
    }
    :host([data-title-align='center']) .bar > .navigation {
      grid-column: 1;
      grid-row: 1;
      justify-self: start;
      margin-inline-start: 0;
    }
    :host([data-title-align='center']) .bar > .actions {
      grid-column: 3;
      grid-row: 1;
      justify-self: end;
      margin-inline-start: 0;
    }
    :host([data-title-align='center']) .bar > .headline {
      grid-column: 2;
      grid-row: 1;
      align-items: center;
      text-align: center;
      margin: 0;
    }
    :host([data-title-align='center']) .bar > .headline .title,
    :host([data-title-align='center']) .bar > .headline .subtitle {
      max-inline-size: 100%;
      text-align: center;
    }
    :host([data-title-align='center']) .bar > .headline ::slotted(*) {
      text-align: center;
    }
    /* Shrinking centered single-row keeps its content centred (see SingleRowTopAppBar). */
    :host([data-scroll-behavior='enter-always'][data-title-align='center']:not([data-two-rows]))
      .bar,
    :host([data-scroll-behavior='exit-until-collapsed'][data-title-align='center']:not([data-two-rows]))
      .bar {
      grid-template-rows: minmax(0, 1fr);
    }

    /*
     * Compose Medium/LargeFlexible: 64dp collapsed row + expanded row. The
     * expanded row is the spec height (112/136 medium · 120/152 large minus 64)
     * or taller when the headline wraps — the bar hugs its text.
     */
    :host([data-two-rows]) .bar {
      position: relative;
      grid-template-rows:
        var(--k3-top-app-bar-collapsed-height)
        var(--k3-top-app-bar-expanded-row);
      /* Oklab lerp like Compose Color.lerp + FastOutLinearIn */
      background-color: color-mix(
        in oklab,
        var(--k3-top-app-bar-bg),
        var(--k3-top-app-bar-bg-scrolled)
          calc(var(--k3-top-app-bar-color-fraction, 0) * 100%)
      );
      transition: none;
    }
    /* Pinned flexible bars stay expanded and fill on scroll like single-row bars. */
    :host([data-two-rows][data-scroll-behavior='pinned']) .bar {
      transition: background-color
        var(--k3-sys-motion-spring-default-effects-duration, 200ms)
        var(
          --k3-sys-motion-spring-default-effects-easing,
          var(--k3-sys-motion-easing-effects-default, cubic-bezier(0.34, 0.8, 0.34, 1))
        );
    }
    :host([data-two-rows]) .bar > * {
      translate: none;
    }

    .bar > .headline {
      grid-area: 1 / 2;
    }

    /* Two-rows expanded row */
    .expanded {
      display: none;
    }
    :host([data-two-rows]) .expanded {
      display: flex;
      grid-area: 2 / 1 / 3 / -1;
      flex-direction: column;
      /* Bottom-anchored: the title rides the shrinking bottom edge, clipped at the top. */
      justify-content: flex-end;
      align-self: stretch;
      min-inline-size: 0;
      min-block-size: 0;
      /* Compose title bottom padding, measured from the last baseline (JS). */
      padding-block-end: var(--k3-top-app-bar-title-gap, 0.75rem);
      overflow: clip;
      contain: inline-size;
    }
    :host([data-two-rows]) .expanded > .headline {
      display: grid;
      flex: none;
      /* Empty navigation / actions: title box from TopAppBarTitleInset to the end padding. */
      grid-template-columns:
        var(--k3-top-app-bar-title-inset)
        minmax(0, 1fr)
        var(--k3-top-app-bar-pad-inline);
      margin: 0;
      padding-inline: 0;
      opacity: var(--k3-top-app-bar-expanded-title-opacity, 1);
      /*
       * Do NOT translate with --k3-top-app-bar-offset: the grid row already
       * shrinks (flex-end + overflow clip). A second translate clipped the
       * title top/bottom while Flexible Collapsed↔Expanded animated.
       */
      translate: none;
      color: var(--k3-top-app-bar-fg);
    }
    :host([data-two-rows]) .expanded .headline-box {
      display: flex;
      grid-column: 2;
      flex-direction: column;
      min-inline-size: 0;
      padding-inline: var(--k3-top-app-bar-pad-inline);
    }
    :host([data-two-rows]) .expanded .title,
    :host([data-two-rows]) .expanded .title-text {
      color: var(--k3-top-app-bar-fg);
    }
    /* Flexible headline wraps to two lines at most (Material 3), then truncates. */
    :host([data-two-rows]) .expanded .title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--k3-top-app-bar-headline-max-lines, 2);
      overflow: hidden;
    }
    :host([data-two-rows]) .expanded .subtitle,
    :host([data-two-rows]) .expanded .subtitle-text {
      color: var(--k3-top-app-bar-subtitle-fg);
    }
    /* Zero-size marker on the last baseline (measured, never painted). */
    .baseline-probe {
      display: inline-block;
      inline-size: 0;
      block-size: 0;
      vertical-align: baseline;
    }
    /* Resolves the spec row / title bottom padding tokens to px for the JS layout. */
    .metrics {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      inline-size: var(--k3-top-app-bar-title-bottom-padding);
      block-size: calc(
        var(--k3-top-app-bar-expanded-height) - var(--k3-top-app-bar-collapsed-height)
      );
      visibility: hidden;
      pointer-events: none;
    }
    :host([data-two-rows]) .bar > .headline {
      align-self: stretch;
      justify-content: center;
      max-block-size: var(--k3-top-app-bar-collapsed-height);
      overflow: clip;
      opacity: var(--k3-top-app-bar-collapsed-title-opacity, 0);
    }

    /* Medium / two-rows expanded type (AppBarMediumFlexibleTokens → headline-medium) */
    :host([variant='medium-flexible']) .expanded .title,
    :host([variant='two-rows']) .expanded .title,
    :host([size='medium']:not([variant])) .expanded .title {
      white-space: normal;
      font-size: var(--k3-sys-typescale-headline-medium-size, 1.75rem);
      font-weight: var(--k3-sys-typescale-headline-medium-weight, 400);
      line-height: var(--k3-sys-typescale-headline-medium-line-height, 2.25rem);
    }
    :host([variant='medium-flexible']) .expanded .subtitle,
    :host([variant='two-rows']) .expanded .subtitle,
    :host([size='medium']:not([variant])) .expanded .subtitle {
      font-size: var(--k3-sys-typescale-label-large-size, 0.875rem);
      font-weight: var(--k3-sys-typescale-label-large-weight, 500);
      line-height: var(--k3-sys-typescale-label-large-line-height, 1.25rem);
    }

    /* Large flexible → display-small */
    :host([variant='large-flexible']) .expanded .title,
    :host([size='large']:not([variant])) .expanded .title {
      white-space: normal;
      font-size: var(--k3-sys-typescale-display-small-size, 2.25rem);
      font-weight: var(--k3-sys-typescale-display-small-weight, 400);
      line-height: var(--k3-sys-typescale-display-small-line-height, 2.75rem);
    }
    :host([variant='large-flexible']) .expanded .subtitle,
    :host([size='large']:not([variant])) .expanded .subtitle {
      font-size: var(--k3-sys-typescale-title-medium-size, 1rem);
      font-weight: var(--k3-sys-typescale-title-medium-weight, 500);
      line-height: var(--k3-sys-typescale-title-medium-line-height, 1.5rem);
    }

    /* Centered titles — medium / large / two-rows expanded row */
    :host([data-title-align='center'][data-two-rows]) .expanded > .headline {
      /* Centred on the bar, kept between TopAppBarTitleInset and the end padding. */
      grid-template-columns:
        minmax(var(--k3-top-app-bar-title-inset), 1fr)
        minmax(0, max-content)
        minmax(var(--k3-top-app-bar-pad-inline), 1fr);
      text-align: center;
    }
    :host([data-title-align='center'][data-two-rows]) .expanded .headline-box {
      align-items: center;
    }
    :host([data-title-align='center'][data-two-rows]) .expanded .title,
    :host([data-title-align='center'][data-two-rows]) .expanded .subtitle,
    :host([data-title-align='center'][data-two-rows]) .expanded .title-text,
    :host([data-title-align='center'][data-two-rows]) .expanded .subtitle-text {
      text-align: center;
    }

    /* Optional glass (k3 extension — not in Compose / m3epg) */
    :host([blur]) {
      background: transparent;
    }
    :host([blur]) .bar {
      background: color-mix(
        in srgb,
        var(--k3-top-app-bar-bg) var(--k3-appbar-blur-fill, 72%),
        transparent
      );
      backdrop-filter: blur(var(--k3-appbar-blur, 16px));
      -webkit-backdrop-filter: blur(var(--k3-appbar-blur, 16px));
    }
    :host([blur][scrolled]) .bar,
    :host([blur][elevated]) .bar,
    :host([blur][data-scrolled]:not([data-two-rows])) .bar {
      background: color-mix(
        in srgb,
        var(--k3-top-app-bar-bg-scrolled) var(--k3-appbar-blur-fill, 72%),
        transparent
      );
    }
    @media (prefers-reduced-transparency: reduce) {
      :host([blur]) .bar {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        background: var(--k3-top-app-bar-bg);
      }
      :host([blur][scrolled]) .bar,
      :host([blur][elevated]) .bar,
      :host([blur][data-scrolled]:not([data-two-rows])) .bar {
        background: var(--k3-top-app-bar-bg-scrolled);
      }
    }

    .search {
      display: none;
      padding: 0 1rem 0.75rem;
      box-sizing: border-box;
      background: inherit;
    }
    .search.has {
      display: block;
    }
    :host([scrolled]) .search,
    :host([data-scrolled]) .search {
      background: var(--k3-top-app-bar-bg-scrolled);
    }

    @media (forced-colors: active) {
      .bar {
        border-block-end: 1px solid CanvasText;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .bar,
      :host([data-two-rows][data-scroll-behavior='pinned']) .bar {
        transition-duration: 0.01ms;
      }
    }
  `,
];
