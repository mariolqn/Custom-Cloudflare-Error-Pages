const paths = {
  moon: '<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  refresh: '<path d="M3.5 11a8.5 8.5 0 1 1 2.2 6.7M3.5 4.5V11H10"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m4.5 12 5 5 10-10"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2.5"/><path d="M15.5 5V4.5a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2H5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  external: '<path d="M5.5 18.5 18 6M6.5 6H18v11.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  shield:
    '<path d="m12 2 8 3v6c0 5-4.2 9.1-8 11-3.8-1.9-8-6-8-11V5Z"/><path d="m8.5 12 2.5 2.5 5-5"/>',
};

export function icon(name: keyof typeof paths): string {
  return `<svg class="icon icon-${name}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}

export const mark = `<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
  <path fill="#ff6815" d="M16.3 2.6a3.7 3.7 0 0 1 3.4 0L34 10c1.2.6 1.2 2.3 0 2.9l-14.3 7.4a3.7 3.7 0 0 1-3.4 0L2 12.9C.8 12.3.8 10.6 2 10Z"/>
  <path fill="#ff8431" d="m1.8 17.5 2.5-1.3 11.9 6.2a4 4 0 0 0 3.6 0l11.9-6.2 2.5 1.3c1.1.6 1.1 2 0 2.6l-14.5 7.5a3.7 3.7 0 0 1-3.4 0L1.8 20.1c-1.1-.6-1.1-2 0-2.6Z"/>
  <path fill="#ffae58" d="m1.8 24.7 2.5-1.3 11.9 6.2a4 4 0 0 0 3.6 0l11.9-6.2 2.5 1.3c1.1.6 1.1 2 0 2.6l-14.5 7.5a3.7 3.7 0 0 1-3.4 0L1.8 27.3c-1.1-.6-1.1-2 0-2.6Z"/>
</svg>`;
