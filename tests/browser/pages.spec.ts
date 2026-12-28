import { expect, test, type Page } from '@playwright/test';
import { pages } from '../../src/pages.ts';
import { errorText, ip, platform, ray, visit } from './edge.ts';

async function expectFits(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  const layout = await page.evaluate(async () => {
    await document.fonts.ready;
    const { scrollWidth, clientWidth } = document.documentElement;
    const art = document.querySelector('.scene')!.getBoundingClientRect();
    const heading = document.querySelector('h1')!.getBoundingClientRect();
    return {
      overflow: scrollWidth - clientWidth,
      stacked: art.bottom <= heading.top,
      artWidth: art.width,
    };
  });
  expect(layout.overflow, `Horizontal overflow at ${width}px`).toBe(0);
  expect(layout.stacked).toBe(width <= 848);
  expect(layout.artWidth).toBeGreaterThan(150);
}

for (const spec of pages) {
  test(`${spec.id} handles Cloudflare content and fits phone, tablet and desktop`, async ({
    page,
  }) => {
    const errors: Error[] = [];
    const requests: string[] = [];
    page.on('pageerror', (error) => errors.push(error));
    page.on('request', (request) => requests.push(new URL(request.url()).pathname));

    await visit(page, spec);
    await expect(page).toHaveTitle(spec.title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(spec.title);
    await expect(page.locator('.brand')).toHaveText('127.0.0.1');
    await expect(page.locator('.ray code')).toHaveText(ray);
    await expect(page.locator('.ip code')).not.toBeVisible();
    await expect(page.locator('body')).not.toContainText(/::[A-Z0-9_]+::/);
    await expect(page.locator('.picker')).toHaveCount(0);
    await expectFits(page, 1280, 800);

    if (spec.kind === 'challenge') {
      await expect(page.getByTitle('Test verification')).toBeVisible();
      await expect(page.locator('.actions')).toHaveCount(0);
      expect(requests).toEqual(['/fixture', platform]);
    } else {
      expect(requests).toEqual(['/fixture']);
      await expect(page.locator('.details')).toBeHidden();
      await expect(page.locator('.retry')).toHaveCount(spec.code === '403' ? 0 : 1);
      await page.locator('.more').click();
      await expect(page.locator('.more')).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('.details')).toContainText(spec.help);
      if (spec.id === '1000' || spec.id === '500') {
        await expect(page.getByText(errorText)).toBeVisible();
      }
      if (spec.id === '500') {
        await expect(page.locator('.badge')).toHaveText(/Error (502|5xx)/);
      }
    }

    await page.locator('.ip summary').click();
    await expect(page.locator('.ip code')).toBeVisible();
    await expect(page.locator('.ip code')).toHaveText(ip);
    if (spec.id.startsWith('country-')) await expect(page.locator('.region')).toContainText('BR');
    await expectFits(page, 768, 1024);
    await expectFits(page, 320, 568);
    await page.locator('.ip summary').click();
    await expect(page.locator('.ip code')).not.toBeVisible();
    expect(errors).toEqual([]);
  });

  test(`${spec.id} standalone HTML opens directly without exposing placeholders`, async ({
    page,
  }) => {
    const response = await page.goto(`/${spec.id}.html`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('.brand')).toHaveText('Template preview');
    await expect(page.locator('.theme')).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/::[A-Z0-9_]+::/);
  });
}

test('the local server returns only the published templates and preview', async ({ request }) => {
  for (const path of [
    '/package.json',
    '/.git/config',
    '/tests/',
    '/src/style.css',
    '/bad%2findex.html',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  expect((await request.post('/500.html')).status()).toBe(405);
  const response = await request.head('/500.html');
  expect(response.headers()['content-type']).toContain('text/html');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  expect(response.headers()['cache-control']).toBe('no-store');
});
