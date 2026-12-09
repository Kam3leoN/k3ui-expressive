import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const layoutScss = fs.readFileSync(path.join(root, 'src/tokens/_layout.scss'), 'utf8');
const playgroundCss = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
const cardSetCss = fs.readFileSync(
  path.join(root, 'src/components/containment/card-set.styles.ts'),
  'utf8',
);

describe('M3 window size classes — compact / medium (< 905)', () => {
  it('reflows demo packs below expanded and keeps .k3-demo-cols-fixed opt-out', () => {
    expect(layoutScss).toContain('.k3-demo-cols-fixed');
    expect(layoutScss).toMatch(
      /@media \(max-width:\s*599\.98px\)[\s\S]*?\.k3-demo-cols-2:not\(\.k3-demo-cols-fixed\)/,
    );
    expect(layoutScss).toMatch(
      /@media \(min-width:\s*600px\) and \(max-width:\s*904\.98px\)[\s\S]*?\.k3-demo-cols-3:not\(\.k3-demo-cols-fixed\)/,
    );
    /* Odd last item of cols-3 fills the medium row */
    expect(layoutScss).toContain(
      '.k3-demo-cols-3:not(.k3-demo-cols-fixed) > :last-child:nth-child(odd)',
    );
  });

  it('caps authored 12-track spans and clears offsets below 905', () => {
    expect(layoutScss).toMatch(
      /@media \(max-width:\s*599\.98px\)[\s\S]*?\.k3-col-span-12[\s\S]*?grid-column-end:\s*span 4/,
    );
    expect(layoutScss).toMatch(
      /@media \(min-width:\s*600px\) and \(max-width:\s*904\.98px\)[\s\S]*?\.k3-col-span-12[\s\S]*?grid-column-end:\s*span 8/,
    );
    expect(layoutScss).toMatch(
      /@media \(max-width:\s*904\.98px\)[\s\S]*?\.k3-col-start-12[\s\S]*?grid-column-start:\s*auto/,
    );
  });

  it('stacks split heroes and fluidizes demo stages below expanded', () => {
    expect(playgroundCss).toMatch(
      /@media \(max-width:\s*904\.98px\)[\s\S]*?#page-buttons[\s\S]*?\.doc-hero--split\.special/,
    );
    expect(playgroundCss).toMatch(
      /@media \(max-width:\s*904\.98px\)[\s\S]*?\.demo-case-stage[\s\S]*?min-width:\s*0/,
    );
    /* Doc pill tabs scroll only in LTR below expanded */
    expect(playgroundCss).toContain(
      'k3-tabs.doc-page-tabs:dir(ltr)::part(tablist)',
    );
  });

  it('keeps connected button option rows nowrap (no phone scrollbar regression)', () => {
    expect(playgroundCss).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group,\s*#page-navigation-drawer,\s*#page-toolbar,\s*\[data-doc-m3-auto\]\) \.btn-live-opts::part\(container\)[\s\S]*?flex-wrap:\s*nowrap/,
    );
    expect(playgroundCss).toMatch(
      /@media \(max-width:\s*599\.98px\)[\s\S]*?\.btn-live-opts[\s\S]*?align-self:\s*safe center/,
    );
  });

  it('reflows connected card-set columns on compact / medium', () => {
    expect(cardSetCss).toMatch(
      /@media \(max-width:\s*599\.98px\)[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/,
    );
    expect(cardSetCss).toMatch(
      /@media \(min-width:\s*600px\) and \(max-width:\s*904\.98px\)[\s\S]*?repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
    );
  });

  it('documents pack / offset reflow in EN + FR blurbs', () => {
    const en = JSON.parse(
      fs.readFileSync(path.join(root, 'playground/i18n/en.json'), 'utf8'),
    ) as Record<string, string>;
    const fr = JSON.parse(
      fs.readFileSync(path.join(root, 'playground/i18n/fr.json'), 'utf8'),
    ) as Record<string, string>;
    expect(en['doc.grid.section.packs.blurb']).toMatch(/k3-demo-cols-fixed/);
    expect(fr['doc.grid.section.packs.blurb']).toMatch(/k3-demo-cols-fixed/);
    expect(en['doc.grid.section.offsets.blurb']).toMatch(/905/);
    expect(fr['doc.grid.section.offsets.blurb']).toMatch(/905/);
  });
});
