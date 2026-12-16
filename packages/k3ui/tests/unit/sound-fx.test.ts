import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  getSoundFx,
  resetSoundFxForTests,
} from '../../src/core/sound-fx.js';
import '../../src/components/feedback/sound-fx.js';
import type { K3SoundFx } from '../../src/components/feedback/sound-fx.js';

describe('sound-fx', () => {
  beforeEach(() => {
    resetSoundFxForTests();
    document.body.innerHTML = '';
    localStorage.removeItem('k3-sfx-muted');
  });

  afterEach(() => {
    resetSoundFxForTests();
    document.body.innerHTML = '';
  });

  it('k3-sound-fx registers and toggles mute', async () => {
    const el = document.createElement('k3-sound-fx') as K3SoundFx;
    document.body.appendChild(el);
    await el.updateComplete;
    expect(customElements.get('k3-sound-fx')).toBeTruthy();
    el.setMuted(true);
    expect(el.muted).toBe(true);
    expect(getSoundFx().isMuted()).toBe(true);
    el.setMuted(false);
    expect(getSoundFx().isMuted()).toBe(false);
    el.remove();
  });

  it('wires data-k3-sound-click without throwing', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    fx.attach(document);
    const btn = document.createElement('button');
    btn.setAttribute('data-k3-sound-click', 'click');
    document.body.appendChild(btn);
    fx.scan(document);
    expect(() => {
      btn.click();
      fx.stopAll();
    }).not.toThrow();
  });

  it('muted SFX skips play', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    fx.setMuted(true);
    expect(fx.isMuted()).toBe(true);
    expect(() => fx.play('click', 'click')).not.toThrow();
  });

  it('plays sujay-style procedural click/enter/leave without files', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    expect(() => {
      fx.play('click', 'click');
      fx.play('enter', 'enter');
      fx.play('leave', 'leave');
      fx.play('navigate', 'click');
      fx.play('open', 'enter');
      fx.play('close', 'leave');
    }).not.toThrow();
  });

  it('bindUiComponents plays click on k3-button k3-click', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    fx.attach(document);
    const btn = document.createElement('k3-button');
    document.body.appendChild(btn);
    expect(() => {
      btn.dispatchEvent(
        new CustomEvent('k3-click', { bubbles: true, composed: true }),
      );
      fx.stopAll();
    }).not.toThrow();
  });

  it('bindUiComponents plays click on menu select but not submenu parents', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    const playCalls: string[] = [];
    const orig = fx.play.bind(fx);
    fx.play = (name, type) => {
      playCalls.push(`${name}:${String(type)}`);
      return orig(name, type);
    };
    fx.attach(document);
    const item = document.createElement('k3-menu-item');
    document.body.appendChild(item);
    item.dispatchEvent(
      new CustomEvent('k3-select', { bubbles: true, composed: true }),
    );
    item.dispatchEvent(
      new CustomEvent('k3-submenu', { bubbles: true, composed: true }),
    );
    expect(playCalls.filter((c) => c === 'click:click')).toHaveLength(1);
    fx.stopAll();
  });

  it('bindUiComponents plays enter/leave on overlay lifecycle', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    const playCalls: string[] = [];
    const orig = fx.play.bind(fx);
    fx.play = (name, type) => {
      playCalls.push(`${name}:${String(type)}`);
      return orig(name, type);
    };
    fx.attach(document);
    const dialog = document.createElement('k3-dialog');
    document.body.appendChild(dialog);
    dialog.dispatchEvent(
      new CustomEvent('k3-open-start', { bubbles: true, composed: true }),
    );
    dialog.dispatchEvent(
      new CustomEvent('k3-close-start', { bubbles: true, composed: true }),
    );
    const tip = document.createElement('k3-tooltip');
    document.body.appendChild(tip);
    tip.dispatchEvent(
      new CustomEvent('k3-open-start', { bubbles: true, composed: true }),
    );
    tip.dispatchEvent(
      new CustomEvent('k3-close-start', { bubbles: true, composed: true }),
    );
    expect(playCalls).toEqual(['enter:enter', 'leave:leave']);
    fx.stopAll();
  });

  it('nav-rail expand/collapse uses dialog enter/leave; dest change stays click', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    const playCalls: string[] = [];
    const orig = fx.play.bind(fx);
    fx.play = (name, type) => {
      playCalls.push(`${name}:${String(type)}`);
      return orig(name, type);
    };
    fx.attach(document);
    const rail = document.createElement('k3-nav-rail');
    document.body.appendChild(rail);
    rail.dispatchEvent(
      new CustomEvent('k3-change-start', {
        bubbles: true,
        composed: true,
        detail: { source: 'user', expanded: true },
      }),
    );
    rail.dispatchEvent(
      new CustomEvent('k3-change-start', {
        bubbles: true,
        composed: true,
        detail: { source: 'user', expanded: false },
      }),
    );
    rail.dispatchEvent(
      new CustomEvent('k3-change-start', {
        bubbles: true,
        composed: true,
        detail: { source: 'user' },
      }),
    );
    expect(playCalls).toEqual(['enter:enter', 'leave:leave', 'click:click']);
    fx.stopAll();
  });

  it('skips auto click when data-k3-sound-click is set', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    const playCalls: string[] = [];
    const orig = fx.play.bind(fx);
    fx.play = (name, type) => {
      playCalls.push(`${name}:${String(type)}`);
      return orig(name, type);
    };
    fx.attach(document);
    const btn = document.createElement('k3-button');
    btn.setAttribute('data-k3-sound-click', 'click');
    document.body.appendChild(btn);
    btn.dispatchEvent(
      new CustomEvent('k3-click', { bubbles: true, composed: true }),
    );
    expect(playCalls.filter((c) => c.startsWith('click:'))).toHaveLength(0);
    fx.stopAll();
  });

  it('skips auto tones when data-k3-sound="off"', () => {
    const fx = getSoundFx({ enabled: true, soundsPath: '/sounds/' });
    const playCalls: string[] = [];
    const orig = fx.play.bind(fx);
    fx.play = (name, type) => {
      playCalls.push(`${name}:${String(type)}`);
      return orig(name, type);
    };
    fx.attach(document);
    const btn = document.createElement('k3-icon-button');
    btn.setAttribute('data-k3-sound', 'off');
    document.body.appendChild(btn);
    btn.dispatchEvent(
      new CustomEvent('k3-click', { bubbles: true, composed: true }),
    );
    const tip = document.createElement('k3-tooltip');
    tip.setAttribute('data-k3-sound', 'off');
    document.body.appendChild(tip);
    tip.dispatchEvent(
      new CustomEvent('k3-open-start', { bubbles: true, composed: true }),
    );
    expect(playCalls).toHaveLength(0);
    fx.stopAll();
  });
});
