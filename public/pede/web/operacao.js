/* Pagamentos, comandas, balança, pedidos e senhas, relatórios. */

/* ---------- pagamentos ---------- */
tela('pagamentos', () => {
  const db = App.db, hoje = noPeriodo(daLoja(db.vendas), 1), p = db.pag, pend = daLoja(db.pendencias);
  const lista = [['totem', 'No totem'], ['maq', 'Maquininhas', daLoja(db.maquininhas).length], ['pend', 'Pendências', pend.length]], at = abaDe('pg', lista);
  const forma = f => somaV(hoje.filter(v => f.includes(v.forma)));
  const corpo = at === 'totem' ? painel('Formas aceitas', corpoP(liga('Cartão na maquininha', p.cartao, '', 'pagLiga', 'cartao') + liga('Pix com QR na tela', p.pix, '', 'pagLiga', 'pix') + liga('Pagar no caixa', p.noCaixa, 'Gera um código para o cliente levar. Dinheiro só no caixa.', 'pagLiga', 'noCaixa')
      + campo('pixMin', 'Tempo para pagar o Pix', { valor: p.pixMin, opcoes: ['2', '3', '5'].map(x => [x, x + ' minutos']), attrs: 'data-c="cfgSel" data-k="pag|pixMin"' })))
    : at === 'maq' ? tabelaMaquininhas()
      : nota('Quando há dúvida se o cliente foi cobrado, o caso fica aqui até alguém resolver.') + painel('', tabela([['Caso'], ['Totem'], ['Quando'], ['Valor', 'r'], ['', 'r']], pend.map(x => ({ c: [`<b>${esc(x.txt)}</b>`, esc(apNome(x.totem)), quando(x.ts), brl(x.valor), botao('Resolver', 'pendResolver', x.id, 'sm pri')] })), 'Nenhuma pendência.'));
  return topo('Pagamentos', 'O totem não recebe dinheiro.')
    + cartoes([[brl(somaV(hoje)), 'Recebido hoje'], [brl(forma(['Pix'])), 'Em Pix'], [brl(forma(['Débito', 'Crédito'])), 'Em cartão'], [pend.length, 'Pendências', '', pend.length ? 'erro' : 'ok']])
    + abas('pg', lista) + corpo;
});
acao('pagLiga', (on, el) => { const p = App.db.pag; p[el.dataset.v] = on; if (!p.cartao && !p.pix) { p[el.dataset.v] = true; toast('Deixe cartão ou Pix ligado.', 'erro'); } atualizar(); });
acao('pendResolver', id => pedirMotivo('Resolver pendência', 'Escreva o que foi feito: devolvido, pedido entregue, não houve cobrança.', 'Dar como resolvida', () => { App.db.pendencias = App.db.pendencias.filter(x => x.id !== id); toast('Pendência resolvida.'); }));

