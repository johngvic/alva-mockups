/* Notas fiscais, pagamentos, terminais, relatórios e ajustes. */

/* ---------- notas fiscais ---------- */
tela('notas', () => {
  const db = App.db, L = vendasFiltradas(), todas = daLoja(db.vendas);
  const esp = todas.filter(v => v.nf === 'pendente' || v.nf === 'erro'), semNcm = db.produtos.filter(p => p.ativo && !p.ncm);
  const lista = [['notas', 'Notas'], ['pend', 'Pendentes e com erro', esp.length], ['config', 'Configuração']], at = abaDe('nf', lista);
  const conta = s => L.filter(v => v.nf === s).length;
  let corpo;
  if (at === 'notas') corpo = `<div class="linha">${seg('vper', PERIODOS, App.filtro.vper || '1')}${botao('Baixar os arquivos para o contador', 'avisar', 'No protótipo nenhum arquivo é gerado.', 'sm')}</div>`
    + painel('', tabela([['Nota'], ['Venda'], ['Quando'], ['Situação'], ['Valor', 'r']], L.slice(0, 50).map(v => ({ a: 'vendaVer', v: v.id, c: [`<b>NFC-e ${String(v.num + 200)}</b><small>série ${esc(db.fiscal.serie)}</small>`, '#' + v.num, quando(v.ts), selo(...NF_TXT[v.nf]), brl(v.total)] })), 'Nenhuma nota no período.'));
  else if (at === 'pend') corpo = nota('A venda já está feita. Pendente sai sozinha quando a conexão volta; com erro precisa corrigir e reenviar.')
    + painel('', tabela([['Venda'], ['Quando'], ['Situação'], ['O que houve'], ['', 'r']], esp.map(v => ({ c: [`<b>#${v.num}</b>`, quando(v.ts), selo(...NF_TXT[v.nf]), v.nf === 'erro' ? 'Rejeitada: código de imposto de um produto' : 'Emitida sem internet, esperando envio', botao('Reenviar', 'nfReenviar', v.id, 'sm pri')] })), 'Nenhuma nota pendente.'));
  else {
    const f = db.fiscal;
    corpo = `<div class="duas">${painel('Emissão', corpoP(liga('Emitir nota fiscal nas vendas', f.emite, 'Desligado, sai só o comprovante.', 'nfEmite')
      + `<div class="campos">${campo('amb', 'Ambiente', { valor: f.ambiente, opcoes: [['Testes', 'Testes'], ['Produção', 'Produção']], attrs: 'data-c="nfCampo" data-k="ambiente"' })}${campo('serie', 'Série', { valor: f.serie, attrs: 'inputmode="numeric" data-c="nfCampo" data-k="serie"' })}</div>`
      + kv([['Certificado digital', 'vence em ' + diaAno(f.validade)], ['Código de segurança da Fazenda', f.csc ? 'Configurado' : 'Falta']])
      + `<div class="linha">${botao('Trocar certificado', 'avisar', 'No protótipo nenhum arquivo é enviado.', 'sm')}${botao('Trocar código', 'avisar', 'No protótipo nada é guardado.', 'sm')}</div>`))}
      ${painel('Impostos por produto', semNcm.length ? `<ul class="lista">${semNcm.map(p => `<li><span class="txt"><b>${esc(p.nome)}</b><small>Sem NCM</small></span>${botao('Completar', 'prodForm', p.id, 'sm')}</li>`).join('')}</ul>` : vazio('Todos os produtos têm NCM.', 'Confira os códigos com o contador.'))}</div>`;
  }
  return topo('Notas fiscais', 'Cupom fiscal eletrônico (NFC-e) das vendas.')
    + cartoes([[conta('emitida'), 'Emitidas no período'], [esp.filter(v => v.nf === 'pendente').length, 'Pendentes', '', esp.some(v => v.nf === 'pendente') ? 'aviso' : ''], [esp.filter(v => v.nf === 'erro').length, 'Com erro', '', esp.some(v => v.nf === 'erro') ? 'erro' : ''], [conta('cancelada'), 'Canceladas no período']])
    + abas('nf', lista) + corpo;
});
acao('nfReenviar', id => { vendaDe(id).nf = 'emitida'; atualizar(); toast('Nota autorizada (simulado).'); });
acao('nfEmite', on => { App.db.fiscal.emite = on; atualizar(); });
acao('nfCampo', (v, el) => { App.db.fiscal[el.dataset.k] = v; salvar(); toast('Salvo.'); });

