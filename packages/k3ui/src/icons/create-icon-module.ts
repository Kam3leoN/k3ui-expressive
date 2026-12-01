import { registerIcon, type IconDefinition, type IconVariant } from './registry.js';

/** Factory used by generated / hand-written per-icon modules. */
export function defineIcon(
  name: string,
  path: string | readonly string[],
  variant: IconVariant = 'rounded',
): IconDefinition {
  const def: IconDefinition = { name, path, variant };
  registerIcon(def);
  return def;
}
