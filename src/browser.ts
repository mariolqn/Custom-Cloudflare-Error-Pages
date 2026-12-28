// Executed at the end of the standalone page. The content is complete without this script.
const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('.theme')!;
const preference = matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'cf-error-pages:theme';
const offline = document.querySelector<HTMLElement>('.offline')!;
const ray = document.querySelector<HTMLElement>('.ray code')!;
const feedback = document.querySelector<HTMLElement>('.feedback')!;
let manualTheme = false;
let dismiss: number;

function setTheme(dark: boolean) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

function updateConnection() {
  offline.hidden = navigator.onLine;
}

function notifyVisitor(message: string) {
  feedback.textContent = message;
  window.clearTimeout(dismiss);
  dismiss = window.setTimeout(() => {
    feedback.textContent = '';
  }, 3000);
}

async function copyRay() {
  try {
    await navigator.clipboard.writeText(ray.textContent!.trim());
    notifyVisitor('Ray ID copied');
  } catch {
    const selection = window.getSelection();
    selection?.selectAllChildren(ray);
    ray.scrollIntoView({ block: 'nearest' });
    notifyVisitor('Select and copy the Ray ID manually');
  }
}

function enhancePage() {
  const more = document.querySelector<HTMLButtonElement>('.more');
  const panel = document.querySelector<HTMLElement>('.details');
  if (panel && more) {
    panel.hidden = true;
    more.hidden = false;
    more.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      more.setAttribute('aria-expanded', String(!panel.hidden));
    });
  }
  document.querySelectorAll<HTMLButtonElement>('.actions .copy, .ray .copy').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', copyRay);
  });
}

// Show illustrative data only when opening a raw template, never on a resolved response.
if (ray.textContent?.trim().startsWith('::')) {
  document.querySelector('.brand span')!.textContent = 'Template preview';
  ray.textContent = '8f32c4a67be91d02';
  document.querySelector('.ip code')!.textContent = '192.0.2.42';
  const widget = document.querySelector('.widget');
  if (widget?.textContent?.trim().startsWith('::')) {
    widget.textContent = 'Cloudflare will display the security check here.';
  }
  const detailsBox = document.querySelector('.error-box');
  if (detailsBox?.textContent?.trim().startsWith('::')) {
    detailsBox.textContent = 'Cloudflare will display the specific error here.';
  }
  const region = document.querySelector('.region');
  if (region?.textContent?.includes('::')) region.textContent = ' · US';
} else if (!document.querySelector('.picker')) {
  const hostname = window.location.hostname;
  if (hostname) document.querySelector('.brand span')!.textContent = hostname;
}
const navigationEntry = performance.getEntriesByType('navigation')[0] as
  PerformanceNavigationTiming | undefined;
const statusCode = navigationEntry?.responseStatus;
if (statusCode && statusCode >= 500 && statusCode < 600) {
  const badge = document.querySelector('[data-page="500"] .badge');
  if (badge) badge.textContent = `Error ${statusCode}`;
}

try {
  const stored = localStorage.getItem(themeKey);
  manualTheme = stored === 'dark' || stored === 'light';
  setTheme(manualTheme ? stored === 'dark' : preference.matches);
} catch {
  setTheme(preference.matches);
}
theme.hidden = false;
theme.addEventListener('click', () => {
  manualTheme = true;
  const dark = root.dataset.theme !== 'dark';
  setTheme(dark);
  try {
    localStorage.setItem(themeKey, dark ? 'dark' : 'light');
  } catch {
    // The switch still works when storage is unavailable.
  }
});
preference.addEventListener('change', () => {
  if (!manualTheme) setTheme(preference.matches);
});

window.addEventListener('offline', updateConnection);
window.addEventListener('online', updateConnection);
updateConnection();
enhancePage();