/* ---------- pagamentos e maquininhas ---------- */
tela('pagamentos', () => {
  const db = App.db, hoje = noPeriodo(daLoja(db.vendas), 1), f = db.formas;
  const lista = [['formas', 'Formas de pagamento'], ['maq', 'Maquininhas', daLoja(db.maquininhas).length], ['rec', 'Recebimentos']], at = abaDe('pg', lista);
  const forma = x => somaV(hoje.filter(v => v.forma === x));
  let corpo;
  if (at === 'formas') corpo = `<div class="duas">${painel('Aceitas no caixa', corpoP([['dinheiro', 'Dinheiro'], ['pix', 'Pix'], ['debito', 'Cartão de débito'], ['credito', 'Cartão de crédito']].map(([k, r]) => liga(r, f[k], '', 'formaLiga', k)).join('') + campo('parcelas', 'Parcelas no crédito', { valor: f.parcelas, opcoes: ['1', '2', '3', '6', '10', '12'].map(x => [x, 'até ' + x + 'x']), attrs: 'data-c="formaParc"' })))}
    ${painel('Pix', corpoP(kv([['Chave', esc(f.pixChave)], ['QR na tela', 'Confirma sozinho'], ['Sem confirmação', 'Operador confere e registra o motivo']]) + `<div>${botao('Trocar a chave', 'pixChave', '', 'sm')}</div>`))}</div>`;
  else if (at === 'maq') corpo = tabelaMaquininhas();
  else {
    const dias = Array.from({ length: 7 }, (_, i) => inicioDe(i + 1));
    corpo = nota('O que os caixas registraram em cada forma. Confira com o extrato do banco e da maquininha.')
      + painel('', tabela([['Dia'], ['Dinheiro', 'r'], ['Pix', 'r'], ['Débito', 'r'], ['Crédito', 'r'], ['Total', 'r']], dias.map(t => { const d = daLoja(db.vendas).filter(v => new Date(v.ts).toDateString() === new Date(t).toDateString()); return { c: [dia(t), ...['Dinheiro', 'Pix', 'Débito', 'Crédito'].map(x => brl(somaV(d.filter(v => v.forma === x)))), `<b>${brl(somaV(d))}</b>`] }; })));
  }
  return topo('Pagamentos e maquininhas', 'Como o cliente paga em cada loja.')
    + cartoes([[brl(somaV(hoje)), 'Recebido hoje'], [brl(forma('Pix')), 'Em Pix'], [brl(forma('Débito') + forma('Crédito')), 'Em cartão'], [daLoja(db.maquininhas).filter(m => m.ativa).length, 'Maquininhas ativas']])
    + abas('pg', lista) + corpo;
});
acao('formaLiga', (on, el) => { const f = App.db.formas; f[el.dataset.v] = on; if (!['dinheiro', 'pix', 'debito', 'credito'].some(k => f[k])) { f[el.dataset.v] = true; toast('Deixe ao menos uma forma ligada.', 'erro'); } atualizar(); });
acao('formaParc', v => { App.db.formas.parcelas = v; salvar(); toast('Salvo.'); });
acao('pixChave', () => dialogo({ titulo: 'Chave Pix', corpo: campo('chave', 'Chave', { valor: App.db.formas.pixChave }), aoConfirmar: f => { if (!exige(f, [['chave', 'Informe a chave.']])) return false; App.db.formas.pixChave = val(f, 'chave'); toast('Chave salva.'); } }));

