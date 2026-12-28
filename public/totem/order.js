/* Pedido no totem: começo, cardápio, montar o item, sugestão, conferir, pagar, senha e acompanhamento. */

/* ---------- carrinho ---------- */
const cartQty = () => S.cart.reduce((a, l) => a + l.qty, 0);
const cartSub = () => sum(S.cart, l => l.qty * l.unit);
const cartDisc = () => S.cupom ? round2(cartSub() * CUPONS[S.cupom].pct / 100) : 0;
const cartTotal = () => round2(cartSub() - cartDisc());
const horario = it => DB.manha && it.aPartir ? 'a partir das ' + it.aPartir + 'h' : '';
const bloqueio = it => DB.out[it.id] ? 'Esgotado · ' + DB.out[it.id] : horario(it) ? 'Disponível ' + horario(it) : '';

function addLine(it, unit, opts, sel, obs, qty, editKey) {
  const key = it.id + '|' + opts.join(',') + '|' + obs;
  const line = { key, id: it.id, nome: it.nome, qty, unit, opts, sel, obs };
  if (editKey) {
    const i = S.cart.findIndex(l => l.key === editKey);
    if (i >= 0) S.cart.splice(i, 1);
    const same = S.cart.find(l => l.key === key);
    if (same) same.qty += qty; else S.cart.splice(i < 0 ? S.cart.length : i, 0, line);
  } else {
    const same = S.cart.find(l => l.key === key);
    if (same) same.qty += qty; else S.cart.push(line);
  }
}
/* produto que acabou durante o pedido sai do carrinho antes da cobrança */
function dropSoldOut() {
  const gone = S.cart.filter(l => DB.out[l.id]);
  if (!gone.length) return false;
  S.cart = S.cart.filter(l => !DB.out[l.id]);
  ov(`<h2>${esc(gone.map(l => l.nome).join(', '))} acabou</h2><p>Tiramos do seu pedido. Nada foi cobrado.</p>${btn('Entendi', 'ovClose', null, 'lg pri')}`);
  return true;
}
/* ---------- começo ---------- */
const DOORS = [
  { id: 'pedir', t: 'Fazer pedido', d: 'Escolha, pague e retire', em: '🧾', a: 'doorPedir' },
  { id: 'comanda', t: 'Pagar comanda', d: 'Leia o cartão e pague', em: '💳', a: 'doorTab' },
  { id: 'pesar', t: 'Pesar', d: 'Prato ou bolo no quilo', em: '⚖️', a: 'doorWeigh' },
  { id: 'ler', t: 'Ler produtos', d: 'Passe o código de barras', em: '📦', a: 'doorScan' },
  { id: 'lancar', t: 'Pedir na comanda', d: 'Peça agora, pague depois', em: '📝', a: 'doorLancar' }
];
SC.home = {
  kind: 'cust',
  enter() { if (!DB.online && !DB.paused) retryEvery(15, () => { if (DB.online) render(); }); },
  render() {
    if (DB.paused) return SC.paused.render();
    if (!DB.online) return SC.offline.render();
    if (!DB.paper) return SC.nopaper.render();
    const doors = DOORS.filter(d => DB.cfg.doors[d.id]);
    return frame({
      body: `<div class="hero">${LOGO}<h1>Bem-vindo</h1><p>Toque para começar</p></div>
      <div class="doors n${doors.length}">${doors.map(d => `<button class="door" data-a="${d.a}"><span class="em">${d.em}</span><b>${d.t}</b><small>${d.d}</small></button>`).join('')}</div>
      <p class="fine">Cartão ou Pix. Para pagar em dinheiro, vá ao caixa.</p>`
    });
  }
};
A.doorPedir = () => { newSession(); go('menu'); };
A.doorLancar = () => { newSession(); S.mode = 'lancar'; go('menu'); };

