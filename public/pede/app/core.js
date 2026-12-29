/* Base: utilidades, estado, navegação, moldura das telas, teclado na tela e avisos. */
const $ = (s, r = document) => r.querySelector(s);
const brl = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const kgf = n => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' kg';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, l) => String(n).padStart(l, '0');
const hhmm = t => { const d = new Date(t == null ? Date.now() : t); return pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2); };
const round2 = n => Math.round(n * 100) / 100;
const item = id => ITENS.find(i => i.id === id);
const sum = (l, f) => round2(l.reduce((a, x) => a + f(x), 0));

const IC = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6M11 8v6"/>',
  dine: '<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2.5"/><path d="M2.5 3v5a2 2 0 0 0 4 0V3M4.5 3v18M21.5 3c-2 1-3 4-3 8h3M21.5 3v18"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 11V6a3 3 0 0 1 6 0v5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  scan: '<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M8 8v8M12 8v8M16 8v8"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  pix: '<path d="M12 3l4 4-4 4-4-4zM12 13l4 4-4 4-4-4z"/><path d="M3 12l4-4M21 12l-4-4M3 12l4 4M21 12l-4 4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  access: '<circle cx="12" cy="4.5" r="1.8"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5M12 15l-4 6M12 15l4 6"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  wifioff: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/><path d="M3 3l18 18"/>',
  scale: '<path d="M5 21h14M12 7v14M4 7h16M4 7l-2 6a3 3 0 0 0 6 0zM20 7l-2 6a3 3 0 0 0 6 0z"/>',
  ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const LOGO = '<svg class="logo-svg" viewBox="0 0 48 32" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"><path d="M5 28h38"/><path d="M14 24a10 10 0 0 1 20 0"/><path d="M24 4v5M9 11l4 3M39 11l-4 3"/></g></svg>';

/* QR apenas ilustrativo: desenho determinístico a partir do texto */
function qr(text, cls) {
  let h = 7; for (const c of String(text)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 25; let r = '';
  const finder = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
    if (!inF && (h >>> 16) & 1) r += `M${x} ${y}h1v1h-1z`;
  }
  return `<svg class="qr ${cls || ''}" viewBox="-2 -2 29 29" role="img" aria-label="QR de demonstração"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><g fill="#010f12"><path d="${r}"/>${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</g></svg>`;
}

/* ---------- estado ---------- */
const KEY = 'alva-totem-v1';
function loadDB() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && j.cfg) { const s = SEED(); return Object.assign(s, j, { cfg: Object.assign(s.cfg, j.cfg) }); }
  } catch (e) { /* sem armazenamento: segue em memória */ }
  return SEED();
}
let DB = loadDB();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* ok */ } };

const S = { screen: 'home', reach: false, big: false, hc: false, voice: false, idleAt: Date.now(), drawer: '' };
function newSession() {
  Object.assign(S, { cart: [], eat: '', nome: '', cpf: '', cupom: null, suggested: false, pay: null, build: null, mode: 'pedir', cat: 'bebidas', q: '', tabIds: [], split: null, weigh: null, last: null, kb: null, counterCode: '', tabMsg: null, receipt: '' });
}
newSession();

/* ---------- registro de telas, ações e temporizadores ---------- */
const SC = {};   /* nome: { view, kind, render, enter, tests } */
const A = {};    /* ações dos botões (data-a) */
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(['t', t]); return t; };
const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(['i', t]); return t; };
function clearTimers() { timers.forEach(([k, t]) => k === 't' ? clearTimeout(t) : clearInterval(t)); timers = []; }

const PAY_SCREENS = ['pay', 'machine', 'pix', 'declined', 'noreply', 'pixExpired', 'recover'];

function go(name) {
  if (!SC[name]) name = 'home';
  clearTimers(); ovClose();
  if (!PAY_SCREENS.includes(name) && name !== 'kb') releaseTabs();
  S.screen = name; S.idleAt = Date.now(); S.peek = false;
  render(true);
  const sc = SC[name];
  if (sc.enter) sc.enter();
  if (S.voice && typeof speechSynthesis !== 'undefined') {
    const h = $('#screen h1'); speechSynthesis.cancel();
    if (h) { const u = new SpeechSynthesisUtterance(h.textContent); u.lang = 'pt-BR'; speechSynthesis.speak(u); }
  }
}
/* contagem para tentar de novo nas telas de falha */
function retryEvery(sec, onZero) {
  let left = sec;
  every(() => { left--; if (left <= 0) { left = sec; if (onZero) onZero(); } const e = $('#retry'); if (e) e.textContent = left; }, 1000);
}
function render(fresh) {
  const sc = SC[S.screen], dev = $('#dev'), el = $('#screen');
  const old = el.querySelector('.body'), top = !fresh && old ? old.scrollTop : 0;
  dev.dataset.view = sc.view || 'totem';
  const t = !sc.view || sc.view === 'totem' || sc.view === 'wide';
  dev.className = 'dev' + (t && S.reach ? ' reach' : '') + (t && S.big ? ' big' : '') + (t && S.hc ? ' hc' : '');
  el.className = 'scr s-' + S.screen;
  el.innerHTML = sc.render();
  const b = el.querySelector('.body'); if (b) b.scrollTop = top;
  if (typeof renderChrome === 'function') renderChrome();
}

