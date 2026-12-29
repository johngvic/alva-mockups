/* Impressão: o agente de impressão vai embutido nos dois aplicativos. Aqui se vê, por aparelho,
   impressoras, estado, fila, falhas, histórico e reimpressão, e se definem os modelos. */
const TIPOS_IMP = { cupom: 'Cupom', senha: 'Senha', cozinha: 'Cozinha', etiqueta: 'Etiqueta' };
const ESTADOS_IMP = { pronta: ['Pronta', 'ok'], 'sem-papel': ['Sem papel', 'erro'], desligada: ['Desligada ou sem cabo', 'aviso'] };
const PAPEIS = { '80': 'Bobina 80 mm', '58': 'Bobina 58 mm', '60x30': 'Etiqueta 60 × 30 mm', '50x30': 'Etiqueta 50 × 30 mm' };
const REIMPRIME_MS = 24 * 36e5; /* depois disso o conteúdo é apagado e fica só o registro */

const aparelho = id => App.cfg.aparelhos().find(a => a.id === id);
const apNome = id => (aparelho(id) || { nome: 'Aparelho removido' }).nome;
const impressora = id => App.db.impressoras.find(p => p.id === id);
const impNome = id => (impressora(id) || { nome: 'Impressora removida' }).nome;
const aparelhosDaLoja = () => daLoja(App.cfg.aparelhos());
const jobsDe = ids => App.db.trabalhos.filter(j => ids.includes(j.aparelho));
const seloImp = p => p.pausada ? selo('Pausada') : selo(...ESTADOS_IMP[p.estado]);

/* impressoras de exemplo e o que passou por elas */
const novaImp = (aparelhoId, nome, conexao, alvo, papel, tipos, estado = 'pronta') => ({ id: novoId('i'), aparelho: aparelhoId, nome, conexao, alvo, papel, tipos, estado, pausada: false });
function trabalhosExemplo(db, semente) {
  const rnd = sorteio(semente), lista = [], agora = Date.now();
  let n = 0;
  db.impressoras.forEach(p => {
    const job = (min, estado, tipo) => lista.push({ id: 'j' + (++n), aparelho: p.aparelho, impressora: p.id, tipo, titulo: tipo === 'etiqueta' ? 'Etiqueta de preço' : TIPOS_IMP[tipo] + ' ' + (tipo === 'cupom' ? '#' + (1200 + n) : 'A-' + pad(10 + n, 3)), ts: agora - min * 6e4, estado, tentativas: estado === 'falhou' ? 3 : estado === 'fila' ? 1 : 1, motivo: estado === 'falhou' ? ESTADOS_IMP[p.estado === 'pronta' ? 'sem-papel' : p.estado][0] : '' });
    for (let i = 0; i < 6; i++) job(Math.floor(3 + rnd() * 600), 'impresso', p.tipos[Math.floor(rnd() * p.tipos.length)]);
    job(1600 + Math.floor(rnd() * 900), 'impresso', p.tipos[0]);
    if (p.estado !== 'pronta') { job(14, 'falhou', p.tipos[0]); job(9, 'fila', p.tipos[0]); job(4, 'fila', p.tipos[0]); }
  });
  return lista.sort((a, b) => b.ts - a.ts);
}

