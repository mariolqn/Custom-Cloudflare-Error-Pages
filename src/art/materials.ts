// SVG paint servers shared by the illustrations. The same lighting falls from the upper left.
const side = [
  ['0', '#e0e3e8'],
  ['.025', '#fafbfd'],
  ['.17', '#f7f8fa'],
  ['.445', '#e8ebf0'],
  ['.485', '#e4e7ed'],
  ['.508', '#c3c9d3'],
  ['.535', '#acb3bf'],
  ['.94', '#d7dbe1'],
  ['.986', '#d9dde4'],
  ['1', '#c1c6cf'],
];

const amber = [
  ['0', '#ff9232'],
  ['.025', '#ffb345'],
  ['.12', '#ff8b1b'],
  ['.46', '#ff6110'],
  ['.487', '#ff7923'],
  ['.507', '#ff5e06'],
  ['.535', '#e84502'],
  ['.945', '#ff6a00'],
  ['.99', '#ff8735'],
  ['1', '#ff6418'],
];

function gradient(id: string, stops: string[][]) {
  return `<linearGradient id="iso-${id}">${stops
    .map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`)
    .join('')}</linearGradient>`;
}

export const materials = `
  ${gradient('side', side)}
  ${gradient('amber', amber)}
  <linearGradient id="iso-lid" x1="0" x2=".75" y1=".25" y2="1">
    <stop stop-color="#fff"/><stop offset=".62" stop-color="#f9fafc"/><stop offset="1" stop-color="#e9ecf2"/>
  </linearGradient>
  <linearGradient id="iso-bevel" x2=".3" y2="1">
    <stop stop-color="#fff"/><stop offset=".6" stop-color="#f4f6fa"/><stop offset="1" stop-color="#b5bdcb"/>
  </linearGradient>
  <linearGradient id="iso-metal" x2=".8" y2=".5">
    <stop stop-color="#afb6c2"/><stop offset=".25" stop-color="#f5f7fa"/><stop offset=".49" stop-color="#fff"/>
    <stop offset=".64" stop-color="#d3d8e0"/><stop offset="1" stop-color="#a7aeba"/>
  </linearGradient>
  <linearGradient id="iso-orange" x1=".1" y1=".05" x2=".8" y2="1">
    <stop stop-color="#ffb735"/><stop offset=".45" stop-color="#ff8114"/><stop offset="1" stop-color="#ff4b02"/>
  </linearGradient>
  <linearGradient id="iso-rim" x2=".45" y2="1">
    <stop stop-color="#ffcc73"/><stop offset=".38" stop-color="#ff9419"/><stop offset=".72" stop-color="#ff6d00"/><stop offset="1" stop-color="#e54800"/>
  </linearGradient>
  <linearGradient id="iso-shine" x1=".1" y1=".1" x2=".8" y2=".9">
    <stop stop-color="#fff"/><stop offset=".52" stop-color="#fff" stop-opacity=".08"/><stop offset=".99" stop-color="#fff" stop-opacity=".54"/>
  </linearGradient>
  <radialGradient id="iso-shade">
    <stop stop-color="#556076" stop-opacity=".42"/><stop offset="1" stop-color="#596276" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="iso-flare">
    <stop stop-color="#ff7109" stop-opacity=".6"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/>
  </radialGradient>
  <filter id="iso-soft" x="-50%" y="-80%" width="200%" height="260%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="10"/>
  </filter>
  <filter id="iso-blur" x="-50%" y="-100%" width="200%" height="300%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="19"/>
  </filter>`;

// The grid falls away before the edge of the canvas in either color scheme.
export const grid = `
  <defs>
    <pattern id="iso-grid" width="100" height="50" patternUnits="userSpaceOnUse" x="44" y="12">
      <path d="M0 0 100 50M0 50 100 0" stroke="var(--lines)" stroke-width="1.2"/>
      <circle cx="50" cy="25" r="2" fill="var(--lines)"/>
    </pattern>
    <radialGradient id="iso-fade">
      <stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="iso-field"><rect width="680" height="540" fill="url(#iso-fade)"/></mask>
    <g id="iso-pad">
      <ellipse rx="10" ry="5" fill="var(--paper)" stroke="currentColor" stroke-width="1.5"/>
      <ellipse rx="5" ry="2.5" fill="#ff7919"/>
    </g>
  </defs>
  <g mask="url(#iso-field)">
    <rect width="680" height="540" fill="url(#iso-grid)"/>
  </g>
  <g class="wires" stroke-width="1.6" fill="none">
    <path stroke="currentColor" d="m44 262 72 36q10 5 20 0l73-36m251 10 73 36q11 6 22 0l39-21M94 437l155-78m130 138 112-56q12-6 0-12l-71-36"/>
    <path stroke="#ff923d" d="M127 392 85 371q-8-4 0-8l129-65m272-67 99-49q9-5 0-10l-41-20"/>
    <path stroke="currentColor" stroke-dasharray="4 5" d="m94 137 141 70m239 167 120 60M113 187l-25 12q-8 4 0 8l133 66m224-112 79-40"/>
    <use href="#iso-pad" x="44" y="262"/>
    <use href="#iso-pad" x="594" y="287"/>
    <use href="#iso-pad" x="94" y="437"/>
    <use href="#iso-pad" x="544" y="152"/>
    <use href="#iso-pad" x="379" y="497"/>
  </g>`;

function cube(x: number, y: number, scale: number, hot: boolean) {
  const top = hot ? '#ffb346' : '#fff';
  const left = hot ? '#ff7713' : '#edf0f5';
  const right = hot ? '#f55500' : '#c1c8d4';
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="43" rx="40" ry="18" fill="url(#iso-${hot ? 'flare' : 'shade'})"/>
    <g class="satellite">
      <path fill="${left}" d="M-22 0 0-11 22 0v23L0 34l-22-11Z"/>
      <path fill="${right}" d="M0 10 22 0v23L0 34Z"/>
      <path fill="${top}" d="M-22 0 0-11 22 0 0 11Z"/>
      <path stroke="#fff" stroke-opacity=".54" fill="none" d="M-21 .5 0 11l21-10.5M0 11v22"/>
    </g>
  </g>`;
}

export const satellites = [
  cube(115, 168, 0.77, true),
  cube(550, 84, 0.55, false),
  cube(592, 371, 0.52, true),
  cube(127, 352, 0.9, false),
].join('');
