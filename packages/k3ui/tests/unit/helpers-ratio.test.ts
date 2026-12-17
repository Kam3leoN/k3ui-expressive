import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const helpers = fs.readFileSync(
  path.resolve(__dirname, '../../src/tokens/_helpers.scss'),
  'utf8',
);

describe('helpers ratio tokens', () => {
  it('ships landscape defaults plus vertical modifier and portrait aliases', () => {
    for (const token of ['1x1', '4x3', '16x9', '21x9', '32x9']) {
      expect(helpers).toMatch(new RegExp(`\\.k3-ratio-${token}\\b`));
    }
    expect(helpers).toMatch(/\.k3-ratio-vertical/);
    expect(helpers).toMatch(/\.k3-ratio-portrait/);
    for (const alias of ['3x4', '9x16', '9x21', '9x32']) {
      expect(helpers).toMatch(new RegExp(`\\.k3-ratio-${alias}\\b`));
    }
    expect(helpers).toMatch(/\.k3-ratio-fill/);
    expect(helpers).toMatch(/\.k3-ratio-item/);
  });
});
