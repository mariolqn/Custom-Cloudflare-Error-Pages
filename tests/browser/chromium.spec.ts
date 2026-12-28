import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { pages } from '../../src/pages.ts';
import { visit } from './edge.ts';

async function checkAccessibility(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    result.violations.map(({ id, nodes }) => ({
      id,
      findings: nodes.map((node) => [node.target, node.failureSummary]),
    })),
  ).toEqual([]);
}

for (const spec of pages) {
  test(`@a11y ${spec.id} passes axe in both themes`, async ({ page }) => {
    await visit(page, spec);
    await checkAccessibility(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.theme').click();
    if (spec.kind === 'error') await page.locator('.more').click();
    await page.locator('.ip summary').click();
    await checkAccessibility(page);
  });
}

test('@a11y preview navigation has accessible labels, contrast and targets', async ({ page }) => {
  await page.goto('/');
  await page.locator('.picker summary').click();
  await checkAccessibility(page);
});

test('offline notice reacts to connectivity without automatically retrying', async ({
  page,
  context,
}) => {
  await page.goto('/');
  let reloads = 0;
  page.on('request', () => {
    reloads++;
  });
  await context.setOffline(true);
  await expect(page.getByRole('alert')).toContainText('offline');
  await context.setOffline(false);
  await expect(page.locator('.offline')).toBeHidden();
  expect(reloads).toBe(0);
});

test('the actual response status is used when the browser exposes it', async ({ page }) => {
  await visit(page, pages[0]);
  await expect(page.locator('.badge')).toHaveText('Error 502');
});

test('reduced motion, a long host, and a narrow display do not obscure the controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const host = `${'a'.repeat(60)}.example.test`;
  await page.route(`https://${host}/`, async (route) => {
    const file = await page.request.get('/500.html');
    const body = (await file.text())
      .replace('::CLOUDFLARE_ERROR_500S_BOX::', `<pre>${'x'.repeat(300)}</pre>`)
      .replace('::RAY_ID::', '1234567890abcdef')
      .replace('::CLIENT_IP::', '192.0.2.1');
    await route.fulfill({ status: 503, contentType: 'text/html', body });
  });
  await page.goto(`https://${host}/`);
  await expect(page.locator('.brand')).toHaveText(host);
  await page.locator('.more').click();
  await expect(page.locator('.error-box pre')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.locator('.theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the full server error and request details fit on a short laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(720);
  await page.locator('.more').click();
  await expect(page.locator('.details')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('footer')).toBeInViewport({ ratio: 1 });
});

for (const [id, theme, width, height] of [
  ['500', 'light', 1280, 800],
  ['429', 'dark', 390, 844],
  ['managed-challenge', 'light', 390, 844],
] as const) {
  test(`@visual ${id} ${theme} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(`/#${id}`);
    await page.evaluate(() => document.fonts.ready);
    // The mobile layouts have distinct font rasterization on Linux and macOS.
    const name = `${id}-${theme}.png`;
    const baseline = width === 390 && process.platform === 'linux' ? ['linux', name] : [name];
    await expect(page).toHaveScreenshot(baseline, { fullPage: true });
  });
}
