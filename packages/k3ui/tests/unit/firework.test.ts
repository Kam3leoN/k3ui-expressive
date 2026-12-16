import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import '../../src/components/animation/firework.js';
import type { K3Firework } from '../../src/components/animation/firework.js';
import { FireworkSpecs } from '../../src/components/animation/firework.js';
import { themeApi } from '../../src/theme/apply.js';

function stubCanvasContext(): void {
  const ctx = {
    canvas: document.createElement('canvas'),
    setTransform: vi.fn(),
    scale: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineWidth: 1,
    lineCap: 'round',
    shadowBlur: 0,
    shadowColor: '',
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
}

function stubReducedMotion(): void {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
    return {
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as MediaQueryList;
  });
}

async function flushFirework(el: K3Firework): Promise<void> {
  await el.updateComplete;
  await Promise.resolve();
  await Promise.resolve();
}

describe('k3-firework', () => {
  let el: K3Firework;

  beforeEach(async () => {
    stubCanvasContext();
    el = document.createElement('k3-firework') as K3Firework;
    el.disableForReducedMotion = false;
    el.autoStart = false;
    document.body.appendChild(el);
    await flushFirework(el);
  });

  afterEach(() => {
    el.reset();
    el.remove();
    document.querySelectorAll('.firework-root, .firework-sky').forEach((n) => n.remove());
    document.getElementById('k3-firework-styles')?.remove();
    document.documentElement.removeAttribute('data-k3-firework-sky');
    vi.restoreAllMocks();
  });

  it('registers with samples-default sound (exact v1 quality)', () => {
    expect(customElements.get('k3-firework')).toBeTruthy();
    expect(el.shell).toBe(FireworkSpecs.behaviors.shell);
    expect(el.quality).toBe(2);
    expect(el.size).toBe(3);
    expect(el.layer).toBe('front');
    expect(el.soundMode).toBe('samples');
    expect(FireworkSpecs.behaviors.soundMode).toBe('samples');
    expect(typeof el.launch).toBe('function');
    expect(typeof el.celebrate).toBe('function');
  });

  it('CE source graph does not statically embed base64 audio', () => {
    const ce = readFileSync(
      resolve(process.cwd(), 'src/components/animation/firework.ts'),
      'utf8',
    );
    const specs = readFileSync(
      resolve(process.cwd(), 'src/components/animation/firework/firework.specs.ts'),
      'utf8',
    );
    expect(ce).not.toMatch(/data:audio\/mpeg;base64/);
    expect(ce).toMatch(/import\('\.\/firework\/firework-audio\.js'\)/);
    expect(specs).not.toMatch(/firework-audio\.js/);
    expect(specs).toMatch(/firework-audio-meta\.js/);
  });

  it('start / pause toggles running state', async () => {
    const onStart = vi.fn();
    const onStop = vi.fn();
    el.addEventListener('k3-firework-start', onStart);
    el.addEventListener('k3-firework-stop', onStop);
    el.start();
    await vi.waitFor(() => expect(onStart).toHaveBeenCalled());
    expect(el.isRunning).toBe(true);
    el.pause();
    expect(onStop).toHaveBeenCalled();
    expect(el.isRunning).toBe(false);
  });

  it('launchBurst mounts a firework root', async () => {
    el.launchBurst(2);
    await vi.waitFor(() => expect(document.querySelector('.firework-root')).toBeTruthy());
  });

  it('celebrate starts the preset sequence', async () => {
    const onLaunch = vi.fn();
    el.addEventListener('k3-firework-launch', onLaunch);
    el.celebrate();
    await vi.waitFor(() => expect(onLaunch).toHaveBeenCalled());
    expect(el.getEngine().isPlayingSequence).toBe(true);
    el.pause();
  });

  it('darkMode uses classic dark + sky layer (not surface token hacks)', async () => {
    stubReducedMotion();
    themeApi.apply({ mode: 'light' });
    expect(el.darkMode).toBe(true);
    const onSky = vi.fn();
    el.addEventListener('k3-firework-sky', onSky);
    el.launchBurst(1);
    await vi.waitFor(() => expect(el.isSkyActive).toBe(true));
    await vi.waitFor(() =>
      expect(document.documentElement.dataset.k3ColorMode).toBe('dark'),
    );
    /* Sky = sibling under content — not inside the front particle root. */
    await vi.waitFor(() =>
      expect(document.querySelector('.firework-sky')).toBeTruthy(),
    );
    const sky = document.querySelector('.firework-sky') as HTMLElement;
    const root = document.querySelector('.firework-root') as HTMLElement;
    expect(root.contains(sky)).toBe(false);
    expect(Number(sky.style.zIndex)).toBeLessThan(Number(root.style.zIndex));
    expect(document.documentElement.hasAttribute('data-k3-firework-sky')).toBe(
      false,
    );
    expect(onSky).toHaveBeenCalled();
    const detail = (onSky.mock.calls[0][0] as CustomEvent).detail as {
      phase: string;
      theme: string;
    };
    expect(detail.phase).toBe('enter');
    expect(detail.theme).toBe('light');
    el.reset();
    await vi.waitFor(() => expect(el.isSkyActive).toBe(false));
    await vi.waitFor(() =>
      expect(document.documentElement.dataset.k3ColorMode).toBe('light'),
    );
  });

  it('darkMode=false skips theme switch and sky layer', async () => {
    el.darkMode = false;
    await el.updateComplete;
    el.launchBurst(1);
    await vi.waitFor(() => expect(document.querySelector('.firework-root')).toBeTruthy());
    expect(el.isSkyActive).toBe(false);
    expect(document.querySelector('.firework-sky[data-active]')).toBeNull();
  });

  it('darkMode forces scoped demo-frames to dark and restores them', async () => {
    stubReducedMotion();
    const frame = document.createElement('div');
    frame.className = 'demo-frame demo-frame--themed';
    frame.dataset.demoColorMode = 'light';
    document.body.appendChild(frame);

    el.launchBurst(1);
    await vi.waitFor(() => expect(el.isSkyActive).toBe(true));
    await vi.waitFor(() => expect(frame.dataset.demoColorMode).toBe('dark'));

    el.reset();
    await vi.waitFor(() => expect(el.isSkyActive).toBe(false));
    await vi.waitFor(() => expect(frame.dataset.demoColorMode).toBe('light'));
    frame.remove();
  });

  it('pause/stop restores initial theme (rebascule)', async () => {
    stubReducedMotion();
    themeApi.apply({ mode: 'light' });
    el.launchBurst(1);
    await vi.waitFor(() => expect(el.isSkyActive).toBe(true));
    await vi.waitFor(() =>
      expect(document.documentElement.dataset.k3ColorMode).toBe('dark'),
    );
    el.pause();
    await vi.waitFor(() => expect(el.isSkyActive).toBe(false));
    await vi.waitFor(() =>
      expect(document.documentElement.dataset.k3ColorMode).toBe('light'),
    );
  });
});
