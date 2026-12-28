// Common pedestal for the freestanding objects. Angles follow the floor grid.
export const platform = `<g transform="translate(340 358)">
  <path d="M-172-13-27-86Q0-99 27-86L172-13Q195 0 172 13L27 86Q0 99-27 86L-172 13Q-195 0-172-13Z" fill="#3f4d67" opacity=".3" filter="url(#iso-blur)" transform="translate(5 37)"/>
  <path fill="url(#iso-side)" stroke="#b7bec9" d="M-183 0v26q0 8 13 14l143 72q27 13 54 0l143-72q13-6 13-14V0Z"/>
  <path fill="url(#iso-amber)" d="M-183 7q0 8 13 14l143 72q27 13 54 0l143-72q13-6 13-14v11q0 8-13 14l-143 72q-27 13-54 0l-143-72q-13-6-13-14Z"/>
  <path fill="url(#iso-lid)" stroke="#d5dbe4" d="M-172-13-27-86Q0-99 27-86L172-13Q195 0 172 13L27 86Q0 99-27 86L-172 13Q-195 0-172-13Z"/>
  <ellipse rx="124" ry="63" fill="none" stroke="#d8dde4" stroke-width="2"/>
  <ellipse rx="112" ry="54" fill="url(#iso-shade)"/>
  <ellipse cy="11" rx="88" ry="28" fill="url(#iso-shade)"/>
</g>`;

const ticks = Array.from({ length: 60 }, (_, i) => {
  if (i < 17) return '';
  const major = i % 5 === 0;
  return `<path transform="rotate(${i * 6})" d="M0-124v${major ? 14 : 5}" stroke-width="${major ? 5 : 2}" stroke="${major ? '#586373' : '#a5adba'}"/>`;
}).join('');

export const timer = `<g transform="matrix(.91 -.215 0 .98 360 244)">
  <g transform="translate(-14 -135)">
    <rect x="-18" y="-45" width="36" height="47" rx="6" fill="url(#iso-metal)"/>
    <path d="M-36-61v19a36 9 0 0 0 72 0v-19Z" fill="url(#iso-amber)"/>
    <ellipse cy="-61" rx="36" ry="10" fill="#ffad40" stroke="#ffcb7c" stroke-width="2"/>
  </g>
  <g transform="translate(-16 -10) rotate(45)">
    <rect x="-15" y="-177" width="30" height="46" fill="url(#iso-metal)"/>
    <rect x="-24" y="-180" width="48" height="17" rx="6" fill="url(#iso-bevel)" stroke="#c5ccd6"/>
  </g>
  <path d="M-32-171a156 156 0 0 0 0 312l32 15 49-304Z" fill="url(#iso-bevel)" stroke="#b6bec9" stroke-width="1.4"/>
  <circle cx="-17" cy="-8" r="155" fill="url(#iso-metal)"/>
  <circle r="156" fill="url(#iso-lid)" stroke="#d3d9e2" stroke-width="2"/>
  <circle r="152" fill="none" stroke="#fff" stroke-width="3"/>
  <circle r="140" fill="url(#iso-metal)"/>
  <circle r="135" fill="url(#iso-lid)" stroke="#d8dde6" stroke-width="2"/>
  <path d="M0-107A107 107 0 0 1 106 11L0 0Z" fill="url(#iso-orange)" opacity=".18"/>
  <g stroke-linecap="round">${ticks}</g>
  <path d="M0-118A118 118 0 0 1 117 12" fill="none" stroke="url(#iso-orange)" stroke-width="15" stroke-linecap="round"/>
  <path d="M0-89V0l-62 38" fill="none" stroke="#435063" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-21-3 97 10" stroke="#ff6f12" stroke-width="7" stroke-linecap="round"/>
  <circle r="17" fill="url(#iso-rim)"/>
  <circle r="8.5" fill="#fff"/>
</g>`;

export const globe = `<g transform="translate(335 222)">
  <defs>
    <radialGradient id="iso-globe" cx=".32" cy=".25" r=".76">
      <stop stop-color="#fff"/><stop offset=".47" stop-color="#f5f7fb"/><stop offset=".75" stop-color="#e1e6ee"/>
      <stop offset=".94" stop-color="#b1bac8"/><stop offset="1" stop-color="#d9dfe7"/>
    </radialGradient>
  </defs>
  <ellipse rx="212" ry="78" transform="rotate(-30)" stroke="#ff830e" stroke-width="3.5" fill="none"/>
  <circle r="157" fill="url(#iso-globe)" stroke="#ccd2dc" stroke-width="1.5"/>
  <g transform="rotate(-16)" stroke="#a3aebf" stroke-width="3.5" fill="none" opacity=".8">
    <ellipse rx="71" ry="156"/>
    <ellipse rx="128" ry="156"/>
    <path d="M0-156V156M-156-12c0 54 312 54 312 0M-142-66c0 44 284 44 284 0M-102-118c0 26 204 26 204 0M-148 50c12 52 284 52 296 0M-109 112c15 22 203 22 218 0"/>
    <circle cx="-69" cy="-36" r="10" fill="#ff7314" stroke="white"/>
    <circle cx="114" cy="-48" r="10" fill="#ff7314" stroke="white"/>
    <circle cx="62" cy="84" r="10" fill="#ff7314" stroke="white"/>
  </g>
  <g transform="rotate(-30)">
    <path d="M-212 0a212 78 0 0 0 424 0" stroke="#ff7611" stroke-width="5" fill="none"/>
    <circle cx="-157" cy="52" r="14" fill="url(#iso-orange)" stroke="#ffbc72" stroke-width="2"/>
    <circle cx="128" cy="62" r="8" fill="#ff8113"/>
  </g>
</g>`;