/* ---------- comandas ---------- */
const totalCmd = c => soma(c.itens, i => i[1]);
tela('comandas', () => {
  const db = App.db, ab = daLoja(db.comandas), c = db.comandaCfg;
  const lista = [['abertas', 'Abertas', ab.length], ['num', 'Numeração e bloqueio']], at = abaDe('cm', lista);
  const corpo = at === 'abertas' ? painel('', tabela([['Comanda'], ['Loja'], ['Aberta'], ['Itens', 'r'], ['Situação'], ['Total', 'r']], ab.map(x => ({ a: 'cmdVer', v: x.n, c: [`<b>${x.n}</b>`, esc(lojaNome(x.loja)), haQuanto(x.desde), x.itens.length, selo(x.estado === 'pagando' ? 'Em pagamento' : 'Aberta', x.estado === 'pagando' ? 'aviso' : 'ok'), brl(totalCmd(x))] })), 'Nenhuma comanda aberta.'))
    : `<div class="duas">${painel('Numeração', `<form data-enviar="cmdNumeros" class="pcorpo" novalidate><div class="campos">${campo('de', 'Cartões de', { valor: c.de, attrs: 'inputmode="numeric"' })}${campo('ate', 'até', { valor: c.ate, attrs: 'inputmode="numeric"' })}</div><div class="linha"><button class="btn pri" type="submit">Salvar</button>${botao('Imprimir os cartões', 'avisar', 'Folha de cartões com código gerada (simulado).', '', 'printer')}</div></form>`)}
      ${painel('Bloqueadas', db.bloqueadas.length ? `<ul class="lista">${db.bloqueadas.map(b => `<li><span class="txt"><b>Comanda ${b.n}</b><small>${esc(b.motivo)} · ${quando(b.em)}</small></span>${botao('Liberar', 'cmdSoltar', b.n, 'sm')}</li>`).join('')}</ul>` : vazio('Nenhuma bloqueada.'), botao('Bloquear', 'cmdTravar', '', 'sm'))}</div>`;
  return topo('Comandas', 'Cartão numerado que guarda o consumo até pagar. Ajustes da porta em <a href="#/portas">Portas</a>.')
    + cartoes([[ab.length, 'Abertas'], [brl(soma(ab, totalCmd)), 'Valor em aberto'], [db.comandasPagas, 'Pagas hoje'], [db.bloqueadas.length, 'Bloqueadas']])
    + abas('cm', lista) + corpo;
});
acao('cmdVer', n => {
  const c = App.db.comandas.find(x => x.n === n);
  dialogo({ titulo: 'Comanda ' + n, cancelar: 'Fechar', corpo: tabela([['Item'], ['Valor', 'r']], c.itens.map(i => ({ c: [esc(i[0]), brl(i[1])] }))) + `<div class="entre"><b>Total</b><b>${brl(totalCmd(c))}</b></div><div>${botao('Bloquear como perdida', 'cmdTravar', n, 'sm perigo')}</div>${nota('Itens são lançados e tirados no caixa.')}` });
});
acao('cmdTravar', n => dialogo({
  titulo: 'Bloquear comanda', ok: 'Bloquear', tom: 'perigo',
  corpo: `${campo('n', 'Número', { valor: n, attrs: 'inputmode="numeric"' })}${campo('motivo', 'Motivo', { tipo: 'area', attrs: 'maxlength="200"', dica: 'Até 200 caracteres' })}`,
  aoConfirmar: f => {
    const k = +val(f, 'n'), c = App.db.comandaCfg;
    if (!(Number.isInteger(k) && k >= c.de && k <= c.ate)) return erro(f, 'n', 'Fora da numeração.');
    if (!exige(f, [['motivo', 'Escreva o motivo.']])) return false;
    const s = pad(k, 3);
    if (App.db.bloqueadas.some(b => b.n === s)) return erro(f, 'n', 'Já está bloqueada.');
    App.db.bloqueadas.unshift({ n: s, motivo: val(f, 'motivo'), em: Date.now() });
    toast('Comanda ' + s + ' bloqueada.' + (App.db.comandas.some(x => x.n === s) ? ' O consumo continua no caixa.' : ''));
  }
}));
acao('cmdSoltar', n => { App.db.bloqueadas = App.db.bloqueadas.filter(b => b.n !== n); atualizar(); toast('Comanda liberada.'); });
acao('cmdNumeros', f => {
  limpaErros(f); const de = +val(f, 'de'), ate = +val(f, 'ate');
  if (!(Number.isInteger(de) && de >= 1)) return erro(f, 'de', 'Número de 1 em diante.');
  if (!(Number.isInteger(ate) && ate >= de && ate <= 9999)) return erro(f, 'ate', 'Entre ' + de + ' e 9999.');
  Object.assign(App.db.comandaCfg, { de, ate }); atualizar(); toast('Numeração salva.');
});

