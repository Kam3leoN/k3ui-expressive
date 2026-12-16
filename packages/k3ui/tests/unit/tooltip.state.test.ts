import { describe, expect, it } from 'vitest';
import {
  TOOLTIP_DURATION_MS,
  createTooltipState,
  reduceTooltip,
  tooltipUsesTimeout,
} from '../../src/components/feedback/tooltip.state.js';

describe('tooltip state (Compose TooltipState)', () => {
  it('matches Compose TooltipDuration', () => {
    expect(TOOLTIP_DURATION_MS).toBe(1500);
  });

  it('show / dismiss', () => {
    let s = createTooltipState();
    s = reduceTooltip(s, { type: 'show' });
    expect(s.phase).toBe('visible');
    expect(tooltipUsesTimeout(s)).toBe(true);
    s = reduceTooltip(s, { type: 'dismiss' });
    expect(s.phase).toBe('hidden');
  });

  it('timeout ignored when persistent', () => {
    let s = createTooltipState({ persistent: true, phase: 'visible' });
    expect(tooltipUsesTimeout(s)).toBe(false);
    expect(reduceTooltip(s, { type: 'timeout' }).phase).toBe('visible');
  });

  it('timeout hides non-persistent', () => {
    const s = createTooltipState({ phase: 'visible', persistent: false });
    expect(reduceTooltip(s, { type: 'timeout' }).phase).toBe('hidden');
  });

  it('ignores show when disabled', () => {
    const s = createTooltipState({ disabled: true });
    expect(reduceTooltip(s, { type: 'show' }).phase).toBe('hidden');
  });
});
