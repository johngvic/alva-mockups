/* Comanda: ler, conta, juntar, dividir, pagar, já paga, lançar pedido e conferir a saída. */
const tabItems = () => S.tabIds.flatMap(id => DB.tabs[id].items.map(i => Object.assign({ tab: id }, i)));
const tabTotal = () => sum(tabItems(), i => i.v);
const tabPaid = () => sum(S.tabIds, id => DB.tabs[id].pago);
const tabDue = () => Math.max(0, round2(tabTotal() - tabPaid()));
function needTab() { if (!S.tabIds.length) { const id = Object.keys(DB.tabs).find(k => DB.tabs[k].status === 'aberta'); if (id) S.tabIds = [id]; else { DB.tabs = SEED().tabs; save(); S.tabIds = ['015']; } } }

A.doorTab = () => { newSession(); S.mode = 'comanda'; go('tabRead'); };

/* devolve '' quando a comanda pode ser usada; senão, abre a tela do problema */
function useTab(id) {
  id = pad(String(id).replace(/\D/g, ''), 3);
  if (!DB.online) { go('offline'); return 'x'; }
  const t = DB.tabs[id];
  const lancar = S.mode === 'lancar' || S.mode === 'peso';
  if (!t || t.status === 'perdida') S.tabMsg = { tone: 'bad', icon: 'x', t: 'Comanda ' + id, s: 'Não podemos usar esta comanda aqui. Procure o caixa.' };
  else if (t.status === 'em_pagamento' && t.por !== PONTO.totem) S.tabMsg = { tone: 'warn', icon: 'clock', t: 'Esta comanda está sendo paga', s: 'Ela está em uso em outro aparelho (' + t.por + '). Aguarde.' };
  else if (!lancar && t.status === 'paga') S.tabMsg = { tone: 'info', icon: 'check', t: 'Comanda ' + id + ' já paga', s: 'Sem consumo em aberto. Último pagamento às ' + t.pagaAs + '.' };
  else if (!lancar && !t.items.length) S.tabMsg = { tone: 'info', icon: 'ticket', t: 'Sem consumo', s: 'Não há nada lançado na comanda ' + id + '.' };
  else return '';
  go('tabProblem'); return 'x';
}
const tabNumbers = [['015', 'aberta'], ['027', 'aberta'], ['080', 'vazia'], ['042', 'já paga'], ['055', 'em uso'], ['066', 'perdida']];
const tabTests = () => tabNumbers.map(([n, s]) => ['Encostar a comanda ' + n + ' (' + s + ')', 'readTab', n]);
const typeTab = () => openKb({ title: 'Número da comanda', num: true, max: 3, back: S.screen, check: v => v ? '' : 'Digite o número.', ok: v => A.readTab(v) });
A.typeTab = typeTab;

A.readTab = n => {
  const id = pad(String(n).replace(/\D/g, ''), 3);
  if (useTab(id)) return;
  if (S.mode === 'lancar') return postToTab(id);
  if (S.mode === 'peso') return postWeigh(id);
  if (S.tabIds.includes(id)) { go('bill'); toast('Essa comanda já está na conta.', 'warn'); return; }
  S.tabIds.push(id); S.split = null; go(S.tabIds.length === 1 ? 'tabConfirm' : 'bill');
};
SC.tabRead = {
  kind: 'cust',
  render() {
    const t = S.mode === 'lancar' ? 'Encoste a comanda para lançar' : S.mode === 'peso' ? 'Encoste sua comanda' : S.tabIds.length ? 'Encoste a outra comanda' : 'Encoste a comanda no leitor';
    return frame({
      title: t, sub: 'O código de barras fica virado para o leitor.',
      body: `<div class="reader tabr"><div class="beam"></div>${ic('scan')}<b>Encoste aqui</b></div><p class="readstate"><span class="spin sm"></span> Aguardando a leitura</p>${btn('Digitar o número', 'typeTab', null, 'lg')}`,
      foot: `${backBtn('go', S.mode === 'lancar' ? 'review' : S.mode === 'peso' ? 'weigh' : S.tabIds.length ? 'bill' : 'home')}<span class="grow"></span>${btn('Cancelar', 'home', null, 'ghost')}`
    });
  },
  tests: tabTests
};
SC.tabProblem = {
  kind: 'cust',
  render() {
    const m = S.tabMsg || (S.tabMsg = { tone: 'info', icon: 'check', t: 'Comanda 042 já paga', s: 'Sem consumo em aberto. Último pagamento às 12:41.' });
    return problem(m.tone, m.icon, m.t, m.s, '',
      `${btn('Ler outra comanda', 'go', 'tabRead', 'lg')}<span class="grow"></span>${btn('Chamar atendente', 'help', null, 'lg')}${btn('Início', 'home', null, 'lg pri')}`);
  },
  enter() { later(A.home, 20000); }
};

