/* Pedido no totem: começo, cardápio, montar o item, sugestão, conferir, pagar, senha e acompanhamento. */

/* ---------- carrinho ---------- */
const cartQty = () => S.cart.reduce((a, l) => a + l.qty, 0);
const cartSub = () => sum(S.cart, l => l.qty * l.unit);
const cartDisc = () => S.cupom ? round2(cartSub() * CUPONS[S.cupom].pct / 100) : 0;
const cartTotal = () => round2(cartSub() - cartDisc());
const itens = n => n + (n === 1 ? ' item' : ' itens');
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
  { id: 'pedir', t: 'Fazer pedido', d: 'Escolha, pague e retire', a: 'doorPedir' },
  { id: 'comanda', t: 'Pagar comanda', d: 'Leia o cartão e pague', a: 'doorTab' },
  { id: 'pesar', t: 'Pesar', d: 'Prato ou bolo no quilo', a: 'doorWeigh' },
  { id: 'ler', t: 'Ler produtos', d: 'Passe o código de barras', a: 'doorScan' },
  { id: 'lancar', t: 'Pedir na comanda', d: 'Peça agora, pague depois', a: 'doorLancar' }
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
      cls: 'start',
      body: `<div class="hero"><div class="herotxt"><h1>Peça aqui,<br>sem fila</h1><p>Toque para começar</p></div>${pic('combo', 'heroart')}</div>
      <div class="doors start n${doors.length}">${doors.map(d => `<button class="door d-${d.id}" data-a="${d.a}">${pic('door-' + d.id)}<span class="dt"><b>${d.t}</b><small>${d.d}</small></span><i class="go">${ic('next')}</i></button>`).join('')}</div>
      <p class="paywith">${ic('card')}${ic('pix')}<span>Cartão ou Pix. Para pagar em dinheiro, vá ao caixa.</span></p>`
    });
  }
};
A.doorPedir = () => { newSession(); go('menu'); };
A.doorLancar = () => { newSession(); S.mode = 'lancar'; go('menu'); };

/* ---------- cardápio ---------- */
function card(it) {
  const no = bloqueio(it);
  const from = !it.kg && it.grupos && GRUPOS[it.grupos[0]].preco === 'cheio';
  const n = S.cart.filter(l => l.id === it.id).reduce((a, l) => a + l.qty, 0);
  return `<button class="prod ${no ? 'off' : ''} ${n ? 'has' : ''}" data-a="pick" data-v="${it.id}" ${no ? 'disabled' : ''}>
    <span class="shot">${pic(it.id, '', true)}${DB.cfg.destaque[it.id] && !no ? '<i class="ribbon">Destaque</i>' : ''}${n ? `<i class="qtyflag">${n}</i>` : ''}${no ? `<span class="seal">${DB.out[it.id] ? 'Esgotado' : 'Mais tarde'}</span>` : ''}</span>
    <span class="nm">${it.nome}</span><span class="ds">${no ? esc(no) : it.desc}</span>
    <span class="buy"><span class="pr">${from ? '<small>a partir de</small>' : ''}${no ? `<s>${brl(it.preco)}</s>` : brl(it.preco)}${it.kg ? '<em>/kg</em>' : ''}</span>${no ? '' : `<span class="add">${ic(it.kg ? 'scale' : 'plus')}</span>`}</span></button>`;
}
/* a folha só desliza quando abre, não a cada ajuste de quantidade */
const sheetIn = () => { const a = S.peekNew ? 'anim' : ''; S.peekNew = false; return a; };
const peekSheet = () => `<div class="sheetwrap"><div class="sheet cartsheet ${sheetIn()}" role="dialog" aria-modal="true" aria-label="Seu pedido">
  <div class="sheethead"><h2>Seu pedido <small>${itens(cartQty())}</small></h2><button class="round" data-a="peek" aria-label="Fechar">${ic('x')}</button></div>
  <div class="sheetlist">${S.cart.map(lineHtml).join('')}</div>
  <div class="sheetfoot">${btn('Continuar escolhendo', 'peek', null, 'line big')}${btn(`<span>Confirmar</span><b>${brl(cartTotal())}</b>`, 'review', null, 'pri big main')}</div></div></div>`;