/* botões de acessibilidade e de ajuda; na versão mini só o ícone */
const tools = o => `${o.noTools ? '' : `<button class="tool ${o.mini ? 'mini' : ''}" data-a="access" aria-label="Acessibilidade">${ic('access')}<span>Acessibilidade</span></button>`}${o.noHelp ? '' : `<button class="tool ${o.mini ? 'mini' : ''}" data-a="help" aria-label="Chamar atendente">${ic('bell')}<span>Chamar atendente</span></button>`}`;
/* moldura das telas do cliente: topo, corpo e rodapé */
function frame(o) {
  return `${o.noTop ? '' : `<div class="top">
    <button class="brand" data-hold="atendente" aria-label="Alva. Segure para a área do atendente"><span class="logobox">${LOGO}</span><span>Alva<small>${esc(PONTO.nome)}</small></span></button>
    <span class="grow"></span>
    ${tools(o)}
  </div>`}
  ${o.title ? `<div class="head"><h1>${o.title}</h1>${o.sub ? `<p>${o.sub}</p>` : ''}</div>` : ''}
  ${o.bar || ''}
  <div class="body ${o.cls || ''}">${o.body || ''}</div>
  ${o.foot ? `<div class="foot ${o.footCls || ''}">${o.foot}</div>` : ''}${o.extra || ''}`;
}
const btn = (label, a, v, cls, dis) => `<button class="btn ${cls || ''}" data-a="${a}"${v != null ? ` data-v="${esc(v)}"` : ''}${dis ? ' disabled' : ''}>${label}</button>`;
const backBtn = (a, v) => btn(ic('back') + 'Voltar', a || 'go', v, 'line big');

/* ---------- sobreposição e avisos (dentro da tela do aparelho) ---------- */
let ovTimer = null;
function ov(html, cls) { const o = $('#ov'); o.innerHTML = `<div class="dlg ${cls || ''}" role="dialog" aria-modal="true">${html}</div>`; o.classList.add('on'); }
function ovClose() { if (ovTimer) { clearInterval(ovTimer); ovTimer = null; } const o = $('#ov'); o.classList.remove('on'); o.innerHTML = ''; }
function toast(msg, kind) {
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || ''); el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3200);
}
A.ovClose = () => { ovClose(); S.idleAt = Date.now(); };
A.go = v => go(v);
A.home = () => { releaseTabs(); newSession(); go('home'); };

A.cancelAsk = () => ov(`<h2>Cancelar o pedido?</h2><p>Tudo que você escolheu será apagado.</p><div class="row2">${btn('Continuar pedindo', 'ovClose', null, 'lg line')}${btn('Sim, cancelar', 'home', null, 'lg bad')}</div>`);

/* comandas em pagamento neste totem voltam a ficar abertas quando o pagamento é abandonado */
function releaseTabs() {
  for (const id in DB.tabs) { const t = DB.tabs[id]; if (t.status === 'em_pagamento' && t.por === PONTO.totem) { t.status = 'aberta'; delete t.por; } }
  save();
}

/* ---------- teclado na tela ---------- */
function openKb(o) { S.kb = Object.assign({ value: '' }, o); go('kb'); }
const kbShow = k => k.mask === 'cpf' ? k.value.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2') : k.mask === 'pin' ? '•'.repeat(k.value.length) : k.value;
SC.kb = {
  kind: 'cust',
  render() {
    const k = S.kb || (S.kb = { title: 'Seu CPF na nota', num: true, mask: 'cpf', max: 11, value: '', back: 'review', skip: true, ok: () => go('review') });
    const keys = k.num ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', k.mail ? '@' : k.ip ? '.' : '', '0', '⌫']
      : (k.mail ? '1234567890QWERTYUIOPASDFGHJKL.ZXCVBNM@_-⌫' : '1234567890QWERTYUIOPASDFGHJKLÇZXCVBNM⌫').split('');
    return frame({
      title: esc(k.title), sub: k.hint ? esc(k.hint) : '',
      body: `<div class="kbout ${k.value ? '' : 'empty'}">${esc(kbShow(k)) || esc(k.place || 'Toque nas teclas')}</div>
        ${k.err ? `<div class="alert bad">${esc(k.err)}</div>` : ''}
        <div class="kbd ${k.num ? 'num' : 'abc'}">${keys.map(c => c ? `<button data-a="key" data-v="${esc(c)}">${c}</button>` : '<span></span>').join('')}</div>
        ${k.num ? '' : `<div class="kbspace">${k.mail ? btn('@alva.org', 'key', '@alva.org') + btn('.com', 'key', '.com') : btn('espaço', 'key', ' ', 'wide')}</div>`}
        ${k.extra || ''}`,
      foot: `${backBtn('go', k.back || 'home')}<span class="grow"></span>${k.skip ? btn('Pular', 'kbSkip', null, 'lg') : ''}${btn('Confirmar', 'kbOk', null, 'lg pri')}`
    });
  }
};
A.key = c => {
  const k = S.kb; if (!k) return;
  if (c === '⌫') k.value = k.value.slice(0, -1);
  else if (k.value.length < (k.max || 40)) k.value = (k.value + c).slice(0, k.max || 40);
  k.err = ''; render();
};
A.kbOk = () => { const k = S.kb; if (!k) return; const err = k.check && k.check(k.value.trim()); if (err) { k.err = err; render(); return; } k.ok(k.value.trim()); };
A.kbSkip = () => { const k = S.kb; if (!k) return; (k.onSkip || (() => k.ok('')))(); };

/* recibo de papel desenhado na tela */
const paper = lines => `<div class="paper ${(typeof clientPrinter === 'function' && clientPrinter() || {}).width === '58' ? 'w58' : ''}">${lines.map(l => l === '-' ? '<hr>' : Array.isArray(l) ? `<div class="it"><span>${esc(l[0])}</span><span>${esc(l[1])}</span></div>` : `<div class="c">${esc(l)}</div>`).join('')}</div>`;
const log = msg => { DB.logs.unshift({ at: hhmm(), msg }); DB.logs.length = Math.min(DB.logs.length, 30); save(); };
