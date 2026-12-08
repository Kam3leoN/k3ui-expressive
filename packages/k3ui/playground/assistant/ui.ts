/**
 * Playground doc assistant UI — rail-foot orb + hub dialog + Gemini/Groq chat.
 */
import {
  getAssistantConfig,
  modelsForProvider,
  defaultModelForProvider,
  hasAssistantKey,
  saveAssistantConfig,
  testLlmKey,
  type LlmProvider,
} from './config.js';
import {
  runAssistantTurn,
  slimHistory,
  type ChatMsg,
} from './brain.js';
import { TOOL_LABEL } from './tools.js';

type TranslateFn = (key: string, fallback?: string) => string;
type OrbFacePose =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'paused'
  | 'review'
  | 'done'
  | 'blocked';
type DialogHost = HTMLElement & {
  show?: () => Promise<boolean>;
  hide?: (source?: string) => Promise<boolean>;
  open?: boolean;
};
type OrbHost = HTMLElement & { pose?: OrbFacePose; gaze?: boolean };

export interface AssistantUiOptions {
  t: TranslateFn;
  ensureK3ux: () => Promise<void>;
  registerTags: (tags: string[]) => Promise<void>;
}

/** Mount trigger at end of rail trailing, just above the version divider. */
function mountTriggerInRailFoot(trigger: HTMLElement): void {
  const foot = document.querySelector('#nav-rail .rail-foot');
  const divider = foot?.querySelector('.rail-foot-divider');
  if (foot && divider) {
    foot.insertBefore(trigger, divider);
    return;
  }
  if (foot) {
    foot.prepend(trigger);
    return;
  }
  document.body.append(trigger);
}