/* ---------- confirmação da leitura ---------- */
SC.tabConfirm = {
  kind: 'cust',
  render() {
    needTab();
    const items = tabItems(), opened = items.map(i => i.at).sort()[0] || hhmm();
    return frame({
      title: 'É esta a sua comanda?', sub: 'Leitura feita.',
      body: `<div class="tabcard"><small>Comanda</small><b>${S.tabIds.join(' + ')}</b>
        <div><span>Aberta às</span><strong>${opened}</strong></div><div><span>Itens</span><strong>${items.length}</strong></div><div class="tot"><span>A pagar</span><strong>${brl(tabDue())}</strong></div></div>
        ${btn(ic('search') + 'Ver os itens', 'go', 'bill', 'lg')}`,
      foot: `${btn(ic('x') + 'Não é a minha', 'doorTab', null, 'ghost')}${btn('Pagar ' + brl(tabDue()), 'payTab', null, 'lg pri main', !tabDue())}`
    });
  }
};

/* ---------- conta ---------- */
SC.bill = {
  kind: 'cust',
  render() {
    needTab();
    return frame({
      title: S.tabIds.length > 1 ? 'Contas juntas' : 'Comanda ' + S.tabIds[0], sub: 'Confira antes de pagar. Para tirar um item, chame o caixa.',
      body: `${S.tabIds.map(id => { const t = DB.tabs[id]; return `<section class="bill"><h3>Comanda ${id}${S.tabIds.length > 1 ? btn(ic('x') + 'Tirar', 'tabDrop', id, 'sm ghost') : ''}${t.pago ? `<span class="tag wait">Paga em parte: ${brl(t.pago)}</span>` : ''}</h3>
        ${t.items.map(i => `<div class="bl ${i.paid ? 'paid' : ''}"><span class="hr">${i.at}</span><span>${esc(i.n)}<small>${i.de}${i.paid ? ' · pago' : ''}</small></span><b>${brl(i.v)}</b></div>`).join('')}</section>`; }).join('')}
        <div class="row2">${btn(ic('scan') + 'Juntar outra comanda', 'go', 'tabRead')}${btn('Dividir a conta', 'split')}</div>
        ${btn(S.cpf ? 'CPF informado ✓' : 'CPF na nota (opcional)', 'cpf')}
        <div class="sums">${tabPaid() ? `<div><span>Consumo</span><span>${brl(tabTotal())}</span></div><div class="ok"><span>Já pago</span><span>− ${brl(tabPaid())}</span></div>` : ''}<div class="tot"><span>A pagar</span><b>${brl(tabDue())}</b></div></div>`,
      foot: `${btn(ic('x') + 'Sair', 'home', null, 'ghost')}<span class="grow"></span>${btn('Pagar ' + brl(tabDue()), 'payTab', null, 'lg pri', !tabDue())}`
    });
  }
};
A.tabDrop = id => { S.tabIds = S.tabIds.filter(x => x !== id); S.split = null; render(); };
function startTabPay(value, kind) {
  if (!DB.online) return go('offline');
  for (const id of S.tabIds) { const t = DB.tabs[id]; if (t.status === 'em_pagamento' && t.por !== PONTO.totem) return void useTab(id); }
  S.tabIds.forEach(id => { DB.tabs[id].status = 'em_pagamento'; DB.tabs[id].por = PONTO.totem; }); save();
  S.pay = { ctx: 'comanda', total: value, back: kind ? 'split' : 'bill', kind }; go('pay');
}
A.payTab = () => startTabPay(tabDue());

