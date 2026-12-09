import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  GREET_DAY_KEY,
  isFirstVisitToday,
  mountGreeting,
  todayKey,
  type GreetingController,
} from '../../playground/assistant/greeting.js';
import { planLocalTurn, runLocalTurn } from '../../playground/assistant/local.js';
import { richReply } from '../../playground/assistant/ui.js';
/* The greeting renders the chat's own <k3-bubble>. */
import '../../src/components/containment/bubble.js';

const t = (key: string, fallback?: string) =>
  (
    ({
      'playground.assistant.greetHello': 'Bonjour,',
      'playground.assistant.greetBody': 'Comment puis-je vous aider aujourd’hui ?',
      'playground.assistant.nudge': 'Besoin d’aide ?',
    }) as Record<string, string>
  )[key] ??
  fallback ??
  key;

function anchorEl(): HTMLElement {
  const a = document.createElement('button');
  document.body.append(a);
  /* jsdom has no layout: pretend the orb is on screen. */
  a.getClientRects = () => [{}] as unknown as DOMRectList;
  return a;
}

describe('greeting — day logic', () => {
  it('formats the local calendar day', () => {
    expect(todayKey(new Date(2026, 11, 8, 23, 59))).toBe('2026-12-08');
    expect(todayKey(new Date(2026, 0, 3, 0, 1))).toBe('2026-01-03');
  });

  it('is first visit until the day is stored', () => {
    localStorage.removeItem(GREET_DAY_KEY);
    const d = new Date(2026, 11, 8, 10);
    expect(isFirstVisitToday(localStorage, d)).toBe(true);
    localStorage.setItem(GREET_DAY_KEY, todayKey(d));
    expect(isFirstVisitToday(localStorage, d)).toBe(false);
    expect(isFirstVisitToday(localStorage, new Date(2026, 11, 9, 8))).toBe(true);
  });
});

describe('greeting — bubble', () => {
  let ctl: GreetingController | null = null;
  let anchor: HTMLElement;
  const onOpen = vi.fn();
  let dialogOpen = false;

  const mount = (now = new Date(2026, 11, 8, 10)) =>
    (ctl = mountGreeting({
      anchor: () => anchor,
      t,
      onOpen,
      isDialogOpen: () => dialogOpen,
      greetDelay: 1000,
      greetDuration: 5000,
      nudgeAfter: 30000,
      nudgeDuration: 4000,
      now: () => now,
    }));

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    sessionStorage.clear();
    anchor = anchorEl();
    onOpen.mockReset();
    dialogOpen = false;
  });

  afterEach(() => {
    ctl?.dispose();
    ctl = null;
    anchor.remove();
    vi.useRealTimers();
  });

  const bubble = () => document.querySelector('.k3-greet') as HTMLElement;

  it('greets once per day, then nudges after inactivity', () => {
    mount();
    expect(ctl!.visible).toBeNull();
    vi.advanceTimersByTime(1000);
    expect(ctl!.visible).toBe('greet');
    expect(bubble().textContent).toContain('Bonjour,');
    expect(bubble().textContent).toContain('Comment puis-je vous aider aujourd’hui ?');
    expect(localStorage.getItem(GREET_DAY_KEY)).toBe('2026-12-08');

    vi.advanceTimersByTime(5000);
    expect(ctl!.visible).toBeNull();

    vi.advanceTimersByTime(30000);
    expect(ctl!.visible).toBe('nudge');
    expect(bubble().textContent).toContain('Besoin d’aide ?');
  });

  it('skips the greeting on a second visit the same day', () => {
    localStorage.setItem(GREET_DAY_KEY, '2026-12-08');
    mount();
    vi.advanceTimersByTime(2000);
    expect(ctl!.visible).toBeNull();
    vi.advanceTimersByTime(30000);
    expect(ctl!.visible).toBe('nudge');
  });

  it('activity postpones the nudge', () => {
    localStorage.setItem(GREET_DAY_KEY, '2026-12-08');
    mount();
    vi.advanceTimersByTime(20000);
    window.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(20000);
    expect(ctl!.visible).toBeNull();
    vi.advanceTimersByTime(10000);
    expect(ctl!.visible).toBe('nudge');
  });

  it('nudges at most once per session', () => {
    localStorage.setItem(GREET_DAY_KEY, '2026-12-08');
    mount();
    vi.advanceTimersByTime(30000);
    expect(ctl!.visible).toBe('nudge');
    vi.advanceTimersByTime(4000 + 30000 * 3);
    expect(ctl!.visible).toBeNull();
  });

  it('clicking the bubble opens the assistant and stops nudges', () => {
    mount();
    vi.advanceTimersByTime(1000);
    (bubble().querySelector('.k3-greet-action') as HTMLElement).click();
    expect(onOpen).toHaveBeenCalledOnce();
    expect(ctl!.visible).toBeNull();
    vi.advanceTimersByTime(120000);
    expect(ctl!.visible).toBeNull();
  });

  it('× dismisses and suppresses the nudge for the session', () => {
    mount();
    vi.advanceTimersByTime(1000);
    (bubble().querySelector('.k3-greet-close') as HTMLElement).click();
    expect(onOpen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(120000);
    expect(ctl!.visible).toBeNull();
  });

  it('stays quiet while the dialog is open or the orb is hidden', () => {
    dialogOpen = true;
    mount();
    vi.advanceTimersByTime(1000);
    expect(ctl!.visible).toBeNull();
    /* Not shown → the day is not consumed. */
    expect(localStorage.getItem(GREET_DAY_KEY)).toBeNull();

    dialogOpen = false;
    anchor.getClientRects = () => [] as unknown as DOMRectList;
    expect(ctl!.greet()).toBe(false);
  });

  it('uses the chat k3-bubble (AI side), not a custom card', async () => {
    mount();
    vi.advanceTimersByTime(1000);
    const b = bubble().querySelector('k3-bubble') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    expect(b).toBeTruthy();
    expect(b.getAttribute('placement')).toBe('start');
    expect(b.hasAttribute('color')).toBe(false);
    await b.updateComplete;
    expect(b.shadowRoot?.querySelector('.bubble__body')).toBeTruthy();
    expect(b.textContent).toContain('Bonjour,');
  });

  it('waits for k3-bubble before greeting', () => {
    const get = vi.spyOn(customElements, 'get').mockReturnValue(undefined);
    mount();
    vi.advanceTimersByTime(1000);
    expect(ctl!.visible).toBeNull();
    expect(localStorage.getItem(GREET_DAY_KEY)).toBeNull();
    get.mockRestore();
  });

  it('says Bonsoir in the evening', () => {
    mount(new Date(2026, 11, 8, 19));
    vi.advanceTimersByTime(1000);
    expect(bubble().textContent).toContain('Bonsoir,');
  });
});

