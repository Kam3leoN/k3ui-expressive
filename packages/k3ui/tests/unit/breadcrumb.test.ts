import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { init } from '../../src/index.js';
import '../../src/components/navigation/breadcrumb.js';
import type { K3Breadcrumb } from '../../src/components/navigation/breadcrumb.js';
import {
  isNavigableBreadcrumbHref,
  metroStepState,
} from '../../src/components/navigation/breadcrumb.specs.js';

describe('breadcrumb.specs helpers', () => {
  it('detects navigable hrefs', () => {
    expect(isNavigableBreadcrumbHref('/docs')).toBe(true);
    expect(isNavigableBreadcrumbHref('https://example.com')).toBe(true);
    expect(isNavigableBreadcrumbHref('#')).toBe(false);
    expect(isNavigableBreadcrumbHref('')).toBe(false);
    expect(isNavigableBreadcrumbHref(undefined)).toBe(false);
  });

  it('maps metro step states from current index', () => {
    expect(metroStepState(0, 2)).toBe('past');
    expect(metroStepState(2, 2)).toBe('current');
    expect(metroStepState(3, 2)).toBe('future');
  });
});

describe('k3-breadcrumb', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    window.K3UI_MANUAL = true;
    await init({ components: [], theme: { mode: 'light' } });
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('mounts items from JSON attribute', async () => {
    host.innerHTML = `<k3-breadcrumb
      items='[{"text":"Home","href":"/"},{"text":"Page","current":true}]'
    ></k3-breadcrumb>`;
    const el = host.querySelector('k3-breadcrumb') as K3Breadcrumb;
    await el.updateComplete;
    const links = el.shadowRoot!.querySelectorAll('.breadcrumb__link');
    expect(links.length).toBe(2);
    expect(el.shadowRoot!.querySelector('[aria-current="page"]')?.textContent).toContain(
      'Page',
    );
  });

  it('emits cancelable k3-select and blocks navigation when prevented', async () => {
    host.innerHTML = `<k3-breadcrumb
      items='[{"text":"Home","href":"/home"},{"text":"Docs","href":"/docs"},{"text":"Here","current":true}]'
    ></k3-breadcrumb>`;
    const el = host.querySelector('k3-breadcrumb') as K3Breadcrumb;
    await el.updateComplete;
    const onSelect = vi.fn((e: Event) => (e as CustomEvent).preventDefault());
    el.addEventListener('k3-select', onSelect as EventListener);
    const anchor = el.shadowRoot!.querySelector('a.breadcrumb__link') as HTMLAnchorElement;
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
    const prevented = !anchor.dispatchEvent(click) || click.defaultPrevented;
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(prevented).toBe(true);
    const detail = (onSelect.mock.calls[0]![0] as CustomEvent).detail as {
      index: number;
      item: { text: string };
    };
    expect(detail.index).toBe(0);
    expect(detail.item.text).toBe('Home');
  });

  it('allows native navigation when k3-select is not prevented', async () => {
    host.innerHTML = `<k3-breadcrumb
      items='[{"text":"Home","href":"/home"},{"text":"Here","current":true}]'
    ></k3-breadcrumb>`;
    const el = host.querySelector('k3-breadcrumb') as K3Breadcrumb;
    await el.updateComplete;
    const anchor = el.shadowRoot!.querySelector('a.breadcrumb__link') as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('/home');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
    anchor.dispatchEvent(click);
    /* Handler only preventDefaults when blocked — without listener, default stays. */
    expect(click.defaultPrevented).toBe(false);
  });

  it('renders clean emphasized chevron and metro line', async () => {
    host.innerHTML = `<k3-breadcrumb
      variant="clean"
      items='[{"text":"First","href":"/1"},{"text":"Second","href":"/2"},{"text":"Third","current":true,"href":"/3"}]'
    ></k3-breadcrumb>`;
    const clean = host.querySelector('k3-breadcrumb') as K3Breadcrumb;
    await clean.updateComplete;
    expect(clean.shadowRoot!.querySelector('.breadcrumb__separator--emphasized')).toBeTruthy();
    expect(clean.shadowRoot!.querySelector('.breadcrumb__link--current')).toBeTruthy();

    host.innerHTML = `<k3-breadcrumb
      variant="metro"
      items='[{"text":"First","href":"/1"},{"text":"Second","href":"/2"},{"text":"Third","href":"/3"},{"text":"Fourth","current":true}]'
    ></k3-breadcrumb>`;
    const metro = host.querySelector('k3-breadcrumb') as K3Breadcrumb;
    await metro.updateComplete;
    expect(metro.shadowRoot!.querySelectorAll('.breadcrumb__metro-step').length).toBe(4);
    expect(metro.shadowRoot!.querySelector('.breadcrumb__metro-step--current')).toBeTruthy();
    expect(metro.shadowRoot!.querySelectorAll('.breadcrumb__metro-step--past').length).toBe(3);
  });
});
