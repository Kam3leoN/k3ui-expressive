/*
 * UX entry (`@kam3leon/k3ui/ux` → dist/ux.js): animations, charts, masonry,
 * QR, extras formerly published as `@kam3leon/k3ux`. Kept out of the main
 * `k3ui.js` budget — use lazy catalog via K3UI.init({ components: 'auto' })
 * when you only need custom elements on demand.
 */
import { mergeUxCatalog } from './registry/merge-ux.js';

mergeUxCatalog();

/* Vendor drop-in: define every UX CE (shared catalog is a separate JS realm
 * from dist/k3ui.js, so auto-register alone is not enough). */
import './components/animation/confetti.js';
import './components/animation/snow.js';
import './components/animation/firework.js';
import './components/animation/sparkle-mouse.js';
import './components/animation/orb-face.js';
import './components/animation/text-bounce.js';
import './components/animation/text-scramble.js';
import './components/animation/icons-burst.js';
import './components/animation/halftone.js';
import './components/animation/parallax.js';
import './components/animation/parallax/parallax-slide.js';
import './components/animation/cards/holo-card.js';
import './components/animation/cards/scratch-card.js';
import './components/animation/cards/lenticular-card.js';
import './components/animation/cards/photo-stack.js';
import './components/animation/cards/swipe-deck.js';
import './components/feedback/countdown.js';
import './components/feedback/marquee.js';
import './components/feedback/sound-fx.js';
import './components/media/qr-code.js';
import './components/charts/chart.js';
import './components/inputs/rating.js';
import './components/inputs/thumbs.js';
import './components/inputs/signature.js';
import './components/pickers/scroll-picker.js';
import './components/containment/masonry.js';
import './components/containment/iso-filter.js';

