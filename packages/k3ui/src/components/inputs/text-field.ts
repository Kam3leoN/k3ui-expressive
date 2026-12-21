import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  K3Element,
  attachInternals,
  isNativeControlDisabled,
  hasNamedSlot,
  requestAssociatedFormSubmitOnEnter,
  setFormValue,
  formatMaskValue,
  normalizeMaskPreset,
  INPUT_MASK_PRESETS,
  forcedColorsInteractiveStyles,
} from '../../core/index.js';
import { i18n } from '../../i18n/index.js';
import { hostReset } from '../_shared.js';
import { textFieldStyles } from './text-field.styles.js';
import { TEMPORAL_FIELD_TYPES, type TextFieldType, type TextFieldVariant } from './field-types.js';
import {
  createTextFieldState,
  reduceTextField,
  textFieldFloated,
  textFieldShowClear,
  textFieldShowPasswordToggle,
  type TextFieldEvent,
  type TextFieldState,
} from './text-field.state.js';

export type { TextFieldType, TextFieldVariant } from './field-types.js';

/** Material Web STANDARD easing — label float WAAPI. */
const LABEL_EASING = 'cubic-bezier(0.2, 0, 0, 1)';
/** Matches cutout '--k3-tf-cutout-motion' (short3). */
const LABEL_MS = 150;

/**
 * M3 text field — filled · outlined · standard.
 *
 * Outlined (Material Web): 3-part outline · dual labels · WAAPI 150 ms
 * float · cutout scaleX from center. Filled: fixed 56dp, same float engine.
 *
 * @source androidx compose/material3 @ a5e8974a91cf — TextField.kt /
 *   OutlinedTextField.kt, tokens/FilledTextFieldTokens.kt ·
 *   OutlinedTextFieldTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/text-fields/specs
 * @see https://material-web.dev/components/text-field/
 * Deviations: `standard` underline variant; password reveal / clearable are
 *   web affordances. Multiline (`multiline` · `rows` · `grow`) replaces a
 *   separate textarea element; `k3-textarea` remains a compatibility alias.
 *   Related fields group with `k3-field-group` (fieldset + legend) — a group
 *   holds several controls, so it is not a single-field attribute.
 *   Label, supporting text, and error live on this element; `k3-form-field`
 *   remains a compatibility wrapper for older markup.
 */
export class K3TextField extends K3Element {
  static formAssociated = true;
  static override styles = [hostReset, forcedColorsInteractiveStyles, textFieldStyles];

  internals = attachInternals(this);

  private get nativeDisabled(): boolean {
    return isNativeControlDisabled(this.disabled, this.disabledInteractive);
  }

