import { describe, it, expect } from 'vitest';
import { deriveDialogFooterChrome } from '../../src/components/containment/dialog-chrome.js';

describe('deriveDialogFooterChrome', () => {
  it('moves header-actions into the footer on basic dialogs', () => {
    const chrome = deriveDialogFooterChrome({
      fullscreen: false,
      closeAction: true,
      hasHeaderActions: true,
      hasActionsSlot: false,
    });
    expect(chrome.headerInFooter).toBe(true);
    expect(chrome.showDefaultClose).toBe(false);
    expect(chrome.hasFooterActions).toBe(true);
  });

  it('keeps header-actions in the hub header next to close', () => {
    const chrome = deriveDialogFooterChrome({
      fullscreen: false,
      closeAction: false,
      hasHeaderActions: true,
      hasActionsSlot: true,
      hubHeaderChrome: true,
    });
    expect(chrome.headerInFooter).toBe(false);
    expect(chrome.showDefaultClose).toBe(false);
    expect(chrome.hasFooterActions).toBe(true);
  });
});
