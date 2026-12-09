import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { runAssistantTool, ASSISTANT_TOOLS } from '../../playground/assistant/tools.js';
import { slimHistory, type ChatMsg } from '../../playground/assistant/brain.js';
import {
  getAssistantConfig,
  hasAssistantKey,
  sanitizeApiKey,
  saveAssistantConfig,
} from '../../playground/assistant/config.js';
import {
  planLocalTurn,
  runLocalTurn,
} from '../../playground/assistant/local.js';
import { resolveAssistantPageId } from '../../playground/catalog.js';

const t = (key: string, fallback?: string) => fallback || key;

describe('assistant tools', () => {
  it('exposes the expected tool names', () => {
    const names = ASSISTANT_TOOLS.map((x) => x.function.name);
    expect(names).toEqual([
      'search_docs',
      'open_page',
      'suggest_markup',
      'list_components',
      'explain_token',
      'get_page_specs',
      'answer_question',
    ]);
  });

  it('search_docs returns catalog hits', async () => {
    const r = await runAssistantTool(
      'search_docs',
      JSON.stringify({ query: 'button', limit: 5 }),
      t,
    );
    expect(r.ok).toBe(true);
    const hits = JSON.parse(r.text) as Array<{ id: string }>;
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.id.includes('button'))).toBe(true);
  });

  it('explain_token knows spacing and layout', async () => {
    const space = await runAssistantTool(
      'explain_token',
      JSON.stringify({ query: 'space200' }),
      t,
    );
    expect(space.ok).toBe(true);
    expect(space.text).toContain('16');

    const layout = await runAssistantTool(
      'explain_token',
      JSON.stringify({ query: 'layout' }),
      t,
    );
    expect(layout.ok).toBe(true);
    expect(layout.text).toContain('breakpoints');
  });

  it('suggest_markup returns Usage for known pages', async () => {
    const r = await runAssistantTool(
      'suggest_markup',
      JSON.stringify({ pageId: 'buttons' }),
      t,
    );
    expect(r.ok).toBe(true);
    const body = JSON.parse(r.text) as { html: string; components: string[] };
    expect(body.html).toContain('k3-button');
    expect(body.components.length).toBeGreaterThan(0);
  });

  it('list_components filters by product', async () => {
    const r = await runAssistantTool(
      'list_components',
      JSON.stringify({ product: 'k3ux', category: 'Animation' }),
      t,
    );
    expect(r.ok).toBe(true);
    const body = JSON.parse(r.text) as {
      items: Array<{ product: string; category: string }>;
    };
    expect(body.items.every((i) => i.product === 'k3ux')).toBe(true);
  });

  it('open_page updates the location hash', async () => {
    const prev = location.hash;
    const r = await runAssistantTool(
      'open_page',
      JSON.stringify({ pageId: 'buttons' }),
      t,
    );
    expect(r.ok).toBe(true);
    expect(location.hash).toBe('#/buttons');
    location.hash = prev;
  });
});

describe('assistant brain helpers', () => {
  it('slimHistory drops tool turns and keeps recent user/assistant', () => {
    const messages: ChatMsg[] = [
      { role: 'user', content: 'hi' },
      {
        role: 'assistant',
        content: '',
        tool_calls: [
          {
            id: '1',
            type: 'function',
            function: { name: 'search_docs', arguments: '{}' },
          },
        ],
      },
      { role: 'tool', tool_call_id: '1', content: '[]' },
      { role: 'assistant', content: 'Found buttons.' },
    ];
    const slim = slimHistory(messages);
    expect(slim.every((m) => m.role === 'user' || m.role === 'assistant')).toBe(
      true,
    );
    expect(slim.at(-1)).toEqual({ role: 'assistant', content: 'Found buttons.' });
  });
});

describe('assistant config', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    localStorage.clear();
  });

  it('defaults to local and needs no key', () => {
    expect(getAssistantConfig().provider).toBe('local');
    expect(hasAssistantKey()).toBe(true);
  });

  it('stores a Groq key when cloud is selected', () => {
    saveAssistantConfig({
      provider: 'groq',
      key: 'gsk_test_key_long_enough',
      model: 'llama-3.1-8b-instant',
    });
    expect(getAssistantConfig()).toEqual({
      key: 'gsk_test_key_long_enough',
      model: 'llama-3.1-8b-instant',
      provider: 'groq',
    });
  });

  it('sanitizes pasted keys', () => {
    expect(sanitizeApiKey('  "AQ.abc def"  ')).toBe('AQ.abcdef');
    expect(sanitizeApiKey('Bearer AIzaSyTest')).toBe('AIzaSyTest');
  });
});

