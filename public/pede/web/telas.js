/* Início, totens, aparência e portas. */

const PORTAS = [['comprar', 'Fazer pedido', '🛒', 'Comprar'], ['comanda', 'Pagar comanda', '🎫', 'Comanda'], ['balanca', 'Pesar', '⚖️', 'Balança']];
const totem = id => App.db.totens.find(t => t.id === id);
const impRuim = t => App.db.impressoras.find(p => p.aparelho === t.id && !p.pausada && p.estado !== 'pronta');
function estadoTotem(t) {
  if (!t.online) return ['Sem contato', 'aviso'];
  if (t.pausado) return ['Pausado', 'neutro'];
  const p = impRuim(t); if (p) return [p.estado === 'sem-papel' ? 'Sem papel' : 'Impressora desligada', 'erro'];
  if (!t.cardapio || !App.db.cardapios.some(c => c.id === t.cardapio)) return ['Sem cardápio', 'aviso'];
  return ['Funcionando', 'ok'];
}
const seloTotem = t => selo(...estadoTotem(t));
const pedidosDe = l => daLoja(l);

/* ---------- início ---------- */
function avisosTotem() {
  const db = App.db, l = [];
  daLoja(db.totens).forEach(t => { const [s, tom] = estadoTotem(t); if (tom === 'erro' || tom === 'aviso') l.push([tom, t.nome + ': ' + s.toLowerCase(), t.online ? lojaNome(t.loja) : 'Último contato ' + haQuanto(t.visto), 'totem|' + t.id]); });
  const pd = daLoja(db.pendencias).length;
  if (pd) l.push(['erro', pl(pd, 'pagamento para resolver', 'pagamentos para resolver'), 'Cliente cobrado sem pedido, ou sem certeza', 'pagamentos']);
  if (db.cardapios.some(porPublicar)) l.push(['info', 'Há cardápio por publicar', 'Os totens ainda têm a versão anterior', 'cardapios']);
  if (aparSujo()) l.push(['info', 'A aparência tem mudanças por publicar', 'Aparência', 'aparencia']);
  return l;
}
tela('inicio', () => {
  const db = App.db, hoje = noPeriodo(daLoja(db.vendas), 1), T = daLoja(db.totens), ok = T.filter(t => estadoTotem(t)[1] === 'ok').length, av = avisosTotem(), tot = somaV(hoje);
  const passos = db.novaConta ? painel('Primeiros passos', `<ul class="lista">${[['Cadastrar produtos e publicar o cardápio', 'cardapios'], ['Colocar o logo e as cores', 'aparencia'], ['Ligar o primeiro totem', 'totens'], ['Configurar a maquininha', 'pagamentos'], ['Imprimir o teste', 'impressao']].map((p, i) => `<li><span class="av">${i + 1}</span><span class="txt"><b>${p[0]}</b></span>${botao('Abrir', 'ir', p[1], 'sm')}</li>`).join('')}</ul>`, botao('Esconder', 'passosEsconde', '', 'sm')) : '';
  return topo('Início', 'Hoje, ' + diaAno(Date.now()) + (db.lojaSel ? ' · ' + esc(lojaNome(db.lojaSel)) : ' · todas as lojas'))
    + cartoes([[brl(tot), 'Vendido nos totens hoje'], [hoje.length, 'Pedidos hoje', 'ticket médio ' + brl(hoje.length ? tot / hoje.length : 0)], [ok + ' de ' + T.length, 'Totens funcionando', '', ok < T.length ? 'aviso' : 'ok'], [av.length, 'Avisos', '', av.some(a => a[0] === 'erro') ? 'erro' : av.length ? 'aviso' : 'ok']])
    + passos
    + `<div class="duas">${painel('Totens', tabela([['Totem'], ['Loja'], ['Estado']], T.map(t => ({ a: 'ir', v: 'totem|' + t.id, c: [`<b>${esc(t.nome)}</b>`, esc(lojaNome(t.loja)), seloTotem(t)] })), 'Nenhum totem nesta loja.'))}
      ${painel('Avisos', av.length ? `<ul class="lista">${av.map(a => `<li>${selo(a[0] === 'erro' ? 'Urgente' : a[0] === 'aviso' ? 'Atenção' : 'Aviso', a[0])}<span class="txt"><b>${esc(a[1])}</b><small>${esc(a[2])}</small></span>${botao('Ver', 'ir', a[3], 'sm')}</li>`).join('')}</ul>` : vazio('Tudo em ordem.'))}</div>`
    + `<div class="duas">${painel('Pedidos por hora', corpoP(hoje.length ? barras(Object.entries(agrupa(hoje, v => new Date(v.ts).getHours())).sort((a, b) => a[0] - b[0]).map(([h, x]) => [h + 'h', x.length]), v => pl(v, 'pedido', 'pedidos')) : vazio('Sem pedidos hoje.')))}${painel('Mais pedidos hoje', corpoP(hbarras(porProduto(hoje).slice(0, 6).map(p => [p.nome, p.total]))))}</div>`;
});
acao('passosEsconde', () => { App.db.novaConta = false; atualizar(); });

