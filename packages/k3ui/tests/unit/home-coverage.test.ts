import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');

describe('home coverage card (removed)', () => {
  it('does not ship #home-coverage on the home page', () => {
    const html = readFileSync(resolve(root, 'playground/index.html'), 'utf8');
    expect(html).not.toContain('id="home-coverage"');
    expect(html).not.toContain('home-coverage__card');
    expect(html).not.toMatch(/data-i18n="playground\.home\.coverage\.title"/);
  });

});