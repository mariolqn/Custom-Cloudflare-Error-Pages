// A unit is centered on the top of its case. The front edges rise 1px for each 2px
// across, so a 2:1 skew keeps the ports and indicators aligned with both faces.
const lid = 'M-160-10-22-79Q0-90 22-79L160-10Q180 0 160 10L22 79Q0 90-22 79L-160 10Q-180 0-160-10Z';
const shell = 'M-170 0V55Q-170 62-158 68L-22 136Q0 147 22 136L158 68Q170 62 170 55V0Z';

const vents = Array.from(
  { length: 13 },
  (_, index) => `<rect x="${index * 8}" y="0" width="4" height="25" rx="2"/>`,
).join('');

const cover = `
  <path fill="url(#iso-lid)" stroke="#d3d8e0" stroke-width="1" d="${lid}"/>
  <path transform="scale(.975)" stroke="white" stroke-width="2.8" fill="none" d="${lid}"/>
  <path transform="scale(.915)" stroke="#ebedf2" fill="none" d="${lid}"/>
  <g transform="translate(0 -4)" fill="#d8dce4">
    <path d="M-39 1 0 20 39 1l6 3-41 21q-4 2-8 0L-45 4Z"/>
    <path d="M-39 11 0 30 39 11l6 3-41 21q-4 2-8 0L-45 14Z"/>
    <path d="M-44-6-5-26q5-2 10 0l39 20-39 20q-5 2-10 0Z"/>
  </g>`;

function unit(y: number, top = false) {
  return `<g transform="translate(0 ${y})">
    <path d="${shell}" transform="translate(0 2)" fill="#949dab"/>
    <path d="${shell}" fill="url(#iso-side)" stroke="#a8b0bd" stroke-opacity=".52"/>
    <path d="M-170 45q0 9 12 15l136 68q22 11 44 0l136-68q12-6 12-15" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>
    <path d="M-170 36q0 9 12 15l136 68q22 11 44 0l136-68q12-6 12-15" stroke="#a2abba" stroke-opacity=".32" fill="none"/>
    <g transform="matrix(1 .5 0 1 -145 39)">
      <rect width="72" height="14" rx="7" fill="#c5cad2"/>
      <rect y="1" width="72" height="14" rx="7" fill="#fafbfc"/>
      <rect y="1" width="72" height="11.5" rx="5.7" fill="#424955"/>
      <rect x="4" y="4" width="43" height="5" rx="2.5" fill="#272c34"/>
      <circle cx="60" cy="6.7" r="3.3" fill="#ff8118"/>
      <circle cx="92" cy="7" r="4.3" fill="#ff7913"/>
      <circle cx="106" cy="7" r="4.3" fill="#b3bac5"/>
    </g>
    <g transform="matrix(1 -.5 0 1 37 85)" fill="#737d8d">${vents}</g>
    ${
      top
        ? cover
        : `
      <path fill="url(#iso-bevel)" d="${lid}"/>
      <path fill="#707989" transform="scale(.88)" d="${lid}"/>
      <path fill="url(#iso-amber)" transform="translate(0 -5) scale(.87)" d="${lid}"/>
      <path fill="#ff8926" transform="translate(0 -13) scale(.86)" d="${lid}"/>
      <path fill="#ff7800" opacity=".35" filter="url(#iso-soft)" transform="translate(0 -4) scale(.94)" d="${lid}"/>
      <path fill="#ffce81" transform="translate(0 -11) scale(.85)" d="${lid}"/>`
    }
  </g>`;
}

export const server = `<g transform="translate(340 0)">
  <path fill="#485267" opacity=".22" filter="url(#iso-blur)" transform="translate(12 400)" d="${lid}"/>
  <path fill="#455066" opacity=".22" filter="url(#iso-soft)" transform="translate(0 393) scale(.93)" d="${lid}"/>
  ${unit(309)}
  ${unit(225)}
  ${unit(141, true)}
</g>`;