/* ---------- totens ---------- */
tela('totens', () => {
  const T = daLoja(App.db.totens), c = tom => T.filter(t => estadoTotem(t)[1] === tom).length;
  return topo('Totens', 'Estado e ajustes de cada aparelho.', botao('Novo totem', 'totemNovo', '', 'pri', 'plus'))
    + cartoes([[T.length, 'Totens'], [c('ok'), 'Funcionando', '', 'ok'], [T.filter(t => t.pausado).length, 'Pausados'], [c('erro') + c('aviso'), 'Pedindo atenção', '', c('erro') ? 'erro' : c('aviso') ? 'aviso' : '']])
    + `<div class="grade">${T.map(t => `<button class="cx" data-a="ir" data-v="totem|${t.id}">${seloTotem(t)}<b class="t">${esc(t.nome)}</b><small>${esc(lojaNome(t.loja))} · versão ${t.versao}</small><span class="linha">${PORTAS.filter(p => t.portas[p[0]]).map(p => selo(p[3], 'info')).join('') || selo('Nenhuma porta')}</span><small>${t.online ? 'Ligado agora' : 'Último contato ' + haQuanto(t.visto)}</small></button>`).join('')}<button class="cx novo" data-a="totemNovo">${ic('plus', 22)}<b>Novo totem</b><small>Gera o código de ativação</small></button></div>`;
});
acao('totemNovo', () => dialogo({
  titulo: 'Novo totem', ok: 'Gerar código',
  corpo: `${campo('nome', 'Nome', { ph: 'Totem da porta' })}${campo('loja', 'Loja', { valor: App.db.lojaSel || App.db.lojas[0].id, opcoes: opLojas() })}`,
  aoConfirmar: f => {
    if (!exige(f, [['nome', 'Informe o nome.']])) return false;
    const t = { id: novoId('tt'), nome: val(f, 'nome'), loja: val(f, 'loja'), online: false, pausado: false, versao: '1.0.0', visto: Date.now(), computador: 'aguardando', cardapio: (App.db.cardapios[0] || {}).id || '', portas: { comprar: true, comanda: false, balanca: false }, catsOcultas: [], destaques: [] };
    App.db.totens.push(t); atualizar(); mostrarCodigo(t.nome); return false;
  }
}));
tela('totem', id => {
  const t = totem(id);
  if (!t) return topo('Totem não encontrado', '', '', ['totens', 'Totens']);
  const hoje = noPeriodo(App.db.vendas.filter(v => v.aparelho === t.id), 1);
  const lista = [['situacao', 'Situação'], ['ajustes', 'Ajustes'], ['registro', 'Registro']], at = abaDe('tot', lista);
  let corpo;
  if (at === 'situacao') {
    const imps = App.db.impressoras.filter(p => p.aparelho === t.id), m = App.db.maquininhas.find(x => x.uso === t.id && x.ativa), b = App.db.balancas.find(x => x.aparelho === t.id);
    const linha = (nome, ok, txt, extra = '') => `<li>${selo(ok === null ? 'Não usa' : ok ? 'Certo' : 'Atenção', ok === null ? 'neutro' : ok ? 'ok' : 'erro')}<span class="txt"><b>${nome}</b><small>${txt}</small></span>${extra}</li>`;
    corpo = painel('Aparelhos ligados', `<ul class="lista">
      ${linha('Internet', t.online, t.online ? 'Ligada' : 'Sem contato ' + haQuanto(t.visto))}
      ${linha('Impressora', imps.length ? !impRuim(t) : false, imps.length ? imps.map(p => esc(p.nome) + ': ' + ESTADOS_IMP[p.estado][0].toLowerCase()).join(' · ') : 'Nenhuma', botao('Ver impressão', 'ir', 'impressao|' + t.id, 'sm'))}
      ${linha('Maquininha', m ? t.online : App.db.pag.cartao ? false : null, m ? esc(m.nome) : 'Nenhuma ligada a este totem', botao('Trocar', 'ir', 'pagamentos', 'sm'))}
      ${linha('Balança', t.portas.balanca ? !!b : null, b ? esc(b.nome) + ' · ' + esc(b.porta) : 'Nenhuma', b ? botao('Testar', 'avisar', 'Balança respondeu: 0,000 kg (simulado).', 'sm') : '')}</ul>`);
  } else if (at === 'ajustes') {
    corpo = painel('Ajustes deste totem', `<form data-enviar="totemSalvar" data-id="${t.id}" class="pcorpo" novalidate>
      <div class="campos">${campo('nome', 'Nome', { valor: t.nome })}${campo('loja', 'Loja', { valor: t.loja, opcoes: opLojas() })}${campo('cardapio', 'Cardápio', { valor: t.cardapio, largo: true, opcoes: [['', 'Nenhum'], ...App.db.cardapios.map(c => [c.id, c.nome])] })}</div>
      <span class="rotulo">Categorias que aparecem</span><div class="marcas">${App.db.categorias.map(c => `<label><input type="checkbox" name="cats" value="${c.id}" ${t.catsOcultas.includes(c.id) ? '' : 'checked'}><span>${c.em} ${esc(c.nome)}</span></label>`).join('')}</div>
      <span class="rotulo">Destaques</span><div class="marcas">${App.db.produtos.filter(p => p.ativo).map(p => `<label><input type="checkbox" name="dest" value="${p.id}" ${t.destaques.includes(p.id) ? 'checked' : ''}><span>${esc(p.nome)}</span></label>`).join('')}</div>
      <p class="mute">Portas em <a href="#/portas">Portas</a>. Logo, cores e descanso em <a href="#/aparencia">Aparência</a>.</p>
      <div class="entre">${botao('Desvincular o computador', 'totemSoltar', t.id, 'perigo sm')}<button class="btn pri" type="submit">Salvar ajustes</button></div></form>`);
  } else corpo = painel('', tabela([['Quando'], ['O que aconteceu']], App.db.registro.filter(r => r.totem === t.id).sort((a, b) => b.ts - a.ts).map(r => ({ c: [quando(r.ts), esc(r.txt)] })), 'Nada registrado.'));
  return topo(esc(t.nome), esc(lojaNome(t.loja)) + ' · <span class="mono">' + esc(t.computador) + '</span> · versão ' + t.versao,
    botao('Reiniciar', 'totemReiniciar', t.id, '', 'refresh', t.online ? '' : 'disabled') + botao(t.pausado ? 'Voltar a atender' : 'Pausar', 'totemPausar', t.id, 'pri', t.pausado ? 'play' : 'pause'), ['totens', 'Totens'])
    + cartoes([[estadoTotem(t)[0], 'Estado', '', estadoTotem(t)[1]], [hoje.length, 'Pedidos hoje'], [brl(somaV(hoje)), 'Vendido hoje'], [PORTAS.filter(p => t.portas[p[0]]).length, 'Portas ligadas']])
    + abas('tot', lista) + corpo;
});
const anotar = (id, txt) => App.db.registro.push({ totem: id, ts: Date.now(), txt });
acao('totemPausar', id => { const t = totem(id); t.pausado = !t.pausado; anotar(id, t.pausado ? 'Pausado pela gestão' : 'Voltou a atender'); atualizar(); toast(t.pausado ? 'O totem passa a mostrar "Totem em pausa".' : 'O totem voltou a atender.'); });
acao('totemReiniciar', id => confirmar('Reiniciar o totem', 'Ele fecha e abre o aplicativo. Um pedido no meio é perdido.', 'Reiniciar', () => { anotar(id, 'Reiniciado pela gestão'); toast('Comando enviado (simulado).'); }));
acao('totemSoltar', id => confirmar('Desvincular', 'O aplicativo desse totem para de entrar. As vendas continuam.', 'Desvincular', () => { Object.assign(totem(id), { online: false, computador: 'sem computador' }); toast('Computador desvinculado.'); }));
acao('totemSalvar', f => {
  const t = totem(f.dataset.id); limpaErros(f);
  if (!val(f, 'nome')) return erro(f, 'nome', 'Informe o nome.');
  const cats = marcados(f, 'cats');
  if (!cats.length) return toast('Deixe ao menos uma categoria.', 'erro');
  Object.assign(t, { nome: val(f, 'nome'), loja: val(f, 'loja'), cardapio: val(f, 'cardapio'), catsOcultas: App.db.categorias.map(c => c.id).filter(c => !cats.includes(c)), destaques: marcados(f, 'dest') });
  anotar(t.id, 'Ajustes alterados'); atualizar(); toast('Ajustes salvos.');
});

