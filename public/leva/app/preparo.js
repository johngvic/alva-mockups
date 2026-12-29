/* Alva PDV V2 · fila de preparo (cozinha e balcão) e painel de senhas. */
const ORD_STEP = ['novo', 'preparo', 'pronto', 'entregue'];
const ORD_TXT = { novo: 'Novo', preparo: 'Em preparo', pronto: 'Pronto', entregue: 'Entregue' };
const ORD_NEXT = { novo: 'Começar', preparo: 'Marcar pronto', pronto: 'Entregue' };

/* cria o pedido só com o que precisa de preparo; devolve null se não houver nada */
function makeOrder(lines, origin, nome, quiet) {
  const l = lines.filter(x => x.prep);
  if (!l.length) return null;
  const senha = 'A-' + pad(++S.db.senha, 3);
  const o = { id: 'o' + Date.now() + Math.floor(Math.random() * 999), senha, origin, nome: nome || '', status: 'novo', at: Date.now(), since: Date.now(), items: l.map(x => ({ qty: qtyTxt(x), name: x.name, opts: (x.opts || []).join(', '), obs: x.obs || '', setor: x.prep })) };
  S.db.orders.push(o); if (S.db.orders.length > 60) S.db.orders.shift();
  if (!quiet) {
    if (o.items.some(i => i.setor === 'Cozinha')) printKitchen(o);
    save();
  }
  return o;
}
const printKitchen = o => printText('cozinha', 'Cozinha ' + o.senha, 'COZINHA · SENHA ' + o.senha + '\n' + o.origin + (o.nome ? ' · ' + o.nome : '') + '\n' + hhmm(o.at) + '\n--------------------------------\n' + o.items.filter(i => i.setor === 'Cozinha').map(i => i.qty + ' ' + i.name + (i.opts ? '\n   + ' + i.opts : '') + (i.obs ? '\n   OBS: ' + i.obs : '')).join('\n'), 'Preparo');
const printSenha = o => printText('expedicao', 'Senha ' + o.senha, '        SUA SENHA\n\n          ' + o.senha + '\n\n' + (o.nome ? o.nome + '\n' : '') + 'Retire no balcão\n' + dmy(o.at), 'Preparo');