describe('local assistant', () => {
  it('resolves k3-* tags to catalog pages', () => {
    expect(resolveAssistantPageId('k3-button')).toBe('buttons');
    expect(resolveAssistantPageId('button')).toBe('buttons');
    expect(resolveAssistantPageId('k3-card')).toBe('card');
    expect(resolveAssistantPageId('k3-dialog')).toBe('dialog');
    expect(resolveAssistantPageId('k3-sheet')).toBe('sheet');
    expect(resolveAssistantPageId('k3-nav-bar')).toBe('navigation-bar');
    expect(resolveAssistantPageId('k3-search')).toBe('search-view');
    expect(resolveAssistantPageId('k3-loading-indicator')).toBe('loading');
    expect(resolveAssistantPageId('k3-top-app-bar')).toBe('app-bar');
    expect(resolveAssistantPageId('k3-chip-set')).toBe('chip');
    expect(resolveAssistantPageId('k3-icon-button')).toBe('buttons-icon');
    expect(resolveAssistantPageId('k3-extended-fab')).toBe('fab-extended');
    expect(resolveAssistantPageId('k3-menu-item')).toBe('menu');
    expect(resolveAssistantPageId('k3-accordion')).toBe('expansion-panel');
    expect(resolveAssistantPageId('k3-bottom-sheet')).toBe('sheet');
    expect(resolveAssistantPageId('k3-avatar-group')).toBe('avatar');
  });

  it('plans markup for “comment utiliser k3-button”', () => {
    const plan = planLocalTurn('Comment utiliser k3-button ?');
    expect(plan.replyKey).toBe('markup');
    expect(plan.tools.some((x) => x.name === 'suggest_markup')).toBe(true);
    expect(plan.tools.some((x) => x.args.pageId === 'buttons')).toBe(true);
  });

  it('plans open for “ouvre k3-button” / “ouvre k3-card” / home', () => {
    expect(planLocalTurn('ouvre k3-button')).toEqual({
      replyKey: 'open',
      tools: [{ name: 'open_page', args: { pageId: 'buttons' } }],
    });
    expect(planLocalTurn('ouvre k3-card')).toEqual({
      replyKey: 'open',
      tools: [{ name: 'open_page', args: { pageId: 'card' } }],
    });
    expect(planLocalTurn('ouvre home')).toEqual({
      replyKey: 'open',
      tools: [{ name: 'open_page', args: { pageId: 'home' } }],
    });
    expect(planLocalTurn('accueil')).toEqual({
      replyKey: 'open',
      tools: [{ name: 'open_page', args: { pageId: 'home' } }],
    });
  });

  it('open_page navigates hub pages (home / start / pack / showcase / sponsors)', async () => {
    const prev = location.hash;
    const cases: Array<[string, string]> = [
      ['home', '#/home'],
      ['start', '#/quick-start'],
      ['démarrage', '#/quick-start'],
      ['pack', '#/pack'],
      ['demo', '#/showcase'],
      ['exemple', '#/showcase'],
      ['sponsors', '#/sponsors'],
    ];
    for (const [pageId, hash] of cases) {
      const r = await runAssistantTool(
        'open_page',
        JSON.stringify({ pageId }),
        t,
      );
      expect(r.ok, pageId).toBe(true);
      expect(location.hash, pageId).toBe(hash);
    }
    expect(planLocalTurn('ouvre démarrage').tools[0]).toEqual({
      name: 'open_page',
      args: { pageId: 'quick-start' },
    });
    expect(planLocalTurn('ouvre showcase').tools[0]).toEqual({
      name: 'open_page',
      args: { pageId: 'showcase' },
    });
    expect(planLocalTurn('sponsors').tools[0]).toEqual({
      name: 'open_page',
      args: { pageId: 'sponsors' },
    });
    location.hash = prev;
  });

  it('plans token explain for space200', () => {
    const plan = planLocalTurn('C’est quoi space200 ?');
    expect(plan.replyKey).toBe('token');
    expect(plan.tools[0]?.name).toBe('explain_token');
  });

  it('returns a usage snippet without any API key', async () => {
    const { reply } = await runLocalTurn(
      [],
      'Comment utiliser k3-button ?',
      t,
    );
    expect(reply.length).toBeGreaterThan(20);
    expect(/k3-button|Usage|snippet|button|buttons/i.test(reply)).toBe(true);
  });

  it('open_page navigates for k3-button', async () => {
    const prev = location.hash;
    const r = await runAssistantTool(
      'open_page',
      JSON.stringify({ pageId: 'k3-button' }),
      t,
    );
    expect(r.ok).toBe(true);
    expect(location.hash).toBe('#/buttons');
    location.hash = prev;
  });
});
