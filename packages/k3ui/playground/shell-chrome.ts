/**
 * Persistent shell chrome: home hero word-cycle title + top/bottom app bar reveal.
 */
import { wireShellChromeReveal } from './shell-chrome-reveal.js';
import { WordCycle } from './word-cycle.js';

let cycle: WordCycle | undefined;

/** Mount once after shell DOM is ready. */
export function mountShellChrome(): void {
  const pill = document.querySelector<HTMLElement>(
    '#home-hero-title .word-cycle__pill, #home-hero-title .home-hero-wordmark__accent',
  );
  if (pill?.dataset.words && !cycle) {
    cycle = new WordCycle(pill);
    cycle.autoplay();
  }
  wireShellChromeReveal();
}
