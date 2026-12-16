import { describe, expect, it } from 'vitest';
import {
  createDrawerLayoutState,
  drawerLayoutAutoMode,
  drawerLayoutResolvedMode,
  reduceDrawerLayout,
} from '../../src/components/navigation/drawer-layout.state.js';

describe('drawer-layout state (adaptive NavigationDrawer)', () => {
  it('auto mode follows window class', () => {
    expect(drawerLayoutAutoMode('compact')).toBe('over');
    expect(drawerLayoutAutoMode('medium')).toBe('push');
    expect(drawerLayoutAutoMode('expanded')).toBe('side');
  });

  it('open / close / toggle sides', () => {
    let s = createDrawerLayoutState();
    s = reduceDrawerLayout(s, { type: 'open', side: 'start' });
    expect(s.startOpened).toBe(true);
    s = reduceDrawerLayout(s, { type: 'toggle', side: 'end' });
    expect(s.endOpened).toBe(true);
    s = reduceDrawerLayout(s, { type: 'close', side: 'start' });
    expect(s.startOpened).toBe(false);
  });

  it('resolves per-side mode override', () => {
    const s = createDrawerLayoutState({
      mode: 'auto',
      windowClass: 'compact',
      startMode: 'side',
    });
    expect(drawerLayoutResolvedMode(s, 'start')).toBe('side');
    expect(drawerLayoutResolvedMode(s, 'end')).toBe('over');
  });
});
