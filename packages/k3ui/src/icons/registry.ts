/**
 * SVG icon registry — each 'k3ui/icons/<name>' module registers a path.
 * '<k3-icon name="…">' renders the registered SVG (font ligatures remain optional).
 */

export type IconVariant = 'outlined' | 'rounded' | 'sharp';

export interface IconDefinition {
  name: string;
  variant?: IconVariant;
  /** SVG path 'd' attribute(s) — viewBox 0 0 24 24. */
  path: string | readonly string[];
}

const registry = new Map<string, IconDefinition>();

function keyOf(name: string, variant: IconVariant = 'rounded'): string {
  return `${variant}:${name}`;
}

/** Register (or replace) an icon definition. Side-effect of icon modules. */
export function registerIcon(def: IconDefinition): void {
  const variant = def.variant ?? 'rounded';
  registry.set(keyOf(def.name, variant), { ...def, variant });
}

export function getIcon(
  name: string,
  variant: IconVariant = 'rounded',
): IconDefinition | undefined {
  return (
    registry.get(keyOf(name, variant)) ??
    registry.get(keyOf(name, 'rounded')) ??
    registry.get(keyOf(name, 'outlined'))
  );
}

export function listIcons(): IconDefinition[] {
  return [...registry.values()];
}
