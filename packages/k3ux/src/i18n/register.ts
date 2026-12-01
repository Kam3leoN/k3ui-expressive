/**
 * Register k3ux runtime catalogs into the peer `k3ui` i18n bus.
 * Safe to call multiple times — catalogs are merged once per process.
 */
import { i18n } from 'k3ui';
import en from './locales/en.json';
import fr from './locales/fr.json';

let registered = false;

export function registerK3uxMessages(): void {
  if (registered) return;
  registered = true;
  i18n.registerMessages('en', en as Record<string, string>);
  i18n.registerMessages('fr', fr as Record<string, string>);
}

registerK3uxMessages();
