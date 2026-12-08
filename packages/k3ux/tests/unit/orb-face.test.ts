import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../src/components/animation/orb-face.js';
import type { K3OrbFace } from '../../src/components/animation/orb-face.js';
import {
  ORB_FACE_POSES,
  OrbFaceSpecs,
  createOrbFaceTurn,
} from '../../src/components/animation/orb-face.js';
import {
  ORB_FACE_FLAT_LINE,
  speechTrace,
  syntheticSpeech,
} from '../../src/components/animation/orb-face/orb-face.speech.js';

describe('k3-orb-face', () => {
  let el: K3OrbFace;

  beforeEach(async () => {
    el = document.createElement('k3-orb-face') as K3OrbFace;
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    el.stopTurn();
    el.remove();
  });

  it('registers with default idle pose and size', async () => {
    expect(customElements.get('k3-orb-face')).toBeTruthy();
    expect(el.pose).toBe(OrbFaceSpecs.pose);
    expect(el.size).toBe(OrbFaceSpecs.size);
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses a flat Cookie9Sided body without sheen layers', async () => {
    const root = el.shadowRoot;
    const clip = root?.querySelector('#k3-orb-face-cookie path');
    expect(clip).toBeTruthy();
    expect(clip?.getAttribute('d') ?? '').toContain('M0.5');
    expect(root?.querySelector('.sheen')).toBeNull();
    expect(root?.querySelector('.layer')).toBeNull();
    expect(root?.querySelector('.eyes')).toBeTruthy();
  });

  it('reflects pose and emits k3-orb-face-pose', async () => {
    const onPose = vi.fn();
    el.addEventListener('k3-orb-face-pose', onPose);
    el.pose = 'listening';
    await el.updateComplete;
    expect(el.getAttribute('pose')).toBe('listening');
    expect(onPose).toHaveBeenCalled();
    const detail = (onPose.mock.calls[0]![0] as CustomEvent).detail;
    expect(detail.pose).toBe('listening');
  });

  it('renders done arcs and status cue icons', async () => {
    el.pose = 'done';
    await el.updateComplete;
    const path = el.shadowRoot?.querySelector('.eyes path');
    expect(path).toBeTruthy();
    const cue = el.shadowRoot?.querySelector('.cue [data-k3-icon="check"]');
    expect(cue).toBeTruthy();
  });

  it('shows speech waveform cue while speaking', async () => {
    el.pose = 'speaking';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('.cue-wave')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('.wave-path')).toBeTruthy();
  });

  it('clamps size into specs range', async () => {
    el.size = 12;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-orb-face-size')).toBe(
      `${OrbFaceSpecs.minSize}px`,
    );
    el.size = 40;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-orb-face-size')).toBe('40px');
    el.size = 999;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-orb-face-size')).toBe(
      `${OrbFaceSpecs.maxSize}px`,
    );
  });

  it('playTurn cycles poses then returns to idle', async () => {
    vi.useFakeTimers();
    const poses: string[] = [];
    el.addEventListener('k3-orb-face-pose', ((e: CustomEvent) => {
      poses.push(e.detail.pose);
    }) as EventListener);
    el.playTurn('done');
    await vi.runAllTimersAsync();
    await el.updateComplete;
    expect(poses).toContain('listening');
    expect(poses).toContain('thinking');
    expect(poses).toContain('speaking');
    expect(poses).toContain('done');
    expect(el.pose).toBe('idle');
    vi.useRealTimers();
  });
});

describe('orb-face speech helpers', () => {
  it('syntheticSpeech fills the buffer and speechTrace returns a path', () => {
    const samples = new Float32Array(512);
    // Mid-syllable (~0.05s) keeps the envelope above the flat-line peak gate.
    syntheticSpeech(samples, 0.05);
    expect(samples.some((v) => v !== 0)).toBe(true);
    const path = speechTrace(samples);
    expect(path.startsWith('M')).toBe(true);
    expect(path.length).toBeGreaterThan(ORB_FACE_FLAT_LINE.length);
  });

  it('exports the full pose list', () => {
    expect(ORB_FACE_POSES).toHaveLength(8);
    expect(ORB_FACE_POSES).toContain('blocked');
  });
});

describe('createOrbFaceTurn', () => {
  it('stop clears pending timers', () => {
    vi.useFakeTimers();
    const seen: Array<string | null> = [];
    const turn = createOrbFaceTurn((p) => seen.push(p));
    turn.play('review');
    turn.stop();
    vi.runAllTimers();
    expect(seen.at(-1)).toBeNull();
    expect(turn.playing).toBe(false);
    vi.useRealTimers();
  });
});
