import { afterEach, describe, expect, it } from 'vitest';
import {
  SHELL_HOME_TITLE_KEY,
  shellPageTitleKey,
  syncShellAppBarTitle,
} from '../../playground/shell-appbar-title.js';

const STRINGS: Record<string, string> = {
  'playground.rail.home': 'Home',
  'doc.app-bar.title': 'App bars',
  'doc.color-roles.title': 'Color roles',
};
const deps = {
  titleKeyFor: (id: string) => (id === 'app-bar' ? 'doc.app-bar.title' : undefined),
  t: (key: string) => STRINGS[key] ?? key,
};

function mount(): void {
  document.body.innerHTML = `
    <span id="shell-page-title" data-i18n="playground.rail.home">Home</span>
    <section class="comp-page" data-page="color-roles"><h1 data-i18n="doc.color-roles.title">Color roles</h1></section>
    <section class="comp-page" data-page="lab"><h1>Lab page</h1></section>`;
}

describe('docs app bar subtitle = visited page', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('home → Home, catalogued page → its title key, else the page <h1> key', () => {
    mount();
    expect(shellPageTitleKey('home', deps)).toBe(SHELL_HOME_TITLE_KEY);
    expect(shellPageTitleKey('app-bar', deps)).toBe('doc.app-bar.title');
    expect(shellPageTitleKey('color-roles', deps)).toBe('doc.color-roles.title');
    expect(shellPageTitleKey('lab', deps)).toBeNull();
  });

  it('writes the localized title and keeps the key for the next locale switch', () => {
    mount();
    const el = document.getElementById('shell-page-title')!;
    syncShellAppBarTitle('app-bar', deps);
    expect(el.textContent).toBe('App bars');
    expect(el.getAttribute('data-i18n')).toBe('doc.app-bar.title');

    syncShellAppBarTitle('color-roles', deps);
    expect(el.textContent).toBe('Color roles');

    /* No key anywhere: plain <h1> text, and no stale key left behind. */
    syncShellAppBarTitle('lab', deps);
    expect(el.textContent).toBe('Lab page');
    expect(el.hasAttribute('data-i18n')).toBe(false);

    syncShellAppBarTitle('home', deps);
    expect(el.textContent).toBe('Home');
    expect(el.getAttribute('data-i18n')).toBe('playground.rail.home');
  });
});
