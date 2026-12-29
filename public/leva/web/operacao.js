/* Início, estoque, caixas e vendas. */

const saldoCaixa = c => {
  const vend = App.db.vendas.filter(v => v.aparelho === c.aparelho && v.ts >= c.em && v.forma === 'Dinheiro' && v.status !== 'cancelada');
  const mov = t => soma(App.db.movCaixa.filter(m => m.aparelho === c.aparelho && m.ts >= c.em && m.tipo === t), m => m.v);
  const dinheiro = somaV(vend), sup = mov('Suprimento'), san = mov('Sangria');
  return { dinheiro, sup, san, esperado: r2(c.fundo + dinheiro + sup - san) };
};
const baixos = () => App.db.produtos.filter(p => p.ativo && p.estoque != null && p.estoque <= p.minimo);

/* ---------- início ---------- */
function avisosPdv() {
  const db = App.db, l = [];
  const ruins = db.impressoras.filter(p => !p.pausada && p.estado !== 'pronta');
  ruins.forEach(p => l.push(['erro', p.nome + ': ' + ESTADOS_IMP[p.estado][0].toLowerCase(), apNome(p.aparelho), 'impressao|' + p.aparelho]));
  const nf = db.vendas.filter(v => v.nf === 'erro' || v.nf === 'pendente').length;
  if (nf) l.push(['aviso', pl(nf, 'nota fiscal esperando', 'notas fiscais esperando'), 'Reenviar ou corrigir', 'notas']);
  const dif = db.fechamentos.filter(f => !f.conferido).length;
  if (dif) l.push(['aviso', pl(dif, 'diferença de caixa para conferir', 'diferenças de caixa para conferir'), 'Caixas e fechamentos', 'caixas']);
  if (baixos().length) l.push(['aviso', pl(baixos().length, 'produto com estoque baixo', 'produtos com estoque baixo'), baixos().map(p => p.nome).join(', '), 'estoque']);
  db.terminais.filter(t => !t.online).forEach(t => l.push(['aviso', t.nome + ' sem contato', 'Último contato ' + haQuanto(t.visto), 'terminais']));
  const pub = db.cardapios.filter(porPublicar).length;
  if (pub) l.push(['info', pl(pub, 'cardápio por publicar', 'cardápios por publicar'), 'Os aparelhos ainda têm a versão anterior', 'produtos']);
  if (db.fiscal.validade - Date.now() < 45 * 864e5) l.push(['info', 'Certificado digital vence em ' + diaAno(db.fiscal.validade), 'Notas fiscais', 'notas']);
  return l;
}
tela('inicio', () => {
  const db = App.db, hoje = noPeriodo(daLoja(db.vendas), 1), val_ = validas(hoje), tot = somaV(hoje);
  const ontem = daLoja(db.vendas).filter(v => v.ts >= inicioDe(2) && v.ts < inicioDe(1));
  const abertos = daLoja(db.abertos), av = avisosPdv();
  const passos = db.novaConta ? painel('Primeiros passos', `<ul class="lista">${[['Cadastrar os produtos', 'produtos'], ['Ligar o primeiro caixa', 'terminais'], ['Configurar a maquininha', 'pagamentos'], ['Configurar a nota fiscal', 'notas'], ['Convidar a equipe', 'usuarios']].map((p, i) => `<li><span class="av">${i + 1}</span><span class="txt"><b>${p[0]}</b></span>${botao('Abrir', 'ir', p[1], 'sm')}</li>`).join('')}</ul>`, botao('Esconder', 'passosEsconde', '', 'sm')) : '';
  return topo('Início', 'Hoje, ' + diaAno(Date.now()) + (db.lojaSel ? ' · ' + esc(lojaNome(db.lojaSel)) : ' · todas as lojas'))
    + cartoes([[brl(tot), 'Vendas de hoje', 'ontem: ' + brl(somaV(ontem))], [val_.length, 'Vendas feitas', 'ticket médio ' + brl(val_.length ? tot / val_.length : 0)], [abertos.length, 'Caixas abertos', brl(soma(abertos, c => saldoCaixa(c).esperado)) + ' em dinheiro'], [av.length, 'Avisos', '', av.some(a => a[0] === 'erro') ? 'erro' : av.length ? 'aviso' : 'ok']])
    + passos
    + `<div class="duas">${painel('Vendas por hora', corpoP(hoje.length ? barras(porHora(hoje)) : vazio('Sem vendas hoje.')))}${painel('Formas de pagamento', corpoP(hbarras(porForma(hoje))))}</div>`
    + `<div class="duas">${painel('Avisos', av.length ? `<ul class="lista">${av.map(a => `<li>${selo(a[0] === 'erro' ? 'Urgente' : a[0] === 'aviso' ? 'Atenção' : 'Aviso', a[0])}<span class="txt"><b>${esc(a[1])}</b><small>${esc(a[2])}</small></span>${botao('Ver', 'ir', a[3], 'sm')}</li>`).join('')}</ul>` : vazio('Tudo em ordem.'))}
      ${painel('Caixas abertos', tabela([['Caixa'], ['Operador'], ['Desde'], ['Em dinheiro', 'r']], abertos.map(c => ({ a: 'caixaVer', v: c.id, c: [`<b>${esc(apNome(c.aparelho))}</b>`, esc(c.op), hora(c.em), brl(saldoCaixa(c).esperado)] })), 'Nenhum caixa aberto.'))}</div>`;
});
acao('passosEsconde', () => { App.db.novaConta = false; atualizar(); });

