import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'playground/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'playground/playground.css'), 'utf8');
const shellSrc = fs.readFileSync(path.join(root, 'playground/doc-buttons-shell.ts'), 'utf8');
const en = JSON.parse(fs.readFileSync(path.join(root, 'playground/i18n/en.json'), 'utf8')) as Record<
  string,
  string
>;
const fr = JSON.parse(fs.readFileSync(path.join(root, 'playground/i18n/fr.json'), 'utf8')) as Record<
  string,
  string
>;

function heroMarkup(): string {
  return html.slice(
    html.indexOf('id="btn-overview-intro"'),
    html.indexOf('id="buttons-tabs-sentinel"'),
  );
}

describe('buttons overview — m3.material.io feature highlights', () => {
  it('ships sparkle feature list + m3 copy keys', () => {
    expect(html).toContain('class="doc-feature-list"');
    expect(html).toContain('data-k3-icon="flare"');
    for (const key of [
      'doc.button.overview.b1',
      'doc.button.overview.b2',
      'doc.button.overview.b3',
      'doc.button.overview.b4',
      'doc.button.overview.b5',
      'doc.button.overview.b6',
    ]) {
      expect(html).toContain(`data-i18n-html="${key}"`);
      expect(en[key]).toBeTruthy();
      expect(fr[key]).toBeTruthy();
    }
    expect(en['doc.button.overview.b1']).toContain('<strong>default</strong>');
    expect(en['doc.button.overview.b1']).toContain('<strong>toggle</strong>');
    expect(fr['doc.button.overview.b1']).toContain('par défaut');
    expect(fr['doc.button.overview.b1']).toContain('à bascule');
    expect(fr['doc.button.overview.b3']).toContain('en relief');
    expect(fr['doc.button.overview.b5']).toContain('ronde');
    expect(fr['doc.button.overview.b6']).toContain('casse de phrase');
    expect(en['doc.button.overview.b3']).toMatch(
      /<strong>elevated<\/strong>.*<strong>filled<\/strong>.*<strong>tonal<\/strong>/,
    );
    expect(en['doc.button.intro']).toBe('Buttons prompt most actions in a UI.');
    const head = heroMarkup();
    expect(head).toContain('doc-hero--split');
    expect(head).toContain('doc-hero__copy special');
    expect(head).toContain('doc-hero__stage');
    expect(head).not.toContain('comp-category');
    expect(head).toMatch(/<h1[^>]*data-i18n="doc.button.title"/);
  });

  it('keeps feature list denser than a body-large stack', () => {
    expect(css).toMatch(
      /\.doc-feature-list\s*\{[\s\S]*?gap:\s*var\(--k3-sys-spacing-space100/,
    );
  });

  it('hero stage is a 24rem surface-container-low card (filled md + tonal xl)', () => {
    expect(css).toMatch(/--btn-hero-pane-min:\s*24rem/);
    expect(css).toMatch(
      /#btn-hero-theme[\s\S]*?background:\s*var\(--k3-sys-color-surface-container-low\)/,
    );
    const head = heroMarkup();
    expect(head).not.toMatch(/variant="elevated"/);
    expect(head).toMatch(/variant="filled"[^>]*size="md"[^>]*shape="square"/);
    expect(head).toMatch(/variant="tonal"[^>]*size="xl"/);
    expect(en['doc.button.hero.sample.filled']).toBe('Save');
    expect(fr['doc.button.hero.sample.filled']).toBe('Enregistrer');
    expect(en['doc.button.hero.sample.tonal']).toBe('Follow');
    expect(fr['doc.button.hero.sample.tonal']).toBe('Suivre');
  });

  it('shows color options as a live playground (m3 order chips)', () => {
    const overview = html.slice(
      html.indexOf('data-buttons-tab="overview"'),
      html.indexOf('id="btn-overview-size"'),
    );
    expect(overview).toContain('data-btn-live="variant"');
    expect(overview).toContain('data-btn-live-target');
    expect(overview).toContain('demo-frame--live');
    const elevatedAt = overview.indexOf('data-variant="elevated"');
    const filledAt = overview.indexOf('data-variant="filled"');
    const tonalAt = overview.indexOf('data-variant="tonal"');
    const outlinedAt = overview.indexOf('data-variant="outlined"');
    const textAt = overview.indexOf('data-variant="text"');
    expect(elevatedAt).toBeGreaterThan(-1);
    expect(elevatedAt).toBeLessThan(filledAt);
    expect(filledAt).toBeLessThan(tonalAt);
    expect(tonalAt).toBeLessThan(outlinedAt);
    expect(outlinedAt).toBeLessThan(textAt);

    expect(en['doc.button.guide.elevated']).toBe('Elevated button');
    expect(en['doc.button.guide.tonal']).toBe('Filled tonal button');
    expect(fr['doc.button.guide.tonal']).toBe('Bouton ton sur ton');
    expect(fr['doc.button.option.variant.desc']).toMatch(/[Ee]n relief.*rempli.*ton sur ton/);
    expect(fr['doc.button.states.blurb']).toMatch(/^Désactivé/);
    expect(fr['doc.button.state.disabled']).toBe('désactivé');
    expect(fr['doc.button.state.selected']).toBe('sélectionné');
    expect(fr['playground.btn.elevated']).toBe('En relief');
    expect(fr['playground.btn.tonal']).toBe('Ton sur ton');
  });

  it('styles the feature list with spark tokens', () => {
    expect(css).toMatch(/\.doc-feature-list\s*\{/);
    expect(css).toMatch(/\.doc-feature-list__spark\s*\{/);
  });

  it('sizes all-tab section titles like m3 display-large (h2/h3 + API tables)', () => {
    expect(css).toMatch(
      /#page-buttons \[data-buttons-tab\] \.section-head\.sub > h2[\s\S]*?display-large-size/,
    );
    expect(css).toMatch(
      /#page-buttons \[data-buttons-tab\] \.section-head\.sub > h3/,
    );
    expect(css).toMatch(/#page-buttons \[data-buttons-tab\] \.doc-table-title/);
    expect(css).toMatch(/font-variation-settings:\s*'wght' 475/);
  });

  it('tightens hero H1 tracking and sizes blurb like m3 title-large (~22/30)', () => {
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.doc-hero__copy\.special h1[\s\S]*?letter-spacing:\s*-0\.03em/,
    );
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.doc-hero__copy\.special \.doc-hero__blurb[\s\S]*?title-large-size[\s\S]*?1\.875rem/,
    );
  });

  it('uses m3 tab icons and airy themed demo frames', () => {
    expect(html).toMatch(
      /id="buttons-doc-tabs"[\s\S]*?icons="info,style,design_services,accessibility_new"/,
    );
    expect(html).toContain('doc.button.tab.specs');
    expect(html).toContain('doc.button.tab.guidelines');
    expect(html).toContain('data-buttons-tab="specs"');
    expect(html).toContain('data-buttons-tab="guidelines"');
    expect(css).toMatch(/\.demo-frame__theme-toggle/);
    expect(css).toMatch(
      /#page-buttons \[data-buttons-tab='overview'\] \.demo-frame--cases[\s\S]*?min-height:\s*16rem/,
    );
    expect(en['doc.button.demo.theme.dark']).toBeTruthy();
    expect(fr['doc.button.demo.theme.dark']).toBeTruthy();
    expect(en['doc.button.tab.specs']).toBe('Specs');
    expect(fr['doc.button.tab.specs']).toBe('Spécifications');
  });

  it('presents size as a live playground (single target + XS–XL chips)', () => {
    const size = html.slice(
      html.indexOf('id="btn-overview-size"'),
      html.indexOf('id="btn-overview-padding"'),
    );
    expect(size).toContain('data-btn-live="size"');
    expect(size).toContain('id="btn-overview-size-stage"');
    expect(size).toContain('demo-frame--live');
    expect(size).toContain('data-btn-live-target');
    expect(size).toContain('data-size="xs"');
    expect(size).toContain('data-size="sm"');
    expect(size).toContain('data-size="xl"');
    expect(size).toContain('playground.size.dp.xs');
    expect(size).toContain('data-k3-icon="edit"');
    expect(size).not.toContain('shape="square"');
    expect(size).not.toContain('equal-width');
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.btn-live-opts::part\(container\)[\s\S]*?flex-wrap:\s*nowrap/,
    );
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.btn-live-opts\s*\{[\s\S]*?overflow:\s*visible/,
    );
    expect(css).not.toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.btn-live-opts[\s\S]{0,120}?overflow-x:\s*auto/,
    );
  });

  it('documents SM padding 24dp baseline vs 16dp recommended (live)', () => {
    const pad = html.slice(
      html.indexOf('id="btn-overview-padding"'),
      html.indexOf('id="btn-overview-shape"'),
    );
    expect(pad).toContain('data-btn-live="padding"');
    expect(pad).toContain('data-pad="24"');
    expect(pad).toContain('data-pad="16"');
    expect(pad).toContain('doc.button.padding.sample.24');
    expect(pad).toContain('doc.button.padding.sample.16');
    expect(en['doc.button.option.padding']).toBe('Padding');
    expect(fr['doc.button.option.padding']).toBe('Espacement');
    expect(fr['doc.button.padding.guide.24']).toBe('24dp · base de référence');
    expect(fr['doc.button.padding.guide.16']).toBe('16dp · recommandé');
    expect(en['doc.button.option.padding.16']).toMatch(/16dp/);
    expect(en['doc.button.option.padding.24']).toMatch(/24dp/);
    expect(fr['doc.button.option.padding.16']).toMatch(/16dp/);
    expect(fr['doc.button.option.padding.24']).toMatch(/24dp/);
  });

  it('opens Specs with m3-style Variants availability table (no demos)', () => {
    const specs = html.slice(
      html.indexOf('data-buttons-tab="specs"'),
      html.indexOf('data-buttons-tab="guidelines"'),
    );
    const variants = specs.slice(
      specs.indexOf('id="btn-specs-variants"'),
      specs.indexOf('data-doc-mount="specs"'),
    );
    expect(specs.indexOf('id="btn-specs-variants"')).toBeLessThan(
      specs.indexOf('data-doc-mount="specs"'),
    );
    expect(specs).toContain('doc-m3-table');
    expect(variants).not.toContain('demo-frame--cases');
    expect(specs).toContain('doc.button.specs.row.toggle');
    expect(specs).toContain('id="btn-specs-configurations"');
    expect(specs).toContain('id="btn-develop-measurements"');
    expect(specs).toContain('doc.button.measurements.corners.title');
    expect(specs).toContain('id="btn-specs-color-matrix"');
    expect(specs).toContain('id="btn-specs-baseline"');
    expect(specs).not.toContain('btn-develop-gaps');
    expect(specs.match(/doc-m3-table/g)?.length).toBeGreaterThanOrEqual(3);
    expect(specs).not.toMatch(/md3\.io/i);
    expect(specs).not.toMatch(/React|Vue|Svelte|Solid/);
    expect(en['doc.button.gaps.title']).toBeUndefined();
    expect(fr['doc.button.colorMatrix.title']).toBe('Couleur');
    expect(en['doc.button.baseline.set.common']).toBe('Common');
    expect(fr['doc.button.a11yLabs.title']).toBe('Labs');
    /* States live playground — loading + progress chips */
    expect(html).toContain('data-btn-live="state"');
    expect(html).toContain('data-state="loading"');
    expect(html).toContain('data-state="progress"');
    expect(en['doc.button.state.loading']).toBe('loading');
    expect(fr['doc.button.state.loading']).toBe('chargement');
    /* Size col = chip badge only (no · 32 duplication) */
    expect(specs).toMatch(/<code[^>]*>XS<\/code>/);
    expect(specs).not.toContain('playground.size.dp.xs');
    expect(specs).toMatch(/<code[^>]*>32dp<\/code>/);
    expect(en['doc.button.specs.available']).toBe('Available');
    expect(fr['doc.button.specs.available']).toBe('Disponible');
    /* Convention A badges — SM (default), not “Small” / S */
    expect(en['doc.button.specs.cfg.size.sm']).toBe('SM (default)');
    expect(fr['doc.button.specs.cfg.size.sm']).toBe('SM (défaut)');
    expect(en['doc.button.specs.cfg.size.sm']).not.toMatch(/^Small\b/i);
    expect(specs).toMatch(/>XS<\/code>[\s\S]*?>MD<\/code>[\s\S]*?>LG<\/code>[\s\S]*?>XL<\/code>/);
    expect(specs).toContain('doc-m3-chip--ok');
    expect(specs).toContain('doc-m3-chip--na');
    expect(fr['doc.button.specs.row.toggle']).toBe('Bascule (sélection)');
    expect(css).toMatch(/\.doc-m3-table-wrap[\s\S]*?extra-large/);
    expect(css).toMatch(/\.doc-m3-table thead th[\s\S]*?surface-container-low/);
    expect(css).toMatch(
      /\.doc-m3-table tbody th[\s\S]*?padding-block:\s*var\(--k3-sys-spacing-space100/,
    );
    expect(css).toMatch(/\.doc-m3-table th[\s\S]*?overflow-wrap:\s*anywhere/);
    /* Narrow table frames: break-word so columns don't squash to 1 glyph */
    expect(css).toMatch(
      /@container doc-m3-table-wrap \(max-width:\s*900px\)[\s\S]*?overflow-wrap:\s*break-word/,
    );
    expect(css).toMatch(
      /\.doc-m3-table tfoot th[\s\S]*?surface-container-low/,
    );
    expect(css).toMatch(/doc-m3-chip--ok[\s\S]*?success-container/);
    expect(css).toMatch(/doc-m3-chip--na[\s\S]*?error-container/);
    expect(css).toMatch(/btn-color-swatch/);
    expect(css).toMatch(/btn-touch-overlay-on/);
    expect(css).toMatch(
      /#page-buttons \[data-buttons-tab='specs'\][\s\S]*?gap:\s*var\(--k3-sys-spacing-space800/,
    );
    expect(css).toMatch(
      /#page-buttons \[data-buttons-tab='specs'\] \.doc-tables[\s\S]*?gap:\s*var\(--k3-sys-spacing-space800/,
    );
  });

  it('ships accessibility labs for SR · 48dp · forced-colors', () => {
    expect(html).toContain('id="btn-a11y-labs"');
    expect(html).toContain('id="btn-a11y-touch-overlay"');
    expect(html).toContain('id="btn-a11y-forced-colors"');
    expect(html).toContain('doc.button.a11yLabs.sr.title');
    expect(en['doc.button.a11yLabs.touch.toggle']).toMatch(/48/);
    expect(en['doc.button.a11yLabs.gaps.xs']).toMatch(/48/);
    expect(fr['doc.button.a11yLabs.gaps.xs']).toMatch(/48/);
  });

  it('ships M3 Guidelines + Accessibility parity sections (live + do/don’t)', () => {
    expect(html).toContain('id="btn-guidelines-toggle"');
    expect(html).toContain('id="btn-guidelines-hierarchy"');
    expect(html).toContain('id="btn-guide-hierarchy-stage"');
    expect(html).toContain('id="btn-guidelines-icon"');
    expect(html).toContain('id="btn-guidelines-width"');
    expect(html).toContain('id="btn-guidelines-styles"');
    expect(html).toContain('doc-gd-card--do');
    expect(html).toContain('doc-gd-card--dont');
    expect(html).toContain('doc-gd-bar--do');
    expect(html).toContain('doc-gd-bar--dont');
    expect(html).toMatch(
      /id="btn-guidelines-toggle"[\s\S]*?<ol class="variant-guide"/,
    );
    expect(html).toMatch(
      /id="btn-guidelines-hierarchy"[\s\S]*?<ol class="variant-guide"/,
    );
    expect(en['doc.button.guidelines.hierarchy.guide.1']).toMatch(/Filled/);
    expect(fr['doc.button.guidelines.hierarchy.guide.2']).toMatch(/secondaire/);
    expect(fr['doc.button.guidelines.hierarchy.guide.4']).toMatch(/niveau le plus bas/);
    expect(css).toMatch(/\.doc-gd-card \.demo-frame[\s\S]*?border-end-start-radius:\s*0/);
    expect(css).toContain("k3-button[selected] [slot='icon'].ms");
    expect(html).toContain('id="btn-a11y-intro"');
    expect(html).toContain('id="btn-a11y-keyboard"');
    expect(html).toContain('id="btn-a11y-keyboard-stage"');
    expect(html).toContain('id="btn-a11y-focus"');
    expect(html).toContain('id="btn-a11y-motion"');
    expect(html).toContain('id="btn-a11y-a11y"');
    expect(html).toContain('id="btn-a11y-contrast"');
    expect(html).toContain('id="btn-a11y-text-scale"');
    expect(html).toContain('id="btn-a11y-rapid"');
    expect(html).toContain('id="btn-a11y-labeling"');
    expect(html).toContain('btn-a11y-keyboard-row');
    expect(en['doc.button.a11yKeyboard.act.tab']).toMatch(/enabled/i);
    expect(fr['doc.button.a11yKeyboard.sample.delete']).toBe('Supprimer');
    expect(en['doc.button.guidelines.toggle.title']).toBe('Toggle');
    expect(fr['doc.button.a11yContrast.title']).toMatch(/[Cc]ontraste/);
    expect(shellSrc).toContain('wireButtonsGuidelinesLive');
  });

  it('keeps shape and toggle as separate live playgrounds', () => {
    const shape = html.slice(
      html.indexOf('id="btn-overview-shape"'),
      html.indexOf('id="btn-overview-icon"'),
    );
    const toggle = html.slice(
      html.indexOf('id="btn-overview-toggle"'),
      html.indexOf('id="btn-overview-state"'),
    );
    expect(shape).toContain('data-btn-live="shape"');
    expect(shape).toContain('shape="round"');
    expect(shape).toContain('data-shape="square"');
    expect(shape).toMatch(/size="md"/);
    expect(shape).not.toMatch(/\stoggle[\s>]/);
    expect(shape).not.toContain('playground.btn.toggle');
    expect(toggle).toContain('data-btn-live="toggle"');
    expect(toggle).toMatch(/<k3-button[^>]*\stoggle/);
    expect(toggle).toMatch(/size="md"/);
    expect(toggle).toContain('data-shape="round"');
    expect(toggle).toContain('data-shape="square"');
    expect(toggle).toContain('doc.button.guide.toggle.round');
    expect(toggle).toContain('doc.button.guide.toggle.square');
    expect(toggle.match(/data-btn-live-target/g)?.length).toBe(1);
    expect(toggle.match(/data-btn-live-opt/g)?.length).toBe(2);
    expect(en['doc.button.guide.toggle.round']).toBe('Round selected square');
    expect(en['doc.button.guide.toggle.square']).toBe('Square selected round');
    expect(fr['doc.button.guide.toggle.round']).toBe('Ronde sélection carrée');
    expect(fr['doc.button.guide.toggle.square']).toBe('Carrée sélection ronde');
    expect(fr['doc.button.option.icon']).toBe('Icône');
    expect(fr['doc.button.option.shape']).toBe('Forme');
    expect(fr['doc.button.option.size']).toBe('Taille');
    expect(fr['doc.button.option.toggle']).toBe('Bascule');
    expect(fr['doc.button.guide.icon.none']).toBe('Label sans icône');
    expect(fr['doc.button.guide.icon.leading']).toBe('Icône avant label');
    expect(fr['doc.button.guide.icon.trailing']).toBe('Icône après label');
    expect(en['doc.button.guide.icon.none']).toBe('Label, no icon');
    expect(en['doc.button.guide.icon.leading']).toBe('Icon before label');
    expect(en['doc.button.guide.icon.trailing']).toBe('Icon after label');
    expect(en['doc.button.option.icon.desc']).toMatch(/trailing-icon/);
    expect(css).toMatch(
      /:is\(#page-buttons,\s*#page-buttons-grid,\s*#page-buttons-group\) \.demo-frame--live/,
    );
  });

  it('wires overview live playground module from the buttons shell', () => {
    const shell = fs.readFileSync(
      path.join(root, 'playground/doc-buttons-shell.ts'),
      'utf8',
    );
    const live = fs.readFileSync(
      path.join(root, 'playground/doc-buttons-overview-live.ts'),
      'utf8',
    );
    expect(shell).toContain('wireButtonsOverviewLive');
    expect(live).toContain('export function wireButtonsOverviewLive');
    expect(html).toContain('data-btn-live="state"');
    expect(html).toContain('data-btn-live="icon"');
  });
});
