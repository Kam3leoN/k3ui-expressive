export {
  K3Element,
  FORWARDED_ARIA,
  type Density,
  type ForwardedAria,
} from './k3-element.js';
export {
  TYPEAHEAD_RESET_MS,
  TypeaheadBuffer,
  elementTypeaheadLabel,
  findTypeaheadMatch,
  findTypeaheadIndex,
  handleTypeaheadKeydown,
  isTypeaheadKey,
  typeaheadLabelFromElement,
  type TypeaheadOptions,
  type TypeaheadKeydownOptions,
} from './typeahead.js';
export {
  forwardedAriaBindings,
  readForwardedAria,
  syncInternalsAriaFromHost,
  type ForwardedAriaBindings,
} from './aria-forward.js';
export {
  isNativeControlDisabled,
  disabledLinkTabIndex,
} from './disabled-interactive.js';
export { forcedColorsInteractiveStyles } from './forced-colors-interactive.js';
export {
  INPUT_MASK_PRESETS,
  formatMaskValue,
  normalizeMaskPreset,
  type InputMaskPreset,
} from './input-mask.js';
export {
  subscribeLocaleChange,
  resetLocaleBusForTests,
  type LocaleListener,
} from './locale-bus.js';
export { observeResize } from './shared-resize-observer.js';
export {
  getSoundFx,
  SoundFxController,
  resetSoundFxForTests,
  type SoundFxEvent,
  type SoundFxOptions,
} from './sound-fx.js';
export { hasSlot, hasLightSlot, hasNamedSlot, slotHasContent } from './slots.js';
export { LayerPortal } from './layer-portal.js';
export {
  FLOATING_CHROME_INSET_INLINE_END_VAR,
  FLOATING_CHROME_INSET_INLINE_START_VAR,
  FLOATING_CHROME_PEER_SELECTOR,
  NAV_CHROME_INSET_BLOCK_END_VAR,
  SHELL_TOP_CHROME_H_VAR,
  SHELL_BOTTOM_CHROME_H_VAR,
  isBottomEndFloatingChrome,
  isBottomFloatingChrome,
  measureFloatingChromeInsetInlineEnd,
  measureFloatingChromeInsetInlineStart,
  measureNavChromeInsetBlockEnd,
  syncFloatingChromeInsetInlineEnd,
  syncFloatingChromeInsets,
  syncNavChromeInsetBlockEnd,
  observeFloatingChromeInset,
  type FloatingChromeInsetObserver,
  type FloatingChromeSide,
} from './floating-chrome-inset.js';
export {
  resolveCssLengthPx,
  rootRemPx,
  devicePixelRatioSafe,
  devicePixelSnapPx,
  devicePixelSnapCss,
  watchDevicePixelRatio,
} from './css-length.js';
export {
  emitLifecycle,
  waitForMotion,
  afterFrames,
  afterPaint,
  runOpenClose,
  prefersReducedMotion,
  allowsExpressiveMotion,
  type LifecyclePhase,
  type LifecycleDetail,
} from './lifecycle.js';
export { FocusTrap, tabbableElements } from './focus-trap.js';
export { overlayStack, type OverlayEntry, type OverlayPushOptions } from './overlay-stack.js';
export { yieldToMain } from './yield.js';
export {
  annotateFocusNavResult,
  buildFocusNavLoop,
  deepActiveElement,
  focusComposite,
  focusElement,
  handleFocusNavKey,
  indexInFocusNavLoop,
  indexOfFocusedItem,
  isFocusOnTrigger,
  isFocusWithinHost,
  resolveFocusNavKey,
  type FocusNavKind,
  type FocusNavLoopEntry,
  type FocusNavOptions,
  type FocusNavOrientation,
  type FocusNavResult,
  type FocusNavTriggerPosition,
} from './focus-nav.js';
export { stateLayerStyles } from './state-layer.js';
export { focusRingStyles, focusRingEscapeStyles } from './focus-ring.js';
export { selectionTargetStyles, selectionThumbStateStyles } from './selection-target.js';
export { edgeScrollbarStyles } from './scrollbar.js';
export {
  attachInternals,
  setFormValue,
  runFormSubmitterAction,
  scheduleFormSubmitterAction,
  requestAssociatedFormSubmitOnEnter,
  type FormSubmitterType,
  type FormEnterSubmitOptions,
} from './form-associated.js';
export {
  isToggleControl,
  ariaPressedAttr,
  type ToggleA11yFlags,
} from './toggle-a11y.js';
/* Drag / DnD — import from './drag.js' / './dnd.js' (kept out of the lazy base). */
export { haptic, type HapticNamed, type HapticPattern } from './haptic.js';
/* keyboard / mouse / gestures / media-hotkeys — import from their modules
 * (kept out of the lazy base barrel). */

/* Shared helpers (menus, overlays, pickers, chips, …) */
export { isRtl } from './rtl.js';
export { normalizeLabel } from './text.js';
export {
  highlightMatches,
  highlightMatchesHtml,
  highlightMatchesTemplate,
  normForHighlight,
  type HighlightSegment,
} from './search-highlight.js';
export { createMotionGate, type MotionGate } from './motion-gate.js';
export { runWhenConnected, type ReconnectHost } from './reconnect.js';
export {
  canHoverOpen,
  pathIncludes,
  pathMatches,
} from './pointer.js';
export {
  attachOutsideDismiss,
  type OutsideDismissOptions,
  type OutsideDismissController,
} from './outside-dismiss.js';
export {
  attachHoverOpen,
  type HoverOpenOptions,
  type HoverOpenController,
} from './hover-open.js';
export {
  VIEWPORT_EDGE,
  ANCHOR_GAP,
  MENU_EDGE,
  MENU_GAP,
  MENU_SUBMENU_OVERLAP,
  MENU_MIN_W,
  MENU_MIN_H,
  layoutBoundingRect,
  measureContentBox,
  type ContentSize,
} from './geometry.js';
export {
  placeVerticalDocked,
  applyVerticalDockStyles,
  placeInlineStartEnd,
  computeDockedPosition,
  applyDockedPosition,
  type VerticalDockResult,
  type DockedPositionResult,
  type VerticalDockOpts,
} from './anchored-position.js';
export {
  SURFACE_COMPACT_MQ,
  resolveSurfaceVariant,
  syncResolvedSurface,
  attachDockedFit,
  type SurfaceVariant,
  type ResolvedSurfaceVariant,
  type DockedFitOptions,
  type DockedFitController,
} from './surface-variant.js';
export { resolveIdRef } from './id-ref.js';
export {
  whenTriggered,
  pendingCustomElements,
  LAZY_TRIGGERS,
  type LazyTrigger,
  type WhenTriggeredOptions,
} from './lazy.js';
export {
  OVERLAY_SHOW_COMMANDS,
  OVERLAY_HIDE_COMMANDS,
  OVERLAY_TOGGLE_COMMANDS,
  commandFromEvent,
  attachOverlayInvokerCommands,
  installInvokerCommandsPolyfill,
  type InvokerOverlayHost,
} from './invoker-commands.js';
/* Sanitize — import from '../core/sanitize.js' (kept out of the lazy base). */