/* ---------- cardápio ---------- */
function card(it) {
  const no = bloqueio(it);
  const price = it.kg ? brl(it.preco) + '/kg' : (it.grupos && GRUPOS[it.grupos[0]].preco === 'cheio' ? 'a partir de ' : '') + brl(it.preco);
  const tom = CATS.find(c => c.id === it.cat).tom;
  return `<button class="prod ${no ? 'off' : ''}" data-a="pick" data-v="${it.id}" ${no ? 'disabled' : ''}>
    <span class="tile t-${tom}">${it.em}${DB.cfg.destaque[it.id] && !no ? '<i>Destaque</i>' : ''}${no ? `<span class="seal">${DB.out[it.id] ? 'Esgotado' : 'Mais tarde'}</span>` : ''}</span>
    <span class="nm">${it.nome}</span><span class="ds">${no ? esc(no) : it.desc}</span>
    <span class="pr">${no ? `<s>${price}</s>` : price}</span></button>`;
}
SC.menu = {
  kind: 'cust',
  render() {
    const cats = CATS.filter(c => DB.cfg.cats[c.id]);
    if (!cats.some(c => c.id === S.cat)) S.cat = cats[0] ? cats[0].id : '';
    const q = S.q.toLowerCase();
    const list = ITENS.filter(i => DB.cfg.cats[i.cat] && (q ? i.nome.toLowerCase().includes(q) : i.cat === S.cat));
    const banner = DB.cfg.banner && !q && S.mode !== 'lancar' && DB.cfg.cats.combos && !bloqueio(item('combo'));
    return frame({
      bar: `<div class="mbar">${btn(ic('search') + (S.q ? 'Busca: ' + esc(S.q) : 'Buscar no cardápio'), 'search', null, 'grow')}${S.q ? btn(ic('x') + 'Limpar', 'clearQ') : ''}${btn(ic('scan') + 'Ler código', 'codeHelp')}</div>`,
      cls: 'menu',
      body: `<nav class="rail">${cats.map(c => `<button data-a="cat" data-v="${c.id}" aria-pressed="${!q && c.id === S.cat}"><span>${c.em}</span>${c.nome}</button>`).join('')}</nav>
      <div class="pane">${banner ? `<button class="banner" data-a="pick" data-v="combo"><span>🍟</span><b>Combo lanche e refri</b><strong>${brl(24)}</strong></button>` : ''}
      <h1>${q ? 'Resultado da busca' : S.mode === 'lancar' ? 'Para a comanda' : (cats.find(c => c.id === S.cat) || {}).nome || ''}</h1>
      <div class="grid two">${list.map(card).join('') || '<p class="none">Nada encontrado.</p>'}</div></div>`,
      foot: `${btn(ic('x') + 'Cancelar', 'cancelAsk', null, 'ghost')}${btn(cartQty() ? `<span class="badge">${cartQty()}</span>Ver pedido · ${brl(cartTotal())}` : 'Seu pedido está vazio', 'review', null, 'lg pri main', !S.cart.length)}`
    });
  },
  tests: () => [['Ler o código da Coxinha', 'scanCode', '7890007'], ['Ler o código da Água', 'scanCode', '7890005'], [DB.manha ? 'Voltar ao horário de almoço' : 'Simular manhã (antes das 11h)', 'tManha'], [DB.out.paoq ? 'Voltar o Pão de queijo' : 'Acabar o Pão de queijo', 'tOut', 'paoq']]
};
A.cat = v => { S.cat = v; S.q = ''; render(true); };
A.search = () => openKb({ title: 'Buscar no cardápio', value: S.q, back: 'menu', max: 20, ok: v => { S.q = v; go('menu'); } });
A.clearQ = () => { S.q = ''; render(); };
A.codeHelp = () => ov(`<h2>${ic('scan')} Passe o código no leitor</h2><p>O produto entra direto no seu pedido.</p>${btn('Fechar', 'ovClose', null, 'lg')}`);
A.tManha = () => { DB.manha = !DB.manha; save(); render(); };
A.tOut = id => { if (DB.out[id]) delete DB.out[id]; else DB.out[id] = 'volta às 15h'; save(); if (!(S.screen === 'review' && dropSoldOut())) toast(DB.out[id] ? item(id).nome + ' marcado como esgotado' : item(id).nome + ' voltou'); render(); };

A.pick = id => {
  const it = item(id); if (!it) return;
  if (bloqueio(it)) return toast(it.nome + ': ' + bloqueio(it), 'warn');
  if (it.kg) {
    if (!DB.cfg.doors.pesar) return toast('Pese este item no balcão.', 'warn');
    if (S.cart.length) return ov(`<h2>${it.nome}</h2><p>Itens por quilo são pesados na balança. Termine este pedido e depois toque em Pesar.</p>${btn('Entendi', 'ovClose', null, 'lg pri')}`);
    startWeigh(id); return;
  }
  if (it.grupos) { S.build = { id, step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null }; go('item'); return; }
  addLine(it, it.preco, [], {}, '', 1);
  toast(it.nome + ' entrou no pedido', 'ok'); render();
};

