import { describe, it, expect } from 'vitest';
import {
  highlightMatches,
  highlightMatchesHtml,
  normForHighlight,
} from '../../src/core/search-highlight.js';

describe('search-highlight', () => {
  it('normForHighlight folds accents', () => {
    expect(normForHighlight('Café')).toBe('cafe');
  });

  it('highlightMatches marks query substring', () => {
    const parts = highlightMatches('Hello World', 'wor');
    expect(parts.some((p) => p.match && p.text === 'Wor')).toBe(true);
  });

  it('highlightMatchesHtml escapes markup and wraps hits', () => {
    const html = highlightMatchesHtml('<img>', 'img');
    expect(html).toContain('<mark class="k3-search-mark">img</mark>');
    expect(html).not.toContain('<img>');
    const safe = highlightMatchesHtml('Plain text', 'text');
    expect(safe).toBe('Plain <mark class="k3-search-mark">text</mark>');
  });
});