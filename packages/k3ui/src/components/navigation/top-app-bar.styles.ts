import { css, type CSSResultGroup } from 'lit';

/**
 * Top app bar styles — m3epg / Compose Material3 Expressive (COMPONENT_SPEC §11).
 * Scroll behaviors write `--k3-top-app-bar-offset` and two-rows title/color fractions.
 *
 * @see https://m3epg.kyralabs.dev/components/top-app-bar/
 */
export const topAppBarStyles: CSSResultGroup = [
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
      z-index: 10;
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
      min-block-size: var(--k3-top-app-bar-collapsed-height);
      margin: 0;
      padding: 0;
      padding-top: env(safe-area-inset-top, 0px);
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
     * Enter-always / exit-until-collapsed (Compose / m3epg) — single-row:
     * Host height shrinks with the offset (no blank gap). The .bar stays 64dp
     * with centered title/actions and translates up so rest state matches pinned
     * (flex-end previously parked the title too low).
     * Two-rows: expanded row → 0, leaving the 64dp small bar.
     */
    :host([data-scroll-behavior='enter-always']:not([data-two-rows])),
    :host([data-scroll-behavior='exit-until-collapsed']:not([data-two-rows])) {
      block-size: max(
        0px,
        calc(var(--k3-top-app-bar-collapsed-height) + var(--k3-top-app-bar-offset))
      );
      min-block-size: 0;
    }
    :host([data-scroll-behavior='enter-always']:not([data-two-rows])) .bar,
    :host([data-scroll-behavior='exit-until-collapsed']:not([data-two-rows])) .bar {
      min-block-size: var(--k3-top-app-bar-collapsed-height);
      block-size: var(--k3-top-app-bar-collapsed-height);
      max-block-size: var(--k3-top-app-bar-collapsed-height);
      align-items: center;
      translate: 0 var(--k3-top-app-bar-offset);
    }
    :host([data-two-rows]) {
      --k3-top-app-bar-expanded-row: calc(
        var(--k3-top-app-bar-expanded-height) - var(--k3-top-app-bar-collapsed-height)
      );
    }
    /* Two-rows: expanded row shrinks; 64dp small bar stays (Fixée / Non fixée). */
    :host([data-scroll-behavior='exit-until-collapsed'][data-two-rows]) .bar,
    :host([data-scroll-behavior='enter-always'][data-two-rows]) .bar {
      block-size: auto;
      min-block-size: var(--k3-top-app-bar-collapsed-height);
      max-block-size: var(--k3-top-app-bar-expanded-height);
      overflow: clip;
      grid-template-rows:
        var(--k3-top-app-bar-collapsed-height)
        max(0px, calc(var(--k3-top-app-bar-expanded-row) + var(--k3-top-app-bar-offset)));
    }
    /* Révélé: after expanded row is gone, hide the 64dp bar with content. */
    :host([data-scroll-behavior='enter-always'][data-two-rows]) {
      block-size: max(
        0px,
        calc(
          var(--k3-top-app-bar-collapsed-height) + var(--k3-top-app-bar-expanded-row) +
            var(--k3-top-app-bar-offset)
        )
      );
      min-block-size: 0;
    }
    :host([data-scroll-behavior='enter-always'][data-two-rows]) .bar {
      translate: 0
        min(
          0px,
          calc(var(--k3-top-app-bar-offset) + var(--k3-top-app-bar-expanded-row, 0px))
        );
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

    .headline {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: center;
      min-inline-size: 0;
      padding-inline: var(--k3-top-app-bar-pad-inline);
    }
    .headline:first-child {
      margin-inline-start: var(--k3-top-app-bar-title-inset);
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

    /* Two-rows (+ optional center single-row) use grid */
    :host([data-two-rows]) .bar,
    :host([data-title-align='center']:not([data-two-rows])) .bar {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      grid-template-rows: minmax(var(--k3-top-app-bar-collapsed-height), auto);
    }

    /*
     * Compose Medium/LargeFlexible: expandedHeight is fixed
     * (112/136 medium · 120/152 large) — with vs without subtitle.
     * Cap the bar; do not let auto grid rows keep the taller size
     * after the subtitle is removed.
     */
    :host([data-two-rows]) .bar {
      block-size: var(--k3-top-app-bar-expanded-height);
      min-block-size: var(--k3-top-app-bar-expanded-height);
      max-block-size: var(--k3-top-app-bar-expanded-height);
      grid-template-rows:
        var(--k3-top-app-bar-collapsed-height)
        minmax(
          0,
          calc(
            var(--k3-top-app-bar-expanded-height) - var(--k3-top-app-bar-collapsed-height)
          )
        );
      /* Oklab lerp like Compose Color.lerp + FastOutLinearIn */
      background-color: color-mix(
        in oklab,
        var(--k3-top-app-bar-bg),
        var(--k3-top-app-bar-bg-scrolled)
          calc(var(--k3-top-app-bar-color-fraction, 0) * 100%)
      );
      transition: none;
    }
    :host([data-two-rows]) .bar > * {
      translate: none;
    }

    .bar > .headline {
      grid-area: 1 / 2;
    }

    /*
     * Center-aligned (Compose CenterAlignedTopAppBar / M3E “centered” on small):
     * Title spans the full 64dp row and is optically centered; leading/trailing
     * overlay the sides (z-index). Flat container = surface (same as medium/large).
     */
    :host([data-title-align='center']:not([data-two-rows])) .bar {
      position: relative;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
    }
    :host([data-title-align='center']:not([data-two-rows])) .bar > .navigation {
      grid-column: 1;
      grid-row: 1;
      justify-self: start;
      z-index: 1;
      margin-inline-start: 0;
    }
    :host([data-title-align='center']:not([data-two-rows])) .bar > .actions {
      grid-column: 3;
      grid-row: 1;
      justify-self: end;
      z-index: 1;
      margin-inline-start: 0;
    }
    /* Span ALL columns — absolute in a single grid cell was only “centered” in col 2. */
    :host([data-title-align='center']:not([data-two-rows])) .bar > .headline {
      grid-column: 1 / -1;
      grid-row: 1;
      justify-self: stretch;
      align-self: stretch;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      margin: 0;
      padding-inline: var(--k3-top-app-bar-pad-inline);
      z-index: 0;
      pointer-events: none;
    }
    :host([data-title-align='center']:not([data-two-rows])) .bar > .headline .title,
    :host([data-title-align='center']:not([data-two-rows])) .bar > .headline .subtitle {
      max-inline-size: 100%;
      text-align: center;
    }
    :host([data-title-align='center']:not([data-two-rows])) .bar > .headline ::slotted(*) {
      text-align: center;
    }

    /* Two-rows expanded row */
    .expanded {
      display: none;
    }
    :host([data-two-rows]) .expanded {
      display: flex;
      grid-area: 2 / 1 / 3 / -1;
      flex-direction: column;
      align-self: stretch;
      justify-content: flex-end;
      min-inline-size: 0;
      padding-inline-end: var(--k3-top-app-bar-pad-inline);
      overflow: clip;
      contain: inline-size;
    }
    :host([data-two-rows]) .expanded::after {
      content: '';
      flex: 1 0 0;
      max-block-size: var(--k3-top-app-bar-title-bottom-padding);
    }
    :host([data-two-rows]) .expanded > .headline {
      flex: none;
      /* Empty nav slot → title starts at TopAppBarTitleInset */
      padding-inline-start: calc(
        var(--k3-top-app-bar-title-inset) + var(--k3-top-app-bar-pad-inline)
      );
      margin-block-end: calc(var(--k3-top-app-bar-title-bottom-padding) * -1);
      opacity: var(--k3-top-app-bar-expanded-title-opacity, 1);
      /*
       * Do NOT translate with --k3-top-app-bar-offset: the grid row already
       * shrinks (flex-end + overflow clip). A second translate clipped the
       * title top/bottom while Flexible Collapsed↔Expanded animated.
       */
      translate: none;
      color: var(--k3-top-app-bar-fg);
    }
    :host([data-two-rows]) .expanded .title,
    :host([data-two-rows]) .expanded .title-text {
      color: var(--k3-top-app-bar-fg);
    }
    :host([data-two-rows]) .expanded .subtitle,
    :host([data-two-rows]) .expanded .subtitle-text {
      color: var(--k3-top-app-bar-subtitle-fg);
    }
    :host([data-two-rows]) .expanded > .headline > :last-child::after {
      content: '';
      display: inline-block;
      vertical-align: calc(var(--k3-top-app-bar-title-bottom-padding) * -1);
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

    /* Centered titles — medium / large / two-rows (expanded + collapsed row) */
    :host([data-title-align='center'][data-two-rows]) .expanded {
      align-items: center;
      padding-inline: 0;
    }
    :host([data-title-align='center'][data-two-rows]) .expanded > .headline {
      align-items: center;
      justify-content: flex-end;
      text-align: center;
      margin-inline: 0;
      /* Beat start-aligned TopAppBarTitleInset padding */
      padding-inline: var(--k3-top-app-bar-pad-inline);
      padding-inline-start: var(--k3-top-app-bar-pad-inline);
      inline-size: 100%;
      box-sizing: border-box;
    }
    :host([data-title-align='center'][data-two-rows]) .expanded .title,
    :host([data-title-align='center'][data-two-rows]) .expanded .subtitle,
    :host([data-title-align='center'][data-two-rows]) .expanded .title-text,
    :host([data-title-align='center'][data-two-rows]) .expanded .subtitle-text {
      text-align: center;
      margin-inline: auto;
    }
    :host([data-title-align='center'][data-two-rows]) .bar > .headline {
      align-items: center;
      text-align: center;
      margin-inline: 0;
    }
    :host([data-title-align='center'][data-two-rows]) .bar > .headline ::slotted(*) {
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
      .bar {
        transition-duration: 0.01ms;
      }
    }
  `,
];
