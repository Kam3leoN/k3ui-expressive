/**
 * Floating tip escape — popover / fixed + getBoundingClientRect.
 * Arm top-layer before `.open`; exit keeps layer until fade (~effects-fast).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { init } from '../../src/index.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SRC = readFileSync(
  resolve(__dirname, '../../src/components/feedback/tooltip.ts'),
  'utf8',
);

describe('k3-tooltip floating escape', () => {
  it('source arms floating before open and waits short motion before disarm', () => {
    expect(SRC).toContain('armFloatingTip');
    expect(SRC).toContain('waitForMotion');
    /* Arm top-layer before show reducer flips `open` (phase → visible). */
    expect(SRC).toMatch(/armFloatingTip\(\)[\s\S]*?applyTooltipEvent\(\{\s*type:\s*'show'/);
    expect(SRC).toMatch(
      /applyTooltipEvent\(\{\s*type:\s*'dismiss'[\s\S]*?waitForMotion\(tip,\s*180\)[\s\S]*?disarmFloatingTip/,
    );
    /* Visual open = .open only — not tip:popover-open (API checks may remain) */
    expect(SRC).not.toMatch(/\.tip:popover-open/);
    expect(SRC).toMatch(/scheduleHide[\s\S]*?},\s*100\)/);
    expect(SRC).toMatch(/armShowDuration[\s\S]*?TOOLTIP_DURATION_MS/);
    expect(SRC).toContain('TOOLTIP_DURATION_MS');
    expect(SRC).toContain('showPopover');
    expect(SRC).toContain('data-floating');
    expect(SRC).toContain('getBoundingClientRect');
    /* Floating rule uses inset: unset — never inset:!important on .tip */
    expect(SRC).toMatch(/\.tip\[data-floating\][\s\S]*?inset:\s*unset/);
    expect(SRC).not.toMatch(/\.tip[^{]*\{[^}]*inset:[^;]*!important/);
  });

  it('plain + rich share FastSpatial / FastEffects enter family', () => {
    expect(SRC).toMatch(/--k3-tooltip-scale:\s*0\.8/);
    expect(SRC).toContain('--k3-sys-motion-duration-spatial-fast');
    expect(SRC).toContain('--k3-sys-motion-duration-effects-fast');
    expect(SRC).toContain("variant: TooltipVariant = 'plain'");
    expect(SRC).toContain("'rich'");
  });

  describe('runtime', () => {
    let host: HTMLElement;

    beforeEach(async () => {
      window.K3UI_MANUAL = true;
      await init({ components: ['k3-tooltip'], theme: { mode: 'light' } });
      host = document.createElement('div');
      document.body.appendChild(host);
    });

    afterEach(() => {
      host.remove();
      vi.restoreAllMocks();
    });

    it('sets data-floating + fixed left/top while open', async () => {
      host.innerHTML = `
        <div style="overflow:hidden;height:40px;position:relative">
          <k3-tooltip content="Save" position="top">
            <button type="button">Save</button>
          </k3-tooltip>
        </div>
      `;
      const tipHost = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await tipHost.updateComplete;
      tipHost.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      await tipHost.updateComplete;
      await new Promise((r) => setTimeout(r, 60));

      expect(tipHost.hasAttribute('data-open')).toBe(true);
      const tip = tipHost.shadowRoot?.querySelector('.tip') as HTMLElement;
      expect(tip).toBeTruthy();
      expect(tip.hasAttribute('data-floating')).toBe(true);
      /* position:fixed comes from CSS [data-floating]; coords are inline */
      expect(tip.style.left).toMatch(/px$/);
      expect(tip.style.top).toMatch(/px$/);
      const left = Number.parseFloat(tip.style.left);
      const top = Number.parseFloat(tip.style.top);
      /* Anchored near the button — not both forced to 0,0 by inset:!important */
      expect(Number.isFinite(left) && Number.isFinite(top)).toBe(true);
      expect(left === 0 && top === 0).toBe(false);
    });
  });
});
