/* Alva PDV V2 · só do protótipo: faixa de demonstração, dados de exemplo, lista numerada de telas
   e a partida do programa (é o último script a carregar). */

const item = name => items().find(i => i.name === name);
const demoLine = (name, qty, x) => {
  const it = item(name), o = x || {}, price = round2(it.price + (o.delta || 0));
  return { key: newKey(), id: it.id, code: it.code, name: it.name, qty, price, base: price, unit: it.unit || 'un', prep: it.prep || '', opts: o.opts || [], sel: o.sel, obs: o.obs || '', manualW: false };
};
const linesTotal = l => round2(l.reduce((a, x) => a + lineSum(x), 0));

function demoSale(lines, method, minutesAgo, extra) {
  const at = Date.now() - minutesAgo * 60000, total = linesTotal(lines), e = extra || {};
  const pay = method === 'Dinheiro' ? { method, amount: total, recv: total, troco: 0 } : method === 'Pix' ? { method, amount: total, manual: false, why: '' }
    : { method, amount: total, via: 'Maquininha solta', tipo: 'Débito', parc: 1, maq: S.cfg.maq, maqNome: (S.maqs.find(m => m.code === S.cfg.maq) || {}).nome };
  S.seq++; const n = ++S.db.nfSeq;
  return Object.assign({ id: 'v' + at + '-' + S.seq, no: termCode() + '-' + pad(S.seq, 6), term: termCode(), sess: S.db.cash && S.db.cash.id, at, atSrv: at, loja: S.lojaId, lines, sub: total, vd: 0, voucher: null, disc: 0, total, pays: [pay], pay, divs: [], sent: true, email: '',
    nf: { num: n, serie: 1, status: 'emitida', cpf: '', chave: ('35261212345678000190' + '65001' + pad(n, 9) + '0000000000').slice(0, 44), at, msg: '' } }, e);
}
function demoCash() {
  S.db.cash = { id: 'cx' + Date.now(), by: S.user || 'Operador Demo', at: Date.now() - 3 * 36e5, fundo: 100, moves: [{ type: 'sangria', v: 50, why: 'Levar ao cofre', at: Date.now() - 36e5 }] };
}
function seedDemo() {
  if (S.db.seeded) return;
  S.db.seeded = true;
  if (!S.db.cash) demoCash();
  ['epson', 'elgin', 'ql800'].forEach(k => { if (!S.db.printers.some(p => p.key === k)) newPrinter(FOUND.find(f => f.key === k)); });
  S.db.printers[0].tested = Date.now() - 2 * 36e5;
  S.cfg.tested = Object.assign({ leitor: Date.now() - 2 * 36e5 }, S.cfg.tested || {});

  const s1 = demoSale([demoLine('Cappuccino', 2), demoLine('Pão de queijo', 3)], 'Dinheiro', 150);
  const s2 = demoSale([demoLine('Combo lanche e refri', 1, { opts: ['X-salada', 'Bacon +4,00', 'Guaraná'], delta: 4 })], 'Cartão', 110);
  const s3 = demoSale([demoLine('Livro devocional', 1), demoLine('Café coado', 1, { opts: ['M +2,00'], delta: 2 })], 'Pix', 75);
  const s4 = demoSale([demoLine('Coxinha', 2), demoLine('Refrigerante lata', 2)], 'Dinheiro', 60);
  s4.canc = { at: Date.now() - 58 * 60000, why: 'Cliente desistiu', sent: true }; s4.nf.status = 'cancelada';
  const s5 = demoSale([demoLine('Caneca', 1)], 'Cartão', 35);
  s5.nf.status = 'erro'; s5.nf.msg = NF_ERRO;
  const s6 = demoSale([demoLine('Cappuccino', 1), demoLine('Coxinha', 1)], 'Pix', 5);
  S.sales = [s6, s5, s4, s3, s2, s1].concat(S.sales);

  const com = (n, name, min, lines, more) => { S.db.comandas[n] = Object.assign({ n, name, opened: Date.now() - min * 60000, status: 'aberta', items: lines.map(l => Object.assign(l, { at: Date.now() - min * 60000, where: 'Caixa' })) }, more || {}); };
  com(7, '', 25, [demoLine('Cappuccino', 2), demoLine('Pão de queijo', 2)]);
  com(12, 'Ana', 40, [demoLine('X-salada', 1, { opts: ['Ovo +3,00'], delta: 3 }), demoLine('Suco natural', 2), demoLine('Comida no quilo', 0.482)]);
  com(21, 'Mesa da janela', 55, [demoLine('Café coado', 2, { opts: ['P'] })], { parcial: true });
  S.db.exits.unshift({ code: 'S003-4821', comanda: 3, total: 32, at: Date.now() - 12 * 60000, used: 0 });
  S.db.held.unshift({ id: 'h1', at: Date.now() - 6 * 60000, label: 'Senhor de camisa azul', cart: [demoLine('Camiseta', 1, { opts: ['G'] })], disc: { t: 'v', v: 0 }, voucher: null });

  const ord = (lines, origin, nome, status, min) => { const o = makeOrder(lines, origin, nome, true); Object.assign(o, { status, at: Date.now() - min * 60000 }); return o; };
  ord([demoLine('X-salada', 1, { opts: ['Bacon +4,00'], delta: 4, obs: 'sem tomate' })], 'Comanda 012', 'Ana', 'preparo', 7);
  ord([demoLine('Combo lanche e refri', 1, { opts: ['X-salada', 'Cola'] })], 'Totem 1', 'Davi', 'novo', 2);
  ord([demoLine('Cappuccino', 2), demoLine('Pão de queijo', 2)], 'Comanda 007', '', 'pronto', 11);
  S.db.charges.push({ who: 'Totem 1', v: 18, at: Date.now() - 20 * 60000, why: 'A maquininha não respondeu' });
  S.db.sold[soldKey('7894000300039')] = { volta: 'Volta amanhã', at: Date.now() };

  const job = (kind, title, text, origin, min, failed) => {
    const j = printText(kind, title, text, origin), at = Date.now() - min * 60000, p = prnById(j.printerId);
    Object.assign(j, failed ? { status: 'failed', tries: 3, at, doneAt: at, attempts: [1, 2, 3].map(() => ({ at, ok: false, printer: p.name, why: 'Sem papel' })) }
      : { status: 'printed', tries: 1, at, doneAt: at, attempts: [{ at, ok: true, printer: p.name, why: '' }] });
  };
  job('cliente', 'Comprovante ' + s1.no, rcpFormat(RECEIPT_DEFAULT, s1, 48), 'Venda', 150);
  job('expedicao', 'Senha A-040', '        SUA SENHA\n\n          A-040', 'Preparo', 75);
  job('cozinha', 'Cozinha A-041', 'COZINHA · SENHA A-041\n1x X-salada\n   OBS: sem tomate', 'Preparo', 7, true);
  job('cliente', 'Comprovante ' + s6.no, rcpFormat(RECEIPT_DEFAULT, s6, 48), 'Venda', 5);
  save();
}