SC.menu = {
  kind: 'cust',
  render() {
    const cats = CATS.filter(c => DB.cfg.cats[c.id]);
    if (!cats.some(c => c.id === S.cat)) S.cat = cats[0] ? cats[0].id : '';
    const q = S.q.toLowerCase();
    const list = ITENS.filter(i => DB.cfg.cats[i.cat] && (q ? i.nome.toLowerCase().includes(q) : i.cat === S.cat));
    const banner = DB.cfg.banner && !q && S.mode !== 'lancar' && DB.cfg.cats.combos && !bloqueio(item('combo'));
    const n = cartQty();
    if (!n) S.peek = false;
    return frame({
      cls: 'menu',
      body: `<nav class="rail">${cats.map(c => `<button data-a="cat" data-v="${c.id}" aria-pressed="${!q && c.id === S.cat}">${pic('cat-' + c.id)}<span>${c.nome}</span></button>`).join('')}</nav>
      <div class="pane">
      <div class="mbar"><button class="search" data-a="search">${ic('search')}<span>${S.q ? 'Busca: ' + esc(S.q) : 'Buscar no cardápio'}</span></button>${S.q ? btn(ic('x') + 'Limpar', 'clearQ', null, 'line') : ''}<button class="scanbtn" data-a="codeHelp" aria-label="Ler código">${ic('scan')}<span>Ler código</span></button></div>
      ${banner ? `<button class="banner" data-a="pick" data-v="combo"><span class="bt"><small>Combo da casa</small><b>Lanche e bebida</b><strong>${brl(item('combo').preco)}</strong><em>Montar o meu</em></span>${pic('combo')}</button>` : ''}
      <h1>${q ? 'Resultado da busca' : S.mode === 'lancar' ? 'Para a comanda' : (cats.find(c => c.id === S.cat) || {}).nome || ''}</h1>
      <div class="grid two">${list.map(card).join('') || '<p class="none">Nada encontrado.</p>'}</div></div>`,
      footCls: 'cart',
      foot: `<div class="cartline">${n ? `<span><b>${itens(n)}</b> no seu pedido</span><button class="peekbtn" data-a="peek">${ic('up')}Ver pedido</button>` : '<span>Toque em um produto para começar o pedido</span>'}</div>
        ${btn('Cancelar pedido', 'cancelAsk', null, 'line big')}${btn(`<span>Confirmar</span><b>${brl(cartTotal())}</b>`, 'review', null, 'pri big main', !n)}`,
      extra: S.peek && n ? peekSheet() : ''
    });
  },
  tests: () => [['Ler o código da Coxinha', 'scanCode', '7890007'], ['Ler o código da Água', 'scanCode', '7890005'], [DB.manha ? 'Voltar ao horário de almoço' : 'Simular manhã (antes das 11h)', 'tManha'], [DB.out.paoq ? 'Voltar o Pão de queijo' : 'Acabar o Pão de queijo', 'tOut', 'paoq']]
};
A.cat = v => { S.cat = v; S.q = ''; render(true); };
A.peek = () => { S.peek = !S.peek; S.peekNew = S.peek; render(); };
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

/* ---------- imagem ampliada ---------- */
function zoomInfo(id) {
  if (id.startsWith('cat-')) return { t: (CATS.find(c => 'cat-' + c.id === id) || {}).nome, d: '' };
  if (id.startsWith('obs-')) return { t: ITENS.flatMap(i => i.obs || []).find(x => obsArt(x) === id), d: 'Vale para o preparo do seu item.' };
  const it = item(id);
  if (it) return { t: it.nome, d: it.desc };
  const op = Object.keys(GRUPOS).flatMap(g => GRUPOS[g].ops.map(o => [optArt(g, o.id), o])).find(x => x[0] === id);
  return op ? { t: op[1].nome, d: op[1].desc || '' } : { t: '', d: '' };
}
A.zoom = id => {
  const z = zoomInfo(id);
  ov(`<button class="zoomin" data-a="ovClose" aria-label="Fechar a imagem"><h2>${esc(z.t)}</h2>${pic(id, 'big')}${z.d ? `<p>${esc(z.d)}</p>` : ''}<span class="close">${ic('x')}Toque para fechar</span></button>`, 'zoom');
};