/* ---------- balança ---------- */
const kgTxt = n => dec(n, 3) + ' kg';
tela('balanca', () => {
  const db = App.db, W = daLoja(db.pesagens), hoje = noPeriodo(W, 1), bal = db.balancas.filter(b => daLoja(db.totens).some(t => t.id === b.aparelho));
  const lista = [['pes', 'Pesagens'], ['preco', 'Preço por quilo'], ['bal', 'Balanças e tara', bal.length]], at = abaDe('bl', lista);
  const corpo = at === 'pes' ? painel('', tabela([['Item'], ['Quando'], ['Totem'], ['Peso', 'r'], ['Total', 'r'], ['Destino'], ['', 'r']], W.map(w => ({ c: [`<b>${esc(w.item)}</b>`, quando(w.ts), esc(apNome(w.totem)), kgTxt(w.kg), brl(w.total), esc(w.destino), botao('Reimprimir', 'pesReimprimir', w.id, 'sm')] })), 'Nenhuma pesagem.'))
    : at === 'preco' ? painel('', tabela([['Produto'], ['Preço por quilo', 'r'], ['Situação'], ['', 'r']], db.produtos.filter(p => p.kg).map(p => ({ c: [`<span class="item">${tile(p)}<b>${esc(p.nome)}</b></span>`, brl(p.preco), selo(!p.ativo ? 'Inativo' : foraDeVenda(p) ? 'Esgotado' : 'À venda', !p.ativo ? 'neutro' : foraDeVenda(p) ? 'erro' : 'ok'), botao('Editar', 'prodForm', p.id, 'sm')] })), 'Nenhum produto por quilo.')) + nota('Preço novo só chega ao totem depois de publicar o cardápio.')
      : `<div class="linha">${botao('Ligar uma balança', 'balForm', '', 'pri', 'plus')}</div>` + painel('', tabela([['Balança'], ['Totem'], ['Ligação'], ['Tara do prato', 'r'], ['Peso mínimo', 'r'], ['', 'r']], bal.map(b => ({ a: 'balForm', v: b.id, c: [`<b>${esc(b.nome)}</b>`, esc(apNome(b.aparelho)), esc(b.porta), kgTxt(b.tara), kgTxt(b.minimo), selo(b.estado === 'ok' ? 'Funcionando' : 'Sem resposta', b.estado === 'ok' ? 'ok' : 'erro')] })), 'Nenhuma balança.')) + nota('A balança precisa de modelo aprovado pelo Inmetro, com visor virado para o cliente.');
  return topo('Balança', 'Comida e produtos vendidos por peso.')
    + cartoes([[hoje.length, 'Pesagens hoje'], [kgTxt(soma(hoje, w => w.kg)), 'Peso hoje'], [brl(soma(hoje, w => w.total)), 'Valor hoje'], [bal.length, 'Balanças']])
    + abas('bl', lista) + corpo;
});
acao('pesReimprimir', id => {
  const w = App.db.pesagens.find(x => x.id === id), p = App.db.impressoras.find(x => x.aparelho === w.totem && x.tipos.includes('cupom'));
  if (!p) return toast('O totem está sem impressora.', 'erro');
  const ok = p.estado === 'pronta' && !p.pausada;
  App.db.trabalhos.unshift({ id: novoId('j'), aparelho: w.totem, impressora: p.id, tipo: 'cupom', titulo: 'Pesagem ' + kgTxt(w.kg) + ' (2ª via)', ts: Date.now(), estado: ok ? 'impresso' : 'fila', tentativas: 1, motivo: '' });
  salvar(); toast(ok ? 'Enviado para a impressora.' : 'Ficou na fila: a impressora não está pronta.', ok ? 'ok' : 'erro');
});
acao('balForm', id => {
  const b = App.db.balancas.find(x => x.id === id) || { nome: 'Balcão 15 kg', aparelho: App.db.totens[0].id, porta: 'COM3', tara: 0.38, minimo: 0.1, estado: 'ok' };
  dialogo({
    titulo: id ? 'Balança' : 'Ligar uma balança',
    corpo: `<div class="campos">${campo('nome', 'Modelo', { valor: b.nome, opcoes: [...new Set([b.nome, 'Balcão 15 kg', 'Balcão 30 kg'])].map(x => [x, x]) })}${campo('aparelho', 'Totem', { valor: b.aparelho, opcoes: App.db.totens.map(t => [t.id, t.nome]) })}${campo('porta', 'Ligação', { valor: b.porta, opcoes: [['COM3', 'Serial COM3'], ['COM4', 'Serial COM4'], ['USB', 'USB']] })}${campo('tara', 'Tara do prato (kg)', { valor: dec(b.tara, 3), attrs: 'inputmode="decimal"' })}${campo('minimo', 'Peso mínimo (kg)', { valor: dec(b.minimo, 3), attrs: 'inputmode="decimal"' })}</div>`,
    aoConfirmar: f => {
      const tara = num(val(f, 'tara')), minimo = num(val(f, 'minimo'));
      if (!(tara >= 0)) return erro(f, 'tara', 'Informe a tara.');
      if (!(minimo > 0)) return erro(f, 'minimo', 'Informe o peso mínimo.');
      const d = { nome: val(f, 'nome'), aparelho: val(f, 'aparelho'), porta: val(f, 'porta'), tara, minimo };
      if (App.db.balancas.some(x => x.aparelho === d.aparelho && x.id !== id)) return erro(f, 'aparelho', 'Este totem já tem balança.');
      if (id) Object.assign(b, d); else App.db.balancas.push(Object.assign({ id: novoId('b'), estado: 'ok' }, d));
      toast('Balança salva.');
    }
  });
});

