import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { init } from '../../src/index.js';

const SRC = fs.readFileSync(
  path.resolve(__dirname, '../../src/components/feedback/tooltip.ts'),
  'utf8',
);

describe('k3-tooltip — rich M3 tokens + persistent', () => {
  it('uses RichTooltipTokens type roles (no calc(+100) graisse hack)', () => {
    expect(SRC).toMatch(/title-small-weight/);
    expect(SRC).toMatch(/body-medium-weight/);
    expect(SRC).toMatch(/label-large-weight/);
    expect(SRC).not.toMatch(/font-weight:\s*calc\([^)]+\+\s*100\)/);
    expect(SRC).not.toMatch(/title-medium-size/);
    expect(SRC).not.toMatch(/body-large-size/);
  });

  it('keeps Expressive spatial/effects enter (scale 0.8 + axial slide)', () => {
    expect(SRC).toMatch(/--k3-tooltip-scale:\s*0\.8/);
    expect(SRC).toMatch(/--k3-tooltip-slide:\s*0\.75rem/);
    expect(SRC).toMatch(/--k3-sys-motion-duration-spatial-fast/);
    expect(SRC).toMatch(/--k3-sys-motion-duration-effects-fast/);
    expect(SRC).toMatch(/--k3-tooltip-gap:\s*0\.25rem/);
    expect(SRC).toMatch(/1500/);
    expect(SRC).toMatch(/persistent/);
  });

  it('plain tips stay nowrap + overflow hidden (no native Windows scrollbar)', () => {
    expect(SRC).toMatch(/\.tip\s*\{[\s\S]*?overflow:\s*hidden/);
    expect(SRC).toMatch(/\.tip\.plain\s*\{[\s\S]*?white-space:\s*nowrap/);
  });

  describe('runtime', () => {
    let host: HTMLElement;

    beforeEach(async () => {
      window.K3UI_MANUAL = true;
      await init({
        components: ['k3-tooltip', 'k3-icon-button', 'k3-button'],
        theme: { mode: 'light' },
      });
      host = document.createElement('div');
      document.body.appendChild(host);
    });

    afterEach(() => {
      host.remove();
      vi.useRealTimers();
    });

    it('keeps rich+actions open after pointer leave (persistent / blocking)', async () => {
      host.innerHTML = `
        <k3-tooltip
          variant="rich"
          headline="Permissions"
          content="Configure permissions for selected service accounts."
        >
          <k3-icon-button label="Help"></k3-icon-button>
          <k3-button slot="actions" variant="text">Got it</k3-button>
        </k3-tooltip>
      `;
      const tip = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await tip.updateComplete;
      tip.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      await tip.updateComplete;
      await new Promise((r) => setTimeout(r, 40));
      expect(tip.hasAttribute('data-open')).toBe(true);

      tip.dispatchEvent(
        new MouseEvent('pointerleave', { bubbles: true, relatedTarget: document.body }),
      );
      await new Promise((r) => setTimeout(r, 80));
      expect(tip.hasAttribute('data-open')).toBe(true);
    });

    it('disabled blocks open on pointerenter', async () => {
      host.innerHTML = `
        <k3-tooltip content="Medium and large only" position="top" disabled>
          <button type="button">Flexible</button>
        </k3-tooltip>
      `;
      const tip = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
        disabled: boolean;
      };
      await tip.updateComplete;
      tip.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      await tip.updateComplete;
      await new Promise((r) => setTimeout(r, 40));
      expect(tip.hasAttribute('data-open')).toBe(false);

      tip.disabled = false;
      tip.removeAttribute('disabled');
      await tip.updateComplete;
      tip.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      await tip.updateComplete;
      await new Promise((r) => setTimeout(r, 40));
      expect(tip.hasAttribute('data-open')).toBe(true);
    });

    it('hides transient rich (no actions) after the 1.5 s leave delay', async () => {
      vi.useFakeTimers();
      host.innerHTML = `
        <k3-tooltip
          variant="rich"
          headline="Rich tooltip"
          content="Supporting text only."
        >
          <k3-icon-button label="Info"></k3-icon-button>
        </k3-tooltip>
      `;
      const tip = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await tip.updateComplete;
      tip.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
      await tip.updateComplete;
      await vi.advanceTimersByTimeAsync(40);
      expect(tip.hasAttribute('data-open')).toBe(true);

      tip.dispatchEvent(
        new MouseEvent('pointerleave', { bubbles: true, relatedTarget: document.body }),
      );
      await vi.advanceTimersByTimeAsync(1490);
      expect(tip.hasAttribute('data-open')).toBe(true);
      await vi.advanceTimersByTimeAsync(50);
      await tip.updateComplete;
      expect(tip.hasAttribute('data-open')).toBe(false);
    });
  });
});
