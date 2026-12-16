import { html, nothing, svg } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { K3Element, prefersReducedMotion } from '../../core/index.js';
import { MATERIAL_SHAPE_SVG } from '../../shapes/material-shapes-svg.js';
import { hostReset } from '../_shared.js';
import {
  ORB_FACE_CUE_ICON,
  ORB_FACE_EYES,
  ORB_FACE_FOLLOWS_POINTER,
} from './orb-face/orb-face.data.js';
import { OrbFaceGaze } from './orb-face/orb-face.gaze.js';
import {
  ORB_FACE_POSES,
  OrbFaceSpecs,
  type OrbFaceOutcome,
  type OrbFacePose,
} from './orb-face/orb-face.specs.js';
import {
  ORB_FACE_FLAT_LINE,
  speechTrace,
  syntheticSpeech,
} from './orb-face/orb-face.speech.js';
import { orbFaceStyles } from './orb-face/orb-face.styles.js';
import { createOrbFaceTurn, type OrbFaceTurnHandle } from './orb-face/orb-face.turn.js';

export type { OrbFaceOutcome, OrbFacePose, OrbFaceEyeShape } from './orb-face/orb-face.specs.js';
export { ORB_FACE_POSES, OrbFaceSpecs } from './orb-face/orb-face.specs.js';
export { createOrbFaceTurn, type OrbFaceTurnHandle } from './orb-face/orb-face.turn.js';

const SPEECH_FPS = 30;
const SPEECH_SAMPLES = 512;

/**
 * Animated agent face — flat Cookie9Sided body, expressive eyes, pointer gaze
 * and a speech-waveform cue. Purely decorative; drive `pose` from your chat /
 * tool loop.
 *
 * ```html
 * <k3-orb-face pose="listening" size="128"></k3-orb-face>
 * ```
 *
 * @fires k3-orb-face-pose — `{ pose }` when the pose attribute changes
 */
export class K3OrbFace extends K3Element {
  static override styles = [hostReset, orbFaceStyles];

  /** Diameter in CSS pixels (clamped to specs min/max when set via attribute). */
  @property({ type: Number }) size: number = OrbFaceSpecs.size;

  /** Agent pose — drives eye shape, body motion and cue bubble. */
  @property({ reflect: true }) pose: OrbFacePose = OrbFaceSpecs.pose;

  /** Follow the mouse with the eyes (fine pointer only). */
  @property({ type: Boolean }) gaze: boolean = OrbFaceSpecs.gaze;

  @state() private wavePath = ORB_FACE_FLAT_LINE;

  @query('.wave-path') private wavePathEl?: SVGPathElement;