/* ---------- dividir ---------- */
A.split = () => { S.split = { type: 'itens', sel: [], people: 2 }; go('split'); };
function splitValue() {
  const p = S.split;
  if (p.type === 'pessoas') return Math.min(tabDue(), Math.ceil(tabDue() / p.people * 100) / 100);
  return Math.min(tabDue(), sum(tabItems().filter(i => p.sel.includes(i.u)), i => i.v));
}
SC.split = {
  kind: 'cust',
  render() {
    needTab(); if (!S.split) S.split = { type: 'itens', sel: [], people: 2 };
    const p = S.split, v = splitValue();
    return frame({
      title: 'Dividir a conta', sub: 'A comanda fica "paga em parte" até completar.',
      body: `<div class="seg"><button data-a="splitType" data-v="itens" aria-pressed="${p.type === 'itens'}">Pagar só meus itens</button><button data-a="splitType" data-v="pessoas" aria-pressed="${p.type === 'pessoas'}">Dividir por pessoas</button></div>
        ${p.type === 'itens'
          ? tabItems().filter(i => !i.paid).map(i => `<button class="opt" data-a="splitItem" data-v="${i.u}" aria-pressed="${p.sel.includes(i.u)}"><i class="chk"></i><b>${esc(i.n)}<small>Comanda ${i.tab}</small></b><span>${brl(i.v)}</span></button>`).join('')
          : `<div class="people"><p>Quantas pessoas?</p>${stepper(p.people, 'people', 'p')}<p class="note">Cada uma paga sua parte, uma de cada vez.</p></div>`}
        <div class="sums"><div><span>Falta na conta</span><span>${brl(tabDue())}</span></div><div class="tot"><span>Você paga agora</span><b>${brl(v)}</b></div></div>`,
      foot: `${backBtn('go', 'bill')}<span class="grow"></span>${btn('Pagar ' + brl(v), 'paySplit', null, 'lg pri', !v)}`
    });
  }
};
A.splitType = v => { S.split.type = v; render(); };
A.splitItem = u => { const l = S.split.sel; S.split.sel = l.includes(u) ? l.filter(x => x !== u) : [...l, u]; render(); };
A.people = v => { S.split.people = Math.max(2, Math.min(12, S.split.people + Number(v.split(':')[1]))); render(); };
A.paySplit = () => { const v = splitValue(); if (v) startTabPay(v, S.split.type); };

/* ---------- pagou ---------- */
function finishTabPay(forma) {
  const p = S.pay, all = p.total >= tabDue() - 0.005;
  if (p.kind === 'itens') {
    S.tabIds.forEach(id => DB.tabs[id].items.forEach(i => { if (S.split.sel.includes(i.u)) { i.paid = true; DB.tabs[id].pago = round2(DB.tabs[id].pago + i.v); } }));
  } else {
    let rest = p.total;
    S.tabIds.forEach(id => { const t = DB.tabs[id], due = round2(sum(t.items, i => i.v) - t.pago), x = Math.min(due, rest); t.pago = round2(t.pago + x); rest = round2(rest - x); });
  }
  const ids = S.tabIds.join(', '), ficou = all ? 0 : tabDue();
  S.tabIds.forEach(id => { const t = DB.tabs[id]; delete t.por; if (all) { t.status = 'paga'; t.pagaAs = hhmm(); t.items = []; t.pago = 0; } else t.status = 'aberta'; });
  let code = '';
  if (all) { code = 'S-' + (7311 + Object.keys(DB.exits).length); DB.exits[code] = { tabs: ids, at: hhmm(), usado: false }; }
  DB.sales.unshift({ id: 'Comanda ' + ids, at: hhmm(), total: p.total, forma, fiscal: DB.fiscal ? 'ok' : 'pendente', status: 'paga' });
  save();
  S.last = { tipo: 'comanda', ids, total: p.total, forma, code, ficou, recovered: p.recovered };
  addJob('comprovante', 'Comanda ' + ids, [PONTO.nome, 'Comprovante da comanda ' + ids, '-', ['Pago', brl(p.total)], forma, code ? 'Saída: ' + code : 'Falta ' + brl(ficou)]);
  S.pay = null; S.split = null; S.cpf = ''; go('tabPaid');
}
SC.tabPaid = {
  kind: 'cust',
  render() {
    if (!S.last || S.last.tipo !== 'comanda') S.last = { tipo: 'comanda', ids: '015', total: 53.15, forma: 'Pix', code: 'S-7310', ficou: 0 };
    const l = S.last;
    return frame({
      noTools: true,
      body: l.code
        ? `<div class="state ok"><span class="mark">${ic('check')}</span><h1>Comanda ${l.ids} paga</h1><p>Pode devolver o cartão. Mostre este código na saída.</p></div>
           <div class="senha"><small>Saída liberada</small>${l.code}</div>${qr(l.code)}<p class="count">${brl(l.total)} · ${l.forma}</p>
           ${DB.paper ? paper([PONTO.nome, 'Comprovante da comanda ' + l.ids, '-', ['Pago', brl(l.total)], l.forma, 'Saída: ' + l.code]) : '<div class="alert warn">Sem papel. Fotografe o código.</div>'}`
        : `<div class="state ok"><span class="mark">${ic('check')}</span><h1>Sua parte foi paga</h1><p>Comanda ${l.ids}: ainda falta pagar.</p></div>
           <div class="amount"><small>Falta</small><b>${brl(l.ficou)}</b></div><p class="count">Você pagou ${brl(l.total)} · ${l.forma}</p>`,
      foot: `${l.code ? btn('Ver a conferência na saída', 'go', 'exit', 'ghost') : ''}<span class="grow"></span>${l.code ? btn('Concluir', 'home', null, 'lg pri') : btn('Terminar depois', 'home', null, 'lg') + btn('Próxima pessoa', 'go', 'bill', 'lg pri')}`
    });
  },
  enter() { later(A.home, 45000); }
};

