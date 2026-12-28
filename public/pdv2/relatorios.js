/* Alva PDV V2 · relatórios do dia: vendas, produtos, pagamentos, cancelamentos e caixa. */
const REL = [['rsales', 'Vendas'], ['rprod', 'Produtos'], ['rpay', 'Pagamentos'], ['rcanc', 'Cancelamentos'], ['rcash', 'Caixa']];
const daySales = () => S.sales.filter(s => new Date(s.at).toDateString() === new Date().toDateString());
const okSales = () => daySales().filter(s => !s.canc);
const soma = l => round2(l.reduce((a, s) => a + s.total, 0));
function relTable(head, rows, empty) {
  return rows.length ? `<table class="tbl"><thead><tr>${head.map(h => `<th class="${h[1] || ''}">${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${head[i][1] || ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<div class="empty" style="padding:26px">${empty || 'Nada hoje ainda.'}</div>`;
}
const relCards = l => `<div class="cards">${l.map(x => `<div class="card"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`;
const relPanel = (t, body) => `<div class="panel"><h3>${t}</h3>${body}</div>`;
function relPage(cur, body) {
  return `<div class="pg"><h1>Relatórios do dia</h1><div class="utabs" role="tablist">${REL.map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}</button>`).join('')}</div>
   <div class="tb"><p class="sub" style="margin:0">${esc(loja().nome)} · ${esc(termCode())} · ${dmy0(Date.now())}. Só deste computador; o consolidado fica no Alva Web.</p><span class="grow"></span><button class="btn sm" data-a="relPrint" data-v="${cur}">${ic('printer')}Imprimir</button></div>${body}</div>`;
}
const group = (list, key) => list.reduce((m, x) => { const k = key(x); (m[k] || (m[k] = [])).push(x); return m; }, {});
function relData(k) {
  const ok = okSales(), all = daySales();
  if (k === 'rsales') {
    const h = group(ok, s => new Date(s.at).getHours()), o = group(ok, s => s.comanda ? 'Comanda' : 'Balcão');
    return { cards: [[ok.length, 'Vendas'], [brl(soma(ok)), 'Total vendido'], [brl(ok.length ? soma(ok) / ok.length : 0), 'Ticket médio'], [brl(ok.reduce((a, s) => a + s.disc + s.vd, 0)), 'Descontos e cupons']],
      tables: [['Por hora', [['Hora'], ['Vendas', 'r'], ['Total', 'r']], Object.keys(h).sort((a, b) => a - b).map(x => [pad(x, 2) + ':00', h[x].length, brl(soma(h[x]))])], ['Por origem', [['Origem'], ['Vendas', 'r'], ['Total', 'r']], Object.keys(o).map(x => [x, o[x].length, brl(soma(o[x]))])]] };
  }
  if (k === 'rprod') {
    const m = {};
    ok.forEach(s => s.lines.forEach(l => { const x = m[l.name] || (m[l.name] = { q: 0, v: 0, kg: l.unit === 'kg' }); x.q += l.qty; x.v += lineSum(l); }));
    const rows = Object.keys(m).sort((a, b) => m[b].v - m[a].v);
    return { cards: [[rows.length, 'Produtos vendidos'], [kgTxt(rows.filter(n => m[n].kg).reduce((a, n) => a + m[n].q, 0)), 'Vendido por peso'], [items().filter(soldOf).length, 'Esgotados agora']],
      tables: [['Mais vendidos', [['Produto'], ['Quantidade', 'r'], ['Total', 'r']], rows.map(n => [esc(n), m[n].kg ? kgTxt(m[n].q) : m[n].q, brl(m[n].v)])], ['Esgotados', [['Produto'], ['Volta']], items().filter(soldOf).map(i => [esc(i.name), esc(soldOf(i).volta)])]] };
  }
  if (k === 'rpay') {
    const pays = ok.reduce((a, s) => a.concat(s.pays || [s.pay]), []), m = group(pays, p => p.method), q = group(pays.filter(p => p.method === 'Cartão'), p => (p.maqNome || 'Maquininha') + ' · ' + p.tipo);
    const s = l => brl(l.reduce((a, p) => a + p.amount, 0));
    return { cards: ['Dinheiro', 'Pix', 'Cartão'].map(n => [s(m[n] || []), n]),
      tables: [['Por forma', [['Forma'], ['Pagamentos', 'r'], ['Total', 'r']], Object.keys(m).map(x => [x, m[x].length, s(m[x])])], ['Cartão por maquininha', [['Maquininha'], ['Pagamentos', 'r'], ['Total', 'r']], Object.keys(q).map(x => [esc(x), q[x].length, s(q[x])])]] };
  }
  if (k === 'rcanc') {
    const c = all.filter(s => s.canc), d = ok.filter(s => s.disc || s.vd);
    return { cards: [[c.length, 'Cancelamentos'], [brl(soma(c)), 'Valor cancelado'], [S.db.returns.length, 'Devoluções'], [S.db.approvals.length, 'Autorizações do gerente']],
      tables: [['Cancelamentos', [['Hora'], ['Venda'], ['Motivo'], ['Valor', 'r']], c.map(s => [hhmm(s.canc.at), esc(s.no), esc(s.canc.why), brl(s.total)])],
        ['Devoluções', [['Hora'], ['Venda'], ['Itens'], ['Valor', 'r']], S.db.returns.map(r => [hhmm(r.at), esc(r.sale), esc(r.items), brl(r.v)])],
        ['Descontos e cupons', [['Venda'], ['Cupom'], ['Desconto', 'r']], d.map(s => [esc(s.no), esc(s.voucher ? s.voucher.code : '—'), brl(s.disc + s.vd)])],
        ['Autorizações do gerente', [['Hora'], ['O quê'], ['Detalhe'], ['Operador']], S.db.approvals.map(a => [hhmm(a.at), esc(a.what), esc(a.detail), esc(a.by)])]] };
  }
  const c = S.db.cash;
  return { cards: [[c ? 'Aberto' : 'Fechado', c ? 'desde ' + hhmm(c.at) + ' por ' + esc(c.by) : 'nenhum turno agora'], [brl(c ? movSum('sangria') : 0), 'Sangrias do turno'], [brl(c ? movSum('suprimento') : 0), 'Suprimentos do turno'], [S.db.closings.length, 'Turnos fechados']],
    tables: [['Movimentos do turno', [['Hora'], ['Tipo'], ['Motivo'], ['Valor', 'r']], (c ? c.moves : []).map(m => [hhmm(m.at), m.type, esc(m.why), brl(m.v)])],
      ['Fechamentos', [['Fechado em'], ['Operador'], ['Vendas', 'r'], ['Esperado', 'r'], ['Contado', 'r'], ['Diferença', 'r'], ['Motivo']], S.db.closings.map(x => [dmy(x.at), esc(x.by), x.sales, brl(x.expected), brl(x.counted), brl(x.diff), esc(x.why || '—')])]] };
}
REL.forEach(([k]) => { PAGES[k] = () => { const d = relData(k); return relPage(k, relCards(d.cards) + d.tables.map(t => relPanel(t[0], relTable(t[1], t[2]))).join('')); }; });
Object.assign(A, {
  relPrint(v) {
    const d = relData(v), nome = REL.find(x => x[0] === v)[1], limpa = x => String(x).replace(/<[^>]*>/g, '');
    printText('cliente', 'Relatório de ' + nome.toLowerCase(), 'RELATÓRIO DE ' + nome.toUpperCase() + '\n' + loja().nome + ' · ' + dmy(Date.now()) + '\n--------------------------------\n' + d.cards.map(c => limpa(c[1]) + ': ' + limpa(c[0])).join('\n') + '\n' + d.tables.map(t => '--------------------------------\n' + t[0].toUpperCase() + '\n' + (t[2].map(r => r.map(limpa).join('  ')).join('\n') || '(nada)')).join('\n'), 'Relatório');
    toast('ok', 'Relatório na fila de impressão.');
  }
});
