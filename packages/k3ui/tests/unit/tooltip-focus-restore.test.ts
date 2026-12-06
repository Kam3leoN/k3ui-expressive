import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { init } from '../../src/index.js';

describe('k3-tooltip — focus restore after dialog', () => {
  it('gates focusin on hover / keyboard nav / :focus-visible (not mouse restore)', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../../src/components/feedback/tooltip.ts'),
      'utf8',
    );
    expect(src).toContain('shouldShowOnFocus');
    expect(src).toContain("matches(':hover')");
    expect(src).toContain("matches(':focus-visible')");
    expect(src).toContain("tooltipNavInput === 'keyboard'");
    expect(src).toContain("e.key === 'Tab'");
    expect(src).toMatch(/focusin',\s*this\.onHostFocusIn/);
    expect(src).not.toMatch(/focusin',\s*this\.onHostPointerEnter/);
  });

  describe('runtime', () => {
    let host: HTMLElement;

    beforeEach(async () => {
      window.K3UI_MANUAL = true;
      await init({ components: ['k3-tooltip', 'k3-icon-button'], theme: { mode: 'light' } });
      host = document.createElement('div');
      document.body.appendChild(host);
    });

    afterEach(() => {
      host.remove();
    });

    it('does not open the tip on programmatic focus without hover', async () => {
      host.innerHTML = `
        <k3-tooltip content="Settings" position="bottom">
          <k3-icon-button label="Settings"></k3-icon-button>
        </k3-tooltip>
      `;
      const tip = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
        open?: boolean;
      };
      await tip.updateComplete;
      /* Pointer modality (dialog closed with mouse) */
      document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      const btn = tip.querySelector('k3-icon-button') as HTMLElement;
      btn.focus();
      tip.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
      await tip.updateComplete;
      await new Promise((r) => setTimeout(r, 30));
      expect(tip.hasAttribute('data-open')).toBe(false);
      const tipEl = tip.shadowRoot?.querySelector('.tip');
      expect(tipEl?.classList.contains('open')).toBeFalsy();
    });

    it('opens the tip after keyboard Tab focus', async () => {
      host.innerHTML = `
        <k3-tooltip content="Settings" position="bottom">
          <k3-icon-button label="Settings"></k3-icon-button>
        </k3-tooltip>
      `;
      const tip = host.querySelector('k3-tooltip') as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await tip.updateComplete;
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
      );
      tip.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
      await tip.updateComplete;
      await new Promise((r) => setTimeout(r, 50));
      expect(tip.hasAttribute('data-open')).toBe(true);
    });
  });
});
