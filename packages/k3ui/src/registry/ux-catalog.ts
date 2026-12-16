import type { ComponentDef } from './catalog.js';

/**
 * Former `@kam3leon/k3ux` tags. Kept out of the main catalog so `dist/k3ui.js`
 * (inlineDynamicImports) does not swallow Chart.js / firework audio.
 * Merged at runtime by `mergeUxCatalog()` from lazy + ux entries.
 */
export const uxCatalog: ComponentDef[] = [
  { tag: 'k3-confetti', load: () => import('../components/animation/confetti.js') },
  { tag: 'k3-snow', load: () => import('../components/animation/snow.js') },
  { tag: 'k3-firework', load: () => import('../components/animation/firework.js') },
  { tag: 'k3-sparkle-mouse', load: () => import('../components/animation/sparkle-mouse.js') },
  { tag: 'k3-orb-face', load: () => import('../components/animation/orb-face.js') },
  { tag: 'k3-text-bounce', load: () => import('../components/animation/text-bounce.js') },
  { tag: 'k3-text-scramble', load: () => import('../components/animation/text-scramble.js') },
  { tag: 'k3-icons-burst', load: () => import('../components/animation/icons-burst.js') },
  { tag: 'k3-halftone', load: () => import('../components/animation/halftone.js') },
  { tag: 'k3-parallax', load: () => import('../components/animation/parallax.js') },
  {
    tag: 'k3-parallax-slide',
    load: () => import('../components/animation/parallax/parallax-slide.js'),
  },
  { tag: 'k3-holo-card', load: () => import('../components/animation/cards/holo-card.js') },
  { tag: 'k3-scratch-card', load: () => import('../components/animation/cards/scratch-card.js') },
  {
    tag: 'k3-lenticular-card',
    load: () => import('../components/animation/cards/lenticular-card.js'),
  },
  { tag: 'k3-photo-stack', load: () => import('../components/animation/cards/photo-stack.js') },
  { tag: 'k3-swipe-deck', load: () => import('../components/animation/cards/swipe-deck.js') },
  { tag: 'k3-countdown', load: () => import('../components/feedback/countdown.js') },
  { tag: 'k3-marquee', load: () => import('../components/feedback/marquee.js') },
  { tag: 'k3-sound-fx', load: () => import('../components/feedback/sound-fx.js') },
  { tag: 'k3-qr-code', load: () => import('../components/media/qr-code.js') },
  { tag: 'k3-chart', load: () => import('../components/charts/chart.js') },
  { tag: 'k3-rating', load: () => import('../components/inputs/rating.js') },
  { tag: 'k3-thumbs', load: () => import('../components/inputs/thumbs.js') },
  { tag: 'k3-signature', load: () => import('../components/inputs/signature.js') },
  { tag: 'k3-scroll-picker', load: () => import('../components/pickers/scroll-picker.js') },
  { tag: 'k3-masonry', load: () => import('../components/containment/masonry.js') },
  { tag: 'k3-iso-filter', load: () => import('../components/containment/iso-filter.js') },
];
