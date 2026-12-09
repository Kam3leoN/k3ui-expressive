/**
 * Shell greeting — the chat's own `<k3-bubble>` (AI side) next to the orb.
 *
 *  1. First visit of the day (local date): "Bonjour, comment puis-je vous
 *     aider aujourd’hui ?" — once per calendar day, per browser.
 *  2. Later, after a stretch of inactivity: "Besoin d’aide ?" — at most once
 *     per tab session, never after the visitor opened or dismissed the assistant.
 *
 * Clicking the bubble opens the assistant; × or Escape dismisses it.
 * Same component and colors as the AI replies in the dialog, hosted in a
 * fixed top-layer box (Popover API when available) placed next to the orb;
 * the bubble tail points at the orb and flips sides in RTL / at the edge.
 */

import './greeting.css';

type TranslateFn = (key: string, fallback?: string) => string;
/** `listening` = attentive face without the orb's own cue bubble (ours is the speech). */
type Pose = 'idle' | 'listening';

export interface GreetingOptions {
  /** Element the bubble points at (the orb trigger). */
  anchor: () => HTMLElement | null;
  t: TranslateFn;
  /** Open the assistant dialog. */
  onOpen: () => void;
  /** Drive the orb face while the bubble "talks". */
  onPose?: (pose: Pose) => void;
  isDialogOpen: () => boolean;
  /** Delay before the daily greeting (ms). */
  greetDelay?: number;
  /** How long the greeting stays (ms). */
  greetDuration?: number;
  /** Inactivity before "Besoin d’aide ?" (ms). */
  nudgeAfter?: number;
  /** How long the nudge stays (ms). */
  nudgeDuration?: number;
  /** Greeting switches to "Bonsoir" from this hour (24 h). `null` = never. */
  eveningFrom?: number | null;
  now?: () => Date;
  local?: Storage;
  session?: Storage;
}

export interface GreetingController {
  greet(): boolean;
  nudge(): boolean;
  hide(): void;
  /** Visitor used the assistant: stop nudging for this session. */
  markEngaged(): void;
  dispose(): void;
  readonly visible: 'greet' | 'nudge' | null;
}

export const GREET_DAY_KEY = 'k3ui.doc.assistant.greet.day';
const NUDGE_DONE_KEY = 'k3ui.doc.assistant.nudge.done';
const ENGAGED_KEY = 'k3ui.doc.assistant.engaged';
const DISMISSED_KEY = 'k3ui.doc.assistant.greet.dismissed';

const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
const BUBBLE_TAG = 'k3-bubble';

type BubbleEl = HTMLElement & {
  placement?: 'start' | 'end';
  updateComplete?: Promise<unknown>;
};

