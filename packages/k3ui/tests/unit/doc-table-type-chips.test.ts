import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  chipLabelsForCell,
  createDocTable,
  formatChipLabel,
  parseStringLiteralUnion,
} from '../../playground/doc-tables.js';

const css = fs.readFileSync(
  path.resolve(__dirname, '../../playground/playground.css'),
  'utf8',
);

describe('doc table type chips', () => {
  it('parses pure string-literal unions', () => {
    expect(parseStringLiteralUnion("'filled'|'tonal'|'elevated'|'outlined'|'text'")).toEqual([
      'filled',
      'tonal',
      'elevated',
      'outlined',
      'text',
    ]);
    expect(parseStringLiteralUnion("''")).toEqual(["''"]);
    expect(parseStringLiteralUnion('boolean')).toBeNull();
  });

  it('chips every technical value like material-web.dev', () => {
    expect(chipLabelsForCell('boolean')).toEqual(['boolean']);
    expect(chipLabelsForCell('string')).toEqual(['string']);
    expect(chipLabelsForCell('false')).toEqual(['false']);
    expect(chipLabelsForCell("''")).toEqual(["''"]);
    expect(chipLabelsForCell('filled')).toEqual(['filled']);
    expect(chipLabelsForCell("'submit'")).toEqual(['submit']);
    expect(formatChipLabel("'submit'")).toBe('submit');
    expect(chipLabelsForCell("'button'|'submit'|'reset'")).toEqual(['button', 'submit', 'reset']);
  });

  it('renders Name / Type / Default as chips; Description stays prose', () => {
    const el = createDocTable({
      id: 'properties',
      title: 'Properties',
      columns: 'Name, Type, Default, Description',
      rows: [
        ['variant', "'filled'|'tonal'|'elevated'|'outlined'|'text'", 'filled', 'Visual style'],
        ['toggle', 'boolean', 'false', 'Click flips selected'],
        ['name', 'string', "''", 'Submitter name'],
        ['type', "'button'|'submit'|'reset'", 'button', 'Form-associated'],
      ],
    });
    expect(el.querySelector('.doc-table-title')?.getAttribute('data-i18n')).toBe(
      'doc.section.properties',
    );
    const rows = el.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(4);

    /* Name chip */
    expect(rows[0].querySelector('th code')?.textContent).toBe('variant');

    const variantType = [
      ...rows[0].querySelectorAll('td')[0].querySelectorAll('.doc-m3-table__chips code'),
    ].map((c) => c.textContent);
    expect(variantType).toEqual(['filled', 'tonal', 'elevated', 'outlined', 'text']);
    expect(rows[0].querySelectorAll('td')[1].querySelector('code')?.textContent).toBe('filled');
    expect(rows[0].querySelectorAll('td')[2].textContent).toBe('Visual style');
    expect(rows[0].querySelectorAll('td')[2].querySelector('code')).toBeNull();

    expect(rows[1].querySelectorAll('td')[0].querySelector('code')?.textContent).toBe('boolean');
    expect(rows[1].querySelectorAll('td')[1].querySelector('code')?.textContent).toBe('false');
    expect(rows[2].querySelectorAll('td')[0].querySelector('code')?.textContent).toBe('string');
    expect(rows[2].querySelectorAll('td')[1].querySelector('code')?.textContent).toBe("''");
    expect(rows[3].querySelectorAll('td')[1].querySelector('code')?.textContent).toBe('button');
    expect(rows[3].children).toHaveLength(4);
  });

  it('scopes JetBrains Mono to API .doc-table tables', () => {
    expect(css).toMatch(
      /\.doc-table \.doc-m3-table[\s\S]*?JetBrains Mono/,
    );
  });

  it('uses one compact font-size for table + chips (13px)', () => {
    expect(css).toMatch(/--doc-m3-table-font-size:\s*0\.8125rem/);
    expect(css).toMatch(/\.doc-m3-table code[\s\S]*?font-size:\s*1em/);
  });
});
