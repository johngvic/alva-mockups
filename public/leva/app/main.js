/* Alva PDV V2 · protótipo navegável. Um produto só: venda, comanda, peso, caixa, preparo, nota e impressão.
   Nada sai deste navegador. O botão "Internet" da faixa de cima simula a queda da conexão. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n, l) => String(n).padStart(l, '0');
const hhmm = t => { const d = new Date(t); return pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2); };
const dmy = t => { const d = new Date(t); return pad(d.getDate(), 2) + '/' + pad(d.getMonth() + 1, 2) + ' ' + hhmm(t); };
const round2 = n => Math.round(n * 100) / 100;

const IC = {
  cart: '<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
  list: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
  scan: '<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M8 8v8M12 8v8M16 8v8"/>',
  wifi: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  wifioff: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/><path d="M3 3l18 18"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  pix: '<path d="M12 3l4 4-4 4-4-4zM12 13l4 4-4 4-4-4z"/><path d="M3 12l4-4M21 12l-4-4M3 12l4 4M21 12l-4 4"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  scale: '<path d="M5 21h14M12 7v14M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/><circle cx="12" cy="4" r="1.5"/>',
  pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 6V3M15 6V3"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  child: '<circle cx="12" cy="7" r="3.5"/><path d="M6 21v-3a6 6 0 0 1 12 0v3"/>',
  band: '<rect x="2" y="9" width="20" height="6" rx="3"/><path d="M7 9v6M17 12h1"/>',
  badge: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 15h6M9 18h4"/><circle cx="12" cy="10.5" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
  ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  out: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------- estado e persistência ---------- */
const KEY = 'alva-pdv-v2';
const PAGES = {}; /* cada módulo registra aqui as suas telas */
const S = {
  db: null, payCtx: null, stash: null, launchTo: 0, qtyNext: 0, lastAdded: null, discOk: '', cmd: 0, close: null, exitRes: null, etab: 'sit', tests: {}, scan: null, protoNfErr: false, showSim: false,
  scale: { on: true, w: 0, unstable: false, tare: 0 }, lab: { kind: 'KidsChild', media: 'Roll62x30', long: false, prod: '' },
  screen: 'login', loginStep: 'cred', loginErr: '', tema: 'noite', online: true, user: null, userEmail: null, ops: [], pin: null, locked: false, lojaId: null,
  itemsByLoja: null, cat: 'Todos', q: '', cart: [], disc: { t: 'v', v: 0 }, sales: [], seq: 0, cache: null,
  cfg: { printer: 'none', paper: '80', mach: 'none', maq: '', tested: {}, head: 'Alva Sede', foot: 'Obrigado e que Deus abençoe!', askEmail: true },
  scanSel: '', synclog: [], catver: 0, lastSales: null, lastCheck: null, nextAt: Date.now() + SYNC_S * 1000, sending: false, pdvs: null, maqs: null, blockWhy: 'removed', term: null, setup: null, regOk: true, hi: 0, test: null, protoFail: false, panel: 'cart', discOpen: false, priceEdit: null, railOpen: false, lastSale: null, afterSync: 'sale', filter: 'todas', pq: '', pcat: 'Todas', lastScan: '', pay: null, modal: null, voucher: null, vErr: '', vTry: '', vouchers: null, vAt: null, clock: { off: 0, at: null, bad: false, logged: false }, protoDrift: false, tpl: null, tplAt: null, ver: APP_VER, updCheck: null, protoTpl: false, protoAdmin: true, protoUpd: 'none', refundQ: []
};
const DB0 = () => ({ mode: 'caixa', cash: null, closings: [], held: [], comandas: {}, exits: [], orders: [], senha: 40, nfSeq: 120, returns: [], approvals: [], sold: {}, printers: [], jobs: [], charges: [], seeded: false });
const mkItem = ([code, name, cat, price, stock, x]) => Object.assign({ id: code, code, name, cat, price, stock }, x || {});
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j) { S.db = j.db || null; S.tema = j.tema || 'noite'; S.sales = j.sales || []; S.seq = j.seq || 0; S.cache = j.cache || null; S.cfg = Object.assign(S.cfg, j.cfg || {}); S.itemsByLoja = j.itemsByLoja || null; S.user = j.user || null; S.userEmail = j.userEmail || null; S.ops = j.ops || []; S.term = j.term || null; S.pdvs = j.pdvs || null; S.maqs = j.maqs || null; S.synclog = j.synclog || []; S.catver = j.catver || 0; S.lastSales = j.lastSales || null; S.vouchers = j.vouchers || null; S.vAt = j.vAt || null; S.tpl = j.tpl || null; S.tplAt = j.tplAt || null; S.ver = j.ver || APP_VER; }
  } catch (e) { /* sem armazenamento: segue em memória */ }
  S.db = Object.assign(DB0(), S.db || {});
  S.db.jobs.forEach(j => { if (j.status === 'printing') j.status = 'queued'; });
  Object.values(S.db.comandas).forEach(c => { if (c.status === 'pagando') c.status = 'aberta'; });
  if (!S.itemsByLoja) seedItems();
  if (!S.vouchers) S.vouchers = {};
  if (!S.pdvs) S.pdvs = JSON.parse(JSON.stringify(PDVS));
  if (!S.maqs) S.maqs = JSON.parse(JSON.stringify(MAQS));
  if (!S.cfg.maq) { S.cfg.maq = ''; S.cfg.mach = 'none'; }
  for (const k of Object.keys(CATALOG)) if (!S.itemsByLoja[k]) S.itemsByLoja[k] = CATALOG[k].map(mkItem);
}
function seedItems() {
  S.itemsByLoja = {};
  for (const k of Object.keys(CATALOG)) S.itemsByLoja[k] = CATALOG[k].map(mkItem);
  S.itemsByLoja.sede = CARDAPIO.map(mkItem).concat(S.itemsByLoja.sede);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ tema: S.tema, sales: S.sales, seq: S.seq, cache: S.cache, cfg: S.cfg, itemsByLoja: S.itemsByLoja, user: S.user, userEmail: S.userEmail, ops: S.ops, term: S.term, pdvs: S.pdvs, maqs: S.maqs, synclog: S.synclog, catver: S.catver, lastSales: S.lastSales, vouchers: S.vouchers, vAt: S.vAt, tpl: S.tpl, tplAt: S.tplAt, ver: S.ver, db: S.db })); } catch (e) { /* ok */ } }
const items = () => S.itemsByLoja[S.lojaId || (S.setup && S.setup.lojaId)] || [];
const loja = () => LOJAS.find(l => l.id === S.lojaId) || LOJAS[0];
function logSync(kind, ok, msg) { S.synclog.unshift({ at: Date.now(), kind, ok, msg }); if (S.synclog.length > 80) S.synclog.length = 80; save(); }
const pending = () => S.sales.filter(s => !s.sent || (s.canc && !s.canc.sent)).length;

/* ---------- avisos e janelas ---------- */
function toast(kind, msg) {
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.innerHTML = (kind === 'ok' ? ic('check') : '') + '<span>' + esc(msg) + '</span>';
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3600);
}
function openModal(html, w) {
  S.modal = true; const m = $('#modal'); m.innerHTML = `<div class="scrim" data-a="scrim"><div class="dlg" style="--w:${w || 560}px" role="dialog" aria-modal="true">${html}</div></div>`; m.classList.add('on');
  const f = $('input:not([disabled]),select,button.pri,button.ok', m); if (f && f.tagName === 'INPUT') setTimeout(() => f.focus(), 30);
}
function closeModal() { S.modal = null; S.pay && (S.pay.tok = (S.pay.tok || 0) + 1); const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; focusCode(); }
const dlg = (title, body, foot) => `<header><h2>${title}</h2><button class="xbtn" data-a="closeModal" aria-label="Fechar">${ic('x')}</button></header><div class="cont">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}`;

/* ---------- carrinho ---------- */
function vDesc(sub) { const v = S.voucher; if (!v) return 0; return v.tipo === 'p' ? round2(sub * v.valor / 100) : Math.min(sub, v.valor); }
const lineSum = l => round2(l.qty * l.price);
function calc() {
  const sub = round2(S.cart.reduce((a, l) => a + lineSum(l), 0)), vd = vDesc(sub), base = round2(sub - vd);
  const d = S.disc.t === 'p' ? round2(base * Math.min(100, S.disc.v) / 100) : Math.min(base, S.disc.v);
  return { sub, vd, disc: d, total: round2(base - d), qty: S.cart.reduce((a, l) => a + (l.unit === 'kg' ? 1 : l.qty), 0) };
}
/* o PDV baixa ativos, inativos e ainda não iniciados (vencidos e esgotados não precisam) */
const vouchersBaixados = lojaId => (VOUCHERS[lojaId] || []).filter(v => v.dias >= 0 && (v.limite == null || v.usos < v.limite)).map(v => Object.assign({}, v, { de: Date.now() + (v.inicio || 0) * 864e5, ate: Date.now() + v.dias * 864e5 }));
/* motivo da recusa de um voucher baixado ('' = pode usar) */
const vRecusa = v => !v.ativo ? 'Este cupom está inativo.' : v.de > Date.now() ? 'Este cupom só começa a valer em ' + dmy0(v.de) + '.' : v.ate < Date.now() ? 'Este cupom venceu em ' + dmy0(v.ate) + '.' : '';
const dateFromDias = d => { const t = new Date(Date.now() + d * 864e5); return pad(t.getDate(), 2) + '/' + pad(t.getMonth() + 1, 2) + '/' + t.getFullYear(); };
const fmtOff = off => { const a = Math.abs(off), s = off >= 0 ? '+' : '−'; return s + (a >= 60000 ? Math.floor(a / 60000) + ' min ' + Math.round((a % 60000) / 1000) + ' s' : (a / 1000).toFixed(1).replace('.', ',') + ' s'); };
function clockCheck(manual) {
  const off = S.protoDrift ? 312000 : 380, bad = Math.abs(off) > 60000, was = S.clock.bad, first = !S.clock.logged;
  S.clock = { off, at: Date.now(), bad, logged: true };
  if (bad !== was && S.term && !['login', 'setup', 'sync'].includes(S.screen)) { if (S.screen === 'sale') refreshTop(); else render(); }
  if (manual || first || bad !== was) logSync('Relógio', !bad, bad ? 'O relógio deste computador está ' + fmtOff(off) + ' do servidor: acerte a hora do Windows' : 'Relógio conferido: diferença de ' + fmtOff(off) + ' para o servidor');
}
function resetDisc() { S.disc = { t: 'v', v: 0 }; S.discOk = ''; S.voucher = null; S.vErr = ''; S.vTry = ''; }
function applyVoucher(v, fonte) { S.voucher = { code: v.code, nome: v.nome, tipo: v.tipo, valor: v.valor, fonte }; S.vErr = ''; S.vTry = ''; render(); toast('ok', 'Cupom ' + v.code + ' aplicado.'); }
function validateVoucher(raw) {
  const code = String(raw || '').trim().toUpperCase(); S.vTry = code;
  if (!S.cart.length) return;
  if (!code) { S.vErr = 'Digite o código do cupom.'; render(); return; }
  const lj = S.lojaId;
  const lv = ((S.vouchers || {})[lj] || []).find(x => x.code === code);
  if (lv) {
    S.vErr = vRecusa(lv);
    if (!S.vErr) return applyVoucher(lv, S.online ? 'lista baixada' : 'lista baixada, sem internet');
  } else if (S.online) {
    const v = (VOUCHERS[lj] || []).find(x => x.code === code);
    if (!v) S.vErr = 'Cupom não encontrado nesta loja.';
    else if (!v.ativo) S.vErr = 'Este cupom está inativo.';
    else if (v.inicio > 0) S.vErr = 'Este cupom só começa a valer em ' + dateFromDias(v.inicio) + '.';
    else if (v.dias < 0) S.vErr = 'Este cupom venceu em ' + dateFromDias(v.dias) + '.';
    else if (v.limite != null && v.usos >= v.limite) S.vErr = 'Este cupom já foi usado o máximo de vezes.';
    else return applyVoucher(v, 'conferido no Alva');
  } else S.vErr = 'Sem internet: este código não está na lista baixada' + (S.vAt ? ' em ' + dmy(S.vAt) : '') + '.';
  render();
}
function autoVoucher(raw) {
  const code = String(raw || '').trim().toUpperCase(); if (code.length < 3 || !S.cart.length || S.voucher) return;
  const list = (S.vouchers || {})[S.lojaId] || [], ex = list.find(x => x.code === code);
  if (!ex || list.some(x => x.code !== code && x.code.startsWith(code))) return;
  if (vRecusa(ex)) { validateVoucher(code); const i = $('#vcode'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } return; }
  applyVoucher(ex, 'lista baixada');
}
const bgNote = () => { if (!S.term) return ''; const p = pending(); return 'Sincronização em segundo plano ativa' + (p ? ': ' + p + (p === 1 ? ' venda aguardando envio' : ' vendas aguardando envio') : '.') + (S.online ? '' : ' Sem internet: tenta de novo sozinha.'); };
const updBg = () => { const e = $('#bgnote'); if (e) e.textContent = bgNote(); };
const divTag = s => s.divs && s.divs.length ? '<span class="tg wait" title="A equipe confere em Loja › Divergências">' + s.divs.length + (s.divs.length === 1 ? ' divergência registrada' : ' divergências registradas') + '</span>' : '';
const saleExtra = s => (s.voucher ? '<div class="kv"><span>Cupom</span><span>' + esc(s.voucher.code) + ' · − ' + brl(s.vd) + '</span></div>' : '') + (s.divs && s.divs.length ? '<div class="divs"><b>Divergências</b>' + s.divs.map(d => '<div><span class="tg wait">' + esc(d.tipo) + '</span> ' + esc(d.txt) + '</div>').join('') + '<small>A equipe confere em Loja › Divergências.</small></div>' : '') + ((s.pays || []).filter(x => x.why).map(x => '<div class="kv"><span>Pix à mão</span><span>' + esc(x.why) + '</span></div>').join('')) + (s.atSrv && Math.abs(s.at - s.atSrv) > 60000 ? '<small class="hint2">Hora do computador ' + dmy(s.at) + '; hora corrigida pelo servidor ' + dmy(s.atSrv) + '.</small>' : '');
const qtyTxt = l => l.unit === 'kg' ? kgTxt(l.qty) : l.qty + 'x';
const lineExtra = l => ((l.opts || []).length ? `<span class="ads">${l.opts.map(o => `<em>${esc(o)}</em>`).join('')}</span>` : '') + (l.obs ? `<small class="hint3 obs">Obs.: ${esc(l.obs)}</small>` : '');
let lineSeq = 0;
const newKey = () => 'l' + Date.now().toString(36) + (++lineSeq);
/* x = o que já foi escolhido (opções, observação, peso). Sem x, abre montar item ou balança quando o produto pede. */
function addItem(it, x) {
  if (S.panel === 'pay') { toast('warn', 'Termine o pagamento ou volte à venda antes de adicionar produtos.'); return; }
  if (S.payCtx) { toast('warn', 'Você está fechando a comanda ' + pad(S.payCtx.comanda, 3) + '. Termine ou cancele o fechamento.'); return; }
  if (!cashOpen()) { toast('warn', 'Abra o caixa antes de vender.'); return; }
  if (soldOf(it)) { toast('bad', it.name + ' está esgotado.'); return; }
  if (S.panel === 'done') { S.panel = 'cart'; S.lastSale = null; }
  if (!x) {
    if (it.unit === 'kg') return openPeso(it);
    if (it.groups && it.groups.length) return openMontar(it);
    x = {};
  }
  const n = it.unit === 'kg' ? x.weight : x.qty || S.qtyNext || 1; S.qtyNext = 0;
  const price = round2(it.price + (x.delta || 0));
  const plain = it.unit !== 'kg' && !x.obs && !(x.opts || []).length;
  let l = plain && S.cart.find(c => c.id === it.id && !c.obs && !(c.opts || []).length && c.price === price);
  if (l) l.qty += n;
  else { l = { key: newKey(), id: it.id, code: it.code, name: it.name, qty: n, price, base: price, unit: it.unit || 'un', prep: it.prep || '', opts: x.opts || [], sel: x.sel, obs: x.obs || '', manualW: !!x.manualW }; S.cart.push(l); }
  S.lastAdded = { id: it.id, x: it.unit === 'kg' ? null : { sel: x.sel, opts: x.opts, obs: x.obs, delta: x.delta, qty: 1 } };
  if (it.stock != null) { const have = it.stock - S.cart.filter(c => c.id === it.id).reduce((a, c) => a + c.qty, 0); if (have < 0) toast('warn', 'Estoque no PDV: ' + it.stock + '. Vendendo mesmo assim; a conferência vem depois.'); }
  if (S.screen !== 'sale') S.screen = 'sale';
  render(); const g = $('[data-id="' + it.id + '"]'); if (g) g.classList.add('flash');
}
function repeatLast() { const a = S.lastAdded, it = a && items().find(x => x.id === a.id); if (!it) return toast('warn', 'Nada para repetir.'); addItem(it, a.x || undefined); }
function handleCode(raw) {
  let v = String(raw || '').trim(); if (!v) return;
  S.lastScan = v;
  if (S.panel === 'pay') { toast('warn', 'Termine o pagamento ou volte à venda antes de adicionar produtos.'); return; }
  if (S.panel === 'done') { S.panel = 'cart'; S.lastSale = null; }
  const m = v.match(/^(\d{1,2})\s*[x*]\s*(.*)$/i);
  if (m) { S.qtyNext = +m[1]; v = m[2].trim(); if (!v) { S.q = ''; render(); toast('ok', 'Próximo item: ' + S.qtyNext + ' unidades.'); return; } }
  if (/^CMD\d{1,3}$/i.test(v)) { S.q = ''; const n = cmdNum(v); if (n) cmdRead(n); return; }
  S.q = '';
  if (lerEtiqueta(v)) return;
  if (/^\d{6,14}$/.test(v)) {
    const it = items().find(x => x.code === v);
    if (it) { addItem(it); return; }
    toast('bad', 'Código ' + v + ' não encontrado.' + (S.online ? ' Cadastre em Catálogo.' : ' Sem internet: cadastre depois, em Catálogo.'));
    render(); return;
  }
  S.q = v;
  const l = filtered(); if (l.length) { const it = l[S.hi] || l[0]; S.q = ''; S.hi = 0; addItem(it); } else toast('warn', 'Nada encontrado para "' + v + '".');
}
function filtered() {
  const q = S.q.trim().toLowerCase();
  return items().filter(i => (S.cat === 'Todos' || i.cat === S.cat) && (!q || i.name.toLowerCase().includes(q) || i.code.includes(q)));
}
function focusCode() { if (S.screen === 'sale' && !S.modal) { const c = $('#code'); if (c) { c.focus(); } } }