export {
  ConfettiCannon,
  ConfettiPresets,
  ConfettiSpecs,
  firePreset,
  fireRain,
  rain,
  shapeFromPath,
  shapeFromText,
  type ConfettiFireOptions,
  type ConfettiPresetId,
  type ConfettiRainOptions,
} from './components/animation/confetti.js';
export {
  K3Snow,
  SnowEngine,
  SnowSpecs,
  resolveSnowColor,
  SNOW_COLOR_FALLBACK,
  type SnowEngineOptions,
} from './components/animation/snow.js';
export {
  K3SparkleMouse,
  SparkleEngine,
  SparkleMouseSpecs,
  intensityFactor,
  parseSparkleColors,
  resolveSparkleColors,
  type SparkleEngineOptions,
} from './components/animation/sparkle-mouse.js';
export {
  K3Firework,
  FireworksEngine,
  FireworkSpecs,
  resolveFireworkZIndex,
  FIREWORK_SOUND_FILES,
  FIREWORK_SOUND_LOCAL_BASE_URL,
  FIREWORK_SOUND_REMOTE_BASE_URL,
  getFireworkSoundRemoteSources,
  type FireworkLayer,
  type FireworkSoundSourceMap,
  type FireworksConfig,
  type FireworksOptions,
  type Quality,
  type SequenceOptions,
  type SequenceSalvo,
  type ShellTypeName,
  type SkyLighting,
  type SoundMode,
} from './components/animation/firework.js';
/** Exact v1 MP3 samples (~300 kB) — separate from the synth-default CE. */
export {
  FIREWORK_SOUND_SOURCES_BASE64,
  getFireworkSoundSources,
  getFireworkSoundSourcesWithFallback,
} from './components/animation/firework/firework-audio.js';
export {
  K3OrbFace,
  OrbFaceSpecs,
  ORB_FACE_POSES,
  createOrbFaceTurn,
  type OrbFaceEyeShape,
  type OrbFaceOutcome,
  type OrbFacePose,
  type OrbFaceTurnHandle,
} from './components/animation/orb-face.js';
export { K3TextBounce, TextBounceSpecs } from './components/animation/text-bounce.js';
export {
  K3TextScramble,
  TextScrambleSpecs,
  SCRAMBLE_CHAR_PRESETS,
  type ScrambleCharPreset,
  type ScrambleFrom,
} from './components/animation/text-scramble.js';
export {
  K3IconsBurst,
  IconsBurstSpecs,
  type IconsBurstTrigger,
  type IconsBurstIcon,
} from './components/animation/icons-burst.js';
export { K3Halftone, HalftoneSpecs, type HalftoneTone } from './components/animation/halftone.js';
export {
  K3Parallax,
  K3ParallaxSlide,
  ParallaxSpecs,
  type ParallaxSlideState,
} from './components/animation/parallax.js';
export {
  K3HoloCard,
  HoloCardSpecs,
  type HoloCardEffect,
} from './components/animation/cards/holo-card.js';
export {
  K3ScratchCard,
  ScratchCardSpecs,
  type ScratchType,
  type ScratchMetal,
} from './components/animation/cards/scratch-card.js';
export {
  K3LenticularCard,
  LenticularCardSpecs,
  type LenticularAxis,
} from './components/animation/cards/lenticular-card.js';
export {
  K3PhotoStack,
  PhotoStackSpecs,
  parsePhotoStackPhotos,
  type PhotoStackPhoto,
} from './components/animation/cards/photo-stack.js';
export {
  K3SwipeDeck,
  SwipeDeckSpecs,
  parseSwipeDeckItems,
  parseSwipeDeckLabels,
  resolveRotationFactor,
  resolveStackOffset,
  resolveStackSize,
  resolveSwipeThreshold,
  type SwipeDeckItem,
  type SwipeDeckLabels,
  type SwipeDirection,
} from './components/animation/cards/swipe-deck.js';
export {
  getSoundFx,
  SoundFxController,
  SoundFxSpecs,
  resetSoundFxForTests,
  type SoundFxEvent,
  type SoundFxOptions,
} from './components/feedback/sound-fx.js';
export {
  QrCodeSpecs,
  encodeQr,
  QrCapacityError,
  qrDetectMode,
  qrByteCapacity,
  renderQr,
  renderQrSvg,
  contrastRatio,
  QR_DOT_STYLES,
  QR_EYE_FRAME_STYLES,
  QR_EYE_BALL_STYLES,
  QR_FRAME_STYLES,
  QR_FRAME_FONTS,
  QR_LOGO_ICONS,
  type QrEcc,
  type QrMatrix,
  type QrMode,
  type QrEncodeOptions,
  type QrDotStyle,
  type QrEyeFrameStyle,
  type QrEyeBallStyle,
  type QrGradient,
  type QrFrameStyle,
  type QrFrameFont,
  type QrLogoIcon,
  type QrRenderOptions,
  type QrCodeSize,
  type QrExportFormat,
  type QrRenderDetail,
  type QrDownloadDetail,
  type QrExportOptions,
} from './components/media/qr-code.js';
export {
  QR_CONTENT_TYPES,
  buildQrPayload,
  emptyQrPayloads,
  validateQrPayload,
  normalizeUrl,
  normalizePhone,
  type QrContentType,
  type QrPayloadMap,
  type QrFieldError,
  type QrFieldErrors,
  type QrWifiEncryption,
} from './components/media/qr-code.payload.js';
export type { K3QrCode } from './components/media/qr-code.js';
export { K3Chart, ChartSpecs, type K3ChartType } from './components/charts/chart.js';
export {
  ensureChartEngine,
  ensureChartJsRegistered,
  Chart as ChartEngine,
  Chart as ChartJs,
  type ChartConfiguration,
  type ChartData,
  type ChartOptions,
  type ChartType,
} from './components/charts/chart.register.js';
export { buildDefaultOptions, mergeChartOptions } from './components/charts/chart.theme.js';
export { K3Masonry, MasonrySpecs } from './components/containment/masonry.js';
export {
  packMasonryItems,
  type MasonryPackOptions,
} from './components/containment/masonry-pack.js';
export {
  K3IsoFilter,
  IsoFilterSpecs,
  type IsoFilterLayout,
} from './components/containment/iso-filter.js';
export {
  K3Countdown,
  CountdownSpecs,
  formatCountdownTime,
  msToCountdownTime,
  parseCountdownFormat,
} from './components/feedback/countdown.js';
export { K3Marquee, MarqueeSpecs } from './components/feedback/marquee.js';
export {
  K3Rating,
  RatingSpecs,
  type RatingColor,
  type RatingSize,
} from './components/inputs/rating.js';
export {
  K3Thumbs,
  ThumbsSpecs,
  formatThumbsCount,
  type ThumbsSize,
  type ThumbsVote,
} from './components/inputs/thumbs.js';
export { K3Signature, SignatureSpecs } from './components/inputs/signature.js';
export { K3ScrollPicker, ScrollPickerSpecs } from './components/pickers/scroll-picker.js';