/* ---------- montar o item e combo em passos ---------- */
const bUnit = () => {
  const b = S.build, it = item(b.id);
  return round2(it.preco + (it.grupos || []).reduce((a, g) => a + (b.sel[g] || []).reduce((x, o) => x + GRUPOS[g].ops.find(p => p.id === o).add, 0), 0));
};
const itemSteps = it => [...(it.grupos || []), ...(it.obs ? ['obs'] : [])];
const pickCount = (g, o) => (S.build.sel[g] || []).filter(x => x === o).length;
function groupHtml(it, g) {
  const G = GRUPOS[g], sel = S.build.sel[g] || [];
  const head = `<h3>${G.nome}${sel.length >= G.min && G.min ? '<span class="tag ok">✓ Escolhido</span>' : G.min ? '<span class="tag wait">Obrigatório</span>' : `<span class="tag">Opcional, até ${G.max}</span>`}</h3>`;
  if (G.rep) return `<section class="grp">${head}${G.ops.map(o => { const n = pickCount(g, o.id); return `<div class="opt ${n ? 'on' : ''}"><b>${o.nome}<small>+ ${brl(o.add)} cada</small></b>${stepper(n, 'optQty', g + ':' + o.id)}</div>`; }).join('')}</section>`;
  return `<section class="grp">${head}<div class="choices">${G.ops.map(o => `<button class="choice" data-a="opt" data-v="${g}:${o.id}" aria-pressed="${sel.includes(o.id)}"><b>${o.nome}</b><span>${G.preco === 'cheio' ? brl(it.preco + o.add) : o.add ? '+ ' + brl(o.add) : 'incluído'}</span></button>`).join('')}</div></section>`;
}
const obsHtml = it => `<section class="grp"><h3>Alguma observação?<span class="tag">Opcional</span></h3><div class="chips">${it.obs.map(o => `<button data-a="obs" data-v="${o}" aria-pressed="${S.build.obs.includes(o)}">${o}</button>`).join('')}</div>${btn(ic('edit') + (S.build.note ? esc(S.build.note) : 'Escrever observação'), 'obsKb')}</section>`;
const stepper = (v, a, k) => `<span class="stepper"><button data-a="${a}" data-v="${esc(k)}:-1" aria-label="Menos">${ic('minus')}</button><b>${v}</b><button data-a="${a}" data-v="${esc(k)}:1" aria-label="Mais">${ic('plus')}</button></span>`;
SC.item = {
  kind: 'cust',
  render() {
    if (!S.build) S.build = { id: 'xsalada', step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null };
    const b = S.build, it = item(b.id), steps = itemSteps(it), g = steps[b.step], last = b.step === steps.length - 1;
    const need = g === 'obs' || (b.sel[g] || []).length >= GRUPOS[g].min;
    return frame({
      bar: `<div class="prodhead"><span class="em t-${CATS.find(c => c.id === it.cat).tom}">${it.em}</span><div><h1>${it.nome}</h1><small>${it.desc}</small></div><strong>${brl(bUnit())}</strong></div>
        <div class="progress"><span>Etapa ${b.step + 1} de ${steps.length}</span><i><em style="width:${(b.step + 1) / steps.length * 100}%"></em></i></div>`,
      body: g === 'obs' ? obsHtml(it) : groupHtml(it, g),
      foot: `${btn(ic('back') + 'Voltar', 'bBack', null, 'ghost')}${last ? stepper(b.qty, 'bQty', 'q') : ''}${btn((last ? (b.edit ? 'Salvar' : 'Adicionar') : 'Próximo') + ' · ' + brl(bUnit() * b.qty), 'bNext', null, 'lg pri main', !need)}`
    });
  }
};
A.opt = v => { const [g, o] = v.split(':'); S.build.sel[g] = [o]; render(); };
A.optQty = v => {
  const [g, o, d] = v.split(':'), sel = S.build.sel[g] || [];
  if (Number(d) > 0) { if (sel.length >= GRUPOS[g].max) return toast('Até ' + GRUPOS[g].max + ' adicionais.', 'warn'); S.build.sel[g] = [...sel, o]; }
  else { const i = sel.indexOf(o); if (i < 0) return; S.build.sel[g] = sel.filter((_, k) => k !== i); }
  render();
};
A.obs = o => { const l = S.build.obs; S.build.obs = l.includes(o) ? l.filter(x => x !== o) : [...l, o]; render(); };
A.obsKb = () => openKb({ title: 'Observação para o preparo', value: S.build.note, back: 'item', max: 40, ok: v => { S.build.note = v; go('item'); } });
A.bQty = v => { S.build.qty = Math.max(1, Math.min(20, S.build.qty + Number(v.split(':')[1]))); render(); };
const bReturn = () => S.mode === 'ler' ? 'scan' : S.build.edit ? 'review' : 'menu';
A.bBack = () => { if (S.build.step > 0) { S.build.step--; render(true); } else go(bReturn()); };
A.bNext = () => {
  const b = S.build, it = item(b.id);
  if (b.step < itemSteps(it).length - 1) { b.step++; render(true); return; }
  const opts = it.grupos.flatMap(g => GRUPOS[g].ops.map(o => [o, pickCount(g, o.id)]).filter(x => x[1]).map(([o, n]) => (n > 1 ? n + 'x ' : '') + (g.startsWith('tam') ? 'Tamanho ' : '') + o.nome));
  const obs = [...b.obs, b.note].filter(Boolean).join(', ');
  addLine(it, bUnit(), opts, JSON.parse(JSON.stringify(b.sel)), obs, b.qty, b.edit);
  const back = bReturn();
  S.build = null; go(back); toast(it.nome + (b.edit ? ' atualizado' : ' entrou no pedido'), 'ok');
};

