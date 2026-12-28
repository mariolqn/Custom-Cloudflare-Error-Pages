import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { pages } from '../src/pages.ts';
import { render } from '../src/render.ts';

// Independent of the renderer. A change in Cloudflare requirements should be explicit here too.
const requiredTokens = {
  '500': ['::CLOUDFLARE_ERROR_500S_BOX::'],
  '1000': ['::CLOUDFLARE_ERROR_1000S_BOX::'],
  '429': [],
  waf: [],
  'country-block': ['::GEO::'],
  'country-challenge': ['::CF_WIDGET_BOX::', '::GEO::'],
  challenge: ['::CF_WIDGET_BOX::'],
  'js-challenge': ['::CF_WIDGET_BOX::'],
  'managed-challenge': ['::CF_WIDGET_BOX::'],
};

const assets = {
  css: 'body {}',
  font: '',
  script: 'void 0;',
  previewScript: 'void 1;',
  license: '',
};
const tokenPattern = /::[A-Z0-9_]+::/g;

it('keeps the public filenames and excludes the preview from the deployment catalog', () => {
  const ids = Object.keys(requiredTokens).sort();
  expect(pages.map((page) => page.id).sort()).toEqual(ids);
  expect(
    readdirSync('.')
      .filter((file) => file.endsWith('.html'))
      .sort(),
  ).toEqual([...ids, 'index'].map((id) => `${id}.html`).sort());
});

it('includes every case in the offline preview without live Cloudflare tokens', () => {
  const preview = render(assets);
  expect(preview.match(tokenPattern)).toBeNull();
  for (const id of Object.keys(requiredTokens)) {
    expect(preview).toContain(`data-preview="${id}"`);
    expect(preview).toContain(`data-page="${id}"`);
  }
  expect(preview).toContain(assets.previewScript);
});

describe.each(pages)('$id.html', (page) => {
  const html = readFileSync(`${page.id}.html`, 'utf8');
  const { document } = new JSDOM(html).window;
  const required = [...requiredTokens[page.id], '::RAY_ID::', '::CLIENT_IP::'].sort();

  it('places the exact tokens in the body, once each and outside all scripts', () => {
    const body = document.body.cloneNode(true) as HTMLElement;
    for (const el of body.querySelectorAll('script, style, noscript')) el.remove();
    expect(body.textContent.match(tokenPattern)?.sort()).toEqual(required);
    expect(html.match(tokenPattern)?.sort()).toEqual(required);
    expect(html).toMatch(/<head>[\s\S]+<\/head>/);
    expect(html).not.toMatch(/<meta[^>]+referrer|_cf_chl_opt/i);
    expect(html).not.toContain('data-preview=');
    expect(html).not.toContain('<template');
  });

  it('renders a single accessible headline and help before any client code runs', () => {
    const result = render(assets, page);
    expect(result).toContain(`<h1 id="title-${page.id}">${page.title}</h1>`);
    expect(result).toContain(page.description);
    expect(result).toContain('lang="en"');
    expect(result).toContain('<main ');
    expect(result).not.toContain(assets.previewScript);
    if (page.kind === 'challenge') {
      expect(result).toContain('<noscript>');
      expect(result).not.toContain('Try again');
    } else {
      expect(result).toContain(page.help);
    }
  });

  it('meets the Cloudflare limit and the smaller project transfer budget', () => {
    expect(Buffer.byteLength(html)).toBeLessThanOrEqual(1_500_000);
    expect(Buffer.byteLength(html)).toBeLessThan(90_000);
    expect(html).not.toMatch(/<(?:script|link|img|iframe|use)\b[^>]*(?:src|href)="(?!#|data:)/i);
    expect(html).not.toMatch(/@import|url\((?!#|data:)/i);
  });

  it('restricts authored scripts without blocking the challenge platform', () => {
    expect(html).not.toMatch(
      /\bon\w+=|<meta[^>]+refresh|\.innerHTML|console\.|sendBeacon|fetch\(/i,
    );
    expect(html).toContain('rel="noopener noreferrer"');
    if (page.kind === 'challenge') {
      expect(html).not.toMatch(/content-security-policy/i);
    } else {
      expect(document.scripts).toHaveLength(1);
      const digest = createHash('sha256').update(document.scripts[0]!.text).digest('base64');
      expect(html).toContain(`script-src 'sha256-${digest}';`);
      expect(html).toContain("default-src 'none'");
    }
  });
});