const shieldPath = 'M0-170Q62-121 148-114V-16Q148 105 0 187Q-148 105-148-16V-114Q-62-121 0-170Z';
const tick =
  '<path d="m-65 0 42 44 92-105" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="30"/>';
const lock = `<g fill="#fff">
  <path d="M-43-5v-28a43 43 0 1 1 86 0v28" fill="none" stroke="#fff" stroke-width="21"/>
  <rect x="-68" y="-12" width="136" height="106" rx="18"/>
  <path fill="#f56807" d="M-7 41a16 16 0 1 1 14 0l4 24h-22Z"/>
</g>`;

export function shield(verified: boolean) {
  return `<g transform="matrix(.94 -.235 0 .96 357 225)" stroke-linejoin="round">
    <path d="${shieldPath}" transform="translate(-36 -22)" fill="url(#iso-metal)" stroke="#cdd3dc" stroke-width="6"/>
    <path d="${shieldPath}" transform="translate(-18 -11)" fill="url(#iso-metal)" stroke="url(#iso-metal)" stroke-width="21"/>
    <path d="${shieldPath}" fill="url(#iso-lid)" stroke="url(#iso-bevel)" stroke-width="9"/>
    <path d="${shieldPath}" transform="scale(.87)" fill="url(#iso-rim)" stroke="#fff" stroke-width="6"/>
    <path d="${shieldPath}" transform="translate(0 1) scale(.82)" fill="url(#iso-orange)" stroke="url(#iso-shine)" stroke-width="3"/>
    <path d="M0-137Q-52-98-120-91V-10Q-120 84 0 153Z" fill="white" opacity=".13"/>
    ${verified ? tick : lock}
  </g>`;
}

export function display(interactive: boolean) {
  return `<g transform="matrix(.92 -.26 0 .98 350 225)">
    <rect x="-205" y="-147" width="375" height="275" rx="25" fill="url(#iso-metal)" stroke="#bcc2cd" stroke-width="1.5"/>
    <rect x="-188" y="-136" width="375" height="275" rx="25" fill="url(#iso-lid)" stroke="#e0e4eb" stroke-width="2"/>
    <rect x="-173" y="-120" width="345" height="243" rx="14" fill="white" stroke="#d8dfe8" stroke-width="3"/>
    <path d="M-173-74v-30q0-16 16-16h314q15 0 15 16v30Z" fill="#eaeef4"/>
    <circle cx="-149" cy="-97" r="7" fill="#ff7614"/>
    <circle cx="-126" cy="-97" r="7" fill="#c0c7d2"/>
    <circle cx="-103" cy="-97" r="7" fill="#c0c7d2"/>
    <rect x="-61" y="-104" width="198" height="14" rx="7" fill="#fff"/>
    ${
      interactive
        ? `
      <rect x="-129" y="-29" width="252" height="105" rx="18" fill="#f5f7fb" stroke="#d3d9e3" stroke-width="2"/>
      <rect x="-109" y="-4" width="52" height="52" rx="8" fill="white" stroke="#a9b3c3" stroke-width="4"/>
      <path fill="#b8c0ce" d="M-32 4H86V16H-32ZM-32 30H42V42H-32Z"/>`
        : `
      <g transform="translate(-30 22)" fill="none" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
        <path d="m-48-33-37 33 37 33M48-33 85 0 48 33" stroke="#737e91"/>
        <path d="M16-49-16 49" stroke="#ff7313"/>
      </g>`
    }
  </g>`;
}

export function emblem(variant: 'lock' | 'check' | 'search') {
  const symbol =
    variant === 'lock'
      ? lock
      : variant === 'check'
        ? tick
        : '<circle cx="-18" cy="-16" r="57" fill="none" stroke="white" stroke-width="20"/><path d="m24 26 52 52" stroke="white" stroke-width="24" stroke-linecap="round"/>';
  return `<g transform="matrix(.9 -.22 0 .96 472 320)">
    <circle cx="-24" cy="-10" r="92" fill="#52351a" opacity=".27" filter="url(#iso-soft)"/>
    <circle cx="-13" cy="-7" r="93" fill="url(#iso-rim)"/>
    <circle r="93" fill="url(#iso-orange)" stroke="#ff9421" stroke-width="3"/>
    <circle r="87" fill="none" stroke="url(#iso-shine)" stroke-width="2.5"/>
    <g transform="scale(.71)">${symbol}</g>
  </g>`;
}