/* ---------- montar o item e combo em passos ---------- */
const bUnit = () => {
  const b = S.build, it = item(b.id);
  return round2(it.preco + (it.grupos || []).reduce((a, g) => a + (b.sel[g] || []).reduce((x, o) => x + GRUPOS[g].ops.find(p => p.id === o).add, 0), 0));
};
const itemSteps = it => [...(it.grupos || []), ...(it.obs ? ['obs'] : [])];
const pickCount = (g, o) => (S.build.sel[g] || []).filter(x => x === o).length;
const optArt = (g, o) => g === 'tamCafe' ? 'cafe-' + o : g === 'tamCam' ? 'camiseta-' + o : o;
const obsArt = o => 'obs-' + o.toLowerCase().replace(/\s+/g, '-');
const GTITLE = { tamCafe: 'Escolha o tamanho', tamCam: 'Escolha o tamanho', addX: 'Quer acrescentar algo?', bebCombo: 'Escolha a bebida' };
const band = (title, sub, status) => `<div class="band"><div><h3>${title}</h3><small>${sub}</small></div>${status}</div>`;
const doneMark = () => `<span class="okmark" aria-label="Escolhido">${ic('check')}</span>`;
function groupHtml(it, g) {
  const G = GRUPOS[g], sel = S.build.sel[g] || [];
  const status = sel.length && sel.length >= G.min ? doneMark() : G.min ? '<span class="tag wait">Obrigatório</span>' : '<span class="tag">Opcional</span>';
  const head = band(GTITLE[g] || G.nome, G.rep ? 'Até ' + G.max + ' adicionais' : 'Escolha uma opção', status);
  if (G.rep) {
    return `<section class="grp">${head}<div class="choices">${G.ops.map(o => {
      const n = pickCount(g, o.id), id = optArt(g, o.id), full = sel.length >= G.max;
      return `<div class="choice rep ${n ? 'on' : ''}"><button class="shot" data-a="zoom" data-v="${id}" aria-label="Ampliar ${o.nome}">${pic(id, '', true)}</button><b>${o.nome}</b><small>${o.desc || ''}</small><span class="pr">+ ${brl(o.add)}</span>${stepper(n, 'optQty', g + ':' + o.id, !n, full)}</div>`;
    }).join('')}</div></section>`;
  }
  return `<section class="grp">${head}<div class="choices">${G.ops.map(o => `<button class="choice" data-a="opt" data-v="${g}:${o.id}" aria-pressed="${sel.includes(o.id)}"><span class="shot">${pic(optArt(g, o.id), '', true)}</span><b>${o.nome}</b><small>${o.desc || ''}</small><span class="pr">${G.preco === 'cheio' ? brl(it.preco + o.add) : o.add ? '+ ' + brl(o.add) : 'Incluído'}</span><i class="mark">${ic('check')}</i></button>`).join('')}</div></section>`;
}
const obsHtml = it => `<section class="grp">${band('Alguma observação?', 'Toque no que quiser', S.build.obs.length || S.build.note ? doneMark() : '<span class="tag">Opcional</span>')}<div class="choices obs">${it.obs.map(o => `<button class="choice" data-a="obs" data-v="${o}" aria-pressed="${S.build.obs.includes(o)}"><span class="shot">${pic(obsArt(o), '', true)}</span><b>${o}</b><i class="mark">${ic('check')}</i></button>`).join('')}</div>${btn(ic('edit') + (S.build.note ? esc(S.build.note) : 'Escrever observação'), 'obsKb', null, 'line lg')}</section>`;
const stepper = (v, a, k, noLess, noMore) => `<span class="stepper"><button data-a="${a}" data-v="${esc(k)}:-1" aria-label="Menos" ${noLess ? 'disabled' : ''}>${ic('minus')}</button><b>${v}</b><button class="more" data-a="${a}" data-v="${esc(k)}:1" aria-label="Mais" ${noMore ? 'disabled' : ''}>${ic('plus')}</button></span>`;
SC.item = {
  kind: 'cust',
  render() {
    if (!S.build) S.build = { id: 'xsalada', step: 0, sel: {}, obs: [], note: '', qty: 1, edit: null };
    const b = S.build, it = item(b.id), steps = itemSteps(it), g = steps[b.step], last = b.step === steps.length - 1;
    const need = g === 'obs' || (b.sel[g] || []).length >= GRUPOS[g].min;
    return frame({
      noTop: true,
      bar: `<div class="stephead"><button class="round" data-a="bBack" aria-label="Voltar">${ic('back')}</button><b>Etapa do pedido</b><span class="stepn">${b.step + 1}/${steps.length}</span>${tools({ mini: true })}</div>
        <div class="stepbar"><em style="width:${(b.step + 1) / steps.length * 100}%"></em></div>
        <div class="phero"><button class="heroimg" data-a="zoom" data-v="${it.id}" aria-label="Ampliar ${it.nome}">${pic(it.id, '', true)}<i>${ic('zoom')}</i></button>
          <div><h1>${it.nome}</h1><p>${it.desc}</p><strong>${brl(bUnit())}</strong><small>Toque nas imagens para ampliar</small></div></div>`,
      cls: 'build',
      body: g === 'obs' ? obsHtml(it) : groupHtml(it, g),
      footCls: 'buildfoot',
      foot: `${btn(S.mode === 'ler' || b.edit ? 'Voltar' : 'Cardápio', 'bMenu', null, 'line big')}${last ? stepper(b.qty, 'bQty', 'q', b.qty <= 1) : ''}${btn(`<span>${last ? (b.edit ? 'Salvar' : 'Adicionar') : 'Próximo'}</span><b>${brl(bUnit() * b.qty)}</b>`, 'bNext', null, 'pri big main', !need)}`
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
A.bMenu = () => go(bReturn());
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
    return SC.review.render() + `<div class="sheetwrap"><div class="sheet sugsheet anim" role="dialog" aria-modal="true" aria-label="Sugestão">
      <h2>Vai bem junto</h2><p>Que tal levar também?</p><div class="sug">${pic(it.id, '', true)}<b>${it.nome}</b><small>${it.desc}</small><strong>+ ${brl(it.preco)}</strong></div>
      <div class="pair">${btn('Não, obrigado', 'go', 'review', 'line big')}${btn('Adicionar', 'sugAdd', it.id, 'pri big')}</div></div></div>`;
  }
};
A.sugAdd = id => { const it = item(id); addLine(it, it.preco, [], {}, '', 1); go('review'); toast(it.nome + ' entrou no pedido', 'ok'); };

/* ---------- conferir ---------- */
const lineHtml = l => {
  const it = item(l.id), det = [...l.opts, l.obs].filter(Boolean);
  return `<div class="oline"><div class="thumb">${pic(l.id, '', true)}${it.grupos ? `<button class="pencil" data-a="edit" data-v="${esc(l.key)}" aria-label="Editar ${l.nome}">${ic('edit')}</button>` : ''}</div>
  <div class="ln"><b>${l.qty} × ${l.nome}</b>${det.length ? `<ul>${det.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}</div>
  <div class="lv"><b>${brl(l.qty * l.unit)}</b><span class="ctrl">${l.qty > 1
    ? `<button data-a="qty" data-v="${esc(l.key)}:-1" aria-label="Menos">${ic('minus')}</button>`
    : `<button data-a="remove" data-v="${esc(l.key)}" aria-label="Remover ${l.nome}">${ic('trash')}</button>`}<b>${l.qty}</b><button class="more" data-a="qty" data-v="${esc(l.key)}:1" aria-label="Mais">${ic('plus')}</button></span></div></div>`;
};
const sumsHtml = () => `<div class="sums"><div><span>Subtotal</span><span>${brl(cartSub())}</span></div><div class="ok"><span>Desconto${S.cupom ? ' · ' + S.cupom : ''}</span><span>− ${brl(cartDisc())}</span></div><div class="tot"><span>Total</span><b>${brl(cartTotal())}</b></div></div>`;
SC.review = {
  kind: 'cust',
  render() {
    if (!S.cart.length) return frame({ title: 'Seu pedido está vazio', cls: 'mid', body: `<div class="empty">${pic('door-lancar')}<p>Escolha algo gostoso no cardápio.</p></div>`, foot: `<span class="grow"></span>${btn('Ver o cardápio', 'go', 'menu', 'pri big main')}` });
    const lancar = S.mode === 'lancar';
    return frame({
      title: 'Confira seu pedido', sub: itens(cartQty()),
      body: `${S.cart.map(lineHtml).join('')}
      <div class="extras">
        ${btn(S.nome ? 'Nome: ' + esc(S.nome) : 'Seu nome (opcional)', 'nome', null, 'line')}
        ${lancar ? '' : btn(S.cpf ? 'CPF informado ✓' : 'CPF na nota (opcional)', 'cpf', null, 'line')}
        ${lancar ? '' : btn(S.cupom ? 'Cupom ' + S.cupom + ' ✓' : ic('ticket') + 'Tenho cupom', 'cupom', null, 'line')}
        ${S.cupom ? btn('Tirar cupom', 'noCupom', null, 'ghost') : ''}
      </div>
      ${cancelLink()}`,
      footCls: 'summary',
      foot: `${sumsHtml()}${btn('Continuar comprando', 'go', 'menu', 'line big')}${btn('<span>Continuar</span>' + ic('next'), 'go', 'where', 'pri big main')}`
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
const cancelLink = () => `<div class="cancelrow">${btn('Cancelar pedido', 'cancelAsk', null, 'danger')}</div>`;
SC.where = {
  kind: 'cust',
  render() {
    if (!S.cart.length) addLine(item('capp'), 10, [], {}, '', 1);
    return frame({
      title: 'Vai comer aqui ou levar?',
      cls: 'mid',
      body: `<div class="doors pick"><button class="door" data-a="eat" data-v="aqui" aria-pressed="${S.eat === 'aqui'}">${ic('dine')}<b>Comer aqui</b></button>
        <button class="door" data-a="eat" data-v="levar" aria-pressed="${S.eat === 'levar'}">${ic('bag')}<b>Para levar</b></button></div>${cancelLink()}`,
      foot: `${backBtn('go', 'review')}<span class="grow"></span><span class="ftotal"><small>Total</small><b>${brl(cartTotal())}</b></span>`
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
const payCard = (a, v, icon, t, d, on) => `<button class="door" data-a="${a}"${v ? ` data-v="${v}"` : ''} aria-pressed="${!!on}"><span class="ib">${ic(icon)}</span><span class="dt"><b>${t}</b><small>${d}</small></span></button>`;
SC.pay = {
  kind: 'cust',
  render() {
    const p = needPay();
    return frame({
      title: 'Como quer pagar?',
      cls: 'mid',
      body: `${amount()}<div class="doors pay">
        ${payCard('method', 'credito', 'card', 'Crédito', 'Na maquininha', p.method === 'Crédito')}
        ${payCard('method', 'debito', 'card', 'Débito', 'Na maquininha', p.method === 'Débito')}
        ${payCard('method', 'pix', 'pix', 'Pix', 'QR na tela', p.method === 'Pix')}
        ${p.ctx === 'pedido' ? payCard('counter', '', 'cash', 'No caixa', 'Dinheiro: leve um código') : ''}</div>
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
      cls: 'mid',
      body: `${amount()}<div class="term"><div class="waves"><i></i><i></i><i></i>${pic('maquininha')}</div><p class="readstate"><span class="spin sm"></span> Maquininha ${esc(DB.cfg.term)} esperando o cartão</p></div>`,
      foot: `${btn('Cancelar o pagamento', 'go', 'pay', 'line big')}<span class="grow"></span>`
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
      cls: 'mid',
      body: `${amount()}<div class="qrbox">${qr('pix' + S.pay.total, 'xl')}</div><p class="timer">${ic('clock')}<span>Este código vale por <b id="pixleft">1:30</b></span></p>`,
      foot: `${btn('Cancelar o Pix', 'go', 'pay', 'line big')}<span class="grow"></span>`
    });
  },
  enter() {
    let left = 90;
    every(() => { left--; const e = $('#pixleft'); if (e) e.textContent = Math.floor(left / 60) + ':' + pad(left % 60, 2); if (left <= 0) go('pixExpired'); }, 1000);
  },
  tests: () => [['Pix pago', 'approve'], ['Deixar o Pix expirar', 'go', 'pixExpired'], ['Cobrou e o totem desligou', 'go', 'recover']]
};
const problem = (tone, icon, title, text, body, foot) => frame({ noTools: true, cls: 'mid', body: `<div class="state ${tone}"><span class="mark">${ic(icon)}</span><h1>${title}</h1><p>${text}</p></div>${body || ''}`, foot });
SC.declined = {
  kind: 'pay',
  render() {
    needPay();
    return problem('bad', 'x', 'Pagamento não aprovado', 'Nada foi cobrado. Seu pedido continua aqui.',
      `${amount()}<div class="col">${btn(ic('card') + 'Tentar de novo ou outro cartão', 'method', 'cartao', 'lg pri')}${btn(ic('pix') + 'Pagar com Pix', 'method', 'pix', 'lg line')}${S.pay.ctx === 'pedido' ? btn(ic('cash') + 'Pagar no caixa', 'counter', null, 'lg line') : ''}</div>`,
      `${btn('Cancelar', 'cancelAsk', null, 'ghost')}<span class="grow"></span>${btn('Chamar atendente', 'help', null, 'lg line')}`);
  }
};
SC.noreply = {
  kind: 'pay',
  render() {
    needPay();
    if (S.pay.stuck) return problem('warn', 'alert', 'Ainda sem resposta', 'Não pague de novo. Mostre este código ao atendente.',
      `<div class="senha">${S.pay.stuck}</div><p class="fine">O caso já apareceu para a equipe conferir.</p>`,
      `<span class="grow"></span>${btn('Voltar ao começo', 'home', null, 'lg pri')}`);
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
      `${amount()}<div class="col">${btn(ic('pix') + 'Gerar outro Pix', 'method', 'pix', 'lg pri')}${btn(ic('card') + 'Pagar com cartão', 'method', 'cartao', 'lg line')}</div><p class="fine">Se o dinheiro já saiu da sua conta, ele será devolvido. Fale com o atendente.</p>`,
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
  const items = S.cart.map(l => ({ id: l.id, n: l.nome, q: l.qty, o: [...l.opts, l.obs].filter(Boolean).join(' · '), prep: item(l.id).prep }));
  if (S.mode !== 'ler') DB.orders.push({ senha, at: Date.now(), status: items.some(i => i.prep) ? 'novo' : 'pronto', origem: origem || PONTO.totem, modo: S.eat || 'levar', nome: S.nome, total: cartTotal(), items });
  if (S.mode !== 'ler') printOrder(senha, items, S.eat || 'levar', S.nome);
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
      cls: 'mid',
      body: `<div class="senha">${S.counterCode}</div><div class="qrbox">${qr(S.counterCode)}</div><div class="amount"><small>A pagar no caixa</small><b>${brl(cartTotal())}</b></div><p class="fine">O preparo começa depois do pagamento.</p>`,
      foot: `<span class="grow"></span>${btn(ic('printer') + 'Imprimir código', 'printCounter', null, 'line big', !DB.paper)}${btn('Concluir', 'home', null, 'pri big')}`
    });
  },
  enter() { autoHome(30); }
};
A.printCounter = () => { addJob('comprovante', 'Código ' + S.counterCode, [PONTO.nome, 'Pagar no caixa', S.counterCode, '-', ['Total', brl(cartTotal())]]); toast('Código ' + S.counterCode + ' na impressora.', 'ok'); };
function autoHome(sec) {
  let left = sec;
  every(() => {
    if ($('#ov').classList.contains('on')) return;
    left--;
    const e = $('#autoleft'), r = $('#ring');
    if (e) e.textContent = left;
    if (r) r.style.strokeDashoffset = 100 - left / sec * 100;
    if (left <= 0) A.home();
  }, 1000);
}

