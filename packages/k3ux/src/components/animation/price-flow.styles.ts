import { css } from 'lit';

export const priceFlowStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    font-weight: var(--k3-sys-typescale-title-large-weight, 400);
    font-size: var(--k3-sys-typescale-title-large-size, 1.375rem);
    line-height: 1;
    color: var(--k3-sys-color-on-surface);
    --k3-price-flow-digit-width: 0.65em;
    --k3-price-flow-duration: 280ms;
  }

  .root {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  .digit {
    position: relative;
    display: inline-block;
    overflow: hidden;
    width: var(--k3-price-flow-digit-width);
    height: 1.15em;
    text-align: center;
  }

  .digit-prev,
  .digit-next {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .digit-prev {
    position: absolute;
    inset: 0;
    transform: translateY(-100%);
  }

  .digit-next {
    transform: translateY(0);
  }

  .slide-out-up {
    animation: k3-pf-out-up var(--k3-price-flow-duration) ease forwards;
  }
  .slide-in-up {
    animation: k3-pf-in-up var(--k3-price-flow-duration) ease forwards;
  }
  .slide-out-down {
    animation: k3-pf-out-down var(--k3-price-flow-duration) ease forwards;
  }
  .slide-in-down {
    animation: k3-pf-in-down var(--k3-price-flow-duration) ease forwards;
  }

  @keyframes k3-pf-out-up {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-100%);
    }
  }
  @keyframes k3-pf-in-up {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }
  @keyframes k3-pf-out-down {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(100%);
    }
  }
  @keyframes k3-pf-in-down {
    from {
      transform: translateY(-100%);
    }
    to {
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .slide-out-up,
    .slide-in-up,
    .slide-out-down,
    .slide-in-down {
      animation-duration: 1ms !important;
    }
  }
`;