/* deixa o programa pronto para abrir qualquer tela, sem passar pelo login */
function ensureDemo() {
  if (!S.term) {
    const p = S.pdvs.find(x => x.code === 'PDV-SEDE-01'); p.inst = { maquina: MAQUINA, ip: IP, desde: Date.now(), visto: 'agora' };
    S.term = { org: ORG.nome, igrejaId: 'sede', lojaId: 'sede', code: 'PDV-SEDE-01', nome: p.nome, at: Date.now(), by: 'Configuração demo', demo: true };
  }
  S.lojaId = S.term.lojaId; S.regOk = true; S.locked = false; S.setup = null; S.db.mode = 'caixa';
  if (!S.cfg.maq) { S.cfg.maq = 'MQ-LOJA-02'; S.cfg.mach = 'solta'; } syncMaqUse();
  if (!S.user) S.user = 'Operador Demo';
  if (!S.cache) { S.cache = { at: Date.now(), loja: S.lojaId }; S.vouchers[S.lojaId] = vouchersBaixados(S.lojaId); S.vAt = Date.now(); S.tpl = RECEIPT_DEFAULT; S.tplAt = Date.now(); }
  seedDemo();
  if (!S.db.cash) demoCash();
}

/* ---------- lista de telas ---------- */
const fillCart = () => { S.cart = [demoLine('Cappuccino', 2), demoLine('X-salada', 1, { opts: ['Bacon +4,00'], delta: 4 }), demoLine('Pão de queijo', 2)]; };
const goScreen = s => { S.screen = s; render(); };
const goEquip = t => { S.etab = t; goScreen('equip'); };
const openCmd = () => { if (!S.db.comandas[12]) { S.db.comandas[12] = { n: 12, name: 'Ana', opened: Date.now(), status: 'aberta', items: [demoLine('Suco natural', 2), demoLine('Coxinha', 1)].map(l => Object.assign(l, { at: Date.now(), where: 'Caixa' })) }; } S.db.comandas[12].status = 'aberta'; S.cmd = 12; goScreen('comanda'); };
const markFirst = () => { const c = $$('.cmdsel')[0]; if (c) c.checked = true; };
const saleWhere = f => S.sales.find(f) || (S.sales.unshift(demoSale([demoLine('Cappuccino', 1)], 'Pix', 3)), S.sales[0]);
const recent = () => saleWhere(s => !s.canc && !nfLate(s) && !s.lines.some(l => l.back));
/* notas e moedas que somam um valor: para mostrar o fechamento pronto */
const countsFor = v => { const c = {}; let rest = Math.round(v * 100); NOTAS.forEach(n => { const k = Math.round(n * 100), q = Math.floor(rest / k); if (q) { c[n] = String(q); rest -= q * k; } }); return c; };
const newClose = (step, counts) => { S.close = { step, counts: counts || {}, why: '', keep: '100,00', card: '' }; };

