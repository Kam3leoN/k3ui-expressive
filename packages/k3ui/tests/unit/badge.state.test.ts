import { describe, expect, it } from 'vitest';
import {
  badgeIsVisible,
  badgeSizeKind,
  createBadgeState,
  formatBadgeStateLabel,
  reduceBadge,
} from '../../src/components/feedback/badge.state.js';

describe('badge state (Compose Badge / BadgedBox)', () => {
  it('formats overflow as max+', () => {
    expect(formatBadgeStateLabel(1200, 999)).toBe('999+');
    expect(formatBadgeStateLabel(3, 999)).toBe('3');
  });

  it('dot is always visible; zero hidden by default', () => {
    expect(badgeIsVisible(createBadgeState({ dot: true }))).toBe(true);
    expect(badgeIsVisible(createBadgeState({ value: '0' }))).toBe(false);
    expect(badgeIsVisible(createBadgeState({ value: '0', showZero: true }))).toBe(
      true,
    );
  });

  it('size kind follows dot', () => {
    expect(badgeSizeKind({ dot: true })).toBe('dot');
    expect(badgeSizeKind({ dot: false })).toBe('large');
  });

  it('reconfigure updates value', () => {
    const s = createBadgeState();
    expect(
      reduceBadge(s, { type: 'reconfigure', value: '12' }).value,
    ).toBe('12');
  });
});
