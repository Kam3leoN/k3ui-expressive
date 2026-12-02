import { html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { K3Element, prefersReducedMotion } from 'k3ui';
import { hostReset } from '../_shared.js';
import {
  MusicToggleSpecs,
  clampMusicProgress,
  resolveMusicToggleBars,
  resolveMusicToggleSize,
} from './music-toggle.specs.js';
import { musicToggleStyles } from './music-toggle.styles.js';

export {
  MusicToggleSpecs,
  clampMusicProgress,
  resolveMusicToggleBars,
  resolveMusicToggleSize,
} from './music-toggle.specs.js';

/**
 * Compact music control — disc cover, progress ring, play/pause, waveform.
 *
 * ```html
 * <k3-music-toggle
 *   title="Night Drive"
 *   artist="K3"
 *   cover="/art.jpg"
 *   src="/track.mp3"
 * ></k3-music-toggle>
 * ```
 *
 * @fires k3-playing-change — `{ playing }`
 * @fires k3-seek — `{ progress }` (0–1)
 */
export class K3MusicToggle extends K3Element {
  static override styles = [hostReset, musicToggleStyles];

  @property({ type: Boolean, reflect: true }) playing: boolean = MusicToggleSpecs.defaultPlaying;

  @property({ type: Boolean, attribute: 'default-playing' }) defaultPlaying: boolean =
    MusicToggleSpecs.defaultPlaying;

  @property() src = '';
  @property() cover = '';
  @property() title = '';
  @property() artist = '';

  @property({ type: Number }) bars: number = MusicToggleSpecs.defaultBars as number;
  @property({ type: Number }) progress: number = MusicToggleSpecs.defaultProgress as number;
  @property({ type: Number }) size: number = MusicToggleSpecs.defaultSize as number;

  @state() private reduceMotion = false;

  @query('audio') private audioEl?: HTMLAudioElement;

  private seededHeights: number[] = [];
  private reduceMql: MediaQueryList | null = null;
  private didInitPlaying = false;
  private syncingFromAudio = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', MusicToggleSpecs.accessibility.role);
    this.reduceMql = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduceMotion = prefersReducedMotion() || this.reduceMql.matches;
    this.reduceMql.addEventListener('change', this.onReduceChange);
    if (!this.didInitPlaying) {
      this.didInitPlaying = true;
      if (this.defaultPlaying) this.playing = true;
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.reduceMql?.removeEventListener('change', this.onReduceChange);
    const audio = this.audioEl;
    if (audio) {
      audio.pause();
    }
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('bars')) {
      this.bars = resolveMusicToggleBars(this.bars);
      this.ensureBarSeeds();
    }
    if (changed.has('size')) this.size = resolveMusicToggleSize(this.size);
    if (changed.has('progress')) this.progress = clampMusicProgress(this.progress);
  }

  override firstUpdated(): void {
    this.ensureBarSeeds();
    void this.syncAudioPlayback();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('playing') || changed.has('src')) {
      void this.syncAudioPlayback();
    }
    if (changed.has('progress') && !this.syncingFromAudio) {
      this.applyAudioSeek();
    }
  }

  /** Toggle play / pause. */
  toggle(): void {
    this.setPlaying(!this.playing);
  }

  setPlaying(next: boolean): void {
    if (this.playing === next) return;
    this.playing = next;
    this.emit('k3-playing-change', { playing: this.playing });
  }

  seek(progress: number): void {
    const p = clampMusicProgress(progress);
    this.progress = p;
    this.applyAudioSeek();
    this.emit('k3-seek', { progress: p });
  }

  private onReduceChange = (): void => {
    this.reduceMotion = prefersReducedMotion() || !!this.reduceMql?.matches;
  };

  private ensureBarSeeds(): void {
    const n = resolveMusicToggleBars(this.bars);
    if (this.seededHeights.length === n) return;
    this.seededHeights = Array.from({ length: n }, (_, i) => {
      const wave = 0.25 + 0.55 * Math.abs(Math.sin(i * 0.7 + 0.4));
      return Math.round(wave * 100);
    });
  }

  private async syncAudioPlayback(): Promise<void> {
    await this.updateComplete;
    const audio = this.audioEl;
    if (!audio || !this.src) return;
    if (this.playing) {
      try {
        await audio.play();
      } catch {
        this.playing = false;
      }
    } else {
      audio.pause();
    }
  }

  private applyAudioSeek(): void {
    const audio = this.audioEl;
    if (!audio || !this.src || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      return;
    }
    audio.currentTime = clampMusicProgress(this.progress) * audio.duration;
  }

  private onToggle = (): void => {
    this.setPlaying(!this.playing);
  };

  private onSeekClick = (e: MouseEvent): void => {
    const btn = e.currentTarget as HTMLElement;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Angle from top (12 o'clock), clockwise 0→1
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    this.seek(angle / (Math.PI * 2));
  };

  private onAudioTimeUpdate = (): void => {
    const audio = this.audioEl;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    this.syncingFromAudio = true;
    this.progress = clampMusicProgress(audio.currentTime / audio.duration);
    this.syncingFromAudio = false;
  };

  private onAudioEnded = (): void => {
    this.setPlaying(false);
    this.progress = 0;
  };

  private renderGlyph(name: string) {
    return html`
      <span
        class="glyph ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon=${name}
        aria-hidden="true"
      ></span>
    `;
  }

  override render() {
    const size = resolveMusicToggleSize(this.size);
    const bars = resolveMusicToggleBars(this.bars);
    const progress = clampMusicProgress(this.progress);
    const r = 46;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - progress);
    const spinning = this.playing && !this.reduceMotion;
    const label = [this.title, this.artist].filter(Boolean).join(' — ') || 'Music';

    return html`
      <div
        class="player"
        style=${styleMap({ '--k3-music-size': `${size}px` })}
        aria-label=${label}
      >
        <svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="ring-track" cx="50" cy="50" r=${r}></circle>
          <circle
            class="ring-progress"
            cx="50"
            cy="50"
            r=${r}
            stroke-dasharray=${c}
            stroke-dashoffset=${offset}
          ></circle>
        </svg>
        <button
          type="button"
          class="seek"
          aria-label="Seek"
          @click=${this.onSeekClick}
        ></button>
        <div class="disc ${spinning ? 'is-spinning' : ''}" aria-hidden="true">
          ${this.cover
            ? html`<img class="disc-cover" src=${this.cover} alt="" draggable="false" />`
            : html`<div class="disc-fallback"></div>`}
        </div>
        <button
          type="button"
          class="center"
          aria-label=${this.playing ? 'Pause' : 'Play'}
          aria-pressed=${this.playing ? 'true' : 'false'}
          @click=${this.onToggle}
        >
          ${this.renderGlyph(this.playing ? 'pause' : 'play_arrow')}
        </button>
      </div>
      ${this.title || this.artist
        ? html`
            <div class="meta">
              ${this.title ? html`<p class="title">${this.title}</p>` : nothing}
              ${this.artist ? html`<p class="artist">${this.artist}</p>` : nothing}
            </div>
          `
        : nothing}
      <div
        class="wave ${this.playing && !this.reduceMotion ? 'is-playing' : ''}"
        aria-hidden="true"
      >
        ${Array.from({ length: bars }, (_, i) => {
          const h = this.seededHeights[i] ?? 40;
          const delay = `${(i % 8) * 0.07}s`;
          return html`
            <span
              class="bar"
              style=${styleMap({
                height: `${h}%`,
                animationDelay: delay,
              })}
            ></span>
          `;
        })}
      </div>
      ${this.src
        ? html`
            <audio
              hidden
              src=${this.src}
              preload="metadata"
              @timeupdate=${this.onAudioTimeUpdate}
              @ended=${this.onAudioEnded}
            ></audio>
          `
        : nothing}
    `;
  }
}

export default K3MusicToggle;

if (!customElements.get('k3-music-toggle')) {
  customElements.define('k3-music-toggle', K3MusicToggle);
}

declare global {
  interface HTMLElementTagNameMap {
    'k3-music-toggle': K3MusicToggle;
  }
}