/* ---------- terminais e equipamentos ---------- */
const MODOS = { completo: 'Caixa completo', impressao: 'Só impressão' };
tela('terminais', () => {
  const db = App.db, T = daLoja(db.terminais), ids = T.map(t => t.id);
  const lista = [['term', 'Terminais', T.length], ['bal', 'Balanças'], ['perif', 'Leitores e gavetas']], at = abaDe('tm', lista);
  const est = e => selo(e === 'ok' ? 'Funcionando' : 'Sem resposta', e === 'ok' ? 'ok' : 'erro');
  const corpo = at === 'term' ? painel('', tabela([['Terminal'], ['Uso'], ['Versão'], ['Impressão'], ['Situação']], T.map(t => { const ruim = db.impressoras.some(p => p.aparelho === t.id && !p.pausada && p.estado !== 'pronta'); return { a: 'termForm', v: t.id, c: [`<b>${esc(t.nome)}</b><small>${esc(lojaNome(t.loja))} · <span class="mono">${esc(t.computador)}</span></small>`, MODOS[t.modo], t.versao + (t.versao !== '2.0.1' ? '<small>há versão nova</small>' : ''), selo(ruim ? 'Com problema' : 'Pronta', ruim ? 'erro' : 'ok'), t.online ? selo('Ligado', 'ok') : selo('Sem contato ' + haQuanto(t.visto), 'aviso')] }; }), 'Nenhum terminal nesta loja.'))
    : at === 'bal' ? painel('', tabela([['Balança'], ['Terminal'], ['Ligação'], ['Situação'], ['', 'r']], db.balancas.filter(b => ids.includes(b.aparelho)).map(b => ({ c: [`<b>${esc(b.nome)}</b>`, esc(apNome(b.aparelho)), esc(b.porta), est(b.estado), botao('Testar', 'avisar', 'Balança respondeu: 0,000 kg (simulado).', 'sm')] })), 'Nenhuma balança.'))
      : painel('', tabela([['Equipamento'], ['Terminal'], ['Situação'], ['', 'r']], db.perifericos.filter(x => ids.includes(x.aparelho)).map(x => ({ c: [`<b>${esc(x.nome)}</b><small>${x.tipo}</small>`, esc(apNome(x.aparelho)), est(x.estado), botao('Testar', 'perifTestar', x.id, 'sm')] })), 'Nada cadastrado.'));
  return topo('Terminais e equipamentos', 'Cada terminal é um computador com o aplicativo. As impressoras ficam em <a href="#/impressao">Impressão</a>.', botao('Novo terminal', 'termNovo', '', 'pri', 'plus'))
    + cartoes([[T.length, 'Terminais'], [T.filter(t => t.online).length, 'Ligados agora'], [T.filter(t => t.modo === 'impressao').length, 'Só impressão', 'computador sem tela de venda'], [T.filter(t => t.versao !== '2.0.1').length, 'Para atualizar']])
    + abas('tm', lista) + corpo;
});
acao('perifTestar', id => { const x = App.db.perifericos.find(y => y.id === id); toast(x.estado === 'ok' ? x.nome + ' respondeu (simulado).' : x.nome + ' não respondeu.', x.estado === 'ok' ? 'ok' : 'erro'); });
const camposTerm = t => `${campo('nome', 'Nome', { valor: t.nome, ph: 'Caixa 3' })}<div class="campos">${campo('loja', 'Loja', { valor: t.loja, opcoes: opLojas() })}${campo('modo', 'Uso', { valor: t.modo, opcoes: Object.entries(MODOS), dica: 'Só impressão: sem tela de venda' })}</div>`;
acao('termForm', id => {
  const t = App.db.terminais.find(x => x.id === id);
  dialogo({
    titulo: esc(t.nome),
    corpo: `${camposTerm(t)}${kv([['Computador', esc(t.computador)], ['Versão', t.versao], ['Último contato', haQuanto(t.visto)]])}<div class="linha">${botao('Ver a impressão', 'ir', 'impressao|' + t.id, 'sm', 'printer')}${botao('Desvincular o computador', 'termSoltar', t.id, 'sm perigo')}</div>`,
    aoConfirmar: f => { if (!exige(f, [['nome', 'Informe o nome.']])) return false; Object.assign(t, { nome: val(f, 'nome'), loja: val(f, 'loja'), modo: val(f, 'modo') }); toast('Terminal salvo.'); }
  });
});
acao('termNovo', () => dialogo({
  titulo: 'Novo terminal', ok: 'Gerar código',
  corpo: camposTerm({ nome: '', loja: App.db.lojaSel || App.db.lojas[0].id, modo: 'completo' }),
  aoConfirmar: f => {
    if (!exige(f, [['nome', 'Informe o nome.']])) return false;
    const t = { id: novoId('t'), nome: val(f, 'nome'), loja: val(f, 'loja'), modo: val(f, 'modo'), online: false, versao: '2.0.1', visto: Date.now(), computador: 'aguardando' };
    App.db.terminais.push(t); atualizar(); mostrarCodigo(t.nome); return false;
  }
}));
acao('termSoltar', id => { const t = App.db.terminais.find(x => x.id === id); confirmar('Desvincular', 'O aplicativo desse computador para de entrar. As vendas já feitas continuam.', 'Desvincular', () => { Object.assign(t, { online: false, computador: 'sem computador' }); toast('Computador desvinculado.'); }); });

