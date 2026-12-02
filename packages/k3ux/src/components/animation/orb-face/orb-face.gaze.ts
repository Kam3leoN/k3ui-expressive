const SETTLED = 0.04;

/**
 * Eases the eyes toward a mouse pointer by writing `--gaze-x` / `--gaze-y`
 * (percent of the face) on `root`. Touch, reduced motion and hidden tabs
 * keep the eyes centered. `strength` softens the gaze while speaking.
 */
export class OrbFaceGaze {
  private frame = 0;
  private last = 0;
  private x = 0;
  private y = 0;
  private targetX = 0;
  private targetY = 0;
  private cursor: { x: number; y: number } | null = null;
  private controller: AbortController | null = null;
  private root: HTMLElement | null = null;
  private strength = 1;

  start(root: HTMLElement, strength = 1): void {
    this.stop();
    this.root = root;
    this.strength = strength;
    this.controller = new AbortController();
    const options: AddEventListenerOptions = {
      passive: true,
      signal: this.controller.signal,
    };
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

    window.addEventListener(
      'pointermove',
      (event) => {
        /* Mouse + pen; some stacks report '' for a classic mouse. */
        if (event.pointerType === 'touch') return;
        this.cursor = { x: event.clientX, y: event.clientY };
        this.aim(reducedMotion, finePointer);
      },
      options,
    );
    document.documentElement.addEventListener(
      'pointerleave',
      () => this.leave(reducedMotion, finePointer),
      options,
    );
    window.addEventListener(
      'blur',
      () => this.leave(reducedMotion, finePointer),
      options,
    );
    window.addEventListener(
      'scroll',
      () => this.aim(reducedMotion, finePointer),
      { ...options, capture: true },
    );
    window.addEventListener(
      'resize',
      () => this.aim(reducedMotion, finePointer),
      options,
    );
    reducedMotion.addEventListener(
      'change',
      () => this.aim(reducedMotion, finePointer),
      options,
    );
    finePointer.addEventListener(
      'change',
      () => this.aim(reducedMotion, finePointer),
      options,
    );
    document.addEventListener(
      'visibilitychange',
      () => this.leave(reducedMotion, finePointer),
      options,
    );
  }

  setStrength(strength: number): void {
    this.strength = strength;
  }

  stop(): void {
    this.controller?.abort();
    this.controller = null;
    this.reset();
    this.root = null;
  }

  private write(): void {
    const el = this.root;
    if (!el) return;
    el.style.setProperty('--gaze-x', `${this.x.toFixed(2)}%`);
    el.style.setProperty('--gaze-y', `${this.y.toFixed(2)}%`);
  }

  private reset(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.root?.style.removeProperty('--gaze-x');
    this.root?.style.removeProperty('--gaze-y');
  }

  private step = (time: number): void => {
    this.frame = 0;
    const elapsed = Math.min(time - (this.last || time - 16), 46);
    const weight = 1 - Math.exp(-elapsed / (this.cursor ? 57 : 112));
    this.last = time;
    this.x += (this.targetX - this.x) * weight;
    this.y += (this.targetY - this.y) * weight;
    if (
      Math.abs(this.x - this.targetX) + Math.abs(this.y - this.targetY) <
      SETTLED
    ) {
      this.x = this.targetX;
      this.y = this.targetY;
      this.last = 0;
    } else {
      this.frame = requestAnimationFrame(this.step);
    }
    this.write();
  };

  private aim(
    reducedMotion: MediaQueryList,
    finePointer: MediaQueryList,
  ): void {
    const el = this.root;
    if (!el) return;
    if (reducedMotion.matches || !finePointer.matches || document.hidden) {
      this.reset();
      return;
    }
    const box = el.getBoundingClientRect();
    const dx = this.cursor ? this.cursor.x - box.left - box.width / 2 : 0;
    const dy = this.cursor ? this.cursor.y - box.top - box.height / 2 : 0;
    const distance = Math.hypot(dx, dy, Math.max(39, box.width * 0.51));
    this.targetX = (14 * this.strength * dx) / distance;
    this.targetY = (10.2 * this.strength * dy) / distance;
    if (
      !this.frame &&
      Math.abs(this.x - this.targetX) + Math.abs(this.y - this.targetY) >=
        SETTLED
    ) {
      this.frame = requestAnimationFrame(this.step);
    }
  }

  private leave(
    reducedMotion: MediaQueryList,
    finePointer: MediaQueryList,
  ): void {
    this.cursor = null;
    this.aim(reducedMotion, finePointer);
  }
}
