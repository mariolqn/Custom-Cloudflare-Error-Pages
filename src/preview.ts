import { enhancePage } from './browser.ts';

// This script and the page picker are included only in index.html.
const picker = document.querySelector<HTMLDetailsElement>('.picker')!;
const summary = picker.querySelector('summary')!;
const links = Array.from(picker.querySelectorAll('a'));
const main = document.querySelector('main')!;
const variants = new Map<string, DocumentFragment>();
const first = document.createDocumentFragment();
first.append(...Array.from(main.childNodes).map((node) => node.cloneNode(true)));
variants.set('500', first);
for (const template of document.querySelectorAll<HTMLTemplateElement>('template[data-variant]')) {
  variants.set(template.dataset.variant!, template.content);
}

function previewPage() {
  const key = location.hash.slice(1);
  const selected = variants.has(key) ? key : '500';
  for (const link of links) {
    if (link.dataset.preview === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (main.querySelector<HTMLElement>('.message')!.dataset.page !== selected) {
    main.replaceChildren(variants.get(selected)!.cloneNode(true));
    enhancePage();
  }
  const title = main.querySelector('h1')!.textContent;
  document.title = `${title} · Cloudflare error pages`;
  const ip = document.querySelector<HTMLDetailsElement>('.ip')!;
  ip.open = false;
  document.querySelector<HTMLElement>('.region')!.hidden = !selected.startsWith('country-');
}

picker.hidden = false;
// Preview URLs use fragments. Preserve the current case on refresh.
main.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('.retry')) {
    event.preventDefault();
    location.reload();
  }
});
document.querySelector('.skip')!.addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});
document.addEventListener('click', (event) => {
  if (
    event.target instanceof Element &&
    (!picker.contains(event.target) || event.target.closest('a'))
  ) {
    picker.open = false;
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && picker.open) {
    picker.open = false;
    summary.focus();
  }
});
picker.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const current = links.findIndex((link) => link === document.activeElement);
  let next: number;
  switch (event.key) {
    case 'ArrowDown':
      next = (current + 1) % links.length;
      break;
    case 'ArrowUp':
      next = current <= 0 ? links.length - 1 : current - 1;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = links.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  picker.open = true;
  links[next]!.focus();
});
picker.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !picker.contains(event.relatedTarget as Node)) picker.open = false;
});
window.addEventListener('hashchange', () => {
  previewPage();
  main.focus({ preventScroll: true });
});
previewPage();
