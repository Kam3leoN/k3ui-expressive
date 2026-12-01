import { describe, expect, it } from 'vitest';
import { syncFrameLayoutTracks } from '../../playground/demo-enhance.js';

describe('syncFrameLayoutTracks', () => {
  it('adds k3-layout-grid + k3-demo-cols-N for equal case packs', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases">
        <div class="demo-case"></div>
        <div class="demo-case"></div>
        <div class="demo-case"></div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-layout-grid')).toBe(true);
    expect(frame.classList.contains('k3-demo-cols-3')).toBe(true);
  });

  it('marks stack cases as k3-col-full', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases demo-frame--stack">
        <div class="demo-case"></div>
        <div class="demo-case"></div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-layout-grid')).toBe(true);
    expect(frame.querySelectorAll('.demo-case.k3-col-full')).toHaveLength(2);
  });

  it('preserves authored k3-demo-cols-*', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases k3-layout-grid k3-demo-cols-2">
        <div class="demo-case"></div>
        <div class="demo-case"></div>
        <div class="demo-case"></div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-demo-cols-2')).toBe(true);
    expect(frame.classList.contains('k3-demo-cols-3')).toBe(false);
  });

  it('skips enhance=off frames', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases" data-demo-enhance="off">
        <div class="demo-case"></div>
        <div class="demo-case"></div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-layout-grid')).toBe(false);
  });

  it('adds k3-layout-grid for demo-case-row frames (rows span via CSS)', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases items-end">
        <div class="demo-case-row">
          <div class="demo-case"></div>
          <div class="demo-case"></div>
          <div class="demo-case"></div>
        </div>
        <div class="demo-case-row">
          <div class="demo-case"></div>
          <div class="demo-case"></div>
        </div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-layout-grid')).toBe(true);
  });

  it('does not add bare k3-layout-grid when n > 4 (keep flex wrap)', () => {
    document.body.innerHTML = `
      <div class="demo-frame demo-frame--cases">
        <div class="demo-case"></div>
        <div class="demo-case"></div>
        <div class="demo-case"></div>
        <div class="demo-case"></div>
        <div class="demo-case"></div>
      </div>`;
    const frame = document.querySelector('.demo-frame') as HTMLElement;
    syncFrameLayoutTracks(frame);
    expect(frame.classList.contains('k3-layout-grid')).toBe(false);
    expect([...frame.classList].some((c) => c.startsWith('k3-demo-cols-'))).toBe(false);
  });
});
