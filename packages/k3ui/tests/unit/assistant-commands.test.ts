import { describe, it, expect } from 'vitest';
import {
  CommandRegistry,
  replyParts,
  type CommandEmbed,
} from '../../playground/assistant/commands.js';
import {
  createK3uiCommand,
  k3uiComponents,
  matchK3uiComponents,
  resolveK3uiComponent,
} from '../../playground/assistant/command-k3ui.js';
import fr from '../../playground/i18n/fr.json';

const tFr = (key: string, fallback?: string) =>
  (fr as Record<string, string>)[key] ?? fallback ?? key;
const tEn = (_key: string, fallback?: string) => fallback ?? _key;

function registry(t = tFr) {
  return new CommandRegistry().register(createK3uiCommand(t));
}

describe('commands — registry & parsing', () => {
  it('rejects Discord-invalid names', () => {
    const r = new CommandRegistry();
    expect(() => r.register({ name: 'Mauvais Nom', description: '', run: () => '' })).toThrow();
    expect(() => r.register({ name: 'ok-name_2', description: '', run: () => '' })).not.toThrow();
  });

  it('parses positional and name:value options', () => {
    const r = registry();
    expect(r.parse('/k3ui boutons')?.args).toEqual({ composant: 'boutons' });
    expect(r.parse('/k3ui text field')?.args).toEqual({ composant: 'text field' });
    expect(r.parse('/k3ui composant: dialog')?.args).toEqual({ composant: 'dialog' });
    expect(r.parse('/K3UI')?.command?.name).toBe('k3ui');
    expect(r.parse('/inconnue x')?.command).toBeUndefined();
    expect(r.parse('bonjour')).toBeNull();
  });

  it('flags missing required options', () => {
    const r = new CommandRegistry().register({
      name: 'suivi',
      description: 'Suivre une commande',
      options: [{ name: 'numero', description: 'N°', required: true }],
      run: ({ numero }) => `Commande ${numero}`,
    });
    expect(r.parse('/suivi')?.missing?.name).toBe('numero');
    expect(r.parse('/suivi 42')?.missing).toBeUndefined();
  });

  it('suggests commands after "/" then option values after a space', () => {
    const r = registry();
    const cmds = r.suggest('/k3');
    expect(cmds?.mode).toBe('commands');
    expect(cmds?.items.map((i) => (i.kind === 'command' ? i.label : ''))).toEqual(['/k3ui']);
    expect(r.accept(cmds!.items[0]!)).toBe('/k3ui ');

    const opts = r.suggest('/k3ui bout');
    expect(opts?.mode).toBe('options');
    expect(opts?.option?.name).toBe('composant');
    const first = opts!.items[0]!;
    expect(first.kind === 'choice' && first.choice.value).toBe('buttons');
    expect(r.accept(first)).toBe('/k3ui buttons');
    expect(r.suggest('/k3ui ')!.items.length).toBeLessThanOrEqual(25);
    expect(r.suggest('hello')).toBeNull();
  });
});