export function mountAssistantUi(opts: AssistantUiOptions): () => void {
  const { t, ensureK3ux, registerTags } = opts;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'shell-assistant-trigger';
  trigger.className = 'shell-assistant-trigger';
  trigger.setAttribute(
    'aria-label',
    t('playground.assistant.open', 'Open doc assistant'),
  );
  trigger.innerHTML = `<k3-orb-face id="shell-assistant-orb" size="56" pose="idle"></k3-orb-face>`;

  const dialog = document.createElement('k3-dialog') as DialogHost;
  dialog.id = 'shell-assistant-dialog';
  dialog.className = 'shell-assistant-dialog';
  dialog.setAttribute('size', 'hub');
  dialog.setAttribute(
    'aria-label',
    t('playground.assistant.title', 'Doc assistant'),
  );
  dialog.innerHTML = `
    <div slot="headline" class="assistant-headline" data-i18n-skip>
      <span class="assistant-headline-title">${t('playground.assistant.title', 'Doc assistant')}</span>
    </div>
    <k3-icon-button
      slot="header-actions"
      id="assistant-refresh"
      variant="standard"
      size="sm"
      label="${t('playground.assistant.refresh', 'Refresh chat')}"
    >
      <span
        class="ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon="restart_alt"
        aria-hidden="true"
      ></span>
    </k3-icon-button>
    <div class="assistant-panel">
      <div class="assistant-panel-inner">
        <div class="assistant-orb-stage">
          <k3-orb-face id="assistant-panel-orb" size="96" pose="idle" aria-hidden="true"></k3-orb-face>
        </div>
        <div id="assistant-settings" class="assistant-settings" hidden>
          <label class="assistant-model-label" for="assistant-provider">${t(
            'playground.assistant.providerLabel',
            'Provider',
          )}</label>
          <select id="assistant-provider" class="assistant-model">
            <option value="local">${t(
              'playground.assistant.providerLocal',
              'Local (free, no key)',
            )}</option>
            <option value="groq">${t(
              'playground.assistant.providerGroq',
              'Groq (BYOK free tier)',
            )}</option>
            <option value="gemini">${t(
              'playground.assistant.providerGemini',
              'Gemini (BYOK)',
            )}</option>
          </select>
          <div id="assistant-cloud-fields">
            <k3-text-field
              id="assistant-key"
              type="password"
              label="${t('playground.assistant.keyLabel', 'API key')}"
              placeholder="gsk_… / AIza… / AQ.…"
              autocomplete="off"
              spellcheck="false"
            ></k3-text-field>
            <label class="assistant-model-label" for="assistant-model">${t(
              'playground.assistant.modelLabel',
              'Model',
            )}</label>
            <select id="assistant-model" class="assistant-model"></select>
          </div>
          <div class="assistant-settings-row">
            <k3-button id="assistant-save" variant="filled" size="sm">${t(
              'playground.assistant.save',
              'Save',
            )}</k3-button>
            <k3-button id="assistant-test" variant="tonal" size="sm">${t(
              'playground.assistant.test',
              'Test connection',
            )}</k3-button>
          </div>
          <p id="assistant-settings-msg" class="assistant-settings-msg" hidden></p>
          <p id="assistant-hint" class="assistant-hint"></p>
        </div>
        <form id="assistant-form" class="assistant-form">
          <k3-text-field
            id="assistant-input"
            label="${t('playground.assistant.inputLabel', 'Ask the assistant')}"
            placeholder="${t(
              'playground.assistant.placeholder',
              'Ask about a component, token, or markup…',
            )}"
          ></k3-text-field>
          <k3-button id="assistant-send" type="submit" variant="filled">
            <span slot="icon" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="send" aria-hidden="true"></span>
            ${t('playground.assistant.send', 'Send')}
          </k3-button>
        </form>
        <p id="assistant-err" class="assistant-err" hidden></p>
        <div id="assistant-log" class="assistant-log" aria-live="polite"></div>
      </div>
    </div>
  `;

  mountTriggerInRailFoot(trigger);
  document.body.append(dialog);

  let history: ChatMsg[] = [];
  let busy = false;
  let abort: AbortController | null = null;
  const log = () => dialog.querySelector('#assistant-log') as HTMLElement;
  const errEl = () => dialog.querySelector('#assistant-err') as HTMLElement;
  const settings = () =>
    dialog.querySelector('#assistant-settings') as HTMLElement;
  const settingsMsg = () =>
    dialog.querySelector('#assistant-settings-msg') as HTMLElement;
  const input = () =>
    dialog.querySelector('#assistant-input') as HTMLElement & { value?: string };
  const keyField = () =>
    dialog.querySelector('#assistant-key') as HTMLElement & { value?: string };
  const providerSel = () =>
    dialog.querySelector('#assistant-provider') as HTMLSelectElement;
  const modelSel = () =>
    dialog.querySelector('#assistant-model') as HTMLSelectElement;
  const hintEl = () => dialog.querySelector('#assistant-hint') as HTMLElement;
  const orbShell = () =>
    document.getElementById('shell-assistant-orb') as OrbHost | null;
  const orbPanel = () =>
    dialog.querySelector('#assistant-panel-orb') as OrbHost | null;

  const setPose = (pose: OrbFacePose) => {
    const a = orbShell();
    const b = orbPanel();
    if (a) a.pose = pose;
    if (b) b.pose = pose;
  };

  const showErr = (msg: string | null) => {
    const el = errEl();
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  };

  const appendBubble = (
    who: 'user' | 'ai' | 'tool',
    text: string,
    opts?: { pending?: boolean; ok?: boolean },
  ): HTMLElement => {
    const root = log();
    if (who === 'tool') {
      const row = document.createElement('div');
      row.className = 'assistant-tool';
      row.dataset.pending = opts?.pending ? '1' : '0';
      if (opts?.ok === false) row.dataset.ok = '0';
      if (opts?.ok === true) row.dataset.ok = '1';
      row.textContent = text;
      root.append(row);
      root.scrollTop = root.scrollHeight;
      return row;
    }
    const bubble = document.createElement('k3-bubble');
    bubble.setAttribute('placement', who === 'user' ? 'end' : 'start');
    bubble.setAttribute('color', who === 'user' ? 'primary' : 'surface');
    bubble.textContent = text;
    root.append(bubble);
    root.scrollTop = root.scrollHeight;
    return bubble;
  };

  const refreshChat = () => {
    abort?.abort();
    abort = null;
    busy = false;
    history = [];
    const root = log();
    if (root) root.replaceChildren();
    showErr(null);
    setPose('idle');
    queueMicrotask(() => input()?.focus?.());
  };

  const cloudFields = () =>
    dialog.querySelector('#assistant-cloud-fields') as HTMLElement | null;

  const syncProviderUi = (provider: LlmProvider, selectedModel?: string) => {
    const cloud = cloudFields();
    if (cloud) cloud.hidden = provider === 'local';
    const testBtn = dialog.querySelector('#assistant-test') as HTMLElement | null;
    if (testBtn) testBtn.hidden = provider === 'local';

    const ms = modelSel();
    if (ms && provider !== 'local') {
      const models = modelsForProvider(provider);
      const pick =
        selectedModel && models.some(([id]) => id === selectedModel)
          ? selectedModel
          : defaultModelForProvider(provider);
      ms.replaceChildren(
        ...models.map(([id, label]) => {
          const opt = document.createElement('option');
          opt.value = id;
          opt.textContent = label;
          if (id === pick) opt.selected = true;
          return opt;
        }),
      );
    }
    const hint = hintEl();
    if (hint) {
      hint.textContent =
        provider === 'local'
          ? t(
              'playground.assistant.keyHintLocal',
              '100% free: searches the local catalog, opens pages, returns Usage snippets. No account, no quota, no payment.',
            )
          : provider === 'groq'
            ? t(
                'playground.assistant.keyHintGroq',
                'Optional cloud: console.groq.com/keys (gsk_…). Free tier with rate limits; key stays in this browser.',
              )
            : t(
                'playground.assistant.keyHintGemini',
                'Optional cloud: aistudio.google.com/apikey. Prefer a Free project without billing (paid $0 prepay → 402).',
              );
    }
    const kf = keyField();
    if (kf && provider !== 'local') {
      kf.setAttribute(
        'label',
        provider === 'groq'
          ? t('playground.assistant.keyLabelGroq', 'Groq API key')
          : t('playground.assistant.keyLabelGemini', 'Gemini API key'),
      );
      kf.setAttribute(
        'placeholder',
        provider === 'groq' ? 'gsk_…' : 'AIza… / AQ.…',
      );
    }
  };

  const loadSettingsForm = () => {
    const cfg = getAssistantConfig();
    const ps = providerSel();
    if (ps) ps.value = cfg.provider;
    syncProviderUi(cfg.provider, cfg.model);
    const kf = keyField();
    if (kf) kf.value = cfg.key;
  };

  const openDialog = async () => {
    await ensureK3ux();
    await registerTags([
      'k3-dialog',
      'k3-bubble',
      'k3-button',
      'k3-icon-button',
      'k3-text-field',
      'k3-orb-face',
    ]);
    loadSettingsForm();
    /* Local needs no key — only open settings for cloud without a key. */
    if (getAssistantConfig().provider !== 'local' && !hasAssistantKey()) {
      settings().hidden = false;
    }
    setPose('idle');
    await dialog.show?.();
    queueMicrotask(() => input()?.focus?.());
  };

  const send = async (forced?: string) => {
    const field = input();
    const q = (forced ?? field?.value ?? '').toString().trim();
    if (!q || busy) return;
    if (!hasAssistantKey()) {
      settings().hidden = false;
      showErr(
        t(
          'playground.assistant.needKey',
          'Pick Local (free) in Settings, or add a cloud API key.',
        ),
      );
      setPose('blocked');
      return;
    }
    showErr(null);
    if (field) field.value = '';

    appendBubble('user', q);
    busy = true;
    setPose('thinking');
    abort = new AbortController();
    const toolRows: HTMLElement[] = [];
    let aiBubble: HTMLElement | null = null;
    let streamed = '';

    try {
      const { reply, messages } = await runAssistantTurn(history, q, t, {
        signal: abort.signal,
        onDelta: (chunk) => {
          setPose('speaking');
          streamed += chunk;
          if (!aiBubble) aiBubble = appendBubble('ai', streamed);
          else aiBubble.textContent = streamed;
          log().scrollTop = log().scrollHeight;
        },
        onToolStart: (name) => {
          setPose('thinking');
          toolRows.push(
            appendBubble('tool', TOOL_LABEL[name] || name, { pending: true }),
          );
        },
        onToolEnd: (_name, outcome) => {
          const row = toolRows.shift();
          if (!row) return;
          row.dataset.pending = '0';
          row.dataset.ok = outcome.ok ? '1' : '0';
        },
      });
      history = slimHistory(messages);
      if (!streamed && reply) appendBubble('ai', reply);
      setPose('done');
      window.setTimeout(() => setPose('idle'), 900);
    } catch (e) {
      const msg = String((e as Error)?.message || e);
      const text =
        msg === 'NO_KEY'
          ? t(
              'playground.assistant.needKey',
              'Pick Local (free) in Settings, or add a cloud API key.',
            )
          : msg === 'AbortError'
            ? t('playground.assistant.cancelled', 'Cancelled.')
            : /Failed to fetch|NetworkError/i.test(msg)
              ? t(
                  'playground.assistant.network',
                  'Could not reach the AI provider (network or extension block).',
                )
              : msg;
      appendBubble('ai', text);
      setPose('blocked');
      window.setTimeout(() => setPose('idle'), 800);
      if (msg === 'NO_KEY') settings().hidden = false;
    } finally {
      busy = false;
      abort = null;
    }
  };

  const onTrigger = () => {
    void openDialog();
  };
  trigger.addEventListener('click', onTrigger);

  dialog
    .querySelector('#assistant-refresh')
    ?.addEventListener('k3-click', () => {
      refreshChat();
    });

  const failReasonLabel = (reason: string): string => {
    const map: Record<string, string> = {
      empty: t('playground.assistant.errEmpty', 'empty key'),
      too_short: t(
        'playground.assistant.errShort',
        'key too short — use Copy key, not the masked list',
      ),
      invalid_key: t(
        'playground.assistant.errInvalid',
        'invalid key',
      ),
      credits_depleted: t(
        'playground.assistant.errCredits',
        'prepaid credits empty (402) — use a Free project without billing, or switch to Groq',
      ),
      model_not_found: t(
        'playground.assistant.errModel',
        'model not found — pick another in the list',
      ),
      rate_limit: t('playground.assistant.errRate', 'rate limit — retry later'),
      server: t('playground.assistant.errServer', 'provider server error'),
      network: t('playground.assistant.errNetwork', 'network / blocked'),
    };
    return map[reason] || reason;
  };

  const readSettings = () => {
    const provider = (providerSel()?.value || 'local') as LlmProvider;
    const key = String(keyField()?.value || '').trim();
    const model =
      modelSel()?.value || defaultModelForProvider(provider);
    return { provider, key, model };
  };

  dialog
    .querySelector('#assistant-provider')
    ?.addEventListener('change', () => {
      const provider = (providerSel()?.value || 'local') as LlmProvider;
      syncProviderUi(provider);
    });

  dialog.querySelector('#assistant-save')?.addEventListener('k3-click', () => {
    const { provider, key, model } = readSettings();
    saveAssistantConfig({ provider, key, model });
    const kf = keyField();
    if (kf) kf.value = getAssistantConfig().key;
    const msg = settingsMsg();
    msg.hidden = false;
    msg.textContent = t('playground.assistant.saved', 'Saved.');
    showErr(null);
  });

  dialog.querySelector('#assistant-test')?.addEventListener('k3-click', () => {
    void (async () => {
      const msg = settingsMsg();
      msg.hidden = false;
      msg.textContent = t('playground.assistant.testing', 'Testing…');
      const { provider, key, model } = readSettings();
      saveAssistantConfig({ provider, key, model });
      const kf = keyField();
      if (kf) kf.value = getAssistantConfig().key;
      const r = await testLlmKey(getAssistantConfig().key, model, provider);
      if (r.ok) {
        msg.textContent =
          provider === 'local'
            ? t(
                'playground.assistant.testOkLocal',
                'Local mode ready — no key needed.',
              )
            : t(
                'playground.assistant.testOk',
                'Connected — key works with {model}',
              ).replace('{model}', model);
      } else {
        msg.textContent = t(
          'playground.assistant.testFail',
          'Connection failed ({reason})',
        ).replace('{reason}', failReasonLabel(r.message));
      }
    })();
  });

  dialog.querySelector('#assistant-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    void send();
  });

  /* Kick CE upgrade for trigger orb when k3ux is available. */
  void (async () => {
    try {
      await ensureK3ux();
      await registerTags([
        'k3-orb-face',
        'k3-dialog',
        'k3-button',
        'k3-icon-button',
        'k3-text-field',
        'k3-bubble',
      ]);
      const shellOrb = orbShell();
      if (shellOrb && customElements.get('k3-orb-face')) {
        shellOrb.gaze = true;
      } else {
        trigger.innerHTML = `<span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="chat" aria-hidden="true"></span>`;
        trigger.classList.add('shell-assistant-trigger--icon');
      }
    } catch {
      trigger.innerHTML = `<span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="chat" aria-hidden="true"></span>`;
      trigger.classList.add('shell-assistant-trigger--icon');
    }
  })();

  return () => {
    abort?.abort();
    trigger.removeEventListener('click', onTrigger);
    trigger.remove();
    dialog.remove();
  };
}

/** @deprecated chips removed — kept for import stability */
export function assistantChipLocale(_t: TranslateFn): 'fr' | 'en' {
  return (document.documentElement.lang || '').startsWith('fr') ? 'fr' : 'en';
}
