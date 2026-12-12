/**
 * Styles → Motion demos — spring chart (expressive / standard).
 */
import {
  springPhysics,
  type MotionSchemeName,
} from '../src/motion/springs.js';
import {
  springAt,
  springDuration,
  springToLinear,
  type Spring,
} from '../src/motion/spring.js';

const SPEEDS = ['fast', 'default', 'slow'] as const;
type Speed = (typeof SPEEDS)[number];
type Kind = 'spatial' | 'effects';

function currentScheme(): MotionSchemeName {
  const raw = document.documentElement.getAttribute('data-k3-motion');
  /* Legacy fluid → expressive */
  return raw === 'standard' ? 'standard' : 'expressive';
}

function reduced(): boolean {
  return (
    document.documentElement.hasAttribute('data-k3-reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Shared-time polyline like Expressive (viewBox -4 -16 328 152).
 * X = 0…320 over maxDuration; Y = 120 at 0 → 0 at 1 (overshoot &lt; 0).
 */
function springPolylinePoints(
  spring: Spring,
  maxDurationMs: number,
  samples = 80,
): string {
  const maxSec = Math.max(maxDurationMs, 1) / 1000;
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * maxSec;
    const y = springAt(spring, t);
    const x = (i / samples) * 320;
    const svgY = 120 * (1 - y);
    pts.push(`${x.toFixed(2)},${svgY.toFixed(2)}`);
  }
  return pts.join(' ');
}

/* ── Springs chart ─────────────────────────────────────────── */

interface ChartLine {
  kind: Kind;
  speed: Speed;
  path: SVGPolylineElement;
  ms: HTMLElement;
  bead: HTMLElement;
  spring: Spring;
  durationMs: number;
  easing: string;
}

let chartWired = false;
let chartLines: ChartLine[] = [];
let beadEpoch = 0;

function syncSpringChart(): void {
  const root = document.getElementById('motion-springs-chart');
  if (!root) return;
  const scheme = currentScheme();
  const physics = springPhysics[scheme];
  const schemeLabel = root.querySelector<HTMLElement>('[data-motion-scheme-label]');
  if (schemeLabel) {
    schemeLabel.dataset.scheme = scheme;
    schemeLabel.textContent = scheme;
  }

  chartLines = [];
  for (const kind of ['spatial', 'effects'] as const) {
    const kindSprings = SPEEDS.map((speed) => {
      const spring = physics[kind][speed];
      return { speed, spring, durationMs: springDuration(spring) };
    });
    const maxDurationMs = Math.max(...kindSprings.map((s) => s.durationMs));
    for (const { speed, spring, durationMs } of kindSprings) {
      const path = root.querySelector<SVGPolylineElement>(
        `[data-spring-path="${kind}-${speed}"]`,
      );
      const ms = root.querySelector<HTMLElement>(`[data-spring-ms="${kind}-${speed}"]`);
      const bead = root.querySelector<HTMLElement>(`[data-spring-bead="${kind}-${speed}"]`);
      if (!path || !ms || !bead) continue;
      path.setAttribute('points', springPolylinePoints(spring, maxDurationMs));
      ms.textContent = `${durationMs}ms`;
      chartLines.push({
        kind,
        speed,
        path,
        ms,
        bead,
        spring,
        durationMs,
        easing: springToLinear(spring),
      });
    }
  }
  replaySpringChart();
}

/** Restart legend-track beads with CSS spring duration + linear() easing (Expressive). */
function replaySpringChart(): void {
  beadEpoch += 1;
  const epoch = beadEpoch;
  for (const line of chartLines) {
    const el = line.bead;
    el.style.animation = 'none';
    el.style.left = '';
    // Force reflow so the next animation restarts cleanly.
    void el.offsetWidth;
    if (reduced()) {
      el.style.left = 'calc(100% - 1.75rem)';
      continue;
    }
    el.style.animation = '';
    el.style.setProperty('--k3-spring-demo-duration', `${line.durationMs}ms`);
    el.style.setProperty('--k3-spring-demo-easing', line.easing);
    el.style.animation =
      `k3-spring-demo var(--k3-spring-demo-duration) var(--k3-spring-demo-easing) forwards`;
    // Guard against stale restarts overlapping.
    el.dataset.epoch = String(epoch);
  }
}

function wireSpringChart(): void {
  if (chartWired) return;
  const root = document.getElementById('motion-springs-chart');
  if (!root) return;
  chartWired = true;
  root.querySelector('[data-motion-replay]')?.addEventListener('click', () => {
    replaySpringChart();
  });
  syncSpringChart();
}

export function wireMotionDemos(): void {
  wireSpringChart();
  document.addEventListener('k3-theme-change', () => {
    syncSpringChart();
  });
  window
    .matchMedia('(prefers-reduced-motion: reduce)')
    .addEventListener('change', () => {
      syncSpringChart();
    });
}

export function refreshMotionSpringChart(): void {
  syncSpringChart();
}