/* ---------- pedidos e senhas ---------- */
const FASES = [['novo', 'Novos', 'Começar'], ['preparo', 'Em preparo', 'Pronto'], ['pronto', 'Prontos', 'Entregue']];
const itensTxt = p => p.itens.map(i => (i.kg ? dec(i.q, 3) + ' kg ' : i.q + 'x ') + esc(i.nome)).join(', ');
tela('pedidos', () => {
  const db = App.db, P = pedidosDe(db.pedidos), de = s => P.filter(p => p.status === s);
  const lista = [['fila', 'Fila', de('novo').length + de('preparo').length + de('pronto').length], ['hist', 'Histórico'], ['cfg', 'Senhas e painel']], at = abaDe('pd', lista);
  let corpo;
  if (at === 'fila') corpo = `<div class="grade">${FASES.map(([s, r, prox]) => painel(r, `<ul class="lista">${de(s).slice().reverse().map(p => `<li><span class="txt"><b>${p.senha} · ${p.modo === 'aqui' ? 'Comer aqui' : 'Levar'}${p.nome ? ' · ' + esc(p.nome) : ''}</b><small>${itensTxt(p)}</small><small>${esc(apNome(p.totem))} · ${haQuanto(p.ts)}</small></span>${botao(prox, 'pedAvancar', p.id, 'sm pri')}</li>`).join('') || '<li class="mute">Nenhum.</li>'}</ul>`, selo(String(de(s).length)))).join('')}</div>`;
  else if (at === 'hist') { const q = App.filtro.pq, F = P.filter(p => casa(p.senha + ' ' + p.nome, q)); corpo = `<div class="ferr">${busca('pq', 'Senha ou nome')}</div>` + painel('', tabela([['Senha'], ['Quando'], ['Totem'], ['Itens'], ['Situação'], ['Total', 'r']], F.map(p => ({ c: [`<b>${p.senha}</b>${p.nome ? `<small>${esc(p.nome)}</small>` : ''}`, hora(p.ts), esc(apNome(p.totem)), itensTxt(p), selo({ novo: 'Novo', preparo: 'Em preparo', pronto: 'Pronto', entregue: 'Entregue' }[p.status], p.status === 'entregue' ? 'ok' : 'aviso'), brl(p.total)] })), 'Nenhum pedido hoje.')); }
  else {
    const c = db.senhaCfg;
    corpo = `<div class="duas">${painel('Senhas', `<form data-enviar="senhaSalvar" class="pcorpo" novalidate><div class="campos">${campo('prefixo', 'Letra', { valor: c.prefixo, attrs: 'maxlength="2"' })}${campo('inicio', 'Começa em', { valor: c.inicio, attrs: 'inputmode="numeric"' })}</div>${liga('Recomeçar todo dia', c.zera, '', '', '1', 'zera')}${liga('Mostrar o nome no painel', c.nomePainel, '', '', '1', 'nomePainel')}${liga('Tocar um som quando ficar pronto', c.som, '', '', '1', 'som')}<div class="linha"><button class="btn pri" type="submit">Salvar</button>${botao('Ver o endereço do painel', 'painelTv', '', '')}</div></form>`)}
      ${painel('Painel na TV', corpoP(`<div class="previa larga" style="${estiloPrevia()}">${topoPrevia()}<div class="p-corpo" style="grid-template-columns:1fr 1fr;gap:6px;padding:8px">${[['Preparando', ['novo', 'preparo']], ['Pronto', ['pronto']]].map(([r, ss]) => `<div style="background:#fff;border-radius:10px;padding:8px;text-align:center;overflow:auto"><b>${r}</b>${P.filter(p => ss.includes(p.status)).slice(0, 6).map(p => `<div style="font-weight:800;font-size:20px;line-height:28px">${p.senha}${c.nomePainel && p.nome ? `<span style="font-size:12px;font-weight:600"> ${esc(p.nome)}</span>` : ''}</div>`).join('')}</div>`).join('')}</div></div>`))}</div>`;
  }
  return topo('Pedidos e senhas', db.conexoes.pdv ? 'A fila é a mesma do caixa.' : 'Acompanhe o preparo e chame pela senha.')
    + cartoes([[P.length, 'Pedidos hoje'], [de('novo').length + de('preparo').length, 'Preparando'], [de('pronto').length, 'Prontos para retirar', '', de('pronto').length ? 'ok' : ''], [P.length ? Math.round(soma(P, p => p.minutos) / P.length) + ' min' : '—', 'Tempo médio de preparo']])
    + abas('pd', lista) + corpo;
});
acao('pedAvancar', id => { const p = App.db.pedidos.find(x => x.id === id); p.status = { novo: 'preparo', preparo: 'pronto', pronto: 'entregue' }[p.status] || p.status; atualizar(); toast(p.senha + ': ' + { preparo: 'em preparo', pronto: 'pronto', entregue: 'entregue' }[p.status] + '.'); });
acao('senhaSalvar', f => {
  limpaErros(f);
  if (!/^[A-Za-z]{1,2}$/.test(val(f, 'prefixo'))) return erro(f, 'prefixo', 'Use uma ou duas letras.');
  if (!/^\d{1,3}$/.test(val(f, 'inicio')) || !+val(f, 'inicio')) return erro(f, 'inicio', 'De 1 a 999.');
  Object.assign(App.db.senhaCfg, { prefixo: val(f, 'prefixo').toUpperCase(), inicio: +val(f, 'inicio'), zera: marcado(f, 'zera'), nomePainel: marcado(f, 'nomePainel'), som: marcado(f, 'som') });
  atualizar(); toast('Salvo. Vale para as próximas senhas.');
});
acao('painelTv', () => dialogo({ titulo: 'Painel na TV', cancelar: 'Fechar', corpo: `<p>Abra este endereço no navegador da TV:</p><p class="mono" style="font-size:18px;font-weight:700">painel.exemplo/cafe-aurora</p><p class="mute">Endereço de exemplo. No protótipo não existe.</p>` }));

