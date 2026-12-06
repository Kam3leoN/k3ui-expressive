import { describe, it, expect } from 'vitest';
import { init } from '../../src/index.js';
import type { K3Tabs } from '../../src/components/navigation/tabs.js';

describe('k3-tabs', () => {
  it('supports primary (icons) and secondary variants', async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-tabs'], theme: { mode: 'light' } });

    const primary = document.createElement('k3-tabs') as K3Tabs;
    primary.variant = 'primary';
    primary.labels = 'Flights,Trips';
    primary.icons = 'flight,luggage';
    document.body.appendChild(primary);
    await primary.updateComplete;

    expect(primary.getAttribute('variant')).toBe('primary');
    expect(primary.shadowRoot!.querySelectorAll('.icon').length).toBe(2);
    expect(primary.shadowRoot!.querySelector('.icon')!.getAttribute('data-k3-icon')).toBe(
      'flight',
    );

    const secondary = document.createElement('k3-tabs') as K3Tabs;
    secondary.variant = 'secondary';
    secondary.labels = 'Overview,Specs';
    document.body.appendChild(secondary);
    await secondary.updateComplete;
    expect(secondary.shadowRoot!.querySelectorAll('.icon').length).toBe(0);

    const pill = document.createElement('k3-tabs') as K3Tabs;
    pill.variant = 'pill';
    pill.labels = 'Overview,Develop,Accessibility';
    pill.icons = 'explore,code,accessibility';
    document.body.appendChild(pill);
    await pill.updateComplete;
    expect(pill.getAttribute('variant')).toBe('pill');
    expect(pill.shadowRoot!.querySelectorAll('.icon').length).toBe(3);
    expect(pill.shadowRoot!.querySelector('.tabs')!.classList.contains('pill')).toBe(true);
    expect(pill.shadowRoot!.querySelector('.indicator')).toBeTruthy();

    primary.remove();
    secondary.remove();
    pill.remove();
  });

  it('pill indicator CSS disables left/width transitions (snap-follow + WAAPI)', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const src = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/navigation/tabs.ts'),
      'utf8',
    );
    expect(src).toMatch(
      /:host\(\[variant='pill'\]\) \.indicator[\s\S]*?transition:\s*none/,
    );
  });

  it('tab buttons use k3-focus-ring (pill → k3-focus-ring--inset for track clip)', async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-tabs'], theme: { mode: 'light' } });
    const pill = document.createElement('k3-tabs') as K3Tabs;
    pill.variant = 'pill';
    pill.labels = 'Overview,Specs';
    document.body.appendChild(pill);
    await pill.updateComplete;
    const pillTab = pill.shadowRoot!.querySelector('.tab')!;
    expect(pillTab.classList.contains('k3-focus-ring')).toBe(true);
    expect(pillTab.classList.contains('k3-focus-ring--inset')).toBe(true);

    const secondary = document.createElement('k3-tabs') as K3Tabs;
    secondary.variant = 'secondary';
    secondary.labels = 'A,B';
    document.body.appendChild(secondary);
    await secondary.updateComplete;
    const secTab = secondary.shadowRoot!.querySelector('.tab')!;
    expect(secTab.classList.contains('k3-focus-ring')).toBe(true);
    expect(secTab.classList.contains('k3-focus-ring--inset')).toBe(false);

    pill.remove();
    secondary.remove();
  });

  it('snaps pill indicator under standard motion (no selection morph)', async () => {
    window.K3UI_MANUAL = true;
    document.documentElement.setAttribute('data-k3-motion', 'standard');
    await init({
      components: ['k3-tabs'],
      theme: { mode: 'light', motion: 'standard' },
    });

    const pill = document.createElement('k3-tabs') as K3Tabs;
    pill.variant = 'pill';
    pill.labels = 'Overview,Develop,Accessibility';
    document.body.appendChild(pill);
    await pill.updateComplete;

    pill.index = 1;
    await pill.updateComplete;
    await Promise.resolve();
    /* jsdom: animate may be missing — ensure no throw and index applied */
    expect(pill.index).toBe(1);

    pill.remove();
    document.documentElement.removeAttribute('data-k3-motion');
  });
});