/* ---------- sugestão de venda: uma vez, ligada ao que está no carrinho ---------- */
function suggestions() {
  const cats = new Set(S.cart.map(l => item(l.id).cat));
  if (cats.has('combos')) return [];
  let ids = [];
  if (cats.has('bebidas') && !cats.has('salgados')) ids = ['paoq', 'coxinha'];
  else if (cats.has('salgados') && !cats.has('bebidas')) ids = ['suco', 'refri'];
  return ids.map(item).filter(i => !bloqueio(i) && DB.cfg.cats[i.cat]);
}
A.review = () => {
  if (!S.cart.length) return toast('Seu pedido está vazio.', 'warn');
  if (!S.suggested && suggestions().length) { S.suggested = true; go('suggest'); } else { go('review'); dropSoldOut(); }
};
SC.suggest = {
  kind: 'cust',
  render() {
    if (!S.cart.length) addLine(item('capp'), 10, [], {}, '', 1);
    const it = suggestions()[0] || item('paoq');
    return SC.review.render() + `<div class="sheetwrap"><div class="sheet" role="dialog" aria-modal="true" aria-label="Sugestão">
      <h2>Vai bem junto</h2><div class="sug"><span class="em t-ambar">${it.em}</span><div><b>${it.nome}</b><small>${it.desc}</small></div><strong>+ ${brl(it.preco)}</strong></div>
      <div class="pair">${btn('Não, obrigado', 'go', 'review', 'lg')}${btn('Adicionar', 'sugAdd', it.id, 'lg pri')}</div></div></div>`;
  }
};
A.sugAdd = id => { const it = item(id); addLine(it, it.preco, [], {}, '', 1); go('review'); toast(it.nome + ' entrou no pedido', 'ok'); };

/* ---------- conferir ---------- */
const lineHtml = l => `<div class="line"><span class="em">${item(l.id).em}</span>
  <div class="ln"><b>${l.nome}</b>${l.opts.length || l.obs ? `<small>${esc([...l.opts, l.obs].filter(Boolean).join(' · '))}</small>` : ''}
  <div class="la">${item(l.id).grupos ? btn(ic('edit') + 'Editar', 'edit', l.key, 'sm') : ''}${btn(ic('trash') + 'Remover', 'remove', l.key, 'sm ghost')}</div></div>
  <div class="lv"><b>${brl(l.qty * l.unit)}</b>${stepper(l.qty, 'qty', l.key)}</div></div>`;