/* ---------- lançar pedido na comanda (sem pagar) ---------- */
A.toTab = () => { S.tabIds = []; go('tabRead'); };
function postToTab(id) {
  if (!S.cart.length) addLine(item('coxinha'), 8, [], {}, '', 1);
  const t = DB.tabs[id];
  if (t.status !== 'aberta') { t.items = []; t.pago = 0; t.status = 'aberta'; }
  S.cart.forEach((l, i) => t.items.push({ u: 'n' + Date.now() + i, n: l.nome + (l.qty > 1 ? ' (' + l.qty + ')' : ''), v: round2(l.qty * l.unit), at: hhmm(), de: PONTO.totem }));
  const value = cartTotal(), senha = newOrder('', 'Comanda ' + id), prep = S.cart.some(l => item(l.id).prep);
  S.last = { tipo: 'lancar', id, senha, total: value, prep };
  S.cart = []; save(); go('posted');
}
SC.posted = {
  kind: 'cust',
  render() {
    if (!S.last || (S.last.tipo !== 'lancar' && S.last.tipo !== 'lancPeso')) S.last = { tipo: 'lancar', id: '015', senha: 'A-' + pad(DB.seq, 3), total: 16, prep: true };
    const l = S.last, peso = l.tipo === 'lancPeso';
    return frame({
      noTools: true,
      body: `<div class="state ok"><span class="mark">${ic('check')}</span><h1>Lançado na comanda ${l.id}</h1><p>${peso ? esc(l.desc) : l.prep ? 'Retire no balcão quando a senha aparecer no painel.' : 'Retire agora no balcão.'}</p></div>
        ${peso ? '' : `<div class="senha"><small>Sua senha</small>${l.senha}</div>`}<div class="amount"><small>Valor lançado</small><b>${brl(l.total)}</b></div>
        ${peso ? `<div class="alert info">Pode tirar o prato da balança.</div><div class="row2">${btn(ic('printer') + 'Imprimir o papel', 'printWeigh', null, 'lg', !DB.paper)}${btn(ic('scale') + 'Pesar outro prato', 'nextPlate', null, 'lg')}</div>${S.receipt === 'print' ? paper([PONTO.nome, 'Comanda ' + l.id, '-', [l.desc, brl(l.total)], hhmm()]) : ''}` : ''}`,
      foot: `<span class="fine">Volta ao começo em <b id="autoleft">15</b> s</span><span class="grow"></span>${btn('Concluir', 'home', null, 'lg pri')}`
    });
  },
  enter() { autoHome(15); },
  tests: () => S.last && S.last.tipo === 'lancPeso' ? [['Tirar o prato da balança', 'home']] : []
};
A.printWeigh = () => { if (S.receipt === 'print') return; S.receipt = 'print'; addJob('comprovante', 'Pesagem, comanda ' + S.last.id, [PONTO.nome, 'Comanda ' + S.last.id, '-', [S.last.desc, brl(S.last.total)], hhmm()]); render(); toast('Imprimindo.', 'ok'); };

