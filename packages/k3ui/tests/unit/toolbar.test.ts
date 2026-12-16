import { describe, it, expect } from 'vitest';
import { init } from '../../src/index.js';

describe('k3-toolbar', () => {
  it('renders docked / floating / fab slot', async () => {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-toolbar', 'k3-icon-button', 'k3-fab'],
      theme: { mode: 'light' },
    });

    const el = document.createElement('k3-toolbar') as HTMLElement & {
      variant: string;
      color: string;
      layout: string;
      updateComplete: Promise<unknown>;
    };
    el.variant = 'floating';
    el.color = 'vibrant';
    el.setAttribute('label', 'Format');
    el.innerHTML = `
      <k3-icon-button label="Bold"><span class="ms">format_bold</span></k3-icon-button>
      <k3-fab slot="fab" aria-label="Add"><span slot="icon" class="ms">add</span></k3-fab>
    `;
    document.body.appendChild(el);
    await el.updateComplete;
    /* Slot sync is async via slotchange / firstUpdated */
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector('[role="toolbar"]')).toBeTruthy();
    expect(root.querySelector('.fab')?.classList.contains('has')).toBe(true);
    expect(root.querySelector('.expand')).toBeNull();
    expect(el.getAttribute('variant')).toBe('floating');
    expect(el.getAttribute('color')).toBe('vibrant');

    (el as unknown as HTMLElement & { expanded: boolean }).expanded = true;
    await el.updateComplete;
    expect(el.hasAttribute('expanded')).toBe(true);

    el.variant = 'docked';
    el.layout = 'spread';
    await el.updateComplete;
    expect(el.getAttribute('variant')).toBe('docked');
    el.remove();
  });
});