/* ---------- relatórios ---------- */
tela('relatorios', () => {
  const db = App.db, dias = +(App.filtro.rper || 7), L = noPeriodo(daLoja(db.vendas), dias), tot = somaV(L), NC = noPeriodo(daLoja(db.naoConcluidos), dias), W = noPeriodo(daLoja(db.pesagens), dias);
  const lista = [['vendas', 'Vendas'], ['itens', 'Itens'], ['totem', 'Por totem'], ['nc', 'Não concluídos', NC.length], ['pes', 'Pesagens']], at = abaDe('rel', lista);
  let corpo;
  if (at === 'vendas') corpo = painel(dias === 1 ? 'Por hora' : 'Por dia', corpoP(L.length ? barras(dias === 1 ? porHora(L) : porDia(L, dias)) : vazio('Sem vendas no período.'))) + `<div class="duas">${painel('Por forma de pagamento', corpoP(hbarras(porForma(L))))}${painel('Por loja', corpoP(hbarras(Object.entries(agrupa(L, v => lojaNome(v.loja))).map(([k, x]) => [k, somaV(x)]))))}</div>`;
  else if (at === 'itens') { const P = porProduto(L); corpo = `<div class="duas">${painel('Mais pedidos', corpoP(hbarras(P.slice(0, 8).map(p => [p.nome, p.total]))))}${painel('Todos', tabela([['Item'], ['Quantidade', 'r'], ['Total', 'r']], P.map(p => ({ c: [esc(p.nome), p.kg ? kgTxt(p.q) : p.q, brl(p.total)] })), 'Sem vendas.'))}</div>`; }
  else if (at === 'totem') corpo = painel('', tabela([['Totem'], ['Pedidos', 'r'], ['Total', 'r'], ['Ticket médio', 'r'], ['Não concluídos', 'r']], daLoja(db.totens).map(t => { const v = L.filter(x => x.aparelho === t.id); return { a: 'ir', v: 'totem|' + t.id, c: [`<b>${esc(t.nome)}</b><small>${esc(lojaNome(t.loja))}</small>`, v.length, brl(somaV(v)), brl(v.length ? somaV(v) / v.length : 0), NC.filter(x => x.totem === t.id).length] }; })));
  else if (at === 'nc') corpo = `<div class="duas">${painel('Por motivo', corpoP(hbarras(Object.entries(agrupa(NC, x => x.porque)).map(([k, x]) => [k, x.length]).sort((a, b) => b[1] - a[1]), v => String(v))))}${painel('Onde o cliente parou', tabela([['Quando'], ['Totem'], ['Passo'], ['Valor', 'r']], NC.map(x => ({ c: [quando(x.ts) + `<small>${esc(x.porque)}</small>`, esc(apNome(x.totem)), x.passo, brl(x.valor)] })), 'Nada no período.'))}</div>`;
  else corpo = painel('', tabela([['Item'], ['Pesagens', 'r'], ['Peso', 'r'], ['Total', 'r']], Object.entries(agrupa(W, w => w.item)).map(([k, x]) => ({ c: [esc(k), x.length, kgTxt(soma(x, w => w.kg)), brl(soma(x, w => w.total))] })), 'Sem pesagens no período.'));
  return topo('Relatórios', 'O que os totens venderam e onde o cliente desistiu.', seg('rper', PERIODOS, String(dias)) + botao('Exportar planilha', 'avisar', 'No protótipo nenhum arquivo é gerado.'))
    + cartoes([[brl(tot), 'Total vendido'], [L.length, 'Pedidos'], [brl(L.length ? tot / L.length : 0), 'Ticket médio'], [NC.length, 'Não concluídos', '', NC.length ? 'aviso' : '']])
    + abas('rel', lista) + corpo;
});