/* ---------- conferir a saída (porteiro, em um celular na porta) ---------- */
SC.exit = {
  view: 'phone', kind: 'staff',
  render() {
    const r = S.exitRes;
    const head = `<div class="phone-head">${LOGO}<span>Conferir saída</span></div>`;
    if (r) return head + `<div class="gate ${r.ok ? 'ok' : 'bad'}" role="status"><span class="mark">${ic(r.ok ? 'check' : 'x')}</span><h1>${r.ok ? 'LIBERADA' : 'BLOQUEADA'}</h1><small>${r.kind}</small><b>${esc(r.num)}</b><p>${esc(r.why)}</p></div>
      <div class="foot">${btn('Conferir a próxima', 'exitNext', null, 'lg pri main')}</div>`;
    return head + `<div class="body"><div class="reader"><div class="beam"></div>${ic('scan')}</div><p class="readstate">Leia a comanda ou o código do comprovante</p>${btn('Digitar o número', 'typeExit', null, 'lg')}
      <h3 class="sect">Histórico de hoje</h3>${DB.checks.map(c => `<div class="kvrow"><span class="dot ${c.ok ? 'ok' : 'bad'}"></span><b>${esc(c.num)}</b><span>${c.ok ? 'Liberada' : 'Bloqueada'} às ${c.at}</span></div>`).join('') || '<p class="note">Nenhuma conferência ainda.</p>'}</div>
      <div class="foot">${btn(ic('back') + 'Voltar ao totem', 'home', null, 'ghost')}</div>`;
  },
  tests: () => S.exitRes ? [] : [['Comanda 042 (paga)', 'checkExit', '042'], ['Comanda 015 (em aberto)', 'checkExit', '015'], ['Comprovante S-7310', 'checkExit', 'S-7310'], ['Código que não existe', 'checkExit', 'S-0000']]
};
A.checkExit = v => {
  let r;
  if (String(v).startsWith('S-')) {
    const e = DB.exits[v];
    r = !e ? { ok: false, why: 'Código não encontrado. Leve a pessoa ao caixa.' }
      : e.usado ? { ok: false, why: 'Este código já passou pela saída.' }
        : { ok: true, why: 'Comanda ' + e.tabs + ' paga às ' + e.at + '.' };
    Object.assign(r, { kind: 'Comprovante', num: v });
    if (e) e.usado = true;
  } else {
    const id = pad(String(v), 3), t = DB.tabs[id];
    const due = t ? round2(sum(t.items, i => i.v) - t.pago) : 0;
    r = !t || t.status === 'perdida' ? { ok: false, why: 'Comanda perdida ou desconhecida. Leve a pessoa ao caixa.' }
      : due > 0 ? { ok: false, why: 'Falta pagar ' + brl(due) + '.' }
        : { ok: true, why: t.status === 'paga' ? 'Paga às ' + t.pagaAs + '.' : 'Sem consumo.' };
    Object.assign(r, { kind: 'Comanda', num: id });
  }
  S.exitRes = r;
  DB.checks.unshift({ num: r.num, ok: r.ok, at: hhmm() }); DB.checks.length = Math.min(DB.checks.length, 8); save();
  if (S.screen === 'exit') render(true); else go('exit');
};
A.exitNext = () => { S.exitRes = null; render(true); };
A.typeExit = () => openKb({ title: 'Comanda ou código', hint: '3 números para a comanda, 4 para o comprovante.', num: true, max: 4, back: 'exit', check: v => v.length >= 3 ? '' : 'Digite 3 ou 4 números.', ok: v => { go('exit'); A.checkExit(v.length === 4 ? 'S-' + v : v); } });