const ordMin = o => Math.floor((Date.now() - o.at) / 60000);
const ordCls = o => o.status === 'pronto' || o.status === 'entregue' ? '' : ordMin(o) >= 10 ? 'late' : ordMin(o) >= 5 ? 'warn' : '';
const prepTabs = cur => `<div class="utabs" role="tablist">${[['prep', 'Fila de preparo'], ['board', 'Painel de senhas']].map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}</button>`).join('')}</div>`;
function prepView() {
  const set = S.psetor || 'Todos';
  const list = S.db.orders.filter(o => set === 'Todos' || o.items.some(i => i.setor === set));
  const col = st => {
    const l = list.filter(o => o.status === st);
    if (st === 'entregue') l.reverse().splice(5);
    return `<div class="kcol"><h3>${ORD_TXT[st]} <span>${l.length}</span></h3>${l.map(o => `<div class="kcard ${ordCls(o)} ${o.cancel ? 'canc' : ''}"><div class="row"><b class="senha">${o.senha}</b><span class="tg ${ordCls(o) === 'late' ? 'bad' : ordCls(o) === 'warn' ? 'wait' : 'mut'}">${ordMin(o)} min</span></div>
      <small>${esc(o.origin)}${o.nome ? ' · ' + esc(o.nome) : ''}</small>
      <ul>${o.items.filter(i => set === 'Todos' || i.setor === set).map(i => `<li><b>${esc(i.qty)}</b> ${esc(i.name)}${i.opts ? `<small>+ ${esc(i.opts)}</small>` : ''}${i.obs ? `<small class="obs">Obs.: ${esc(i.obs)}</small>` : ''}</li>`).join('')}</ul>
      ${o.cancel ? '<span class="tg bad">Cancelado: não preparar</span><button class="btn sm" data-a="ordDrop" data-v="' + o.id + '">Tirar da fila</button>' : `<div class="tb">${st !== 'novo' ? `<button class="btn sm ghost" data-a="ordBack" data-v="${o.id}">Desfazer</button>` : ''}<button class="btn sm ghost" data-a="ordPrint" data-v="${o.id}" aria-label="Imprimir na cozinha">${ic('printer')}</button><span class="grow"></span>${ORD_NEXT[st] ? `<button class="btn sm ${st === 'preparo' ? 'ok' : 'pri'}" data-a="ordNext" data-v="${o.id}">${ORD_NEXT[st]}</button>` : ''}</div>`}</div>`).join('') || '<p class="note">Nada aqui.</p>'}</div>`;
  };
  return `<div class="pg wide"><h1>Preparo</h1>${prepTabs('prep')}<div class="tb"><div class="seg">${['Todos', 'Cozinha', 'Balcão'].map(x => `<button data-a="psetor" data-v="${x}" aria-pressed="${set === x}">${x}</button>`).join('')}</div><span class="grow"></span><span class="note">Amarelo a partir de 5 min, vermelho a partir de 10.</span></div>
   <div class="kanban">${ORD_STEP.map(col).join('')}</div>
   <div class="simbar"><span>Simular</span><button data-a="ordSim">Pedido do totem</button></div></div>`;
}
function boardView() {
  const a = S.db.orders.filter(o => (o.status === 'novo' || o.status === 'preparo') && !o.cancel), b = S.db.orders.filter(o => o.status === 'pronto');
  return `<div class="pg wide"><h1>Preparo</h1>${prepTabs('board')}<p class="sub">É o que aparece na TV do salão.</p>
   <div class="tvboard"><div><h2>Preparando</h2><div class="nums">${a.map(o => `<span>${o.senha}${o.nome ? `<small>${esc(o.nome)}</small>` : ''}</span>`).join('') || '<em>—</em>'}</div></div>
   <div class="ready"><h2>Pronto</h2><div class="nums">${b.map(o => `<button data-a="ordCall" data-v="${o.id}" title="Chamar de novo">${o.senha}${o.nome ? `<small>${esc(o.nome)}</small>` : ''}</button>`).join('') || '<em>—</em>'}</div></div></div>
   <p class="note">Toque numa senha pronta para chamar de novo. Sem conexão, a TV mantém a última lista.</p></div>`;
}
PAGES.prep = prepView; PAGES.board = boardView;
const ordOf = id => S.db.orders.find(o => o.id === id);
Object.assign(A, {
  psetor(v) { S.psetor = v; render(); },
  ordNext(v) { const o = ordOf(v); o.status = ORD_STEP[ORD_STEP.indexOf(o.status) + 1]; o.since = Date.now(); save(); render(); if (o.status === 'pronto') toast('ok', 'Senha ' + o.senha + ' no painel como pronta.'); },
  ordBack(v) { const o = ordOf(v); o.status = ORD_STEP[ORD_STEP.indexOf(o.status) - 1]; save(); render(); },
  ordPrint(v) { printKitchen(ordOf(v)); toast('ok', 'Pedido na fila da impressora da cozinha.'); },
  ordDrop(v) { S.db.orders = S.db.orders.filter(o => o.id !== v); save(); render(); },
  ordCall(v) { toast('ok', 'Chamando a senha ' + ordOf(v).senha + ' de novo.'); },
  ordSim() { const o = makeOrder([{ qty: 1, unit: 'un', name: 'X-salada', opts: ['Bacon +4,00'], obs: 'sem tomate', prep: 'Cozinha' }, { qty: 1, unit: 'un', name: 'Suco natural', opts: [], prep: 'Balcão' }], 'Totem 1', 'Ana'); render(); toast('ok', 'Pedido do totem: senha ' + o.senha + '.'); }
});
