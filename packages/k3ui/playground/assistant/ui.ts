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
import { mountGreeting } from './greeting.js';
import { attachCommandMenu, type CommandMenu } from './command-menu.js';
import { createK3uiCommand } from './command-k3ui.js';
import {
  commandRegistry,
  replyParts,
  type CommandEmbed,
  type EmbedAction,
  type ParsedCommand,
} from './commands.js';
import {
  clearUserKnowledge,
  ensureKnowledge,
  exposeKnowledgeApi,
  importUserKnowledge,
  userKnowledgeCount,
} from './knowledge-sources.js';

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

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function reducedMotion(): boolean {
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Plain reply → safe HTML: `code`, clickable `#/page` and https links. */
export function richReply(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(
      /(^|[\s(])(#\/[a-z0-9-]+)(?=[\s).,;:]|$)/gim,
      '$1<a href="$2">$2</a>',
    )
    .replace(
      /(^|[\s(])(https:\/\/[^\s<)]+)/gim,
      '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>',
    );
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
      id="assistant-settings-toggle"
      variant="standard"
      size="sm"
      label="${t('playground.assistant.settings', 'Settings')}"
    >
      <span
        class="ms notranslate"
        translate="no"
        lang="zxx"
        data-k3-icon="tune"
        aria-hidden="true"
      ></span>
    </k3-icon-button>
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
          <span class="assistant-model-label">${t(
            'playground.assistant.kbTitle',
            'My data',
          )}</span>
          <p class="assistant-hint">${t(
            'playground.assistant.kbHint',
            'Add your own FAQ (.md or .json): it stays in this browser and the assistant uses it to answer.',
          )}</p>
          <div class="assistant-user-kb">
            <input id="assistant-kb-file" type="file" accept=".md,.markdown,.txt,.json,application/json,text/markdown,text/plain" hidden />
            <k3-button id="assistant-kb-import" variant="tonal" size="sm">${t(
              'playground.assistant.kbImport',
              'Import my data',
            )}</k3-button>
            <k3-button id="assistant-kb-clear" variant="text" size="sm">${t(
              'playground.assistant.kbClear',
              'Clear',
            )}</k3-button>
            <span id="assistant-kb-status" class="assistant-hint"></span>
          </div>
        </div>
        <div class="assistant-orb-stage">
          <k3-orb-face id="assistant-panel-orb" size="96" pose="idle" aria-hidden="true"></k3-orb-face>
        </div>
        <div id="assistant-log" class="assistant-log" aria-live="polite"></div>
        <p id="assistant-err" class="assistant-err" hidden></p>
    </div>
    <!-- Footer: the input replaces the text "Close" action (header × + scrim click still close). -->
    <form slot="actions" id="assistant-form" class="assistant-form">
      <k3-text-field
        id="assistant-input"
        label="${t('playground.assistant.inputLabel', 'Ask the assistant')}"
        placeholder="${t(
          'playground.assistant.placeholder',
          'Ask about a component, token, or markup…',
        )}"
      ></k3-text-field>
      <k3-icon-button
        id="assistant-send"
        type="submit"
        variant="filled"
        size="md"
        label="${t('playground.assistant.send', 'Send')}"
      >
        <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="send" aria-hidden="true"></span>
      </k3-icon-button>
    </form>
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

  /* ── Thread: rows grow in at the bottom, the list stays pinned to the newest ── */
  const panel = () => dialog.querySelector('.assistant-panel') as HTMLElement;
  let pinned = true;
  /** Hub: the log scrolls · fullscreen (< 905 px): the dialog body scrolls. */
  const scroller = (): HTMLElement => {
    const l = log();
    if (l.scrollHeight > l.clientHeight + 1) return l;
    return (dialog.shadowRoot?.querySelector('.body') as HTMLElement | null) ?? l;
  };
  /** scrollTop we last set — only a scroll *above* it (user) unpins. */
  let pinnedTop = 0;
  const pin = () => {
    if (!pinned) return;
    const el = scroller();
    el.scrollTop = el.scrollHeight;
    pinnedTop = el.scrollTop;
  };
  /* Follow rows while they grow (enter animation, streamed text, code blocks). */
  const rowObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(pin) : null;
  log().addEventListener(
    'scroll',
    () => {
      const l = log();
      const atBottom = l.scrollHeight - l.scrollTop - l.clientHeight < 32;
      /* Growth after our own pin fires scroll events too — ignore those. */
      if (atBottom) pinned = true;
      else if (l.scrollTop < pinnedTop - 4) pinned = false;
    },
    { passive: true },
  );

  const pushRow = (el: HTMLElement, who: 'user' | 'ai' | 'tool' | 'ui'): HTMLElement => {
    const row = document.createElement('div');
    row.className = 'assistant-msg';
    row.dataset.who = who;
    const inner = document.createElement('div');
    inner.className = 'assistant-msg-inner';
    inner.append(el);
    row.append(inner);
    log().append(row);
    pinned = true;
    rowObserver?.observe(row);
    const settle = () => row.classList.add('is-settled');
    if (reducedMotion()) {
      row.classList.add('is-in');
      settle();
    } else {
      /* Two frames: let the 0-height row lay out before it grows. */
      requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add('is-in')));
      row.addEventListener(
        'transitionend',
        (e) => {
          if (e.target === row) settle();
        },
        { once: false },
      );
      window.setTimeout(settle, 900);
    }
    pin();
    return row;
  };

  const appendBubble = (
    who: 'user' | 'ai' | 'tool',
    text: string,
    opts?: { pending?: boolean; ok?: boolean },
  ): HTMLElement => {
    if (who === 'tool') {
      const row = document.createElement('div');
      row.className = 'assistant-tool';
      row.dataset.pending = opts?.pending ? '1' : '0';
      if (opts?.ok === false) row.dataset.ok = '0';
      if (opts?.ok === true) row.dataset.ok = '1';
      row.textContent = text;
      pushRow(row, 'tool');
      return row;
    }
    const bubble = document.createElement('k3-bubble');
    bubble.setAttribute('placement', who === 'user' ? 'end' : 'start');
    bubble.setAttribute('color', who === 'user' ? 'primary' : 'surface');
    if (who === 'ai') bubble.innerHTML = richReply(text);
    else bubble.textContent = text;
    pushRow(bubble, who);
    return bubble;
  };

  const refreshChat = () => {
    abort?.abort();
    abort = null;
    busy = false;
    history = [];
    rowObserver?.disconnect();
    log()?.replaceChildren();
    panel()?.removeAttribute('data-chatting');
    pinned = true;
    showErr(null);
    setPose('idle');
    showWelcome();
    queueMicrotask(() => input()?.focus?.());
  };

  /** First message + one-tap suggestions when the chat is empty. */
  const showWelcome = () => {
    const root = log();
    if (!root || root.childElementCount) return;
    appendBubble(
      'ai',
      t(
        'playground.assistant.welcome',
        'Hi! Ask me anything about K3ui: I search the docs and FAQ, for free and right in your browser.',
      ),
    );
    const row = document.createElement('div');
    row.className = 'assistant-suggestions';
    const fallbacks = [
      'How do I install K3ui?',
      'Change the theme color',
      'List components',
      'Is it free?',
    ];
    fallbacks.forEach((fb, i) => {
      const label = t(`playground.assistant.suggest${i + 1}`, fb);
      const chip = document.createElement('k3-button');
      chip.setAttribute('variant', 'tonal');
      chip.setAttribute('size', 'sm');
      chip.textContent = label;
      chip.addEventListener('k3-click', () => {
        row.closest('.assistant-msg')?.remove();
        void send(label);
      });
      row.append(chip);
    });
    pushRow(row, 'ui');
  };

  const kbStatus = () => {
    const el = dialog.querySelector('#assistant-kb-status') as HTMLElement | null;
    if (!el) return;
    const n = userKnowledgeCount();
    el.textContent = n
      ? t('playground.assistant.kbCount', 'Personal entries active: {n}.').replace(
          '{n}',
          String(n),
        )
      : t('playground.assistant.kbEmpty', 'No personal data.');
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
      'k3-list',
      'k3-list-item',
      'k3-chip',
      'k3-codeblock',
    ]);
    greeting.markEngaged();
    void ensureKnowledge(t);
    loadSettingsForm();
    kbStatus();
    showWelcome();
    /* Local needs no key — only open settings for cloud without a key. */
    if (getAssistantConfig().provider !== 'local' && !hasAssistantKey()) {
      settings().hidden = false;
    }
    setPose('idle');
    await dialog.show?.();
    queueMicrotask(() => input()?.focus?.());
  };

  /* ── Slash commands (Discord-style) ───────────────────────────────── */
  commandRegistry.register(createK3uiCommand(t));
  let cmdMenu: CommandMenu | null = null;

  const navigate = (href: string) => {
    if (href.startsWith('#')) {
      if (location.hash !== href) location.hash = href;
      void dialog.hide?.('user');
    } else {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  const runAction = (a: EmbedAction) => {
    if (a.command) void runCommand(a.command);
    else if (a.href) navigate(a.href);
    else if (a.run) {
      void Promise.resolve(a.run()).then((r) => appendCommandReply(a.label, replyParts(r)));
    }
  };

  const msIcon = (name: string, slot?: string) => {
    const icon = document.createElement('span');
    icon.className = 'ms notranslate';
    icon.setAttribute('translate', 'no');
    icon.setAttribute('aria-hidden', 'true');
    icon.dataset.k3Icon = name;
    if (slot) icon.slot = slot;
    return icon;
  };

  /** Embed → DOM (textContent only — never innerHTML with command data). */
  const renderEmbed = (embed: CommandEmbed): HTMLElement => {
    const box = document.createElement('div');
    box.className = 'assistant-embed';
    if (embed.tone === 'error') box.dataset.tone = 'error';
    const title = document.createElement(embed.href ? 'a' : 'strong');
    title.className = 'assistant-embed-title';
    title.textContent = embed.title;
    if (embed.href && title instanceof HTMLAnchorElement) {
      const href = embed.href;
      title.href = href;
      title.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(href);
      });
    }
    box.append(title);
    if (embed.description) {
      const p = document.createElement('p');
      p.className = 'assistant-embed-desc';
      p.textContent = embed.description;
      box.append(p);
    }
    if (embed.fields?.length) {
      const dl = document.createElement('dl');
      dl.className = 'assistant-embed-fields';
      for (const f of embed.fields) {
        const item = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = f.name;
        const dd = document.createElement('dd');
        dd.textContent = f.value;
        item.append(dt, dd);
        dl.append(item);
      }
      box.append(dl);
    }
    for (const group of embed.chipGroups ?? []) {
      if (group.name) {
        const h = document.createElement('div');
        h.className = 'assistant-embed-group';
        h.textContent = group.name;
        box.append(h);
      }
      const row = document.createElement('div');
      row.className = 'assistant-embed-chips';
      for (const c of group.chips) {
        const chip = document.createElement('k3-chip');
        chip.setAttribute('variant', 'assist');
        chip.textContent = c.label;
        chip.addEventListener('click', () => runAction(c));
        row.append(chip);
      }
      box.append(row);
    }
    if (embed.code) {
      if (customElements.get('k3-codeblock')) {
        const block = document.createElement('k3-codeblock') as HTMLElement & {
          code?: string;
          language?: string;
        };
        block.language = embed.code.language;
        block.code = embed.code.code;
        block.setAttribute('show-copy', '');
        box.append(block);
      } else {
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        code.textContent = embed.code.code;
        pre.append(code);
        box.append(pre);
      }
    }
    if (embed.actions?.length) {
      const row = document.createElement('div');
      row.className = 'assistant-embed-actions';
      for (const a of embed.actions) {
        const btn = document.createElement('k3-button');
        btn.setAttribute('variant', a.variant ?? 'tonal');
        btn.setAttribute('size', 'sm');
        if (a.icon) btn.append(msIcon(a.icon, 'icon'));
        btn.append(document.createTextNode(a.label));
        btn.addEventListener('k3-click', () => runAction(a));
        row.append(btn);
      }
      box.append(row);
    }
    if (embed.footer) {
      const f = document.createElement('div');
      f.className = 'assistant-embed-footer';
      f.textContent = embed.footer;
      box.append(f);
    }
    return box;
  };

  /** Bot reply with Discord's "↳ used /command" header. */
  const appendCommandReply = (
    used: ParsedCommand | string,
    parts: Array<string | CommandEmbed>,
  ) => {
    const bubble = document.createElement('k3-bubble');
    bubble.setAttribute('placement', 'start');
    bubble.setAttribute('color', 'surface');
    bubble.classList.add('assistant-cmd-reply');
    const header = document.createElement('span');
    header.slot = 'header';
    header.className = 'assistant-cmd-used';
    header.append(msIcon('reply'));
    const name = document.createElement('strong');
    if (typeof used === 'string') {
      name.textContent = used;
      header.append(name);
    } else {
      name.textContent = `/${used.name}`;
      header.append(name);
      for (const [k, v] of Object.entries(used.args)) {
        const pill = document.createElement('span');
        pill.className = 'assistant-cmd-pill';
        pill.textContent = `${k}: ${v}`;
        header.append(pill);
      }
    }
    bubble.append(header);
    for (const part of parts) {
      if (typeof part === 'string') {
        const p = document.createElement('div');
        p.innerHTML = richReply(part);
        bubble.append(p);
      } else {
        bubble.append(renderEmbed(part));
      }
    }
    panel()?.setAttribute('data-chatting', '');
    pushRow(bubble, 'ai');
  };

  const runCommand = async (line: string) => {
    const lang = (document.documentElement.lang || 'fr').startsWith('en') ? 'en' : 'fr';
    const parsed = commandRegistry.parse(line);
    if (!parsed) return;
    if (!parsed.command) {
      appendCommandReply(line.split(/\s/)[0] || '/', [
        t('playground.assistant.cmd.unknown', 'Unknown command: /{name}. Type / to see the commands.').replace(
          '{name}',
          parsed.name,
        ),
      ]);
      return;
    }
    if (parsed.missing) {
      appendCommandReply(parsed, [
        t('playground.assistant.cmd.missing', 'Missing option: {name}').replace(
          '{name}',
          parsed.missing.name,
        ),
      ]);
      return;
    }
    try {
      const res = await commandRegistry.execute(line, { lang });
      if (res) appendCommandReply(res.parsed, replyParts(res.reply));
    } catch (e) {
      appendCommandReply(parsed, [String((e as Error)?.message || e)]);
    }
  };

  const send = async (forced?: string) => {
    const field = input();
    const q = (forced ?? field?.value ?? '').toString().trim();
    if (!q || busy) return;
    if (q.startsWith('/')) {
      cmdMenu?.close();
      if (field) field.value = '';
      showErr(null);
      await runCommand(q);
      return;
    }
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

    panel()?.setAttribute('data-chatting', '');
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
          pin();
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
      else if (aiBubble) (aiBubble as HTMLElement).innerHTML = richReply(reply || streamed);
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

  dialog
    .querySelector('#assistant-settings-toggle')
    ?.addEventListener('k3-click', () => {
      const panel = settings();
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        loadSettingsForm();
        kbStatus();
      }
    });

  const kbFile = () =>
    dialog.querySelector('#assistant-kb-file') as HTMLInputElement | null;
  dialog.querySelector('#assistant-kb-import')?.addEventListener('k3-click', () => {
    kbFile()?.click();
  });
  kbFile()?.addEventListener('change', () => {
    void (async () => {
      const input = kbFile();
      const file = input?.files?.[0];
      if (!input || !file) return;
      const n = importUserKnowledge(await file.text());
      input.value = '';
      const msg = settingsMsg();
      msg.hidden = false;
      msg.textContent = n
        ? t('playground.assistant.kbCount', 'Personal entries active: {n}.').replace(
            '{n}',
            String(n),
          )
        : t(
            'playground.assistant.kbInvalid',
            'Unrecognised file: use “## Question” (Markdown) or [{ "q": …, "a": … }] (JSON).',
          );
      kbStatus();
    })();
  });
  dialog.querySelector('#assistant-kb-clear')?.addEventListener('k3-click', () => {
    clearUserKnowledge();
    kbStatus();
  });

  dialog.querySelector('#assistant-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    void send();
  });

  /* Daily greeting + "need help?" nudge next to the orb. */
  const greeting = mountGreeting({
    anchor: () => trigger,
    t,
    onOpen: () => void openDialog(),
    onPose: (pose) => {
      if (!dialog.open) {
        const orb = orbShell();
        if (orb) orb.pose = pose;
      }
    },
    isDialogOpen: () => !!dialog.open,
  });
  const kApi = exposeKnowledgeApi();
  kApi.command = (def) => {
    commandRegistry.register(def);
  };
  kApi.commands = () => commandRegistry.list().map((c) => c.name);

  const formEl = dialog.querySelector('#assistant-form') as HTMLElement | null;
  const fieldEl = input();
  if (formEl && fieldEl) {
    cmdMenu = attachCommandMenu({
      field: fieldEl,
      container: formEl,
      registry: commandRegistry,
      t,
      placement: 'above',
    });
  }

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
        'k3-list',
        'k3-list-item',
        'k3-chip',
        'k3-codeblock',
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
    greeting.dispose();
    cmdMenu?.dispose();
    trigger.removeEventListener('click', onTrigger);
    trigger.remove();
    dialog.remove();
  };
}

/** @deprecated chips removed — kept for import stability */
export function assistantChipLocale(_t: TranslateFn): 'fr' | 'en' {
  return (document.documentElement.lang || '').startsWith('fr') ? 'fr' : 'en';
}