/* ---------- aparência ---------- */
const aparSujo = () => !!App.db.aparRasc && JSON.stringify(App.db.aparRasc) !== JSON.stringify(App.db.aparencia);
const rascunho = () => App.db.aparRasc || (App.db.aparRasc = Object.assign({}, App.db.aparencia));
function previaDescanso() {
  const a = aparencia();
  return `<div class="previa" style="${estiloPrevia()}" aria-label="Prévia da tela de descanso"><div class="p-centro" style="${a.foto ? `background-image:linear-gradient(rgba(1,15,18,.45),rgba(1,15,18,.45)),url(${esc(a.foto)});color:#fff` : ''}">${a.logo ? `<img class="logo" src="${esc(a.logo)}" alt="">` : ''}<b>${esc(a.nome || App.db.empresa.nome)}</b><h3>${esc(a.titulo)}</h3><span>${esc(a.frase)}</span></div></div>`;
}
function previaPortas(t) {
  const a = aparencia(), L = PORTAS.filter(p => t && t.portas[p[0]]);
  return `<div class="previa" style="${estiloPrevia()}" aria-label="Prévia do começo">${topoPrevia()}<div class="p-centro"><h3>${esc(a.titulo)}</h3><div class="p-portas">${L.map(p => `<div><em>${p[2]}</em>${p[1]}</div>`).join('') || '<div>Nenhuma porta ligada</div>'}</div></div></div>`;
}
function previaAparencia() {
  const at = abaDe('apa', APA_ABAS);
  if (at === 'descanso') return previaDescanso();
  const m = App.db.cardapios[0];
  if (at === 'banner') return m ? previaCardapio(m) : vazio('Sem cardápio.');
  return previaPortas(App.db.totens[0]);
}
const APA_ABAS = [['marca', 'Marca e cores'], ['descanso', 'Descanso'], ['banner', 'Banner']];
tela('aparencia', () => {
  const a = App.db.aparRasc || App.db.aparencia, at = abaDe('apa', APA_ABAS);
  const txt = (k, r, extra = {}) => campo(k, r, Object.assign({ valor: a[k], largo: true, attrs: `data-i="aparTxt" data-k="${k}" maxlength="60"` }, extra));
  const foto = (k, r) => campo(k, r, { tipo: 'file', largo: true, attrs: `accept="image/*" data-c="aparFoto" data-k="${k}"`, dica: 'Fica só neste navegador' }) + (a[k] ? `<div>${botao('Tirar imagem', 'aparTira', k, 'sm')}</div>` : '');
  const corpo = at === 'marca' ? `${txt('nome', 'Nome no totem', { ph: App.db.empresa.nome })}${foto('logo', 'Logo')}
      <div class="campos">${campo('cor', 'Cor da marca', { tipo: 'color', valor: a.cor, attrs: 'data-i="aparTxt" data-k="cor"', dica: 'Botões e destaques' })}${campo('fundo', 'Cor de fundo', { tipo: 'color', valor: a.fundo, attrs: 'data-i="aparTxt" data-k="fundo"', dica: 'Prefira tom claro' })}</div>`
    : at === 'descanso' ? `${txt('titulo', 'Título')}${txt('frase', 'Frase')}${foto('foto', 'Foto de fundo')}${campo('segundos', 'Volta ao descanso após', { valor: a.segundos, largo: true, opcoes: [30, 45, 60, 90, 120].map(s => [s, s + ' segundos parado']), attrs: 'data-c="aparSeg"' })}`
      : `${liga('Mostrar banner no cardápio', a.banner, '', 'aparBanner')}${txt('bannerTxt', 'Texto do banner')}`;
  return topo('Aparência', 'Logo, cores, descanso e banner de todos os totens.', botao('Descartar', 'aparDescartar', '', '', null, aparSujo() ? '' : 'disabled') + botao('Publicar nos totens', 'aparPublicar', '', 'pri', 'check', aparSujo() ? '' : 'disabled'))
    + abas('apa', APA_ABAS)
    + `<div class="duas">${painel('', `<form class="pcorpo" data-enviar="nada" style="padding-top:16px">${corpo}</form>`)}<div id="prevAp">${previaAparencia()}</div></div>`;
});
acao('nada', () => { });
const pintaAp = () => { salvar(); $('#prevAp').innerHTML = previaAparencia(); $$('[data-a="aparDescartar"],[data-a="aparPublicar"]').forEach(b => { b.disabled = !aparSujo(); }); };
acao('aparTxt', (v, el) => { rascunho()[el.dataset.k] = v; pintaAp(); });
acao('aparFoto', (v, el) => { const k = el.dataset.k; lerImagem(el, k === 'logo' ? 240 : 720, d => { rascunho()[k] = d; atualizar(); }); });
acao('aparTira', k => { rascunho()[k] = ''; atualizar(); });
acao('aparSeg', v => { rascunho().segundos = +v; atualizar(); });
acao('aparBanner', on => { rascunho().banner = on; atualizar(); });
acao('aparDescartar', () => { App.db.aparRasc = null; atualizar(); toast('Mudanças descartadas.'); });
acao('aparPublicar', () => confirmar('Publicar a aparência', 'Vale para ' + pl(App.db.totens.length, 'totem', 'totens') + '.', 'Publicar', () => { App.db.aparencia = App.db.aparRasc; App.db.aparRasc = null; toast('Aparência publicada.'); }, 'pri'));