  // ── Public API ──────────────────────────────────────────────────────────
  @property() label = '';
  @property() name = '';
  private _value = '';
  /** Current field value (empty string when cleared). */
  @property()
  get value(): string {
    return this._value;
  }
  /** Sets the field value (coerces nullish to empty string). */
  set value(v: string) {
    const next = v == null ? '' : String(v);
    if (next === this._value) return;
    const old = this._value;
    this._value = next;
    this.requestUpdate('value', old);
  }
  @property() placeholder = '';
  @property() type: TextFieldType = 'text';
  @property({ reflect: true }) variant: TextFieldVariant = 'outlined';
  /** Multiline native `<textarea>` — same chrome as the single-line field. */
  @property({ type: Boolean, reflect: true }) multiline = false;
  /** Auto-grow multiline height via `field-sizing: content`. */
  @property({ type: Boolean, reflect: true }) grow = false;
  /**
   * Alias of `grow` — auto-expand height via `field-sizing: content`.
   * Setting `autosize` or `grow` keeps the other in sync (and both attributes).
   */
  @property({ type: Boolean, attribute: 'autosize' })
  set autosize(value: boolean) {
    this.grow = Boolean(value);
  }
  /** Whether height grows with content (`field-sizing: content`). */
  get autosize(): boolean {
    return this.grow;
  }
  /** Mask presets: phone · iban · card · siret */
  @property({ attribute: 'mask-preset', reflect: true }) maskPreset = '';
  /** Visible rows when `multiline` is set. */
  @property({ type: Number, reflect: true }) rows = 3;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'disabled-interactive' })
  disabledInteractive = false;
  @property({ type: Boolean }) readonly = false;
  @property({ type: Boolean }) required = false;
  @property({ attribute: 'supporting-text' }) supportingText = '';
  /** Sets error colors + aria-invalid (replaces supporting text). */
  @property() error = '';
  @property({ attribute: 'prefix-text' }) prefixText = '';
  @property({ attribute: 'suffix-text' }) suffixText = '';
  @property({ type: Number, attribute: 'max-length' }) maxLength: number | null = null;
  @property() autocomplete = '';
  @property() pattern = '';
  @property({ type: Boolean, attribute: 'password-toggle' }) passwordToggle = true;
  @property({ type: Boolean, reflect: true }) clearable = false;
  /** Skip form association (e.g. 'k3-select' trigger). */
  @property({ type: Boolean, attribute: 'no-form', reflect: true }) noForm = false;

  // ── Internal state ──────────────────────────────────────────────────────
  @state() private focused = false;
  @state() private hasLeading = false;
  @state() private hasTrailing = false;
  /** Slotted k3-icon-button / k3-button — keep default width (not 24dp glyph). */
  @state() private leadingControl = false;
  @state() private trailingControl = false;
  @state() private revealPassword = false;
  /** Float WAAPI in flight — keeps floating label painted for rise + descent. */
  @state() private animating = false;

  @query('.control') private controlEl!: HTMLInputElement | HTMLTextAreaElement;
  @query('.label.floating') private floatingLabelEl!: HTMLElement | null;
  @query('.label.resting') private restingLabelEl!: HTMLElement | null;

  private labelAnimation?: Animation;
  private prevFloated: boolean | undefined;
  private pendingFloatTo: boolean | undefined;
  private labelMeasureRaf = 0;
  private labelAnimGen = 0;

  // ── Derived ─────────────────────────────────────────────────────────────
  private get isStandard(): boolean {
    return this.variant === 'standard';
  }

  /** Snapshot for the pure reducer (no DOM). */
  private textFieldSnapshot(): TextFieldState {
    return createTextFieldState({
      phase: this.focused ? 'focused' : 'idle',
      value: this.value,
      disabled: this.disabled,
      readonly: this.readonly,
      floatEnabled: !this.isStandard,
      hasPrefix: !!this.prefixText,
      hasSuffix: !!this.suffixText,
      forceFloated: TEMPORAL_FIELD_TYPES.has(this.type),
      revealPassword: this.revealPassword,
      clearable: this.clearable,
      passwordToggle: this.passwordToggle && !this.multiline,
      isPassword: this.type === 'password' && !this.multiline,
    });
  }

  /**
   * Applies one text-field transition from {@link reduceTextField}.
   * @param e - Event for the reducer.
   */
  private applyTextFieldEvent(e: TextFieldEvent): TextFieldState {
    const next = reduceTextField(this.textFieldSnapshot(), e);
    this.focused = next.phase === 'focused';
    if (next.value !== this.value) this.value = next.value;
    if (next.revealPassword !== this.revealPassword) {
      this.revealPassword = next.revealPassword;
    }
    return next;
  }

  private get floated(): boolean {
    return textFieldFloated(this.textFieldSnapshot());
  }

  private get showPasswordToggle(): boolean {
    return textFieldShowPasswordToggle(this.textFieldSnapshot());
  }

  private get showClear(): boolean {
    return textFieldShowClear(this.textFieldSnapshot());
  }

  private get controlType(): TextFieldType | 'text' {
    return this.type === 'password' && this.revealPassword ? 'text' : this.type;
  }

  private get supporting(): string {
    return this.error || this.supportingText;
  }

  private get showCounter(): boolean {
    return this.maxLength != null && this.maxLength > 0;
  }

  // ── Form / slots / host attrs ───────────────────────────────────────────
  private writeFormValue(v: string | null): void {
    setFormValue(this.internals, this.noForm ? null : v);
  }

  /** Message set with {@link setCustomValidity} (empty = none). */
  private customValidity = '';

  /**
   * Mirror the inner control's constraint validation (required, pattern,
   * type, min/max length…) into ElementInternals, so 'form.checkValidity()',
   * ':invalid' and native submit blocking see this field.
   */
  private syncValidity(): void {
    const internals = this.internals;
    if (typeof internals.setValidity !== 'function') return;
    const control = this.controlEl;
    if (this.noForm || !control) {
      internals.setValidity({});
      return;
    }
    if (this.customValidity) {
      internals.setValidity({ customError: true }, this.customValidity, control);
      return;
    }
    const v = control.validity;
    if (v.valid) {
      internals.setValidity({});
      return;
    }
    internals.setValidity(
      {
        badInput: v.badInput,
        patternMismatch: v.patternMismatch,
        rangeOverflow: v.rangeOverflow,
        rangeUnderflow: v.rangeUnderflow,
        stepMismatch: v.stepMismatch,
        tooLong: v.tooLong,
        tooShort: v.tooShort,
        typeMismatch: v.typeMismatch,
        valueMissing: v.valueMissing,
      },
      control.validationMessage,
      control,
    );
  }

  /** Constraint validation state (same as a native input's). */
  get validity(): ValidityState {
    this.syncValidity();
    return this.internals.validity;
  }

  /** Constraint validation message (mirrors the inner control). */
  get validationMessage(): string {
    this.syncValidity();
    return this.internals.validationMessage;
  }

  /** Whether the field participates in constraint validation. */
  get willValidate(): boolean {
    return this.internals.willValidate;
  }

  /** The owning '<form>', if any. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  /** Validate without showing the browser UI. */
  checkValidity(): boolean {
    this.syncValidity();
    return this.internals.checkValidity();
  }

  /** Validate and show the browser's message on the inner control. */
  reportValidity(): boolean {
    this.syncValidity();
    return this.internals.reportValidity();
  }

  /** Custom error (empty string clears it) — same contract as 'HTMLInputElement'. */
  setCustomValidity(message: string): void {
    this.customValidity = String(message ?? '');
    this.syncValidity();
  }

  /** '<form> .reset()' — back to the 'value' attribute. */
  formResetCallback(): void {
    this.value = this.getAttribute('value') ?? '';
  }

  /** Disabled '<fieldset>' ancestor. */
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  /** Browser back/forward and autofill restore. */
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  private isSlotControl(el: Element | null): boolean {
    if (!el) return false;
    const t = el.localName;
    return t === 'k3-icon-button' || t === 'k3-button';
  }

  private syncSlots = (): void => {
    this.hasLeading = hasNamedSlot(this, 'leading-icon');
    this.hasTrailing =
      this.showPasswordToggle ||
      this.showClear ||
      hasNamedSlot(this, 'trailing-icon');
    this.leadingControl = this.isSlotControl(
      this.querySelector(':scope > [slot="leading-icon"]'),
    );
    this.trailingControl = this.isSlotControl(
      this.querySelector(':scope > [slot="trailing-icon"]'),
    );
  };

  private syncHostState(): void {
    this.toggleAttribute('data-focused', this.focused);
    this.toggleAttribute('data-floated', this.floated);
    this.toggleAttribute('data-populated', !!this.value);
    this.toggleAttribute('data-error', !!this.error);
    this.toggleAttribute('data-has-label', !!this.label);
    this.toggleAttribute('data-has-leading', this.hasLeading);
    this.toggleAttribute('data-has-trailing', this.hasTrailing);
    this.toggleAttribute('data-leading-control', this.leadingControl);
    this.toggleAttribute('data-trailing-control', this.trailingControl);
    this.toggleAttribute('data-animating', this.animating);
  }

  // ── Label float (Material Web WAAPI) ────────────────────────────────────
  /**
   * Label float: arm direction before render; measure in one rAF after paint
   * (avoids sync layout in willUpdate). Gen token: prior cancel must not clear
   * 'animating' (that hid the descent).
   */
  private armFloatAnimation(toFloating: boolean): void {
    this.pendingFloatTo = toFloating;
    this.animating = true;
  }

  private cancelPendingLabelMeasure(): void {
    const waiting = this.pendingFloatTo !== undefined || this.labelMeasureRaf !== 0;
    if (this.labelMeasureRaf) {
      cancelAnimationFrame(this.labelMeasureRaf);
      this.labelMeasureRaf = 0;
    }
    this.pendingFloatTo = undefined;
    if (waiting && !this.labelAnimation) {
      this.animating = false;
      this.syncHostState();
    }
  }

  private scheduleLabelFloatMeasure(): void {
    if (this.pendingFloatTo === undefined) return;
    const to = this.pendingFloatTo;
    this.pendingFloatTo = undefined;
    this.labelMeasureRaf = requestAnimationFrame(() => {
      this.labelMeasureRaf = 0;
      const frames = this.measureLabelKeyframes(to);
      if (frames.length) this.playLabelAnimation(frames);
      else {
        this.animating = false;
        this.syncHostState();
      }
    });
  }

  private playLabelAnimation(keyframes: Keyframe[]): void {
    const el = this.floatingLabelEl;
    if (!el || !keyframes.length) {
      this.animating = false;
      this.syncHostState();
      return;
    }

    const gen = ++this.labelAnimGen;
    const prev = this.labelAnimation;
    this.labelAnimation = undefined;
    prev?.cancel();

    const anim = el.animate(keyframes, {
      duration: LABEL_MS,
      easing: LABEL_EASING,
      fill: 'forwards',
    });
    this.labelAnimation = anim;

    anim.addEventListener(
      'finish',
      () => {
        if (gen !== this.labelAnimGen) return;
        try {
          anim.commitStyles();
        } catch {
          /* element may have left the document */
        }
        anim.cancel();
        el.style.transform = '';
        el.style.width = '';
        this.animating = false;
        this.syncHostState();
      },
      { once: true },
    );
  }

  /** Rest↔float keyframes from live geometry (Material Web). */
  private measureLabelKeyframes(toFloating: boolean): Keyframe[] {
    if (this.isStandard || !this.label) return [];
    const floating = this.floatingLabelEl;
    const resting = this.restingLabelEl;
    if (!floating || !resting) return [];

    const fr = floating.getBoundingClientRect();
    const rr = resting.getBoundingClientRect();
    const floatingW = floating.scrollWidth;
    const restingW = resting.scrollWidth;
    if (floatingW === 0 || restingW === 0) return [];

    const scale = restingW / floatingW;
    const xDelta = rr.x - fr.x;
    const yDelta =
      rr.y - fr.y + Math.round((rr.height - fr.height * scale) / 2);

    const rest = `translateX(${xDelta}px) translateY(${yDelta}px) scale(${scale})`;
    const float = `translateX(0) translateY(0) scale(1)`;
    const clipped = restingW > resting.clientWidth;
    const width = clipped ? `${resting.clientWidth / scale}px` : '';

    return toFloating
      ? [
          { transform: rest, width },
          { transform: float, width },
        ]
      : [
          { transform: float, width },
          { transform: rest, width },
        ];
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  private togglePasswordReveal = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    const before = this.revealPassword;
    this.applyTextFieldEvent({ type: 'toggle-reveal' });
    if (this.revealPassword === before) return;
    this.emit('k3-password-toggle', { revealed: this.revealPassword });
    queueMicrotask(() => this.controlEl?.focus());
  };

  private clearValue = (e: Event): void => {
    e.preventDefault();
    e.stopPropagation();
    const before = this.value;
    this.applyTextFieldEvent({ type: 'clear' });
    if (this.value === before) return;
    this.writeFormValue(null);
    this.syncSlots();
    this.syncHostState();
    this.emit('k3-input', { value: '' });
    this.emit('k3-change', { value: '' });
    this.emit('k3-clear');
    queueMicrotask(() => this.controlEl?.focus());
  };

  // ── Lifecycle ───────────────────────────────────────────────────────────
  override connectedCallback(): void {
    super.connectedCallback();
    this.writeFormValue(this.noForm ? null : this.value || null);
    queueMicrotask(() => {
      this.syncSlots();
      this.syncHostState();
      this.prevFloated = this.floated;
    });
  }

  override disconnectedCallback(): void {
    this.labelAnimGen++;
    this.labelAnimation?.cancel();
    this.cancelPendingLabelMeasure();
    super.disconnectedCallback();
  }

  /**
   * Chrome autofill sets the native input value without a trusted 'input'
   * event — sync Lit 'value' + float the label (k3-tf-autofill keyframes).
   */
  private onAutofillAnimation = (e: AnimationEvent): void => {
    if (e.animationName !== 'k3-tf-autofill') return;
    this.syncValueFromControl();
  };

  /** Poll briefly after mount — Safari / delayed autofill. */
  private armAutofillWatch(): void {
    let n = 0;
    const tick = (): void => {
      this.syncValueFromControl();
      if (++n < 12) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private syncValueFromControl(): void {
    const el = this.controlEl;
    if (!el) return;
    const next = el.value ?? '';
    if (next === this.value) {
      this.syncHostState();
      return;
    }
    const was = this.prevFloated;
    this.value = next;
    this.writeFormValue(next || null);
    const floatedNow = this.floated;
    if (was !== undefined && was !== floatedNow && !this.isStandard && this.label) {
      this.armFloatAnimation(floatedNow);
    }
    this.prevFloated = floatedNow;
    this.syncHostState();
  }

  private valueChangedFloated(prev: string | undefined): boolean {
    const was =
      this.focused ||
      !!prev ||
      (this.isStandard ? false : TEMPORAL_FIELD_TYPES.has(this.type));
    const next = this.floated;
    return was !== next;
  }

  private needsSlotsRefreshForValue(prev: string | undefined): boolean {
    if (!this.clearable) return false;
    const wasEmpty = !prev;
    const isEmpty = !this.value;
    return wasEmpty !== isEmpty;
  }

  /** Skip Lit render when only the inner control + form state must change. */
  private tryValueOnlyFastPath(changed: PropertyValues): boolean {
    if (!this.hasUpdated) return false;
    if (!changed.has('value') || changed.size !== 1) return false;
    if (this.multiline || this.showCounter) return false;
    if (this.needsSlotsRefreshForValue(changed.get('value') as string | undefined)) return false;
    if (this.valueChangedFloated(changed.get('value') as string | undefined)) return false;

    const control = this.controlEl;
    if (control && control.value !== this.value) control.value = this.value;
    this.writeFormValue(this.noForm ? null : this.value || null);
    this.syncValidity();
    this.toggleAttribute('data-populated', !!this.value);
    return true;
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (this.tryValueOnlyFastPath(changed)) return false;
    return super.shouldUpdate(changed);
  }

  override firstUpdated(): void {
    this.syncSlots();
    this.shadowRoot?.querySelectorAll('slot').forEach((slot) => {
      slot.addEventListener('slotchange', this.syncSlots);
    });
    this.syncHostState();
    this.prevFloated = this.floated;
    this.armAutofillWatch();
  }

  override willUpdate(changed: PropertyValues): void {
    /* Derived before render — no second update cycle */
    if (changed.has('type') && this.type !== 'password') this.revealPassword = false;
    if (
      !(changed.has('focused') || changed.has('value') || changed.has('variant')) ||
      this.isStandard ||
      !this.label
    ) {
      return;
    }
    const was = this.prevFloated;
    const next = this.floated;
    if (was !== undefined && was !== next) {
      this.armFloatAnimation(next);
    } else if (this.pendingFloatTo !== undefined || this.labelMeasureRaf) {
      this.cancelPendingLabelMeasure();
    }
    this.prevFloated = next;
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    /* Keep the autosize attribute mirrored whenever grow changes. */
    this.toggleAttribute('autosize', this.grow);
    /* rows drives the multiline min-height (field-sizing:content ignores the native rows box). */
    this.style.setProperty('--k3-text-field-rows', String(Math.max(1, this.rows || 1)));

    const slotsDirty =
      changed.has('type') ||
      changed.has('passwordToggle') ||
      changed.has('clearable') ||
      (changed.has('value') &&
        this.needsSlotsRefreshForValue(changed.get('value') as string | undefined));
    if (slotsDirty) this.syncSlots();

    if (
      slotsDirty ||
      changed.has('focused') ||
      changed.has('error') ||
      changed.has('placeholder') ||
      changed.has('hasLeading') ||
      changed.has('hasTrailing') ||
      changed.has('leadingControl') ||
      changed.has('trailingControl') ||
      changed.has('revealPassword') ||
      changed.has('variant') ||
      changed.has('animating')
    ) {
      this.syncHostState();
    }

    if (changed.has('value') || changed.has('noForm')) {
      this.writeFormValue(this.noForm ? null : this.value || null);
    }
    if (
      changed.has('value') ||
      changed.has('required') ||
      changed.has('pattern') ||
      changed.has('type') ||
      changed.has('disabled') ||
      changed.has('readonly') ||
      changed.has('maxLength') ||
      changed.has('error') ||
      changed.has('noForm')
    ) {
      this.syncValidity();
    }
    this.scheduleLabelFloatMeasure();
  }

  /** Focus the inner control. */
  focus(options?: FocusOptions): void {
    this.controlEl?.focus(options);
  }

  /** Select all text in the control. */
  select(): void {
    this.controlEl?.select();
  }

  // ── Events ──────────────────────────────────────────────────────────────
  private onFocus = (): void => {
    this.applyTextFieldEvent({ type: 'focus' });
  };

  private onBlur = (): void => {
    this.applyTextFieldEvent({ type: 'blur' });
  };

  private onInput = (e: Event): void => {
    const el = e.target as HTMLInputElement | HTMLTextAreaElement;
    let v = el.value;
    const preset = normalizeMaskPreset(this.maskPreset);
    if (preset) {
      v = formatMaskValue(preset, v);
      if (el.value !== v) el.value = v;
    }
    if (this.maxLength != null && this.maxLength > 0 && v.length > this.maxLength) {
      v = v.slice(0, this.maxLength);
      el.value = v;
    }
    this.applyTextFieldEvent({ type: 'input', value: v });
    this.writeFormValue(v || null);
    this.emit('k3-input', { value: v });
  };

  private onChange = (): void => {
    this.emit('k3-change', { value: this.value });
  };

  /** Enter → associated form 'requestSubmit()' (native input parity). */
  private onKeyDown = (e: KeyboardEvent): void => {
    requestAssociatedFormSubmitOnEnter({
      event: e,
      internals: this.internals,
      control: this.controlEl,
      multiline: this.multiline,
      disabled: this.disabled,
      readonly: this.readonly,
      noForm: this.noForm,
    });
  };

  // ── Render ──────────────────────────────────────────────────────────────
  private renderControl(): TemplateResult {
    const hostDescribed = this.forwardedAria('aria-describedby');
    const supportId = this.supporting ? 'tf-supporting' : undefined;
    const describedBy = [hostDescribed, supportId].filter(Boolean).join(' ') || undefined;
    const hostDisabled = this.forwardedAria('aria-disabled');
    const shared = {
      class: 'control',
      part: 'input',
      name: this.name || undefined,
      disabled: this.nativeDisabled,
      readonly: this.readonly,
      required: this.required,
      placeholder: this.placeholder || undefined,
      maxlength: this.maxLength ?? undefined,
      'aria-invalid': this.error ? 'true' : 'false',
      'aria-describedby': describedBy,
      /* The visible label is a styled span (dual float labels), not a <label for>:
         name the inner control explicitly — host 'aria-label' when there is none. */
      'aria-label': this.label || this.forwardedAria('aria-label') || undefined,
      'aria-labelledby': this.forwardedAria('aria-labelledby'),
      'aria-current': this.forwardedAria('aria-current'),
      'aria-disabled':
        hostDisabled ?? (this.disabled ? 'true' : undefined),
      'aria-busy': this.forwardedAria('aria-busy'),
      tabIndex:
        this.disabled && this.disabledInteractive && !this.readonly ? 0 : undefined,
    } as const;

    const mask = normalizeMaskPreset(this.maskPreset);
    const maskCfg = mask ? INPUT_MASK_PRESETS[mask] : null;

    if (this.multiline) {
      return html`
        <textarea
          class=${classMap({ control: true, 'tf-grow': this.grow })}
          part=${shared.part}
          name=${ifDefined(shared.name)}
          .value=${this.value}
          ?disabled=${shared.disabled}
          ?readonly=${shared.readonly}
          ?required=${shared.required}
          placeholder=${ifDefined(shared.placeholder)}
          rows=${this.rows}
          maxlength=${ifDefined(shared.maxlength)}
          aria-invalid=${shared['aria-invalid']}
          aria-describedby=${ifDefined(shared['aria-describedby'])}
          aria-label=${ifDefined(shared['aria-label'])}
          aria-labelledby=${ifDefined(shared['aria-labelledby'])}
          aria-current=${ifDefined(shared['aria-current'])}
          aria-disabled=${ifDefined(shared['aria-disabled'])}
          aria-busy=${ifDefined(shared['aria-busy'])}
          tabindex=${ifDefined(shared.tabIndex)}
          @input=${this.onInput}
          @change=${this.onChange}
          @focus=${this.onFocus}
          @blur=${this.onBlur}
          @animationstart=${this.onAutofillAnimation}
        ></textarea>
      `;
    }

    return html`
      <input
        class=${shared.class}
        part=${shared.part}
        type=${this.controlType}
        size="1"
        inputmode=${ifDefined(maskCfg?.inputmode)}
        pattern=${ifDefined(maskCfg?.pattern ?? (this.pattern || undefined))}
        name=${ifDefined(shared.name)}
        .value=${this.value}
        ?disabled=${shared.disabled}
        ?readonly=${shared.readonly}
        ?required=${shared.required}
        placeholder=${ifDefined(shared.placeholder)}
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        maxlength=${ifDefined(shared.maxlength)}
        aria-invalid=${shared['aria-invalid']}
        aria-describedby=${ifDefined(shared['aria-describedby'])}
        aria-label=${ifDefined(shared['aria-label'])}
        aria-labelledby=${ifDefined(shared['aria-labelledby'])}
        aria-current=${ifDefined(shared['aria-current'])}
        aria-disabled=${ifDefined(shared['aria-disabled'])}
        aria-busy=${ifDefined(shared['aria-busy'])}
        tabindex=${ifDefined(shared.tabIndex)}
        @input=${this.onInput}
        @change=${this.onChange}
        @keydown=${this.onKeyDown}
        @focus=${this.onFocus}
        @blur=${this.onBlur}
        @animationstart=${this.onAutofillAnimation}
      />
    `;
  }

  private renderIconButton(
    icon: string,
    label: string,
    onClick: (e: Event) => void,
    pressed?: boolean,
  ): TemplateResult {
    return html`
      <button
        type="button"
        class="trailing has"
        part="trailing-icon"
        tabindex="0"
        aria-label=${label}
        aria-pressed=${ifDefined(
          pressed === undefined ? undefined : pressed ? 'true' : 'false',
        )}
        ?disabled=${this.disabled}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${onClick}
      >
        <span
          class="ms notranslate"
          translate="no"
          lang="zxx"
          data-k3-icon=${icon}
          aria-hidden="true"
        ></span>
      </button>
    `;
  }

  private renderTrailing(): TemplateResult {
    if (this.showPasswordToggle) {
      const revealed = this.revealPassword;
      return this.renderIconButton(
        revealed ? 'visibility_off' : 'visibility',
        revealed
          ? i18n.t('textfield.password.hide', 'Hide password')
          : i18n.t('textfield.password.show', 'Show password'),
        this.togglePasswordReveal,
        revealed,
      );
    }
    /*
     * M3: clear appears only when populated; keep slotted trailing affordance
     * (e.g. schedule for time picker) beside it — clear first, then action.
     */
    const hasSlot = hasNamedSlot(this, 'trailing-icon');
    if (!this.showClear && !hasSlot) {
      return html`<span class="trailing" part="trailing-icon"></span>`;
    }
    if (this.showClear && !hasSlot) {
      return this.renderIconButton(
        'close',
        i18n.t('textfield.clear', 'Clear'),
        this.clearValue,
      );
    }
    return html`
      <span
        class=${classMap({
          'trailing-group': true,
          has: true,
          control: this.trailingControl || this.showClear,
        })}
        part="trailing-icon"
      >
        ${this.showClear
          ? this.renderIconButton(
              'close',
              i18n.t('textfield.clear', 'Clear'),
              this.clearValue,
            )
          : nothing}
        <span
          class=${classMap({
            trailing: true,
            has: true,
            control: this.trailingControl,
          })}
        >
          <slot name="trailing-icon" @slotchange=${this.syncSlots}></slot>
        </span>
      </span>
    `;
  }

  /** Dual-label span — floating stays painted while 'animating'. */
  private renderLabel(floating: boolean): TemplateResult | typeof nothing {
    if (!this.label || this.isStandard) return nothing;

    const showFloating = this.floated || this.animating;
    const visible = floating ? showFloating : !showFloating;

    return html`
      <span
        class=${classMap({
          label: true,
          floating,
          resting: !floating,
          hidden: !visible,
        })}
        part=${ifDefined(floating ? 'label' : undefined)}
        aria-hidden="true"
        >${this.label}</span
      >
    `;
  }

  private renderOutline(): TemplateResult | typeof nothing {
    if (this.variant !== 'outlined') return nothing;
    return html`
      <div class="outline" part="outline" aria-hidden="true">
        <div class="outline-start"></div>
        <div class="outline-notch">
          <div class="outline-panel-inactive"></div>
          <div class="outline-panel-active"></div>
          <div class="outline-label">${this.renderLabel(true)}</div>
        </div>
        <div class="outline-end"></div>
      </div>
    `;
  }

  override render() {
    const showSupporting = !!this.supporting || this.showCounter;
    const standard = this.isStandard;
    const outlined = this.variant === 'outlined';

    return html`
      ${standard && this.label
        ? html`<span class="static-label" part="label">${this.label}</span>`
        : nothing}

      <div class="field" part="container">
        ${this.renderOutline()}
        ${!standard && this.label
          ? html`
              <div class="label-wrapper">
                ${this.renderLabel(false)}
                ${outlined ? nothing : this.renderLabel(true)}
              </div>
            `
          : nothing}

        <span
          class=${classMap({
            leading: true,
            has: this.hasLeading,
            control: this.leadingControl,
          })}
          part="leading-icon"
        >
          <slot name="leading-icon" @slotchange=${this.syncSlots}></slot>
        </span>

        <div class="body" part="body">
          <span class=${classMap({ affix: true, has: !!this.prefixText })} part="prefix"
            >${this.prefixText}</span
          >
          ${this.renderControl()}
          <span class=${classMap({ affix: true, has: !!this.suffixText })} part="suffix"
            >${this.suffixText}</span
          >
        </div>

        ${this.renderTrailing()}
      </div>

      <div
        id="tf-supporting"
        class=${classMap({ supporting: true, has: showSupporting })}
        part="supporting"
        role=${ifDefined(this.error ? 'alert' : undefined)}
        aria-live=${ifDefined(this.error ? 'polite' : undefined)}
      >
        <span class="supporting-text">${this.supporting}</span>
        <span class=${classMap({ counter: true, has: this.showCounter })} part="counter"
          >${this.value.length}/${this.maxLength}</span
        >
      </div>
    `;
  }
}

export default K3TextField;

if (!customElements.get('k3-text-field')) {
  customElements.define('k3-text-field', K3TextField);
}
