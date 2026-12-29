/* Alva PDV V2 · caixa do operador (abrir, sangria, suprimento, fechar com pendências),
   nota fiscal (emitida, pendente, com erro), cancelamento e devolução. Abrir e fechar funcionam sem internet. */

/* ---------- caixa ---------- */
const cashOpen = () => !!S.db.cash;
const sessSales = () => S.db.cash ? S.sales.filter(s => s.sess === S.db.cash.id) : [];
const sumPays = (list, method) => round2(list.filter(s => !s.canc).reduce((a, s) => a + (s.pays || [s.pay]).filter(p => p.method === method).reduce((b, p) => b + p.amount, 0), 0));
const movSum = t => round2((S.db.cash ? S.db.cash.moves : []).filter(m => m.type === t).reduce((a, m) => a + m.v, 0));
const esperado = () => round2(S.db.cash.fundo + sumPays(sessSales(), 'Dinheiro') + movSum('suprimento') - movSum('sangria') - movSum('devolucao'));
const NOTAS = [200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.01];
const contado = c => round2(NOTAS.reduce((a, v) => a + v * (parseInt(c[v], 10) || 0), 0));

function openView() {
  if (cashOpen()) return `<div class="pg"><h1>Abrir o caixa</h1><p class="sub">O caixa já está aberto desde ${dmy(S.db.cash.at)} por ${esc(S.db.cash.by)}.</p><div class="tb"><button class="btn pri" data-a="go" data-v="sale">Ir para a venda</button><button class="btn" data-a="go" data-v="cashbox">Ver o caixa</button></div></div>`;
  const eq = eqStatus(), last = S.db.closings[0];
  return `<div class="pg"><h1>Abrir o caixa</h1><p class="sub">${esc(loja().nome)} · ${esc(termCode())} · ${esc(S.user || 'Operador')}</p>
   <div class="two"><div class="panel"><h3>${ic('cash')} Troco inicial</h3><div class="cont pc">
      <p class="note">Conte o dinheiro que está na gaveta antes de vender.</p>
      <div class="field"><label for="fundo">Valor na gaveta (R$)</label><input class="inp" id="fundo" inputmode="decimal" value="${esc(S.fundo != null ? S.fundo : last ? fmtN(last.keep) : '100,00')}" style="font:700 28px/34px var(--font)"></div>
      ${last ? `<p class="note">No último fechamento ficaram ${brl(last.keep)} de troco.</p>` : ''}
      <button class="btn ok lg" data-a="cashOpenDo">Abrir o caixa</button></div></div>
    <div class="panel"><h3>${ic('gear')} Situação</h3><div class="cont pc">
      <div class="row"><span class="l">Internet</span>${S.online ? '<span class="tg ok">Ligada</span>' : '<span class="tg wait">Sem internet · vende normalmente</span>'}</div>
      <div class="row"><span class="l">Produtos baixados</span><b>${S.cache ? dmy(S.cache.at) : 'nunca'}</b></div>
      <div class="row"><span class="l">Vendas aguardando envio</span><b>${pending()}</b></div>
      ${eq.map(e => `<div class="row"><span class="l">${esc(e.name)}</span><span class="tg ${e.cls === 'ok' ? 'ok' : e.cls === 'off' ? 'mut' : 'wait'}">${esc(e.tip)}</span></div>`).join('')}
      <button class="btn sm" data-a="go" data-v="equip" style="align-self:flex-start">Abrir Equipamentos</button></div></div></div></div>`;
}