SC.review = {
  kind: 'cust',
  render() {
    if (!S.cart.length) return frame({ title: 'Seu pedido está vazio', body: '<div class="big-ic">🛒</div>', foot: `<span class="grow"></span>${btn('Ver o cardápio', 'go', 'menu', 'lg pri')}` });
    const lancar = S.mode === 'lancar';
    return frame({
      title: 'Confira seu pedido',
      body: `${S.cart.map(lineHtml).join('')}
      <div class="extras">
        ${btn(S.nome ? 'Nome: ' + esc(S.nome) : 'Seu nome (opcional)', 'nome')}
        ${lancar ? '' : btn(S.cpf ? 'CPF informado ✓' : 'CPF na nota (opcional)', 'cpf')}
        ${lancar ? '' : btn(S.cupom ? 'Cupom ' + S.cupom + ' ✓' : ic('ticket') + 'Tenho cupom', 'cupom')}
        ${S.cupom ? btn('Tirar cupom', 'noCupom', null, 'ghost') : ''}
      </div>
      <div class="sums">${S.cupom ? `<div><span>Subtotal</span><span>${brl(cartSub())}</span></div><div class="ok"><span>Cupom ${S.cupom}</span><span>− ${brl(cartDisc())}</span></div>` : ''}<div class="tot"><span>Total</span><b>${brl(cartTotal())}</b></div></div>
      ${cancelLink()}`,
      foot: `${backBtn('go', 'menu')}${btn('Continuar · ' + brl(cartTotal()), 'go', 'where', 'lg pri main')}`
    });
  },
  tests: () => S.cart.length ? [['Acabar o primeiro item do pedido', 'tOut', S.cart[0].id]] : []
};
A.qty = v => {
  const i = v.lastIndexOf(':'), l = S.cart.find(x => x.key === v.slice(0, i)); if (!l) return;
  l.qty += Number(v.slice(i + 1));
  if (l.qty < 1) S.cart = S.cart.filter(x => x !== l);
  l.qty = Math.min(20, l.qty); render();
};
A.remove = k => { S.cart = S.cart.filter(l => l.key !== k); render(); };
A.edit = k => {
  const l = S.cart.find(x => x.key === k); if (!l) return;
  const it = item(l.id), known = it.obs || [], parts = l.obs ? l.obs.split(', ') : [];
  S.build = { id: l.id, step: 0, sel: JSON.parse(JSON.stringify(l.sel)), obs: parts.filter(p => known.includes(p)), note: parts.filter(p => !known.includes(p)).join(', '), qty: l.qty, edit: k };
  go('item');
};
const cancelLink = () => `<div class="cancelrow">${btn(ic('x') + 'Cancelar pedido', 'cancelAsk', null, 'ghost sm')}</div>`;
SC.where = {
  kind: 'cust',
  render() {
    if (!S.cart.length) addLine(item('capp'), 10, [], {}, '', 1);
    return frame({
      title: 'Vai comer aqui ou levar?',
      body: `<div class="doors n2 tall"><button class="door" data-a="eat" data-v="aqui" aria-pressed="${S.eat === 'aqui'}"><span class="em">🍽️</span><b>Comer aqui</b></button>
        <button class="door" data-a="eat" data-v="levar" aria-pressed="${S.eat === 'levar'}"><span class="em">🥡</span><b>Para levar</b></button></div>${cancelLink()}`,
      foot: `${backBtn('go', 'review')}<span class="grow"></span><b class="ftotal">${brl(cartTotal())}</b>`
    });
  }
};
A.eat = v => { S.eat = v; if (S.mode === 'lancar') A.toTab(); else A.toPay(); };
A.nome = () => openKb({ title: 'Como podemos te chamar?', hint: 'Usado só para entregar este pedido.', value: S.nome, back: 'review', max: 18, skip: true, ok: v => { S.nome = v; go('review'); } });
A.cpf = () => openKb({ title: 'CPF na nota', hint: 'Opcional.', num: true, mask: 'cpf', max: 11, value: S.cpf, back: S.screen, skip: true, check: v => v && v.length !== 11 ? 'O CPF tem 11 números. Confira ou toque em Pular.' : '', ok: (v => { const b = S.screen; return x => { S.cpf = x; go(b); }; })() });
A.cupom = () => openKb({ title: 'Digite o cupom', hint: 'Demonstração: BEMVINDO10', back: 'review', max: 16, skip: true, check: v => v && !CUPONS[v] ? 'Cupom não encontrado ou vencido.' : '', onSkip: () => go('review'), ok: v => { if (v) S.cupom = v; go('review'); } });
A.noCupom = () => { S.cupom = null; render(); };
A.toPay = () => {
  if (S.cart.some(l => DB.out[l.id])) { go(S.mode === 'ler' ? 'scan' : 'review'); dropSoldOut(); return; }
  if (!DB.online) return go('offline');
  S.pay = { ctx: S.mode === 'ler' ? 'ler' : 'pedido', total: cartTotal(), back: S.mode === 'ler' ? 'scan' : 'where' }; go('pay');
};

