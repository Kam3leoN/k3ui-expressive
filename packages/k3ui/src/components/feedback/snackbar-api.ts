/**
 * Imperative snackbar API without pulling queue helpers into callers that
 * only need types. Used by the lazy base; the queue module stays a static
 * dependency of 'init' until further split.
 */
export {
  showSnackbar,
  snackbarQueue,
  type ShowSnackbarOptions,
  type SnackbarQueueBehavior,
} from './snackbar-queue.js';
