import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { init } from '../../src/bootstrap/init.js';
import type { K3Table } from '../../src/components/containment/table.js';

describe('k3-table data features', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    await init({
      components: ['k3-table', 'k3-checkbox', 'k3-chip'],
      theme: { mode: 'light' },
    });
  });

  afterEach(() => host.remove());

  function mount(attrs: string, body = ''): Promise<K3Table> {
    host.innerHTML = `<k3-table ${attrs}>${body}</k3-table>`;
    const el = host.querySelector('k3-table') as K3Table;
    return el.updateComplete.then(() => el);
  }

  it('keeps slotted presentation mode when columns empty', async () => {
    const el = await mount(
      'variant="outlined"',
      '<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>',
    );
    expect(el.shadowRoot?.querySelector('table.gen')).toBeNull();
    expect(el.shadowRoot?.querySelector('slot:not([name])')).toBeTruthy();
  });

  it('sorts generated rows client-side', async () => {
    const rows = JSON.stringify([
      ['b', '2'],
      ['a', '1'],
      ['c', '3'],
    ]);
    const el = await mount(
      `columns="Name,Val" rows='${rows}' sortable sort-column="0" sort-direction="asc"`,
    );
    const cells = [...el.shadowRoot!.querySelectorAll('tbody td')].map((n) =>
      n.textContent?.trim(),
    );
    expect(cells[0]).toBe('a');
    expect(cells[2]).toBe('b');
  });

  it('paginates generated rows', async () => {
    const rows = JSON.stringify(
      Array.from({ length: 25 }, (_, i) => [`r${i}`, String(i)]),
    );
    const el = await mount(`columns="Name,N" rows='${rows}' page-size="10" page="2"`);
    await el.updateComplete;
    const tr = el.shadowRoot!.querySelectorAll('tbody tr:not(.virt-spacer)');
    expect(tr.length).toBe(10);
    expect(el.shadowRoot!.querySelector('.pager')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('.pager-page.current')?.textContent?.trim()).toBe(
      '2',
    );
  });

  it('selects multiple rows and exposes selectedIndices', async () => {
    const rows = JSON.stringify([
      ['a', '1'],
      ['b', '2'],
      ['c', '3'],
    ]);
    const el = await mount(`columns="Name,Val" rows='${rows}' select="multiple"`);
    await el.updateComplete;
    el.setSelectedIndices([0, 2]);
    await el.updateComplete;
    expect(el.selectedIndices).toEqual([0, 2]);
    expect(el.shadowRoot!.querySelectorAll('tr[aria-selected="true"]').length).toBe(2);
  });

  it('renders Material sort and pager icons as glyphs, not letters', async () => {
    const rows = JSON.stringify(
      Array.from({ length: 12 }, (_, i) => [`r${i}`, String(i)]),
    );
    const el = await mount(
      `columns="Name,N" rows='${rows}' sortable page-size="5" align="start,end"`,
    );
    const sort = el.shadowRoot!.querySelector('.sort-icon');
    expect(sort?.getAttribute('data-k3-icon')).toBe('arrow_upward');
    expect(sort?.textContent?.trim() ?? '').toBe('');
    const pager = el.shadowRoot!.querySelector('.pager-nav [data-k3-icon]');
    expect(pager?.getAttribute('data-k3-icon')).toBe('first_page');
    expect(pager?.textContent?.trim() ?? '').toBe('');
  });

  it('accepts a plain frame and labelled row selection', async () => {
    const el = await mount(
      `variant="plain" columns="Invoice,Amount" rows='[["INV-2208","1280.00"]]' select="multiple" align="start,end"`,
    );
    expect(el.variant).toBe('plain');
    expect(el.getAttribute('variant')).toBe('plain');
    const box = el.shadowRoot!.querySelector('tbody k3-checkbox');
    expect(box?.getAttribute('aria-label')).toBe('Select INV-2208');
  });

  it('reflects sticky-header and sticky-cols', async () => {
    const el = await mount(
      `columns="A,B" rows='[["1","2"]]' sticky-header sticky-cols="1"`,
    );
    expect(el.hasAttribute('sticky-header')).toBe(true);
    expect(el.stickyCols).toBe(1);
    expect(el.shadowRoot!.querySelector('th.sticky-col')).toBeTruthy();
  });
});
