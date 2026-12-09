import { describe, it, expect } from 'vitest';
import {
  KnowledgeBase,
  htmlToEntries,
  looksLikeQuestion,
  normalizeKnowledgeJson,
  parseKnowledgeMarkdown,
  parseKnowledgeText,
  readInlineKnowledge,
  smallTalk,
  stemWord,
  tokenize,
} from '../../playground/assistant/knowledge.js';
import faqFr from '../../playground/assistant/faq.fr.md?raw';
import faqEn from '../../playground/assistant/faq.en.md?raw';

function faqBase(): KnowledgeBase {
  return new KnowledgeBase()
    .add(parseKnowledgeMarkdown(faqFr, { source: 'faq', lang: 'fr' }))
    .add(parseKnowledgeMarkdown(faqEn, { source: 'faq', lang: 'en' }));
}

describe('knowledge — text', () => {
  it('folds accents, drops stopwords and elisions, stems plurals', () => {
    expect(tokenize('Comment changer les couleurs du thème ?')).toEqual([
      'chang',
      'couleur',
      'them',
    ]);
    expect(tokenize("l'installation")).toEqual(['install']);
    expect(stemWord('boutons')).toBe('bouton');
    expect(stemWord('box')).toBe('box');
  });

  it('keeps k3 tags whole and split', () => {
    expect(tokenize('k3-button')).toEqual(['k3-button', 'button']);
  });

  it('detects questions vs commands', () => {
    expect(looksLikeQuestion('comment installer k3ui')).toBe(true);
    expect(looksLikeQuestion('est-ce gratuit ?')).toBe(true);
    expect(looksLikeQuestion('ouvre dialog')).toBe(false);
  });

  it('answers small talk in the right language', () => {
    expect(smallTalk('Bonjour !')).toMatch(/^Bonjour/);
    expect(smallTalk('hello', 'en')).toMatch(/^Hello/);
    expect(smallTalk('merci beaucoup')).toMatch(/plaisir/);
    expect(smallTalk("besoin d'aide ?")).toMatch(/Je peux/);
    expect(smallTalk('comment installer')).toBeNull();
  });
});

describe('knowledge — FAQ answers', () => {
  const kb = faqBase();

  it.each([
    ['comment changer la couleur du thème ?', /seed/],
    ['mode sombre', /dark/],
    ['est-ce que k3ui est gratuit', /MIT/],
    ['comment installer k3ui', /npm i @kam3leon\/k3ui/],
    ['le bundle est trop lourd', /k3ui\/lazy/],
    ['ça marche avec react ?', /k3ui-react/],
    ['comment ajouter mes propres données à l’assistant ?', /Markdown/],
  ])('fr: %s', (q, re) => {
    const a = kb.answer(q, { lang: 'fr' });
    expect(a, q).not.toBeNull();
    expect(a!.text).toMatch(re);
    expect(a!.entry.lang).toBe('fr');
  });

  it('prefers English entries for English questions', () => {
    const a = kb.answer('how do I enable dark mode?', { lang: 'en' });
    expect(a?.entry.lang).toBe('en');
    expect(a?.text).toMatch(/mode: 'dark'/);
  });

  it('returns null instead of a wrong answer when nothing matches', () => {
    expect(kb.answer('recette de la tarte aux pommes', { lang: 'fr' })).toBeNull();
  });

  it('carries the link of the entry', () => {
    expect(kb.answer('pack builder', { lang: 'fr' })?.entry.href).toBe('#/pack');
  });
});

describe('knowledge — feeding', () => {
  it('parses markdown with variants and link', () => {
    const [e] = parseKnowledgeMarkdown(
      '## Horaires ?\n? heures d’ouverture | quand êtes-vous ouverts\nDu lundi au vendredi, 9h–18h.\n→ /contact',
      { source: 'shop' },
    );
    expect(e!.title).toBe('Horaires ?');
    expect(e!.questions).toContain('quand êtes-vous ouverts');
    expect(e!.href).toBe('/contact');
    expect(e!.text).toBe('Du lundi au vendredi, 9h–18h.');
  });

  it('user data answers user questions', () => {
    const kb = new KnowledgeBase().add(
      parseKnowledgeText(
        JSON.stringify([
          { q: 'Quels sont vos délais de livraison ?', a: 'Livraison en 48 h en France.' },
          { q: 'Puis-je retourner un article ?', a: 'Oui, sous 30 jours.' },
        ]),
        { source: 'user' },
      ),
    );
    expect(kb.answer('délai de livraison')?.text).toMatch(/48 h/);
    expect(kb.answer('retour article')?.text).toMatch(/30 jours/);
    kb.removeSource('user');
    expect(kb.size).toBe(0);
  });

  it('accepts { entries } JSON and skips invalid rows', () => {
    const list = normalizeKnowledgeJson({ entries: [{ q: 'a', a: 'b' }, { q: 'x' }, 3] });
    expect(list).toHaveLength(1);
  });

  it('splits an HTML page by headings and extracts the matching sentences', () => {
    const html =
      '<p>Intro du composant bouton, utilisé pour les actions principales de la page.</p>' +
      '<h2>Variantes</h2><p>Le bouton existe en filled, tonal, outlined et text. Choisissez filled pour l’action principale.</p>' +
      '<h2>Accessibilité</h2><p>Le bouton reçoit le focus au clavier. Le label est lu par les lecteurs d’écran.</p>';
    const entries = htmlToEntries('buttons', html, { title: 'Boutons' });
    expect(entries.map((e) => e.title)).toEqual([
      'Boutons',
      'Boutons — Variantes',
      'Boutons — Accessibilité',
    ]);
    const kb = new KnowledgeBase().add(entries);
    const a = kb.answer('quelles variantes de bouton ?');
    expect(a?.entry.title).toBe('Boutons — Variantes');
    expect(a?.entry.href).toBe('#/buttons');
  });

  it('reads inline <script data-k3-knowledge> blocks', () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<script type="text/markdown" data-k3-knowledge="shop" lang="fr">## Livraison ?\nGratuite dès 50 €.</script>';
    const entries = readInlineKnowledge(host);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.source).toBe('shop');
    expect(entries[0]!.lang).toBe('fr');
  });
});
