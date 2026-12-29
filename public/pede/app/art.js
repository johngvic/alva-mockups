/* Imagens do cardápio. Cada produto, adicional e categoria aponta para fotos/<id>.jpg; sem o arquivo, entra a ilustração desenhada aqui.
   Para trocar por fotos reais basta copiar os arquivos para a pasta fotos (nomes em fotos/LEIA.txt). */

const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = 0.38, cy = 0.3, r = 0.8) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const ART_DEFS = {
  sh: '<radialGradient id="sh"><stop offset="0" stop-color="#1b2240" stop-opacity=".34"/><stop offset=".6" stop-color="#1b2240" stop-opacity=".14"/><stop offset="1" stop-color="#1b2240" stop-opacity="0"/></radialGradient>',
  cer: lin('cer', ['#d5dde8', '#ffffff', '#f4f7fb', '#c3cddb'], 1, 0),
  cof: rad('cof', ['#8d4a22', '#532509', '#2e1204'], .45, .4, .65),
  crema: rad('crema', ['#f1c690', '#c98a4c', '#9a5d2b']),
  bun: rad('bun', ['#ffe0a0', '#f6ae45', '#d9801f', '#a85a12'], .36, .22, .9),
  bunb: lin('bunb', ['#f9c070', '#dd8f35', '#a86018']),
  patty: lin('patty', ['#8a4a24', '#57290f', '#361606']),
  cheese: lin('cheese', ['#ffe25c', '#ffbf14', '#ee9600']),
  leaf: lin('leaf', ['#b4ee6a', '#5cbc32', '#2f8a1f']),
  tom: lin('tom', ['#ff7a62', '#ee2f27', '#b9121b']),
  gold: rad('gold', ['#ffd978', '#f4a02a', '#d2730f', '#984708'], .36, .34, .78),
  paoq: rad('paoq', ['#fff0b4', '#fbc656', '#e2932a', '#b0680f'], .36, .28, .82),
  can: lin('can', ['#8f0024', '#e3093f', '#ff6c8a', '#e3093f', '#b00630', '#72001c'], 1, 0),
  metal: lin('metal', ['#7f8b99', '#f7f9fc', '#c3ccd6', '#eef2f6', '#77838f'], 1, 0),
  water: lin('water', ['#e3f6ff', '#9fdcff', '#4fb3f0']),
  blue: lin('blue', ['#0a47b0', '#2f86ff', '#1763e0', '#07368a'], 1, 0),
  juice: lin('juice', ['#ffd23f', '#ffa310', '#f57600']),
  glass: lin('glass', ['#c9d8e8', '#ffffff', '#eef5fb', '#b8c9dc'], 1, 0),
  milk: lin('milk', ['#f6ddb8', '#e7bd87']),
  dark: lin('dark', ['#7a3d1c', '#3b1605']),
  pink: lin('pink', ['#ffb3cb', '#f4638f', '#d93a6c']),
  sponge: lin('sponge', ['#ffe7a8', '#f3bd52']),
  plate: rad('plate', ['#ffffff', '#f2f5f9', '#d3dbe6'], .42, .35, .75),
  red: lin('red', ['#ff5a63', '#e3122f', '#a9041d']),
  fry: lin('fry', ['#fff0a0', '#fdc52f', '#e79509']),
  indigo: lin('indigo', ['#6a5cf0', '#4334c9', '#2b208f']),
  teal: lin('teal', ['#0b8f8c', '#2ed3c4', '#12a8a0', '#076e72'], 1, 0),
  navy: lin('navy', ['#4d7df0', '#2a54c4', '#17327f']),
  onion: rad('onion', ['#ffffff', '#f6e9f8', '#d9b8e2'], .45, .45, .6),
  slate: lin('slate', ['#4b5468', '#232a3a', '#141927']),
  steel: lin('steel', ['#ffffff', '#dbe2ea', '#aab5c3'])
};
const g = id => `url(#${id})`;
const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${g('sh')}"/>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
/* pontinhos determinísticos (farinha, gergelim, grãos) */
function specks(n, cx, cy, rx, ry, r, fill, seed, op = 1) {
  let h = seed, out = '';
  const next = () => (h = (h * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const a = next() * 6.283, d = Math.sqrt(next());
    out += `<circle cx="${(cx + Math.cos(a) * d * rx).toFixed(1)}" cy="${(cy + Math.sin(a) * d * ry).toFixed(1)}" r="${(r * (.6 + next() * .8)).toFixed(1)}"/>`;
  }
  return `<g fill="${fill}" opacity="${op}">${out}</g>`;
}
const steam = (x, y) => `<g fill="none" stroke="#b9c4d4" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M${x - 14} ${y}c-8-9 8-13 0-24"/><path d="M${x + 4} ${y - 4}c-8-10 9-15 0-27"/><path d="M${x + 21} ${y}c-7-8 7-12 0-22"/></g>`;

/* ---------- produtos ---------- */
const P = {};
P.cafe = () => `${shadow(100, 140, 88, 17)}
  <ellipse cx="100" cy="128" rx="76" ry="18" fill="${g('cer')}"/><ellipse cx="100" cy="125" rx="74" ry="15" fill="#fff"/><ellipse cx="100" cy="127" rx="44" ry="9" fill="#dfe5ee"/>
  <path d="M140 73c30-6 31 34-4 37" fill="none" stroke="#d3dbe7" stroke-width="12" stroke-linecap="round"/><path d="M141 74c25-4 26 28-3 31" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <path d="M55 64h90c0 40-13 66-45 66S55 104 55 64z" fill="${g('cer')}"/>
  <ellipse cx="100" cy="64" rx="45" ry="13" fill="#fff"/><ellipse cx="100" cy="65" rx="39" ry="10" fill="${g('cof')}"/>
  <path d="M68 66c8-7 56-7 64 0-8 3-56 3-64 0z" fill="#c4834a" opacity=".55"/><ellipse cx="84" cy="63" rx="9" ry="2.4" fill="#f3d3a6" opacity=".8"/>
  <path d="M64 76c1 21 8 36 18 44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>
  ${steam(96, 44)}`;
P.capp = () => `${shadow(100, 142, 70, 15)}
  <path d="M138 66c34-4 34 48-6 50" fill="none" stroke="#c4d4e6" stroke-width="11" stroke-linecap="round" opacity=".85"/>
  <path d="M56 44h88l-9 90q-1 9-12 9H77q-11 0-12-9z" fill="${g('glass')}"/>
  <path d="M61 56h78l-3 30H64z" fill="${g('milk')}"/><path d="M64 86h72l-3 24H67z" fill="#b97a44"/><path d="M67 110h66l-2 24q-1 4-7 4H76q-6 0-7-4z" fill="${g('dark')}"/>
  <ellipse cx="100" cy="47" rx="43" ry="14" fill="#fff6e6"/><path d="M58 47c0-30 84-30 84 0-6 17-78 17-84 0z" fill="#fff4e0"/>
  <ellipse cx="100" cy="42" rx="33" ry="11" fill="${g('crema')}"/><path d="M100 50c-24-9-17-21-6-16 3 1 5 3 6 5 1-2 3-4 6-5 11-5 18 7-6 16z" fill="#fff3da"/>
  ${specks(34, 100, 40, 30, 9, 1.1, '#8a4a1e', 11, .75)}
  <path d="M68 60l6 70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
P.suco = () => `${shadow(100, 143, 62, 13)}
  <path d="M119 6l13 4-26 92-11-3z" fill="${g('pink')}"/><path d="M117 14l13 4M113 28l13 4M109 42l13 4" stroke="#fff" stroke-width="4" opacity=".7"/>
  <path d="M62 36h76l-10 98q-1 9-11 9H83q-10 0-11-9z" fill="${g('glass')}" opacity=".75"/>
  <path d="M66 52h68l-8 81q-1 6-9 6H83q-8 0-9-6z" fill="${g('juice')}"/><ellipse cx="100" cy="52" rx="34" ry="7" fill="#ffdc63"/>
  <g fill="#fff" opacity=".45"><rect x="74" y="58" width="24" height="23" rx="6" transform="rotate(-12 86 70)"/><rect x="101" y="68" width="21" height="21" rx="6" transform="rotate(16 111 78)"/></g>
  <path d="M106 99l-6 34" stroke="#ff8fb0" stroke-width="7" stroke-linecap="round" opacity=".55"/>
  <g transform="translate(62 38) rotate(-18)"><circle r="27" fill="#f98a00"/><circle r="22" fill="#fff1c4"/><circle r="19" fill="#ffae1f"/><path d="M0-19V19M-19 0H19M-13-13L13 13M-13 13L13-13" stroke="#fff1c4" stroke-width="2.4"/></g>
  <path d="M74 62l6 68" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".65"/>
  <ellipse cx="100" cy="36" rx="38" ry="7" fill="none" stroke="#c3d3e6" stroke-width="3"/>`;
P.refri = () => `${shadow(100, 144, 60, 12)}
  <path d="M65 28h70v104q0 12-35 12t-35-12z" fill="${g('can')}"/>
  <path d="M65 28q0-12 35-12t35 12q-2 8-35 8t-35-8z" fill="${g('metal')}"/><ellipse cx="100" cy="22" rx="29" ry="6.5" fill="#dfe6ee"/><ellipse cx="100" cy="22" rx="22" ry="4.5" fill="#aeb9c6"/><rect x="92" y="19" width="16" height="6" rx="3" fill="#eef2f7"/>
  <path d="M65 132q0 12 35 12t35-12v-5q-5 9-35 9t-35-9z" fill="${g('metal')}"/>
  <path d="M65 90c22-26 44 10 70-22v22c-26 32-48-4-70 22z" fill="#fff" opacity=".95"/>
  <circle cx="100" cy="58" r="14" fill="#ffd93d"/><circle cx="100" cy="58" r="10" fill="#fff3a8"/><path d="M100 48v20M90 58h20M93 51l14 14M93 65l14-14" stroke="#ffc61a" stroke-width="1.8"/>
  <rect x="72" y="36" width="7" height="92" rx="3.5" fill="#fff" opacity=".35"/>
  <g fill="#fff" opacity=".8"><ellipse cx="121" cy="50" rx="2.6" ry="3.6"/><ellipse cx="127" cy="104" rx="2.2" ry="3"/><ellipse cx="88" cy="118" rx="3" ry="4"/><ellipse cx="116" cy="124" rx="1.8" ry="2.4"/><ellipse cx="84" cy="52" rx="1.8" ry="2.4"/></g>`;
P.agua = () => `${shadow(100, 145, 52, 11)}
  <rect x="86" y="8" width="28" height="15" rx="4" fill="${g('blue')}"/><path d="M90 10v11M96 10v11M102 10v11M108 10v11" stroke="#fff" stroke-width="1.6" opacity=".4"/>
  <path d="M88 23h24v8c0 8 20 14 20 30v74q0 10-12 10H80q-12 0-12-10V61c0-16 20-22 20-30z" fill="${g('water')}"/>
  <path d="M68 74h64v36H68z" fill="${g('blue')}"/><path d="M68 96c20-16 40 8 64-12v26H68z" fill="#fff" opacity=".25"/>
  <path d="M100 79c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z" fill="#fff"/>
  <path d="M70 120q30 7 60 0M70 130q30 7 60 0M70 62q30-7 60 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>
  <path d="M77 56v78" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
const bola = (x, y, r, seed) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${g('paoq')}"/>${specks(16, x, y, r * .8, r * .8, r * .055, '#b96f14', seed, .55)}${specks(12, x - r * .1, y - r * .2, r * .65, r * .55, r * .05, '#fff6cc', seed + 7, .8)}<ellipse cx="${x - r * .34}" cy="${y - r * .46}" rx="${r * .3}" ry="${r * .17}" fill="#fff" opacity=".45" transform="rotate(-30 ${x - r * .34} ${y - r * .46})"/><path d="M${x - r * .35} ${y + r * .1}q${r * .3} ${r * .16} ${r * .6}-${r * .1}" stroke="#c07616" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`;
P.paoq = () => `${shadow(100, 136, 88, 17)}
  <path d="M26 116l20-12h112l18 14-22 15H46z" fill="#fff" stroke="#e2e7ee" stroke-width="1.5"/><path d="M38 118l14-8h98l13 10-16 9H54z" fill="#eef1f6"/>
  ${bola(101, 61, 36, 3)}${shadow(66, 120, 34, 8)}${bola(63, 93, 33, 9)}${shadow(140, 120, 34, 8)}${bola(137, 94, 32, 21)}`;
const coxa = seed => `<path d="M0-58C9-36 38-14 38 16 38 40 20 50 0 50s-38-10-38-34C-38-14-9-36 0-58z" fill="${g('gold')}"/>${specks(90, 0, 8, 31, 36, 1.5, '#a4520a', seed, .55)}${specks(70, -3, 4, 30, 34, 1.3, '#ffe28f', seed + 13, .85)}<path d="M-24 6c2-16 12-28 20-38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>`;
P.coxinha = () => `${shadow(102, 140, 90, 16)}
  <g transform="translate(138 89) rotate(22) scale(.86)">${coxa(5)}</g>
  <g transform="translate(80 84) rotate(-9)">${coxa(31)}</g>
  <path d="M142 135c10-18 28-18 36-14-6 14-20 20-36 14z" fill="${g('leaf')}"/><path d="M145 134c10-6 20-9 30-11" stroke="#2c7a1d" stroke-width="1.6" fill="none"/>`;
const sesame = () => [[72, 44], [90, 36], [110, 34], [128, 43], [100, 49], [81, 58], [120, 57], [141, 59], [60, 60], [101, 30]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 1.2}" rx="3.6" ry="2.1" fill="#a85a12" opacity=".5" transform="rotate(${i * 37 % 90 - 45} ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.9" fill="#fff4d8" transform="rotate(${i * 37 % 90 - 45} ${x} ${y})"/>`).join('');
const burger = () => `<path d="M37 112h126q5 0 4 7-3 19-27 19H60q-24 0-27-19-1-7 4-7z" fill="${g('bunb')}"/><path d="M46 131q54 6 108 0" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>
  <rect x="33" y="96" width="134" height="21" rx="10.5" fill="${g('patty')}"/>${specks(40, 100, 107, 60, 6, 1.6, '#2a0f03', 17, .7)}${specks(18, 100, 103, 58, 4, 1.2, '#c17c48', 23, .7)}
  <path d="M36 94h128l-7 9-22 1-7 15q-4 5-8 0l-7-15-42-1-7 10q-4 4-7 0l-7-11z" fill="${g('cheese')}"/>
  <rect x="42" y="84" width="58" height="13" rx="6" fill="${g('tom')}"/><rect x="102" y="85" width="56" height="13" rx="6" fill="${g('tom')}"/><path d="M50 88h38M112 89h34" stroke="#ffb3a0" stroke-width="2" stroke-linecap="round" opacity=".8"/>
  <path d="M31 80q10-9 22 0t24 0q12-9 24 0t24 0q12-9 22 0t22 0q3 8-6 12-8 7-18 0-10 8-22 1-11 8-24 0-12 8-24 0-12 7-22 0-10 6-18-1-8-4-4-12z" fill="${g('leaf')}"/>
  <path d="M35 80C35 43 65 22 100 22s65 21 65 58q0 7-10 7H45q-10 0-10-7z" fill="${g('bun')}"/>
  <path d="M52 56c9-17 26-27 45-27" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".32"/>${sesame()}`;
P.xsalada = () => `${shadow(100, 140, 90, 15)}${burger()}`;
const fries = () => {
  let s = '';
  [[62, 30, -16], [74, 16, -9], [86, 26, -3], [95, 10, 2], [106, 22, 6], [117, 13, 11], [128, 31, 17], [80, 40, -12], [113, 39, 9], [99, 34, -2]].forEach(([x, y, r], i) => { s += `<rect x="${x - 5.5}" y="${y}" width="11" height="70" rx="3" fill="${g('fry')}" stroke="#e59a10" stroke-width=".8" transform="rotate(${r} ${x} ${y + 60})"/>`; });
  return `${s}<path d="M52 70q48 26 96 0l-12 70q-1 5-7 5H71q-6 0-7-5z" fill="${g('red')}"/><path d="M63 106q37 16 74 0l-3 14q-34 14-68 0z" fill="#fff" opacity=".92"/><circle cx="100" cy="116" r="8" fill="#ffc627"/><path d="M58 78l9 60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3"/>`;
};
P.combo = () => `${shadow(102, 141, 96, 15)}${at(72, 14, .9, P.refri())}${at(-20, 26, .76, fries())}${at(16, 46, .74, burger())}`;
P.bolo = () => `${shadow(102, 138, 92, 17)}
  <ellipse cx="100" cy="125" rx="80" ry="18" fill="${g('plate')}"/><ellipse cx="100" cy="122" rx="62" ry="12" fill="#e9eef5"/>
  <path d="M36 74l92 16v42l-92-18z" fill="${g('sponge')}"/><path d="M128 90l38-30v40l-38 32z" fill="#e2a63c"/>
  <path d="M36 87l92 17v8L36 95z" fill="#fff6ea"/><path d="M128 104l38-31v8l-38 31z" fill="#f4e6d2"/>
  <path d="M36 101l92 18v5l-92-18z" fill="${g('pink')}"/><path d="M128 119l38-32v5l-38 32z" fill="#c93464"/>
  <path d="M36 74l72-32 58 18-38 30z" fill="${g('pink')}"/>
  <path d="M36 72l92 17 38-29v8q-6 2-8 8t-8 4q-5 9-11 6t-10 5q-4 16-11 5-6 3-10-2-8 12-13-3-7 4-11-3-9 9-13-4-8 3-11-3-7 8-12-3-9 2-12-6z" fill="#f4638f"/>
  <path d="M52 71l56-24 42 13" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".55"/>
  ${specks(12, 100, 71, 30, 9, 1.6, '#fff', 41, .9)}
  <path d="M106 27c16-6 27 6 21 21-5 12-15 19-22 19s-16-8-20-20c-5-15 7-26 21-20z" fill="${g('tom')}"/>${specks(14, 107, 47, 14, 13, 1.1, '#ffe27a', 53)}<path d="M91 27q10 1 15-9 3 8 16 6-7 12-16 8-8 5-15-5z" fill="${g('leaf')}"/><ellipse cx="97" cy="38" rx="4" ry="6" fill="#fff" opacity=".35" transform="rotate(30 97 38)"/>`;
P.comida = () => `${shadow(100, 136, 98, 19)}
  <ellipse cx="100" cy="90" rx="92" ry="54" fill="${g('plate')}"/><ellipse cx="100" cy="87" rx="73" ry="41" fill="#fff" stroke="#dde4ee" stroke-width="2"/>
  <path d="M42 80c2-22 24-33 43-27 16 5 20 19 9 30-14 13-52 16-52-3z" fill="#fffdf6" stroke="#eadfc8"/>${specks(70, 68, 71, 24, 17, 1.7, '#e8dcc2', 61)}${specks(30, 66, 66, 20, 12, 1.5, '#fff', 67)}
  <ellipse cx="73" cy="104" rx="29" ry="15" fill="${g('dark')}"/>${specks(34, 73, 102, 24, 11, 3, '#4d1d09', 71)}${specks(12, 72, 99, 20, 7, 1.2, '#d79a6b', 73)}
  <g transform="rotate(14 128 73)"><rect x="101" y="56" width="56" height="17" rx="8" fill="${g('gold')}"/><rect x="104" y="73" width="52" height="16" rx="8" fill="${g('gold')}"/><path d="M114 58l-5 13M128 58l-5 13M142 58l-5 13M117 75l-5 12M131 75l-5 12M145 75l-5 12" stroke="#7c3b08" stroke-width="3" stroke-linecap="round" opacity=".75"/></g>
  <path d="M104 108c2-16 16-12 20-18 8 4 12-2 20 2 4 8 16 6 14 16-12 14-42 18-54 0z" fill="${g('leaf')}"/>
  <g transform="translate(122 108)"><circle r="12" fill="${g('tom')}"/><circle r="8" fill="#ff8a70"/><path d="M0-8V8M-8 0H8" stroke="#ffd0c4" stroke-width="2"/></g>
  <g transform="translate(145 104)"><circle r="10" fill="${g('tom')}"/><circle r="6.5" fill="#ff8a70"/><path d="M0-6V6M-6 0H6" stroke="#ffd0c4" stroke-width="1.8"/></g>`;
const sol = (x, y, s, cor) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${cor}" stroke-width="3.4" stroke-linecap="round"><path d="M-19 8h38M-10 4a10 10 0 0 1 20 0M0-14v5M-15-8l4 3M15-8l-4 3"/></g>`;
P.livro = () => `${shadow(104, 142, 72, 13)}
  <g transform="rotate(-5 100 80)"><path d="M58 20h82q8 0 8 8v104q0 8-8 8H58z" fill="#17327f"/><path d="M62 27h82v106H62z" fill="#fffaf0"/><path d="M62 33h82M62 39h82M62 121h82M62 127h82" stroke="#e4d8bd" stroke-width="1.4"/>
  <path d="M52 16q0-6 8-6h72q6 0 6 6v110q0 6-6 6H60q-8 0-8-6z" fill="${g('navy')}"/><path d="M52 16q0-6 8-6h6v122h-6q-8 0-8-6z" fill="#132a6e"/>
  ${sol(102, 56, 1.35, '#ffd566')}<rect x="78" y="82" width="48" height="7" rx="3.5" fill="#fff"/><rect x="86" y="95" width="32" height="5" rx="2.5" fill="#fff" opacity=".65"/>
  <path d="M112 132v20l7-6 7 6v-24z" fill="${g('red')}"/><path d="M70 16v110" stroke="#fff" stroke-width="3" opacity=".25"/></g>`;
const camiseta = () => `<path d="M72 18L40 30 14 62l27 22 14-12v66q0 7 8 7h74q8 0 8-7V72l14 12 27-22-26-32-32-12c-4 20-52 20-56 0z" fill="${g('indigo')}"/>
  <path d="M72 18c4 20 52 20 56 0l-8-3c-6 14-34 14-40 0z" fill="#2b208f"/><path d="M73 20c6 17 48 17 54 0" fill="none" stroke="#8d82ff" stroke-width="2.5"/>
  <path d="M55 72V54M145 72V54M58 140q10-40 2-60M140 132q-10-30-2-56" stroke="#241a7a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>
  <path d="M42 36L22 62M75 90q-6 26 0 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".18"/>
  ${sol(100, 70, 1.2, '#fff')}`;
P.camiseta = () => `${shadow(100, 144, 74, 12)}${camiseta()}`;
P.caneca = () => `${shadow(96, 141, 74, 14)}
  <path d="M134 58c40-8 40 54-2 56" fill="none" stroke="#0d8b88" stroke-width="15" stroke-linecap="round"/><path d="M137 60c30-4 30 40-2 44" fill="none" stroke="#5fe0d2" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <path d="M46 40h92v90q0 13-46 13t-46-13z" fill="${g('teal')}"/>
  <ellipse cx="92" cy="40" rx="46" ry="12" fill="#e9fbf9"/><ellipse cx="92" cy="41" rx="39" ry="9" fill="#0a6c6c"/><path d="M55 43q37 14 74 0-8 8-37 8t-37-8z" fill="#2ed3c4" opacity=".6"/>
  <circle cx="92" cy="90" r="24" fill="#fff"/>${sol(92, 91, .95, '#0b8f8c')}
  <path d="M57 58v66" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".38"/>`;

/* ---------- adicionais e preparo ---------- */
const tira = (y, r) => `<g transform="rotate(${r} 100 ${y})"><path d="M28 ${y}q18-18 36 0t36 0q18-18 36 0t36 0v26q-18-18-36 0t-36 0q-18-18-36 0t-36 0z" fill="${g('red')}"/><path d="M28 ${y + 8}q18-18 36 0t36 0q18-18 36 0t36 0" fill="none" stroke="#ffd9c4" stroke-width="6" stroke-linecap="round"/><path d="M28 ${y + 18}q18-18 36 0t36 0q18-18 36 0t36 0" fill="none" stroke="#8a1b12" stroke-width="3.5" opacity=".55"/></g>`;
P.bacon = () => `${shadow(100, 132, 90, 16)}${tira(52, -10)}${tira(90, -4)}`;
P.ovo = () => `${shadow(100, 128, 90, 18)}
  <path d="M38 76c-8-24 22-46 52-38 20-14 56-6 60 16 26 6 30 40 8 52-8 24-46 30-66 16-26 14-62 0-56-22-6-6-4-16 2-24z" fill="#fff" stroke="#e3e8f0" stroke-width="2.5"/>
  <path d="M42 96c6 18 34 26 52 14 20 14 56 8 62-14" fill="none" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="100" cy="82" rx="30" ry="27" fill="${g('juice')}"/><ellipse cx="89" cy="70" rx="10" ry="7" fill="#fff" opacity=".65" transform="rotate(-30 89 70)"/>`;
const aneis = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none"><ellipse rx="46" ry="34" fill="${g('onion')}" stroke="#8e3f9e" stroke-width="6"/><ellipse rx="33" ry="23" stroke="#b274c0" stroke-width="3.5"/><ellipse rx="21" ry="14" stroke="#b274c0" stroke-width="3.5"/><ellipse rx="9" ry="6" stroke="#b274c0" stroke-width="3"/></g>`;
P.cebola = () => `${shadow(100, 128, 88, 16)}${aneis(78, 74, 1.05)}${aneis(128, 98, .82)}`;
const rodela = (x, y, s) => {
  let gomos = '';
  for (let i = 0; i < 5; i++) gomos += `<g transform="rotate(${i * 72})"><path d="M0-9c9-20 22-12 20-1-5 10-16 16-20 10z" fill="#ff9a7a"/><circle cx="9" cy="-13" r="2" fill="#ffe2a8"/><circle cx="13" cy="-6" r="2" fill="#ffe2a8"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s} ${s * .82})"><circle r="44" fill="${g('tom')}"/><circle r="35" fill="#ff6a52"/>${gomos}<circle r="8" fill="#ffb59e"/></g>`;
};
P.tomate = () => `${shadow(100, 130, 90, 16)}${rodela(76, 72, 1.05)}${rodela(128, 94, .92)}`;
P.alface = () => `${shadow(100, 132, 86, 16)}<path d="M36 112c-18-14-4-28 4-28-10-20 8-34 22-26 0-22 24-30 36-16 10-18 36-12 36 6 18-10 36 8 24 24 18 4 16 26 0 32-6 24-38 26-52 14-16 18-48 14-52-2-8 4-16 2-18-4z" fill="${g('leaf')}"/><path d="M46 116c30-8 56-28 74-56M76 101c-4-16-2-24 2-34M96 85c14 2 26 0 36-6M62 110c14 8 32 8 46 4" stroke="#e4fbc4" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`;
P.ponto = () => `${shadow(100, 130, 90, 17)}<path d="M28 82c0-26 30-40 74-40s70 14 70 36v22c0 18-30 30-72 30s-72-16-72-32z" fill="${g('patty')}"/><ellipse cx="100" cy="80" rx="71" ry="36" fill="#9a5630"/><path d="M52 66l46 40M78 54l52 46M108 50l44 36" stroke="#3a1605" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M48 68c14-16 44-22 72-18" stroke="#f0bd92" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>${steam(100, 36)}`;

/* ---------- categorias ---------- */
P['cat-bebidas'] = () => `${shadow(100, 142, 90, 13)}${at(64, 4, .94, P.refri())}${at(-14, 24, .84, P.cafe())}`;
P['cat-salgados'] = () => `${shadow(100, 140, 92, 14)}<g transform="translate(128 80) rotate(15) scale(.98)">${coxa(5)}</g>${bola(70, 99, 37, 9)}`;
P['cat-combos'] = () => P.combo();
P['cat-quilo'] = () => `${shadow(100, 144, 92, 13)}<path d="M38 104h124l9 34q1 6-6 6H35q-7 0-6-6z" fill="${g('red')}"/><rect x="72" y="115" width="56" height="20" rx="5" fill="${g('slate')}"/><path d="M84 125h8M97 125h8M110 125h8" stroke="#7ff0b4" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="102" rx="78" ry="14" fill="${g('metal')}"/>${at(33, -8, .67, P.comida())}`;
P['cat-loja'] = () => `${shadow(100, 142, 84, 13)}${at(46, -2, .86, P.livro())}${at(2, 44, .7, P.caneca())}`;

/* ---------- portas do começo e aparelhos ---------- */
P['door-pedir'] = () => P.combo();
P['door-comanda'] = () => `${shadow(102, 138, 76, 14)}<g transform="rotate(-9 100 78)"><rect x="46" y="24" width="108" height="108" rx="15" fill="#fff" stroke="#dbe2ec" stroke-width="2"/><path d="M46 39q0-15 15-15h78q15 0 15 15v17H46z" fill="${g('indigo')}"/>${sol(72, 41, .7, '#fff')}<path d="M62 74v34M68 74v34M75 74v34M79 74v34M87 74v34M94 74v34M98 74v34M106 74v34M112 74v34M117 74v34M125 74v34M132 74v34M138 74v34" stroke="#171c2b" stroke-width="3"/><rect x="76" y="115" width="48" height="6" rx="3" fill="#c3ccda"/></g>`;
P['door-pesar'] = () => P['cat-quilo']();
P['door-ler'] = () => `${shadow(100, 142, 80, 13)}<rect x="34" y="34" width="112" height="106" rx="10" fill="${g('sponge')}"/><path d="M34 62h112" stroke="#d79a35" stroke-width="3"/><rect x="76" y="34" width="28" height="28" fill="#f7a93b" opacity=".6"/><rect x="50" y="78" width="80" height="46" rx="6" fill="#fff"/><path d="M60 88v26M66 88v26M74 88v26M78 88v26M87 88v26M95 88v26M99 88v26M108 88v26M115 88v26M120 88v26" stroke="#171c2b" stroke-width="3"/><path d="M40 101h100" stroke="#ff2d55" stroke-width="4" stroke-linecap="round"/><g transform="translate(142 24) rotate(28)"><rect x="-22" y="-15" width="48" height="30" rx="9" fill="${g('slate')}"/><rect x="0" y="10" width="17" height="40" rx="7" fill="${g('slate')}"/><rect x="-24" y="-10" width="7" height="20" rx="3" fill="#ff2d55"/></g>`;
P['door-lancar'] = () => `${shadow(100, 142, 68, 12)}<path d="M54 18h92v122l-11-8-12 8-11-8-12 8-11-8-12 8-11-8-12 8z" fill="#fff" stroke="#dbe2ec" stroke-width="2"/><path d="M70 42h60M70 60h40M70 78h60M70 96h32" stroke="#b9c4d6" stroke-width="6" stroke-linecap="round"/><g transform="rotate(38 140 92)"><rect x="132" y="42" width="17" height="70" rx="4" fill="${g('cheese')}"/><path d="M132 112h17l-8.5 18z" fill="#f6d7a8"/><path d="M137 123h7l-3.5 7z" fill="#232a3a"/><rect x="132" y="42" width="17" height="14" rx="4" fill="${g('pink')}"/></g>`;
P.maquininha = () => `${shadow(100, 146, 68, 12)}<rect x="56" y="12" width="88" height="132" rx="17" fill="${g('slate')}"/><rect x="66" y="24" width="68" height="52" rx="7" fill="#f4f7fb"/><rect x="76" y="36" width="48" height="8" rx="4" fill="#c5cede"/><rect x="84" y="52" width="32" height="11" rx="5" fill="#141a2a"/><g fill="#e9edf5">${[0, 1, 2].map(y => [0, 1, 2].map(x => `<rect x="${70 + x * 21}" y="${83 + y * 14}" width="17" height="9" rx="4"/>`).join('')).join('')}</g><rect x="70" y="128" width="17" height="9" rx="4" fill="#ff5a63"/><rect x="91" y="128" width="17" height="9" rx="4" fill="#ffc627"/><rect x="112" y="128" width="17" height="9" rx="4" fill="#31c46c"/>`;

/* variações de tamanho */
const letra = l => `<circle cx="172" cy="28" r="22" fill="#171c2b"/><text x="172" y="37" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${l}</text>`;
P['cafe-p'] = () => `${at(18, 28, .8, P.cafe())}${letra('P')}`;
P['cafe-m'] = () => `${at(-4, 0, 1, P.cafe())}${letra('M')}`;
P['camiseta-p'] = () => `${at(24, 34, .74, P.camiseta())}${letra('P')}`;
P['camiseta-m'] = () => `${at(12, 18, .87, P.camiseta())}${letra('M')}`;
P['camiseta-g'] = () => `${at(-2, 2, .99, P.camiseta())}${letra('G')}`;
const sem = art => () => `${art()}<g transform="translate(170 30)"><circle r="23" fill="#fff"/><circle r="17" fill="none" stroke="#e11d48" stroke-width="6"/><path d="M-12-12L12 12" stroke="#e11d48" stroke-width="6"/></g>`;
P['obs-sem-cebola'] = sem(P.cebola);
P['obs-sem-tomate'] = sem(P.tomate);
P['obs-sem-alface'] = sem(P.alface);
P['obs-bem-passado'] = P.ponto;

/* ---------- foto ou desenho ---------- */
const PHOTO_IDS = [...ITENS.map(i => i.id), 'bacon', 'ovo', 'cafe-p', 'cafe-m', 'camiseta-p', 'camiseta-m', 'camiseta-g', 'obs-sem-cebola', 'obs-sem-tomate', 'obs-sem-alface', 'obs-bem-passado', ...CATS.map(c => 'cat-' + c.id)];
const HAS_PHOTO = {};
/* a categoria usa o próprio id como nome do arquivo (fotos/bebidas.jpg) */
const photoSrc = id => 'fotos/' + id.replace(/^cat-/, '') + '.jpg';
const artCache = {};
function artSrc(id) {
  if (!artCache[id]) {
    const body = (P[id] || P.combo)();
    const used = Object.keys(ART_DEFS).filter(k => body.includes('url(#' + k + ')')).map(k => ART_DEFS[k]).join('');
    artCache[id] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="400" height="320"><defs>${used}</defs>${body}</svg>`);
  }
  return artCache[id];
}
/* zoom: segurar a imagem (ou tocar, na tela do item) mostra ela grande */
function pic(id, cls, zoom) {
  const real = HAS_PHOTO[id];
  return `<span class="pic ${real ? 'real' : ''} ${cls || ''}"${zoom ? ` data-zoom="${id}"` : ''}><img src="${real ? photoSrc(id) : artSrc(id)}" alt="" draggable="false"></span>`;
}
