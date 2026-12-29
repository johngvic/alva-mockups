/* Menu da demonstração (telas numeradas), botões de teste, eventos e início. */

/* prepara um estado de exemplo e abre a tela */
function demoCart() {
  newSession(); S.eat = 'aqui';
  addLine(item('cafe'), 7, ['Tamanho M (250 ml)'], { tamCafe: ['m'] }, '', 1);
  addLine(item('xsalada'), 22, ['Bacon'], { addX: ['bacon'] }, 'Sem cebola', 1);
}
function demoPay(screen) { return () => { demoCart(); S.pay = { ctx: 'pedido', total: cartTotal(), back: 'review', method: screen === 'pix' ? 'Pix' : 'Cartão' }; go(screen); }; }
function reset(screen, fn) { return () => { newSession(); if (fn) fn(); go(screen); }; }
/* as telas de demonstração partem de um totem em funcionamento */
function healthy() { DB.printers.forEach(p => { p.state = 'ready'; p.paused = false; }); DB.online = true; DB.paper = true; DB.paused = false; DB.manha = false; save(); }
const demoTabs = () => { ['015', '027'].forEach(id => { const t = DB.tabs[id]; if (t.status !== 'aberta' || !t.items.length) DB.tabs[id] = SEED().tabs[id]; }); save(); };

const NAV = [
  ['Começo', [
    ['Começo, com as portas', reset('home')],
    ['Modo acessível', () => { newSession(); S.reach = true; go('home'); accessBox(); }]
  ]],
  ['Pedido', [
    ['Cardápio', reset('menu')],
    ['Montar item', reset('item', () => { S.build = { id: 'xsalada', step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null }; })],
    ['Montar combo (passos)', reset('item', () => { S.build = { id: 'combo', step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null }; })],
    ['Sugestão de venda', reset('suggest', () => { addLine(item('capp'), 10, [], {}, '', 1); S.suggested = true; })],
    ['Conferir o pedido', () => { demoCart(); go('review'); }],
    ['Comer aqui ou levar', () => { demoCart(); go('where'); }],
    ['Teclado (CPF, com pular)', () => { demoCart(); go('review'); A.cpf(); }],
    ['Pagar: escolher', demoPay('pay')],
    ['Maquininha', demoPay('machine')],
    ['Pix', demoPay('pix')],
    ['Pagamento recusado', demoPay('declined')],
    ['Sem resposta da maquininha', demoPay('noreply')],
    ['Pix expirou', demoPay('pixExpired')],
    ['Cobrou e o totem desligou', demoPay('recover')],
    ['Pagar no caixa', () => { demoCart(); S.counterCode = 'C-160'; go('counter'); }],
    ['Senha e comprovante', reset('done')],
    ['Acompanhar no celular', reset('track')]
  ]],
  ['Comanda', [
    ['Ler a comanda', reset('tabRead', () => { demoTabs(); S.mode = 'comanda'; })],
    ['Confirmar a comanda', reset('tabConfirm', () => { demoTabs(); S.mode = 'comanda'; S.tabIds = ['015']; })],
    ['Conta (juntar)', reset('bill', () => { demoTabs(); S.mode = 'comanda'; S.tabIds = ['015']; })],
    ['Dividir a conta', reset('split', () => { demoTabs(); S.mode = 'comanda'; S.tabIds = ['015', '027']; })],
    ['Comanda paga, com saída', reset('tabPaid')],
    ['Comanda já paga', reset('tabProblem')],
    ['Comanda em uso', () => { newSession(); S.mode = 'comanda'; S.tabMsg = { tone: 'warn', icon: 'clock', t: 'Esta comanda está sendo paga', s: 'Ela está em uso em outro aparelho (Caixa 1). Aguarde.' }; go('tabProblem'); }],
    ['Comanda perdida', () => { newSession(); S.mode = 'comanda'; S.tabMsg = { tone: 'bad', icon: 'x', t: 'Comanda 066', s: 'Não podemos usar esta comanda aqui. Procure o caixa.' }; go('tabProblem'); }],
    ['Conferir a saída (porta)', reset('exit', () => { S.exitRes = null; })],
    ['Pedir na comanda (porta opcional)', () => { newSession(); S.mode = 'lancar'; go('menu'); }]
  ]],
  ['Balança', [
    ['Escolher o que pesar', reset('weighPick', () => { S.mode = 'peso'; })],
    ['Pesar', () => { newSession(); startWeigh('comida'); }],
    ['Peso certo: lançar ou pagar', () => { newSession(); startWeigh('comida'); A.plate('0.832'); }],
    ['Lançado na comanda', reset('posted', () => { S.mode = 'peso'; S.weigh = { id: 'comida', state: 'stable', gross: 0.832, drink: null, done: true }; S.last = { tipo: 'lancPeso', id: '015', total: 27.07, desc: 'Comida no quilo · 0,452 kg' }; })],
    ['Balança sem conexão', reset('scaleLost', () => { S.mode = 'peso'; S.weigh = { id: 'comida', state: 'wait', gross: 0, drink: null, done: false }; })]
  ]],
  ['Mercadinho', [['Ler produtos', () => A.doorScan()]]],
  ['Avisos', [
    ['"Ainda está aí?"', () => { newSession(); go('home'); A.still(); }],
    ['Fora de serviço: pausado', reset('paused')],
    ['Fora do horário', reset('closed')],
    ['Sem papel', reset('nopaper')],
    ['Sem internet', () => { demoCart(); go('offline'); }],
    ['Atualizando', reset('updating')],
    ['Chamar atendente', () => { newSession(); go('menu'); A.help(); }]
  ]],
  ['Atendente', [
    ['Senha do atendente', () => { newSession(); A.atendente(); }],
    ...STABS.map(([k, t]) => [t, reset('staff', () => { S.stab = k; S.test = null; S.readTest = null; })])
  ]],
  ['Fora do totem', [
    ['Fila de preparo', reset('kitchen')],
    ['Painel de senhas (TV)', reset('board')],
    ['Cardápio no celular', reset('phoneMenu')],
    ['QR para imprimir', reset('qrprint')],
    ['Cardápio na TV', reset('tvmenu', () => { S.page = 0; })]
  ]]
];
const DEMOS = NAV.flatMap(g => g[1]);