/* ---------- estoque ---------- */
tela('estoque', () => {
  const db = App.db, P = db.produtos.filter(p => p.ativo && p.estoque != null), zer = P.filter(p => p.estoque === 0).length;
  const at = abaDe('est', [['saldo', 'Saldo'], ['mov', 'Movimentos'], ['inv', 'Inventário']]);
  const sit = p => p.estoque === 0 ? selo('Zerado', 'erro') : p.estoque <= p.minimo ? selo('Baixo', 'aviso') : selo('Em dia', 'ok');
  let corpo;
  if (at === 'saldo') {
    const q = App.filtro.est, f = App.filtro.esit || '';
    const L = P.filter(p => casa(p.nome, q) && (!f || (f === 'baixo' ? p.estoque <= p.minimo : p.estoque === 0)));
    corpo = `<div class="ferr">${busca('est', 'Buscar produto')}${escolha('esit', [['', 'Todos'], ['baixo', 'Abaixo do mínimo'], ['zero', 'Zerados']], 'Situação')}</div>`
      + painel('', tabela([['Produto'], ['Saldo', 'r'], ['Mínimo', 'r'], ['Situação'], ['', 'r']], L.map(p => ({ c: [`<span class="item">${tile(p)}<b>${esc(p.nome)}</b></span>`, p.estoque, p.minimo, sit(p), botao('Movimentar', 'estMov', p.id, 'sm')] })), 'Nenhum produto.'))
      + nota('Comida por quilo não baixa estoque. Para controlar um produto, informe o estoque no cadastro dele.');
  } else if (at === 'mov') {
    corpo = painel('', tabela([['Produto'], ['Movimento'], ['Quantidade', 'r'], ['Motivo'], ['Quando'], ['Quem']], db.estoqueMov.map(m => ({ c: [`<b>${esc((produto(m.prod) || { nome: '—' }).nome)}</b>`, m.tipo, (m.q > 0 ? '+' : '') + m.q, esc(m.motivo), quando(m.ts), esc(m.por)] })), 'Sem movimentos.'));
  } else {
    corpo = nota('Conte o que há na prateleira e informe só o que contou. O que ficar vazio não muda.')
      + painel('Contagem', `<form data-enviar="invAplicar" novalidate>${tabela([['Produto'], ['No sistema', 'r'], ['Contado', 'r']], P.map(p => ({ c: [`<b>${esc(p.nome)}</b>`, p.estoque, `<input class="sel" style="width:96px;text-align:right" name="c_${p.id}" id="c_${p.id}" inputmode="numeric" aria-label="Contado de ${esc(p.nome)}">`] })))}<div class="pcorpo"><div><button class="btn pri" type="submit">Aplicar contagem</button></div></div></form>`);
  }
  return topo('Estoque', 'A venda no caixa baixa o saldo sozinha.', botao('Entrada de estoque', 'estMov', '', 'pri', 'plus'))
    + cartoes([[P.length, 'Produtos controlados'], [baixos().length, 'Abaixo do mínimo', '', baixos().length ? 'aviso' : ''], [zer, 'Zerados', '', zer ? 'erro' : ''], [brl(soma(P, p => p.estoque * p.preco)), 'Em estoque', 'a preço de venda']])
    + abas('est', [['saldo', 'Saldo'], ['mov', 'Movimentos'], ['inv', 'Inventário']]) + corpo;
});
acao('estMov', id => {
  const P = App.db.produtos.filter(p => p.ativo && p.estoque != null);
  if (!P.length) return toast('Nenhum produto com estoque controlado.', 'erro');
  dialogo({
    titulo: 'Movimentar estoque',
    corpo: `${campo('p', 'Produto', { valor: id || P[0].id, opcoes: P.map(p => [p.id, p.nome + ' (saldo ' + p.estoque + ')']) })}<div class="campos">${campo('tipo', 'Movimento', { opcoes: [['Entrada', 'Entrada'], ['Saída', 'Saída'], ['Ajuste', 'Ajuste para menos']] })}${campo('q', 'Quantidade', { attrs: 'inputmode="numeric"' })}</div>${campo('motivo', 'Motivo', { attrs: 'maxlength="200"' })}`,
    aoConfirmar: f => {
      const p = produto(val(f, 'p')), tipo = val(f, 'tipo'), q = val(f, 'q');
      if (!/^\d+$/.test(q) || !+q) return erro(f, 'q', 'Informe um número inteiro maior que zero.');
      if (!val(f, 'motivo')) return erro(f, 'motivo', 'Escreva o motivo.');
      if (tipo !== 'Entrada' && +q > p.estoque) return erro(f, 'q', 'Maior que o saldo.');
      const d = tipo === 'Entrada' ? +q : -q;
      p.estoque += d;
      App.db.estoqueMov.unshift({ ts: Date.now(), prod: p.id, tipo, q: d, motivo: val(f, 'motivo'), por: App.db.conta.nome });
      toast('Estoque atualizado.');
    }
  });
});
acao('invAplicar', f => {
  const difs = [];
  for (const p of App.db.produtos.filter(x => x.ativo && x.estoque != null)) {
    const t = val(f, 'c_' + p.id); if (t === '') continue;
    if (!/^\d+$/.test(t)) return toast('Use números inteiros em ' + p.nome + '.', 'erro');
    if (+t !== p.estoque) difs.push([p, +t]);
  }
  if (!difs.length) return toast('Nada diferente do que está no sistema.');
  confirmar('Aplicar contagem', difs.map(([p, n]) => `${esc(p.nome)}: de ${p.estoque} para <b>${n}</b>`).join('<br>'), 'Aplicar', () => {
    difs.forEach(([p, n]) => { App.db.estoqueMov.unshift({ ts: Date.now(), prod: p.id, tipo: 'Ajuste', q: n - p.estoque, motivo: 'Inventário', por: App.db.conta.nome }); p.estoque = n; });
    toast('Contagem aplicada.');
  }, 'pri');
});