/* ---------- portas ---------- */
tela('portas', () => {
  const db = App.db, T = daLoja(db.totens), lista = [['totens', 'Por totem'], ['comprar', 'Comprar'], ['comanda', 'Comanda'], ['balanca', 'Balança']], at = abaDe('por', lista);
  let corpo;
  if (at === 'totens') {
    const sel = T.find(t => t.id === App.filtro.pt) || T[0];
    corpo = `<div class="duas"><div class="pilha">${T.map(t => painel(esc(t.nome), corpoP(PORTAS.map(p => liga(p[3], t.portas[p[0]], '', 'portaLiga', t.id + '|' + p[0])).join('')), `<span class="mute">${esc(lojaNome(t.loja))}</span>`)).join('') || painel('', vazio('Nenhum totem nesta loja.'))}</div>
      ${sel ? `<div class="pilha"><div class="linha"><span class="rotulo">Como fica o começo em</span>${escolha('pt', T.map(t => [t.id, t.nome]), 'Totem da prévia')}</div>${previaPortas(sel)}<p class="mute">Com uma porta só, o totem já abre nela.</p></div>` : ''}</div>`;
  } else if (at === 'comprar') corpo = painel('Fazer pedido', corpoP(liga('Perguntar "comer aqui ou levar"', db.comprar.comerLevar, '', 'cfgLiga', 'comprar|comerLevar') + liga('Oferecer CPF na nota', db.comprar.cpf, 'O cliente pode pular.', 'cfgLiga', 'comprar|cpf') + liga('Pedir o nome', db.comprar.nome, 'Aparece na senha.', 'cfgLiga', 'comprar|nome') + liga('Sugerir um item antes de fechar', db.comprar.sugestao, 'Com "não, obrigado" do mesmo tamanho.', 'cfgLiga', 'comprar|sugestao')));
  else if (at === 'comanda') { const c = db.comandaCfg; corpo = painel('Pagar comanda', corpoP(liga('Permitir dividir a conta', c.dividir, '', 'cfgLiga', 'comandaCfg|dividir') + liga('Conferência de saída', c.saida, 'Um código libera a saída depois de pagar.', 'cfgLiga', 'comandaCfg|saida') + liga('Pedir e lançar na comanda', c.lancar, 'O cliente pede sem pagar na hora. Use com atendente por perto.', 'cfgLiga', 'comandaCfg|lancar')
    + campo('solta', 'Liberar comanda travada no pagamento após', { valor: c.soltaMin, opcoes: ['2', '5', '10'].map(x => [x, x + ' minutos']), attrs: 'data-c="cfgSel" data-k="comandaCfg|soltaMin"' }))); }
  else { const b = db.balCfg; corpo = painel('Pesar', corpoP(campo('destino', 'Depois de pesar', { valor: b.destino, opcoes: [['comanda', 'Lançar na comanda'], ['pagar', 'Pagar no totem'], ['ambos', 'O cliente escolhe']], attrs: 'data-c="cfgSel" data-k="balCfg|destino"' }) + liga('Oferecer bebida depois de pesar', b.bebida, '', 'cfgLiga', 'balCfg|bebida') + '<p class="mute">Preço por quilo e tara em <a href="#/balanca">Balança</a>.</p>')); }
  return topo('Portas', 'O que o cliente pode fazer na primeira tela.')
    + cartoes(PORTAS.map(p => [T.filter(t => t.portas[p[0]]).length + ' de ' + T.length, 'Totens com ' + p[3].toLowerCase()]))
    + abas('por', lista) + corpo;
});
acao('portaLiga', (on, el) => {
  const [id, k] = el.dataset.v.split('|'), t = totem(id);
  if (on && k === 'balanca' && !App.db.balancas.some(b => b.aparelho === id)) toast('Este totem ainda não tem balança: ligue uma em Balança.', 'erro');
  t.portas[k] = on; anotar(id, (on ? 'Porta ligada: ' : 'Porta desligada: ') + PORTAS.find(p => p[0] === k)[3]); atualizar();
});
acao('cfgLiga', (on, el) => { const [o, k] = el.dataset.v.split('|'); App.db[o][k] = on; atualizar(); });
acao('cfgSel', (v, el) => { const [o, k] = el.dataset.k.split('|'); App.db[o][k] = v; atualizar(); toast('Salvo.'); });