/* ---------- telas ---------- */
let lastScreen = '';
function render() {
  document.documentElement.setAttribute('data-tema', S.tema);
  renderProto();
  const app = $('#app');
  const keep = lastScreen === S.screen + S.etab ? ['.body', '.order', '.prods', '.cats', '.pay-c', '.eqwrap'].map(q => [q, ($(q) || {}).scrollTop || 0]) : [];
  lastScreen = S.screen + S.etab;
  if (S.locked && !APP_SCREENS.includes(S.screen)) S.locked = false;
  if (S.locked) app.innerHTML = lockView();
  else if (S.screen === 'login') app.innerHTML = loginView();
  else if (S.screen === 'setup') app.innerHTML = setupView();
  else if (S.screen === 'blocked') app.innerHTML = blockedView();
  else if (S.screen === 'sync') { app.innerHTML = syncView(); runSync(); }
  else app.innerHTML = shell(S.screen === 'sale' ? saleView() : (PAGES[S.screen] || configView)());
  keep.forEach(([q, t]) => { const el = $(q); if (el) el.scrollTop = t; });
  if (S.screen === 'sale') { const c = $('#code'); if (c) { c.value = S.q; if (!S.modal) c.focus(); } }
  if (!S.modal) { const f = $('#cmdq') || $('#exitq'); if (f) f.focus(); }
  { const p = $('#pin') || $('#pin1'); if (p) p.focus(); }
}
PAGES.sales = salesView; PAGES.products = productsView; PAGES.cats = catsView; PAGES.vouchers = vouchersView; PAGES.synclog = syncLogView; PAGES.config = configView;
const RAIL = [['sale', 'Venda', 'cart', 'F1'], ['comandas', 'Comandas', 'ticket', 'F8', ['comanda', 'exit']], ['sales', 'Vendas', 'list', 'F5', ['invoices', 'returns']], ['cashbox', 'Caixa', 'cash', '', ['close', 'open']], ['prep', 'Preparo', 'pot', '', ['board']], ['products', 'Catálogo', 'box', 'F6', ['cats', 'vouchers', 'avail']], ['rsales', 'Relatórios', 'chart', '', ['rprod', 'rpay', 'rcanc', 'rcash']], ['pqueue', 'Impressão', 'printer', '', ['pfailed', 'phist', 'plabels']], ['equip', 'Equipamentos', 'plug', ''], ['synclog', 'Sync', 'refresh', ''], ['config', 'Ajustes', 'gear', 'F7']];
const PRINT_ONLY = ['pqueue', 'equip', 'synclog', 'config'];
function shell(inner) {
  const printOnly = S.db.mode === 'print';
  const nav = RAIL.filter(n => !printOnly || PRINT_ONLY.includes(n[0]));
  const p = pending(), f = failedJobs().length, held = S.db.held.length;
  const chip = S.online
    ? `<button class="chip" data-a="go" data-v="synclog" title="Ver a sincronização"><i></i>Online · atualizado às ${S.cache ? hhmm(S.cache.at) : '--:--'}</button>`
    : `<button class="chip off" data-a="go" data-v="synclog" title="Ver a sincronização"><i></i>Sem internet · vendendo normalmente${p ? ' · ' + p + (p === 1 ? ' venda aguardando envio' : ' vendas aguardando envio') : ''}</button>`;
  const ckChip = S.clock.bad ? `<button class="chip off" data-a="go" data-v="synclog" title="O relógio deste computador está fora de hora"><i></i>Relógio ${fmtOff(S.clock.off)}</button>` : '';
  const updChip = S.protoUpd !== 'none' ? `<button class="chip off" data-a="go" data-v="config" title="Abrir as atualizações"><i></i>${S.protoUpd === 'must' ? 'Atualização obrigatória' : 'Nova versão ' + APP_NEW}</button>` : '';
  const chipP = S.online && p ? `<button class="chip off" data-a="go" data-v="synclog" title="Ver a sincronização"><i></i>${p} ${p === 1 ? 'venda aguardando envio' : 'vendas aguardando envio'}</button>` : '';
  const chipF = f ? `<button class="chip off" data-a="go" data-v="pfailed"><i></i>${f === 1 ? '1 impressão não saiu' : f + ' impressões não saíram'}</button>` : '';
  const chipH = held ? `<button class="chip" data-a="holdListOpen"><i class="neutro"></i>${held} em espera</button>` : '';
  const chipC = !printOnly && !cashOpen() ? '<button class="chip off" data-a="go" data-v="open"><i></i>Caixa fechado</button>' : '';
  return `<div class="shell${S.screen === 'sale' ? ' focus' : ''}${S.railOpen ? ' open' : ''}">${S.railOpen && S.screen === 'sale' ? '<div class="railscrim" data-a="railToggle"></div>' : ''}<nav class="rail" aria-label="Menu"><div class="logo">alva<small>PDV</small></div>
    ${nav.map(n => `<button data-a="go" data-v="${n[0]}" ${(S.screen === n[0] || (n[4] || []).includes(S.screen)) ? 'aria-current="page"' : ''}>${ic(n[2])}${n[1]}${n[3] ? `<kbd>${n[3]}</kbd>` : ''}${n[0] === 'pqueue' && f ? `<em>${f}</em>` : ''}</button>`).join('')}
    <span class="sp"></span><button data-a="logout">${ic('out')}Sair</button></nav>
   <div class="main"><header class="top">${S.screen === 'sale' ? `<button class="menubtn" data-a="railToggle" aria-label="Menu">${ic('menu')}</button>` : ''}<div class="loja"><b>${esc(loja().nome)}</b><span>${esc(termCode())} · ${esc(igrejaNome())}${printOnly ? ' · só impressão' : ''}</span></div><span class="grow"></span>${eqChips()}${chipC}${chipH}${chipF}${updChip}${ckChip}${chip}${chipP}
    <button class="who" data-a="lockBtn" title="Trocar de operador ou bloquear"><span class="av">${esc((S.user || 'OP').slice(0, 2).toUpperCase())}</span>${esc(S.user || 'Operador')}</button></header>
   <div class="body">${inner}</div></div></div>`;
}

const igrejaObj = () => IGREJAS.find(x => x.id === (S.term && S.term.igrejaId)) || IGREJAS[0];
const igrejaNome = () => (S.term ? igrejaObj().nome : '');
const termCode = () => (S.term ? S.term.code : 'PDV');
function heroHTML(sub) {
  return `<div class="hero"><div style="display:flex;align-items:center;gap:10px;font:800 26px/1 var(--font);letter-spacing:-.05em;color:var(--brand)">alva <span style="font:600 13px/1 var(--font);letter-spacing:.2em;color:var(--soft)">PDV</span></div>
    <h1>Venda, comanda, peso e impressão num lugar só.</h1><p>${sub || 'O ponto de venda da cafeteria e da loja da igreja. Vende mesmo sem internet e se acerta sozinho quando a conexão volta.'}</p>
    <ul><li>${ic('check')}Comanda, balança, combos e fila de preparo</li><li>${ic('check')}Abertura, sangria e fechamento de caixa</li><li>${ic('check')}Nota fiscal, comprovante, senha e etiquetas no mesmo programa</li></ul></div>`;
}
function termCard() {
  return `<div class="termcard"><span class="ti">${ic('box')}</span><div><b>${esc(loja().nome)}</b><small>${esc(igrejaNome())} · ${esc(S.term.org)}</small></div><code>${esc(S.term.code)}</code></div>`;
}
function loginView() {
  const card = S.term ? termCard() : `<div class="termcard off"><span class="ti">${ic('box')}</span><div><b>Terminal ainda não configurado</b><small>O modo demonstração já vem pronto. Para vender de verdade, configure o terminal.</small></div></div>`;
  return `<div class="login">${heroHTML()}<div class="form">${entryForm(card)}
      ${S.term ? `<p class="note">Só usuários da ${esc(igrejaNome())} entram neste terminal.</p><p class="note bg" id="bgnote">${esc(bgNote())}</p>` : ''}
      <div class="sep2"><button class="btn sm" data-a="reconfig">${ic('gear')}${S.term ? 'Reconfigurar este terminal' : 'Configurar este terminal'}</button></div></div></div>`;
}

/* ---------- entrar, PIN e bloqueio ----------
   Primeiro acesso: e-mail e senha (com internet) e criação do PIN. Depois (Sair, fechar o programa ou caixa parado):
   escolhe o nome e digita o PIN, com ou sem internet. E-mail e senha de novo só se o acesso venceu, se errou o PIN demais ou se esqueceu. */