/* ---------- relatórios ---------- */
tela('relatorios', () => {
  const db = App.db, dias = +(App.filtro.rper || 7), L = noPeriodo(daLoja(db.vendas), dias), val_ = validas(L), tot = somaV(L);
  const lista = [['vendas', 'Vendas'], ['produtos', 'Produtos'], ['pag', 'Pagamentos'], ['caixa', 'Caixa'], ['canc', 'Cancelamentos']], at = abaDe('rel', lista);
  const porGrupo = (chave, rot, cab) => painel(cab, tabela([[rot], ['Vendas', 'r'], ['Total', 'r']], Object.entries(agrupa(val_, chave)).sort((a, b) => somaV(b[1]) - somaV(a[1])).map(([k, x]) => ({ c: [esc(k), x.length, brl(somaV(x))] })), 'Sem vendas no período.'));
  let corpo;
  if (at === 'vendas') corpo = painel(dias === 1 ? 'Por hora' : 'Por dia', corpoP(L.length ? barras(dias === 1 ? porHora(L) : porDia(L, dias)) : vazio('Sem vendas no período.')))
    + `<div class="duas">${porGrupo(v => lojaNome(v.loja), 'Loja', 'Por loja')}${porGrupo(v => v.operador, 'Operador', 'Por operador')}</div>`;
  else if (at === 'produtos') { const P = porProduto(L); corpo = `<div class="duas">${painel('Mais vendidos', corpoP(hbarras(P.slice(0, 8).map(p => [p.nome, p.total]))))}${painel('Todos', tabela([['Produto'], ['Quantidade', 'r'], ['Total', 'r']], P.map(p => ({ c: [esc(p.nome), p.kg ? dec(p.q, 3) + ' kg' : p.q, brl(p.total)] })), 'Sem vendas.'))}</div>`; }
  else if (at === 'pag') corpo = `<div class="duas">${painel('Por forma', corpoP(hbarras(porForma(L))))}${porGrupo(v => apNome(v.aparelho), 'Caixa', 'Por caixa')}</div>`;
  else if (at === 'caixa') { const F = daLoja(db.fechamentos).filter(f => f.ts >= inicioDe(dias)); corpo = painel('Fechamentos no período', tabela([['Operador'], ['Fechamentos', 'r'], ['Faltas', 'r'], ['Sobras', 'r']], Object.entries(agrupa(F, f => f.op)).map(([k, x]) => ({ c: [esc(k), x.length, brl(-soma(x.filter(f => f.dif < 0), f => f.dif)), brl(soma(x.filter(f => f.dif > 0), f => f.dif))] })), 'Nenhum fechamento no período.')); }
  else { const C = L.filter(v => v.status === 'cancelada' || v.devolvido); corpo = painel('Cancelamentos e devoluções', tabela([['Venda'], ['Tipo'], ['Motivo'], ['Valor', 'r']], C.map(v => ({ a: 'vendaVer', v: v.id, c: [`<b>#${v.num}</b><small>${quando(v.ts)}</small>`, v.status === 'cancelada' ? 'Cancelamento' : 'Devolução', esc(v.motivo), brl(v.status === 'cancelada' ? v.total : v.devolvido)] })), 'Nada no período.')); }
  return topo('Relatórios', 'Os números de todas as lojas num só lugar.', seg('rper', PERIODOS, String(dias)) + botao('Exportar planilha', 'avisar', 'No protótipo nenhum arquivo é gerado.', ''))
    + cartoes([[brl(tot), 'Total líquido'], [val_.length, 'Vendas'], [brl(val_.length ? tot / val_.length : 0), 'Ticket médio'], [porProduto(L).length, 'Produtos vendidos']])
    + abas('rel', lista) + corpo;
});