/** Local calendar day, `YYYY-MM-DD`. */
export function todayKey(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function read(store: Storage | undefined, key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(store: Storage | undefined, key: string, value: string): void {
  try {
    store?.setItem(key, value);
  } catch {
    /* private mode */
  }
}

export function isFirstVisitToday(store: Storage | undefined, now: Date): boolean {
  return read(store, GREET_DAY_KEY) !== todayKey(now);
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function reducedMotion(): boolean {
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

type PopoverEl = HTMLElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
};

export function mountGreeting(opts: GreetingOptions): GreetingController {
  const {
    anchor,
    t,
    onOpen,
    onPose,
    isDialogOpen,
    greetDelay = 1800,
    greetDuration = 9000,
    nudgeAfter = 45000,
    nudgeDuration = 8000,
    eveningFrom = 18,
    now = () => new Date(),
  } = opts;
  const local = opts.local ?? safeStorage('localStorage');
  const session = opts.session ?? safeStorage('sessionStorage');

  const el = document.createElement('div') as PopoverEl;
  el.className = 'k3-greet';
  el.hidden = true;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `
    <${BUBBLE_TAG} class="k3-greet-bubble" placement="start">
      <button type="button" class="k3-greet-action">
        <span class="k3-greet-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="k3-greet-text"></span>
      </button>
    </${BUBBLE_TAG}>
    <k3-icon-button class="k3-greet-close" variant="tonal" size="xs">
      <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="close" aria-hidden="true"></span>
    </k3-icon-button>`;
  const bubble = el.querySelector(BUBBLE_TAG) as BubbleEl;
  const body = el.querySelector('.k3-greet-action') as HTMLButtonElement;
  const textEl = el.querySelector('.k3-greet-text') as HTMLElement;
  const closeBtn = el.querySelector('.k3-greet-close') as HTMLElement;
  closeBtn.setAttribute('label', t('playground.assistant.greetClose', 'Fermer'));
  const usePopover = typeof el.showPopover === 'function';
  if (usePopover) el.setAttribute('popover', 'manual');
  document.body.append(el);

  let visible: 'greet' | 'nudge' | null = null;
  const timers = new Set<number>();
  let nudgeTimer = 0;
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const anchorVisible = (): boolean => {
    const a = anchor();
    return !!a && a.isConnected && a.getClientRects().length > 0;
  };

  const place = () => {
    const a = anchor();
    if (!a || visible === null) return;
    const r = a.getBoundingClientRect();
    const rtl = getComputedStyle(a).direction === 'rtl';
    /* k3-bubble keeps a 0.75rem gutter for its tail: the box edge is the tail tip. */
    const gap = 4;
    const margin = 8;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = rtl ? r.left - gap - w : r.right + gap;
    if (!rtl && x + w > vw - margin) x = Math.max(margin, r.left - gap - w);
    if (rtl && x < margin) x = Math.min(vw - w - margin, r.right + gap);
    const right = x >= r.left;
    /* Tail sits at the bubble's inline-start edge for `start`, inline-end for `end`. */
    const placement = right !== rtl ? 'start' : 'end';
    if (bubble.placement !== placement) bubble.setAttribute('placement', placement);
    bubble.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    el.dataset.side = right ? 'right' : 'left';
    el.dataset.placement = placement;
    /* Bubble bottom (tail) level with the lower half of the orb. */
    const tailBottom = r.top + r.height * 0.72;
    const y = Math.min(Math.max(margin, tailBottom - h), Math.max(margin, vh - h - margin));
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
  };

  const disarmNudge = () => {
    if (nudgeTimer) window.clearTimeout(nudgeTimer);
    timers.delete(nudgeTimer);
    nudgeTimer = 0;
  };

  const nudgeAllowed = () =>
    !read(session, NUDGE_DONE_KEY) && !read(session, ENGAGED_KEY) && !read(session, DISMISSED_KEY);

  const armNudge = () => {
    disarmNudge();
    if (!nudgeAllowed()) return;
    nudgeTimer = later(() => {
      nudgeTimer = 0;
      if (!api.nudge()) armNudge();
    }, nudgeAfter);
  };

  const hide = () => {
    if (visible === null) return;
    visible = null;
    el.classList.remove('is-open', 'is-typing');
    onPose?.('idle');
    later(
      () => {
        if (visible !== null) return;
        if (usePopover) {
          try {
            el.hidePopover?.();
          } catch {
            /* already closed */
          }
        }
        el.hidden = true;
      },
      reducedMotion() ? 0 : 220,
    );
    armNudge();
  };

  const show = (
    kind: 'greet' | 'nudge',
    html: string,
    label: string,
    duration: number,
  ): boolean => {
    if (
      visible !== null ||
      isDialogOpen() ||
      document.hidden ||
      !anchorVisible() ||
      !customElements.get(BUBBLE_TAG)
    ) {
      return false;
    }
    visible = kind;
    disarmNudge();
    el.dataset.kind = kind;
    textEl.innerHTML = html;
    body.setAttribute(
      'aria-label',
      `${label} — ${t('playground.assistant.open', 'Ouvrir l’assistant')}`,
    );
    el.hidden = false;
    if (usePopover) {
      try {
        el.showPopover?.();
      } catch {
        /* not connected */
      }
    }
    const typing = !reducedMotion();
    el.classList.toggle('is-typing', typing);
    place();
    void bubble.updateComplete?.then(place);
    requestAnimationFrame(() => {
      if (visible === kind) el.classList.add('is-open');
    });
    later(
      () => {
        if (visible !== kind) return;
        el.classList.remove('is-typing');
        place();
        onPose?.('listening');
        later(() => visible === kind && onPose?.('idle'), 2400);
      },
      typing ? 700 : 0,
    );
    later(() => visible === kind && hide(), duration);
    return true;
  };

  const api: GreetingController = {
    get visible() {
      return visible;
    },
    greet() {
      const d = now();
      const evening = eveningFrom != null && d.getHours() >= eveningFrom;
      const hello = evening
        ? t('playground.assistant.greetEvening', 'Bonsoir,')
        : t('playground.assistant.greetHello', 'Bonjour,');
      const line = t('playground.assistant.greetBody', 'Comment puis-je vous aider aujourd’hui ?');
      const ok = show(
        'greet',
        `<strong>${esc(hello)}</strong><span>${esc(line)}</span>`,
        `${hello} ${line}`,
        greetDuration,
      );
      if (ok) write(local, GREET_DAY_KEY, todayKey(d));
      return ok;
    },
    nudge() {
      if (!nudgeAllowed()) return false;
      const line = t('playground.assistant.nudge', 'Besoin d’aide ?');
      const ok = show('nudge', `<strong>${esc(line)}</strong>`, line, nudgeDuration);
      if (ok) write(session, NUDGE_DONE_KEY, '1');
      return ok;
    },
    hide,
    markEngaged() {
      write(session, ENGAGED_KEY, '1');
      disarmNudge();
      hide();
    },
    dispose() {
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      for (const ev of ACTIVITY) window.removeEventListener(ev, onActivity, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('visibilitychange', onVisible);
      el.remove();
    },
  };

  const onActivity = () => {
    if (visible === null && nudgeTimer) armNudge();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && visible !== null) {
      write(session, DISMISSED_KEY, '1');
      hide();
    }
  };
  let pendingGreet = false;
  const tryGreet = () => {
    if (document.hidden) {
      pendingGreet = true;
      return;
    }
    pendingGreet = false;
    if (!customElements.get(BUBBLE_TAG)) {
      /* ui.ts registers k3-bubble at mount — greet as soon as it lands. */
      void customElements.whenDefined(BUBBLE_TAG).then(() => later(tryGreet, 300));
      return;
    }
    api.greet();
    armNudge();
  };
  const onVisible = () => {
    if (!document.hidden && pendingGreet) later(tryGreet, 600);
  };

  /* Whole bubble is the hit area; the inner <button> carries focus + label. */
  bubble.addEventListener('click', () => {
    api.markEngaged();
    onOpen();
  });
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    write(session, DISMISSED_KEY, '1');
    hide();
  });
  for (const ev of ACTIVITY) {
    window.addEventListener(ev, onActivity, { capture: true, passive: true });
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', place);
  document.addEventListener('visibilitychange', onVisible);

  if (isFirstVisitToday(local, now())) later(tryGreet, greetDelay);
  else armNudge();

  return api;
}

function safeStorage(kind: 'localStorage' | 'sessionStorage'): Storage | undefined {
  try {
    return window[kind];
  } catch {
    return undefined;
  }
}
