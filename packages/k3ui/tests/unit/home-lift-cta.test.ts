import { afterEach, describe, expect, it, vi } from 'vitest';
import { MATERIAL_SHAPE_SVG } from '../../src/shapes/index.js';
import {
  fetchGithubStars,
  fetchNpmWeeklyDownloads,
  mountHomeLiftCta,
  syncHomeLiftCtaI18n,
} from '../../playground/home-lift-cta/mount.js';

const HOST_HTML = `
<section id="home-lift-cta" class="home-lift-cta" data-home-lift-cta>
  <div class="home-lift-cta__blobs" aria-hidden="true"></div>
  <div class="home-lift-cta__inner">
    <h2 data-i18n="playground.home.lift.title">Ready to build?</h2>
    <p data-i18n="playground.home.lift.lead">Free, open source, Material 3 for the web.</p>
    <div class="home-lift-cta__actions">
      <k3-button data-nav="quick-start"><span data-i18n="playground.home.lift.start">Get started</span></k3-button>
      <k3-button data-nav="pack"><span data-i18n="playground.home.lift.pack">Pack Builder</span></k3-button>
      <k3-button>
        <span data-home-lift-star-label data-i18n="playground.home.lift.star">Star on GitHub</span>
        <span class="visually-hidden" data-home-lift-stars hidden></span>
      </k3-button>
      <a class="home-lift-cta__npm" href="https://www.npmjs.com/package/@kam3leon/k3ui">
        <k3-button>
          <svg class="home-lift-cta__npm-mark" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464V8.826h-3.457v10.352H5.113z" />
          </svg>
          <span data-home-lift-npm-label data-i18n="playground.home.lift.npm">npm</span>
          <span class="visually-hidden" data-home-lift-downloads hidden></span>
        </k3-button>
      </a>
    </div>
  </div>
</section>`;

function stubApis(stars: number, downloads: number): ReturnType<typeof vi.fn> {
  return vi.fn(async (url: string) => {
    if (String(url).includes('api.npmjs.org')) {
      return { ok: true, json: async () => ({ downloads }) };
    }
    return { ok: true, json: async () => ({ stargazers_count: stars }) };
  });
}

describe('home-lift-cta', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('mounts Sunny + Flower blobs with spin wrappers', async () => {
    document.body.innerHTML = HOST_HTML;
    vi.stubGlobal('fetch', stubApis(42, 1368));
    await mountHomeLiftCta();
    const blobs = [...document.querySelectorAll<HTMLElement>('.home-lift-cta__blob')];
    expect(blobs.map((el) => el.dataset.shape)).toEqual(['Sunny', 'Flower']);
    expect(document.querySelectorAll('.home-lift-cta__spin')).toHaveLength(2);
    const paths = [...document.querySelectorAll('.home-lift-cta__shape path')].map((p) =>
      p.getAttribute('d'),
    );
    expect(paths[0]).toBe(MATERIAL_SHAPE_SVG.Sunny);
    expect(paths[1]).toBe(MATERIAL_SHAPE_SVG.Flower);
  });

  it('paints GitHub stars and npm weekly downloads on the CTAs', async () => {
    document.body.innerHTML = HOST_HTML;
    vi.stubGlobal('fetch', stubApis(42, 1368));
    await mountHomeLiftCta();
    expect(document.querySelector('[data-home-lift-star-label]')?.textContent).toBe(
      'Star on GitHub · 42',
    );
    expect(document.querySelector('[data-home-lift-stars]')?.textContent).toBe('42');
    expect(document.querySelector('[data-home-lift-npm-label]')?.textContent).toMatch(
      /^npm · 1[,.\s\u202f]?368$/,
    );
    expect(document.querySelector('[data-home-lift-downloads]')?.textContent).toBe('1368');
    expect(
      document.querySelector('.home-lift-cta__npm-mark path')?.getAttribute('fill'),
    ).toBe('currentColor');
  });

  it('fetchGithubStars caches in sessionStorage', async () => {
    const fetchMock = stubApis(7, 10);
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchGithubStars()).toBe(7);
    expect(await fetchGithubStars()).toBe(7);
    expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('github')).length).toBe(1);
  });

  it('fetchNpmWeeklyDownloads caches in sessionStorage', async () => {
    const fetchMock = stubApis(1, 99);
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchNpmWeeklyDownloads()).toBe(99);
    expect(await fetchNpmWeeklyDownloads()).toBe(99);
    expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('npmjs')).length).toBe(1);
  });

  it('syncHomeLiftCtaI18n refreshes copy', async () => {
    document.body.innerHTML = HOST_HTML;
    vi.stubGlobal('fetch', stubApis(3, 50));
    await mountHomeLiftCta();
    vi.stubGlobal('K3UI', {
      i18n: {
        t: (key: string) =>
          ({
            'playground.home.lift.title': 'Prêt à créer ?',
            'playground.home.lift.lead': 'Gratuit, open source, Material 3 pour le web.',
            'playground.home.lift.start': 'Commencer',
            'playground.home.lift.pack': 'Pack Builder',
            'playground.home.lift.star': 'Star sur GitHub',
            'playground.home.lift.npm': 'npm',
          })[key] ?? key,
      },
    });
    syncHomeLiftCtaI18n();
    expect(document.querySelector('[data-i18n="playground.home.lift.title"]')?.textContent).toBe(
      'Prêt à créer ?',
    );
    expect(document.querySelector('[data-home-lift-star-label]')?.textContent).toBe(
      'Star sur GitHub · 3',
    );
    expect(document.querySelector('[data-home-lift-npm-label]')?.textContent).toMatch(
      /^npm · 50$/,
    );
  });
});