/* ---------- ajustes ---------- */
tela('ajustes', () => {
  const db = App.db, a = db.ajustes, lista = [['empresa', 'Empresa'], ['venda', 'Venda e caixa'], ['comandas', 'Comandas']], at = abaDe('aj', lista);
  const form = (corpo, rot = 'Salvar') => `<form data-enviar="ajSalvar" class="pcorpo" novalidate>${corpo}<div><button class="btn pri" type="submit">${rot}</button></div></form>`;
  let corpo;
  if (at === 'empresa') corpo = painel('Dados da empresa', form(`<div class="campos">${campo('nome', 'Nome fantasia', { valor: db.empresa.nome })}${campo('razao', 'Razão social', { valor: db.empresa.razao })}${campo('cnpj', 'CNPJ', { valor: db.empresa.cnpj })}${campo('ramo', 'Ramo', { valor: db.empresa.ramo })}</div>`));
  else if (at === 'venda') corpo = painel('Regras do caixa', form(`<div class="campos">${campo('descMax', 'Desconto sem autorização (%)', { valor: a.descMax, attrs: 'inputmode="numeric"' })}${campo('difMax', 'Diferença de caixa tolerada (R$)', { valor: dec(a.difMax), attrs: 'inputmode="decimal"' })}${campo('bloqueio', 'Bloquear o caixa parado (min)', { valor: a.bloqueio, attrs: 'inputmode="numeric"' })}</div>
      ${liga('Vender mesmo sem estoque', a.semEstoque, 'O caixa avisa e deixa seguir.', '', '1', 'semEstoque')}${liga('Perguntar CPF na nota', a.cpf, '', '', '1', 'cpf')}
      <p class="mute">Cupom, senha, cozinha e etiqueta: <a href="#/impressao" data-a="ajModelos">modelos de impressão</a>.</p>`));
  else corpo = painel('Comandas', form(`${liga('Usar comandas', a.comandas, 'Cartão numerado que guarda o consumo até pagar.', '', '1', 'comandas')}<div class="campos">${campo('cmdDe', 'Numeração de', { valor: a.cmdDe, attrs: 'inputmode="numeric"' })}${campo('cmdAte', 'até', { valor: a.cmdAte, attrs: 'inputmode="numeric"' })}</div>`))
    + painel('Comandas bloqueadas', a.bloqueadas.length ? `<ul class="lista">${a.bloqueadas.map(n => `<li><span class="txt"><b>Comanda ${esc(n)}</b><small>Perdida</small></span>${botao('Liberar', 'cmdLiberar', n, 'sm')}</li>`).join('')}</ul>` : vazio('Nenhuma bloqueada.'), botao('Bloquear comanda', 'cmdBloquear', '', 'sm'));
  return topo('Ajustes', 'Valem para todas as lojas.') + abas('aj', lista) + corpo;
});
acao('ajModelos', () => { App.aba.imp = 'modelos'; ir('impressao'); });
acao('ajSalvar', f => {
  const db = App.db, a = db.ajustes, at = App.aba.aj || 'empresa';
  limpaErros(f);
  const inteiro = (n, min, max) => /^\d+$/.test(val(f, n)) && +val(f, n) >= min && +val(f, n) <= max ? true : erro(f, n, 'Use um número de ' + min + ' a ' + max + '.');
  if (at === 'empresa') { if (!val(f, 'nome')) return erro(f, 'nome', 'Informe o nome.'); ['nome', 'razao', 'cnpj', 'ramo'].forEach(k => { db.empresa[k] = val(f, k); }); }
  else if (at === 'venda') {
    if (!inteiro('descMax', 0, 100) || !inteiro('bloqueio', 1, 240)) return;
    const d = num(val(f, 'difMax')); if (!(d >= 0)) return erro(f, 'difMax', 'Informe um valor.');
    Object.assign(a, { descMax: +val(f, 'descMax'), difMax: d, bloqueio: +val(f, 'bloqueio'), semEstoque: marcado(f, 'semEstoque'), cpf: marcado(f, 'cpf') });
  } else {
    if (!inteiro('cmdDe', 1, 9999) || !inteiro('cmdAte', +val(f, 'cmdDe') || 1, 9999)) return;
    Object.assign(a, { comandas: marcado(f, 'comandas'), cmdDe: +val(f, 'cmdDe'), cmdAte: +val(f, 'cmdAte') });
  }
  atualizar(); toast('Ajustes salvos.');
});
acao('cmdBloquear', () => dialogo({ titulo: 'Bloquear comanda', ok: 'Bloquear', tom: 'perigo', corpo: campo('n', 'Número', { attrs: 'inputmode="numeric"' }), aoConfirmar: f => { const n = +val(f, 'n'), a = App.db.ajustes; if (!(Number.isInteger(n) && n >= a.cmdDe && n <= a.cmdAte)) return erro(f, 'n', 'Fora da numeração.'); const s = pad(n, 3); if (!a.bloqueadas.includes(s)) a.bloqueadas.push(s); toast('Comanda ' + s + ' bloqueada.'); } }));
acao('cmdLiberar', n => { const a = App.db.ajustes; a.bloqueadas = a.bloqueadas.filter(x => x !== n); atualizar(); toast('Comanda liberada.'); });
