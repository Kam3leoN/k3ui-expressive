import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/bootstrap/init.js';
import type { K3Timetable } from '../../src/components/containment/timetable.js';
import { hourMarks, resolveTimeRange } from '../../src/components/containment/timetable.state.js';

describe('k3-timetable', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({
      components: ['k3-timetable'],
      theme: { mode: 'light' },
      locale: 'en-US',
    });
  });

  afterEach(() => host.remove());

  function mount(attrs: string): Promise<K3Timetable> {
    host.innerHTML = `<k3-timetable ${attrs}></k3-timetable>`;
    const el = host.querySelector('k3-timetable') as K3Timetable;
    return el.updateComplete.then(() => el);
  }

  it('renders day headers and expands the rail to 2:00 pm', async () => {
    const events = JSON.stringify([
      {
        title: 'Fitness',
        day: 'sunday',
        start: '11:00 am',
        end: '2:00 pm',
        category: 'fitness',
      },
      {
        title: 'Pilates',
        day: 'monday',
        start: '1:00 pm',
        end: '2:00 pm',
        category: 'pilates',
      },
    ]);
    const el = await mount(
      `days="sunday,monday" start-hour="5" end-hour="13" time-format="12" filter="none" events='${events}'`,
    );
    const labels = [...el.shadowRoot!.querySelectorAll('.time-label')].map((n) =>
      n.textContent?.trim(),
    );
    /* One label per hour row (centered in cell) — last row starts at 1:00 pm. */
    expect(labels[0]?.toLowerCase()).toMatch(/5:00/);
    expect(labels[labels.length - 1]?.toLowerCase()).toMatch(/1:00/);

    const dayHeads = [...el.shadowRoot!.querySelectorAll('.day-head')].map((n) =>
      n.textContent?.trim().toLowerCase(),
    );
    expect(dayHeads).toEqual(['sunday', 'monday']);

    const blocks = el.shadowRoot!.querySelectorAll('.event');
    expect(blocks.length).toBe(2);

    const range = resolveTimeRange(el.resolvedEvents, el.resolvedDays, 5, 13, null);
    expect(hourMarks(range, 1).at(-1)).toBe(14 * 60);
  });

  it('draws hour separators across the time rail', async () => {
    const { timetableStyles } = await import(
      '../../src/components/containment/timetable.styles.js'
    );
    const cssText = String(timetableStyles);
    expect(cssText).toMatch(
      /\.time-rail \{[\s\S]*?repeating-linear-gradient\([\s\S]*?--k3-timetable-row-h/,
    );
  });

  it('centers hour labels mid-row and honors day-count 5 vs 7', async () => {
    const events = JSON.stringify([
      { title: 'Yoga', day: 'monday', start: '5:00', end: '6:00', category: 'yoga' },
      { title: 'Fitness', day: 'monday', start: '6:00', end: '7:00', category: 'fitness' },
    ]);
    const five = await mount(
      `day-count="5" week-start="monday" start-hour="5" end-hour="7" time-format="24" filter="none" events='${events}'`,
    );
    expect(five.resolvedDays).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ]);
    const fiveHeads = [...five.shadowRoot!.querySelectorAll('.day-head')];
    expect(fiveHeads).toHaveLength(5);
    const fiveLabels = [...five.shadowRoot!.querySelectorAll('.time-label')] as HTMLElement[];
    expect(fiveLabels.map((n) => n.textContent?.trim())).toEqual(['05:00', '06:00']);
    for (const lab of fiveLabels) {
      expect(lab.style.top).toMatch(/%$/);
      const top = Number.parseFloat(lab.style.top);
      expect(top).toBeGreaterThan(0);
      expect(top).toBeLessThan(100);
    }

    host.innerHTML = '';
    const seven = await mount(
      `day-count="7" week-start="sunday" start-hour="5" end-hour="7" time-format="24" filter="none" events='${events}'`,
    );
    expect(seven.resolvedDays[0]).toBe('sunday');
    expect(seven.resolvedDays).toHaveLength(7);
    expect(seven.resolvedDays.at(-1)).toBe('saturday');
    expect(seven.shadowRoot!.querySelectorAll('.day-head')).toHaveLength(7);
  });

  it('emits k3-filter-change when a category tab is pressed', async () => {
    const categories = JSON.stringify([
      { id: 'yoga', label: 'Yoga', color: '#c8e6c9' },
    ]);
    const events = JSON.stringify([
      {
        title: 'Yoga',
        day: 'monday',
        start: '5:00 am',
        end: '7:00 am',
        category: 'yoga',
      },
    ]);
    const el = await mount(
      `days="monday" filter="tabs" categories='${categories}' events='${events}'`,
    );
    const detail = await new Promise<string>((resolve) => {
      el.addEventListener(
        'k3-filter-change',
        (e) => resolve((e as CustomEvent<{ value: string }>).detail.value),
        { once: true },
      );
      const btn = [...el.shadowRoot!.querySelectorAll('.filter-btn')].find((b) =>
        b.textContent?.toLowerCase().includes('yoga'),
      ) as HTMLButtonElement;
      btn.click();
    });
    expect(detail).toBe('yoga');
    expect(el.filterValue).toBe('yoga');
  });

  it('honors custom days, week-start and 24h format', async () => {
    const events = JSON.stringify([
      {
        title: 'Late',
        day: 'friday',
        start: '18:00',
        end: '20:00',
      },
    ]);
    const el = await mount(
      `days="friday,monday" week-start="monday" start-hour="9" end-hour="17" time-format="24" filter="none" events='${events}'`,
    );
    const labels = [...el.shadowRoot!.querySelectorAll('.time-label')].map((n) =>
      n.textContent?.trim(),
    );
    expect(labels[0]).toBe('09:00');
    expect(labels[labels.length - 1]).toBe('19:00');
    const dayHeads = [...el.shadowRoot!.querySelectorAll('.day-head')].map((n) =>
      n.textContent?.trim().toLowerCase(),
    );
    expect(dayHeads[0]).toContain('monday');
    expect(dayHeads[1]).toContain('friday');
  });

  it('uses 24h labels when locale is French and time-format is auto', async () => {
    const { i18n } = await import('../../src/i18n/index.js');
    await i18n.setLocale('fr');
    const events = JSON.stringify([
      { title: 'Yoga', day: 'monday', start: '5:00', end: '7:00' },
    ]);
    const el = await mount(
      `days="monday" start-hour="5" end-hour="7" time-format="auto" filter="none" events='${events}'`,
    );
    const labels = [...el.shadowRoot!.querySelectorAll('.time-label')].map((n) =>
      n.textContent?.trim(),
    );
    expect(labels).toEqual(['05:00', '06:00']);
    expect(labels.join(' ').toLowerCase()).not.toMatch(/\bam\b|\bpm\b/);
    await i18n.setLocale('en');
  });
});