const SCREENS = [
  ['Entrada', [
    ['Entrar', () => { S.screen = 'login'; S.loginStep = 'cred'; S.pin = null; render(); }],
    ['Configurar o terminal', () => { S.setup = { mode: S.db.mode, step: 'cred', user: '', igrejaId: 'sede', lojaId: 'sede', code: '', err: '', busy: false }; goScreen('setup'); }],
    ['Abrir o caixa', () => { S.db.cash = null; goScreen('open'); }]]],
  ['Venda', [
    ['Venda', () => { if (!S.cart.length) fillCart(); goScreen('sale'); }],
    ['Montar item (complementos)', () => { goScreen('sale'); openMontar(item('X-salada')); }],
    ['Montar combo', () => { goScreen('sale'); openMontar(item('Combo lanche e refri')); }],
    ['Peso na balança', () => { goScreen('sale'); S.scale.on = true; openPeso(item('Comida no quilo')); scaleSim('put'); }],
    ['Peso digitado', () => { goScreen('sale'); openPeso(item('Bolo no quilo')); S.peso.manual = true; paintPeso(); }],
    ['Pagamento', () => { fillCart(); goScreen('sale'); openPay(); }],
    ['Venda registrada, com nota e senha', () => { fillCart(); goScreen('sale'); openPay(); if (!S.pay) return; S.pay.parts = [{ method: 'Pix', amount: calc().total, manual: false, why: '' }]; finalize(); }],
    ['Vendas em espera', () => { if (!S.db.held.length) S.db.held.push({ id: 'h' + Date.now(), at: Date.now(), label: 'Senhor de camisa azul', cart: [demoLine('Caneca', 1)], disc: { t: 'v', v: 0 }, voucher: null }); goScreen('sale'); holdListOpen(); }],
    ['Desconto e voucher', () => { fillCart(); S.discOpen = true; goScreen('sale'); }],
    ['Senha do gerente', () => { fillCart(); S.disc = { t: 'p', v: 25 }; goScreen('sale'); approveDiscount(() => { toast('ok', 'Desconto autorizado.'); render(); }); }]]],
  ['Comanda', [
    ['Mapa de comandas', () => goScreen('comandas')],
    ['Comanda aberta', openCmd],
    ['Transferir itens', () => { openCmd(); markFirst(); A.cmdMoveAsk(); }],
    ['Dividir a conta', () => { openCmd(); markFirst(); A.cmdSplitAsk(); }],
    ['Fechar a comanda', () => { openCmd(); cmdCharge(12); openPay(); }],
    ['Saída conferida', () => { if (!S.db.exits.some(e => !e.used)) S.db.exits.unshift({ code: 'S003-' + String(Date.now()).slice(-4), comanda: 3, total: 32, at: Date.now(), used: 0 }); goScreen('exit'); exitCheck(S.db.exits.find(e => !e.used).code); }]]],
  ['Vendas e nota', [
    ['Vendas do dia', () => goScreen('sales')],
    ['Cancelamento', () => { const s = recent(); goScreen('sales'); A.cancelAsk(s.id); }],
    ['Devolução', () => { const s = recent(); goScreen('returns'); returnAsk(s.id); }],
    ['Notas fiscais', () => { S.nfFilter = 'todas'; goScreen('invoices'); }]]],
  ['Caixa', [
    ['Sangria', () => { S.movType = 'sangria'; goScreen('cashbox'); }],
    ['Suprimento', () => { S.movType = 'suprimento'; goScreen('cashbox'); }],
    ['Fechar o caixa: contagem', () => { newClose('count'); goScreen('close'); }],
    ['Fechar o caixa: pendências', () => { newClose('pend'); goScreen('close'); }],
    ['Fechamento concluído', () => { newClose('check', countsFor(esperado())); S.screen = 'close'; doClose(); }]]],
  ['Preparo', [
    ['Fila de preparo', () => goScreen('prep')],
    ['Painel de senhas', () => goScreen('board')]]],
  ['Relatórios', [
    ['Relatório de vendas', () => goScreen('rsales')],
    ['Relatório de produtos', () => goScreen('rprod')],
    ['Relatório de pagamentos', () => goScreen('rpay')],
    ['Relatório de cancelamentos', () => goScreen('rcanc')],
    ['Relatório de caixa', () => goScreen('rcash')]]],
  ['Catálogo', [
    ['Produtos esgotados', () => goScreen('avail')],
    ['Catálogo', () => goScreen('products')]]],
  ['Equipamentos', [
    ['Situação dos equipamentos', () => goEquip('sit')],
    ['Impressoras', () => goEquip('prn')],
    ['Maquininha', () => goEquip('maq')],
    ['Balança', () => goEquip('bal')],
    ['Leitor e gaveta', () => goEquip('leitor')]]],
  ['Impressão', [
    ['Fila de impressão', () => { printText('cliente', 'Comprovante de teste', 'TESTE', 'Demonstração'); goScreen('pqueue'); }],
    ['Histórico', () => goScreen('phist')],
    ['Não saíram e reimpressão', () => { if (!failedJobs().length) { const j = printText('cozinha', 'Cozinha A-041', 'COZINHA · SENHA A-041\n1x X-salada', 'Preparo'); Object.assign(j, { status: 'failed', doneAt: Date.now(), attempts: [{ at: Date.now(), ok: false, printer: pname(j.printerId), why: 'Sem papel' }] }); save(); } goScreen('pfailed'); }],
    ['Etiquetas', () => goScreen('plabels')]]],
  ['Sistema', [
    ['Sincronização', () => goScreen('synclog')],
    ['Ajustes', () => goScreen('config')]]]
];
const FLAT = SCREENS.reduce((a, g) => a.concat(g[1]), []);

