import { grid, materials, satellites } from './materials.ts';
import { display, emblem, globe, platform, shield, timer } from './objects.ts';
import type { PageSpec } from '../pages.ts';
import { server } from './server-stack.ts';

// A bright enamel sign sits just in front of the equipment.
const sign = 'M-17-76Q0-106 17-76L90 51Q107 82 72 82H-72Q-107 82-90 51Z';
const warning = `<g transform="matrix(.91 -.23 0 .95 460 335)">
  <path d="${sign}" transform="translate(-24 10)" fill="#693417" opacity=".28" filter="url(#iso-soft)"/>
  <path d="${sign}" transform="translate(-12 -8)" fill="url(#iso-rim)" stroke="url(#iso-rim)" stroke-width="9"/>
  <path d="${sign}" fill="url(#iso-orange)" stroke="#ff8221" stroke-width="4"/>
  <path d="${sign}" fill="none" stroke="url(#iso-shine)" stroke-width="3"/>
  <path d="${sign}" transform="translate(0 2) scale(.9)" fill="none" stroke="#ffbd63" stroke-opacity=".6" stroke-width="1.8"/>
  <path d="M-12-22Q-13-35 0-35T12-22L9 16Q8 25 0 25T-9 16Z" fill="#fff"/>
  <circle cy="46" r="11.5" fill="#fff"/>
</g>`;

function subject(page: PageSpec) {
  switch (page.art) {
    case 'server':
      return server + warning;
    case 'clock':
      return platform + timer;
    case 'globe':
      return (
        platform +
        globe +
        (page.id === '1000' ? warning : emblem(page.kind === 'challenge' ? 'check' : 'lock'))
      );
    case 'shield':
      return platform + shield(page.kind === 'challenge');
    case 'browser':
      return (
        platform +
        display(page.id === 'challenge') +
        emblem(page.id === 'challenge' ? 'check' : 'search')
      );
  }
}

export function drawing(page: PageSpec): string {
  return `<svg class="scene" viewBox="0 0 680 540" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" data-art="${page.art}">
  <defs>${materials}</defs>
  ${grid}
  ${subject(page)}
  ${satellites}
</svg>`;
}
