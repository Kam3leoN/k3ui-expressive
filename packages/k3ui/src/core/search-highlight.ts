import { html, type TemplateResult } from 'lit';

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Case- and accent-insensitive fold for search highlighting. */
export function normForHighlight(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

export type HighlightSegment = { text: string; match: boolean };

/**
 * Split display text into match / non-match runs for a query substring.
 * Uses normalized folding; slices preserve original string casing.
 */
export function highlightMatches(text: string, query: string): HighlightSegment[] {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const lowerText = normForHighlight(text);
  const lowerQ = normForHighlight(q);
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const rel = lowerText.slice(cursor).indexOf(lowerQ);
    if (rel < 0) {
      segments.push({ text: text.slice(cursor), match: false });
      break;
    }
    const idx = cursor + rel;
    if (idx > cursor) segments.push({ text: text.slice(cursor, idx), match: false });
    segments.push({ text: text.slice(idx, idx + q.length), match: true });
    cursor = idx + q.length;
  }
  return segments.length ? segments : [{ text, match: false }];
}

/** Safe HTML with &lt;mark&gt; around each query hit (escaped elsewhere). */
export function highlightMatchesHtml(
  text: string,
  query: string,
  markClass = 'k3-search-mark',
): string {
  const cls = markClass ? ` class="${markClass}"` : '';
  return highlightMatches(text, query)
    .map((s) =>
      s.match ? `<mark${cls}>${escapeHtml(s.text)}</mark>` : escapeHtml(s.text),
    )
    .join('');
}

/** Lit template parts for in-shadow rendering. */
export function highlightMatchesTemplate(text: string, query: string): TemplateResult {
  return html`${highlightMatches(text, query).map((s) =>
    s.match ? html`<mark class="k3-search-mark">${s.text}</mark>` : s.text,
  )}`;
}