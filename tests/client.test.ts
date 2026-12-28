import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, expect, it, vi } from 'vitest';
import { exampleRequest, type PageSpec } from '../src/pages.ts';

// New window per test. Exercise the source modules on the same markup shipped
// to visitors. The separate Playwright suite exercises the bundled scripts.
function page(id: PageSpec['id'] | 'index', resolved = false, url = 'https://shop.example/') {
  const source = readFileSync(`${id}.html`, 'utf8');
  const dom = new JSDOM(resolved ? source.replace('::RAY_ID::', '1a2b3c4d') : source, { url });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  const preference = Object.assign(new window.EventTarget(), { matches: false });
  const clipboard = {
    writeText: vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined),
  };
  const navigation = vi.fn<() => { responseStatus: number }[]>(() => []);
  const location = { hash: window.location.hash, reload: vi.fn() };
  const network = { onLine: true, clipboard };
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('navigator', network);
  vi.stubGlobal('Element', window.Element);
  vi.stubGlobal('performance', {
    getEntriesByType: navigation,
    now: performance.now.bind(performance),
  });
  vi.stubGlobal('location', location);
  vi.stubGlobal('localStorage', window.localStorage);
  vi.stubGlobal('matchMedia', () => preference);

  const get = <T extends HTMLElement = HTMLElement>(selector: string) => {
    const el = window.document.querySelector<T>(selector);
    if (!el) throw Error(`Missing ${selector}`);
    return el;
  };
  return { dom, window, get, preference, clipboard, network, navigation, location };
}