/* ---------- pagar ---------- */
function needPay() { if (!S.pay) { if (!S.cart.length) { addLine(item('capp'), 10, [], {}, '', 1); addLine(item('paoq'), 6, [], {}, '', 1); S.eat = 'aqui'; } S.pay = { ctx: 'pedido', total: cartTotal(), back: 'review' }; } return S.pay; }
const amount = () => `<div class="amount"><small>Total a pagar</small><b>${brl(needPay().total)}</b></div>`;
SC.pay = {
  kind: 'cust',
  render() {
    const p = needPay();
    return frame({
      title: 'Como quer pagar?',
      body: `${amount()}<div class="doors n2 tall">
        <button class="door" data-a="method" data-v="credito">${ic('card')}<b>Crédito</b><small>Na maquininha</small></button>
        <button class="door" data-a="method" data-v="debito">${ic('card')}<b>Débito</b><small>Na maquininha</small></button>
        <button class="door" data-a="method" data-v="pix">${ic('pix')}<b>Pix</b><small>QR na tela</small></button>
        ${p.ctx === 'pedido' ? `<button class="door" data-a="counter">${ic('cash')}<b>No caixa</b><small>Dinheiro: leve um código</small></button>` : ''}</div>
        ${p.ctx === 'pedido' ? '' : '<p class="fine">Para pagar em dinheiro, vá ao caixa.</p>'}${cancelLink()}`,
      foot: `${backBtn('go', p.back)}<span class="grow"></span>`
    });
  },
  tests: () => [['Cair a internet agora', 'tPayOffline']]
};
A.method = v => {
  const p = needPay();
  if (!DB.online) return go('offline');
  if (v !== 'pix' && DB.cfg.machine === 'nenhuma') return toast('Sem maquininha neste totem. Use o Pix.', 'warn');
  p.method = v === 'pix' ? 'Pix' : v === 'debito' ? 'Débito' : v === 'credito' || !p.method || p.method === 'Pix' ? 'Crédito' : p.method;
  go(v === 'pix' ? 'pix' : 'machine');
};
A.tPayOffline = () => { DB.online = false; save(); go('offline'); };
SC.machine = {
  kind: 'pay',
  render() {
    return frame({
      noTools: true, title: 'Siga na maquininha ao lado', sub: 'Aproxime, insira ou passe o cartão.',
      body: `${amount()}<div class="term"><span class="big-ic">💳</span><div class="spin"></div><p>Maquininha ${esc(DB.cfg.term)} esperando o cartão</p></div>`,
      foot: `${btn('Cancelar o pagamento', 'go', 'pay', 'lg')}<span class="grow"></span>`
    });
  },
  tests: () => [['Aproximar cartão (aprova)', 'approve'], ['Cartão recusado', 'go', 'declined'], ['Maquininha sem resposta', 'go', 'noreply'], ['Cobrou e o totem desligou', 'go', 'recover']]
};
SC.pix = {
  kind: 'pay',
  render() {
    needPay();
    return frame({
      noTools: true, title: 'Pague com Pix', sub: 'Abra o app do seu banco e leia o código.',
      body: `${amount()}${qr('pix' + S.pay.total, 'xl')}<p class="count">Este código vale por <b id="pixleft">1:30</b></p>`,
      foot: `${btn('Cancelar o Pix', 'go', 'pay', 'lg')}<span class="grow"></span>`
    });
  },
  enter() {
    let left = 90;
    every(() => { left--; const e = $('#pixleft'); if (e) e.textContent = Math.floor(left / 60) + ':' + pad(left % 60, 2); if (left <= 0) go('pixExpired'); }, 1000);
  },
  tests: () => [['Pix pago', 'approve'], ['Deixar o Pix expirar', 'go', 'pixExpired'], ['Cobrou e o totem desligou', 'go', 'recover']]
};
const problem = (tone, icon, title, text, body, foot) => frame({ noTools: true, body: `<div class="state ${tone}"><span class="mark">${ic(icon)}</span><h1>${title}</h1><p>${text}</p></div>${body || ''}`, foot });
SC.declined = {
  kind: 'pay',
  render() {
    needPay();
    return problem('bad', 'x', 'Pagamento não aprovado', 'Nada foi cobrado. Seu pedido continua aqui.',
      `${amount()}<div class="col">${btn(ic('card') + 'Tentar de novo ou outro cartão', 'method', 'cartao', 'lg pri')}${btn(ic('pix') + 'Pagar com Pix', 'method', 'pix', 'lg')}${S.pay.ctx === 'pedido' ? btn(ic('cash') + 'Pagar no caixa', 'counter', null, 'lg') : ''}</div>`,
      `${btn('Cancelar', 'cancelAsk', null, 'ghost')}<span class="grow"></span>${btn('Chamar atendente', 'help', null, 'lg')}`);
  }
};
SC.noreply = {
  kind: 'pay',
  render() {
    needPay();
    if (S.pay.stuck) return problem('warn', 'alert', 'Ainda sem resposta', 'Não pague de novo. Mostre este código ao atendente.',
      `<div class="senha">${S.pay.stuck}</div><p class="fine">O caso já apareceu para a equipe conferir.</p>`,
      `<span class="grow"></span>${btn('Voltar ao começo', 'home', null, 'lg')}`);
    return problem('warn', 'clock', 'Conferindo seu pagamento', '<b>Não pague de novo.</b> Estamos perguntando à maquininha.', `${amount()}<div class="spin center"></div><p class="count">Nova consulta em <b id="retry">10</b> s</p>`);
  },
  enter() { retryEvery(10); },
  tests: () => S.pay && S.pay.stuck ? [] : [['Resposta: foi aprovado', 'approve'], ['Resposta: não foi cobrado', 'go', 'declined'], ['Continua sem resposta', 'stuck']]
};
A.stuck = () => {
  const p = needPay(); p.stuck = 'P-' + (205 + DB.pend.length);
  DB.pend.unshift({ cod: p.stuck, txt: 'Cartão de ' + brl(p.total) + ' sem resposta. Conferir na maquininha antes de cobrar de novo.', at: hhmm() });
  DB.alerts.unshift({ at: hhmm(), txt: 'Pagamento a conferir (' + p.stuck + ')' }); save(); clearTimers(); render();
};
SC.pixExpired = {
  kind: 'pay',
  render() {
    needPay();
    return problem('warn', 'clock', 'O tempo do Pix acabou', 'Este código não vale mais. Seu pedido continua aqui.',
      `${amount()}<div class="col">${btn(ic('pix') + 'Gerar outro Pix', 'method', 'pix', 'lg pri')}${btn(ic('card') + 'Pagar com cartão', 'method', 'cartao', 'lg')}</div><p class="fine">Se o dinheiro já saiu da sua conta, ele será devolvido. Fale com o atendente.</p>`,
      `${btn('Cancelar', 'cancelAsk', null, 'ghost')}<span class="grow"></span>`);
  },
  tests: () => [['O Pix caiu depois do tempo', 'latePix']]
};
A.latePix = () => {
  const p = needPay(), cod = 'P-' + (205 + DB.pend.length);
  DB.pend.unshift({ cod, txt: 'Pix de ' + brl(p.total) + ' caiu depois do tempo. Devolver ao cliente.', at: hhmm() }); save();
  toast('Pendência ' + cod + ' criada para estorno.', 'warn');
};
SC.recover = {
  kind: 'pay',
  render() {
    needPay();
    return problem('info', 'refresh', 'Ligando de novo', 'Havia um pagamento em andamento. Consultando a cobrança antes de qualquer coisa.', `${amount()}<div class="spin center"></div><p class="count">Não pague de novo.</p>`);
  },
  enter() { later(() => { S.pay.recovered = true; A.approve(); }, 3500); }
};

