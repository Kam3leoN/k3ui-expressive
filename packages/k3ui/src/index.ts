/*
 * Full bundle entry ('k3ui' → dist/k3ui.js): the shared API from base.ts plus
 * the exports that statically pull component code. For on-demand loading use
 * 'k3ui/lazy' (src/lazy.ts) — same API without these extras.
 */
import { bootstrapGlobal } from './base.js';

export * from './base.js';
export {
  gestures,
  detectGesture,
  phase,
  tap,
  longPress,
  swipe,
  pan,
  rotate,
  scale,
  repeat,
  sequence,
  defineGestureElements,
} from './core/gestures/index.js';
export {
  keyboard,
  attachKeyboard,
  bindChord,
  bindChords,
  normalizeKey,
  parseChord,
  matchChord,
  chordId,
} from './core/keyboard.js';
export {
  mouse,
  attachMouse,
  normalizeMouseButton,
  buttonsFromBitfield,
} from './core/mouse.js';
export { bindMediaHotkeys } from './core/media-hotkeys.js';
export {
  attachDrag,
  setAxisTranslate,
  animateAxisTranslate,
  clearAxisTranslate,
  shouldDismissDrag,
  resolveSheetAnchorSnap,
  resolveDismissThresholdPx,
  M3_DISMISS_POSITION_DP,
  M3_DISMISS_VELOCITY,
  type DragAxis,
  type DragDetail,
  type DragOptions,
  type DragController,
  type DragSettleMode,
  type SheetDragAnchor,
} from './core/drag.js';
export {
  sanitizeHTML,
  sanitizeHTMLDetailed,
  sanitizeSVG,
  type SanitizeOptions,
  type SanitizeResult,
  type SanitizeSVGOptions,
} from './core/sanitize.js';
export {
  dnd,
  attachSortable,
  attachDraggable,
  attachDroppable,
  getActiveDndPayload,
  type DndPayload,
  type SortableOptions,
  type SortableDetail,
  type SortableReorderDetail,
  type SortableController,
  type DraggableOptions,
  type DraggableController,
  type DroppableOptions,
  type DroppableDetail,
  type DroppableController,
} from './core/dnd.js';
export {
  GAP_DP,
  LINEAR_WAVE_AMP,
  LINEAR_WAVE_LEN,
  STOP_DP,
  drawFlatBar,
  drawOscillationBars,
  drawStop,
  drawWavyBar,
  indicatorAmplitudeFactor,
} from './components/feedback/progress-draw.js';
export {
  loadWaveformPeaks,
  oscillationBarCount,
  resamplePeaks,
} from './components/media/waveform-pcm.js';
export {
  SLIDER_HANDLE_GAP,
  SLIDER_HANDLE_GAP_PRESSED,
  SLIDER_HANDLE_WIDTH_PRESSED,
} from './components/inputs/slider-tokens.js';
export {
  attachTextMarquee,
  type TextMarqueeHandle,
} from './components/feedback/text-marquee.js';
export {
  LANGUAGE_MANIFEST,
  syntax,
  type K3Syntax,
  type SyntaxLanguagePack,
  type SyntaxLanguageInfo,
} from './syntax/index.js';
export type { CodeBlockTheme } from './components/containment/codeblock.js';
export {
  DEFAULT_MOOD_LEGEND,
  DEFAULT_MOOD_YEARS,
  defaultMoodYears,
  MOOD_ORDER,
  type MoodEntry,
  type MoodId,
  type MoodMeta,
} from './components/pickers/mood-calendar.types.js';
export { generateDemoYear, countByMood } from './components/pickers/mood-calendar.demo-data.js';
export {
  M2_PALETTES,
  M2_PALETTE_NAMES,
  M2_TONES,
  m2PaletteCssVar,
  m2PaletteHex,
  m2PaletteVar,
  type M2PaletteName,
  type M2Tone,
} from './theme/m2-palettes.js';
export {
  fluidTokens,
  restPose,
  restShape,
  shapeSpring,
  targetStretch,
  leanFor,
  clampStretch,
  poseTransform,
  readFluidTokens,
  isFluidMotionActive,
  attachFluidPress,
  FluidPressController,
  type FluidTokens,
  type FluidPose,
  type FluidShape,
  type FluidPressHandle,
  morphSize,
} from './motion/index.js';
export {
  SpringAnimatable,
  SPRING_MAX_SETTLE_MS,
  springLinearEasing,
  springMotion,
  springSettleMs,
  springValueAt,
  springVelocityAt,
  type SpringLinearEasing,
  type SpringLinearEasingOptions,
  type SpringMotionState,
  type SpringSettleOptions,
} from './motion/spring-physics.js';
export {
  CoverflowSpecs,
  coverflowOffset,
  coverflowPose,
  type CoverflowGeometry,
  type CoverflowPose,
} from './components/containment/coverflow.specs.js';
export type { K3Lazy } from './components/feedback/lazy.js';
export {
  LazySpecs,
  LAZY_FALLBACKS,
  type LazyFallback,
  type LazyState,
} from './components/feedback/lazy.specs.js';
export {
  MATERIAL_SHAPE_NAMES,
  MATERIAL_SHAPE_SVG,
  materialShapeSvg,
  morphMaterialShapes,
  animateMaterialShapeMorph,
  type MaterialShapeName,
} from './shapes/index.js';
export {
  resolveSnackbarDuration,
  snackbarShouldStack,
  SNACKBAR_DURATION_MS,
  SNACKBAR_STACK_ACTION_DP,
  type SnackbarDuration,
  type SnackbarPosition,
  type SnackbarEdge,
  type SnackbarMode,
  type SnackbarVariant,
} from './components/feedback/snackbar.js';
export {
  K3Coverflow,
  type CoverflowMode,
  type CoverflowOrientation,
  type CoverflowEffect,
} from './components/containment/coverflow.js';
export { K3CoverflowItem } from './components/containment/coverflow-item.js';

bootstrapGlobal();