function screensOpen() {
  let n = 0;
  openModal(dlg('Telas do protótipo', `<div class="telas">${SCREENS.map(g => `<div><h4>${g[0]}</h4>${g[1].map(s => { n++; return `<button data-a="jump" data-v="${n}"><i>${n}</i>${s[0]}</button>`; }).join('')}</div>`).join('')}</div>`, null), 900);
}
function jump(n) {
  const s = FLAT[n - 1]; if (!s) return;
  closeModal();
  if (n > 2) ensureDemo();
  cmdRelease();
  Object.assign(S, { locked: false, cart: [], panel: 'cart', pay: null, stash: null, launchTo: 0, close: null, exitRes: null, peso: null, etab: 'sit', railOpen: false, discOpen: false, priceEdit: null, lastSale: null, qtyNext: 0, cartCpf: '', cmdFilter: 'todas' });
  resetDisc();
  S.tela = n;
  s[1]();
}

/* ---------- faixa de demonstração ---------- */
function renderProto() {
  const sel = items() && items().length ? items() : S.itemsByLoja.sede;
  const opt = (v, t) => `<option value="${v}" ${S.scanSel === v ? 'selected' : ''}>${t}</option>`;
  const kg = sel.find(i => i.unit === 'kg');
  const sw = (a, on, t) => `<span class="sw" role="switch" aria-pressed="${!!on}" tabindex="0" data-a="${a}"><i></i>${t}</span>`;
  const btn = (a, t, v) => `<button class="pb" data-a="${a}" ${v != null ? `data-v="${v}"` : ''} type="button">${t}</button>`;
  $('#proto').innerHTML = `<b>Protótipo</b>${btn('screensOpen', 'Telas' + (S.tela ? ' · ' + S.tela : ''))}
   ${sw('toggleNet', S.online, 'Internet ' + (S.online ? 'ligada' : 'caída'))}
   <select id="scanSel" aria-label="O que passar no leitor">${sel.map(i => opt(i.code, esc(i.name))).join('')}${[7, 12, 30].map(n => opt(cmdCode(n), 'Cartão de comanda ' + pad(n, 3))).join('')}${kg ? opt(etiquetaBalanca(kg, 23.45), 'Etiqueta de balança · ' + brl(23.45)) : ''}${opt('7899999999999', 'Código desconhecido')}</select>
   ${btn('scanSim', 'Passar no leitor')}${btn('simShow', S.showSim ? 'Menos simulações' : 'Simulações')}
   <span class="grow"></span>${btn('tema', 'Tema: ' + (S.tema === 'noite' ? 'noite' : 'dia'))}${btn('reset', 'Reiniciar')}
   ${S.showSim ? `<span class="simrow">${sw('toggleReg', S.regOk, 'PDV cadastrado no web')}${sw('toggleFail', S.protoFail, 'Equipamentos com defeito')}${sw('toggleDrift', S.protoDrift, 'Relógio desajustado')}${sw('toggleNfErr', S.protoNfErr, 'Nota fiscal com erro')}${sw('toggleTpl', S.protoTpl, 'Comprovante alterado no Alva')}
     ${btn('simPaper', 'Impressora sem papel')}${btn('scaleSim', S.scale.on ? 'Desligar a balança' : 'Religar a balança', 'off')}${btn('toggleUpd', 'Atualização: ' + (S.protoUpd === 'none' ? 'em dia' : S.protoUpd === 'opt' ? 'nova versão' : 'obrigatória'))}${btn('movePdv', 'PDV registrado em outra máquina')}${btn('idleSim', 'Caixa parado')}${btn('pinExpire', 'Acesso vencido')}</span>` : ''}`;
}

Object.assign(A, equipActions(), {
  screensOpen,
  jump(v) { jump(+v); },
  simShow() { S.showSim = !S.showSim; renderProto(); },
  toggleNfErr() { S.protoNfErr = !S.protoNfErr; toast(S.protoNfErr ? 'warn' : 'ok', S.protoNfErr ? 'As próximas notas voltam com erro.' : 'As notas voltam a ser aceitas.'); renderProto(); }
});

/* ---------- partida ---------- */
load();
if (S.term) S.lojaId = S.term.lojaId;
S.screen = 'login';
render();
setInterval(printTick, 400);
