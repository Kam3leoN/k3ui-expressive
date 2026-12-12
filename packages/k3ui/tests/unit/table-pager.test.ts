import { describe, expect, it } from 'vitest';
import {
  TABLE_PAGER_ELLIPSIS,
  buildTablePagerPages,
} from '../../src/components/containment/table-pager.js';

describe('buildTablePagerPages', () => {
  it('lists every page when total is short', () => {
    expect(buildTablePagerPages(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('inserts ellipsis for long ranges', () => {
    expect(buildTablePagerPages(10, 20)).toEqual([
      1,
      TABLE_PAGER_ELLIPSIS,
      9,
      10,
      11,
      TABLE_PAGER_ELLIPSIS,
      20,
    ]);
  });
});
