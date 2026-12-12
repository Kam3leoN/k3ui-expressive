/**
 * Rail-foot Cookie9 orb — follows the pointer with its gaze and opens a
 * small credits dialog (no AI / chat / BYOK).
 */
import { VERSION } from '../src/version.js';

type DialogHost = HTMLElement & {
  show?: () => Promise<boolean>;
  hide?: (source?: string) => Promise<boolean>;
};
type OrbHost = HTMLElement & { pose?: string; gaze?: boolean };

type TranslateFn = (key: string, fallback?: string) => string;

export interface CreditsOrbOptions {
  t: TranslateFn;
  ensureK3ux: () => Promise<void>;
  registerTags: (tags: string[]) => Promise<void>;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;',
  );
}

function creditRow(label: string, value: string, valueNoTranslate = true): string {
  const valueClass = valueNoTranslate
    ? 'shell-credits-value notranslate'
    : 'shell-credits-value';
  const valueAttrs = valueNoTranslate ? ' translate="no"' : '';
  return `
    <k3-list-item>
      <span slot="headline">${escapeHtml(label)} : <span class="${valueClass}"${valueAttrs}>${escapeHtml(value)}</span></span>
    </k3-list-item>`;
}

function mountTriggerInRailFoot(trigger: HTMLElement): void {
  const foot = document.querySelector('#nav-rail .rail-foot');
  if (foot) {
    /* Keep #btn-settings (above the bot); only replace a prior orb trigger. */
    const existing = foot.querySelector('#shell-credits-trigger');
    if (existing) existing.replaceWith(trigger);
    else foot.append(trigger);
    return;
  }
  document.body.append(trigger);
}

export function mountCreditsOrb(opts: CreditsOrbOptions): () => void {
  const { t, ensureK3ux, registerTags } = opts;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'shell-credits-trigger';
  trigger.className = 'shell-credits-trigger';
  trigger.setAttribute(
    'aria-label',
    t('playground.credits.open', 'Open credits'),
  );
  trigger.innerHTML =
    '<k3-orb-face id="shell-credits-orb" size="56" pose="idle"></k3-orb-face>';

  const dialog = document.createElement('k3-dialog') as DialogHost;
  dialog.id = 'shell-credits-dialog';
  dialog.className = 'shell-credits-dialog';
  dialog.setAttribute('size', 'sm');
  dialog.setAttribute(
    'aria-label',
    t('playground.credits.title', 'Credits'),
  );
  dialog.innerHTML = `
    <span slot="headline">${t('playground.credits.title', 'Credits')}</span>
    <k3-list class="shell-credits-list" variant="segmented">
      ${creditRow(t('playground.credits.developer', 'Developer'), 'Kam3leoN')}
      ${creditRow(t('playground.credits.environment', 'Environment'), 'Cursor')}
      ${creditRow(t('playground.credits.ai', 'AI'), 'Claude & Gemini')}
      ${creditRow(t('playground.credits.version', 'Version'), VERSION)}
    </k3-list>
    <k3-button slot="actions" variant="filled" id="shell-credits-close">
      ${t('playground.credits.close', 'Close')}
    </k3-button>
  `;

  mountTriggerInRailFoot(trigger);
  document.body.append(dialog);

  const onTrigger = () => {
    void dialog.show?.();
  };
  const onClose = () => {
    void dialog.hide?.('user');
  };
  trigger.addEventListener('click', onTrigger);
  dialog.querySelector('#shell-credits-close')?.addEventListener('click', onClose);

  void (async () => {
    try {
      await ensureK3ux();
      await registerTags([
        'k3-orb-face',
        'k3-dialog',
        'k3-button',
        'k3-list',
        'k3-list-item',
      ]);
      await customElements.whenDefined('k3-orb-face');
      const orb = document.getElementById('shell-credits-orb') as OrbHost | null;
      if (orb) orb.gaze = true;
    } catch {
      /* Orb stays idle without gaze if k3ux is unavailable. */
    }
  })();

  return () => {
    trigger.removeEventListener('click', onTrigger);
    trigger.remove();
    dialog.remove();
  };
}
