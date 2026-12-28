import { pathToFileURL } from 'node:url';
import { test, expect } from '@playwright/test';
import { pages } from '../../src/pages.ts';
import { errorText, ray, visit } from './edge.ts';

test('retry makes a new GET for the original URL with its query, with no countdown', async ({
  page,
}) => {
  await visit(page, pages[0]);
  const request = page.waitForRequest('**/fixture?test=1');
  await page.getByRole('link', { name: 'Try again' }).click();
  expect((await request).method()).toBe('GET');
  await expect(page.locator('.ray code')).toHaveText(ray);
});

test('copying shares only the Ray ID and leaves sensitive data out of storage', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value;
        },
      },
    });
  });
  await visit(page, pages[3]);
  await page.locator('main .copy').click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', ray);
  await expect(page.getByRole('status')).toHaveText('Ray ID copied');
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('blocked clipboard access selects the ID for manual copy', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('No clipboard permission')) },
    });
  });
  await visit(page, pages[0]);
  await page.getByRole('button', { name: 'Copy Ray ID' }).click();
  await expect(page.getByRole('status')).toContainText('manually');
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(ray);
});

test('theme follows the OS until overridden and remembers only the theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    'cf-error-pages:theme': 'light',
  });
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('storage denial does not break the theme switcher or request information', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Blocked');
      },
    });
  });
  await visit(page, pages[0]);
  await page.locator('.theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.more').click();
  await expect(page.getByText(errorText)).toBeVisible();
  await page.locator('.more').click();
  await expect(page.getByText(errorText)).toBeHidden();
});

test('the security check and diagnostic fallback survive disabled JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const error = await context.newPage();
  await visit(error, pages[0]);
  await expect(error.getByText(errorText)).toBeVisible();
  await expect(error.locator('.retry')).toBeVisible();
  await expect(error.locator('button:visible')).toHaveCount(0);
  const challenge = await context.newPage();
  await visit(challenge, pages[5]);
  await expect(challenge.getByText(/enable javascript and cookies/i)).toBeVisible();
  await expect(challenge.locator('iframe')).toHaveCount(0);
  await context.close();
});

test('keyboard access, Escape and skip link work without losing the selected preview', async ({
  page,
  browserName,
}) => {
  // The default macOS WebKit shortcut for tabbing through links is Option-Tab.
  const nextLink = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.goto('/#429');
  await page.keyboard.press(nextLink);
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/#429$/);
  await page.locator('.picker summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.keyboard.press(nextLink);
  await expect(page.locator('[data-preview="500"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.locator('.picker summary')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('[data-preview="country-challenge"]')).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-preview="429"]')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading')).toHaveText('Verify your access');
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.locator('main')).toBeFocused();
});

test('the IP can be hidden with Escape and stays private when returning to the page', async ({
  page,
}) => {
  await page.goto('/country-block.html');
  const ip = page.locator('.ip summary');
  await ip.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.ip code')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ip code')).toBeHidden();
  await expect(ip).toBeFocused();
  await ip.click();
  await page.goto('/500.html');
  await page.goBack();
  await expect(page.locator('.ip code')).toBeHidden();
});

test('diagnostics use the space below the buttons and scroll into view on small screens', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const button = page.getByRole('button', { name: 'Error details' });
  const before = await button.boundingBox();
  await button.click();
  await expect(page.locator('.details')).toBeVisible();
  expect((await button.boundingBox())?.y).toBeCloseTo(before!.y, 0);
  await button.click();
  await page.setViewportSize({ width: 320, height: 568 });
  await button.click();
  await expect(page.locator('.details')).toBeInViewport({ ratio: 0.98 });
  await expect(button).toBeInViewport();
});

test('preview switches all nine cases, resets private details and supports history', async ({
  page,
}) => {
  await page.goto('/');
  for (const spec of pages) {
    await page.locator('.picker summary').click();
    await page.locator(`[data-preview="${spec.id}"]`).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(spec.title);
    await expect(page.locator('.picker [aria-current]')).toHaveText(spec.label);
    await expect(page.locator('.ip code')).not.toBeVisible();
    await page.locator('.ip summary').click();
    await expect(page.locator('.ip code')).toBeVisible();
    if (spec.kind === 'challenge') await expect(page.getByText('Challenge preview')).toBeVisible();
  }
  await page.goBack();
  await expect(page.getByRole('heading')).toHaveText('Checking your browser');
  await page.goto('/#unknown');
  await expect(page.getByRole('heading')).toHaveText('Server error');
});

test('opening the preview from disk and retrying preserves a bookmarked page', async ({ page }) => {
  const url = pathToFileURL('index.html');
  url.hash = '429';
  await page.goto(url.href);
  await expect(page.getByRole('heading')).toHaveText('Too many requests');
  const navigation = page.waitForEvent('load');
  await page.getByRole('link', { name: 'Try again' }).click();
  await navigation;
  await expect(page).toHaveURL(url.href);
  await expect(page.getByRole('heading')).toHaveText('Too many requests');
});
