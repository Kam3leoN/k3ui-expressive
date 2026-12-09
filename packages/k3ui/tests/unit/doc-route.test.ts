import { describe, expect, it } from 'vitest';
import {
  docRouteHash,
  isDocPageTab,
  parseDocRoute,
} from '../../playground/doc-route.js';

describe('parseDocRoute', () => {
  it('resolves bare buttons to overview tab', () => {
    expect(parseDocRoute('buttons')).toEqual({ pageId: 'buttons', tab: 'overview' });
  });

  it('keeps specs / guidelines / accessibility tabs', () => {
    expect(parseDocRoute('buttons/specs')).toEqual({ pageId: 'buttons', tab: 'specs' });
    expect(parseDocRoute('buttons/guidelines')).toEqual({ pageId: 'buttons', tab: 'guidelines' });
    expect(parseDocRoute('buttons/accessibility')).toEqual({
      pageId: 'buttons',
      tab: 'accessibility',
    });
  });

  it('aliases develop → specs', () => {
    expect(parseDocRoute('buttons/develop')).toEqual({ pageId: 'buttons', tab: 'specs' });
    expect(parseDocRoute('button/develop')).toEqual({ pageId: 'buttons', tab: 'specs' });
  });

  it('aliases button → buttons with overview', () => {
    expect(parseDocRoute('button')).toEqual({ pageId: 'buttons', tab: 'overview' });
  });

  it('ignores unknown tab segments', () => {
    expect(parseDocRoute('buttons/nope')).toEqual({ pageId: 'buttons', tab: 'overview' });
  });

  it('leaves non-tabbed pages without a tab', () => {
    expect(parseDocRoute('home')).toEqual({ pageId: 'home', tab: null });
    expect(parseDocRoute('material-symbols')).toEqual({ pageId: 'material-symbols', tab: null });
  });

  it('gives generated M3 shell pages (ripple…) an overview tab', () => {
    expect(parseDocRoute('ripple')).toEqual({ pageId: 'ripple', tab: 'overview' });
    expect(parseDocRoute('ripple/specs')).toEqual({ pageId: 'ripple', tab: 'specs' });
  });

  it('buttons-grid allows full md3 tabs including guidelines', () => {
    expect(parseDocRoute('buttons-grid/specs')).toEqual({
      pageId: 'buttons-grid',
      tab: 'specs',
    });
    expect(parseDocRoute('buttons-grid/accessibility')).toEqual({
      pageId: 'buttons-grid',
      tab: 'accessibility',
    });
    expect(parseDocRoute('buttons-grid/guidelines')).toEqual({
      pageId: 'buttons-grid',
      tab: 'guidelines',
    });
  });
});

describe('docRouteHash', () => {
  it('omits overview segment', () => {
    expect(docRouteHash('buttons', 'overview')).toBe('#/buttons');
    expect(docRouteHash('buttons', null)).toBe('#/buttons');
  });

  it('encodes specs / guidelines / accessibility', () => {
    expect(docRouteHash('buttons', 'specs')).toBe('#/buttons/specs');
    expect(docRouteHash('buttons', 'guidelines')).toBe('#/buttons/guidelines');
    expect(docRouteHash('buttons', 'accessibility')).toBe('#/buttons/accessibility');
  });

  it('encodes guidelines for buttons-grid', () => {
    expect(docRouteHash('buttons-grid', 'specs')).toBe('#/buttons-grid/specs');
    expect(docRouteHash('buttons-grid', 'guidelines')).toBe('#/buttons-grid/guidelines');
  });
});

describe('isDocPageTab', () => {
  it('accepts the four m3 tabs', () => {
    expect(isDocPageTab('overview')).toBe(true);
    expect(isDocPageTab('specs')).toBe(true);
    expect(isDocPageTab('guidelines')).toBe(true);
    expect(isDocPageTab('accessibility')).toBe(true);
    expect(isDocPageTab('develop')).toBe(false);
  });
});
