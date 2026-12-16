import { describe, expect, it, afterEach, vi } from 'vitest';
import { mountCreditsOrb } from '../../playground/credits-orb.js';

describe('credits orb', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('mounts the orb in the rail foot below settings and opens a credits dialog', () => {
    document.body.innerHTML = `
      <div id="nav-rail">
        <div class="rail-foot">
          <k3-icon-button id="btn-settings" class="rail-settings"></k3-icon-button>
        </div>
      </div>
    `;

    const dispose = mountCreditsOrb({
      t: (_k, fallback) => fallback ?? _k,
      ensureK3ux: async () => undefined,
      registerTags: async () => undefined,
    });

    const trigger = document.getElementById('shell-credits-trigger');
    const dialog = document.getElementById('shell-credits-dialog') as HTMLElement & {
      show?: () => Promise<boolean>;
    };
    const foot = document.querySelector('.rail-foot');
    expect(trigger).toBeTruthy();
    expect(dialog).toBeTruthy();
    expect(foot?.querySelector('#btn-settings')).toBeTruthy();
    expect(foot?.lastElementChild).toBe(trigger);
    expect(dialog!.querySelector('k3-list.shell-credits-list')).toBeTruthy();
    expect(dialog!.querySelectorAll('k3-list-item').length).toBe(4);
    expect(dialog!.textContent).toMatch(/Kam3leoN/);
    expect(dialog!.textContent).toMatch(/Cursor/);
    expect(dialog!.textContent).toMatch(/Claude/);
    expect(dialog!.textContent).toMatch(/Gemini/);
    expect(dialog!.textContent).toMatch(/\d+\.\d+\.\d+/);

    const show = vi.fn(async () => true);
    dialog!.show = show;
    trigger!.click();
    expect(show).toHaveBeenCalled();

    dispose();
    expect(document.getElementById('shell-credits-trigger')).toBeNull();
    expect(document.getElementById('shell-credits-dialog')).toBeNull();
  });
});