/* pagamento aprovado: cada origem conclui do seu jeito */
A.approve = () => {
  const p = needPay(), forma = p.method || 'Crédito';
  if (p.ctx === 'comanda') return finishTabPay(forma);
  if (p.ctx === 'peso') return finishWeighPay(forma);
  const senha = newOrder(forma);
  S.last = { tipo: p.ctx, senha, forma, total: p.total, lines: S.cart.map(l => [l.qty + 'x ' + l.nome, brl(l.qty * l.unit)]), prep: S.cart.some(l => item(l.id).prep), recovered: p.recovered };
  S.cart = []; S.pay = null; go('done');
};
function newOrder(forma, origem) {
  const senha = 'A-' + pad(DB.seq++, 3);
  const items = S.cart.map(l => ({ n: l.nome, q: l.qty, o: [...l.opts, l.obs].filter(Boolean).join(' · '), prep: item(l.id).prep }));
  if (S.mode !== 'ler') DB.orders.push({ senha, at: Date.now(), status: items.some(i => i.prep) ? 'novo' : 'pronto', origem: origem || PONTO.totem, modo: S.eat || 'levar', nome: S.nome, total: cartTotal(), items });
  if (!origem) DB.sales.unshift({ id: senha, at: hhmm(), total: cartTotal(), forma, fiscal: DB.fiscal ? 'ok' : 'pendente', status: 'paga' });
  save(); return senha;
}

/* ---------- pagar no caixa ---------- */
A.counter = () => { const p = needPay(); S.counterCode = 'C-' + (118 + DB.seq); p.counter = true; S.pay = null; go('counter'); };
SC.counter = {
  kind: 'cust',
  render() {
    if (!S.counterCode) S.counterCode = 'C-160';
    return frame({
      title: 'Leve este código ao caixa', sub: 'O caixa abre o seu pedido pronto. Nada precisa ser refeito.',
      body: `<div class="senha">${S.counterCode}</div>${qr(S.counterCode)}<div class="amount"><small>A pagar no caixa</small><b>${brl(cartTotal())}</b></div><p class="fine">O preparo começa depois do pagamento.</p>`,
      foot: `<span class="grow"></span>${btn(ic('printer') + 'Imprimir código', 'printCounter', null, 'lg', !DB.paper)}${btn('Concluir', 'home', null, 'lg pri')}`
    });
  },
  enter() { autoHome(30); }
};
A.printCounter = () => toast('Código ' + S.counterCode + ' impresso.', 'ok');
function autoHome(sec) {
  let left = sec;
  every(() => { if ($('#ov').classList.contains('on')) return; left--; const e = $('#autoleft'); if (e) e.textContent = left; if (left <= 0) A.home(); }, 1000);
}

