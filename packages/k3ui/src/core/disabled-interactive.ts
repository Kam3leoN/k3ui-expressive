/**
 * `disabled-interactive` — disabled controls stay focusable (explain why disabled).
 * Activation stays blocked; tabindex 0 when disabled + interactive.
 */

export function isNativeControlDisabled(disabled: boolean, disabledInteractive: boolean): boolean {
  return disabled && !disabledInteractive;
}

/** tabindex for link-styled controls when disabled. */
export function disabledLinkTabIndex(
  disabled: boolean,
  disabledInteractive: boolean,
): number | undefined {
  if (!disabled) return undefined;
  return disabledInteractive ? 0 : -1;
}