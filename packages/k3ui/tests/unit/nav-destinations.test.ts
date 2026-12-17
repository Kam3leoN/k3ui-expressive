import { describe, expect, it } from 'vitest';
import {
  NAV_DESTINATIONS,
  NAV_BAR_DESTINATIONS,
  START_HUB_PAGES,
  COMPONENTS_OVERVIEW_PAGE,
  destinationForPage,
  isStartHubPage,
  navDestinationsForProduct,
  navDestinationsForShell,
} from '../../playground/nav-destinations.js';

describe('nav destinations — unified catalog', () => {
  it('keeps Pack off the primary rail (hub leaf only)', () => {
    expect(NAV_DESTINATIONS.find((d) => d.id === 'pack')).toBeUndefined();
    expect(START_HUB_PAGES.some((p) => p.id === 'pack')).toBe(true);
    expect(navDestinationsForProduct('k3ui').map((d) => d.id)).not.toContain('pack');
    expect(navDestinationsForProduct('k3ux').map((d) => d.id)).not.toContain('pack');
  });

  it('lists rail destinations including Layout + Helpers', () => {
    const ids = [
      'quick-start',
      'components',
      'layout',
      'helpers',
      'utilities',
      'animations',
      'styles',
    ];
    expect(navDestinationsForProduct('k3ui').map((d) => d.id)).toEqual(ids);
    expect(navDestinationsForProduct('k3ux').map((d) => d.id)).toEqual(ids);
    expect(navDestinationsForProduct().map((d) => d.id)).toEqual(ids);
    expect(navDestinationsForShell('rail').map((d) => d.id)).toEqual(ids);
    expect(NAV_DESTINATIONS.find((d) => d.id === 'quick-start')?.href).toBe('');
  });

  it('arms Layout / Helpers for their catalog pages', () => {
    expect(destinationForPage('grid', () => 'Layout')?.id).toBe('layout');
    expect(destinationForPage('z-index', () => 'Layout')?.id).toBe('layout');
    expect(destinationForPage('helpers', () => 'Helpers')?.id).toBe('helpers');
  });

  it('replaces Utilities with Actions on the compact nav-bar', () => {
    const ids = ['quick-start', 'components', 'animations', 'styles', 'actions'];
    expect(NAV_BAR_DESTINATIONS.map((d) => d.id)).toEqual(ids);
    expect(navDestinationsForShell('bar').map((d) => d.id)).toEqual(ids);
    expect(NAV_BAR_DESTINATIONS.find((d) => d.id === 'actions')?.icon).toBe('more_horiz');
    expect(NAV_BAR_DESTINATIONS.find((d) => d.id === 'actions')?.labelKey).toBe(
      'playground.nav.actions',
    );
  });

  it('exposes Démarrage hub leaves: Accueil · Quick Start · Pack · Showcase · Symbols · Sponsors', () => {
    expect(START_HUB_PAGES.map((p) => p.id)).toEqual([
      'home',
      'quick-start',
      'pack',
      'showcase',
      'material-symbols',
      'sponsors',
    ]);
    /* Gap before meta pages (Symbols · Sponsors); Showcase stays with Pack */
    expect(START_HUB_PAGES.find((p) => p.id === 'showcase')?.dividerBefore).toBeUndefined();
    expect(START_HUB_PAGES.find((p) => p.id === 'material-symbols')?.dividerBefore).toBe(
      true,
    );
    expect(START_HUB_PAGES.find((p) => p.id === 'showcase')?.icon).toBe('dashboard');
    expect(isStartHubPage('home')).toBe(true);
    /* Accueil leaf matches pageId home even when URL was historically `#/`. */
    expect(START_HUB_PAGES[0]?.id).toBe('home');
  });

  it('highlights Démarrage for hub pages (home · pack · showcase · sponsors · symbols)', () => {
    expect(destinationForPage('home', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('pack', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-pricing', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-clocks', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-pomodoro', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-calendar', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-todo', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('showcase-alarms', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('sponsors', () => undefined)?.id).toBe('quick-start');
    expect(destinationForPage('material-symbols', () => undefined)?.id).toBe('quick-start');
    expect(isStartHubPage('sponsors')).toBe(true);
    expect(isStartHubPage('buttons')).toBe(false);
  });

  it('arms Composants for Overview hub (#/overview)', () => {
    expect(COMPONENTS_OVERVIEW_PAGE.id).toBe('overview');
    expect(COMPONENTS_OVERVIEW_PAGE.icon).toBe('grid_view');
    expect(destinationForPage('overview', () => undefined)?.id).toBe('components');
    expect(isStartHubPage('overview')).toBe(false);
  });
});
