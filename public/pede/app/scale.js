/* Balança (pesar, lançar na comanda ou pagar) e mercadinho (ler produtos). */
A.doorWeigh = () => {
  newSession(); S.mode = 'peso';
  const kg = ITENS.filter(i => i.kg && !DB.out[i.id]);
  if (kg.length === 1) startWeigh(kg[0].id); else go('weighPick');
};
function startWeigh(id) {
  if (!DB.online) return go('offline');
  if (DB.cfg.scaleModel === 'Nenhuma') return toast('Este totem está sem balança.', 'warn');
  S.mode = 'peso'; S.weigh = { id, state: 'wait', gross: 0, drink: null, done: false }; go('weigh');
}
A.weighItem = id => startWeigh(id);
SC.weighPick = {
  kind: 'cust',
  render() {
    return frame({
      bar: `<div class="head"><h1>O que vai pesar?</h1><p>Cada um tem seu preço por quilo.</p></div>${weighTrail(1)}`,
      body: `<div class="doors n2">${ITENS.filter(i => i.kg).map(i => `<button class="door" data-a="weighItem" data-v="${i.id}" ${DB.out[i.id] ? 'disabled' : ''}>${pic(i.id)}<b>${i.nome}</b><small>${DB.out[i.id] ? 'Esgotado' : brl(i.preco) + ' o quilo'}</small></button>`).join('')}</div>${taraSign()}`,
      foot: `${backBtn('home')}<span class="grow"></span>`
    });
  }
};
const taraSign = () => `<div class="tara"><small>Tara do prato descontada</small><b>${kgf(DB.cfg.tare)}</b><small>Balança com visor próprio. Confira o peso nele.</small></div>`;