afterEach(() => {
  window.close();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each(['500', '429', 'country-block', 'country-challenge'] as const)(
  'keeps raw %s templates readable',
  async (id) => {
    const { get } = page(id);
    await import('../src/browser.ts');
    expect(get('.brand span').textContent).toBe('Template preview');
    expect(get('.ray code').textContent).toBe(exampleRequest.ray);
    expect(get('.ip code').textContent).toBe(exampleRequest.ip);
    expect(get('main').textContent).not.toContain('::');
    if (id.startsWith('country-'))
      expect(get('.region').textContent).toContain(exampleRequest.region);
  },
);

it.each([0, 499, 500, 599, 600])(
  'only displays a real 5xx status on the server template (%i)',
  async (responseStatus) => {
    const { get, navigation } = page('500', true);
    navigation.mockReturnValue([{ responseStatus }]);
    await import('../src/browser.ts');
    expect(get('.brand span').textContent).toBe('shop.example');
    expect(get('.badge').textContent).toBe(
      responseStatus >= 500 && responseStatus < 600 ? `Error ${responseStatus}` : 'Error 5xx',
    );
    expect(get('.details').hidden).toBe(true);
    get('.more').click();
    expect(get('.details').hidden).toBe(false);
    expect(get('.more').getAttribute('aria-expanded')).toBe('true');
    get('.more').click();
    expect(get('.details').hidden).toBe(true);
  },
);

it('leaves the challenge intact even if the host reports a server error', async () => {
  const { navigation, get } = page('managed-challenge', true);
  navigation.mockReturnValue([{ responseStatus: 503 }]);
  get('.widget').textContent = 'Verification in progress';
  await import('../src/browser.ts');
  expect(get('.widget').textContent).toBe('Verification in progress');
  expect(get('.badge').textContent).toBe('Verification');
});

it('retains the fallback brand for a saved response opened without a hostname', async () => {
  const { dom, get } = page('500', true);
  dom.reconfigure({ url: 'file:///saved-error.html' });
  await import('../src/browser.ts');
  expect(get('.brand span').textContent).toBe('Site status');
});

it('copies the actual ID and clears the confirmation after three seconds', async () => {
  vi.useFakeTimers();
  const { clipboard, get } = page('waf', true);
  await import('../src/browser.ts');
  get('main .copy').click();
  await vi.advanceTimersByTimeAsync(0);
  expect(clipboard.writeText).toHaveBeenCalledWith('1a2b3c4d');
  expect(get('.feedback').textContent).toBe('Ray ID copied');
  await vi.advanceTimersByTimeAsync(3000);
  expect(get('.feedback').textContent).toBe('');
});

it('makes the ID available for manual copy on clipboard denial', async () => {
  const { get, clipboard, window } = page('1000', true);
  clipboard.writeText.mockRejectedValue(new Error('Permission denied'));
  await import('../src/browser.ts');
  get('footer .copy').click();
  await vi.waitFor(() => expect(get('.feedback').textContent).toContain('manually'));
  expect(window.getSelection()?.toString()).toBe('1a2b3c4d');
  expect(get('.ray code').scrollIntoView).toHaveBeenCalledOnce();
});

it('follows system appearance and connectivity, preserving an explicit override', async () => {
  const { get, network, preference, window } = page('429', true);
  window.localStorage.setItem('cf-error-pages:theme', 'invalid');
  await import('../src/browser.ts');
  expect(get('html').dataset.theme).toBe('light');
  preference.matches = true;
  preference.dispatchEvent(new window.Event('change'));
  expect(get('html').dataset.theme).toBe('dark');
  get('.theme').click();
  expect(window.localStorage.getItem('cf-error-pages:theme')).toBe('light');
  preference.dispatchEvent(new window.Event('change'));
  expect(get('html').dataset.theme).toBe('light');
  network.onLine = false;
  window.dispatchEvent(new window.Event('offline'));
  expect(get('.offline').hidden).toBe(false);
  network.onLine = true;
  window.dispatchEvent(new window.Event('online'));
  expect(get('.offline').hidden).toBe(true);
});

it.each(['light', 'dark'])('restores the %s override', async (theme) => {
  const { get, window } = page('500', true);
  window.localStorage.setItem('cf-error-pages:theme', theme);
  await import('../src/browser.ts');
  expect(get('html').dataset.theme).toBe(theme);
});

it('supports theme changes when browser storage is unavailable', async () => {
  const { get } = page('500');
  vi.stubGlobal('localStorage', {
    getItem() {
      throw Error('Blocked');
    },
    setItem() {
      throw Error('Blocked');
    },
  });
  await import('../src/browser.ts');
  get('.theme').click();
  expect(get('html').dataset.theme).toBe('dark');
  expect(get('.theme').getAttribute('aria-label')).toBe('Switch to light mode');
});

it('restores bookmarked variants, resets private disclosures and handles an unknown fragment', async () => {
  const { window, get, location } = page('index', false, 'https://example.org/#country-block');
  await import('../src/preview.ts');
  const ip = get<HTMLDetailsElement>('.ip');
  expect(get('[aria-current]').textContent).toBe('IP or country block');
  expect(get('.region').hidden).toBe(false);
  ip.open = true;
  location.hash = '#missing';
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  expect(ip.open).toBe(false);
  expect(get('.region').hidden).toBe(true);
  expect(get('h1').textContent).toBe('Server error');
  expect(window.document.activeElement).toBe(get('main'));
  get('.more').click();
  expect(get('.details').hidden).toBe(false);
  get('.retry .icon').dispatchEvent(
    new window.MouseEvent('click', { bubbles: true, cancelable: true }),
  );
  expect(location.reload).toHaveBeenCalledOnce();
});

it('lets visitors dismiss the page picker by keyboard, focus change, selection or outside click', async () => {
  const { get, window } = page('index');
  await import('../src/preview.ts');
  const picker = get<HTMLDetailsElement>('.picker');
  const summary = get('.picker summary');
  summary.click();
  expect(picker.open).toBe(true);
  summary.focus();
  get('[data-preview="500"]').focus();
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Shift' }));
  expect(picker.open).toBe(true);
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  expect(picker.open).toBe(false);
  expect(window.document.activeElement).toBe(summary);
  summary.click();
  get('.theme').focus();
  expect(picker.open).toBe(false);
  summary.click();
  get('[data-preview="429"]').click();
  expect(picker.open).toBe(false);
  summary.click();
  get('.skip').click();
  expect(picker.open).toBe(false);
  expect(window.document.activeElement).toBe(get('main'));
});

it('keeps the IP disclosure private on Escape and when leaving a history entry', async () => {
  const { get, window } = page('country-block');
  await import('../src/browser.ts');
  const ip = get<HTMLDetailsElement>('.ip');
  const summary = get('.ip summary');
  ip.open = true;
  summary.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
  expect(ip.open).toBe(true);
  summary.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(ip.open).toBe(false);
  expect(window.document.activeElement).toBe(summary);
  ip.open = true;
  window.dispatchEvent(new window.Event('pagehide'));
  expect(ip.open).toBe(false);
});

it('supports arrow keys, Home and End in the picker without intercepting shortcuts', async () => {
  const { get, window } = page('index');
  await import('../src/preview.ts');
  const key = (key: string, modifiers: KeyboardEventInit = {}) => {
    window.document.activeElement!.dispatchEvent(
      new window.KeyboardEvent('keydown', { key, bubbles: true, ...modifiers }),
    );
  };
  const summary = get('.picker summary');
  summary.focus();
  key('ArrowDown', { ctrlKey: true });
  key('Tab');
  expect(window.document.activeElement).toBe(summary);
  key('ArrowDown');
  expect(window.document.activeElement).toBe(get('[data-preview="500"]'));
  key('ArrowUp');
  expect(window.document.activeElement).toBe(get('[data-preview="country-challenge"]'));
  key('ArrowUp');
  expect(window.document.activeElement).toBe(get('[data-preview="js-challenge"]'));
  key('Home');
  expect(window.document.activeElement).toBe(get('[data-preview="500"]'));
  key('End');
  expect(window.document.activeElement).toBe(get('[data-preview="country-challenge"]'));
  key('ArrowDown');
  expect(window.document.activeElement).toBe(get('[data-preview="500"]'));
});