/* ---------- senha e comprovante ---------- */
SC.done = {
  kind: 'cust',
  render() {
    if (!S.last) S.last = { tipo: 'pedido', senha: 'A-' + pad(DB.seq, 3), forma: 'Crédito', total: 16, lines: [['1x Cappuccino', brl(10)], ['1x Pão de queijo', brl(6)]], prep: true };
    const l = S.last, ler = l.tipo === 'ler', peso = l.tipo === 'peso';
    const head = ler ? 'Compra paga' : peso ? 'Pago' : 'Pedido feito';
    const how = ler ? 'Pode levar seus produtos.' : peso ? 'Guarde o comprovante. Mostre se pedirem.' : l.prep ? 'Retire no balcão quando a senha aparecer no painel.' : 'Retire agora no balcão.';
    return frame({
      noTools: true,
      body: `<div class="state ok"><span class="mark">${ic('check')}</span><h1>${head}</h1><p>${how}</p></div>
      ${ler || peso ? '' : `<div class="senha huge"><small>Sua senha</small>${l.senha}</div>`}
      <p class="count">${brl(l.total)} · ${l.forma}</p>
      ${l.recovered ? '<div class="alert info">O totem religou e confirmou: o pagamento tinha sido aprovado. Não houve cobrança em dobro.</div>' : ''}
      ${!DB.fiscal ? '<div class="alert warn">O cupom fiscal ficou pendente. A equipe envia depois. Seu pedido segue normal.</div>' : ''}
      ${!DB.paper ? '<div class="alert warn">Acabou o papel. Anote a senha ou receba por e-mail.</div>' : ''}
      <section class="grp"><h3>Quer o comprovante?</h3><div class="seg four">
        <button data-a="receipt" data-v="print" aria-pressed="${S.receipt === 'print'}" ${DB.paper && DB.cfg.printer !== 'Nenhuma' ? '' : 'disabled'}>🖨️ Imprimir</button>
        <button data-a="receipt" data-v="mail" aria-pressed="${S.receipt === 'mail'}">✉️ E-mail</button>
        <button data-a="receipt" data-v="qr" aria-pressed="${S.receipt === 'qr'}">🔳 QR</button>
        <button data-a="receipt" data-v="none" aria-pressed="${S.receipt === 'none'}">Sem</button></div></section>
      ${S.receipt === 'print' ? paper([PONTO.nome, ler || peso ? head : 'Senha ' + l.senha, '-', ...l.lines, '-', ['Total', brl(l.total)], l.forma, DB.fiscal ? 'Cupom fiscal (NFC-e) · demonstração' : 'Cupom fiscal pendente']) : ''}
      ${S.receipt === 'qr' ? qr('nota' + l.senha) + '<p class="fine">Leia para guardar o comprovante.</p>' : ''}
      ${l.tipo === 'pedido' && l.prep ? `<div class="track">${qr('acompanhar' + l.senha, 'sm')}<div><b>Acompanhe pelo celular</b><small>Leia o código para saber quando ficar pronto.</small>${btn('Me avise por mensagem', 'phone', null, 'sm')}${btn('Ver como fica no celular', 'go', 'track', 'sm ghost')}</div></div>` : ''}`,
      foot: `<span class="fine">Volta ao começo em <b id="autoleft">30</b> s</span><span class="grow"></span>${btn('Concluir', 'home', null, 'lg pri')}`
    });
  },
  enter() { autoHome(30); }
};
A.receipt = v => {
  if (v === 'mail') return openKb({ title: 'Seu e-mail', hint: 'Usado só para enviar este comprovante.', mail: true, back: 'done', max: 40, check: x => /^\S+@\S+\.\S+$/.test(x.toLowerCase()) ? '' : 'Digite um e-mail completo.', ok: () => { S.receipt = 'mail'; go('done'); toast('Comprovante enviado.', 'ok'); } });
  S.receipt = v; render(); if (v === 'print') toast('Imprimindo.', 'ok'); clearTimers(); autoHome(30);
};
A.phone = () => openKb({ title: 'Seu celular', hint: 'Opcional. Só para avisar que ficou pronto.', num: true, max: 11, back: 'done', skip: true, check: v => v && v.length < 10 ? 'Digite DDD e número.' : '', ok: v => { go('done'); if (v) toast('Vamos avisar quando ficar pronto.', 'ok'); } });