function needWeigh() { if (!S.weigh) { S.mode = 'peso'; S.weigh = { id: 'comida', state: 'wait', gross: 0, drink: null, done: false }; } return S.weigh; }
const wNet = () => Math.max(0, Math.round((S.weigh.gross - DB.cfg.tare) * 1000) / 1000);
function wValue() {
  const it = item(S.weigh.id), v = round2(wNet() * it.preco);
  const fixed = it.id === 'comida' && DB.cfg.ceil > 0 && v > DB.cfg.ceil;
  return { v: fixed ? DB.cfg.ceil : v, fixed };
}
const wDesc = () => item(S.weigh.id).nome + ' · ' + (wValue().fixed ? 'buffet livre' : kgf(wNet()));
const wTotal = () => round2(wValue().v + (S.weigh.drink ? item(S.weigh.drink).preco : 0));
const WSTATE = {
  wait: ['info', 'Coloque o prato na balança', 'O peso aparece aqui.'],
  removed: ['warn', 'O prato saiu antes de confirmar', 'Coloque o prato na balança de novo.'],
  moving: ['info', 'Aguarde, o peso está mudando', 'Não encoste no prato.'],
  stuck: ['warn', 'O peso não para', 'Tire o prato e coloque de novo.'],
  low: ['warn', 'Peso muito baixo', ''],
  over: ['bad', 'Peso acima do que a balança mede', 'Tire o prato e chame o atendente.'],
  zero: ['bad', 'Balança precisa ser zerada', 'O peso está errado. A pesagem está bloqueada até o atendente conferir.'],
  dup: ['warn', 'Este prato já foi registrado', 'Tire o prato antes de pesar de novo.'],
  stable: ['ok', 'Peso conferido', '']
};
SC.weigh = {
  get view() { return S.weighWide ? 'wide' : 'totem'; },
  kind: 'cust',
  render() {
    const w = needWeigh(), it = item(w.id);
    const [tone, title, text] = WSTATE[w.state];
    const show = ['stable', 'moving', 'low', 'dup', 'stuck'].includes(w.state);
    const val = wValue();
    const reading = w.state === 'zero' ? '−0,120 kg' : w.state === 'over' ? '+' + DB.cfg.cap + ' kg' : show ? kgf(wNet()) : '0,000 kg';
    const stable = w.state === 'stable';
    const moving = w.state === 'moving' || w.state === 'stuck';
    const extra = w.drink ? item(w.drink).preco : 0;
    return frame({
      bar: `<div class="head withpic">${pic(it.id)}<h1>${it.nome}</h1></div>${weighTrail(stable ? 3 : 2)}`,
      cls: 'weigh',
      body: `<div class="scalebox ${tone}"><small>Peso líquido</small><b class="${moving ? 'blink' : ''}">${reading}</b>
          ${moving ? '<span class="pill moving">Estabilizando…</span>' : stable ? '<span class="pill ok">✓ Estável</span>' : `<span class="pill">${show ? 'Não registrado' : 'Aguardando o prato'}</span>`}
          <div><span>${brl(it.preco)}/kg</span><span>Tara ${kgf(DB.cfg.tare)}</span></div>
          <strong>${stable ? brl(val.v) : 'R$ —'}</strong>${stable && val.fixed ? '<em>Passou do teto: vale o preço fixo do buffet livre</em>' : ''}</div>
        <div class="side"><div class="alert ${tone}"><b>${title}</b>${w.state === 'low' ? ' Mínimo de ' + kgf(DB.cfg.minKg) + '.' : w.state === 'wait' ? ' ' + text + ' Peso mínimo: ' + kgf(DB.cfg.minKg) + '.' : text ? ' ' + text : ''}</div>
        ${w.state === 'zero' || w.state === 'over' ? btn(ic('bell') + 'Chamar atendente', 'help', null, 'lg') : ''}
        ${stable ? `<section class="grp"><h3>Quer somar uma bebida?<span class="tag">Opcional</span></h3><div class="chips">${['agua', 'refri', 'suco'].filter(i => !DB.out[i]).map(i => `<button data-a="drink" data-v="${i}" aria-pressed="${w.drink === i}">${pic(i, 'mini')}${item(i).nome} + ${brl(item(i).preco)}</button>`).join('')}</div></section>
          <div class="split3"><div><small>Peso</small><b>${brl(val.v)}</b></div><div><small>Extras</small><b>${brl(extra)}</b></div><div class="tot"><small>Total</small><b>${brl(wTotal())}</b></div></div>` : taraSign()}</div>`,
      foot: stable
        ? `${btn(ic('back') + 'Voltar', 'go', 'weighPick', 'ghost')}<span class="grow"></span>${btn('Pagar aqui ' + brl(wTotal()), 'payWeigh', null, 'lg')}${DB.cfg.doors.comanda ? btn('Lançar na comanda', 'toTabWeigh', null, 'lg pri') : ''}`
        : `${btn(ic('x') + 'Cancelar', 'home', null, 'ghost')}${btn('Confirmar o peso', 'go', 'weigh', 'lg pri main', true)}`
    });
  },
  tests: () => [['Colocar prato de 832 g', 'plate', '0.832'], ['Prato pesado (teto do buffet)', 'plate', '1.280'], ['Quase vazio (abaixo do mínimo)', 'plate', '0.430'], ['Peso que não para', 'wState', 'stuck'], ['Acima da capacidade', 'wState', 'over'], ['Zero errado (peso negativo)', 'wState', 'zero'], ['Tirar o prato', 'unplate'], ['Perder a balança', 'go', 'scaleLost'], [S.weighWide ? 'Ver a balança em pé' : 'Ver a balança deitada', 'weighWide']]
};
const weighTrail = n => `<ol class="trail">${['Identificar', 'Pesar', 'Confirmar'].map((t, i) => `<li class="${i + 1 < n ? 'done' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? '✓' : i + 1}</i>${t}</li>`).join('')}</ol>`;
A.weighWide = () => { S.weighWide = !S.weighWide; render(true); };
A.plate = g => {
  const w = needWeigh();
  if (w.done) { w.state = 'dup'; return render(); }
  w.gross = Number(g); w.state = 'moving'; clearTimers(); render();
  later(() => { w.state = wNet() < DB.cfg.minKg ? 'low' : 'stable'; render(); }, 1300);
};
A.wState = s => { const w = needWeigh(); clearTimers(); if (s === 'stuck') { w.gross = 0.9; w.state = 'moving'; render(); later(() => { w.state = 'stuck'; render(); }, 2500); } else { w.state = s; render(); } };
A.unplate = () => { const w = needWeigh(); clearTimers(); w.state = w.state === 'stable' ? 'removed' : 'wait'; w.done = false; w.gross = 0; w.drink = null; render(); };
A.drink = id => { S.weigh.drink = S.weigh.drink === id ? null : id; render(); };
A.toTabWeigh = () => { S.mode = 'peso'; S.tabIds = []; go('tabRead'); };
function logWeigh(dest) { DB.weighs.unshift({ at: hhmm(), item: item(S.weigh.id).nome, kg: wNet(), total: wValue().v, dest }); }
function postWeigh(id) {
  const w = needWeigh();
  if (w.state !== 'stable') { go('weigh'); return toast('Coloque o prato antes de ler a comanda.', 'warn'); }
  const t = DB.tabs[id];
  if (t.status !== 'aberta') { t.items = []; t.pago = 0; t.status = 'aberta'; }
  t.items.push({ u: 'w' + Date.now(), n: wDesc(), v: wValue().v, at: hhmm(), de: 'Balança' });
  if (w.drink) t.items.push({ u: 'd' + Date.now(), n: item(w.drink).nome, v: item(w.drink).preco, at: hhmm(), de: PONTO.totem });
  logWeigh('Comanda ' + id); save(); w.done = true;
  S.last = { tipo: 'lancPeso', id, total: wTotal(), desc: wDesc() + (w.drink ? ' e ' + item(w.drink).nome : '') };
  S.receipt = ''; go('posted');
}
A.again = () => { const id = S.weigh ? S.weigh.id : 'comida'; S.receipt = ''; S.mode = 'peso'; S.weigh = { id, state: 'wait', gross: 0, drink: null, done: false }; go('weigh'); };
A.nextPlate = () => { const w = needWeigh(); S.receipt = ''; S.mode = 'peso'; S.weigh = { id: w.id, state: 'dup', gross: w.gross, drink: null, done: true }; go('weigh'); };
A.payWeigh = () => { if (!DB.online) return go('offline'); S.pay = { ctx: 'peso', total: wTotal(), back: 'weigh' }; go('pay'); };
function finishWeighPay(forma) {
  const w = needWeigh(), p = S.pay;
  const lines = [[wDesc(), brl(wValue().v)]]; if (w.drink) lines.push([item(w.drink).nome, brl(item(w.drink).preco)]);
  const senha = 'A-' + pad(DB.seq++, 3);
  logWeigh('Pago no totem');
  DB.sales.unshift({ id: senha, at: hhmm(), total: p.total, forma, fiscal: DB.fiscal ? 'ok' : 'pendente', status: 'paga' }); save();
  S.last = { tipo: 'peso', senha, forma, total: p.total, lines, prep: false, recovered: p.recovered };
  S.pay = null; S.weigh = null; S.receipt = DB.paper && clientPrinter() ? 'print' : '';
  if (S.receipt) printReceipt(S.last);
  go('done');
}
SC.scaleLost = {
  kind: 'cust',
  render() {
    return frame({ noTools: true, body: `<div class="state full"><span class="mark">${ic('scale')}</span><h1>Balança sem conexão</h1><p>Não pese agora.</p><p>Se não voltar, pese no caixa.</p><div class="spin"></div><p class="retry">Nova tentativa em <b id="retry">7</b> s</p></div>`, foot: `${btn('Chamar atendente', 'help', null, 'lg')}<span class="grow"></span>${btn('Início', 'home', null, 'lg')}` });
  },
  enter() { retryEvery(7); later(() => { A.again(); toast('Balança reconectada.', 'ok'); }, 7000); },
  tests: () => [['Reconectar a balança', 'again']]
};

