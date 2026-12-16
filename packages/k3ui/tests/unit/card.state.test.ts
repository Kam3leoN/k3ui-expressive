import { describe, expect, it } from 'vitest';
import {
  cardCanActivate,
  cardCanDismiss,
  createCardState,
  reduceCard,
} from '../../src/components/containment/card.state.js';

describe('card state (Compose Card)', () => {
  it('blocks activate when not interactive or disabled', () => {
    expect(cardCanActivate({ interactive: true, disabled: false })).toBe(true);
    expect(cardCanActivate({ interactive: false, disabled: false })).toBe(false);
    expect(cardCanActivate({ interactive: true, disabled: true })).toBe(false);
  });

  it('allows dismiss only when dismissible and enabled', () => {
    expect(cardCanDismiss({ dismissible: true, disabled: false })).toBe(true);
    expect(cardCanDismiss({ dismissible: false, disabled: false })).toBe(false);
    expect(cardCanDismiss({ dismissible: true, disabled: true })).toBe(false);
  });

  it.each([
    [{ type: 'press-start' } as const, 'pressed'],
    [{ type: 'press-end' } as const, 'idle'],
  ])('%o → phase %s', (event, phase) => {
    let s = createCardState({ interactive: true });
    if (event.type === 'press-end') {
      s = reduceCard(s, { type: 'press-start' });
    }
    expect(reduceCard(s, event).phase).toBe(phase);
  });

  it('ignores press when not interactive', () => {
    const s = createCardState({ interactive: false });
    expect(reduceCard(s, { type: 'press-start' }).phase).toBe('idle');
  });
});
