import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/index.js';

describe('k3-progress', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: ['k3-progress'], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('linear default places label leading and percent trailing inline', async () => {
    host.innerHTML = `
      <k3-progress
        value="0.65"
        label="Downloading"
        show-percent
        layout="default"
        supporting-text="Almost done"
      ></k3-progress>
    `;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    await Promise.resolve();

    const root = el.shadowRoot!.querySelector('.root')!;
    expect(root.classList.contains('linear')).toBe(true);
    expect(root.classList.contains('layout-default')).toBe(true);

    const leading = el.shadowRoot!.querySelector('.leading')!;
    const trailing = el.shadowRoot!.querySelector('.trailing')!;
    const supporting = el.shadowRoot!.querySelector('.supporting')!;
    expect(leading.classList.contains('has')).toBe(true);
    expect(leading.classList.contains('start')).toBe(true);
    expect(leading.textContent).toContain('Downloading');
    expect(trailing.classList.contains('has')).toBe(true);
    expect(trailing.classList.contains('end')).toBe(true);
    expect(trailing.querySelector('.value-text')?.textContent).toContain('65%');
    expect(supporting.classList.contains('has')).toBe(true);
    expect(supporting.textContent).toContain('Almost done');

    /* No duplicate percent ghosts */
    const percents = [...el.shadowRoot!.querySelectorAll('.percent.has')];
    expect(percents).toHaveLength(1);
  });

  it('linear top / bottom move label+value above or below the bar', async () => {
    host.innerHTML = `<k3-progress value="0.5" label="A" show-percent layout="top"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      layout: string;
    };
    await el.updateComplete;
    const root = el.shadowRoot!.querySelector('.root')!;
    expect(root.classList.contains('layout-top')).toBe(true);
    expect(el.shadowRoot!.querySelector('.leading')!.classList.contains('above-start')).toBe(
      true,
    );
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('above-end')).toBe(
      true,
    );

    el.layout = 'bottom';
    await el.updateComplete;
    expect(root.classList.contains('layout-bottom')).toBe(true);
    expect(el.shadowRoot!.querySelector('.leading')!.classList.contains('below-start')).toBe(
      true,
    );
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('below-end')).toBe(
      true,
    );
  });

  it('circular puts label top and percent inside (default) or below', async () => {
    host.innerHTML = `
      <k3-progress
        variant="circular"
        value="0.65"
        label="Battery"
        show-percent
      ></k3-progress>
    `;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      percentPosition: string;
    };
    await el.updateComplete;
    const root = el.shadowRoot!.querySelector('.root')!;
    expect(root.classList.contains('circular')).toBe(true);
    expect(el.shadowRoot!.querySelector('.leading')!.textContent).toContain('Battery');
    /* Default percent-position is inside — value sits in the ring */
    expect(el.percentPosition).toBe('inside');
    expect(el.shadowRoot!.querySelector('.percent.inside')!.classList.contains('has')).toBe(
      true,
    );
    expect(el.shadowRoot!.querySelector('.percent.inside')!.textContent).toContain('65%');
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('has')).toBe(false);

    el.percentPosition = 'below';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.percent.inside')!.classList.contains('has')).toBe(
      false,
    );
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('has')).toBe(true);
    expect(el.shadowRoot!.querySelector('.value-text')?.textContent).toContain('65%');
  });

  it('hides percent chrome when show-percent is off', async () => {
    host.innerHTML = `<k3-progress value="0.65"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.percent.has')).toHaveLength(0);
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('has')).toBe(false);
  });

  it('label and show-percent are independent', async () => {
    host.innerHTML = `<k3-progress value="0.65" label="Downloading"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      showPercent: boolean;
      label: string;
      supportingText: string;
    };
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.leading')!.textContent).toContain('Downloading');
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('has')).toBe(false);

    el.showPercent = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.value-text')?.textContent).toContain('65%');
    expect(el.shadowRoot!.querySelector('.leading')!.textContent).toContain('Downloading');

    el.label = '';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.leading')!.classList.contains('has')).toBe(false);
    expect(el.shadowRoot!.querySelector('.value-text')?.textContent).toContain('65%');
  });

  it('aligns supporting under the bar when there is no label', async () => {
    host.innerHTML = `<k3-progress
      value="0.65"
      show-percent
      supporting-text="Almost done"
    ></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      label: string;
      supportingText: string;
      layout: string;
    };
    await el.updateComplete;
    const root = el.shadowRoot!.querySelector('.root')!;
    const supporting = el.shadowRoot!.querySelector('.supporting')!;
    expect(supporting.classList.contains('has')).toBe(true);
    expect(root.classList.contains('has-label')).toBe(false);
    expect(root.classList.contains('has-trailing')).toBe(true);

    el.label = 'Downloading';
    await el.updateComplete;
    expect(root.classList.contains('has-label')).toBe(true);
    expect(supporting.classList.contains('has')).toBe(true);

    el.layout = 'bottom';
    await el.updateComplete;
    expect(root.classList.contains('has-below')).toBe(true);
  });

  it('clears label and supporting text on repeated off', async () => {
    host.innerHTML = `<k3-progress value="0.65"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      label: string;
      supportingText: string;
    };
    await el.updateComplete;

    for (let i = 0; i < 3; i++) {
      el.label = 'Downloading';
      el.supportingText = 'Almost done';
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('.label-text')?.textContent).toContain('Downloading');
      expect(el.shadowRoot!.querySelector('.supporting-text')?.textContent).toContain(
        'Almost done',
      );

      el.label = '';
      el.supportingText = '';
      el.setAttribute('label', '');
      el.setAttribute('supporting-text', '');
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector('.leading')!.classList.contains('has')).toBe(false);
      expect(el.shadowRoot!.querySelector('.supporting')!.classList.contains('has')).toBe(
        false,
      );
    }
  });

  it('clears circular size token when returning to linear', async () => {
    host.innerHTML = `<k3-progress value="0.65" variant="circular" size="64"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      variant: string;
    };
    await el.updateComplete;
    el.style.setProperty('--k3-progress-size', '64px');

    el.variant = 'linear';
    await el.updateComplete;
    /* updated() → resetCanvasBox removes the circular size var */
    expect(el.style.getPropertyValue('--k3-progress-size')).toBe('');
    expect(el.getAttribute('variant')).toBe('linear');
  });

  it('wavy alias syncs with shape; legacy oscillation coerces to flat', async () => {
    host.innerHTML = `<k3-progress value="0.42" shape="wavy" wavy></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      shape: string;
      wavy: boolean;
      waveDirection: string;
      incremental: boolean;
      waveSpeed: number;
    };
    await el.updateComplete;
    expect(el.shape).toBe('wavy');
    expect(el.wavy).toBe(true);

    el.shape = 'oscillation' as 'flat';
    await el.updateComplete;
    expect(el.shape).toBe('flat');
    expect(el.wavy).toBe(false);
  });

  it('wavy options reflect (direction · incremental · speed)', async () => {
    host.innerHTML = `<k3-progress
      shape="wavy"
      value="0.7"
      wave-direction="reverse"
      incremental
      wave-height="8"
      wave-speed="0"
    ></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      shape: string;
      waveDirection: string;
      incremental: boolean;
      waveHeight: number;
      waveSpeed: number;
    };
    await el.updateComplete;
    expect(el.shape).toBe('wavy');
    expect(el.waveDirection).toBe('reverse');
    expect(el.incremental).toBe(true);
    expect(el.waveHeight).toBe(8);
    expect(el.waveSpeed).toBe(0);
  });

  it('circular wavy keeps ring chrome', async () => {
    host.innerHTML = `<k3-progress
      variant="circular"
      shape="wavy"
      value="0.5"
      wave-direction="reverse"
      incremental
      size="64"
      show-percent
      percent-position="inside"
    ></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      shape: string;
      variant: string;
    };
    await el.updateComplete;
    expect(el.variant).toBe('circular');
    expect(el.shape).toBe('wavy');
    expect(el.shadowRoot!.querySelector('.root')!.classList.contains('circular')).toBe(
      true,
    );
    expect(el.shadowRoot!.querySelector('.percent.inside.has')).toBeTruthy();
  });

  it('show-stop defaults on and toggles via property / show-stop="false"', async () => {
    host.innerHTML = `<k3-progress value="0.65"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      showStop: boolean;
    };
    await el.updateComplete;
    expect(el.showStop).toBe(true);

    el.showStop = false;
    await el.updateComplete;
    expect(el.showStop).toBe(false);
    expect(el.getAttribute('show-stop')).toBe('false');

    el.showStop = true;
    await el.updateComplete;
    expect(el.showStop).toBe(true);
    /* Reflect: empty string attribute when on (default-true converter). */
    expect(el.hasAttribute('show-stop')).toBe(true);
    expect(el.getAttribute('show-stop')).toBe('');

    /* HTML off — must not flip back to true after removeAttribute. */
    el.setAttribute('show-stop', 'false');
    await el.updateComplete;
    expect(el.showStop).toBe(false);

    /* removeAttribute must keep default-on (unlike Lit Boolean converter). */
    el.removeAttribute('show-stop');
    await el.updateComplete;
    expect(el.showStop).toBe(true);
  });

  it('show-stop stays on across lab-style circular↔linear toggles', async () => {
    host.innerHTML = `<k3-progress value="0.65" show-stop></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      showStop: boolean;
      variant: string;
      indeterminate: boolean;
    };
    await el.updateComplete;
    expect(el.showStop).toBe(true);

    /* Lab: circular hides stop */
    el.variant = 'circular';
    el.showStop = false;
    await el.updateComplete;
    expect(el.showStop).toBe(false);

    /* Lab: back to linear determinate with stop on — property only (no toggleAttribute). */
    el.variant = 'linear';
    el.indeterminate = false;
    el.showStop = true;
    await el.updateComplete;
    expect(el.showStop).toBe(true);
    expect(el.getAttribute('show-stop')).not.toBe('false');
  });

  it('indeterminate reflects, hides percent, and keeps aria-valuenow unset', async () => {
    host.innerHTML = `<k3-progress value="0.65" show-percent indeterminate></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      indeterminate: boolean;
      showPercent: boolean;
    };
    await el.updateComplete;
    expect(el.indeterminate).toBe(true);
    expect(el.hasAttribute('indeterminate')).toBe(true);
    expect(el.shadowRoot!.querySelector('.trailing')!.classList.contains('has')).toBe(
      false,
    );
    const root = el.shadowRoot!.querySelector('.root')!;
    expect(root.getAttribute('aria-valuenow')).toBeNull();
    expect(el.shadowRoot!.querySelector('canvas')).toBeTruthy();
  });

  it('toggling indeterminate on/off restarts the paint loop', async () => {
    host.innerHTML = `<k3-progress value="0.4"></k3-progress>`;
    const el = host.querySelector('k3-progress') as HTMLElement & {
      updateComplete: Promise<unknown>;
      indeterminate: boolean;
    };
    await el.updateComplete;
    el.indeterminate = true;
    await el.updateComplete;
    expect(el.indeterminate).toBe(true);
    el.indeterminate = false;
    await el.updateComplete;
    expect(el.indeterminate).toBe(false);
    expect(el.shadowRoot!.querySelector('canvas')).toBeTruthy();
  });
});