/* ---------- mercadinho: ler produtos ---------- */
A.doorScan = () => { newSession(); S.mode = 'ler'; S.eat = 'levar'; go('scan'); };
SC.scan = {
  kind: 'cust',
  render() {
    if (S.mode !== 'ler') { newSession(); S.mode = 'ler'; S.eat = 'levar'; }
    return frame({
      title: 'Passe os produtos no leitor', sub: 'Um de cada vez. Água, lata, livro, caneca.',
      body: `${S.cart.length ? S.cart.map(lineHtml).join('') : `<div class="reader"><div class="beam"></div>${ic('scan')}</div>`}
        ${btn('Digitar o código', 'typeCode', null, 'line lg')}
        <div class="sums"><div class="tot"><span>Total</span><b>${brl(cartTotal())}</b></div></div>`,
      foot: `${btn(ic('x') + 'Cancelar', 'cancelAsk', null, 'ghost')}<span class="grow"></span>${btn('Pagar ' + brl(cartTotal()), 'toPay', null, 'pri big main', !S.cart.length)}`
    });
  },
  tests: () => [['Ler Água', 'scanCode', '7890005'], ['Ler Refrigerante lata', 'scanCode', '7890004'], ['Ler Livro devocional', 'scanCode', '7890012'], ['Ler Caneca (esgotada)', 'scanCode', '7890014'], ['Ler um código desconhecido', 'scanCode', '0000000']]
};
A.typeCode = () => openKb({ title: 'Código do produto', hint: 'Os números abaixo das barras.', num: true, max: 13, back: 'scan', ok: v => { go('scan'); A.scanCode(v); } });
A.scanCode = code => {
  const it = ITENS.find(i => i.cod === code);
  if (!it) return toast('Código não encontrado. Chame o atendente.', 'warn');
  if (bloqueio(it)) return toast(it.nome + ': ' + bloqueio(it), 'warn');
  if (it.kg) return toast('Este item é por quilo. Use a balança.', 'warn');
  if (it.grupos) { S.build = { id: it.id, step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null }; go('item'); return; }
  addLine(it, it.preco, [], {}, '', 1); toast(it.nome + ' entrou', 'ok'); render();
};