/* ---------- senha e comprovante ---------- */
const exitRing = sec => `<button class="exit" data-a="home" aria-label="Sair agora"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle id="ring" cx="60" cy="60" r="52" pathLength="100"/></svg><span><small>aperte para</small><b>SAIR</b><small>em <i id="autoleft">${sec}</i> s</small></span></button>`;
SC.done = {
  kind: 'cust',
  render() {
    if (!S.last) S.last = { tipo: 'pedido', senha: 'A-' + pad(DB.seq, 3), forma: 'Crédito', total: 16, lines: [['1x Cappuccino', brl(10)], ['1x Pão de queijo', brl(6)]], prep: true };
    const l = S.last, ler = l.tipo === 'ler', peso = l.tipo === 'peso';
    const head = ler ? 'Compra paga!' : 'Pagamento aprovado!';
    const how = ler ? 'Pode levar seus produtos.' : peso ? 'Guarde o comprovante. Mostre se pedirem.' : l.prep ? 'Retire no balcão quando a senha aparecer no painel.' : 'Retire agora no balcão.';
    const canPrint = DB.paper && clientPrinter();
    return frame({
      noTop: true,
      cls: 'done',
      body: `<div class="approved"><span class="mark">${ic('check')}</span><h1>${head}</h1><p>${brl(l.total)} · ${l.forma}</p></div>
      <div class="donebody">
      ${ler || peso ? '' : `<div class="senha huge"><small>Sua senha</small>${l.senha}</div>`}
      <p class="how">${how}</p>
      ${l.recovered ? '<div class="alert info">O totem religou e confirmou: o pagamento tinha sido aprovado. Não houve cobrança em dobro.</div>' : ''}
      ${!DB.fiscal ? '<div class="alert warn">O cupom fiscal ficou pendente. A equipe envia depois. Seu pedido segue normal.</div>' : ''}
      ${!DB.paper ? '<div class="alert warn">Acabou o papel. Anote a senha ou receba por e-mail.</div>' : ''}
      ${l.tipo === 'pedido' && l.prep ? `<div class="track">${qr('acompanhar' + l.senha, 'sm')}<div><b>Acompanhe seu pedido</b><small>Leia o código com o celular para saber quando ficar pronto.</small><span class="row2">${btn('Me avise por mensagem', 'phone', null, 'sm line')}${btn('Ver no celular', 'go', 'track', 'sm ghost')}</span></div></div>` : ''}
      ${exitRing(30)}
      <div class="papers"><p>Precisa do papel?</p>
        ${btn(ic('printer') + (S.receipt === 'print' ? 'Comprovante a caminho' : 'Imprimir comprovante'), 'receipt', 'print', 'pri big', !canPrint)}
        <div class="row2">${btn(S.receipt === 'mail' ? 'E-mail enviado ✓' : 'Receber por e-mail', 'receipt', 'mail', 'line')}${btn('Comprovante por QR', 'receipt', 'qr', 'line')}</div></div>
      ${S.receipt === 'print' ? paper(receiptLines(l)) : ''}
      ${S.receipt === 'qr' ? `<div class="qrbox">${qr('nota' + l.senha)}</div><p class="fine">Leia para guardar o comprovante.</p>` : ''}
      </div>`
    });
  },
  enter() { autoHome(30); }
};
const receiptLines = l => [PONTO.nome, l.tipo === 'ler' ? 'Compra paga' : l.tipo === 'peso' ? 'Pago' : 'Senha ' + l.senha, '-', ...l.lines, '-', ['Total', brl(l.total)], l.forma, DB.fiscal ? 'Cupom fiscal (NFC-e) · demonstração' : 'Cupom fiscal pendente'];
const printReceipt = l => addJob('comprovante', 'Comprovante ' + l.senha, receiptLines(l));
A.receipt = v => {
  if (v === 'mail') return openKb({ title: 'Seu e-mail', hint: 'Usado só para enviar este comprovante.', mail: true, back: 'done', max: 40, check: x => /^\S+@\S+\.\S+$/.test(x.toLowerCase()) ? '' : 'Digite um e-mail completo.', ok: () => { S.receipt = 'mail'; go('done'); toast('Comprovante enviado.', 'ok'); } });
  if (v === 'print' && S.receipt !== 'print') { printReceipt(S.last); toast('Imprimindo.', 'ok'); }
  S.receipt = v; render(); clearTimers(); autoHome(30);
};
A.phone = () => openKb({ title: 'Seu celular', hint: 'Opcional. Só para avisar que ficou pronto.', num: true, max: 11, back: 'done', skip: true, check: v => v && v.length < 10 ? 'Digite DDD e número.' : '', ok: v => { go('done'); if (v) toast('Vamos avisar quando ficar pronto.', 'ok'); } });
