import { describe, expect, it } from 'vitest';
import {
  buildTabsPillKeyframes,
  cubicBezierProgress,
  sampleTabsPillGeometry,
  tabsPillEdgeRole,
} from '../../src/components/navigation/tabs-pill-motion.js';

describe('tabsPillEdgeRole', () => {
  it('anchors first to start and last to end', () => {
    expect(tabsPillEdgeRole(0, 3)).toBe('start');
    expect(tabsPillEdgeRole(2, 3)).toBe('end');
    expect(tabsPillEdgeRole(0, 1)).toBe('center');
  });

  it('treats every middle tab as center (incl. two centrals of four)', () => {
    expect(tabsPillEdgeRole(1, 3)).toBe('center');
    expect(tabsPillEdgeRole(1, 4)).toBe('center');
    expect(tabsPillEdgeRole(2, 4)).toBe('center');
    expect(tabsPillEdgeRole(0, 4)).toBe('start');
    expect(tabsPillEdgeRole(3, 4)).toBe('end');
  });
});

describe('sampleTabsPillGeometry', () => {
  const from = { left: 100, width: 120 };
  const to = { left: 80, width: 90 };

  it('start keeps the inline-start edge on the lerp path (free edge moves)', () => {
    const mid = sampleTabsPillGeometry(from, to, 'start', 0.5);
    expect(mid.left).toBeCloseTo(90);
    expect(mid.width).toBeCloseTo(105);
  });

  it('end keeps the inline-end edge on the lerp path', () => {
    const mid = sampleTabsPillGeometry(from, to, 'end', 0.5);
    const end0 = from.left + from.width;
    const end1 = to.left + to.width;
    const endMid = (end0 + end1) / 2;
    expect(mid.left + mid.width).toBeCloseTo(endMid);
    expect(mid.width).toBeCloseTo(105);
  });

  it('center moves both edges equally about the moving center', () => {
    const mid = sampleTabsPillGeometry(from, to, 'center', 0.5);
    const c0 = from.left + from.width / 2;
    const c1 = to.left + to.width / 2;
    expect(mid.left + mid.width / 2).toBeCloseTo((c0 + c1) / 2);
    expect(mid.width).toBeCloseTo(105);
  });

  it('overshoot past 1 retracts further toward the anchored side', () => {
    const shrink = { left: 0, width: 200 };
    const shrunk = { left: 0, width: 100 };
    const startOs = sampleTabsPillGeometry(shrink, shrunk, 'start', 1.2);
    expect(startOs.left).toBe(0);
    expect(startOs.width).toBeCloseTo(80); /* past target toward start */

    const endFrom = { left: 100, width: 100 };
    const endTo = { left: 150, width: 50 };
    const endOs = sampleTabsPillGeometry(endFrom, endTo, 'end', 1.2);
    const endTarget = endTo.left + endTo.width;
    expect(endOs.left + endOs.width).toBeCloseTo(
      endFrom.left + endFrom.width + (endTarget - endFrom.left - endFrom.width) * 1.2,
    );
    expect(endOs.width).toBeCloseTo(40);

    const cFrom = { left: 100, width: 100 };
    const cTo = { left: 110, width: 80 };
    const cOs = sampleTabsPillGeometry(cFrom, cTo, 'center', 1.2);
    const c =
      cFrom.left +
      cFrom.width / 2 +
      (cTo.left + cTo.width / 2 - cFrom.left - cFrom.width / 2) * 1.2;
    expect(cOs.left + cOs.width / 2).toBeCloseTo(c);
    expect(cOs.width).toBeCloseTo(76);
  });
});

describe('cubicBezierProgress + keyframes', () => {
  it('expressive spatial overshoots mid-curve then settles at 1', () => {
    const mid = cubicBezierProgress(0.5, 0.38, 1.21, 0.22, 1);
    expect(mid).toBeGreaterThan(1);
    expect(cubicBezierProgress(0, 0.38, 1.21, 0.22, 1)).toBe(0);
    expect(cubicBezierProgress(1, 0.38, 1.21, 0.22, 1)).toBe(1);
  });

  it('builds keyframes from start→end with overshoot baked in', () => {
    const frames = buildTabsPillKeyframes(
      { left: 0, width: 100 },
      { left: 100, width: 100 },
      'center',
      8,
    );
    expect(frames.length).toBe(9);
    expect(frames[0]?.offset).toBe(0);
    expect(frames.at(-1)?.offset).toBe(1);
    expect(frames.at(-1)?.width).toBe('100px');
  });
});
