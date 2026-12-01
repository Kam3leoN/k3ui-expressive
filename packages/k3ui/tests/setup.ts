import { beforeAll } from 'vitest';

// Prevent auto-bootstrap during unit tests
(window as Window & { K3UI_MANUAL?: boolean }).K3UI_MANUAL = true;

beforeAll(async () => {
  // jsdom lacks matchMedia in some versions
  if (typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }),
    });
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    } as unknown as typeof ResizeObserver;
  }
  /*
   * Preload MCU so sync themeCssVars / themeApi.apply with custom seeds work in
   * unit tests (production lazy base still loads MCU only via prepare / apply).
   */
  const { themeApi } = await import('../src/theme/apply.js');
  await themeApi.prepare({ seed: '#000001', mode: 'light' });
});