  private gazeCtl = new OrbFaceGaze();
  private turn: OrbFaceTurnHandle | null = null;
  private speechRaf = 0;
  private speechLast = Number.NEGATIVE_INFINITY;
  private speechSamples = new Float32Array(SPEECH_SAMPLES);
  private speechStart = 0;
  private reduceMql: MediaQueryList | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', OrbFaceSpecs.accessibility.role);
    if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-hidden')) {
      this.setAttribute('aria-hidden', 'true');
    }
    this.style.setProperty('--k3-orb-face-size', `${this.clampSize(this.size)}px`);
    this.reduceMql = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduceMql.addEventListener('change', this.onReduceChange);
    void this.updateComplete.then(() => {
      if (!this.isConnected) return;
      this.syncGaze();
      this.syncSpeech();
    });
  }

  override disconnectedCallback(): void {
    this.reduceMql?.removeEventListener('change', this.onReduceChange);
    this.reduceMql = null;
    this.gazeCtl.stop();
    this.stopSpeech();
    this.turn?.stop();
    this.turn = null;
    super.disconnectedCallback();
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('size')) {
      this.style.setProperty(
        '--k3-orb-face-size',
        `${this.clampSize(this.size)}px`,
      );
    }
    if (changed.has('pose')) {
      if (!ORB_FACE_POSES.includes(this.pose)) this.pose = 'idle';
      this.emit('k3-orb-face-pose', { pose: this.pose });
      this.syncGaze();
      this.syncSpeech();
    }
    if (changed.has('gaze')) {
      this.syncGaze();
    }
  }

  /** Scripted listening → thinking → speaking → outcome → idle. */
  playTurn(outcome?: OrbFaceOutcome): void {
    if (!this.turn) {
      this.turn = createOrbFaceTurn((pose) => {
        this.pose = pose ?? 'idle';
      });
    }
    this.turn.play(outcome);
  }

  stopTurn(): void {
    this.turn?.stop();
    this.pose = 'idle';
  }

  private clampSize(n: number): number {
    const v = Number.isFinite(n) ? n : OrbFaceSpecs.size;
    return Math.max(
      OrbFaceSpecs.minSize,
      Math.min(OrbFaceSpecs.maxSize, Math.round(v)),
    );
  }

  private get reduced(): boolean {
    return prefersReducedMotion() || !!this.reduceMql?.matches;
  }

  private onReduceChange = (): void => {
    this.syncGaze();
    this.syncSpeech();
    this.requestUpdate();
  };

  private syncGaze(): void {
    const active =
      this.gaze &&
      !this.reduced &&
      ORB_FACE_FOLLOWS_POINTER.has(this.pose) &&
      this.isConnected;
    if (!active) {
      this.gazeCtl.stop();
      return;
    }
    const strength = this.pose === 'speaking' ? 0.68 : 1;
    /* Write --gaze-* on the host so SVG eyes inherit; aim from host box. */
    this.gazeCtl.start(this, strength);
    this.gazeCtl.setStrength(strength);
  }

  private syncSpeech(): void {
    if (this.pose !== 'speaking') {
      this.stopSpeech();
      this.wavePath = ORB_FACE_FLAT_LINE;
      this.wavePathEl?.setAttribute('d', ORB_FACE_FLAT_LINE);
      return;
    }
    if (this.reduced) {
      this.stopSpeech();
      this.wavePath = ORB_FACE_FLAT_LINE;
      return;
    }
    this.startSpeech();
  }

  private startSpeech(): void {
    if (this.speechRaf) return;
    this.speechStart = performance.now();
    this.speechLast = Number.NEGATIVE_INFINITY;
    const tick = (now: number) => {
      if (now - this.speechLast >= 1000 / SPEECH_FPS) {
        this.speechLast = now;
        syntheticSpeech(this.speechSamples, (now - this.speechStart) / 1000);
        const d = speechTrace(this.speechSamples);
        this.wavePath = d;
        this.wavePathEl?.setAttribute('d', d);
      }
      this.speechRaf = requestAnimationFrame(tick);
    };
    this.speechRaf = requestAnimationFrame(tick);
  }

  private stopSpeech(): void {
    if (this.speechRaf) cancelAnimationFrame(this.speechRaf);
    this.speechRaf = 0;
  }

  private renderEyes() {
    const [left, right, x, y, spacing] = ORB_FACE_EYES[this.pose];
    const eyes = [left, right].map((height, index) => {
      const center = 50 + (index === 0 ? -spacing : spacing);
      if (this.pose === 'done') {
        return svg`<path
          d=${`M${center - 5} 50 Q${center} 36 ${center + 5} 50`}
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="7"
        />`;
      }
      return svg`<rect
        fill="currentColor"
        height=${height}
        rx="5"
        width="10"
        x=${center - 5}
        y=${48 - height / 2}
      />`;
    });
    return svg`
      <svg class="eyes" part="eyes" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <g class="gaze">
          <g transform=${`translate(${x} ${y})`}>${eyes}</g>
        </g>
      </svg>
    `;
  }

  private renderCue() {
    if (this.pose === 'speaking') {
      return html`
        <span class="cue cue-wave" part="cue" data-tone="speaking" aria-hidden="true">
          <svg viewBox="0 0 52 26" aria-hidden="true" focusable="false">
            <path
              class="wave-path"
              d=${this.wavePath}
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-width="1.65"
            ></path>
          </svg>
        </span>
      `;
    }
    const icon = ORB_FACE_CUE_ICON[this.pose];
    if (!icon) return nothing;
    const tone =
      this.pose === 'done' || this.pose === 'blocked' ? this.pose : 'status';
    return html`
      <span class="cue" part="cue" data-tone=${tone} aria-hidden="true">
        <span
          class="ms notranslate"
          translate="no"
          lang="zxx"
          data-k3-icon=${icon}
        ></span>
      </span>
    `;
  }

  override render() {
    const motion =
      this.pose === 'thinking' || this.pose === 'speaking'
        ? this.pose
        : 'idle';
    const label = this.getAttribute('aria-label');

    return html`
      <span
        class="face"
        part="face"
        data-pose=${this.pose}
        aria-hidden=${label ? nothing : 'true'}
      >
        ${keyed(
          this.pose,
          html`
            <span class="acting" part="acting" data-pose=${this.pose}>
              <span class="orb" part="orb" data-motion=${motion}>
                <svg class="shape-defs" aria-hidden="true" focusable="false">
                  <defs>
                    <clipPath
                      id="k3-orb-face-cookie"
                      clipPathUnits="objectBoundingBox"
                    >
                      <path d=${MATERIAL_SHAPE_SVG.Cookie9Sided}></path>
                    </clipPath>
                  </defs>
                </svg>
                <span class="body" part="body"></span>
              </span>
              ${this.renderEyes()}
            </span>
          `,
        )}
        ${this.renderCue()}
      </span>
    `;
  }
}

export default K3OrbFace;

if (!customElements.get('k3-orb-face')) {
  customElements.define('k3-orb-face', K3OrbFace);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-orb-face': K3OrbFace;
  }
}