describe('assistant — questions get answers, not errors', () => {
  it('routes free-form questions to the knowledge base', () => {
    expect(planLocalTurn('Est-ce que K3ui est gratuit ?').replyKey).toBe('answer');
    expect(planLocalTurn('bonjour').replyKey).toBe('talk');
    /* Existing intents keep priority. */
    expect(planLocalTurn('Comment utiliser k3-button ?').replyKey).toBe('markup');
    expect(planLocalTurn('ouvre k3-card').replyKey).toBe('open');
  });

  it('answers from the FAQ', async () => {
    document.documentElement.lang = 'fr';
    const { reply } = await runLocalTurn([], 'Comment activer le mode sombre ?', t);
    expect(reply).toMatch(/mode: 'dark'/);
    expect(reply).toMatch(/#\/color-roles/);
  });

  it('turns an empty search into guidance instead of an error', async () => {
    document.documentElement.lang = 'fr';
    const { reply } = await runLocalTurn([], 'xyzzy plugh', t);
    expect(reply).toMatch(/pas encore la réponse/);
  });

  it('counts components from the live catalog', async () => {
    document.documentElement.lang = 'fr';
    const { ensureKnowledge } = await import('../../playground/assistant/knowledge-sources.js');
    const kb = await ensureKnowledge(t);
    expect(kb.answer('combien de composants ?', { lang: 'fr' })?.text).toMatch(
      /^La doc compte \d+ pages de composants/,
    );
  });

  it('small talk', async () => {
    document.documentElement.lang = 'fr';
    const { reply } = await runLocalTurn([], 'merci !', t);
    expect(reply).toMatch(/plaisir/);
  });

  it('richReply escapes HTML and links pages', () => {
    const html = richReply('Voir → #/dialog et `<k3-dialog>` <img src=x>');
    expect(html).toContain('<a href="#/dialog">#/dialog</a>');
    expect(html).toContain('<code>&#60;k3-dialog&#62;</code>');
    expect(html).not.toContain('<img');
  });
});