const closedMsg = title => `<div class="pg"><h1>${title}</h1><p class="sub">O caixa está fechado.</p><div class="tb"><button class="btn pri" data-a="go" data-v="open">Abrir o caixa</button></div></div>`;
/* todas as operações do caixa numa tela só; o valor esperado só aparece depois da contagem */
function cashboxView() {
  if (!cashOpen()) return closedMsg('Caixa') + '';
  const c = S.db.cash, t = S.movType || 'sangria', ss = sessSales().filter(s => !s.canc), pend = pendencias().length;
  const op = (a, v, icon, titulo, sub, on) => `<button class="opcard" data-a="${a}" data-v="${v}" ${on ? 'aria-pressed="true"' : ''}>${ic(icon)}<b>${titulo}</b><small>${sub}</small></button>`;
  return `<div class="pg wide"><h1>Caixa</h1><p class="sub">${esc(loja().nome)} · ${esc(termCode())}</p>
   <div class="cards"><div class="card"><b>${hhmm(c.at)}</b><span>Aberto desde, por ${esc(c.by)}</span></div><div class="card"><b>${ss.length}</b><span>Vendas neste turno</span></div><div class="card"><b>${brl(c.fundo)}</b><span>Troco inicial</span></div><div class="card"><b>${c.moves.length}</b><span>Movimentos de dinheiro</span></div></div>
   <div class="opcards">${op('movType', 'sangria', 'out', 'Sangria', 'Tirar dinheiro da gaveta', t === 'sangria')}${op('movType', 'suprimento', 'plus', 'Suprimento', 'Pôr troco na gaveta', t === 'suprimento')}${op('drawerAsk', '', 'lock', 'Abrir a gaveta', 'Sem venda, com senha do gerente')}${op('go', 'close', 'check', 'Fechar o caixa', pend ? pend + (pend === 1 ? ' pendência antes' : ' pendências antes') : 'Contagem às cegas')}</div>
   <div class="two"><div class="panel"><h3>${ic('cash')} ${t === 'sangria' ? 'Sangria' : 'Suprimento'}</h3><div class="cont pc">
      <div class="field"><label for="movv">Valor (R$)</label><input class="inp" id="movv" inputmode="decimal" placeholder="0,00" style="font:700 24px/28px var(--font)"></div>
      <div class="field"><label for="movw">Motivo</label><input class="inp" id="movw" maxlength="120" placeholder="${t === 'sangria' ? 'Ex.: levar ao cofre' : 'Ex.: moedas para troco'}"></div>
      <button class="btn pri lg" data-a="movDo">Registrar e imprimir</button></div></div>
    <div class="panel"><h3>${ic('list')} Movimentos deste turno</h3>${c.moves.length ? `<table class="tbl"><thead><tr><th>Hora</th><th>Tipo</th><th>Motivo</th><th class="r">Valor</th></tr></thead><tbody>${c.moves.map(m => `<tr><td>${hhmm(m.at)}</td><td>${({ sangria: 'Sangria', suprimento: 'Suprimento', devolucao: 'Devolução' })[m.type]}</td><td>${esc(m.why)}</td><td class="r">${m.type === 'suprimento' ? '' : '− '}${brl(m.v)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:26px">Nenhum movimento ainda.</div>'}</div></div>
   <div class="panel"><h3>${ic('clock')} Fechamentos anteriores</h3>${S.db.closings.length ? `<table class="tbl"><thead><tr><th>Fechado em</th><th>Operador</th><th class="r">Vendas</th><th class="r">Contado</th><th class="r">Diferença</th></tr></thead><tbody>${S.db.closings.slice(0, 8).map(x => `<tr><td>${dmy(x.at)}</td><td>${esc(x.by)}</td><td class="r">${x.sales}</td><td class="r">${brl(x.counted)}</td><td class="r">${brl(x.diff)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:22px">Nenhum turno fechado ainda.</div>'}</div></div>`;
}

/* ---------- fechamento ---------- */
function pendencias() {
  const out = [], cm = Object.values(S.db.comandas).filter(c => c.items.length), nfp = S.sales.filter(s => s.nf && (s.nf.status === 'pendente' || s.nf.status === 'erro') && !s.canc), fail = failedJobs();
  if (cm.length) out.push({ t: cm.length + (cm.length === 1 ? ' comanda aberta' : ' comandas abertas'), d: cm.map(c => pad(c.n, 3)).join(', ') + ' · ' + brl(cm.reduce((a, c) => a + cmdTotal(c), 0)), go: 'comandas' });
  if (S.db.held.length) out.push({ t: S.db.held.length + (S.db.held.length === 1 ? ' venda em espera' : ' vendas em espera'), d: S.db.held.map(h => h.label || 'sem nome').join(', '), a: 'holdListOpen' });
  if (S.cart.length) out.push({ t: 'Venda aberta no carrinho', d: brl(calc().total), go: 'sale' });
  if (S.db.charges.length) out.push({ t: S.db.charges.length + (S.db.charges.length === 1 ? ' cobrança a conferir' : ' cobranças a conferir'), d: S.db.charges.map(c => c.who + ' · ' + brl(c.v)).join(', '), a: 'chargesOpen' });
  if (nfp.length) out.push({ t: nfp.length + (nfp.length === 1 ? ' nota fiscal pendente ou com erro' : ' notas fiscais pendentes ou com erro'), d: 'Resolver antes do prazo de envio', go: 'invoices' });
  if (pending()) out.push({ t: pending() + ' aguardando envio', d: S.online ? 'Sai em instantes' : 'Sai quando a internet voltar', go: 'synclog' });
  if (fail.length) out.push({ t: fail.length + (fail.length === 1 ? ' impressão não saiu' : ' impressões não saíram'), d: fail.map(j => j.title).join(', '), go: 'pfailed' });
  return out;
}
function closeView() {
  if (S.close && S.close.step === 'done') return closeDone();
  if (!cashOpen()) return closedMsg('Fechar o caixa');
  if (!S.close) S.close = { step: 'pend', counts: {}, why: '', keep: '100,00', card: '' };
  const k = S.close, idx = { pend: 0, count: 1, check: 2 }[k.step];
  const bar = `<ol class="steps">${['Pendências', 'Contar o dinheiro', 'Conferir'].map((t, i) => `<li class="${i === idx ? 'on' : i < idx ? 'done' : ''}"><i>${i + 1}</i>${t}</li>`).join('')}</ol>`;
  let b = '';
  if (k.step === 'pend') {
    const p = pendencias();
    b = `<div class="panel"><h3>Antes de fechar</h3><div class="cont pc">${p.length ? p.map(x => `<div class="rowcard"><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div><button class="btn sm" data-a="${x.a || 'go'}" data-v="${x.go || ''}">Resolver</button></div>`).join('') : '<div class="tres ok"><div class="okmark sm">' + ic('check') + '</div><div><b>Nada pendente</b></div></div>'}
      ${p.length ? '<p class="note">Comandas abertas e vendas em espera passam para o próximo turno se você seguir assim mesmo.</p>' : ''}</div></div>
      <div class="tb"><span class="grow"></span><button class="btn pri lg" data-a="closeStep" data-v="count">${p.length ? 'Seguir com pendências' : 'Contar o dinheiro'}</button></div>`;
  } else if (k.step === 'count') {
    b = `<div class="panel"><h3>${ic('cash')} Conte sem ver o esperado</h3><div class="cont pc"><p class="note">Quantas notas e moedas há na gaveta?</p><div class="notas">${NOTAS.map(v => `<label><span>${brl(v)}</span><input class="inp nota" data-n="${v}" inputmode="numeric" value="${esc(k.counts[v] || '')}" placeholder="0"></label>`).join('')}</div>
      <div class="row cmdsum"><span class="l">Contado</span><b id="contado">${brl(contado(k.counts))}</b></div></div></div>
      <div class="tb"><button class="btn" data-a="closeStep" data-v="pend">Voltar</button><span class="grow"></span><button class="btn pri lg" data-a="closeStep" data-v="check">Conferir</button></div>`;
  } else {
    const ss = sessSales(), exp = esperado(), cnt = contado(k.counts), dif = round2(cnt - exp);
    const byMaq = {}; ss.filter(s => !s.canc).forEach(s => (s.pays || []).filter(p => p.method === 'Cartão').forEach(p => { const n = p.maqNome || 'Maquininha'; byMaq[n] = round2((byMaq[n] || 0) + p.amount); }));
    b = `<div class="two"><div class="panel"><h3>${ic('cash')} Dinheiro</h3><div class="cont pc">
        <div class="kv big"><span>Troco inicial</span><span>${brl(S.db.cash.fundo)}</span><span>Vendas em dinheiro</span><span>${brl(sumPays(ss, 'Dinheiro'))}</span><span>Suprimentos</span><span>${brl(movSum('suprimento'))}</span><span>Sangrias</span><span>− ${brl(movSum('sangria'))}</span><span>Devoluções em dinheiro</span><span>− ${brl(movSum('devolucao'))}</span><span><b>Esperado</b></span><span><b>${brl(exp)}</b></span><span>Contado</span><span>${brl(cnt)}</span></div>
        <div class="diff ${Math.abs(dif) < 0.005 ? 'ok' : 'bad'}">${Math.abs(dif) < 0.005 ? 'Confere' : (dif < 0 ? 'Faltam ' : 'Sobram ') + brl(Math.abs(dif))}</div>
        ${Math.abs(dif) < 0.005 ? '' : `<div class="field"><label for="clwhy">Por que houve diferença?</label><input class="inp" id="clwhy" maxlength="160" value="${esc(k.why)}" placeholder="Obrigatório"></div>${Math.abs(dif) > CASH_TOL ? `<p class="note">Acima de ${brl(CASH_TOL)}: pede a senha do gerente.</p>` : ''}`}
        <div class="field"><label for="clkeep">Troco que fica para o próximo turno (R$)</label><input class="inp" id="clkeep" inputmode="decimal" value="${esc(k.keep)}"></div></div></div>
      <div class="panel"><h3>${ic('card')} Cartão e Pix</h3><div class="cont pc">
        <div class="kv big"><span>Cartão no sistema</span><span>${brl(sumPays(ss, 'Cartão'))}</span>${Object.keys(byMaq).map(n => `<span>· ${esc(n)}</span><span>${brl(byMaq[n])}</span>`).join('')}<span>Pix</span><span>${brl(sumPays(ss, 'Pix'))}</span></div>
        <div class="field"><label for="clcard">Total no relatório da maquininha (opcional)</label><input class="inp" id="clcard" inputmode="decimal" value="${esc(k.card)}" placeholder="0,00"></div>
        <span id="carddiff">${cardDiff()}</span></div></div></div>
      <div class="tb"><button class="btn" data-a="closeStep" data-v="count">Contar de novo</button><span class="grow"></span><button class="btn ok lg" data-a="closeDo">Fechar o caixa e imprimir</button></div>`;
  }
  return `<div class="pg"><div class="tb"><button class="btn sm ghost" data-a="go" data-v="cashbox">← Caixa</button></div><h1>Fechar o caixa</h1><p class="sub">Turno aberto às ${hhmm(S.db.cash.at)} por ${esc(S.db.cash.by)}. Funciona sem internet.</p>${bar}${b}</div>`;
}
function cardDiff() {
  if (!S.close || !String(S.close.card).trim()) return '';
  const d = round2(num(S.close.card) - sumPays(sessSales(), 'Cartão'));
  return Math.abs(d) < 0.005 ? '<span class="tg ok">Confere com a maquininha</span>' : '<span class="tg wait">Diferença de ' + brl(Math.abs(d)) + ' · o Financeiro confere na conciliação</span>';
}
function closeDone() {
  const r = S.close.res;
  return `<div class="pg"><h1>Caixa fechado</h1><p class="sub">Fechado às ${hhmm(r.at)}. O resumo foi para a impressora.</p>
   <div class="two"><div class="paper w80"><pre>${esc(r.text)}</pre></div><div class="panel"><h3>Pronto</h3><div class="cont pc"><p class="note">Entregue a sangria final e deixe ${brl(r.keep)} na gaveta.</p>
   <button class="btn" data-a="closeReprint">${ic('printer')}Imprimir de novo</button><button class="btn" data-a="go" data-v="rcash">Ver no relatório de caixa</button><button class="btn ok" data-a="closeNew">Abrir novo turno</button></div></div></div></div>`;
}
function doClose() {
  const k = S.close, ss = sessSales(), ok = ss.filter(s => !s.canc), c = S.db.cash, exp = esperado(), cnt = contado(k.counts), dif = round2(cnt - exp), keep = num(k.keep), now = Date.now();
  const text = ['FECHAMENTO DE CAIXA', loja().nome + ' · ' + termCode(), 'Operador ' + c.by, 'Aberto ' + dmy(c.at), 'Fechado ' + dmy(now), '--------------------------------',
    'Vendas            ' + ok.length, 'Total vendido     ' + brl(ok.reduce((a, s) => a + s.total, 0)), 'Canceladas        ' + (ss.length - ok.length), '--------------------------------',
    'Troco inicial     ' + brl(c.fundo), 'Dinheiro          ' + brl(sumPays(ss, 'Dinheiro')), 'Suprimentos       ' + brl(movSum('suprimento')), 'Sangrias          ' + brl(movSum('sangria')), 'Devoluções        ' + brl(movSum('devolucao')),
    'Esperado          ' + brl(exp), 'Contado           ' + brl(cnt), 'Diferença         ' + brl(dif), k.why ? 'Motivo: ' + k.why : '', '--------------------------------',
    'Cartão            ' + brl(sumPays(ss, 'Cartão')), 'Pix               ' + brl(sumPays(ss, 'Pix')), 'Troco que fica    ' + brl(keep)].filter(Boolean).join('\n');
  const res = { id: c.id, by: c.by, from: c.at, at: now, fundo: c.fundo, expected: exp, counted: cnt, diff: dif, why: k.why, keep, sales: ok.length, total: round2(ok.reduce((a, s) => a + s.total, 0)), text };
  S.db.closings.unshift(res); S.db.cash = null; S.close = { step: 'done', res }; S.fundo = null;
  printText('cliente', 'Fechamento de caixa', text, 'Caixa'); logSync('Caixa', S.online ? true : 'wait', 'Caixa fechado: diferença ' + brl(dif) + (S.online ? '' : ' (sobe quando a internet voltar)')); save(); render();
}

/* ---------- nota fiscal ---------- */
function makeNF(cpf) {
  const n = ++S.db.nfSeq, status = !S.online ? 'pendente' : S.protoNfErr ? 'erro' : 'emitida';
  let chave = '35' + '261212345678000190' + '65001' + pad(n, 9);
  while (chave.length < 44) chave += String((chave.length * 7 + n) % 10);
  return { num: n, serie: 1, status, cpf: cpf || '', chave, at: Date.now(), msg: status === 'erro' ? NF_ERRO : status === 'pendente' ? 'Sem internet: emitida em contingência, será enviada depois.' : '' };
}
const NF_TXT = { emitida: '<span class="tg ok">Nota emitida</span>', pendente: '<span class="tg wait">Nota pendente</span>', erro: '<span class="tg bad">Nota com erro</span>', cancelada: '<span class="tg mut">Nota cancelada</span>' };
const nfTag = s => s.nf ? NF_TXT[s.nf.status] : '';
function nfSendPending() {
  const l = S.sales.filter(s => s.nf && s.nf.status === 'pendente' && !s.canc); if (!l.length || !S.online) return;
  l.forEach(s => { s.nf.status = S.protoNfErr ? 'erro' : 'emitida'; s.nf.msg = S.protoNfErr ? NF_ERRO : ''; });
  logSync('Nota fiscal', !S.protoNfErr, l.length + (l.length === 1 ? ' nota pendente enviada' : ' notas pendentes enviadas') + (S.protoNfErr ? ', com erro' : '')); save();
}
function invoicesView() {
  const f = S.nfFilter || 'todas', all = S.sales.filter(s => s.nf), l = all.filter(s => f === 'todas' || s.nf.status === f);
  const n = k => all.filter(s => s.nf.status === k).length;
  return `<div class="pg"><h1>Vendas</h1>${salesTabs('invoices')}<p class="sub">NFC-e em impressora térmica comum. Sem internet sai em contingência e sobe sozinha.</p>
   <div class="tb"><div class="seg">${[['todas', 'Todas'], ['emitida', 'Emitidas ' + n('emitida')], ['pendente', 'Pendentes ' + n('pendente')], ['erro', 'Com erro ' + n('erro')], ['cancelada', 'Canceladas ' + n('cancelada')]].map(x => `<button data-a="nfFilter" data-v="${x[0]}" aria-pressed="${f === x[0]}">${x[1]}</button>`).join('')}</div><span class="grow"></span><button class="btn" data-a="nfSendAll" ${S.online && n('pendente') ? '' : 'disabled'}>${ic('refresh')}Enviar pendentes</button></div>
   <div class="panel">${l.length ? `<table class="tbl"><thead><tr><th>Nota</th><th>Venda</th><th>Hora</th><th>CPF</th><th class="r">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${l.map(s => `<tr><td style="font-family:var(--mono)">${pad(s.nf.num, 6)}</td><td style="font-family:var(--mono)">${esc(s.no)}</td><td>${hhmm(s.at)}</td><td>${esc(s.nf.cpf || '—')}</td><td class="r">${brl(s.total)}</td><td>${nfTag(s)}${s.nf.msg && s.nf.status !== 'emitida' ? `<small class="hint3">${esc(s.nf.msg)}</small>` : ''}</td><td class="r">${s.nf.status === 'erro' ? `<button class="btn sm pri" data-a="nfRetry" data-v="${s.id}">Reenviar</button>` : ''}<button class="btn sm" data-a="receipt" data-v="${s.id}">${ic('printer')}Ver</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:30px">Nenhuma nota neste filtro.</div>'}</div></div>`;
}
const salesTabs = cur => `<div class="utabs" role="tablist">${[['sales', 'Vendas do dia'], ['invoices', 'Notas fiscais'], ['returns', 'Cancelamentos e devoluções']].map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}</button>`).join('')}</div>`;

/* ---------- cancelamento e devolução ---------- */
const nfLate = s => s.nf && s.nf.status === 'emitida' && Date.now() - s.at > NF_CANCEL_MIN * 60000;
function returnsView() {
  const canc = S.sales.filter(s => s.canc);
  return `<div class="pg"><h1>Vendas</h1>${salesTabs('returns')}<p class="sub">Cancelar desfaz a venda inteira. Depois de ${NF_CANCEL_MIN} minutos com nota emitida, o caminho é a devolução. Os dois pedem a senha do gerente.</p>
   <div class="tb"><label class="srch">${ic('search')}<input id="retq" placeholder="Número da venda ou leitura do comprovante" autocomplete="off"></label><button class="btn pri" data-a="retFind">Devolver itens</button></div>
   <div class="panel"><h3>Devoluções</h3>${S.db.returns.length ? `<table class="tbl"><thead><tr><th>Hora</th><th>Venda</th><th>Itens</th><th>Como voltou</th><th>Motivo</th><th class="r">Valor</th></tr></thead><tbody>${S.db.returns.map(r => `<tr><td>${dmy(r.at)}</td><td style="font-family:var(--mono)">${esc(r.sale)}</td><td>${esc(r.items)}</td><td>${esc(r.how)}${r.code ? ' · <b style="font-family:var(--mono)">' + esc(r.code) + '</b>' : ''}</td><td>${esc(r.why)}</td><td class="r">${brl(r.v)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:24px">Nenhuma devolução.</div>'}</div>
   <div class="panel"><h3>Cancelamentos</h3>${canc.length ? `<table class="tbl"><thead><tr><th>Hora</th><th>Venda</th><th>Motivo</th><th class="r">Valor</th></tr></thead><tbody>${canc.map(s => `<tr class="click" data-a="openSale" data-v="${s.id}"><td>${dmy(s.canc.at)}</td><td style="font-family:var(--mono)">${esc(s.no)}</td><td>${esc(s.canc.why)}</td><td class="r">${brl(s.total)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:24px">Nenhum cancelamento.</div>'}</div></div>`;
}
function returnAsk(id) {
  const s = S.sales.find(x => x.id === id); if (!s) return;
  if (s.canc) return toast('warn', 'Esta venda foi cancelada: não há o que devolver.');
  if (!cashOpen()) return toast('warn', 'Abra o caixa antes de devolver.');
  S.ret = { id, q: {}, how: 'Dinheiro', why: '' }; openModal('<div id="retbox" class="mdlg"></div>', 600); paintReturn();
}
/* valor proporcional ao que foi pago (desconta cupom e desconto) */
const retValor = () => { const s = S.sales.find(x => x.id === S.ret.id); return round2(s.lines.reduce((a, l) => a + (S.ret.q[l.key] || 0) / l.qty * lineSum(l), 0) * (s.sub ? s.total / s.sub : 1)); };
function paintReturn() {
  const el = $('#retbox'); if (!el) return;
  const s = S.sales.find(x => x.id === S.ret.id), v = retValor();
  el.innerHTML = dlg('Devolução da venda ' + esc(s.no), `<table class="tbl"><tbody>${s.lines.map(l => { const left = l.qty - (l.back || 0), q = S.ret.q[l.key] || 0, step = l.unit === 'kg' ? left : 1; return `<tr><td><b>${esc(l.name)}</b><small class="hint3">${left ? 'até ' + (l.unit === 'kg' ? kgTxt(left) : left) : 'já devolvido'}</small></td><td class="r"><div class="stepper"><button data-a="retQty" data-v="${l.key}:${-step}" aria-label="Menos">${ic('minus')}</button><b>${l.unit === 'kg' ? (q ? 1 : 0) : q}</b><button data-a="retQty" data-v="${l.key}:${step}" aria-label="Mais">${ic('plus')}</button></div></td></tr>`; }).join('')}</tbody></table>
    <div class="field"><label>Como devolver</label><div class="seg full">${['Dinheiro', 'Estorno no cartão ou Pix', 'Vale-troca'].map(h => `<button data-a="retHow" data-v="${h}" aria-pressed="${S.ret.how === h}">${h}</button>`).join('')}</div></div>
    ${S.ret.how.startsWith('Estorno') ? '<p class="note">Estorne na maquininha ou no banco. A devolução fica registrada para a conciliação.</p>' : ''}
    <div class="field"><label for="retwhy">Motivo</label><input class="inp" id="retwhy" maxlength="${MOTIVO_MAX}" value="${esc(S.ret.why)}" placeholder="Obrigatório"></div>
    <div class="pesototal"><span>A devolver</span><b>${brl(v)}</b></div>`,
    `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" data-a="retDo" ${v > 0 ? '' : 'disabled'}>Devolver</button>`);
}
function doReturn() {
  const s = S.sales.find(x => x.id === S.ret.id), v = retValor(), r = S.ret, names = [];
  s.lines.forEach(l => { const q = r.q[l.key] || 0; if (!q) return; l.back = (l.back || 0) + q; names.push((l.unit === 'kg' ? kgTxt(q) : q + 'x') + ' ' + l.name); const it = items().find(x => x.id === l.id); if (it && it.stock != null) it.stock += q; });
  const rec = { at: Date.now(), sale: s.no, items: names.join(', '), how: r.how, why: r.why.trim(), v, code: '' };
  if (r.how === 'Dinheiro') S.db.cash.moves.push({ type: 'devolucao', v, why: 'Devolução ' + s.no, at: Date.now() });
  if (r.how === 'Vale-troca') {
    rec.code = 'TROCA' + String(Date.now()).slice(-5);
    const vv = { code: rec.code, nome: 'Vale-troca ' + s.no, tipo: 'v', valor: v, dias: 90, ativo: true, limite: 1, usos: 0 };
    (VOUCHERS[S.lojaId] || (VOUCHERS[S.lojaId] = [])).push(vv); (S.vouchers[S.lojaId] || (S.vouchers[S.lojaId] = [])).push(Object.assign({}, vv, { de: Date.now(), ate: Date.now() + 90 * 864e5 }));
  }
  S.db.returns.unshift(rec); logApproval('Devolução', s.no + ' · ' + brl(v));
  printText('cliente', 'Devolução ' + s.no, 'COMPROVANTE DE DEVOLUÇÃO\n' + loja().nome + ' · ' + termCode() + '\nVenda ' + s.no + '\n' + dmy(Date.now()) + '\n--------------------------------\n' + names.join('\n') + '\n--------------------------------\nValor  ' + brl(v) + '\n' + r.how + (rec.code ? '\nCÓDIGO ' + rec.code + ' · vale por 90 dias' : '') + '\nMotivo: ' + rec.why, 'Devolução');
  save(); S.ret = null; closeModal(); S.screen = 'returns'; render(); toast('ok', 'Devolução registrada' + (rec.code ? ' · vale ' + rec.code : '') + '.');
}

/* cobranças a conferir: a maquininha não respondeu */
function chargesOpen() {
  openModal(dlg('Cobranças a conferir', S.db.charges.length ? S.db.charges.map((c, i) => `<div class="rowcard"><div><b>${brl(c.v)} · ${esc(c.who)}</b><small>${dmy(c.at)} · ${esc(c.why)}</small></div><div class="tb"><button class="btn sm" data-a="chargeSolve" data-v="${i}:Não foi cobrado">Não foi cobrado</button><button class="btn sm pri" data-a="chargeSolve" data-v="${i}:Foi cobrado, estornar">Foi cobrado: estornar</button></div></div>`).join('') : '<p class="note">Nada a conferir.</p>', null), 620);
}

PAGES.open = openView; PAGES.cashbox = cashboxView; PAGES.close = closeView; PAGES.invoices = invoicesView; PAGES.returns = returnsView;

Object.assign(A, {
  cashOpenDo() {
    const v = num($('#fundo').value);
    if (v < 0) return toast('bad', 'Informe o troco inicial.');
    S.db.cash = { id: 'cx' + Date.now(), by: S.user || 'Operador', at: Date.now(), fundo: v, moves: [] }; S.close = null; S.fundo = null;
    logSync('Caixa', S.online ? true : 'wait', 'Caixa aberto com ' + brl(v)); save(); S.screen = S.cfg.start === 'comandas' ? 'comandas' : 'sale'; render(); toast('ok', 'Caixa aberto.');
  },
  movType(v) { S.movType = v; render(); },
  movDo() {
    const v = num($('#movv').value), why = $('#movw').value.trim(), t = S.movType || 'sangria';
    if (!(v > 0)) return toast('bad', 'Informe o valor.');
    if (!why) return toast('bad', 'Escreva o motivo.');
    S.db.cash.moves.push({ type: t, v, why, at: Date.now() });
    const nome = t === 'sangria' ? 'SANGRIA' : 'SUPRIMENTO';
    printText('cliente', nome.charAt(0) + nome.slice(1).toLowerCase() + ' ' + brl(v), nome + '\n' + loja().nome + ' · ' + termCode() + '\n' + dmy(Date.now()) + '\nOperador ' + (S.user || 'Operador') + '\n--------------------------------\nValor  ' + brl(v) + '\nMotivo: ' + why + '\n\nAssinatura: ________________', 'Caixa');
    save(); render(); toast('ok', (t === 'sangria' ? 'Sangria' : 'Suprimento') + ' de ' + brl(v) + ' registrado.');
  },
  drawerAsk() { askManager('Abrir a gaveta sem venda.', () => { logApproval('Gaveta aberta sem venda'); toast('ok', 'Gaveta aberta.'); }); },
  closeStep(v) { S.close.step = v; render(); },
  closeDo() {
    const k = S.close, dif = round2(contado(k.counts) - esperado());
    if (Math.abs(dif) >= 0.005 && !k.why.trim()) return toast('bad', 'Escreva por que houve diferença.');
    if (Math.abs(dif) > CASH_TOL) return askManager('Fechamento com diferença de ' + brl(dif) + '.', () => { logApproval('Fechamento com diferença', brl(dif)); doClose(); });
    doClose();
  },
  closeReprint() { printText('cliente', 'Fechamento de caixa', S.close.res.text, 'Caixa'); toast('ok', 'Na fila de impressão.'); },
  closeNew() { S.close = null; S.screen = 'open'; render(); },
  nfFilter(v) { S.nfFilter = v; render(); },
  nfSendAll() { nfSendPending(); render(); toast('ok', 'Notas enviadas.'); },
  nfRetry(v) { const s = S.sales.find(x => x.id === v); if (!S.online) return toast('warn', 'Sem internet.'); if (S.protoNfErr) return toast('bad', 'A Sefaz devolveu o mesmo erro. Corrija o cadastro do produto.'); s.nf.status = 'emitida'; s.nf.msg = ''; save(); render(); toast('ok', 'Nota ' + pad(s.nf.num, 6) + ' emitida.'); },
  retFind() {
    const q = ($('#retq').value || '').trim().toUpperCase(), s = q && S.sales.find(x => x.no.toUpperCase().endsWith(q));
    if (!s) return toast('bad', 'Venda não encontrada.');
    returnAsk(s.id);
  },
  returnAsk(v) { returnAsk(v); },
  retQty(v) { const [k, d] = v.split(':'), l = S.sales.find(x => x.id === S.ret.id).lines.find(x => x.key === k), max = l.qty - (l.back || 0); S.ret.q[k] = Math.max(0, Math.min(max, (S.ret.q[k] || 0) + +d)); paintReturn(); },
  retHow(v) { S.ret.how = v; paintReturn(); },
  retDo() { if (!S.ret.why.trim()) return toast('bad', 'Escreva o motivo da devolução.'); const why = 'Devolução de ' + brl(retValor()) + '.'; const r = S.ret; askManager(why, () => { S.ret = r; doReturn(); }); },
  chargesOpen,
  chargeSolve(v) { const [i, t] = v.split(':'), c = S.db.charges.splice(+i, 1)[0]; logSync('Cobrança', true, c.who + ' ' + brl(c.v) + ': ' + t.toLowerCase()); save(); closeModal(); render(); toast('ok', 'Conferido: ' + t.toLowerCase() + '.'); }
});