const APP_SCREENS = { includes: s => s === 'sale' || !!PAGES[s] };
let lastAct = Date.now();
const opDe = email => S.ops.find(o => o.email === email);
const nomeDe = email => email.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, c => c.toUpperCase());
/* só no protótipo: no app o PIN fica no aparelho, com hash lento e sal, nunca o número em texto */
const pinHash = (email, pin) => { let h = 5381; for (const c of email + ':' + pin) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
function pinSt() {
  if (!S.pin) { const o = opDe(S.userEmail) || S.ops[0]; S.pin = { mode: o ? 'pin' : 'email', sel: o ? o.email : '', val: '', n1: '', n2: '', em: '', forgot: '', novo: null }; }
  return S.pin;
}
const precisaSenha = o => !o ? '' : o.venceu ? 'O acesso de ' + o.nome + ' venceu. Entre com e-mail e senha.' : o.tries >= PIN_TRIES ? 'PIN errado ' + PIN_TRIES + ' vezes. Entre com e-mail e senha e crie um PIN novo.' : '';
const pinField = (id, label, v) => `<div class="field"><label for="${id}">${label}</label><input class="inp pin" id="${id}" type="password" inputmode="numeric" autocomplete="off" maxlength="${PIN_LEN}" value="${esc(v)}"></div>`;
const senhaFields = email => `<div class="field"><label for="em">E-mail</label><input class="inp" id="em" type="email" autocomplete="username" value="${esc(pinSt().em || email || '')}" placeholder="voce@${esc(igrejaObj().dominio)}" ${S.online ? '' : 'disabled'}></div>
  <div class="field"><label for="pw">Senha</label><input class="inp" id="pw" type="password" autocomplete="current-password" placeholder="Qualquer senha, é um protótipo" ${S.online ? '' : 'disabled'}></div>
  <button class="btn pri lg" data-a="login" ${S.online ? '' : 'disabled'}>Entrar</button>`;
function entryForm(top) {
  const P = pinSt(), aviso = t => `<div class="banner">${ic('wifioff')}<span>${t}</span></div>`;
  const err = S.loginErr ? `<div class="banner">${ic('x')}<span>${esc(S.loginErr)}</span></div>` : '';
  const back = `<button class="btn ghost sm" data-a="pinBack" style="align-self:flex-start">Voltar</button>`;
  if (P.mode === 'novo') return `<h2>Crie o seu PIN</h2>${top}
      <p class="note">${esc(P.novo.nome)}, com este PIN de ${PIN_LEN} números você volta ao caixa, mesmo sem internet. Ele fica só neste computador.</p>${err}
      ${pinField('pin1', 'Novo PIN (' + PIN_LEN + ' números)', P.n1)}${pinField('pin2', 'Repita o PIN', P.n2)}
      <button class="btn pri lg" data-a="pinCreate">Salvar o PIN e entrar</button>${back}`;
  if (P.mode === 'pin') {
    const o = opDe(P.sel), why = precisaSenha(o);
    return `<h2>${S.locked ? 'Caixa bloqueado' : 'Entrar'}</h2>${top}
      ${!S.online ? aviso(why ? 'Sem internet. E-mail e senha só funcionam com conexão.' : 'Sem internet. Entre com o seu PIN.') : ''}
      <div class="field"><label>Quem vai usar o caixa?</label><div class="lojas">${S.ops.map(x => `<button class="opt" data-a="pinSel" data-v="${esc(x.email)}" aria-pressed="${P.sel === x.email}"><span class="rad"></span><span style="flex:1;min-width:0"><b>${esc(x.nome)}</b><span class="d">${esc(x.email)}</span></span>${precisaSenha(x) ? '<span class="tg wait">Pede e-mail e senha</span>' : ''}</button>`).join('')}</div></div>
      ${why ? `<div class="banner">${ic('lock')}<span>${esc(why)}</span></div>${err}${senhaFields(o.email)}` : `${err}${pinField('pin', 'PIN', P.val)}<button class="btn pri lg" data-a="pinOk">${S.locked ? 'Desbloquear' : 'Entrar'}</button>`}
      <div class="tb">${why ? '' : '<button class="btn ghost sm" data-a="pinForgot">Esqueci o PIN</button>'}<span class="grow"></span><button class="btn ghost sm" data-a="pinOther">Outro operador (primeiro acesso)</button></div>`;
  }
  return `<h2>${P.forgot ? 'Criar um PIN novo' : 'Entrar'}</h2>${top}
      ${!S.online ? aviso(S.ops.length ? 'Sem internet. E-mail e senha só funcionam com conexão. Quem já tem PIN neste computador entra com ele.' : 'Sem internet. O primeiro acesso precisa de conexão. Depois dele, dá para entrar com o PIN.') : ''}
      ${P.forgot ? '<p class="note">Entre com e-mail e senha para criar outro PIN.</p>' : ''}${err}${senhaFields('')}
      ${P.forgot ? '' : `<button class="btn lg" data-a="demo" ${S.online ? '' : 'disabled'}>${ic('spark')}Entrar com conta demo</button>`}${S.ops.length ? back : ''}`;
}
function lockView() {
  const t = calc();
  const top = `<p class="note">O caixa ficou parado e bloqueou.${S.cart.length ? ' A venda aberta continua guardada: ' + t.qty + (t.qty === 1 ? ' item, ' : ' itens, ') + brl(t.total) + '.' : ''}</p>`;
  return `<div class="sync lockwrap"><div class="box">${entryForm(top)}</div></div>`;
}
function lockNow() {
  if (S.locked || !S.term || !S.ops.length || !APP_SCREENS.includes(S.screen)) return false;
  S.locked = true; S.pin = null; S.loginErr = ''; S.railOpen = false; S.modal = null;
  const m = $('#modal'); m.classList.remove('on'); m.innerHTML = '';
  render(); return true;
}
/* entra (ou desbloqueia) já conferido; ao desbloquear, volta para a mesma tela, com a venda aberta */
function enterAs(o) {
  o.tries = 0; S.user = o.nome; S.userEmail = o.email; S.pin = null; S.loginErr = ''; lastAct = Date.now();
  if (S.locked) { S.locked = false; save(); render(); return; }
  enterApp();
}
/* e-mail e senha aceitos: renova o acesso; sem PIN neste computador (ou esquecido, ou errado demais), cria um */
function senhaOk(email, nome) {
  const P = pinSt(), o = opDe(email); S.loginErr = '';
  if (o) o.venceu = false;
  if (!o || P.forgot === email || o.tries >= PIN_TRIES) { Object.assign(P, { mode: 'novo', novo: { email, nome }, n1: '', n2: '' }); save(); return render(); }
  enterAs(o);
}
function setupView() {
  const st = S.setup, steps = ['Super operador', 'Loja', 'PDV deste computador', 'Equipamentos', 'Conclusão'], idx = { cred: 0, target: 1, code: 2, equip: 3, done: 4 }[st.step];
  const bar = `<p class="stepline">Passo ${idx + 1} de ${steps.length} · ${steps[idx]}</p>`;
  let b = '';
  if (st.step === 'cred') {
    b = `<h2>Configurar este terminal</h2><p class="note" style="margin-top:-8px">Só um super operador faz isso, uma vez por terminal. É preciso estar com internet.</p>${bar}
      ${!S.online ? `<div class="banner">${ic('wifioff')}<span>O setup precisa de internet para conferir o cadastro do PDV no Alva Web.</span></div>` : ''}
      ${st.err ? `<div class="banner">${ic('x')}<span>${esc(st.err)}</span></div>` : ''}
      <div class="field"><label for="em">E-mail do super operador</label><input class="inp" id="em" type="email" placeholder="super@alva.org"></div>
      <div class="field"><label for="pw">Senha</label><input class="inp" id="pw" type="password" placeholder="Qualquer senha, é um protótipo"></div>
      <button class="btn pri lg" data-a="setupLogin">Entrar</button><button class="btn lg" data-a="setupDemo">${ic('spark')}Entrar como super operador (demo)</button>
      <button class="btn ghost sm" data-a="setupCancel" style="align-self:flex-start">Voltar ao login</button>`;
  } else if (st.step === 'target') {
    const ig = IGREJAS.find(x => x.id === st.igrejaId), ls = ig.lojas.map(id => LOJAS.find(l => l.id === id));
    b = `<h2>Onde este terminal vai vender?</h2>${bar}
      <div class="field"><label>Organização</label><div class="inp" style="opacity:.85">${esc(ORG.nome)}</div></div>
      <div class="field"><label for="stIg">Igreja</label><select class="inp" id="stIg">${IGREJAS.map(x => `<option value="${x.id}" ${x.id === st.igrejaId ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div>
      <div class="field"><label for="stLj">Loja</label><select class="inp" id="stLj">${ls.map(l => `<option value="${l.id}" ${l.id === st.lojaId ? 'selected' : ''}>${esc(l.nome)} · ${esc(l.sub)}</option>`).join('')}</select></div>
      <div class="field"><label>Como este computador vai funcionar?</label><div class="seg full"><button data-a="setupMode" data-v="caixa" aria-pressed="${st.mode !== 'print'}">Caixa (venda e impressão)</button><button data-a="setupMode" data-v="print" aria-pressed="${st.mode === 'print'}">Só impressão (sem tela de venda)</button></div></div>
      <p class="note">Os produtos, categorias e preços vêm da loja escolhida. Só usuários desta igreja poderão entrar.</p>
      <div class="tb"><button class="btn" data-a="setupBack">Voltar</button><button class="btn pri lg grow" data-a="setupNext">Continuar</button></div>`;
  } else if (st.step === 'code') {
    const ig = IGREJAS.find(x => x.id === st.igrejaId), lj = LOJAS.find(l => l.id === st.lojaId), list = S.pdvs.filter(p => p.igrejaId === st.igrejaId && (p.lojaId === st.lojaId || !p.lojaId));
    const sel = S.pdvs.find(p => p.code === st.code), other = sel && sel.inst && sel.inst.maquina !== MAQUINA ? sel.inst : null;
    const chip = p => !p.ativo ? '<span class="tg mut">Inativo no Alva Web</span>' : !p.lojaId ? '<span class="tg wait">Aguardando vínculo financeiro</span>' : !p.inst ? '<span class="tg ok">Livre</span>' : p.inst.maquina === MAQUINA ? '<span class="tg ok">Já registrado neste computador</span>' : '<span class="tg wait">Em uso em ' + esc(p.inst.maquina) + (p.inst.ip ? ' · IP ' + esc(p.inst.ip) : '') + '</span>';
    b = `<h2>Qual PDV é este computador?</h2><p class="note" style="margin-top:-8px">Os PDVs de ${esc(lj.nome)} (${esc(ig.nome)}) vêm do cadastro do Alva Web. Cada PDV tem uma instalação só.</p>${bar}
      ${st.err ? `<div class="banner">${ic('x')}<span>${esc(st.err)}</span></div>` : ''}
      ${list.length ? `<div class="lojas">${list.map(p => `<button class="opt" data-a="setupPick" data-v="${p.code}" aria-pressed="${st.code === p.code}" ${p.ativo && p.lojaId ? '' : 'disabled'}><span class="rad"></span><span style="flex:1;min-width:0"><b>${esc(p.nome)}</b><span class="d" style="font-family:var(--mono)">${esc(p.code)}</span>${p.inst && p.ativo ? `<span class="d">Último contato ${esc(p.inst.visto)}</span>` : ''}</span>${chip(p)}</button>`).join('')}</div>`
        : `<div class="banner">${ic('box')}<span>Esta loja ainda não tem PDV cadastrado. Cadastre em Alva Web › Financeiro › Contas financeiras › PDVs e volte aqui.</span></div>`}
      ${other ? `<div class="banner">${ic('refresh')}<span><b>Este PDV está registrado em ${esc(other.maquina)} (IP ${esc(other.ip || '—')}).</b> Ao continuar, ele é desregistrado de lá e registrado neste computador. Quem estiver vendendo nele perde o acesso assim que a máquina tiver internet.</span></div>` : ''}
      <div class="tb"><button class="btn" data-a="setupBack">Voltar</button><button class="btn pri lg grow" data-a="setupValidate" ${st.busy || !st.code ? 'disabled' : ''}>${st.busy ? 'Registrando no Alva Web…' : other ? 'Desregistrar de lá e registrar aqui' : 'Registrar neste computador'}</button></div>`;
  } else if (st.step === 'equip') { b = '';
  } else {
    const ig = IGREJAS.find(x => x.id === st.igrejaId), lj = LOJAS.find(l => l.id === st.lojaId);
    b = `<h2>Tudo certo</h2>${bar}
      <div class="okcard"><div class="okmark">${ic('check')}</div><div class="kv"><span>Uso</span><span>${st.mode === 'print' ? 'Só impressão' : 'Caixa com venda e impressão'}</span><span>Organização</span><span>${esc(ORG.nome)}</span><span>Igreja</span><span>${esc(ig.nome)}</span><span>Loja</span><span>${esc(lj.nome)}</span><span>Código do PDV</span><span style="font-family:var(--mono)">${esc(st.code)}</span><span>Configurado por</span><span>${esc(st.user)}</span><span>Equipamentos</span><span>${esc(eqSummary())}</span></div></div>
      <div class="banner info">${ic('lock')}<span>Daqui em diante só usuários da ${esc(ig.nome)} entram neste terminal. Para vender em outra loja, o terminal precisa ser configurado de novo.</span></div>
      <button class="btn ok lg" data-a="setupFinish">Baixar os produtos e concluir</button>`;
  }
  if (st.step === 'equip') return eqSetupHTML(bar);
  return `<div class="login">${heroHTML('Antes de vender, o terminal é ligado a uma igreja e a uma loja. Assim ele já sabe quais produtos baixar e quem pode entrar.')}<div class="form">${b}</div></div>`;
}
function blockedView() {
  const moved = S.blockWhy === 'moved', p = S.pdvs.find(x => S.term && x.code === S.term.code), where = p && p.inst ? p.inst.maquina : 'outra máquina';
  return `<div class="sync"><div class="box" style="align-items:center;text-align:center"><div class="badmark">${ic('lock')}</div><h2>${moved ? 'PDV registrado em outra máquina' : 'Terminal desativado'}</h2>
    <p style="color:var(--muted);margin:0">${moved ? `O PDV <b style="font-family:var(--mono)">${esc(termCode())}</b> foi registrado em <b>${esc(where)}</b>. Cada PDV tem uma instalação só, então esta máquina não pode mais vender. Para voltar a usá-la, um super operador registra um PDV aqui de novo.` : `O PDV <b style="font-family:var(--mono)">${esc(termCode())}</b> não está mais cadastrado no Alva Web. Peça a um super operador para cadastrá-lo de novo em Financeiro › Contas financeiras › PDVs e reconfigure este terminal.`}</p>
    ${pending() ? `<div class="banner info">${ic('refresh')}<span>${pending()} ${pending() === 1 ? 'venda continua guardada' : 'vendas continuam guardadas'} neste computador e saem para o Alva Web mesmo com o terminal bloqueado.</span></div>` : ''}
    <button class="btn pri lg" data-a="reconfig">Reconfigurar este terminal</button></div></div>`;
}
function enterApp() { S.cat = S.cfg.cat0 || 'Todos'; S.q = ''; S.hi = 0; S.afterSync = S.db.mode === 'print' ? 'pqueue' : !cashOpen() ? 'open' : S.cfg.start === 'comandas' ? 'comandas' : 'sale'; S.screen = 'sync'; save(); render(); }
function syncView() {
  const n = items().length, c = (CATS[S.lojaId] || []).length;
  const mq = S.maqs.find(x => x.code === S.cfg.maq), st = [['Configurações', 'PDV, maquininha' + (mq ? ' (' + (TIPOS_MAQ[mq.tipo] || mq.tipo).toLowerCase() + ')' : '') + ', parâmetros e modelo do comprovante'], ['Categorias', c + ' categorias'], ['Produtos', n + ' itens, com preço, complementos e combos'], ['Cupons', vouchersBaixados(S.lojaId).length + ' cupons'], ['Impressão', 'Modelos de etiqueta e logo da igreja']];
  return `<div class="sync"><div class="box"><div><h2>Baixando os dados da loja</h2><p style="color:var(--muted);margin:6px 0 0">${esc(loja().nome)}. Mudanças no cadastro (maquininha, parâmetros) só valem depois deste download. Depois dele, o PDV vende mesmo sem internet.</p></div>
   ${st.map((s, i) => `<div class="step" id="st${i}"><div class="h"><span>${s[0]}</span><span>${s[1]}</span></div><div class="bar"><i></i></div></div>`).join('')}</div></div>`;
}
let syncTimer = null;
function runSync() {
  clearTimeout(syncTimer);
  if (S.online && !S.regOk && S.term) { S.screen = 'blocked'; render(); return; }
  if (!S.online) {
    toast('warn', 'Sem internet: usando os dados de ' + (S.cache ? dmy(S.cache.at) : 'antes') + '.');
    syncTimer = setTimeout(() => { S.screen = S.afterSync || 'sale'; S.afterSync = 'sale'; render(); }, 500); return;
  }
  let i = 0;
  const step = () => {
    if (S.screen !== 'sync') return;
    const el = $('#st' + i); if (!el) { S.cache = { at: Date.now(), loja: S.lojaId }; S.catver++; { const vs = vouchersBaixados(S.lojaId); S.vouchers[S.lojaId] = vs; S.vAt = Date.now(); logSync('Cupons', true, 'Cupons baixados: ' + vs.length + ' (com os inativos e os que ainda não começaram)'); clockCheck(false); } { const mq = S.maqs.find(x => x.code === S.cfg.maq); S.tpl = S.protoTpl ? RECEIPT_ALT : RECEIPT_DEFAULT; S.tplAt = Date.now(); logSync('Configurações', true, 'Configurações baixadas: PDV ' + termCode() + ', maquininha ' + (mq ? mq.code + ' (' + (TIPOS_MAQ[mq.tipo] || mq.tipo).toLowerCase() + ')' : 'nenhuma') + ', parâmetros do PDV e modelo do comprovante (' + (S.protoTpl ? 'alterado pela igreja' : 'padrão') + ')'); } logSync('Produtos', true, 'Catálogo v' + S.catver + ' baixado: ' + items().length + ' itens (com preço e estoque) e ' + (CATS[S.lojaId] || []).length + ' categorias'); save(); S.screen = S.afterSync || 'sale'; S.afterSync = 'sale'; render(); toast('ok', 'Produtos atualizados.'); return; }
    $('i', el).style.width = '100%'; el.classList.add('done'); i++; syncTimer = setTimeout(step, 520);
  };
  syncTimer = setTimeout(step, 250);
}

/* venda em três áreas: categorias, itens do pedido em cima da grade de produtos, resumo fixo à direita */
function saleView() {
  if (!S.cart.length) { S.discOpen = false; S.priceEdit = null; }
  if (S.panel === 'pay' && S.pay) return payPanel();
  if (S.panel === 'done' && S.sales.some(x => x.id === S.lastSale)) return donePanel();
  const cats = ['Todos', ...(CATS[S.lojaId] || [])];
  const top = !cashOpen() ? `<div class="banner">${ic('lock')}<span style="flex:1"><b>O caixa está fechado.</b> Abra o caixa para vender.</span><button class="btn sm pri" data-a="go" data-v="open">Abrir o caixa</button></div>`
    : S.launchTo ? `<div class="banner info">${ic('ticket')}<span style="flex:1"><b>Lançando na comanda ${pad(S.launchTo, 3)}.</b> Os itens só entram na comanda quando você tocar em Lançar.</span><button class="btn sm" data-a="cmdStop">Cancelar</button></div>` : '';
  return `<div class="pdv"><nav class="cats" aria-label="Categorias">${cats.map(c => `<button data-a="cat" data-v="${esc(c)}" aria-pressed="${S.cat === c}">${esc(c)}</button>`).join('')}</nav>
   <section class="mid">${top}
    <div class="codebar"><label class="codebox">${ic('scan')}<input id="code" autocomplete="off" spellcheck="false" placeholder="Produto, comanda ou etiqueta de balança. 3x antes repete" aria-label="Código de barras ou nome"><span class="hint"><kbd>F2</kbd> foco · <kbd>F3</kbd> repetir</span></label></div>
    <div class="order lines" id="itens">${itensHTML()}</div>
    <div class="prods" id="plist">${listHTML()}</div></section>
   <aside class="cart" aria-label="Resumo da venda">${cartPanel()}</aside></div>`;
}
/* desconto e cupom rateados por item, como saem na nota */
function itensHTML() {
  if (!S.cart.length) return `<div class="none">${ic('scan')}<b>Passe o primeiro produto</b><span>Leitor, toque na grade ou digite o nome e aperte Enter.</span></div>`;
  const t = calc(), off = round2(t.vd + t.disc);
  return `<table class="itens"><thead><tr><th>Item</th><th>Qtd.</th><th class="r">Unitário</th><th class="r">Desconto</th><th class="r">Total</th><th></th></tr></thead><tbody>${S.cart.map(l => itemRow(l, t.sub ? round2(lineSum(l) / t.sub * off) : 0)).join('')}</tbody></table>`;
}
function cartPanel() {
  const t = calc(), d = S.disc;
  const vch = S.voucher
    ? `<div class="row"><span class="vchip">${ic('ticket')}<b>${esc(S.voucher.code)}</b><small>${S.voucher.tipo === 'p' ? S.voucher.valor + '%' : brl(S.voucher.valor)} · ${esc(S.voucher.fonte)}</small><button data-a="vrm" aria-label="Tirar o cupom">${ic('x')}</button></span><b id="vdisc" style="color:var(--ok)">− ${brl(t.vd)}</b></div>`
    : `<div class="vou">${ic('ticket')}<input class="inp vin" id="vcode" autocomplete="off" value="${esc(S.vTry)}" placeholder="Código do cupom" ${S.cart.length ? '' : 'disabled'} aria-label="Cupom"><button class="btn sm" data-a="vval" ${S.cart.length ? '' : 'disabled'}>Validar</button></div>${S.vErr ? `<span class="verr">${esc(S.vErr)}</span>` : ''}`;
  const disc = S.discOpen
    ? `<div class="discbox"><div class="seg"><button data-a="dtype" data-v="v" aria-pressed="${d.t === 'v'}">R$</button><button data-a="dtype" data-v="p" aria-pressed="${d.t === 'p'}">%</button></div><input class="inp" id="dv" inputmode="decimal" value="${d.v ? String(d.v).replace('.', ',') : ''}" placeholder="${d.t === 'p' ? '%' : 'R$'}" aria-label="Desconto"><button class="btn sm" data-a="dzero">Tirar</button><button class="btn sm pri" data-a="dok">OK</button></div>`
    : `<div class="row"><button class="tag" data-a="discount" ${S.cart.length ? '' : 'disabled'}>${ic('tag')}${t.disc ? 'Desconto' : 'Dar desconto'} <kbd>F4</kbd></button><b id="discv" style="color:${t.disc ? 'var(--ok)' : 'var(--soft)'}">${t.disc ? '− ' + brl(t.disc) : brl(0)}</b></div>`;
  const x = S.payCtx, has = S.cart.length ? '' : 'disabled';
  const acts = x ? `<button class="btn ok lg big" data-a="pay">Receber <kbd>F10</kbd></button><button class="btn lg" data-a="cmdPayBack">Cancelar o fechamento</button>`
    : S.launchTo ? `<button class="btn pri lg big" data-a="cmdLaunchNow" ${has}>Lançar na comanda ${pad(S.launchTo, 3)}</button><button class="btn" data-a="clear" ${has}>${ic('trash')}Limpar <kbd>Esc</kbd></button>`
      : `<button class="btn ok lg big" data-a="pay" ${has}>Pagar <kbd>F10</kbd></button>
        <button class="btn" data-a="cmdLaunchAsk" ${S.cart.length && S.online ? '' : 'disabled'}>${ic('ticket')}Lançar em comanda <kbd>F8</kbd></button>
        <button class="btn" data-a="holdAsk" ${has}>${ic('pause')}Venda em espera <kbd>F9</kbd></button>
        <button class="btn ghost" data-a="clear" ${has}>${ic('trash')}Limpar venda <kbd>Esc</kbd></button>`;
  return `<h2>${x ? 'Comanda ' + pad(x.comanda, 3) + (x.people > 1 ? ' · ' + x.people + ' pessoas' : x.all ? '' : ' · parte') : 'Resumo'}<span>${S.qtyNext ? 'próximo: ' + S.qtyNext + 'x · ' : ''}${t.qty} ${t.qty === 1 ? 'item' : 'itens'}</span></h2>
    <div class="sums"><div class="field"><label for="cpf0">CPF na nota (opcional)</label><input class="inp" id="cpf0" inputmode="numeric" maxlength="14" value="${esc(S.cartCpf || '')}" placeholder="Pode pular"></div>
      <div class="row"><span class="l">Subtotal</span><b id="sub">${brl(t.sub)}</b></div>${vch}${disc}</div>
    <span class="sp"></span>
    <div class="total"><span>Total</span><b id="tot">${brl(t.total)}</b></div>
    <div class="stack">${acts}</div>`;
}
function updTotals() {
  const t = calc(), a = $('#sub'), b = $('#discv'), c = $('#tot'), li = $('#itens'); if (a) a.textContent = brl(t.sub); if (c) c.textContent = brl(t.total);
  if (b) { b.textContent = t.disc ? '− ' + brl(t.disc) : brl(0); b.style.color = t.disc ? 'var(--ok)' : 'var(--soft)'; }
  const vd = $('#vdisc'); if (vd) vd.textContent = '− ' + brl(t.vd);
  if (li && !S.priceEdit) li.innerHTML = itensHTML();
}
/* pagamento: formas à esquerda, teclado e notas no meio, recebidos e troco à direita */
function payPanel() {
  const t = calc(), p = S.pay, tabs = [['cash', 'Dinheiro', '1', 'cash'], ['pix', 'Pix', '2', 'pix'], ['card', 'Cartão', '3', 'card']], paid = payPaid(), rem = payRem();
  const ds = [t.vd ? 'cupom ' + S.voucher.code + ' − ' + brl(t.vd) : '', t.disc ? 'desconto − ' + brl(t.disc) : ''].filter(Boolean).join(' · ');
  const v = round2(num(p.recv) - payAmt());
  return `<div class="paywrap"><section class="pay-l"><button class="btn sm ghost" data-a="payBack">← Voltar <kbd>Esc</kbd></button>
     <div class="forms" role="tablist">${tabs.map(x => `<button data-a="method" data-v="${x[0]}" aria-pressed="${p.method === x[0]}">${ic(x[3])}<b>${x[1]}</b><kbd>${x[2]}</kbd></button>`).join('')}</div>
     <div class="field"><label for="cpf">CPF na nota (opcional)</label><input class="inp" id="cpf" inputmode="numeric" maxlength="14" value="${esc(p.cpf || '')}" placeholder="Pode pular"></div>
     ${!S.payCtx && S.cart.some(l => l.prep) ? `<div class="field"><label for="chama">Nome para chamar (opcional)</label><input class="inp" id="chama" maxlength="30" value="${esc(p.nome || '')}" placeholder="Sai com a senha"></div>` : ''}</section>
    <section class="pay-c">${p.pessoas > 1 ? `<div class="banner info">${ic('user')}<span>Dividindo por ${p.pessoas} pessoas: <b>pessoa ${Math.min(p.pessoas, p.parts.length + 1)} de ${p.pessoas}</b>.</span></div>` : ''}<div id="paybody" class="pb2">${payBody()}</div></section>
    <aside class="pay-r"><div class="paytot"><span>Total a pagar</span><b>${brl(t.total)}</b>${ds ? `<small>${esc(ds)}</small>` : ''}</div>
     <div class="got"><h4>Já recebido</h4>${p.parts.length ? p.parts.map((x, i) => `<div><span>${esc(x.method)}${x.tipo ? ' ' + esc(String(x.tipo).toLowerCase()) : ''}</span><b>${brl(x.amount)}</b>${x.method === 'Dinheiro' ? `<button data-a="partRm" data-v="${i}" aria-label="Remover">${ic('x')}</button>` : '<i></i>'}</div>`).join('') : '<p class="note">Nada ainda.</p>'}</div>
     <div class="row big"><span class="l">Falta</span><b>${brl(rem)}</b></div>
     ${p.method === 'cash' ? `<div class="row big"><span class="l">Troco</span><b class="troco" id="troco">${v >= 0 ? brl(v) : '—'}</b></div>` : ''}
     ${S.online ? '' : `<div class="banner">${ic('wifioff')}<span><b>A nota não sai agora.</b> Sem internet ela fica em contingência e sobe depois.</span></div>`}
     <span class="sp"></span>
     <button class="btn ok lg" id="payok" data-a="payOk" ${canConfirm() ? '' : 'disabled'}>${payOkLabel()} <kbd>Enter</kbd></button></aside></div>`;
}
const payOkLabel = () => payAmt() < payRem() - 0.004 ? 'Registrar esta parte' : 'Confirmar pagamento';
function donePanel() {
  const s = S.sales.find(x => x.id === S.lastSale); if (!s) return '';
  const prn = !!cupomPrinter(), troco = (s.pays || []).reduce((a, p) => a + (p.troco || 0), 0), bad = s.nf && s.nf.status !== 'emitida';
  return `<div class="donewrap"><section class="donemain"><div class="donehead"><div class="okmark">${ic('check')}</div><div><h2>Venda registrada</h2><span>${esc(s.no)} · ${brl(s.total)}</span></div></div>
    ${bad ? `<div class="banner nfwarn">${ic('x')}<span><b>${s.nf.status === 'erro' ? 'A nota fiscal NÃO saiu.' : 'A nota fiscal ainda não saiu.'}</b> ${esc(s.nf.msg)} A venda está feita e a nota fica em Vendas, Notas fiscais.</span><button class="btn sm" data-a="go" data-v="invoices">Ver notas</button></div>` : ''}
    ${troco > 0.004 ? `<div class="bigcode"><span>Troco</span><b>${brl(troco)}</b></div>` : ''}
    ${s.senha ? `<div class="bigcode"><span>Senha</span><b>${esc(s.senha)}</b></div>` : ''}${s.exit ? `<div class="bigcode"><span>Comanda ${pad(s.comanda, 3)} paga · saída</span><b>${esc(s.exit)}</b></div>` : s.comanda ? `<span class="tg wait">Comanda ${pad(s.comanda, 3)} continua aberta com o restante</span>` : ''}
    <div class="tb">${s.sent ? '<span class="tg ok">Enviada ao servidor</span>' : '<span class="tg wait">Aguardando envio · sai quando a internet voltar</span>'}${nfTag(s)}${divTag(s)}</div>
    <button class="btn ok lg next" data-a="newSale">Próxima venda <kbd>Enter</kbd></button>
    <div class="tb"><button class="btn" data-a="printSale" data-v="${s.id}" ${prn ? '' : 'disabled'}>${ic('printer')}Reimprimir</button><button class="btn" data-a="giftSlip" data-v="${s.id}" ${prn ? '' : 'disabled'}>${ic('refresh')}Cupom de troca</button></div>
    <div class="tb"><input class="inp grow" id="rmail" type="email" placeholder="E-mail do cliente" value="${esc(s.emailTo || '')}"><button class="btn" data-a="mailSale" data-v="${s.id}">${ic('mail')}Enviar</button></div>
    ${s.emailTo ? `<span class="tg ${s.emailSent ? 'ok' : 'wait'}">${s.emailSent ? 'E-mail enviado para ' + esc(s.emailTo) : 'E-mail aguardando a internet'}</span>` : ''}
    <p class="note">${prn ? 'O comprovante já foi para a fila da impressora.' : 'Sem impressora: use o e-mail ou configure em Equipamentos.'}</p></section>
    <aside class="donepaper">${paperHTML(s)}</aside></div>`;
}
function listHTML() {
  const l = filtered(); if (S.hi >= l.length) S.hi = Math.max(0, l.length - 1);
  if (!l.length) return `<div class="empty">Nenhum produto encontrado.</div>`;
  return l.map((i, k) => {
    const inCart = S.cart.filter(c => c.id === i.id).reduce((a, c) => a + c.qty, 0), left = i.stock == null ? null : i.stock - inCart, out = soldOf(i);
    const tag = out ? '<span class="st zero">Esgotado</span>' : left != null && left <= 3 ? `<span class="st ${left <= 0 ? 'zero' : 'low'}">${left <= 0 ? 'sem estoque' : 'restam ' + left}</span>` : i.combo ? '<span class="st">Combo</span>' : i.unit === 'kg' ? '<span class="st">Por peso</span>' : i.groups ? '<span class="st">Opções</span>' : '';
    return `<button class="prod${k === S.hi && S.q ? ' hi' : ''}${out ? ' out' : ''}" data-a="add" data-id="${i.id}" data-v="${i.id}">${tag}${S.cfg.tiles === false ? '' : `<span class="tile" style="background:var(--t-${CAT_TONE[i.cat] || 'ceu'})">${esc(i.name.split(' ').slice(0, 2).map(w => w[0]).join(''))}</span>`}<span class="nfo"><span class="nm">${esc(i.name)}</span><span class="pr">${brl(i.price)}${i.unit === 'kg' ? '<small>/kg</small>' : ''}</span></span></button>`;
  }).join('');
}
function itemRow(l, off) {
  const editing = S.priceEdit === l.key, alt = l.base != null && round2(l.price) !== round2(l.base), lock = !!S.payCtx;
  const it = items().find(x => x.id === l.id);
  const qty = l.unit === 'kg' ? `<span class="peso">${ic('scale')}<b>${kgTxt(l.qty)}</b></span>${l.manualW ? '<span class="tg wait">digitado</span>' : ''}` : lock ? `<b>${l.qty}</b>` : `<div class="stepper"><button data-a="dec" data-v="${l.key}" aria-label="Menos">${ic('minus')}</button><b>${l.qty}</b><button data-a="inc" data-v="${l.key}" aria-label="Mais">${ic('plus')}</button></div>`;
  const unit = editing ? `<input class="inp pe" id="pe" inputmode="decimal" value="${l.price.toFixed(2).replace('.', ',')}" aria-label="Novo preço"><button class="btn sm pri" data-a="priceOk" data-v="${l.key}">OK</button><small class="hint2">gera divergência; para abater, use Desconto</small>`
    : lock ? brl(l.price) : `<button class="lk" data-a="price" data-v="${l.key}" title="Alterar o preço">${brl(l.price)}</button>`;
  return `<tr><td><b>${esc(l.name)}</b>${it && it.groups && !lock ? ` <button class="lk" data-a="lineEdit" data-v="${l.key}">editar</button>` : ''}${lineExtra(l)}${alt ? `<span class="tg wait">preço alterado · cadastro ${brl(l.base)}</span>` : ''}</td>
    <td>${qty}</td><td class="r">${unit}</td><td class="r">${off ? '− ' + brl(off) : '—'}</td><td class="r"><b>${brl(round2(lineSum(l) - off))}</b></td>
    <td class="r">${lock ? '' : `<button class="rm" data-a="rm" data-v="${l.key}" aria-label="Remover ${esc(l.name)}">${ic('x')}</button>`}</td></tr>`;
}


/* ---------- pagamento ---------- */
const fmtN = n => Number(n).toFixed(2).replace('.', ',');
const payPaid = () => round2((S.pay.parts || []).reduce((a, x) => a + x.amount, 0));
const payRem = () => Math.max(0, round2(calc().total - payPaid()));
const payAmt = () => { const a = num(S.pay.amt); return a > 0 ? Math.min(round2(a), payRem()) : payRem(); };
function openPay() {
  const t = calc(); if (!S.cart.length) return;
  if (!cashOpen()) return toast('warn', 'Abra o caixa antes de receber.');
  if (discNeedsOk()) return approveDiscount(openPay);
  const people = (S.payCtx && S.payCtx.people) || 0, first = people > 1 ? round2(t.total / people) : t.total;
  S.pay = { pessoas: people, cpf: '', nome: '', parts: [], method: 'cash', amt: fmtN(first), recv: fmtN(first), pix: { state: 'idle' }, tipo: 'Crédito', parc: 1, cloud: { state: 'idle' }, manualPix: false, forceSolta: false, tok: 0 };
  S.pay.cpf = S.cartCpf || ''; S.panel = 'pay'; S.discOpen = false; S.priceEdit = null; renderPay();
}
const num = s => { const n = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
function payBody() {
  const p = S.pay, amt = payAmt(), rem = payRem(), locked = ['sending', 'wait', 'ok', 'unknown'].includes(p.cloud.state) && p.method === 'card' && (S.cfg.mach === 'nuvem' || S.cfg.mach === 'tef') && !p.forceSolta;
  let body = `<div class="field"><label for="pamt">Valor desta forma de pagamento</label><div class="tb"><input class="inp grow" id="pamt" inputmode="decimal" value="${esc(p.amt)}" ${locked ? 'disabled' : ''} style="font:700 18px/22px var(--font)"><button class="btn sm" data-a="amtRest" ${locked ? 'disabled' : ''}>Restante</button></div>${rem > amt + 0.004 ? `<small class="hint2">Depois faltam ${brl(round2(rem - amt))} em outra forma.</small>` : ''}</div>`;
  if (p.method === 'cash') {
    body += `<div class="field"><label for="recv">Valor recebido</label><input class="inp" id="recv" inputmode="decimal" value="${esc(p.recv)}" style="font:700 28px/34px var(--font)"></div>
     <div class="pad"><div class="keys">${['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', 'del'].map(k => `<button data-a="key" data-v="${k}" aria-label="${k === 'del' ? 'Apagar' : k}">${k === 'del' ? '⌫' : k}</button>`).join('')}</div>
     <div class="notes">${[10, 20, 50, 100].map(n => `<button data-a="quick" data-v="${n}">+ ${n}</button>`).join('')}<button data-a="exact">Valor exato</button></div></div>`;
  } else if (p.method === 'pix') {
    if (p.manualPix) body += `<div class="banner info">${ic('check')}<span>Confirmação à mão de <b>${brl(amt)}</b>: confira o comprovante no celular do cliente.</span></div><div class="field"><label for="pixwhy">Por que está confirmando à mão?</label><input class="inp" id="pixwhy" maxlength="120" value="${esc(p.pix.why || '')}" placeholder="Ex.: sem internet, maquininha sem sinal, comprovante conferido"></div>${S.online ? '<button class="btn sm ghost" data-a="pixBack">Voltar ao QR</button>' : ''}`;
    else if (!S.online) body += `<div class="banner">${ic('wifioff')}<span>O Pix precisa de internet para confirmar sozinho. Você pode conferir o comprovante no celular do cliente e confirmar à mão.</span></div><button class="btn" data-a="manualPix">Confirmar o Pix à mão</button>`;
    else if (p.pix.state === 'ok') body += `<div class="wait"><div class="okmark">${ic('check')}</div><b>Pix recebido</b><span style="color:var(--muted)">${brl(amt)} confirmado pelo Alva.</span></div>`;
    else body += `${qrSVG(amt)}<p style="text-align:center;margin:0;color:var(--muted)">O cliente lê o QR e paga ${brl(amt)}. Aguardando a confirmação…</p><div class="tb" style="justify-content:center"><button class="btn sm" data-a="pixSim">Simular: Pix pago</button>${p.pix.late ? '<button class="btn sm" data-a="manualPix">O cliente já pagou? Confirmar à mão</button>' : ''}</div>
     <div class="field"><label for="pixmail">Ou enviar o link de pagamento por e-mail</label><div class="tb"><input class="inp grow" id="pixmail" type="email" placeholder="cliente@email.com" value="${esc(p.mail || '')}"><button class="btn" data-a="pixLink">${ic('mail')}Enviar link por e-mail</button></div>${p.pix.linkTo ? `<span class="tg ok">Link enviado para ${esc(p.pix.linkTo)}</span><small class="hint2">Errou o e-mail? Corrija e envie de novo. Vale enquanto o pagamento está pendente e conta como um reenvio.</small>` : ''}<small class="hint2">O QR continua valendo. O e-mail serve só para este envio e depois já aparece no comprovante.</small></div>`;
  } else {
    const mach = S.cfg.mach, cloud = (mach === 'nuvem' || mach === 'tef') && !p.forceSolta;
    if (mach === 'none') body += `<div class="banner">${ic('card')}<span>Este PDV não tem maquininha ligada. Escolha uma em Equipamentos › Maquininha. As maquininhas vêm do cadastro do Alva Web.</span></div>`;
    else if (cloud) {
      const c = p.cloud;
      if (!S.online) body += `<div class="banner">${ic('wifioff')}<span>${mach === 'tef' ? 'O TEF precisa de internet para falar com a adquirente' : 'A maquininha pela nuvem precisa de internet'}. Nesta venda, use a maquininha solta: o cliente passa o cartão e você registra.</span></div><button class="btn" data-a="forceSolta">Usar a maquininha solta</button>`;
      else if (c.state === 'idle') body += `<p style="margin:0;color:var(--muted)">O valor de <b style="color:var(--ink)">${brl(amt)}</b> vai direto para ${mach === 'tef' ? 'o pinpad do TEF' : 'a maquininha Mercado Pago Point'} do caixa.</p><button class="btn pri lg" data-a="cloudSend">Enviar para a maquininha</button>`;
      else if (c.state === 'sending') body += `<div class="wait"><div class="spin"></div><b>Enviando o valor para a maquininha…</b></div>`;
      else if (c.state === 'wait') body += `<div class="wait"><div class="spin"></div><b>Aguardando o cliente passar o cartão</b><span style="color:var(--muted)">A maquininha mostra ${brl(amt)}.</span><div class="tb"><button class="btn sm" data-a="cloudSim" data-v="ok">Simular: aprovado</button><button class="btn sm" data-a="cloudSim" data-v="bad">Simular: recusado</button><button class="btn sm" data-a="cloudSim" data-v="mute">Simular: sem resposta</button><button class="btn sm ghost" data-a="cloudCancel">Cancelar cobrança</button></div></div>`;
      else if (c.state === 'ok') body += `<div class="wait"><div class="okmark">${ic('check')}</div><b>Pagamento aprovado</b><div class="kv"><span>Bandeira</span><span>${esc(c.info.brand)}</span><span>Forma</span><span>${esc(c.info.tipo)}${c.info.parc > 1 ? ' em ' + c.info.parc + 'x' : ''}</span><span>Pagamento</span><span style="font-family:var(--mono)">${esc(c.info.id)}</span></div></div>`;
      else if (c.state === 'unknown') body += `<div class="wait"><div class="spin"></div><b>Conferindo o pagamento. Não cobre de novo.</b><span style="color:var(--muted)">A maquininha não respondeu sobre ${brl(amt)}.</span><button class="btn pri" data-a="cloudAsk">Consultar agora</button><button class="btn sm" data-a="cloudPark">Deixar a conferir e usar a maquininha solta</button></div>`;
      else body += `<div class="wait"><div class="badmark">${ic('x')}</div><b>Pagamento recusado</b><span style="color:var(--muted)">O cartão não foi aprovado. Tente outro cartão ou outra forma.</span><button class="btn pri" data-a="cloudSend">Tentar de novo</button></div>`;
    } else {
      body += `<div class="field"><label>Como o cliente pagou?</label><div class="seg" role="group"><button data-a="tipo" data-v="Crédito" aria-pressed="${p.tipo === 'Crédito'}">Crédito</button><button data-a="tipo" data-v="Débito" aria-pressed="${p.tipo === 'Débito'}">Débito</button></div></div>
       ${p.tipo === 'Crédito' ? `<div class="field"><label for="parc">Parcelas</label><select class="inp" id="parc">${Array.from({ length: PARCELAS_MAX }, (_, i) => i + 1).map(n => `<option value="${n}" ${p.parc === n ? 'selected' : ''}>${n}x de ${brl(amt / n)}</option>`).join('')}</select></div>` : ''}
       <p style="margin:0;color:var(--muted);font-size:12.5px">Maquininha solta: o cliente passa o cartão na máquina e você só registra aqui. Funciona sem internet.</p>`;
    }
  }
  return body;
}
function renderPay() {
  render(); armPix(); { const w = $('#pixwhy'); if (w) w.focus(); }
  if (S.pay && S.pay.method === 'cash') { const r = $('#recv'); if (r) { r.focus(); r.select(); } }
}
function canConfirm() {
  const p = S.pay, amt = payAmt();
  if (amt <= 0) return false;
  if (p.method === 'cash') return num(p.recv) >= amt - 0.004;
  if (p.method === 'pix') return p.manualPix ? String(p.pix.why || '').trim().length >= 3 : (S.online && p.pix.state === 'ok');
  if (S.cfg.mach === 'none') return false;
  if ((S.cfg.mach === 'nuvem' || S.cfg.mach === 'tef') && !p.forceSolta) return S.online && p.cloud.state === 'ok';
  return true;
}
function updPay() { const p = S.pay, amt = payAmt(); const tr = $('#troco'); if (tr) { const v = round2(num(p.recv) - amt); tr.textContent = v >= 0 ? brl(v) : '—'; } const b = $('#payok'); if (b) { b.disabled = !canConfirm(); b.innerHTML = payOkLabel() + ' <kbd>Enter</kbd>'; } }
function armPix() {
  const p = S.pay; if (!p || p.method !== 'pix' || !S.online || p.manualPix || p.pix.state === 'ok' || p.pix.t0) return;
  p.pix.t0 = Date.now(); const tok = p.tok;
  setTimeout(() => { if (S.pay !== p || p.tok !== tok || p.pix.state === 'ok') return; p.pix.late = true; if (p.method === 'pix' && !p.manualPix) { const b = $('#paybody'); if (b) b.innerHTML = payBody(); updPay(); } }, PIX_MANUAL_S * 1000);
}
function qrSVG(seed) {
  let h = Math.round(seed * 100) + 7, cells = '';
  const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const f = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
    if (!f && rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  const fp = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#000"/>`;
  return `<svg class="qr" viewBox="0 0 25 25" aria-label="QR Code do Pix (demonstração)"><g fill="#000">${cells}</g>${fp(0, 0)}${fp(18, 0)}${fp(0, 18)}</svg>`;
}
function startCloud() {
  const p = S.pay; p.tok++; const tok = p.tok; p.cloud = { state: 'sending' }; renderPay();
  setTimeout(() => { if (S.pay !== p || p.tok !== tok) return; p.cloud.state = 'wait'; renderPay(); }, 1100);
}
function cloudResult(kind) {
  const p = S.pay; p.tok++;
  if (kind === 'ok') { const b = ['Visa', 'Mastercard', 'Elo'][Math.floor(Math.random() * 3)]; p.cloud = { state: 'ok', info: { brand: b, tipo: 'Crédito', parc: 1, id: 'PAY' + Math.random().toString(36).slice(2, 10).toUpperCase() } }; }
  else p.cloud = { state: kind === 'mute' ? 'unknown' : 'bad' };
  renderPay();
}
/* E-mail mascarado como o servidor devolve em sentTo (FND-M-39): 4 letras do usuário e o domínio cortado. */
function maskMail(e) {
  const i = e.lastIndexOf('@'), u = e.slice(0, i), d = e.slice(i + 1), k = d.indexOf('.');
  return u.slice(0, 4) + '***@' + d[0] + '***' + (k >= 0 ? d.slice(k) : '');
}
function payInfo() {
  const o = payInfo0();
  if (o.method === 'Cartão') { o.maq = S.cfg.maq || ''; const mq = S.maqs.find(x => x.code === o.maq); if (mq) { o.maqNome = mq.nome; o.terminal = mq.terminal || ''; } }
  return o;
}
function payInfo0() {
  const p = S.pay, amt = payAmt();
  if (p.method === 'cash') { const r = num(p.recv); return { method: 'Dinheiro', amount: amt, recv: r, troco: round2(r - amt) }; }
  if (p.method === 'pix') return { method: 'Pix', amount: amt, manual: !!p.manualPix, why: p.manualPix ? String(p.pix.why || '').trim() : '' };
  if ((S.cfg.mach === 'nuvem' || S.cfg.mach === 'tef') && !p.forceSolta) return { method: 'Cartão', amount: amt, via: S.cfg.mach === 'tef' ? 'TEF (pinpad)' : 'Mercado Pago Point (nuvem)', tipo: p.cloud.info.tipo, parc: p.cloud.info.parc, brand: p.cloud.info.brand, ref: p.cloud.info.id };
  return { method: 'Cartão', amount: amt, via: 'Maquininha solta', tipo: p.tipo, parc: p.tipo === 'Crédito' ? p.parc : 1 };
}
function addPart() {
  const part = payInfo(), p = S.pay; p.parts.push(part); const rem = payRem();
  if (rem <= 0.004) { finalize(); return; }
  const left = (p.pessoas || 0) - p.parts.length, next = left > 1 ? round2(rem / left) : rem;
  p.tok++; p.method = 'cash'; p.pix = { state: 'idle' }; p.amt = fmtN(next); p.recv = fmtN(next); p.cloud = { state: 'idle' }; p.manualPix = false; p.forceSolta = false;
  toast('ok', brl(part.amount) + ' registrado em ' + part.method.toLowerCase() + '. Faltam ' + brl(rem) + '.'); renderPay();
}
function finalize() {
  const t = calc(), now = Date.now(), x = S.payCtx; S.seq++;
  const pays = S.pay.parts.slice(), divs = [];
  S.cart.forEach(l => { if (round2(l.price) !== round2(l.base)) divs.push({ tipo: 'Preço', txt: l.name + ': cobrado ' + brl(l.price) + ', cadastro ' + brl(l.base) }); if (l.manualW) divs.push({ tipo: 'Peso', txt: l.name + ': peso de ' + kgTxt(l.qty) + ' digitado à mão' }); });
  /* item de comanda já saiu do estoque quando foi lançado; por quilo não tem estoque */
  if (!x) S.cart.forEach(l => { const it = items().find(i => i.id === l.id); if (it && it.stock != null) { it.stock -= l.qty; if (it.stock < 0) divs.push({ tipo: 'Estoque', txt: l.name + ': saldo ficou em ' + it.stock }); } });
  if (S.voucher) { const lv = ((S.vouchers || {})[S.lojaId] || []).find(v => v.code === S.voucher.code); if (lv) { lv.usos++; if (lv.limite != null && lv.usos > lv.limite) divs.push({ tipo: 'Cupom', txt: 'Cupom ' + lv.code + ' usado acima do limite de ' + lv.limite + ' uso(s)' }); } }
  const sale = { id: 'v' + now, no: termCode() + '-' + pad(S.seq, 6), term: termCode(), sess: S.db.cash.id, at: now, atSrv: now - (S.clock ? S.clock.off : 0), loja: S.lojaId, lines: S.cart.map(l => ({ key: l.key, id: l.id, code: l.code, name: l.name, qty: l.qty, price: l.price, unit: l.unit, opts: l.opts || [], obs: l.obs || '', prep: l.prep || '' })), sub: t.sub, vd: t.vd, voucher: S.voucher ? { code: S.voucher.code, nome: S.voucher.nome, tipo: S.voucher.tipo, valor: S.voucher.valor } : null, disc: t.disc, total: t.total, pays, pay: Object.assign({}, pays[0], { method: pays.length > 1 ? 'Misto' : pays[0].method }), divs, sent: S.online, email: (S.pay && S.pay.mail) || '' };
  sale.nf = makeNF(S.pay.cpf);
  if (x) { sale.comanda = x.comanda; sale.exit = cmdPaid(sale); }
  else { const o = makeOrder(sale.lines, 'Caixa', S.pay.nome); if (o) { sale.senha = o.senha; o.saleId = sale.id; printSenha(o); } }
  S.sales.unshift(sale); S.cart = []; resetDisc(); S.q = ''; S.cartCpf = '';
  if (x && S.stash) { S.cart = S.stash.cart; S.disc = S.stash.disc; S.voucher = S.stash.voucher; }
  S.stash = null;
  logSync('Vendas', S.online ? true : 'wait', S.online ? 'Venda ' + sale.no + ' enviada ao Alva' : 'Venda ' + sale.no + ' guardada no computador: sem internet');
  if (sale.nf.status !== 'emitida') logSync('Nota fiscal', sale.nf.status === 'erro' ? false : 'wait', 'Venda ' + sale.no + ': ' + sale.nf.msg);
  if (divs.length) logSync('Divergência', 'wait', 'Venda ' + sale.no + ': ' + divs.length + (divs.length === 1 ? ' divergência registrada' : ' divergências registradas') + ' (' + [...new Set(divs.map(d => d.tipo.toLowerCase()))].join(', ') + '); a equipe confere em Loja › Divergências');
  if (cupomPrinter()) printReceipt(sale);
  if (S.online) S.lastSales = Date.now(); save();
  S.panel = 'done'; S.lastSale = sale.id; S.pay = null; S.discOpen = false; S.priceEdit = null; render();
  if (pays.some(p => p.method === 'Dinheiro')) toast('ok', 'Gaveta aberta.');
}
const printReceipt = s => printText('cliente', 'Comprovante ' + s.no, rcpFormat(S.tpl || RECEIPT_DEFAULT, s, paperCols()), 'Venda');
const payMethodOf = s => (s.pays || [s.pay]).length > 1 ? 'Misto' : s.pay.method;
function payText(p) {
  if (p.method === 'Dinheiro') return 'Dinheiro · recebido ' + brl(p.recv) + ' · troco ' + brl(p.troco);
  if (p.method === 'Pix') return 'Pix' + (p.manual ? ' (conferido à mão)' : '');
  return 'Cartão ' + p.tipo + (p.parc > 1 ? ' em ' + p.parc + 'x' : '') + (p.brand ? ' · ' + p.brand : '') + ' · ' + p.via + (p.maq ? ' · ' + p.maq : '');
}
const payLinesHTML = s => { const ps = s.pays || [s.pay]; return ps.length === 1 ? `<div>${esc(payText(ps[0]))}</div>` : ps.map(x => `<div>${esc(brl(x.amount))} · ${esc(payText(x))}</div>`).join(''); };

/* ---------- comprovante ---------- */
const dmy0 = t => { const d = new Date(t); return pad(d.getDate(), 2) + '/' + pad(d.getMonth() + 1, 2) + '/' + d.getFullYear(); };
/* monta o comprovante a partir do modelo (texto com marcas); a largura (58 ou 80 mm) é do agente de impressão */
function rcpFormat(tpl, s, width) {
  const L = LOJAS.find(l => l.id === s.loja) || LOJAS[0], ig = IGREJAS.find(x => x.id === (S.term && S.term.igrejaId)) || IGREJAS[0], pays = s.pays || [s.pay];
  const D = { igreja: ig.nome, cnpj: ig.cnpj || '', loja: L.nome, pdv: s.term || termCode(), numero: s.no, data: dmy0(s.at), hora: hhmm(s.at), subtotal: brl(s.sub), voucher: s.vd ? 'Cupom ' + s.voucher.code + '   − ' + brl(s.vd) : '', desconto: s.disc ? 'Desconto   − ' + brl(s.disc) : '', total: brl(s.total), pagamento: pays.length === 1 ? payText(pays[0]) : pays.map(x => brl(x.amount) + ' ' + payText(x).split(' · ')[0]).join('\n') };
  const out = String(tpl).replace(/\{\{#itens\}\}\n?([\s\S]*?)\{\{\/itens\}\}\n?/g, (_, b) => s.lines.map(l => b.replace(/\{\{qtd\}\}x/g, qtyTxt(l)).replace(/\{\{qtd\}\}/g, l.qty).replace(/\{\{nome\}\}/g, l.name).replace(/\{\{valor\}\}/g, brl(lineSum(l))).replace(/\n$/, '') + ((l.opts || []).length ? '\n   + ' + l.opts.join(', ') : '') + (l.obs ? '\n   Obs.: ' + l.obs : '')).join('\n') + '\n');
  const ls = out.split('\n').filter(l => !(/^\{\{(voucher|desconto)\}\}$/.test(l.trim()) && !D[l.trim().slice(2, -2)])).join('\n').replace(/\{\{(\w+)\}\}/g, (m, k) => k in D ? D[k] : m).split('\n');
  const nf = s.nf, head = nf && nf.status === 'emitida' ? 'NOTA FISCAL (NFC-e) · demonstração' : nf && nf.status === 'pendente' ? 'NFC-e EM CONTINGÊNCIA · demonstração' : null;
  if (head) { const k = ls.findIndex(l => l.startsWith('COMPROVANTE')); if (k >= 0) ls[k] = head; }
  const extra = (s.comanda ? '\nComanda ' + pad(s.comanda, 3) + (s.exit ? ' · saída ' + s.exit : '') : '') + (s.senha ? '\n\nSENHA ' + s.senha : '')
    + (nf && nf.status !== 'erro' ? '\n\nNFC-e ' + pad(nf.num, 6) + ' · série ' + nf.serie + (nf.cpf ? '\nCPF ' + nf.cpf : '') + '\nChave de acesso:\n' + nf.chave.replace(/(.{4})/g, '$1 ').trim() + (nf.status === 'cancelada' ? '\nNOTA CANCELADA' : '') : nf ? '\n\nNota fiscal pendente. Procure o caixa.' : '');
  return ls.map(l => { if (/^-{5,}$/.test(l.trim())) return '-'.repeat(width); const m = l.match(/^(.*?\S)\s{2,}(\S.*)$/); if (!m) return l; const nm = m[1].length + 1 + m[2].length <= width ? m[1] : m[1].slice(0, Math.max(4, width - m[2].length - 1)); return nm + ' '.repeat(Math.max(1, width - nm.length - m[2].length)) + m[2]; }).join('\n') + extra + (s.canc ? '\n\nVENDA CANCELADA' : '');
}
function paperHTML(s) {
  const w58 = paperCols() === 32;
  return `<div class="paper ${w58 ? 'w58' : 'w80'}"><pre>${esc(rcpFormat(S.tpl || RECEIPT_DEFAULT, s, w58 ? 32 : 48))}</pre></div>`;
}
function openReceipt(id, fresh) {
  const s = S.sales.find(x => x.id === id); if (!s) return;
  const prn = !!cupomPrinter();
  openModal(dlg(fresh ? 'Venda registrada' : 'Comprovante ' + esc(s.no),
   `<div class="recbox">${paperHTML(s)}<div class="side">
    <div>${s.sent ? '<span class="tg ok">Enviada ao servidor</span>' : '<span class="tg wait">Aguardando envio · sai quando a internet voltar</span>'}</div>
    <button class="btn lg" data-a="printSale" data-v="${s.id}" ${prn ? '' : 'disabled'}>${ic('printer')}Imprimir</button>
    ${prn ? '' : `<span style="color:var(--muted);font-size:12.5px;margin-top:-6px">Sem impressora configurada. Use o e-mail ou configure em Equipamentos.</span>`}
    <div class="field"><label for="rmail">Enviar por e-mail</label><div class="tb"><input class="inp grow" id="rmail" type="email" placeholder="cliente@email.com" value="${esc(s.email || '')}"><button class="btn" data-a="mailSale" data-v="${s.id}">${ic('mail')}Enviar</button></div></div>
    ${s.emailTo ? `<span class="tg ${s.emailSent ? 'ok' : 'wait'}">${s.emailSent ? 'E-mail enviado para ' + esc(s.emailTo) : 'E-mail de ' + esc(s.emailTo) + ' aguardando a internet'}</span>` : ''}
    </div></div>`, `<button class="btn ok lg" data-a="closeModal">${fresh ? 'Nova venda' : 'Fechar'} <kbd>Enter</kbd></button>`), 780);
}

/* ---------- vendas do dia ---------- */
function salesView() {
  const ok = S.sales.filter(s => !s.canc), tot = ok.reduce((a, s) => a + s.total, 0), sumBy = k => ok.reduce((a, s) => a + (s.pays || [s.pay]).filter(p => p.method === k).reduce((b, p) => b + (p.amount != null ? p.amount : s.total), 0), 0);
  const cash = sumBy('Dinheiro'), card = sumBy('Cartão'), pix = sumBy('Pix');
  const l = S.sales.filter(s => S.filter === 'todas' || (S.filter === 'aguardando' && (!s.sent || (s.canc && !s.canc.sent))) || (S.filter === 'canceladas' && s.canc) || (S.filter === 'divergencia' && s.divs && s.divs.length));
  return `<div class="pg"><h1>Vendas</h1>${salesTabs('sales')}<p class="sub">${esc(loja().nome)} · ${esc(termCode())}</p>
   <div class="cards"><div class="card"><b>${ok.length}</b><span>Vendas</span></div><div class="card"><b>${brl(tot)}</b><span>Total vendido</span></div><div class="card"><b>${pending()}</b><span>Aguardando envio</span></div><div class="card"><b>${S.sales.length - ok.length}</b><span>Canceladas</span></div></div>
   <div class="tb"><div class="seg">${[['todas', 'Todas'], ['aguardando', 'Aguardando envio'], ['canceladas', 'Canceladas'], ['divergencia', 'Com divergência']].map(x => `<button data-a="filter" data-v="${x[0]}" aria-pressed="${S.filter === x[0]}">${x[1]}</button>`).join('')}</div><span class="grow"></span><span style="color:var(--muted)">Dinheiro ${brl(cash)} · Pix ${brl(pix)} · Cartão ${brl(card)}</span></div>
   <div class="panel">${l.length ? `<table class="tbl"><thead><tr><th>Venda</th><th>Hora</th><th>Itens</th><th>Pagamento</th><th class="r">Total</th><th>Situação</th></tr></thead><tbody>${l.map(s => `<tr class="click" data-a="openSale" data-v="${s.id}"><td style="font-family:var(--mono)">${esc(s.no)}${s.comanda ? `<small class="hint3">Comanda ${pad(s.comanda, 3)}</small>` : ''}</td><td>${hhmm(s.at)}</td><td>${s.lines.reduce((a, x) => a + (x.unit === 'kg' ? 1 : x.qty), 0)}</td><td>${esc(payMethodOf(s))}</td><td class="r"><b>${brl(s.total)}</b></td><td>${s.canc ? '<span class="tg bad">Cancelada</span> ' : ''}${s.divs && s.divs.length ? '<span class="tg wait">Divergência</span> ' : ''}${(!s.sent || (s.canc && !s.canc.sent)) ? '<span class="tg wait">Aguardando envio</span>' : '<span class="tg ok">Enviada</span>'} ${nfTag(s)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty" style="padding:48px 0">Nenhuma venda ainda. Faça uma venda na tela Venda.</div>`}</div></div>`;
}
function openSale(id) {
  const s = S.sales.find(x => x.id === id); if (!s) return;
  openModal(dlg('Venda ' + esc(s.no), `<div class="recbox">${paperHTML(s)}<div class="side">
    <div>${s.canc ? '<span class="tg bad">Cancelada</span>' : ''} ${(!s.sent) ? '<span class="tg wait">Aguardando envio</span>' : '<span class="tg ok">Enviada</span>'}</div>
    ${s.canc ? `<div class="divs"><b>Motivo do cancelamento</b><span class="why">${esc(s.canc.why)}</span></div>` : ''}
    <div>${nfTag(s)}</div>${s.nf && s.nf.msg && s.nf.status !== 'emitida' ? `<small class="hint3">${esc(s.nf.msg)}</small>` : ''}
    ${saleExtra(s)}
    ${!s.canc && nfLate(s) ? `<div class="banner">${ic('x')}<span>Passaram ${NF_CANCEL_MIN} minutos desde a nota: não dá para cancelar. Use a devolução.</span></div>` : ''}
    <button class="btn" data-a="receipt" data-v="${s.id}">${ic('printer')}Reimprimir ou enviar por e-mail</button>
    ${s.canc ? '' : `<button class="btn" data-a="returnAsk" data-v="${s.id}">${ic('refresh')}Devolver itens</button><button class="btn bad" data-a="cancelAsk" data-v="${s.id}" ${nfLate(s) || (s.lines.some(l => l.back)) ? 'disabled' : ''}>${ic('x')}Cancelar esta venda</button>`}</div></div>`, null), 780);
}
function cancelAsk(id) {
  const s = S.sales.find(x => x.id === id);
  openModal(dlg('Cancelar a venda ' + esc(s.no) + '?', `<p style="margin:0;color:var(--muted)">Os itens voltam ao estoque. ${S.online ? '' : 'Sem internet, o cancelamento também fica aguardando envio.'}</p>
   <div class="field"><label for="why">Motivo do cancelamento</label><textarea class="inp" id="why" rows="3" maxlength="${MOTIVO_MAX}" placeholder="Escreva por que a venda está sendo cancelada"></textarea><small class="hint2" id="whyn">Obrigatório · 0 de ${MOTIVO_MAX} caracteres</small></div>`,
   `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" id="cancelok" data-a="cancelDo" data-v="${s.id}" disabled>Cancelar a venda</button>`), 480);
  setTimeout(() => { const w = $('#why'); if (w) w.focus(); }, 30);
}

/* ---------- produtos ---------- */
function productsView() {
  const l = items().filter(i => (S.pcat === 'Todas' || i.cat === S.pcat) && (!S.pq || (i.name + ' ' + i.code).toLowerCase().includes(S.pq.toLowerCase())));
  return `<div class="pg"><h1>Catálogo</h1>${ctabs('products')}<p class="sub">${items().length} itens em ${esc(loja().nome)}. Os mesmos do cadastro da loja no Alva.</p>
   ${S.online ? '' : `<div class="banner">${ic('wifioff')}<span><b>Ajustes só com internet.</b> Sem conexão, o PDV só vende. Os produtos abaixo são os últimos baixados.</span></div>`}
   <div class="tb"><label class="srch">${ic('search')}<input id="pq" placeholder="Buscar por nome ou código" value="${esc(S.pq)}"></label>
    <select class="inp" id="pcat">${['Todas', ...(CATS[S.lojaId] || [])].map(c => `<option ${S.pcat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><span class="grow"></span>
    <button class="btn pri" data-a="newProd" ${S.online ? '' : 'disabled'}>${ic('plus')}Novo produto</button></div>
   <div class="panel"><table class="tbl"><thead><tr><th>Produto</th><th>Código</th><th>Categoria</th><th class="r">Preço</th><th class="r">Estoque</th><th></th></tr></thead><tbody>
   ${l.map(i => `<tr><td><b>${esc(i.name)}</b></td><td style="font-family:var(--mono)">${esc(i.code)}</td><td>${esc(i.cat)}</td><td class="r">${brl(i.price)}${i.unit === 'kg' ? '/kg' : ''}</td><td class="r">${i.stock == null ? '—' : i.stock <= 3 ? `<span class="tg wait">${i.stock}</span>` : i.stock}</td><td class="r"><button class="btn sm" data-a="editProd" data-v="${i.id}" ${S.online ? '' : 'disabled'}>${ic('edit')}Ajustar</button></td></tr>`).join('') || `<tr><td colspan="6" class="empty" style="padding:30px;text-align:center">Nenhum produto.</td></tr>`}</tbody></table></div></div>`;
}
const ctabs = cur => `<div class="utabs" role="tablist">${[['products', 'Produtos'], ['cats', 'Categorias'], ['vouchers', 'Cupons'], ['avail', 'Esgotados']].map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}</button>`).join('')}</div>`;
function catsView() {
  const q = (S.cq || '').toLowerCase(), cs = (CATS[S.lojaId] || []).filter(c => !q || c.toLowerCase().includes(q));
  return `<div class="pg"><h1>Catálogo</h1>${ctabs('cats')}<p class="sub">${(CATS[S.lojaId] || []).length} categorias de ${esc(loja().nome)}, baixadas com os produtos. Servem de filtro na venda.</p>
   ${S.online ? '' : `<div class="banner">${ic('wifioff')}<span><b>Ajustes só com internet.</b> Estas são as categorias da última atualização (${S.cache ? dmy(S.cache.at) : 'nunca'}).</span></div>`}
   <div class="tb"><label class="srch">${ic('search')}<input id="cq" placeholder="Buscar categoria" value="${esc(S.cq || '')}"></label><span class="grow"></span><button class="btn pri" data-a="newCat" ${S.online ? '' : 'disabled'}>${ic('plus')}Nova categoria</button></div>
   <div class="panel"><table class="tbl"><thead><tr><th>Categoria</th><th class="r">Produtos</th><th class="r">Em estoque</th><th></th></tr></thead><tbody>
   ${cs.map(c => { const l = items().filter(i => i.cat === c); return `<tr class="click" data-a="catGo" data-v="${esc(c)}"><td><b>${esc(c)}</b></td><td class="r">${l.length}</td><td class="r">${l.reduce((a, i) => a + Math.max(0, i.stock || 0), 0)}</td><td class="r"><button class="btn sm" data-a="catGo" data-v="${esc(c)}">Ver produtos</button></td></tr>`; }).join('') || `<tr><td colspan="4" class="empty" style="padding:30px;text-align:center">Nenhuma categoria.</td></tr>`}</tbody></table></div></div>`;
}
function vouchersView() {
  const q = (S.vq || '').toLowerCase(), all = (S.vouchers || {})[S.lojaId] || [], vs = all.filter(v => !q || (v.code + ' ' + v.nome).toLowerCase().includes(q));
  const sit = v => !v.ativo ? '<span class="tg mut">Inativo</span>' : v.de > Date.now() ? '<span class="tg wait">Começa em ' + dmy0(v.de) + '</span>' : v.ate < Date.now() ? '<span class="tg bad">Vencido</span>' : '<span class="tg ok">Ativo</span>';
  return `<div class="pg"><h1>Catálogo</h1>${ctabs('vouchers')}<p class="sub">${all.length} cupons de ${esc(loja().nome)}, baixados ${S.vAt ? 'em ' + dmy(S.vAt) : 'ainda não'}. Inativos e os que ainda não começaram aparecem aqui, e o caixa recusa na hora, dizendo o motivo. Inativar e reativar é no Alva Web.</p>
   ${S.online ? '' : `<div class="banner">${ic('wifioff')}<span><b>Ajustes só com internet.</b> O PDV confere os cupons por esta lista.</span></div>`}
   <div class="tb"><label class="srch">${ic('search')}<input id="vq" placeholder="Buscar por código ou campanha" value="${esc(S.vq || '')}"></label><button class="btn" data-a="syncNow" ${S.online ? '' : 'disabled'}>${ic('refresh')}Atualizar agora</button><span class="grow"></span><button class="btn pri" data-a="newVou" ${S.online ? '' : 'disabled'}>${ic('plus')}Novo cupom</button></div>
   <div class="panel"><table class="tbl"><thead><tr><th>Código</th><th>Campanha</th><th>Desconto</th><th>Vale até</th><th>Situação</th><th class="r">Usos</th></tr></thead><tbody>
   ${vs.map(v => `<tr><td style="font-family:var(--mono)"><b>${esc(v.code)}</b></td><td>${esc(v.nome)}</td><td>${v.tipo === 'p' ? v.valor + '%' : brl(v.valor)}</td><td>${dmy0(v.ate)}${!vRecusa(v) && v.ate - Date.now() < 7 * 864e5 ? ' <span class="tg wait">vence em breve</span>' : ''}</td><td>${sit(v)}</td><td class="r">${v.usos}${v.limite != null ? ' de ' + v.limite : ''}</td></tr>`).join('') || `<tr><td colspan="6" class="empty" style="padding:30px;text-align:center">Nenhum cupom baixado.</td></tr>`}</tbody></table></div></div>`;
}
function editCat() { openModal(dlg('Nova categoria', `<div class="field"><label for="cn">Nome da categoria</label><input class="inp" id="cn" maxlength="40" placeholder="Ex.: Infantil"></div><p style="margin:0;color:var(--muted);font-size:12.5px">Vai direto para o cadastro da loja no Alva. Só o Admin da loja cria categorias.</p>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveCat">Salvar</button>`), 460); }
function editVou() {
  openModal(dlg('Novo cupom', `<div class="two"><div class="field"><label for="vk">Código</label><input class="inp" id="vk" maxlength="20" placeholder="Ex.: PASCOA10" style="text-transform:uppercase"></div><div class="field"><label for="vn">Campanha</label><input class="inp" id="vn" maxlength="40" placeholder="Ex.: Páscoa"></div></div>
   <div class="two"><div class="field"><label for="vt">Tipo de desconto</label><select class="inp" id="vt"><option value="p">Percentual (%)</option><option value="v">Valor fixo (R$)</option></select></div><div class="field"><label for="vv">Valor</label><input class="inp" id="vv" inputmode="decimal" placeholder="10"></div></div>
   <div class="two"><div class="field"><label for="vd">Vale por quantos dias</label><input class="inp" id="vd" inputmode="numeric" value="30"></div><div class="field"><label for="vl">Limite de usos (opcional)</label><input class="inp" id="vl" inputmode="numeric" placeholder="Sem limite"></div></div>
   <p style="margin:0;color:var(--muted);font-size:12.5px">Vai direto para o cadastro da loja no Alva e entra na lista baixada deste PDV. Só o Admin da loja cria cupons.</p>`, `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveVou">Salvar</button>`), 560);
}
function editProd(id) {
  const it = id ? items().find(x => x.id === id) : { id: '', code: '', name: '', cat: (CATS[S.lojaId] || [])[0], price: 0, stock: 0 };
  openModal(dlg(id ? 'Ajustar produto' : 'Novo produto', `<div class="field"><label for="pn">Nome</label><input class="inp" id="pn" value="${esc(it.name)}"></div>
   <div class="two"><div class="field"><label for="pc">Código de barras</label><input class="inp" id="pc" inputmode="numeric" value="${esc(it.code)}" placeholder="Passe o leitor aqui"></div><div class="field"><label for="pk">Categoria</label><select class="inp" id="pk">${(CATS[S.lojaId] || []).map(c => `<option ${it.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div></div>
   <div class="two"><div class="field"><label for="pp">Preço (R$)</label><input class="inp" id="pp" inputmode="decimal" value="${String(it.price.toFixed ? it.price.toFixed(2) : it.price).replace('.', ',')}"></div><div class="field"><label for="ps">Estoque</label><input class="inp" id="ps" inputmode="numeric" value="${it.stock == null ? '' : it.stock}" placeholder="Sem controle"></div></div>
   <div class="two"><div class="field"><label for="pu">Venda por</label><select class="inp" id="pu"><option value="un" ${it.unit !== 'kg' ? 'selected' : ''}>Unidade</option><option value="kg" ${it.unit === 'kg' ? 'selected' : ''}>Quilo</option></select></div><div class="field"><label for="pr">Preparo</label><select class="inp" id="pr">${[['', 'Nenhum'], ['Balcão', 'Balcão'], ['Cozinha', 'Cozinha']].map(o => `<option value="${o[0]}" ${(it.prep || '') === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>
   ${it.groups ? `<p style="margin:0;color:var(--muted);font-size:12.5px">Complementos: ${esc(it.groups.map(g => GRUPOS[g].nome).join(', '))}. Editados no Alva Web.</p>` : ''}
   <p style="margin:0;color:var(--muted);font-size:12.5px">A alteração vai direto para o cadastro da loja no Alva.</p>`,
   `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveProd" data-v="${esc(id || '')}">Salvar</button>`), 560);
}

/* ---------- ajustes ---------- */
function configView() {
  const c = S.cfg, p = pending();
  return `<div class="pg"><h1>Ajustes do PDV</h1><p class="sub">Impressoras, maquininha, balança e leitor ficam em Equipamentos.</p>
   <div class="panel"><h3>${ic('box')} Terminal</h3><div class="cont" style="padding:8px 18px 18px;display:flex;flex-direction:column;gap:10px"><div class="two" style="gap:6px 28px"><div class="row"><span class="l">Organização</span><b>${esc(S.term.org)}</b></div><div class="row"><span class="l">Igreja</span><b>${esc(igrejaNome())}</b></div><div class="row"><span class="l">Loja</span><b>${esc(loja().nome)}</b></div><div class="row"><span class="l">PDV</span><b>${esc(S.term.nome || '')} · <span style="font-family:var(--mono)">${esc(S.term.code)}</span></b></div><div class="row"><span class="l">Uso</span><b>${S.db.mode === 'print' ? 'Só impressão' : 'Caixa com venda e impressão'}</b></div><div class="row"><span class="l">Maquininha</span><b>${S.maqs.find(x => x.code === S.cfg.maq) ? esc(S.maqs.find(x => x.code === S.cfg.maq).nome) + ' · <span style="font-family:var(--mono)">' + esc(S.cfg.maq) + '</span>' : 'nenhuma'}</b></div><div class="row"><span class="l">Esta máquina</span><b style="font-family:var(--mono)">${esc(MAQUINA)}</b></div><div class="row"><span class="l">IP</span><b style="font-family:var(--mono)">${IP}</b></div><div class="row"><span class="l">Versão do PDV</span><b style="font-family:var(--mono)">${S.ver}</b></div><div class="row"><span class="l">Configurado em</span><b>${dmy(S.term.at)} · ${esc(S.term.by)}</b></div><div class="row"><span class="l">Cadastro no Alva Web</span>${S.regOk ? '<span class="tg ok">Ativo</span>' : '<span class="tg bad">Removido</span>'}</div></div><div class="tb"><button class="btn sm" data-a="reconfig">Reconfigurar este terminal</button><button class="btn sm" data-a="go" data-v="equip">${ic('plug')}Abrir Equipamentos</button></div></div></div>
   <div class="panel"><h3>${ic('cart')} Tela de venda deste ponto</h3><div class="cont pc"><div class="two">
     <div class="field"><label>Abrir o programa em</label><div class="seg full"><button data-a="screenCfg" data-v="start:sale" aria-pressed="${c.start !== 'comandas'}">Venda</button><button data-a="screenCfg" data-v="start:comandas" aria-pressed="${c.start === 'comandas'}">Leitura de comanda</button></div></div>
     <div class="field"><label>Imagens na grade de produtos</label><div class="seg full"><button data-a="screenCfg" data-v="tiles:sim" aria-pressed="${c.tiles !== false}">Mostrar</button><button data-a="screenCfg" data-v="tiles:nao" aria-pressed="${c.tiles === false}">Só nome e preço</button></div></div>
     <div class="field"><label for="cat0">Categoria inicial</label><select class="inp" id="cat0">${['Todos', ...(CATS[S.lojaId] || [])].map(x => `<option ${(c.cat0 || 'Todos') === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
     <div class="field"><label>Produto por quilo, ao tocar</label><div class="seg full"><button data-a="screenCfg" data-v="peso:auto" aria-pressed="${c.peso !== 'manual'}">Ler a balança</button><button data-a="screenCfg" data-v="peso:manual" aria-pressed="${c.peso === 'manual'}">Digitar o peso</button></div></div></div></div></div>
   <div class="two"><div class="panel"><h3>${ic('list')} Comprovante</h3><div class="cont" style="padding:8px 18px 18px;display:flex;flex-direction:column;gap:10px">
     <div class="row"><span class="l">Modelo</span><b>${S.tplAt ? 'Baixado do Alva em ' + dmy(S.tplAt) : 'Padrão do PDV (ainda não baixou)'}</b></div>
     <p style="margin:0;color:var(--muted);font-size:12.5px">O texto do comprovante é um parâmetro da igreja (Alva Web › Parâmetros › PDV e vendas). Com a nota emitida, saem também o número e a chave da NFC-e.</p>
     <div class="paper ${paperCols() === 32 ? 'w58' : 'w80'}"><pre>${esc(rcpFormat(S.tpl || RECEIPT_DEFAULT, { no: termCode() + '-000123', term: termCode(), at: Date.now(), loja: S.lojaId, lines: [{ qty: 1, name: 'Cappuccino', price: 10 }, { qty: 2, name: 'Pão de queijo', price: 6 }], sub: 22, vd: 2.2, voucher: { code: 'BEMVINDO10' }, disc: 0, total: 19.8, pay: { method: 'Pix', amount: 19.8 } }, paperCols()))}</pre></div></div></div>
    <div class="panel"><h3>${ic('refresh')} Atualizações do PDV</h3><div class="cont" style="padding:8px 18px 18px;display:flex;flex-direction:column;gap:10px">${updPanel()}</div></div>
    <div class="panel"><h3>${ic('refresh')} Sincronização <button class="btn sm" data-a="go" data-v="synclog" style="margin-left:10px">Ver registro</button></h3><div class="cont" style="padding:8px 18px 18px;display:flex;flex-direction:column;gap:10px">
     <div class="row"><span class="l">Produtos atualizados</span><b>${S.cache ? dmy(S.cache.at) : 'nunca'}</b></div><div class="row"><span class="l">Cupons baixados</span><b>${((S.vouchers || {})[S.lojaId] || []).length}${S.vAt ? ' · ' + dmy(S.vAt) : ''}</b></div><div class="row"><span class="l">Relógio vs. servidor</span><b>${S.clock.at ? fmtOff(S.clock.off) : '—'}${S.clock.bad ? ' · acerte a hora do Windows' : ''}</b></div><div class="row"><span class="l">Vendas aguardando envio</span><b>${p}</b></div>
     <div class="tb"><button class="btn" data-a="syncNow" ${S.online ? '' : 'disabled'}>${ic('refresh')}Atualizar produtos agora</button><button class="btn" data-a="sendNow" ${S.online && p ? '' : 'disabled'}>Enviar vendas agora</button></div>
     ${S.online ? '' : `<span style="color:var(--muted);font-size:12.5px">Sem internet: tudo sai sozinho quando a conexão voltar.</span>`}</div></div></div></div>`;
}

/* ---------- sincronização das vendas ---------- */
function updPanel() {
  const st = S.protoUpd, pend = pending();
  return `<div class="row"><span class="l">Versão instalada</span><b style="font-family:var(--mono)">${S.ver}</b></div><div class="row"><span class="l">Última verificação</span><b>${S.updCheck ? dmy(S.updCheck) : 'nunca'}</b></div>
   ${st === 'none' ? '<span class="tg ok">Este PDV está na versão mais recente</span>' : st === 'opt' ? `<div class="banner info">${ic('refresh')}<span>A versão <b>${APP_NEW}</b> está disponível. Dá para instalar quando quiser; o PDV fecha e abre sozinho.</span></div>` : `<div class="banner">${ic('x')}<span><b>Atualização obrigatória até 12/11.</b> Esta versão deixa de funcionar com o Alva depois do prazo. Instale a ${APP_NEW}.</span></div>`}
   <div class="tb"><button class="btn" data-a="updCheck" ${S.online ? '' : 'disabled'}>${ic('refresh')}Verificar atualizações</button>${st !== 'none' ? `<button class="btn pri" data-a="updInstall" ${S.online && !pend ? '' : 'disabled'}>Instalar ${APP_NEW}</button>` : ''}</div>
   ${st !== 'none' && pend ? '<span style="color:var(--muted);font-size:12.5px">Há vendas aguardando envio. Envie antes de instalar: o PDV reinicia.</span>' : ''}${S.online ? '' : '<span style="color:var(--muted);font-size:12.5px">Sem internet: a verificação e a instalação esperam a conexão.</span>'}`;
}
function refreshTop() {
  const old = $('.top'); if (!old) return;
  const tmp = document.createElement('div'); tmp.innerHTML = shell('<i></i>'); const nw = tmp.querySelector('.top'); if (nw) old.innerHTML = nw.innerHTML;
}
function sendPending(silent) {
  const n = pending(); if (!n || S.sending) return;
  S.sending = true;
  if (!silent) toast('ok', 'Enviando ' + n + (n === 1 ? ' venda…' : ' vendas…'));
  setTimeout(() => {
    S.sending = false;
    if (!S.online) { logSync('Vendas', false, 'Envio interrompido: a internet caiu. As vendas continuam guardadas'); return; }
    S.sales.forEach(s => { s.sent = true; if (s.canc) s.canc.sent = true; if (s.emailTo) s.emailSent = true; });
    S.lastSales = Date.now(); logSync('Vendas', true, n + (n === 1 ? ' venda enviada ao Alva' : ' vendas enviadas ao Alva'));
    nfSendPending(); save(); toast('ok', n + (n === 1 ? ' venda enviada.' : ' vendas enviadas.'));
    if (S.screen === 'sale') refreshTop(); else if (S.screen === 'login') updBg(); else if (!['sync', 'setup'].includes(S.screen)) render();
  }, 1500);
}

/* ---------- processo interno de sincronização (não é job: roda dentro do app) ---------- */
function syncTick(manual) {
  S.nextAt = Date.now() + SYNC_S * 1000; S.lastCheck = Date.now();
  if (!S.term || ['setup', 'sync'].includes(S.screen)) return;
  if (S.online) { clockCheck(false); nfSendPending(); }
  if (S.online && S.refundQ.length) S.refundQ.splice(0).forEach(id => logSync('Teste', true, 'Cobrança de teste ' + id + ' estornada (R$ 0,01). Não gerou venda.'));
  if (S.online && pending()) sendPending(true);
  else if (manual) toast(S.online ? 'ok' : 'warn', S.online ? 'Nada a enviar: tudo em dia.' : 'Sem internet: o processo continua tentando a cada ' + SYNC_S + ' s.');
  const lc = $('#lastcheck'); if (lc) lc.textContent = hhmm(S.lastCheck) + ':' + pad(new Date(S.lastCheck).getSeconds(), 2);
  updBg();
}
function syncLogView() {
  const p = pending(), left = Math.max(0, Math.round((S.nextAt - Date.now()) / 1000));
  const st = (k, kind) => k === true ? '<span class="tg ok">Ok</span>' : k === 'wait' ? '<span class="tg wait">' + (kind === 'Divergência' ? 'Registrada' : 'Guardada') + '</span>' : '<span class="tg bad">' + (kind === 'Relógio' ? 'Atenção' : 'Falhou') + '</span>';
  return `<div class="pg"><h1>Sincronização</h1><p class="sub">O PDV guarda tudo no computador (banco local). Um processo dentro do próprio app confere a conexão a cada ${SYNC_S} segundos, envia as vendas guardadas e atualiza os produtos.</p>
   ${S.clock.bad ? `<div class="banner">${ic('x')}<span><b>O relógio deste computador está ${fmtOff(S.clock.off)} do servidor.</b> As vendas guardam também a hora corrigida, mas acerte a hora do Windows.</span></div>` : ''}
   <div class="cards c3"><div class="card"><b>${S.online ? 'Online' : 'Sem internet'}</b><span>Conexão</span></div>
    <div class="card"><b>${S.cache ? dmy(S.cache.at) : 'nunca'}</b><span>Produtos · catálogo v${S.catver} · ${items().length} itens</span></div>
    <div class="card"><b>${((S.vouchers || {})[S.lojaId] || []).length}</b><span>Cupons baixados · ${S.vAt ? dmy(S.vAt) : 'nunca'}</span></div>
    <div class="card"><b>${S.lastSales ? dmy(S.lastSales) : 'nunca'}</b><span>Vendas · ${p} ${p === 1 ? 'aguardando envio' : 'aguardando envio'}</span></div>
    <div class="card"><b id="clockv">${S.clock.at ? fmtOff(S.clock.off) : '—'}</b><span>Relógio vs. servidor · ${S.clock.bad ? 'acerte a hora do Windows' : S.clock.at ? 'conferido às ' + hhmm(S.clock.at) : 'sem conferência'}</span></div>
    <div class="card"><b id="nextin">${left} s</b><span>Próxima verificação · última às <span id="lastcheck">${S.lastCheck ? hhmm(S.lastCheck) + ':' + pad(new Date(S.lastCheck).getSeconds(), 2) : '—'}</span></span></div></div>
   <div class="tb"><button class="btn" data-a="syncNow" ${S.online ? '' : 'disabled'}>${ic('refresh')}Atualizar produtos agora</button><button class="btn" data-a="sendNow" ${S.online && p ? '' : 'disabled'}>Enviar vendas agora</button><button class="btn ghost" data-a="checkNow">Verificar agora</button>${S.online ? '' : `<span style="color:var(--muted)">Sem internet: o PDV continua vendendo e tenta de novo sozinho.</span>`}</div>
   <div class="panel"><h3>Registro</h3>${S.synclog.length ? `<table class="tbl"><thead><tr><th>Quando</th><th>O quê</th><th>Resultado</th><th>Detalhe</th></tr></thead><tbody>${S.synclog.map(x => `<tr><td style="white-space:nowrap">${dmy(x.at)}</td><td>${esc(x.kind)}</td><td>${st(x.ok, x.kind)}</td><td>${esc(x.msg)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty" style="padding:30px;text-align:center">Nada registrado ainda.</div>`}</div></div>`;
}

/* ---------- ações ---------- */
const A = {
  closeModal, scrim: (v, e) => { if (e.target.classList.contains('scrim')) closeModal(); },
  toggleNet() { S.online = !S.online; logSync('Conexão', S.online, S.online ? 'Internet de volta' : 'Sem internet: o PDV continua vendendo e guardando as vendas'); toast(S.online ? 'ok' : 'warn', S.online ? 'Internet de volta.' : 'Sem internet: o PDV continua vendendo.'); if (S.online && !S.regOk && S.term && APP_SCREENS.includes(S.screen)) S.screen = 'blocked'; if (S.online) nfSendPending(); render(); if (S.online) sendPending(); },
  tema() { S.tema = S.tema === 'noite' ? 'dia' : 'noite'; save(); render(); },
  reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ok */ } location.reload(); },
  scanSim() { S.scanSel = $('#scanSel').value; scan(S.scanSel); },
  scanBad() { scan('7899999999999'); },
  login() {
    let em = ($('#em').value || '').trim().toLowerCase(); const dom = igrejaObj().dominio;
    if (!S.online) { S.loginErr = 'Sem internet. E-mail e senha só funcionam com conexão.'; return render(); }
    if (!em) { S.loginErr = 'Informe o e-mail.'; return render(); }
    if (!S.term) { S.loginErr = 'Este terminal ainda não foi configurado. Use "Configurar este terminal" abaixo, ou entre com a conta demo.'; return render(); }
    if (em.includes('@') && em.split('@')[1] !== dom) { S.loginErr = 'Este usuário não é da ' + igrejaNome() + '. Só usuários da ' + igrejaNome() + ' entram neste terminal.'; return render(); }
    if (!em.includes('@')) em += '@' + dom;
    senhaOk(em, nomeDe(em));
  },
  pinSel(v) { Object.assign(pinSt(), { sel: v, val: '', em: '' }); S.loginErr = ''; render(); },
  pinOk() {
    const P = pinSt(), o = opDe(P.sel); if (!o || precisaSenha(o)) return;
    if (P.val.length !== PIN_LEN) { S.loginErr = 'Digite os ' + PIN_LEN + ' números do PIN.'; return render(); }
    if (pinHash(o.email, P.val) !== o.pin) { o.tries++; save(); P.val = ''; const r = PIN_TRIES - o.tries; S.loginErr = r > 0 ? 'PIN errado. ' + (r === 1 ? 'Resta 1 tentativa.' : 'Restam ' + r + ' tentativas.') : ''; return render(); }
    enterAs(o);
  },
  pinForgot() { const P = pinSt(); Object.assign(P, { mode: 'email', forgot: P.sel, em: P.sel }); S.loginErr = ''; render(); },
  pinOther() { Object.assign(pinSt(), { mode: 'email', forgot: '', em: '' }); S.loginErr = ''; render(); },
  pinBack() { S.pin = null; S.loginErr = ''; render(); },
  pinCreate() {
    const P = pinSt();
    if (P.n1.length !== PIN_LEN) { S.loginErr = 'O PIN tem ' + PIN_LEN + ' números.'; return render(); }
    if (P.n1 !== P.n2) { S.loginErr = 'Os dois PINs não são iguais. Digite de novo.'; P.n1 = ''; P.n2 = ''; return render(); }
    let o = opDe(P.novo.email); if (!o) { o = { email: P.novo.email, nome: P.novo.nome }; S.ops.push(o); }
    o.pin = pinHash(o.email, P.n1); o.venceu = false; toast('ok', 'PIN criado.'); enterAs(o); save();
  },
  idleSim() { if (!S.locked && !lockNow()) toast('warn', 'Entre no caixa primeiro.'); },
  pinExpire() {
    const o = opDe(S.userEmail); if (!o) return toast('warn', 'Entre no caixa primeiro.');
    o.venceu = true; save(); render(); toast('warn', 'Simulado: o acesso de ' + o.nome + ' venceu. O caixa não para; no próximo bloqueio pede e-mail e senha.');
  },
  demo() {
    if (!S.online) { S.loginErr = 'Sem internet. E-mail e senha só funcionam com conexão.'; return render(); }
    if (!S.term) { const p = S.pdvs.find(x => x.code === 'PDV-SEDE-01'); p.inst = { maquina: MAQUINA, ip: IP, desde: Date.now(), visto: 'agora' }; S.term = { org: ORG.nome, igrejaId: 'sede', lojaId: 'sede', code: 'PDV-SEDE-01', nome: p.nome, at: Date.now(), by: 'Configuração demo', demo: true }; S.lojaId = 'sede'; if (!S.cfg.maq) { S.cfg.maq = 'MQ-LOJA-02'; S.cfg.mach = 'solta'; } syncMaqUse(); seedDemo(); }
    senhaOk('operador.demo@' + igrejaObj().dominio, 'Operador Demo');
  },
  setupLogin() {
    const em = ($('#em').value || '').trim(), st = S.setup;
    if (!S.online) { st.err = 'Sem internet. O setup precisa de conexão.'; return render(); }
    if (!em) { st.err = 'Informe o e-mail do super operador.'; return render(); }
    st.err = ''; st.user = em.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, c => c.toUpperCase()); st.step = 'target'; render();
  },
  setupDemo() { const st = S.setup; if (!S.online) { st.err = 'Sem internet. O setup precisa de conexão.'; return render(); } st.err = ''; st.user = 'Super Operador Demo'; st.step = 'target'; render(); },
  setupNext() { S.setup.err = ''; S.setup.step = 'code'; render(); },
  setupBack() { const st = S.setup; st.err = ''; st.step = st.step === 'code' ? 'target' : st.step === 'equip' ? 'code' : st.step === 'done' ? 'equip' : 'cred'; render(); },
  setupMode(v) { S.setup.mode = v; render(); },
  screenCfg(v) { const [k, x] = v.split(':'); S.cfg[k] = k === 'tiles' ? x === 'sim' : x; save(); render(); },
  lockBtn() { lockNow(); },
  cloudAsk() { cloudResult('ok'); toast('ok', 'Consulta: o pagamento foi aprovado.'); },
  cloudPark() { const p = S.pay; S.db.charges.push({ who: 'Caixa ' + termCode(), v: payAmt(), at: Date.now(), why: 'Maquininha na nuvem sem resposta' }); p.tok++; p.cloud = { state: 'idle' }; p.forceSolta = true; save(); renderPay(); toast('warn', 'Cobrança anotada para conferir.'); },
  setupCancel() { S.screen = 'login'; S.setup = null; S.pin = null; S.loginErr = ''; render(); },
  setupPick(v) { S.setup.code = v; S.setup.err = ''; render(); },
  setupValidate() {
    const st = S.setup; st.err = '';
    if (!st.code) { st.err = 'Escolha o PDV deste computador.'; return render(); }
    if (!S.online) { st.err = 'Sem internet. Não dá para registrar o PDV no Alva Web.'; return render(); }
    st.busy = true; render();
    setTimeout(() => { st.busy = false; st.step = 'equip'; render(); }, 900);
  },
  setupFinish() {
    const st = S.setup, p = S.pdvs.find(x => x.code === st.code), was = p.inst && p.inst.maquina !== MAQUINA ? p.inst.maquina : null;
    if (S.term && S.term.code !== st.code) { const old = S.pdvs.find(x => x.code === S.term.code); if (old && old.inst && old.inst.maquina === MAQUINA) old.inst = null; }
    p.inst = { maquina: MAQUINA, ip: IP, desde: Date.now(), visto: 'agora' }; if (was) toast('warn', 'PDV desregistrado de ' + was + ' e registrado neste computador.'); logSync('Registro', true, 'PDV ' + st.code + ' registrado neste computador (' + MAQUINA + ', IP ' + IP + ')' + (was ? '; desregistrado de ' + was : ''));
    { const mq = S.maqs.find(x => x.code === S.cfg.maq); if (mq && mq.centro !== st.lojaId) { S.cfg.maq = ''; S.cfg.mach = 'none'; untest('maq'); toast('warn', 'A maquininha escolhida é de outro centro de custo e foi desligada deste PDV.'); } }
    if (S.term && S.term.igrejaId !== st.igrejaId) { S.ops = []; S.userEmail = null; }
    S.term = { org: ORG.nome, igrejaId: st.igrejaId, lojaId: st.lojaId, code: st.code, nome: p.nome, at: Date.now(), by: st.user };
    S.db.mode = st.mode || 'caixa';
    S.lojaId = st.lojaId; S.cat = 'Todos'; S.q = ''; S.cart = []; S.cache = null; S.user = null; S.pin = null; S.loginErr = ''; syncMaqUse(); S.regOk = true; S.blockWhy = 'removed'; S.setup = null; S.afterSync = 'login'; S.screen = 'sync'; save(); render();
  },
  reconfig() {
    const p = pending(); if (S.term && p) { toast('bad', 'Há ' + p + (p === 1 ? ' venda aguardando envio' : ' vendas aguardando envio') + '. Envie antes de reconfigurar.'); return; }
    if (S.term && S.db.cash) { toast('bad', 'Feche o caixa antes de reconfigurar.'); return; }
    S.setup = { mode: S.db.mode, step: 'cred', user: '', igrejaId: (S.term && S.term.igrejaId) || 'sede', lojaId: (S.term && S.term.lojaId) || 'sede', code: '', err: '', busy: false }; S.screen = 'setup'; render();
  },
  movePdv() {
    const p = S.pdvs.find(x => S.term && x.code === S.term.code); if (!p) return toast('warn', 'Configure o terminal primeiro.');
    p.inst = { maquina: 'CAIXA-LIVRARIA-02', ip: '192.168.0.41', desde: Date.now(), visto: 'agora' }; S.regOk = false; S.blockWhy = 'moved'; save();
    logSync('Registro', false, 'PDV ' + p.code + ' foi registrado em outra máquina (CAIXA-LIVRARIA-02, IP 192.168.0.41)'); toast('warn', 'Simulado: o PDV foi registrado em outra máquina.'); if (S.online && S.term && APP_SCREENS.includes(S.screen)) S.screen = 'blocked'; render();
  },
  toggleReg() { S.blockWhy = 'removed'; if (!S.regOk) { const p = S.pdvs.find(x => S.term && x.code === S.term.code); if (p && p.inst && p.inst.maquina !== MAQUINA) p.inst = { maquina: MAQUINA, ip: IP, desde: Date.now(), visto: 'agora' }; } S.regOk = !S.regOk; toast(S.regOk ? 'ok' : 'warn', S.regOk ? 'PDV cadastrado de novo no Alva Web.' : 'PDV removido do cadastro no Alva Web.'); if (!S.regOk && S.online && S.term && APP_SCREENS.includes(S.screen)) S.screen = 'blocked'; if (S.regOk && S.screen === 'blocked') S.screen = 'sale'; render(); },
  logout() { cmdRelease(); S.launchTo = 0; S.screen = 'login'; S.loginStep = 'cred'; S.pin = null; S.loginErr = ''; S.cart = []; resetDisc(); S.panel = 'cart'; S.pay = null; S.railOpen = false; render(); },
  go(v) { if (S.close && S.close.step === 'done' && v !== 'close') S.close = null; if (v !== 'exit') S.exitRes = null; S.screen = v; S.railOpen = false; closeModal(); render(); },
  cat(v) { S.cat = v; render(); }, add(v) { const it = items().find(x => x.id === v); if (it) addItem(it); },
  inc(v) { const l = S.cart.find(x => x.key === v); if (l) l.qty++; render(); },
  dec(v) { const l = S.cart.find(x => x.key === v); if (l) { l.qty--; if (l.qty <= 0) S.cart = S.cart.filter(x => x !== l); } if (!S.cart.length) resetDisc(); render(); },
  rm(v) { S.cart = S.cart.filter(x => x.key !== v); if (!S.cart.length) resetDisc(); render(); },
  clear() { if (S.payCtx) return; S.cart = []; resetDisc(); render(); },
  price(v) { S.priceEdit = v; render(); const e = $('#pe'); if (e) { e.focus(); e.select(); } },
  priceOk(v) { const l = S.cart.find(x => x.key === v), e = $('#pe'); if (l && e) { const n = num(e.value); if (n >= 0) l.price = n; } S.priceEdit = null; render(); },
  discount() { if (!S.cart.length) return; S.discOpen = !S.discOpen; render(); if (S.discOpen) { const e = $('#dv'); if (e) { e.focus(); e.select(); } } },
  dtype(v) { S.disc = { t: v, v: S.disc.v }; render(); const e = $('#dv'); if (e) { e.focus(); e.select(); } },
  dok() { S.discOpen = false; render(); if (discNeedsOk()) approveDiscount(() => { toast('ok', 'Desconto autorizado.'); render(); }); },
  dzero() { S.disc = { t: 'v', v: 0 }; S.discOk = ''; S.discOpen = false; render(); },
  railToggle() { S.railOpen = !S.railOpen; render(); },
  newSale() { S.panel = 'cart'; S.lastSale = null; render(); },
  payBack() { if (S.pay && S.pay.parts.length) { toast('warn', 'Já há pagamento registrado nesta venda. Termine o pagamento; se errou, conclua e cancele a venda inteira.'); return; } if (S.pay) S.pay.tok++; S.panel = 'cart'; S.pay = null; render(); },
  pay: openPay,
  method(v) { S.pay.method = v; renderPay(); },
  /* notas rápidas somam; o primeiro toque substitui o valor sugerido */
  quick(v) { const p = S.pay; p.recv = fmtN((p.typed ? num(p.recv) : 0) + +v); p.typed = true; renderPay(); },
  exact() { S.pay.recv = fmtN(payAmt()); S.pay.typed = false; renderPay(); },
  key(k) {
    const p = S.pay; let s = p.typed ? String(p.recv) : '';
    if (k === 'del') s = s.slice(0, -1);
    else if (k === ',') s = s.includes(',') ? s : (s || '0') + ',';
    else if (!/,\d\d$/.test(s) && s.length < 9) s += k;
    p.recv = s; p.typed = true; const r = $('#recv'); if (r) r.value = s; updPay();
  },
  partRm(v) { const p = S.pay; p.parts.splice(+v, 1); p.amt = fmtN(payRem()); p.recv = p.amt; p.typed = false; renderPay(); },
  giftSlip(v) {
    const s = S.sales.find(x => x.id === v);
    printText('cliente', 'Cupom de troca ' + s.no, 'CUPOM DE TROCA\n' + loja().nome + '\nVenda ' + s.no + ' · ' + dmy(s.at) + '\n--------------------------------\n' + s.lines.map(l => qtyTxt(l) + ' ' + l.name).join('\n') + '\n--------------------------------\nSem valores. Apresente no caixa para trocar.', 'Venda');
    toast('ok', 'Cupom de troca na fila de impressão.');
  },
  manualPix() { S.pay.manualPix = true; renderPay(); },
  pixBack() { S.pay.manualPix = false; renderPay(); },
  pixSim() { S.pay.pix.state = 'ok'; renderPay(); },
  pixLink() {
    const p = S.pay, e = ($('#pixmail').value || '').trim(); p.mail = e;
    if (!e) return toast('bad', 'Digite o e-mail do cliente.');
    if (!/^\S+@\S+\.\S+$/.test(e)) return toast('bad', 'E-mail inválido.');
    if (!S.online) return toast('warn', 'Sem internet: o link precisa do provedor.');
    p.pix.linkTo = maskMail(e); toast('ok', 'Link enviado para ' + p.pix.linkTo + '.'); renderPay();
  },
  forceSolta() { S.pay.forceSolta = true; renderPay(); },
  tipo(v) { S.pay.tipo = v; renderPay(); },
  cloudSend: startCloud, cloudSim(v) { cloudResult(v); }, cloudCancel() { S.pay.tok++; S.pay.cloud = { state: 'idle' }; renderPay(); },
  payOk() { if (canConfirm()) addPart(); },
  amtRest() { S.pay.amt = fmtN(payRem()); if (S.pay.method === 'cash') S.pay.recv = fmtN(payRem()); renderPay(); },
  vval() { const e = $('#vcode'); validateVoucher(e ? e.value : S.vTry); },
  vrm() { S.voucher = null; S.vErr = ''; S.vTry = ''; render(); },
  toggleDrift() { S.protoDrift = !S.protoDrift; if (S.online) clockCheck(true); else toast('warn', 'Sem internet: o relógio só é conferido com conexão.'); render(); },
  receipt(v) { openReceipt(v, false); }, openSale(v) { openSale(v); }, cancelAsk,
  cancelDo(v) {
    const s = S.sales.find(x => x.id === v), why = $('#why').value.trim(); if (!why) return toast('bad', 'Escreva o motivo do cancelamento.');
    askManager('Cancelar a venda ' + s.no + ' de ' + brl(s.total) + '.', () => {
      s.canc = { at: Date.now(), why, sent: S.online }; if (s.nf) s.nf.status = 'cancelada';
      s.lines.forEach(l => { const it = items().find(x => x.id === l.id); if (it && it.stock != null) it.stock += l.qty; });
      S.db.orders.forEach(o => { if (o.saleId === s.id && o.status !== 'entregue') o.cancel = true; });
      logApproval('Venda cancelada', s.no + ' · ' + brl(s.total)); save(); render();
      toast('ok', 'Venda cancelada.' + ((s.pays || []).some(p => p.method === 'Cartão' && p.via === 'Maquininha solta') ? ' Estorne o cartão na maquininha.' : ''));
    });
  },
  filter(v) { S.filter = v; render(); },
  printSale(v) { const j = printReceipt(S.sales.find(x => x.id === v)); toast(j.status === 'failed' ? 'bad' : 'ok', j.status === 'failed' ? 'Nenhuma impressora para o comprovante.' : 'Na fila de ' + pname(j.printerId) + '.'); },
  mailSale(v) { const s = S.sales.find(x => x.id === v), e = ($('#rmail').value || '').trim(); if (!/^\S+@\S+\.\S+$/.test(e)) return toast('bad', 'E-mail inválido.'); s.emailTo = e; s.emailSent = S.online; save(); toast(S.online ? 'ok' : 'warn', S.online ? 'Comprovante enviado para ' + e + '.' : 'Sem internet: o e-mail sai quando a conexão voltar.'); if (S.panel === 'done') render(); else openReceipt(v, false); },
  newProd() { editProd(''); }, editProd(v) { editProd(v); },
  saveProd(v) {
    const name = $('#pn').value.trim(), code = $('#pc').value.trim(), price = num($('#pp').value), stock = parseInt($('#ps').value, 10) || 0;
    if (!name) return toast('bad', 'Informe o nome.');
    if (code && !/^\d{6,14}$/.test(code)) return toast('bad', 'O código tem de 6 a 14 números.');
    if (code && items().some(i => i.code === code && i.id !== v)) return toast('bad', 'Já existe um produto com esse código.');
    const more = { name, code, cat: $('#pk').value, price, stock: $('#ps').value.trim() === '' ? null : stock, unit: $('#pu').value, prep: $('#pr').value };
    if (v) Object.assign(items().find(x => x.id === v), more);
    else items().push(Object.assign({ id: code || 'n' + Date.now() }, more));
    save(); closeModal(); render(); toast('ok', 'Produto salvo no cadastro da loja.');
  },
  maqPick(v) { S.cfg.maq = v; const mq = S.maqs.find(x => x.code === v); S.cfg.mach = mq ? mq.tipo : 'none'; untest('maq'); syncMaqUse(); save(); render(); },

  newCat() { editCat(); },
  saveCat() {
    const n = ($('#cn').value || '').trim(), cs = CATS[S.lojaId] || (CATS[S.lojaId] = []);
    if (n.length < 2) return toast('bad', 'Informe o nome da categoria.');
    if (cs.some(c => c.toLowerCase() === n.toLowerCase())) return toast('bad', 'Já existe uma categoria com esse nome.');
    cs.push(n); closeModal(); render(); toast('ok', 'Categoria criada no cadastro da loja.');
  },
  newVou() { editVou(); },
  saveVou() {
    const lj = S.lojaId, code = ($('#vk').value || '').trim().toUpperCase().replace(/\s+/g, ''), nome = ($('#vn').value || '').trim(), tipo = $('#vt').value, valor = num($('#vv').value), dias = parseInt($('#vd').value, 10), lim = ($('#vl').value || '').trim() ? parseInt($('#vl').value, 10) : null;
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return toast('bad', 'O código tem de 3 a 20 letras ou números, sem espaço.');
    if ((VOUCHERS[lj] || []).some(v => v.code === code)) return toast('bad', 'Já existe um cupom com esse código.');
    if (!nome) return toast('bad', 'Informe a campanha.');
    if (!(valor > 0) || (tipo === 'p' && valor > 100)) return toast('bad', tipo === 'p' ? 'O percentual vai de 1 a 100.' : 'Informe o valor do desconto.');
    if (!(dias > 0)) return toast('bad', 'Informe por quantos dias vale.');
    if (lim !== null && !(lim > 0)) return toast('bad', 'O limite de usos tem de ser maior que zero.');
    (VOUCHERS[lj] || (VOUCHERS[lj] = [])).push({ code, nome, tipo, valor, dias, ativo: true, limite: lim, usos: 0 });
    S.vouchers[lj] = vouchersBaixados(lj); S.vAt = Date.now(); logSync('Cupons', true, 'Cupom ' + code + ' criado neste PDV e baixado'); save(); closeModal(); render(); toast('ok', 'Cupom ' + code + ' criado.');
  },
  catGo(v) { S.pcat = v; S.pq = ''; S.screen = 'products'; render(); },

  toggleTpl() { S.protoTpl = !S.protoTpl; toast('warn', S.protoTpl ? 'No Alva, o modelo do comprovante foi alterado. O PDV pega na próxima sincronização.' : 'No Alva, o modelo voltou ao padrão.'); render(); },
  toggleUpd() { S.protoUpd = S.protoUpd === 'none' ? 'opt' : S.protoUpd === 'opt' ? 'must' : 'none'; render(); },
  updCheck() { toast('ok', 'Verificando…'); setTimeout(() => { S.updCheck = Date.now(); logSync('Atualização', true, S.protoUpd === 'none' ? 'Versão ' + S.ver + ': já é a mais recente' : 'Versão ' + APP_NEW + ' disponível' + (S.protoUpd === 'must' ? ' (obrigatória até 12/11)' : '')); save(); render(); }, 700); },
  updInstall() { if (pending()) return toast('warn', 'Envie as vendas guardadas antes de instalar.'); toast('ok', 'Instalando a versão ' + APP_NEW + '… o PDV vai reiniciar.'); setTimeout(() => { S.ver = APP_NEW; S.protoUpd = 'none'; S.updCheck = Date.now(); logSync('Atualização', true, 'PDV atualizado para a versão ' + APP_NEW); save(); render(); }, 1200); },
  syncNow() { S.afterSync = ['synclog', 'vouchers', 'cats'].includes(S.screen) ? S.screen : 'config'; S.screen = 'sync'; render(); },
  sendNow() { sendPending(); },
  checkNow() { syncTick(true); }
};
function scan(code) {
  if (S.locked) return toast('warn', 'O caixa está bloqueado. Entre com o PIN.');
  if (leitorRead(code)) return;
  S.lastScan = code;
  if (['login', 'setup', 'sync', 'blocked'].includes(S.screen)) return toast('warn', 'Entre no caixa primeiro.');
  if (S.modal) { const f = $('#cmdn') || $('#scantest'); if (f) { f.value = code; f.focus(); } else toast('warn', 'Feche a janela para usar o leitor.'); return; }
  const n = /^CMD/i.test(code) ? cmdNum(code) : 0;
  if (S.screen === 'exit') return exitCheck(code);
  if (S.db.mode === 'print') return toast('ok', 'O leitor leu ' + code + '.');
  if (n) return cmdRead(n);
  if (S.screen === 'equip') return toast('ok', 'O leitor leu ' + code + '.');
  if (S.screen !== 'sale') { S.screen = 'sale'; render(); }
  handleCode(code);
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t) return;
  const f = A[t.dataset.a]; if (f) f(t.dataset.v, e);
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'scanSel') S.scanSel = e.target.value;
  else if (id === 'code') { S.q = e.target.value; S.hi = 0; const g = $('#plist'); if (g) g.innerHTML = listHTML(); }
  else if (id === 'stIg') { const ig = IGREJAS.find(x => x.id === e.target.value); S.setup.igrejaId = ig.id; S.setup.lojaId = ig.lojas[0]; render(); }
  else if (id === 'stLj') { S.setup.lojaId = e.target.value; }
  else if (id === 'dv') { S.disc.v = Math.max(0, num(e.target.value)); updTotals(); }
  else if (id === 'recv') { S.pay.recv = e.target.value; updPay(); }
  else if (id === 'pamt') { S.pay.amt = e.target.value; updPay(); }
  else if (id === 'vcode') { S.vTry = e.target.value; if (S.vErr) { S.vErr = ''; const er = $('.verr'); if (er) er.remove(); } autoVoucher(e.target.value); }
  else if (id === 'pixwhy') { S.pay.pix.why = e.target.value; updPay(); }
  else if (id === 'pixmail') { S.pay.mail = e.target.value; }
  else if (id === 'pin' || id === 'pin1' || id === 'pin2') { const v = e.target.value.replace(/\D/g, '').slice(0, PIN_LEN); e.target.value = v; pinSt()[{ pin: 'val', pin1: 'n1', pin2: 'n2' }[id]] = v; }
  else if (id === 'em' && S.screen !== 'setup') pinSt().em = e.target.value;
  else if (id === 'why') { const n = e.target.value.length, c = $('#whyn'), b = $('#cancelok'); if (c) c.textContent = 'Obrigatório · ' + n + ' de ' + MOTIVO_MAX + ' caracteres'; if (b) b.disabled = !e.target.value.trim(); }
  else if (id === 'parc') { S.pay.parc = parseInt(e.target.value, 10); }
  else if (id === 'pq') { S.pq = e.target.value; const b = $('.tbl tbody'); render(); const x = $('#pq'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }
  else if (id === 'cq' || id === 'vq') { if (id === 'cq') S.cq = e.target.value; else S.vq = e.target.value; render(); const x = $('#' + id); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }
  else if (id === 'pcat') { S.pcat = e.target.value; render(); }
  else if (id === 'mobs') S.mont.obs = e.target.value;
  else if (id === 'pval') { S.peso.val = e.target.value; const it = items().find(x => x.id === S.peso.id), w = pesoValor(); $('#pesoconta').textContent = kgTxt(w) + ' × ' + brl(it.price); $('#pesototal').textContent = brl(round2(w * it.price)); $('#pesook').disabled = !pesoOk(); }
  else if (id === 'fundo') S.fundo = e.target.value;
  else if (id === 'clwhy') S.close.why = e.target.value;
  else if (id === 'clkeep') S.close.keep = e.target.value;
  else if (id === 'clcard') { S.close.card = e.target.value; $('#carddiff').innerHTML = cardDiff(); }
  else if (e.target.classList.contains('nota')) { e.target.value = e.target.value.replace(/\D/g, ''); S.close.counts[e.target.dataset.n] = e.target.value; $('#contado').textContent = brl(contado(S.close.counts)); }
  else if (id === 'retwhy') S.ret.why = e.target.value;
  else if (id === 'cpf') S.pay.cpf = e.target.value;
  else if (id === 'cpf0') S.cartCpf = e.target.value;
  else if (id === 'chama') S.pay.nome = e.target.value;
  else if (id === 'cmdall') $$('.cmdsel').forEach(c => { c.checked = e.target.checked; });
  else if (id === 'aq' || id === 'hq') { if (id === 'aq') S.aq = e.target.value; else S.hq = e.target.value; render(); const x = $('#' + id); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }

  else if (id === 'head') { S.cfg.head = e.target.value; save(); } else if (id === 'foot') { S.cfg.foot = e.target.value; save(); } 
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cat0') { S.cfg.cat0 = t.value; S.cat = t.value; save(); }
  if (t.dataset.model) { const p = prnById(t.dataset.model); p.model = t.value; p.media = MODELS[p.model].media[0]; p.kinds = MODELS[p.model].kinds.slice(); p.tested = null; delete S.tests[p.id]; fixDefaults(); save(); render(); }
  else if (t.dataset.media) { const p = prnById(t.dataset.media); p.media = t.value; p.tested = null; delete S.tests[p.id]; save(); render(); }
  else if (t.id === 'labm') { S.lab.media = t.value; render(); }
  else if (t.id === 'lablong') { S.lab.long = t.checked; render(); }
  else if (t.id === 'labprod') { S.lab.prod = t.value; render(); }
  if (e.target.id === 'recv' && S.pay) S.pay.typed = true;
  if (e.target.id === 'pamt' && S.pay) { const a = payAmt(); S.pay.amt = fmtN(a); if (S.pay.method === 'cash') S.pay.recv = fmtN(a); const b = $('#paybody'); if (b) b.innerHTML = payBody(); updPay(); }
});
document.addEventListener('keydown', e => {
  const tg = e.target, inInput = tg && (tg.tagName === 'INPUT' || tg.tagName === 'SELECT' || tg.tagName === 'TEXTAREA');
  if (e.key === 'Enter' && (S.locked || S.screen === 'login') && ['pin', 'pin1', 'pin2', 'em', 'pw'].includes(tg.id)) {
    e.preventDefault(); if (tg.id === 'pin') A.pinOk(); else if (tg.id === 'pin1') $('#pin2').focus(); else if (tg.id === 'pin2') A.pinCreate(); else A.login(); return;
  }
  if (S.locked) return; /* bloqueado: nenhum atalho funciona */
  if (e.key === 'Enter' && S.modal && inInput && tg.id !== 'why' && tg.id !== 'scantest') { const b = $('#modal footer .btn.pri, #modal footer .btn.ok'); if (b) { e.preventDefault(); if (!b.disabled) b.click(); return; } }
  if (e.key === 'Enter' && ['cmdq', 'exitq', 'retq', 'fundo'].includes(tg.id)) { e.preventDefault(); A[{ cmdq: 'cmdGo', exitq: 'exitCheck', retq: 'retFind', fundo: 'cashOpenDo' }[tg.id]](); return; }
  if (e.key === 'Escape') {
    if (S.modal) closeModal(); else if (S.railOpen) A.railToggle(); else if (S.screen === 'sale') { if (S.panel === 'pay') A.payBack(); else if (S.panel === 'done') A.newSale(); else if (S.priceEdit) { S.priceEdit = null; render(); } else if (S.discOpen) A.dok(); else if (S.cart.length) A.clear(); }
    return;
  }
  if (tg.id === 'code' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const n = filtered().length; S.hi = Math.max(0, Math.min(n - 1, S.hi + (e.key === 'ArrowDown' ? 1 : -1))); const pl = $('#plist'); if (pl) pl.innerHTML = listHTML(); const h = $('.prod.hi'); if (h) h.scrollIntoView({ block: 'nearest' }); return; }
  if (e.key === 'Enter') {
    if (tg.id === 'pe') { e.preventDefault(); A.priceOk(S.priceEdit); return; }
    if (tg.id === 'dv') { e.preventDefault(); A.dok(); return; }
    if (tg.id === 'vcode') { e.preventDefault(); A.vval(); return; }
    if (tg.id === 'pamt') { e.preventDefault(); tg.blur(); return; }
    if (S.screen === 'sale' && S.panel === 'done' && (!inInput || (tg.id === 'code' && !tg.value.trim()))) { e.preventDefault(); A.newSale(); return; }
    if (tg.id === 'code') { e.preventDefault(); handleCode(tg.value); return; }
    if (tg.id === 'scantest') { e.preventDefault(); const v = tg.value.trim(); if (v) leitorRead(v); tg.value = ''; return; }
    if (S.screen === 'sale' && S.panel === 'pay' && $('#payok') && (!inInput || tg.id === 'recv')) { e.preventDefault(); A.payOk(); return; }
    if (S.modal && !inInput && $('#modal .btn.ok')) { e.preventDefault(); closeModal(); return; }
  }
  if (S.db.mode === 'print' && /^F(1|2|3|4|5|6|8|9|10)$/.test(e.key)) return;
  const fk = { F3: () => S.screen === 'sale' && repeatLast(), F9: () => S.screen === 'sale' && S.panel === 'cart' && (S.cart.length ? holdAsk() : holdListOpen()), F1: () => A.go('sale'), F2: () => { A.go('sale'); setTimeout(focusCode, 0); }, F4: () => S.screen === 'sale' && S.panel === 'cart' && A.discount(), F5: () => A.go('sales'), F6: () => A.go('products'), F7: () => A.go('config'), F8: () => S.screen === 'sale' && S.panel === 'cart' && S.cart.length && !S.payCtx ? A.cmdLaunchAsk() : A.go('comandas'), F10: () => S.screen === 'sale' && !S.modal && (S.panel === 'pay' ? A.payOk() : S.panel === 'cart' && openPay()) };
  if (fk[e.key] && !['login', 'sync', 'setup', 'blocked'].includes(S.screen)) { e.preventDefault(); if (!S.modal || e.key === 'F10') fk[e.key](); return; }
  if (S.screen === 'sale' && S.panel === 'pay' && !S.modal && !inInput && ['1', '2', '3'].includes(e.key)) { S.pay.method = ['cash', 'pix', 'card'][+e.key - 1]; renderPay(); return; }
  /* leitor: letras e números fora de um campo caem no campo de código */
  if (S.screen === 'sale' && !S.modal && S.panel !== 'pay' && !inInput && /^[0-9a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey) { const c = $('#code'); if (c) c.focus(); }
});
document.getElementById('proto').addEventListener('keydown', e => { const f = A[e.target.dataset.a]; if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sw') && f) { e.preventDefault(); f(); } });


/* caixa parado: depois de IDLE_MIN sem uso, bloqueia (quem está usando não é interrompido) */
['pointerdown', 'pointermove', 'keydown', 'input', 'wheel'].forEach(ev => document.addEventListener(ev, () => { lastAct = Date.now(); }, true));
setInterval(() => { if (Date.now() - lastAct >= IDLE_MIN * 60000) lockNow(); }, 1000);

/* relógio do processo de sincronização */
setInterval(() => { const el = $('#nextin'); const left = Math.max(0, Math.round((S.nextAt - Date.now()) / 1000)); if (el) el.textContent = left + ' s'; if (Date.now() >= S.nextAt) syncTick(); }, 1000);