function linhasJobs(L, comAparelho, acoes) {
  const cols = [['Impressão'], ...(comAparelho ? [['Aparelho']] : []), ['Impressora'], ['Quando'], ['Situação'], ['', 'r']];
  return tabela(cols, L.map(j => {
    const sit = j.estado === 'falhou' ? selo('Não saiu', 'erro') + `<small>${esc(j.motivo)} · ${pl(j.tentativas, 'tentativa', 'tentativas')}</small>` : j.estado === 'fila' ? selo('Na fila', 'aviso') : j.estado === 'cancelado' ? selo('Cancelada') : selo('Impresso', 'ok');
    return { c: [`<b>${esc(j.titulo)}</b><small>${TIPOS_IMP[j.tipo]}</small>`, ...(comAparelho ? [esc(apNome(j.aparelho))] : []), esc(impNome(j.impressora)), quando(j.ts), sit, acoes(j)] };
  }), 'Nada aqui.');
}
const acoesFila = j => botao('Cancelar', 'jobCancelar', j.id, 'sm');
const acoesFalha = j => botao('Imprimir de novo', 'jobRepetir', j.id, 'sm pri');
const acoesHist = j => Date.now() - j.ts < REIMPRIME_MS ? botao('Reimprimir', 'jobReimprimir', j.id, 'sm') : '<span class="mute">Só o registro</span>';
function blocoJobs(qual, ids, comAparelho) {
  const L = jobsDe(ids);
  if (qual === 'fila') return painel('', linhasJobs(L.filter(j => j.estado === 'fila'), comAparelho, acoesFila));
  if (qual === 'falhas') { const f = L.filter(j => j.estado === 'falhou'); return nota('O que não saiu depois de três tentativas. A venda já está feita.') + (f.length ? `<div>${botao('Imprimir tudo de novo', 'jobTodos', ids.join(','), 'pri', 'printer')}</div>` : '') + painel('', linhasJobs(f, comAparelho, acoesFalha)); }
  const h = L.filter(j => j.estado === 'impresso' || j.estado === 'cancelado').filter(j => !App.filtro.htipo || j.tipo === App.filtro.htipo);
  return `<div class="ferr">${escolha('htipo', [['', 'Todos os tipos'], ...Object.entries(TIPOS_IMP)], 'Tipo de impressão')}<span class="mute">Dá para reimprimir por 24 horas.</span></div>` + painel('', linhasJobs(h.slice(0, 40), comAparelho, acoesHist));
}
const kpiImp = ids => {
  const P = App.db.impressoras.filter(p => ids.includes(p.aparelho)), J = jobsDe(ids), ruins = P.filter(p => !p.pausada && p.estado !== 'pronta').length, fila = J.filter(j => j.estado === 'fila').length, f = J.filter(j => j.estado === 'falhou').length;
  return cartoes([[P.length, 'Impressoras'], [ruins, 'Com problema', '', ruins ? 'erro' : 'ok'], [fila, 'Na fila', '', fila ? 'aviso' : ''], [f, 'Não saíram', '', f ? 'erro' : '']]);
};