/* ---------- caixas e fechamentos ---------- */
tela('caixas', () => {
  const db = App.db, ab = daLoja(db.abertos), fe = daLoja(db.fechamentos).sort((a, b) => b.ts - a.ts), pend = fe.filter(f => !f.conferido).length;
  const lista = [['abertos', 'Abertos', ab.length], ['fechamentos', 'Fechamentos'], ['mov', 'Sangrias e suprimentos']], at = abaDe('cx', lista);
  const ids = daLoja(db.terminais).map(t => t.id);
  const difTxt = d => !d ? selo('Bateu', 'ok') : selo((d < 0 ? 'Faltou ' : 'Sobrou ') + brl(Math.abs(d)), d < 0 ? 'erro' : 'aviso');
  const corpo = at === 'abertos' ? painel('', tabela([['Caixa'], ['Operador'], ['Aberto'], ['Troco inicial', 'r'], ['Vendas em dinheiro', 'r'], ['Esperado na gaveta', 'r']], ab.map(c => { const s = saldoCaixa(c); return { a: 'caixaVer', v: c.id, c: [`<b>${esc(apNome(c.aparelho))}</b><small>${esc(lojaNome(c.loja))}</small>`, esc(c.op), quando(c.em), brl(c.fundo), brl(s.dinheiro), brl(s.esperado)] }; }), 'Nenhum caixa aberto.'))
    : at === 'fechamentos' ? painel('', tabela([['Caixa'], ['Fechado'], ['Operador'], ['Esperado', 'r'], ['Contado', 'r'], ['Diferença'], ['Conferência']], fe.map(f => ({ a: 'fechVer', v: f.id, c: [`<b>${esc(apNome(f.aparelho))}</b>`, quando(f.ts), esc(f.op), brl(f.esperado), brl(f.contado), difTxt(f.dif), f.conferido ? selo('Conferido', 'ok') : selo('A conferir', 'aviso')] })), 'Nenhum fechamento.'))
      : painel('', tabela([['Movimento'], ['Caixa'], ['Quando'], ['Quem'], ['Motivo'], ['Valor', 'r']], db.movCaixa.filter(m => ids.includes(m.aparelho)).map(m => ({ c: [`<b>${m.tipo}</b>`, esc(apNome(m.aparelho)), quando(m.ts), esc(m.por), esc(m.motivo), brl(m.v)] })), 'Nada hoje.'));
  return topo('Caixas e fechamentos', 'O caixa é aberto e fechado no aplicativo. Aqui você acompanha e confere.')
    + cartoes([[ab.length, 'Caixas abertos'], [brl(soma(ab, c => saldoCaixa(c).esperado)), 'Esperado nas gavetas'], [fe.length, 'Fechamentos', 'últimos 8 dias'], [pend, 'Diferenças a conferir', '', pend ? 'aviso' : 'ok']])
    + abas('cx', lista) + corpo;
});
acao('caixaVer', id => {
  const c = App.db.abertos.find(x => x.id === id), s = saldoCaixa(c);
  dialogo({ titulo: esc(apNome(c.aparelho)), cancelar: 'Fechar', corpo: kv([['Operador', esc(c.op)], ['Aberto', quando(c.em)], ['Troco inicial', brl(c.fundo)], ['Vendas em dinheiro', brl(s.dinheiro)], ['Suprimentos', brl(s.sup)], ['Sangrias', '- ' + brl(s.san)], ['Esperado na gaveta', brl(s.esperado)]]) + nota('Quem fecha o caixa conta o dinheiro sem ver o esperado.') });
});
acao('fechVer', id => {
  const f = App.db.fechamentos.find(x => x.id === id);
  dialogo({
    titulo: 'Fechamento · ' + esc(apNome(f.aparelho)), cancelar: 'Fechar', ok: 'Marcar como conferido',
    corpo: kv([['Fechado', quando(f.ts)], ['Operador', esc(f.op)], ['Troco inicial', brl(f.fundo)], ['Vendas em dinheiro', brl(f.dinheiro)], ['Suprimentos', brl(f.sup)], ['Sangrias', '- ' + brl(f.san)], ['Esperado', brl(f.esperado)], ['Contado', brl(f.contado)], ['Diferença', brl(f.dif)], ['Justificativa', esc(f.motivo || '—')]]),
    aoConfirmar: f.conferido ? null : () => { f.conferido = true; toast('Fechamento conferido.'); }
  });
});

