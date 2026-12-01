/**
 * Ambient companion typings for playground `import … from 'k3ux'` during `tsc --noEmit`.
 * Vite resolves the real sibling package via alias.
 */
/**
 * Sibling sources (`@k3ux/…`) — typed loosely so `tsc` passes with or without
 * ../k3ux; Vite / Vitest resolve the real files (or empty modules) at build time.
 */
declare module '@k3ux/*';

declare module 'k3ux' {
  export type ChartData = any;
  export type ChartOptions = any;
  export function getSoundFx(): any;
  const api: any;
  export default api;
}
