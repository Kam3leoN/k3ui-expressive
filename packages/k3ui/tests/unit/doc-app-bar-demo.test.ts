import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  applyAppBarAlign,
  applyAppBarFlexible,
  applyAppBarFlexMode,
  applyAppBarScrollBehavior,
  applyAppBarSize,
  applyAppBarSubtitle,
  scrollBehaviorsFor,
  syncFlexibleControl,
  syncScrollOptions,
} from '../../playground/doc-app-bar-demo.js';
import { default as TopAppBar } from '../../src/components/navigation/top-app-bar.js';

void TopAppBar;

describe('doc-app-bar-demo applyAppBarAlign', () => {
  let block: HTMLElement;

  beforeEach(async () => {
    block = document.createElement('div');
    block.setAttribute('data-ab-live', 'small');
    block.setAttribute('data-ab-subtitle', 'All inboxes');
    block.innerHTML = `
      <k3-top-app-bar data-ab-live-target variant="small" scroll-behavior="none" subtitle="All inboxes">
        <span slot="headline">Small</span>
      </k3-top-app-bar>
      <k3-button data-ab-size-opt data-size="small" data-ab-subtitle="All inboxes" selected><span>Small</span></k3-button>
      <k3-button data-ab-size-opt data-size="medium" data-ab-subtitle="Supporting line"><span>Medium</span></k3-button>
      <k3-button data-ab-size-opt data-size="large" data-ab-subtitle="With subtitle"><span>Large</span></k3-button>
      <k3-button data-ab-live-opt data-align="start" selected></k3-button>
      <k3-button data-ab-live-opt data-align="center"></k3-button>
      <k3-switch data-ab-subtitle-switch selected></k3-switch>
      <k3-tooltip data-ab-flexible-tip position="top" content="Medium and large only">
        <k3-switch data-ab-flexible-switch disabled></k3-switch>
      </k3-tooltip>
      <div class="ab-flex-mode" hidden>
        <k3-button data-ab-flex-mode-opt data-flex-mode="collapsed"><span>Collapsed</span></k3-button>
        <k3-button data-ab-flex-mode-opt data-flex-mode="expanded" selected><span>Expanded</span></k3-button>
      </div>
    `;
    document.body.append(block);
    await customElements.whenDefined('k3-top-app-bar');
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    await bar.updateComplete;
  });

  afterEach(() => block.remove());

  it('centers small bar and renames title', async () => {
    const center = block.querySelector<HTMLElement>('[data-align="center"]')!;
    applyAppBarAlign(block, center);
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      variant: string;
    };
    await bar.updateComplete;
    expect(bar.getAttribute('data-title-align')).toBe('center');
    expect(bar.variant).toBe('center-aligned');
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Small');
  });

  it('centers medium flexible expanded title', async () => {
    block.setAttribute('data-ab-live', 'medium');
    block.setAttribute('data-ab-subtitle', 'Supporting line');
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      variant: string;
      subtitle: string;
    };
    bar.variant = 'medium-flexible';
    bar.subtitle = 'Supporting line';
    bar.querySelector('[slot="headline"]')!.textContent = 'Medium flexible';
    await bar.updateComplete;
    applyAppBarAlign(block, block.querySelector('[data-align="center"]')!);
    await bar.updateComplete;
    expect(bar.getAttribute('data-title-align')).toBe('center');
    expect(bar.getAttribute('data-two-rows')).not.toBeNull();
    expect(bar.variant).toBe('medium-flexible');
    /* Flexible defaults off — centered medium keeps plain size label. */
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium');
  });

  it('switches Petit / Moyen / Grand on one live frame', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      variant: string;
      subtitle: string;
    };
    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    expect(block.getAttribute('data-ab-live')).toBe('medium');
    expect(bar.variant).toBe('medium-flexible');
    expect(bar.subtitle).toBe('Supporting line');
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium');
    expect(block.querySelector('[data-ab-flexible-switch]')?.hasAttribute('disabled')).toBe(
      false,
    );

    applyAppBarSize(block, block.querySelector('[data-size="large"]')!);
    await bar.updateComplete;
    expect(block.getAttribute('data-ab-live')).toBe('large');
    expect(bar.variant).toBe('large-flexible');
    expect(bar.subtitle).toBe('With subtitle');
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Large');
  });

  it('adds/removes Flexible in the title only on each toggle click', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      refreshTitles: () => void;
    };
    const flex = block.querySelector('[data-ab-flexible-switch]') as HTMLElement & {
      selected?: boolean;
      disabled?: boolean;
    };

    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    expect(flex.hasAttribute('disabled')).toBe(false);
    /* Size change must not inject "flexible" — switch starts off. */
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium');
    expect(bar.shadowRoot?.querySelector('.expanded .title-text')?.textContent?.trim()).toBe(
      'Medium',
    );

    applyAppBarFlexible(block, true);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium flexible Expanded');
    expect(block.querySelector('.ab-flex-mode')?.hasAttribute('data-open')).toBe(true);

    applyAppBarFlexMode(block, block.querySelector('[data-flex-mode="collapsed"]')!);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium flexible Collapsed');
    expect(bar.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    /* Spring may still be running — offset should leave expanded (0). */
    for (let i = 0; i < 12; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    expect(parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-offset'))).toBeLessThan(0);

    applyAppBarFlexible(block, false);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium');
    expect(block.querySelector('.ab-flex-mode')?.hasAttribute('data-open')).toBe(false);
    /* Turning Flexible off resets Collapsed/Expanded to Expanded. */
    expect(
      block.querySelector('[data-flex-mode="expanded"]')?.hasAttribute('selected'),
    ).toBe(true);
    expect(
      block.querySelector('[data-flex-mode="collapsed"]')?.hasAttribute('selected'),
    ).toBe(false);

    applyAppBarFlexible(block, true);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Medium flexible Expanded');
    const tip = block.querySelector('[data-ab-flexible-tip]') as HTMLElement & {
      disabled?: boolean;
    };
    expect(tip.hasAttribute('disabled')).toBe(true);

    applyAppBarSize(block, block.querySelector('[data-size="small"]')!);
    await bar.updateComplete;
    syncFlexibleControl(block);
    expect(flex.hasAttribute('disabled')).toBe(true);
    expect(flex.hasAttribute('selected')).toBe(false);
    expect(tip.hasAttribute('disabled')).toBe(false);
    expect(block.querySelector('.ab-flex-mode')?.hasAttribute('data-open')).toBe(false);
    expect(
      block.querySelector('[data-flex-mode="expanded"]')?.hasAttribute('selected'),
    ).toBe(true);
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Small');
  });

  it('toggles subtitle on and off without clobbering align', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      subtitle: string;
    };
    applyAppBarSubtitle(block, false);
    await bar.updateComplete;
    expect(bar.subtitle || '').toBe('');
    expect(bar.hasAttribute('subtitle')).toBe(false);

    applyAppBarSubtitle(block, true);
    await bar.updateComplete;
    expect(bar.subtitle).toBe('All inboxes');
    expect(bar.getAttribute('subtitle')).toBe('All inboxes');

    const sw = block.querySelector('[data-ab-subtitle-switch]')!;
    sw.removeAttribute('selected');
    applyAppBarAlign(block, block.querySelector('[data-align="center"]')!);
    await bar.updateComplete;
    expect(bar.subtitle || '').toBe('');
    expect(bar.getAttribute('data-title-align')).toBe('center');
  });

  it('subtitle toggle remasures Flexible expanded preview (no clipped title)', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      subtitle: string;
    };
    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    applyAppBarFlexible(block, true);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    expect(bar.hasAttribute('data-subtitle')).toBe(true);
    const withSub = parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-expanded-row'));
    expect(withSub).toBeGreaterThan(8);

    applyAppBarSubtitle(block, false);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    await new Promise<void>((r) => queueMicrotask(() => r()));
    expect(bar.hasAttribute('data-subtitle')).toBe(false);
    expect(bar.getAttribute('data-scroll-behavior')).toBe('exit-until-collapsed');
    const noSub = parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-expanded-row'));
    expect(noSub).toBeGreaterThan(8);
    /* Compose medium: 136−64=72 with sub → 112−64=48 without — row must shrink. */
    expect(noSub).toBeLessThan(withSub);
    expect(parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-offset')) || 0).toBe(0);

    applyAppBarSubtitle(block, true);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    await new Promise<void>((r) => queueMicrotask(() => r()));
    const again = parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-expanded-row'));
    expect(again).toBeGreaterThan(noSub);
  });

  it('Collapsed↔Expanded animates without remounting align/variant', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      variant: string;
    };
    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    applyAppBarFlexible(block, true);
    await bar.updateComplete;
    await new Promise<void>((r) => queueMicrotask(() => r()));
    await new Promise<void>((r) => queueMicrotask(() => r()));
    const variantBefore = bar.variant;
    applyAppBarFlexMode(block, block.querySelector('[data-flex-mode="collapsed"]')!);
    expect(bar.variant).toBe(variantBefore);
    for (let i = 0; i < 12; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    expect(parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-offset'))).toBeLessThan(0);

    applyAppBarFlexMode(block, block.querySelector('[data-flex-mode="expanded"]')!);
    for (let i = 0; i < 12; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    expect(parseFloat(bar.style.getPropertyValue('--k3-top-app-bar-offset')) || 0).toBeGreaterThan(
      -8,
    );
  });
});