/* ---------- vendas, cancelamentos e devoluções ---------- */
const NF_TXT = { emitida: ['Emitida', 'ok'], pendente: ['Pendente', 'aviso'], erro: ['Com erro', 'erro'], cancelada: ['Cancelada', 'neutro'] };
const stVenda = v => ({ paga: selo('Paga', 'ok'), cancelada: selo('Cancelada', 'erro'), devolvida: selo('Devolvida', 'aviso'), parcial: selo('Devolução parcial', 'aviso') })[v.status];
const vendasFiltradas = () => noPeriodo(daLoja(App.db.vendas), +(App.filtro.vper || 1));
tela('vendas', () => {
  const L = vendasFiltradas(), canc = L.filter(v => v.status === 'cancelada'), dev = L.filter(v => v.devolvido);
  const lista = [['vendas', 'Vendas'], ['canc', 'Cancelamentos', canc.length], ['dev', 'Devoluções', dev.length]], at = abaDe('vd', lista);
  let corpo;
  if (at === 'vendas') {
    const q = App.filtro.vq, fm = App.filtro.vforma || '';
    const F = L.filter(v => (!fm || v.forma === fm) && casa('#' + v.num + ' ' + v.itens.map(i => i.nome).join(' '), q));
    corpo = `<div class="ferr">${busca('vq', 'Número ou produto')}${escolha('vforma', [['', 'Todas as formas'], ...['Dinheiro', 'Pix', 'Débito', 'Crédito'].map(x => [x, x])], 'Forma de pagamento')}</div>`
      + painel('', tabela([['Venda'], ['Quando'], ['Caixa'], ['Pagamento'], ['Situação'], ['Total', 'r']], F.slice(0, 60).map(v => ({ a: 'vendaVer', v: v.id, c: [`<b>#${v.num}</b><small>${esc(v.itens.map(i => i.nome).join(', '))}</small>`, quando(v.ts), esc(apNome(v.aparelho)), v.forma, stVenda(v), brl(v.total)] })), 'Nenhuma venda no período.'))
      + (F.length > 60 ? `<p class="mute">Mostrando 60 de ${F.length}. Refine a busca.</p>` : '');
  } else if (at === 'canc') {
    corpo = painel('', tabela([['Venda'], ['Cancelada'], ['Por'], ['Motivo'], ['Valor', 'r']], canc.map(v => ({ a: 'vendaVer', v: v.id, c: [`<b>#${v.num}</b>`, quando(v.cancelEm), esc(v.cancelPor), esc(v.motivo), brl(v.total)] })), 'Nenhum cancelamento no período.'));
  } else {
    corpo = painel('', tabela([['Venda'], ['Quando'], ['Itens devolvidos'], ['Motivo'], ['Valor', 'r']], dev.map(v => ({ a: 'vendaVer', v: v.id, c: [`<b>#${v.num}</b>`, quando(v.devEm), esc(v.devItens), esc(v.motivo), brl(v.devolvido)] })), 'Nenhuma devolução no período.'));
  }
  return topo('Vendas', 'Vendas, cancelamentos e devoluções de todos os caixas.', seg('vper', PERIODOS, App.filtro.vper || '1'))
    + cartoes([[validas(L).length, 'Vendas'], [brl(somaV(L)), 'Total líquido'], [canc.length, 'Canceladas', brl(soma(canc, v => v.total))], [dev.length, 'Com devolução', brl(soma(dev, v => v.devolvido))]])
    + abas('vd', lista) + corpo;
});
const vendaDe = id => App.db.vendas.find(v => v.id === id);
acao('vendaVer', id => {
  const v = vendaDe(id);
  dialogo({
    titulo: 'Venda #' + v.num, cancelar: 'Fechar',
    corpo: kv([['Situação', stVenda(v)], ['Quando', quando(v.ts)], ['Caixa', esc(apNome(v.aparelho))], ['Operador', esc(v.operador)], ['Pagamento', v.forma], ['Nota fiscal', selo(...NF_TXT[v.nf])], ...(v.motivo ? [['Motivo', esc(v.motivo)]] : [])])
      + tabela([['Item'], ['Qtd.', 'r'], ['Total', 'r']], v.itens.map(i => ({ c: [esc(i.nome), i.kg ? dec(i.q, 3) + ' kg' : i.q, brl(i.total)] })))
      + `<div class="entre"><b>Total</b><b>${brl(v.total)}</b></div>
      <div class="linha">${botao('Reimprimir cupom', 'vendaImprimir', v.id, 'sm', 'printer')}${v.status === 'paga' ? botao('Devolver itens', 'vendaDevolver', v.id, 'sm') + botao('Cancelar venda', 'vendaCancelar', v.id, 'sm perigo') : ''}</div>`
  });
});
acao('vendaImprimir', id => {
  const v = vendaDe(id), p = App.db.impressoras.find(x => x.aparelho === v.aparelho && x.tipos.includes('cupom'));
  if (!p) return toast('O caixa desta venda está sem impressora de cupom.', 'erro');
  const ok = p.estado === 'pronta' && !p.pausada;
  App.db.trabalhos.unshift({ id: novoId('j'), aparelho: v.aparelho, impressora: p.id, tipo: 'cupom', titulo: 'Cupom #' + v.num + ' (2ª via)', ts: Date.now(), estado: ok ? 'impresso' : 'fila', tentativas: 1, motivo: '' });
  salvar(); toast(ok ? 'Cupom enviado para ' + p.nome + '.' : 'Ficou na fila: a impressora não está pronta.', ok ? 'ok' : 'erro');
});
acao('vendaCancelar', id => {
  const v = vendaDe(id), tarde = v.nf === 'emitida' && Date.now() - v.ts > 30 * 6e4;
  pedirMotivo('Cancelar venda #' + v.num, (tarde ? '<b>A nota já passou do prazo de cancelamento.</b> A venda é cancelada aqui; a nota precisa ser tratada com o contador.' : 'A venda é cancelada e o estoque volta.') + (v.forma === 'Dinheiro' ? '' : ' O estorno do cartão ou Pix é feito na maquininha ou no banco.'), 'Cancelar a venda', m => {
    Object.assign(v, { status: 'cancelada', motivo: m, cancelEm: Date.now(), cancelPor: App.db.conta.nome, nf: v.nf === 'emitida' && !tarde ? 'cancelada' : v.nf === 'emitida' ? 'emitida' : 'cancelada' });
    v.itens.forEach(i => { const p = produto(i.id); if (p && p.estoque != null) p.estoque += i.q; });
    toast('Venda cancelada.');
  });
});
acao('vendaDevolver', id => {
  const v = vendaDe(id);
  dialogo({
    titulo: 'Devolver itens · #' + v.num, ok: 'Devolver', tom: 'perigo',
    corpo: `<div>${v.itens.map((i, k) => liga(esc(i.nome) + ' · ' + brl(i.total), false, '', '', String(k), 'it')).join('')}</div>${campo('motivo', 'Motivo', { tipo: 'area', attrs: 'maxlength="200"', dica: 'Até 200 caracteres' })}${liga('Voltar ao estoque', true, '', '', '1', 'volta')}`,
    aoConfirmar: f => {
      const k = marcados(f, 'it').map(Number); if (!k.length) { toast('Marque o que volta.', 'erro'); return false; }
      if (!exige(f, [['motivo', 'Escreva o motivo.']])) return false;
      const its = k.map(i => v.itens[i]);
      Object.assign(v, { status: k.length === v.itens.length ? 'devolvida' : 'parcial', devolvido: soma(its, i => i.total), devItens: its.map(i => i.nome).join(', '), motivo: val(f, 'motivo'), devEm: Date.now() });
      if (marcado(f, 'volta')) its.forEach(i => { const p = produto(i.id); if (p && p.estoque != null) p.estoque += i.q; });
      toast('Devolução registrada: ' + brl(v.devolvido) + ' a devolver.');
    }
  });
});
