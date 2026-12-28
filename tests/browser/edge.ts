import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import type { PageSpec } from '../../src/pages.ts';

export const ray = '81df797b633c2024';
export const ip = '2001:0db8:1234:5678:90ab:cdef:1234:5678';
export const errorText = 'The origin returned an unexpected response.';
export const platform = '/cdn-cgi/challenge-platform/widget.js';

// Simulate the edge inserting content before delivery. No calls to a live zone or CAPTCHA.
export async function visit(page: Page, spec: PageSpec) {
  const html = readFileSync(`${spec.id}.html`, 'utf8')
    .replaceAll('::RAY_ID::', ray)
    .replaceAll('::CLIENT_IP::', ip)
    .replaceAll('::GEO::', 'BR')
    .replace(/::CLOUDFLARE_ERROR_\d+S_BOX::/, `<div id="cf-error-details">${errorText}</div>`)
    .replace('::CF_WIDGET_BOX::', `<script src="${platform}"></script>`);
  const status = spec.id === '500' ? 502 : spec.id === '429' ? 429 : 403;
  await page.route(`**${platform}`, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `const frame = document.createElement('iframe');
      frame.title = 'Test verification';
      frame.width = '300';
      frame.height = '65';
      frame.style.border = 'none';
      frame.srcdoc = '<button type="button">Verify</button>';
      document.currentScript.after(frame);`,
    }),
  );
  await page.route('**/fixture?test=1', (route) =>
    route.fulfill({ status, contentType: 'text/html; charset=utf-8', body: html }),
  );
  const response = await page.goto('/fixture?test=1');
  if (response?.status() !== status) throw Error('Fixture was not served');
}