describe('/k3ui', () => {
  it('only lists K3ui components (no k3ux, no styles)', () => {
    const list = k3uiComponents();
    expect(list.length).toBeGreaterThan(50);
    expect(list.every((c) => (c.product ?? 'k3ui') === 'k3ui')).toBe(true);
    expect(list.some((c) => c.category === 'Styles')).toBe(false);
  });

  it.each([
    ['buttons', 'buttons'],
    ['boutons', 'buttons'],
    ['Boutons', 'buttons'],
    ['bouton', 'buttons'],
    ['k3-button', 'buttons'],
    ['<k3-dialog>', 'dialog'],
    ['dialogue', 'dialog'],
    ['curseur', 'slider'],
  ])('resolves %s → %s', (q, id) => {
    expect(resolveK3uiComponent(q, tFr)?.id).toBe(id);
  });

  it('English UI resolves English names too', () => {
    expect(resolveK3uiComponent('buttons', tEn)?.id).toBe('buttons');
    expect(resolveK3uiComponent('date picker', tEn)?.id).toBe('date-picker');
  });

  it('ranks the family root first for an alias', () => {
    const ids = matchK3uiComponents('boutons', tFr).map((m) => m.component.id);
    expect(ids[0]).toBe('buttons');
    expect(ids).toContain('buttons-grid');
  });

  it('/k3ui alone → embed with every component as chips', async () => {
    const res = await registry().execute('/k3ui', { lang: 'fr' });
    const [embed] = replyParts(res!.reply) as CommandEmbed[];
    const chips = embed!.chipGroups!.flatMap((g) => g.chips);
    expect(chips).toHaveLength(k3uiComponents().length);
    expect(chips.some((c) => c.command === '/k3ui buttons')).toBe(true);
    expect(embed!.title).toMatch(String(k3uiComponents().length));
  });

  it('/k3ui boutons → component card with open + code actions', async () => {
    const res = await registry().execute('/k3ui boutons', { lang: 'fr' });
    const [embed] = replyParts(res!.reply) as CommandEmbed[];
    expect(embed!.title).toBe('Boutons');
    expect(embed!.href).toBe('#/buttons');
    expect(embed!.fields?.some((f) => f.value.includes('<k3-button>'))).toBe(true);
    const code = embed!.actions?.find((a) => a.run);
    const snippet = (await code!.run!()) as CommandEmbed;
    expect(snippet.code?.code).toMatch(/<k3-button/);
  });

  it('/k3ui with an unknown value → suggestions, not an error', async () => {
    const res = await registry().execute('/k3ui zzzz', { lang: 'fr' });
    const [embed] = replyParts(res!.reply) as CommandEmbed[];
    expect(embed!.tone).toBe('error');
    expect(embed!.title).toMatch(/zzzz/);
  });
});

describe('command menu (Discord-style picker)', () => {
  // Imported lazily so the DOM-free tests above stay independent.
  const setup = async () => {
    const { attachCommandMenu } = await import('../../playground/assistant/command-menu.js');
    const container = document.createElement('form');
    const field = document.createElement('input');
    container.append(field);
    document.body.append(container);
    const menu = attachCommandMenu({ field, container, registry: registry(), t: tFr });
    const type = (v: string) => {
      field.value = v;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const key = (k: string) => {
      const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
      field.dispatchEvent(e);
      return e;
    };
    const rows = () =>
      [...container.querySelectorAll('.assistant-cmd-list k3-list-item')].map((r) =>
        r.textContent?.trim(),
      );
    const cleanup = () => {
      menu.dispose();
      container.remove();
    };
    return { field, menu, type, key, rows, cleanup, container };
  };

  it('"/" lists commands, Enter picks one, then values autocomplete', async () => {
    const { field, menu, type, key, rows, cleanup } = await setup();
    type('/');
    expect(menu.open).toBe(true);
    expect(rows()[0]).toMatch(/^\/k3ui \[composant\]/);
    expect(key('Enter').defaultPrevented).toBe(true);
    expect(field.value).toBe('/k3ui ');

    type('/k3ui bout');
    expect(rows()[0]).toMatch(/^Boutons/);
    /* Enter on a value: picks the highlighted one AND lets the form submit. */
    const send = key('Enter');
    expect(field.value).toBe('/k3ui buttons');
    expect(send.defaultPrevented).toBe(false);
    expect(menu.open).toBe(false);

    /* Tab only fills (keeps editing). */
    type('/k3ui dial');
    expect(key('Tab').defaultPrevented).toBe(true);
    expect(field.value).toBe('/k3ui dialog');
    cleanup();
  });

  it('Enter on the empty optional value sends /k3ui (list) unless arrows were used', async () => {
    const { field, type, key, cleanup } = await setup();
    type('/k3ui ');
    expect(key('Enter').defaultPrevented).toBe(false);
    type('/k3ui ');
    key('ArrowDown');
    expect(key('Enter').defaultPrevented).toBe(false);
    expect(field.value).not.toBe('/k3ui ');
    cleanup();
  });

  it('Escape closes (and is swallowed so the dialog stays open)', async () => {
    const { menu, type, key, cleanup } = await setup();
    type('/k3');
    const esc = key('Escape');
    expect(esc.defaultPrevented).toBe(true);
    expect(menu.open).toBe(false);
    menu.refresh();
    expect(menu.open).toBe(false);
    type('/k3u');
    expect(menu.open).toBe(true);
    cleanup();
  });

  it('stays closed for normal questions', async () => {
    const { menu, type, cleanup } = await setup();
    type('comment installer k3ui ?');
    expect(menu.open).toBe(false);
    cleanup();
  });
});