tela('impressao', arg => {
  const ap = arg && aparelho(arg);
  return ap ? fichaImpressao(ap) : visaoImpressao();
});
function visaoImpressao() {
  const apar = aparelhosDaLoja(), ids = apar.map(a => a.id), J = jobsDe(ids);
  const lista = [['aparelhos', 'Por aparelho', apar.length], ['fila', 'Fila', J.filter(j => j.estado === 'fila').length], ['falhas', 'Falhas', J.filter(j => j.estado === 'falhou').length], ['historico', 'Histórico'], ['modelos', 'Modelos']], at = abaDe('imp', lista);
  const porAparelho = () => painel('', tabela([['Aparelho'], ['Impressoras'], ['Estado'], ['Na fila', 'r'], ['Não saíram', 'r']], apar.map(a => {
    const P = App.db.impressoras.filter(p => p.aparelho === a.id), ruim = P.find(p => !p.pausada && p.estado !== 'pronta');
    return { a: 'ir', v: 'impressao|' + a.id, c: [`<b>${esc(a.nome)}</b><small>${esc(lojaNome(a.loja))}</small>`, P.map(p => esc(p.nome)).join(', ') || '—', !P.length ? selo('Sem impressora') : ruim ? selo(ruim.nome + ': ' + ESTADOS_IMP[ruim.estado][0].toLowerCase(), 'erro') : selo('Tudo pronto', 'ok'), J.filter(j => j.aparelho === a.id && j.estado === 'fila').length, J.filter(j => j.aparelho === a.id && j.estado === 'falhou').length] };
  }), 'Nenhum aparelho nesta loja.'));
  return topo('Impressão', 'O agente de impressão já vem dentro do aplicativo. Aqui você acompanha cada aparelho.')
    + kpiImp(ids) + abas('imp', lista)
    + (at === 'aparelhos' ? porAparelho() : at === 'modelos' ? abaModelos() : blocoJobs(at, ids, true));
}
function fichaImpressao(a) {
  const P = App.db.impressoras.filter(p => p.aparelho === a.id), J = jobsDe([a.id]);
  const lista = [['impressoras', 'Impressoras', P.length], ['fila', 'Fila', J.filter(j => j.estado === 'fila').length], ['falhas', 'Falhas', J.filter(j => j.estado === 'falhou').length], ['historico', 'Histórico']], at = abaDe('impap', lista);
  const cartaoImp = p => painel(esc(p.nome), corpoP(`<p class="mute">${p.conexao === 'Rede' ? 'Rede' : 'Driver do Windows'} · <span class="mono">${esc(p.alvo)}</span></p>
      <div class="campo"><label for="pp-${p.id}">Tamanho do papel</label><select id="pp-${p.id}" data-c="impPapel" data-v="${p.id}">${Object.entries(PAPEIS).map(([v, r]) => `<option value="${v}" ${p.papel === v ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
      <span class="rotulo">O que sai nela</span><div class="linha">${Object.entries(TIPOS_IMP).map(([k, r]) => `<button class="chip" data-a="impTipo" data-v="${p.id}|${k}" aria-pressed="${p.tipos.includes(k)}">${r}</button>`).join('')}</div>
      <div class="linha">${botao('Imprimir teste', 'impTeste', p.id, 'sm pri', 'printer')}${botao(p.pausada ? 'Retomar' : 'Pausar', 'impPausa', p.id, 'sm')}${p.estado !== 'pronta' ? botao('Já resolvi', 'impResolvida', p.id, 'sm') : ''}<span class="grow"></span>${botao('Remover', 'impRemover', p.id, 'sm perigo')}</div>`), seloImp(p));
  return topo('Impressão · ' + esc(a.nome), esc(lojaNome(a.loja)) + ' · ' + (a.online ? 'aparelho ligado' : 'sem contato: os dados são do último envio'), botao('Adicionar impressora', 'impNova', a.id, 'pri', 'plus'), ['impressao', 'Impressão'])
    + kpiImp([a.id])
    + P.filter(p => !p.pausada && p.estado !== 'pronta').map(p => nota(`<b>${esc(p.nome)}: ${ESTADOS_IMP[p.estado][0].toLowerCase()}.</b> ${p.estado === 'sem-papel' ? 'Troque o rolo e feche a tampa.' : 'Confira o cabo e se ela está ligada.'}`, 'aviso')).join('')
    + abas('impap', lista)
    + (at === 'impressoras' ? (P.length ? `<div class="duas">${P.map(cartaoImp).join('')}</div>` : painel('', vazio('Sem impressora.', 'Adicione uma para este aparelho imprimir.'))) : blocoJobs(at, [a.id], false));
}

acao('jobCancelar', id => { App.db.trabalhos.find(j => j.id === id).estado = 'cancelado'; atualizar(); toast('Impressão cancelada.'); });
function tentar(j) {
  const p = impressora(j.impressora);
  if (!p || p.estado !== 'pronta' || p.pausada) return false;
  Object.assign(j, { estado: 'impresso', ts: Date.now(), motivo: '' }); return true;
}
acao('jobRepetir', id => { const j = App.db.trabalhos.find(x => x.id === id), ok = tentar(j); if (!ok) j.tentativas++; atualizar(); toast(ok ? 'Enviado para a impressora.' : 'Ainda não saiu: confira a impressora.', ok ? 'ok' : 'erro'); });
acao('jobTodos', ids => { const L = jobsDe(ids.split(',')).filter(j => j.estado === 'falhou'), n = L.filter(tentar).length; atualizar(); toast(n === L.length ? 'Tudo enviado.' : (L.length - n) + ' ainda não saíram: confira as impressoras.', n === L.length ? 'ok' : 'erro'); });
acao('jobReimprimir', id => {
  const j = App.db.trabalhos.find(x => x.id === id), outras = App.db.impressoras.filter(p => p.aparelho === j.aparelho);
  if (!outras.length) return toast('Este aparelho está sem impressora.', 'erro');
  dialogo({
    titulo: 'Reimprimir', ok: 'Reimprimir', corpo: `<p><b>${esc(j.titulo)}</b> · ${quando(j.ts)}</p>${campo('p', 'Impressora', { valor: j.impressora, opcoes: outras.map(p => [p.id, p.nome + (p.estado === 'pronta' ? '' : ' (' + ESTADOS_IMP[p.estado][0].toLowerCase() + ')')]) })}`,
    aoConfirmar: f => { const p = impressora(val(f, 'p')), ok = p.estado === 'pronta' && !p.pausada; App.db.trabalhos.unshift(Object.assign({}, j, { id: novoId('j'), impressora: p.id, ts: Date.now(), estado: ok ? 'impresso' : 'fila', titulo: j.titulo.replace(/ \(2ª via\)$/, '') + ' (2ª via)', motivo: '' })); toast(ok ? 'Enviado para a impressora.' : 'Ficou na fila: a impressora não está pronta.', ok ? 'ok' : 'erro'); }
  });
});
acao('impPapel', (v, el) => { impressora(el.dataset.v).papel = v; atualizar(); toast('Papel alterado.'); });
acao('impTipo', v => { const [id, k] = v.split('|'), p = impressora(id); alternar(p.tipos, k); atualizar(); });
acao('impPausa', id => { const p = impressora(id); p.pausada = !p.pausada; atualizar(); });
acao('impResolvida', id => { const p = impressora(id); p.estado = 'pronta'; App.db.trabalhos.filter(j => j.impressora === id && j.estado === 'fila').forEach(tentar); atualizar(); toast('Impressora pronta. A fila foi enviada.'); });
acao('impRemover', id => confirmar('Remover impressora', 'Ela deixa de receber impressões deste aparelho.', 'Remover', () => { App.db.impressoras = App.db.impressoras.filter(p => p.id !== id); }));
acao('impTeste', id => {
  const p = impressora(id), ok = p.estado === 'pronta' && !p.pausada;
  App.db.trabalhos.unshift({ id: novoId('j'), aparelho: p.aparelho, impressora: p.id, tipo: p.tipos[0] || 'cupom', titulo: 'Teste de impressão', ts: Date.now(), estado: ok ? 'impresso' : 'falhou', tentativas: ok ? 1 : 3, motivo: ok ? '' : p.pausada ? 'Pausada' : ESTADOS_IMP[p.estado][0] });
  atualizar(); toast(ok ? 'Teste enviado. Confira o papel.' : 'O teste não saiu.', ok ? 'ok' : 'erro');
});
acao('impNova', apId => dialogo({
  titulo: 'Adicionar impressora', ok: 'Adicionar',
  corpo: `<p>O aplicativo procura as impressoras ligadas ao computador e as da rede.</p>${campo('qual', 'Encontradas', { opcoes: [['EPSON TM-T20X|Driver|USB001', 'EPSON TM-T20X (USB)'], ['Elgin i9|Rede|192.168.0.50:9100', 'Elgin i9 (rede)'], ['Zebra de etiquetas|Driver|USB002', 'Zebra de etiquetas (USB)'], ['ip', 'Outra, pelo endereço IP']] })}${campo('ip', 'Endereço IP (só se for "Outra")', { ph: '192.168.0.60:9100' })}${campo('usa', 'Imprime', { opcoes: Object.entries(TIPOS_IMP) })}`,
  aoConfirmar: f => {
    const q = val(f, 'qual'), tipo = val(f, 'usa');
    let dados = q.split('|');
    if (q === 'ip') { if (!/^\d{1,3}(\.\d{1,3}){3}(:\d{2,5})?$/.test(val(f, 'ip'))) return erro(f, 'ip', 'Informe um endereço como 192.168.0.60.'); dados = ['Impressora de rede', 'Rede', val(f, 'ip')]; }
    App.db.impressoras.push(novaImp(apId, dados[0], dados[1], dados[2], tipo === 'etiqueta' ? '60x30' : '80', [tipo]));
    App.aba.impap = 'impressoras'; toast('Impressora adicionada. Imprima o teste.');
  }
}));

/* ---------- modelos ---------- */
const CAMPOS_MODELO = {
  cupom: [['logo', 'Mostrar o logo'], ['cnpj', 'Mostrar o CNPJ'], ['cliente', 'Mostrar o nome do cliente']],
  senha: [['logo', 'Mostrar o logo'], ['itens', 'Listar os itens'], ['qr', 'QR para acompanhar']],
  cozinha: [['grande', 'Letra grande'], ['obs', 'Destacar observações'], ['precos', 'Mostrar preços']],
  etiqueta: [['preco', 'Mostrar o preço'], ['codigo', 'Código de barras'], ['validade', 'Data de validade']]
};
const marcasTxt = t => String(t).replace(/\{\{empresa\}\}/g, App.db.empresa.nome).replace(/\{\{loja\}\}/g, lojaNome(App.db.lojaSel || App.db.lojas[0].id)).replace(/\{\{produto\}\}/g, 'Pão de queijo');
function previaModelo(k, m) {
  const t = esc(marcasTxt(m.titulo)), r = esc(marcasTxt(m.rodape)), tr = '--------------------------';
  let l;
  if (k === 'cupom') l = [m.logo ? '[ logo ]' : '', t, m.cnpj ? 'CNPJ ' + esc(App.db.empresa.cnpj) : '', tr, '1x Cappuccino        10,00', '2x Pão de queijo     12,00', tr, 'TOTAL            R$ 22,00', 'Cartão de crédito', m.cliente ? 'Cliente: Davi' : '', tr, r, 'Não é documento fiscal'];
  else if (k === 'senha') l = [m.logo ? '[ logo ]' : '', t, '<b style="font-size:34px;line-height:44px">A-042</b>', m.itens ? tr + '\n1x Cappuccino\n2x Pão de queijo' : '', m.qr ? '[ QR ]' : '', r];
  else if (k === 'cozinha') l = [`<b style="font-size:${m.grande ? 18 : 13}px">${t} A-042</b>`, 'Para comer aqui · Totem 1', tr, `<b style="font-size:${m.grande ? 16 : 12}px">1x X-salada</b>` + (m.precos ? '  18,00' : ''), m.obs ? '  >> SEM CEBOLA <<' : '  sem cebola', '  + Bacon', tr, r];
  else l = [`<b>${t}</b>`, m.preco ? '<b style="font-size:20px">R$ 6,00</b>' : '', m.codigo ? '||| || |||| | || |||\n7890006' : '', m.validade ? 'Validade: __/__/____' : '', r];
  return `<div class="cupom ${m.papel === '58' ? 'estreito' : ''} ${k === 'etiqueta' ? 'etiqueta' : ''}">${l.filter(Boolean).join('\n')}</div>`;
}
function abaModelos() {
  const k = App.filtro.modelo || 'cupom', m = App.db.modelos[k];
  const papeis = Object.entries(PAPEIS).filter(([v]) => (k === 'etiqueta') === v.includes('x'));
  return `<div>${seg('modelo', Object.entries(TIPOS_IMP), k)}</div><div class="duas">
    ${painel('Modelo: ' + TIPOS_IMP[k].toLowerCase(), `<form data-enviar="modeloSalvar" class="pcorpo" novalidate>
      <div class="campos">${campo('titulo', 'Título', { valor: m.titulo, largo: true, dica: k === 'etiqueta' ? '{{produto}} vira o nome do produto' : '{{empresa}} vira o nome da empresa' })}${campo('rodape', 'Rodapé', { valor: m.rodape, largo: true })}${campo('papel', 'Papel', { valor: m.papel, opcoes: papeis })}${campo('copias', 'Cópias', { valor: m.copias, opcoes: [1, 2, 3].map(x => [x, x]) })}</div>
      <div>${CAMPOS_MODELO[k].map(([c, r]) => liga(r, m[c], '', '', '1', c)).join('')}</div>
      <div class="entre">${botao('Voltar ao padrão', 'modeloPadrao', k, 'sm')}<button type="submit" class="btn pri">Salvar modelo</button></div></form>`)}
    ${painel('Como sai no papel', corpoP(previaModelo(k, m) + '<p class="mute">Os aparelhos recebem o modelo na próxima sincronia.</p>'))}</div>`;
}
acao('modeloSalvar', f => {
  const k = App.filtro.modelo || 'cupom', m = App.db.modelos[k];
  limpaErros(f);
  if (!val(f, 'titulo')) return erro(f, 'titulo', 'Informe o título.');
  Object.assign(m, { titulo: val(f, 'titulo'), rodape: val(f, 'rodape'), papel: val(f, 'papel'), copias: +val(f, 'copias') });
  CAMPOS_MODELO[k].forEach(([c]) => { m[c] = marcado(f, c); });
  atualizar(); toast('Modelo salvo.');
});
acao('modeloPadrao', k => confirmar('Voltar ao padrão', 'O texto e as opções deste modelo voltam ao original.', 'Voltar ao padrão', () => { App.db.modelos[k] = MODELOS0()[k]; }));
