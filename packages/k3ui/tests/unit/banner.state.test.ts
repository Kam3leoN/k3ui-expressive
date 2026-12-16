import { describe, expect, it } from 'vitest';
import {
  bannerCanDismiss,
  createBannerState,
  reduceBanner,
} from '../../src/components/feedback/banner.state.js';

describe('banner state (m3 banners — no Compose Banner.kt)', () => {
  it('show → entering → open', () => {
    let s = createBannerState();
    s = reduceBanner(s, { type: 'show' });
    expect(s.phase).toBe('entering');
    s = reduceBanner(s, { type: 'entered' });
    expect(s.phase).toBe('open');
  });

  it('dismiss only when dismissible and open', () => {
    const closed = createBannerState({ dismissible: true, phase: 'idle' });
    expect(bannerCanDismiss(closed)).toBe(false);
    let s = createBannerState({ dismissible: true, phase: 'open' });
    expect(bannerCanDismiss(s)).toBe(true);
    s = reduceBanner(s, { type: 'dismiss' });
    expect(s.phase).toBe('leaving');
    s = reduceBanner(s, { type: 'leave-done' });
    expect(s.phase).toBe('idle');
  });
});