describe('doc-app-bar-demo applyAppBarScrollBehavior', () => {
  let block: HTMLElement;

  beforeEach(async () => {
    block = document.createElement('div');
    block.setAttribute('data-ab-live', 'small');
    block.innerHTML = `
      <div class="app-bar-scroll-demo">
        <k3-top-app-bar
          data-ab-live-target
          data-ab-scroll-target
          data-app-bar-scroll
          variant="small"
          scroll-behavior="pinned"
        >
          <span slot="headline">Small</span>
        </k3-top-app-bar>
        <div class="app-bar-scroll-demo__scroller"></div>
      </div>
      <k3-button data-ab-size-opt data-size="small" selected><span>Small</span></k3-button>
      <k3-button data-ab-scroll-opt data-scroll="pinned" selected><span>Fixed</span></k3-button>
      <k3-button data-ab-scroll-opt data-scroll="exit-until-collapsed"><span>Unfixed</span></k3-button>
      <k3-button data-ab-scroll-opt data-scroll="enter-always"><span>Revealed</span></k3-button>
    `;
    document.body.append(block);
    await customElements.whenDefined('k3-top-app-bar');
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    await bar.updateComplete;
  });

  afterEach(() => block.remove());

  it('switches Fixed / Unfixed / Revealed without clobbering the live title', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      scrollBehavior: string;
    };
    applyAppBarScrollBehavior(
      block,
      block.querySelector('[data-scroll="enter-always"]')!,
    );
    await bar.updateComplete;
    expect(bar.scrollBehavior).toBe('enter-always');
    expect(bar.getAttribute('scroll-behavior')).toBe('enter-always');
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Small');

    applyAppBarScrollBehavior(
      block,
      block.querySelector('[data-scroll="exit-until-collapsed"]')!,
    );
    await bar.updateComplete;
    expect(bar.scrollBehavior).toBe('exit-until-collapsed');
    expect(bar.querySelector('[slot="headline"]')?.textContent).toBe('Small');
  });
});