describe('k3-toolbar options', () => {
  type Tb = HTMLElement & {
    variant: string;
    color: string;
    orientation: string;
    arrangement: string;
    layout: string;
    placement: string;
    fabPosition: string;
    flat: boolean;
    collapsed: boolean;
    expanded: boolean;
    scrollBehavior: string;
    scrollThreshold: number;
    scrollTarget: HTMLElement | Window | null;
    overflowLabel: string;
    bar: HTMLElement | null;
    overflowButton: HTMLElement | null;
    updateComplete: Promise<unknown>;
    show(): Tb;
    hide(): Tb;
    isVisible(): boolean;
    setExpanded(next: boolean): Tb;
    setColor(c: string): Tb;
    getColor(): string;
    add(item: HTMLElement): HTMLElement;
    remove(item?: HTMLElement): unknown;
    getItems(): HTMLElement[];
  };

  async function make(attrs: Record<string, string> = {}, inner = ''): Promise<Tb> {
    window.K3UI_MANUAL = true;
    await init({
      components: ['k3-toolbar', 'k3-icon-button', 'k3-fab'],
      theme: { mode: 'light' },
    });
    const el = document.createElement('k3-toolbar') as Tb;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML =
      inner ||
      `<k3-icon-button label="A"></k3-icon-button><k3-icon-button label="B"></k3-icon-button>`;
    document.body.appendChild(el);
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;
    return el;
  }

  it('arrangement and the legacy layout attribute stay in sync', async () => {
    const el = await make({ variant: 'docked', layout: 'spread' });
    expect(el.arrangement).toBe('spread');
    el.layout = 'cluster';
    await el.updateComplete;
    expect(el.arrangement).toBe('center');
    expect(el.getAttribute('arrangement')).toBe('center');
    el.arrangement = 'spread';
    await el.updateComplete;
    expect(el.layout).toBe('spread');
    el.remove();
  });

  it('coerces vertical and non-bottom placements on a docked toolbar', async () => {
    const el = await make({ variant: 'docked', orientation: 'vertical', placement: 'start' });
    expect(el.orientation).toBe('horizontal');
    expect(el.placement).toBe('bottom');
    el.variant = 'floating';
    el.placement = 'end';
    await el.updateComplete;
    expect(el.getAttribute('placement')).toBe('end');
    /* Floating start/end force vertical · top/bottom force horizontal (m3epg). */
    expect(el.orientation).toBe('vertical');
    el.placement = 'top';
    await el.updateComplete;
    expect(el.orientation).toBe('horizontal');
    el.placement = 'start';
    await el.updateComplete;
    expect(el.orientation).toBe('vertical');
    el.remove();
  });

  it('reflects fab-position and flat', async () => {
    const el = await make({ 'fab-position': 'start', flat: '' });
    expect(el.fabPosition).toBe('start');
    expect(el.flat).toBe(true);
    el.fabPosition = 'end';
    await el.updateComplete;
    expect(el.getAttribute('fab-position')).toBe('end');
    el.remove();
  });

  it('folds into the FAB when expanded=false (horizontal and vertical)', async () => {
    const el = await make(
      { variant: 'floating', expanded: '' },
      `<k3-icon-button label="A"></k3-icon-button>
       <k3-fab slot="fab" size="default" aria-label="Add"></k3-fab>`,
    );
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;
    expect(el.hasAttribute('data-fab')).toBe(true);
    expect(el.expanded).toBe(true);
    expect(el.shadowRoot!.querySelector('.fold-surface')).toBeTruthy();
    const fab = el.querySelector('k3-fab') as HTMLElement & { size: string };
    expect(fab.size).toBe('default');
    expect(el.shadowRoot!.querySelector('.bar')?.hasAttribute('inert')).toBe(false);
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('1');

    /* Snap under reduced motion — jsdom rAF does not advance performance.now(). */
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    el.expanded = false;
    await el.updateComplete;
    expect(el.hasAttribute('expanded')).toBe(false);
    expect(fab.size).toBe('medium');
    expect(el.shadowRoot!.querySelector('.bar')?.hasAttribute('inert')).toBe(true);
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('0');

    el.orientation = 'vertical';
    el.fabPosition = 'start';
    el.expanded = true;
    await el.updateComplete;
    expect(fab.size).toBe('default');
    expect(el.getAttribute('orientation')).toBe('vertical');
    expect(el.getAttribute('fab-position')).toBe('start');
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('1');

    (el as Tb & { setExpanded(n: boolean): Tb }).setExpanded(false);
    await el.updateComplete;
    expect(el.expanded).toBe(false);
    expect(fab.size).toBe('medium');
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('0');
    document.documentElement.removeAttribute('data-k3-reduce-motion');
    el.remove();
  });

  it('springs wing collapse without a FAB (scroll 3→1)', async () => {
    document.documentElement.setAttribute('data-k3-reduce-motion', '');
    const el = await make(
      { variant: 'floating', 'scroll-behavior': 'collapse', expanded: '' },
      `<k3-icon-button slot="leading" label="L"></k3-icon-button>
       <k3-icon-button label="M"></k3-icon-button>
       <k3-icon-button slot="trailing" label="T"></k3-icon-button>`,
    );
    await el.updateComplete;
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('1');
    el.expanded = false;
    await el.updateComplete;
    /* Reduced motion snaps — no mid-flight float. */
    expect(el.style.getPropertyValue('--k3-toolbar-progress').trim()).toBe('0');
    document.documentElement.removeAttribute('data-k3-reduce-motion');
    el.remove();
  });

  it('names the landmark Toolbar by default and honours aria-label / label', async () => {
    const el = await make();
    expect(el.bar?.getAttribute('aria-label')).toBe('Toolbar');
    el.setAttribute('aria-label', 'Editor');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.bar?.getAttribute('aria-label')).toBe('Editor');
    el.setAttribute('label', 'Format');
    await el.updateComplete;
    expect(el.bar?.getAttribute('aria-label')).toBe('Format');
    el.remove();
  });

  it('show / hide / isVisible dispatch events and make the shell inert', async () => {
    const el = await make();
    const seen: string[] = [];
    el.addEventListener('hide', () => seen.push('hide'));
    el.addEventListener('show', () => seen.push('show'));
    expect(el.isVisible()).toBe(true);
    el.hide();
    await el.updateComplete;
    expect(el.isVisible()).toBe(false);
    expect(el.hasAttribute('data-hidden')).toBe(true);
    expect(el.shadowRoot!.querySelector('.shell')?.hasAttribute('inert')).toBe(true);
    el.show();
    await el.updateComplete;
    expect(el.isVisible()).toBe(true);
    expect(el.shadowRoot!.querySelector('.shell')?.hasAttribute('inert')).toBe(false);
    expect(seen).toEqual(['hide', 'show']);
    el.remove();
  });

  it('setColor / getColor', async () => {
    const el = await make();
    expect(el.getColor()).toBe('standard');
    el.setColor('vibrant');
    await el.updateComplete;
    expect(el.getAttribute('color')).toBe('vibrant');
    el.remove();
  });

  it('add / remove / getItems manage default-slot items only', async () => {
    const el = await make({}, `<k3-icon-button label="A"></k3-icon-button><div slot="fab"></div>`);
    expect(el.getItems()).toHaveLength(1);
    const extra = document.createElement('k3-icon-button');
    expect(el.add(extra)).toBe(extra);
    expect(el.getItems()).toHaveLength(2);
    el.remove(extra);
    expect(el.getItems()).toHaveLength(1);
    el.remove();
    expect(el.isConnected).toBe(false);
  });

  it('renders an overflow button for a slot="overflow" menu', async () => {
    const el = await make(
      { 'overflow-label': 'Plus' },
      `<k3-icon-button label="A"></k3-icon-button><div slot="overflow"></div>`,
    );
    await el.updateComplete;
    const btn = el.overflowButton;
    expect(btn).toBeTruthy();
    expect(btn?.getAttribute('label')).toBe('Plus');
    expect(btn?.getAttribute('part')).toBe('overflow');
    el.remove();
  });

  it('scroll-behavior=exit hides after the threshold and returns on the way up', async () => {
    const scroller = document.createElement('div');
    document.body.appendChild(scroller);
    const el = await make({ 'scroll-behavior': 'exit', 'scroll-threshold': '40' });
    el.scrollTarget = scroller;
    el.setAttribute('scroll-threshold', '40');
    await el.updateComplete;
    el.scrollBehavior = 'none';
    await el.updateComplete;
    el.scrollBehavior = 'exit';
    await el.updateComplete;

    const scrollTo = (y: number): void => {
      scroller.scrollTop = y;
      scroller.dispatchEvent(new Event('scroll'));
    };
    scrollTo(20);
    expect(el.isVisible()).toBe(true);
    scrollTo(70);
    expect(el.isVisible()).toBe(false);
    scrollTo(50);
    expect(el.isVisible()).toBe(false);
    scrollTo(20);
    expect(el.isVisible()).toBe(true);
    scroller.remove();
    el.remove();
  });

  it('scroll-behavior=collapse shrinks a docked bar', async () => {
    const scroller = document.createElement('div');
    document.body.appendChild(scroller);
    const el = await make({ variant: 'docked', 'scroll-behavior': 'collapse' });
    el.scrollTarget = scroller;
    el.scrollBehavior = 'none';
    await el.updateComplete;
    el.scrollBehavior = 'collapse';
    await el.updateComplete;
    const seen: string[] = [];
    el.addEventListener('collapse', () => seen.push('collapse'));
    el.addEventListener('expand', () => seen.push('expand'));
    const scrollTo = (y: number): void => {
      scroller.scrollTop = y;
      scroller.dispatchEvent(new Event('scroll'));
    };
    scrollTo(60);
    expect(el.collapsed).toBe(true);
    await el.updateComplete;
    expect(el.getAttribute('collapsed')).not.toBeNull();
    scrollTo(0);
    expect(el.collapsed).toBe(false);
    expect(seen).toEqual(['collapse', 'expand']);
    scroller.remove();
    el.remove();
  });

  it('scroll-behavior=collapse on floating retracts leading/trailing (3→1)', async () => {
    const scroller = document.createElement('div');
    document.body.appendChild(scroller);
    const el = await make(
      { variant: 'floating', 'scroll-behavior': 'collapse', expanded: '' },
      `<k3-icon-button slot="leading" label="A"></k3-icon-button>
       <k3-icon-button label="B"></k3-icon-button>
       <k3-icon-button slot="trailing" label="C"></k3-icon-button>`,
    );
    el.scrollTarget = scroller;
    el.scrollBehavior = 'none';
    await el.updateComplete;
    el.scrollBehavior = 'collapse';
    el.expanded = true;
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;

    const scrollTo = (y: number): void => {
      scroller.scrollTop = y;
      scroller.dispatchEvent(new Event('scroll'));
    };
    expect(el.expanded).toBe(true);
    expect(el.shadowRoot!.querySelector('.leading')?.classList.contains('has')).toBe(true);
    scrollTo(60);
    expect(el.expanded).toBe(false);
    scrollTo(0);
    expect(el.expanded).toBe(true);
    scroller.remove();
    el.remove();
  });
});