function navHtml() {
  let n = 0;
  return `<div class="nhead"><b>Alva Totem</b><small>Apelido provisório: ${APELIDO} · dados fictícios</small></div>` +
    NAV.map(([g, l]) => `<h4>${g}</h4>` + l.map(([t]) => { const i = n++; return `<button data-a="demo" data-v="${i}" ${S.demo === i ? 'aria-current="true"' : ''}><i>${i + 1}</i>${esc(t)}</button>`; }).join('')).join('') +
    `<button class="reset" data-a="resetAll">Recomeçar a demonstração</button>`;
}
function testsHtml() {
  const sc = SC[S.screen], own = sc && sc.tests ? sc.tests() : [];
  const b = ([t, a, v]) => `<button data-a="${a}"${v != null ? ` data-v="${v}"` : ''}>${t}</button>`;
  return `<h4>Nesta tela</h4>${own.map(b).join('') || '<p>Sem simulação própria.</p>'}
    <h4>Aparelho</h4>${[[DB.online ? 'Cair a internet' : 'Voltar a internet', 'tNet'], [DB.paper ? 'Acabar o papel' : 'Repor o papel', 'tPaper'], [DB.fiscal ? 'Nota fiscal falhar' : 'Nota fiscal normal', 'tFiscal'], ['Ficar parado (inatividade)', 'still']].map(b).join('')}
    <p>O leitor é um teclado: digite um código ou o número da comanda e tecle Enter.</p>`;
}
function renderChrome() {
  const nav = $('#nav'), top = nav.scrollTop;
  nav.innerHTML = navHtml(); nav.scrollTop = top;
  nav.classList.toggle('open', S.drawer === 'nav');
  $('#tests').innerHTML = testsHtml();
  $('#tests').classList.toggle('open', S.drawer === 'tests');
}
A.drawer = v => { S.drawer = S.drawer === v ? '' : v; renderChrome(); };
A.demo = i => { S.demo = Number(i); S.drawer = ''; S.reach = false; S.weighWide = false; S.exitRes = null; S.trackPaper = false; healthy(); DEMOS[S.demo][1](); renderChrome(); };
A.resetAll = () => { DB = SEED(); save(); newSession(); S.reach = S.big = S.hc = S.voice = false; S.demo = null; S.drawer = ''; go('home'); toast('Demonstração recomeçada.', 'ok'); };

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  if (holdFired) { holdFired = false; return; }
  const b = e.target.closest ? e.target.closest('[data-a]') : null;
  S.idleAt = Date.now(); buf = '';
  if (!b) { if (S.drawer && !(e.target.closest && e.target.closest('.nav,.tests'))) { S.drawer = ''; renderChrome(); } return; }
  if (b.disabled) return;
  const fn = A[b.dataset.a];
  if (!fn) return;
  if (S.drawer && b.dataset.a !== 'drawer' && b.dataset.a !== 'demo') S.drawer = '';
  fn(b.dataset.v, b);
});
/* segurar o logo por 2 segundos abre a área do atendente */
let holdT = null, holdFired = false;
const holdEnd = () => { clearTimeout(holdT); holdT = null; downAt = null; };
document.addEventListener('pointerdown', e => {
  S.idleAt = Date.now(); holdFired = false;
  const h = e.target.closest ? e.target.closest('[data-hold]') : null;
  if (h) holdT = setTimeout(() => { holdFired = true; A[h.dataset.hold](); }, 1800);
  /* segurar uma imagem mostra ela ampliada */
  const z = e.target.closest ? e.target.closest('[data-zoom]') : null;
  if (z) { downAt = [e.clientX, e.clientY]; holdT = setTimeout(() => { holdFired = true; A.zoom(z.dataset.zoom); }, 480); }
});
let downAt = null;
document.addEventListener('pointermove', e => { if (downAt && holdT && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 14) holdEnd(); });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-zoom],[data-hold]')) e.preventDefault(); });
document.addEventListener('pointerup', holdEnd);
document.addEventListener('pointercancel', holdEnd);
/* leitor de código de barras e teclado físico */
let buf = '';
document.addEventListener('keydown', e => {
  S.idleAt = Date.now();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (S.screen === 'kb' && S.kb) {
    if (e.key === 'Enter') { e.preventDefault(); A.kbOk(); }
    else if (e.key === 'Backspace') { e.preventDefault(); A.key('⌫'); }
    else if (e.key.length === 1 && (!S.kb.num || /\d/.test(e.key) || (S.kb.ip && e.key === '.'))) { e.preventDefault(); A.key(S.kb.mail ? e.key : e.key.toUpperCase()); }
    return;
  }
  if (/^\d$/.test(e.key)) { buf += e.key; return; }
  if (e.key === 'Escape') { ovClose(); buf = ''; return; }
  if (e.key !== 'Enter' || !buf) return;
  e.preventDefault(); const code = buf; buf = '';
  if (S.screen === 'staff') A.scanTest(code.length <= 3 ? pad(code, 3) : code);
  else if (S.screen === 'exit') A.checkExit(code.length === 4 ? 'S-' + code : code);
  else if (!DB.cfg.reader) toast('O leitor está desligado.', 'warn');
  else if (S.screen === 'home' && (DB.paused || !DB.online || !DB.paper || !DB.cfg.doors[code.length <= 3 ? 'comanda' : 'ler'])) return;
  else if (code.length <= 3 && ['tabRead', 'tabConfirm', 'bill', 'home'].includes(S.screen)) { if (S.screen === 'home') { newSession(); S.mode = 'comanda'; } A.readTab(code); }
  else if (['menu', 'scan'].includes(S.screen)) A.scanCode(code);
  else if (S.screen === 'home') { A.doorScan(); A.scanCode(code); }
});

/* ---------- início ---------- */
setInterval(idleTick, 1000);
setInterval(printTick, 500);
/* outra aba do mesmo navegador atualiza a fila e os painéis */
window.addEventListener('storage', e => { if (e.key !== KEY) return; DB = loadDB(); if (SC[S.screen].kind === 'board') render(); });
const startAt = (location.hash || '').slice(1) || 'home';
/* o endereço mostra só a pasta, sem index.html nem #tela (aberto como arquivo, fica como está) */
if (location.protocol.startsWith('http')) { try { history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.search); } catch (e) { /* ok */ } }
/* se existir fotos/<id>.jpg, a foto entra no lugar da ilustração */
let photoT = null;
PHOTO_IDS.forEach(id => { const img = new Image(); img.onload = () => { HAS_PHOTO[id] = true; clearTimeout(photoT); photoT = setTimeout(() => render(), 60); }; img.src = photoSrc(id); });
go(startAt);