describe('doc-app-bar-demo scroll behaviors per size (Material 3)', () => {
  let block: HTMLElement;
  const offered = () =>
    [...block.querySelectorAll('.scroll-opts [data-ab-scroll-opt]')].map((el) =>
      el.getAttribute('data-scroll'),
    );
  const selected = () =>
    [...block.querySelectorAll('[data-ab-scroll-opt][selected]')].map((el) =>
      el.getAttribute('data-scroll'),
    );

  beforeEach(async () => {
    block = document.createElement('div');
    block.setAttribute('data-ab-live', 'small');
    block.innerHTML = `
      <div class="app-bar-scroll-demo">
        <k3-top-app-bar data-ab-live-target data-ab-scroll-target variant="small" scroll-behavior="pinned">
          <span slot="headline">Small</span>
        </k3-top-app-bar>
        <div class="app-bar-scroll-demo__scroller"></div>
      </div>
      <k3-button data-ab-size-opt data-size="small" selected><span>Small</span></k3-button>
      <k3-button data-ab-size-opt data-size="medium"><span>Medium</span></k3-button>
      <k3-button data-ab-live-opt data-align="start" selected></k3-button>
      <div class="scroll-opts">
        <k3-button data-ab-scroll-opt data-scroll="pinned"><span>Fixed</span></k3-button>
        <k3-button data-ab-scroll-opt data-scroll="exit-until-collapsed" hidden><span>Unfixed</span></k3-button>
        <k3-button data-ab-scroll-opt data-scroll="enter-always" selected><span>Revealed</span></k3-button>
      </div>
    `;
    document.body.append(block);
    await customElements.whenDefined('k3-top-app-bar');
    await (block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
    }).updateComplete;
  });

  afterEach(() => block.remove());

  it('small: Fixed + Revealed; medium / large: Fixed + Unfixed', () => {
    expect(scrollBehaviorsFor('small')).toEqual(['pinned', 'enter-always']);
    expect(scrollBehaviorsFor('medium')).toEqual(['pinned', 'exit-until-collapsed']);
    expect(scrollBehaviorsFor('large')).toEqual(['pinned', 'exit-until-collapsed']);
  });

  it('offers only the pair of the live size; a moving choice follows the size', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      scrollBehavior: string;
    };
    syncScrollOptions(block);
    expect(offered()).toEqual(['pinned', 'enter-always']);
    expect(selected()).toEqual(['enter-always']);

    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    /* Unfixed takes Revealed's place, order kept (Fixed first), shown again. */
    expect(offered()).toEqual(['pinned', 'exit-until-collapsed']);
    expect(selected()).toEqual(['exit-until-collapsed']);
    expect(bar.scrollBehavior).toBe('exit-until-collapsed');
    expect(block.querySelector<HTMLElement>('[data-scroll="exit-until-collapsed"]')!.hidden).toBe(false);

    applyAppBarSize(block, block.querySelector('[data-size="small"]')!);
    await bar.updateComplete;
    expect(offered()).toEqual(['pinned', 'enter-always']);
    expect(bar.scrollBehavior).toBe('enter-always');
  });

  it('keeps Fixed when the size changes', async () => {
    const bar = block.querySelector('k3-top-app-bar') as HTMLElement & {
      updateComplete: Promise<boolean>;
      scrollBehavior: string;
    };
    const fixed = block.querySelector<HTMLElement>('[data-scroll="pinned"]')!;
    for (const el of block.querySelectorAll('[data-ab-scroll-opt]')) el.removeAttribute('selected');
    fixed.setAttribute('selected', '');
    applyAppBarScrollBehavior(block, fixed);
    applyAppBarSize(block, block.querySelector('[data-size="medium"]')!);
    await bar.updateComplete;
    expect(selected()).toEqual(['pinned']);
    expect(bar.scrollBehavior).toBe('pinned');
  });
});
