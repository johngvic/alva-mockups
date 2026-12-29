/* Telas comuns: entrar, criar conta, lojas, usuários, integrações e plano. */

/* ---------- entrar e criar conta ---------- */
const CR = { passo: 1, d: {} };
const heroi = () => `<div class="porta-h">${marcaHtml()}
  <h1>${esc(App.cfg.chamada)}</h1><p>${esc(App.cfg.resumo)}</p><ul>${App.cfg.pontos.map(p => `<li>${ic('check', 16)}${esc(p)}</li>`).join('')}</ul></div>`;
function telaEntrar() {
  return `<div class="porta">${heroi()}<div class="porta-f"><form data-enviar="entrar" novalidate>
    <h2>Entrar</h2>
    ${campo('email', 'E-mail', { tipo: 'email', valor: App.db.conta.email, attrs: 'autocomplete="username"' })}
    ${campo('senha', 'Senha', { tipo: 'password', ph: 'Qualquer senha, é um protótipo', attrs: 'autocomplete="current-password"' })}
    <button class="btn pri lg" type="submit">Entrar</button>
    <button class="btn lg" type="button" data-a="entrarAlva">${ic('plug', 16)}Entrar com o ${MARCA.alva}</button>
    <div class="entre"><button class="lnk" type="button" data-a="esqueci">Esqueci a senha</button><button class="lnk" type="button" data-a="criarAbrir">Criar a conta da empresa</button></div>
    <p class="mute">Demonstração: os dados são fictícios e ficam só neste navegador.</p>
    <div><button class="lnk" type="button" data-a="zerar">Reiniciar a demonstração</button></div></form></div></div>`;
}
function telaCriar() {
  const d = CR.d, p = CR.passo;
  const corpo = p === 1 ? `<h2>Seus dados</h2>
      ${campo('nome', 'Nome', { valor: d.nome, attrs: 'autocomplete="name"' })}${campo('email', 'E-mail', { tipo: 'email', valor: d.email })}
      ${campo('senha', 'Crie uma senha', { tipo: 'password', dica: 'Pelo menos 8 caracteres', attrs: 'autocomplete="new-password"' })}`
    : p === 2 ? `<h2>Sua empresa</h2>
      ${campo('empresa', 'Nome da empresa', { valor: d.empresa })}${campo('cnpj', 'CNPJ', { valor: d.cnpj, ph: '00.000.000/0000-00', attrs: 'inputmode="numeric"' })}
      ${campo('ramo', 'Ramo', { valor: d.ramo || 'Cafeteria', opcoes: ['Cafeteria', 'Lanchonete', 'Restaurante', 'Loja', 'Mercado', 'Outro'].map(x => [x, x]) })}`
      : `<h2>Primeira loja</h2>
      ${campo('loja', 'Nome da loja', { valor: d.loja || 'Loja Centro' })}${campo('cidade', 'Cidade', { valor: d.cidade })}
      ${liga('Já uso o ' + MARCA.alva, d.alva, 'A conta já nasce integrada: produtos, vendas e financeiro em sincronia.', '', '1', 'alva')}
      ${liga('Li e aceito os termos de uso', false, '', '', '1', 'termos')}`;
  return `<div class="porta">${heroi()}<div class="porta-f"><form data-enviar="criarPasso" novalidate>
    <div class="passos" role="img" aria-label="Passo ${p} de 3">${[1, 2, 3].map(n => `<i class="${n <= p ? 'on' : ''}"></i>`).join('')}</div>${corpo}
    <div class="entre"><button class="btn lg" type="button" data-a="criarVolta">${p === 1 ? 'Cancelar' : 'Voltar'}</button><button class="btn pri lg" type="submit">${p === 3 ? 'Criar a conta' : 'Continuar'}</button></div></form></div></div>`;
}
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function abrirConta() { App.db.logado = true; salvar(); ir('inicio'); }
acao('entrar', f => {
  limpaErros(f);
  if (!emailOk(val(f, 'email'))) return erro(f, 'email', 'Informe um e-mail válido.');
  if (!val(f, 'senha')) return erro(f, 'senha', 'Informe a senha.');
  abrirConta();
});
acao('entrarAlva', () => { App.db.alva.ligado = true; App.db.alva.ultima = Date.now(); abrirConta(); toast('Conta do ' + MARCA.alva + ' reconhecida. Tudo já integrado.'); });
acao('esqueci', () => toast('Enviamos o link para o e-mail informado (simulado).'));
acao('criarAbrir', () => { CR.passo = 1; CR.d = {}; ir('criar'); });
acao('criarVolta', () => { if (CR.passo === 1) return ir('entrar'); CR.passo--; desenhar(); });
acao('criarPasso', f => {
  limpaErros(f); const d = CR.d;
  if (CR.passo === 1) {
    if (!val(f, 'nome')) return erro(f, 'nome', 'Informe o seu nome.');
    if (!emailOk(val(f, 'email'))) return erro(f, 'email', 'Informe um e-mail válido.');
    if (val(f, 'senha').length < 8) return erro(f, 'senha', 'Use pelo menos 8 caracteres.');
    d.nome = val(f, 'nome'); d.email = val(f, 'email');
  } else if (CR.passo === 2) {
    if (!val(f, 'empresa')) return erro(f, 'empresa', 'Informe o nome da empresa.');
    d.empresa = val(f, 'empresa'); d.cnpj = val(f, 'cnpj'); d.ramo = val(f, 'ramo');
  } else {
    d.loja = val(f, 'loja'); d.cidade = val(f, 'cidade'); d.alva = marcado(f, 'alva');
    if (!d.loja) return erro(f, 'loja', 'Informe o nome da loja.');
    if (!marcado(f, 'termos')) return toast('Aceite os termos para continuar.', 'erro');
    const db = App.db;
    db.conta = { nome: d.nome, email: d.email };
    db.empresa = { nome: d.empresa, razao: d.empresa, cnpj: d.cnpj, ramo: d.ramo };
    Object.assign(db.lojas[0], { nome: d.loja, cidade: d.cidade || db.lojas[0].cidade });
    Object.assign(db.usuarios[0], { nome: d.nome, email: d.email });
    db.alva.ligado = d.alva; db.alva.ultima = Date.now(); Object.keys(db.conexoes).forEach(k => { db.conexoes[k] = false; }); db.plano.atual = 'teste'; db.novaConta = true;
    abrirConta(); return toast('Conta criada. Boas vendas!');
  }
  CR.passo++; desenhar();
});
acao('zerar', () => { try { localStorage.removeItem(App.cfg.chave); } catch (e) { /* ok */ } App.aba = {}; App.filtro = {}; carregar(); ir('entrar'); toast('Demonstração reiniciada.'); });

/* ---------- apoio ---------- */
const lojaNome = id => (App.db.lojas.find(l => l.id === id) || { nome: '—' }).nome;
const daLoja = l => !App.db.lojaSel ? l : l.filter(x => x.loja === App.db.lojaSel);
const opLojas = () => App.db.lojas.map(l => [l.id, l.nome]);
const iniciais = n => esc(n.split(' ').map(x => x[0]).slice(0, 2).join(''));

/* ---------- lojas ---------- */
tela('lojas', () => {
  const L = App.db.lojas, n = l => App.cfg.aparelhos().filter(a => a.loja === l.id).length;
  return topo('Lojas', 'Cada loja tem os seus aparelhos e horários.', botao('Nova loja', 'lojaForm', '', 'pri', 'plus'))
    + cartoes([[L.length, 'Lojas'], [L.filter(l => l.ativa).length, 'Ativas'], [App.cfg.aparelhos().length, App.cfg.nomeAparelhos]])
    + `<div class="grade">${L.map(l => `<button class="cx" data-a="lojaForm" data-v="${l.id}">${selo(l.ativa ? 'Ativa' : 'Desativada', l.ativa ? 'ok' : 'neutro')}<b class="t">${esc(l.nome)}</b><small>${esc(l.endereco || 'Sem endereço')} · ${esc(l.cidade)}</small><small>${esc(l.horario || 'Sem horário')}</small><small>${pl(n(l), App.cfg.nomeAparelho, App.cfg.nomeAparelhos.toLowerCase())}</small></button>`).join('')}</div>`;
});
acao('lojaForm', id => {
  const l = App.db.lojas.find(x => x.id === id) || { nome: '', cidade: '', endereco: '', horario: '', ativa: true };
  dialogo({
    titulo: id ? 'Editar loja' : 'Nova loja',
    corpo: `<div class="campos">${campo('nome', 'Nome', { valor: l.nome, largo: true })}${campo('endereco', 'Endereço', { valor: l.endereco, largo: true })}${campo('cidade', 'Cidade', { valor: l.cidade })}${campo('horario', 'Horário', { valor: l.horario })}</div>${liga('Loja ativa', l.ativa, '', '', '1', 'ativa')}`,
    aoConfirmar: f => {
      if (!exige(f, [['nome', 'Informe o nome da loja.'], ['cidade', 'Informe a cidade.']])) return false;
      const d = { nome: val(f, 'nome'), cidade: val(f, 'cidade'), endereco: val(f, 'endereco'), horario: val(f, 'horario'), ativa: marcado(f, 'ativa') };
      if (id) Object.assign(l, d); else App.db.lojas.push(Object.assign({ id: novoId('l') }, d));
      toast('Loja salva.');
    }
  });
});

/* ---------- usuários ---------- */
tela('usuarios', () => {
  const q = App.filtro.usu, L = App.db.usuarios.filter(u => casa(u.nome + ' ' + u.email, q));
  return topo('Usuários', 'Quem entra na gestão e nos aparelhos.', botao('Convidar usuário', 'usuForm', '', 'pri', 'plus'))
    + cartoes([[App.db.usuarios.filter(u => u.ativo).length, 'Ativos'], [App.db.usuarios.filter(u => u.pin).length, 'Com PIN criado'], [App.db.usuarios.filter(u => !u.ativo).length, 'Desativados']])
    + `<div class="ferr">${busca('usu', 'Buscar por nome ou e-mail')}</div>`
    + painel('', tabela([['Nome'], ['Lojas'], ['Último acesso'], ['Situação']], L.map(u => ({ a: 'usuForm', v: u.id, c: [`<span class="item"><span class="av">${iniciais(u.nome)}</span><span><b>${esc(u.nome)}</b><small>${esc(u.email)}</small></span></span>`, u.lojas.length === App.db.lojas.length ? 'Todas' : u.lojas.map(lojaNome).map(esc).join(', '), u.ultimo ? haQuanto(u.ultimo) : 'Convite enviado', selo(u.ativo ? 'Ativo' : 'Desativado', u.ativo ? 'ok' : 'neutro')] })), 'Ninguém encontrado.'));
});
acao('usuForm', id => {
  const u = App.db.usuarios.find(x => x.id === id) || { nome: '', email: '', lojas: App.db.lojas.map(l => l.id), ativo: true };
  dialogo({
    titulo: id ? 'Editar usuário' : 'Convidar usuário', ok: id ? 'Salvar' : 'Enviar convite',
    corpo: `${campo('nome', 'Nome', { valor: u.nome })}${campo('email', 'E-mail', { tipo: 'email', valor: u.email })}
      <div class="campo"><span class="rotulo">Lojas</span><div class="marcas">${App.db.lojas.map(l => `<label><input type="checkbox" name="lojas" value="${l.id}" ${u.lojas.includes(l.id) ? 'checked' : ''}><span>${esc(l.nome)}</span></label>`).join('')}</div></div>
      ${id ? liga('Usuário ativo', u.ativo, 'Desativado não entra mais.', '', '1', 'ativo') + `<div class="linha">${botao('Zerar o PIN', 'usuPin', id, 'sm')}</div>` : ''}`,
    aoConfirmar: f => {
      if (!exige(f, [['nome', 'Informe o nome.']])) return false;
      if (!emailOk(val(f, 'email'))) return erro(f, 'email', 'Informe um e-mail válido.');
      const d = { nome: val(f, 'nome'), email: val(f, 'email'), lojas: marcados(f, 'lojas') };
      if (!d.lojas.length) { toast('Escolha ao menos uma loja.', 'erro'); return false; }
      if (id) Object.assign(u, d, { ativo: marcado(f, 'ativo') }); else App.db.usuarios.push(Object.assign({ id: novoId('u'), ativo: true, pin: false, ultimo: 0 }, d));
      toast(id ? 'Usuário salvo.' : 'Convite enviado (simulado).');
    }
  });
});
acao('usuPin', id => { const u = App.db.usuarios.find(x => x.id === id); u.pin = false; salvar(); toast('PIN zerado. ' + u.nome + ' cria outro no próximo acesso.'); });

/* ---------- integrações ---------- */
const ALVA_ITENS = [['produtos', 'Produtos e preços', 'Nos dois sentidos'], ['vendas', 'Vendas e cancelamentos', 'Daqui para o ' + MARCA.alva], ['financeiro', 'Recebimentos no financeiro', 'Daqui para o ' + MARCA.alva], ['pessoas', 'Cadastro de clientes', 'Do ' + MARCA.alva + ' para cá']];
function cartaoAlva() {
  const a = App.db.alva;
  if (!a.ligado) return painel('Conector ' + MARCA.alva, corpoP(`<p class="mute">Para quem já usa o ${MARCA.alva}: produtos, vendas e financeiro passam a andar juntos. Quem não usa, não precisa fazer nada.</p><div class="linha">${botao('Conectar o ' + MARCA.alva, 'alvaLigar', '', 'pri', 'plug')}</div>`), selo('Não conectado'));
  return painel('Conector ' + MARCA.alva, corpoP(`${kv([['Última sincronia', haQuanto(a.ultima)], ['Aguardando envio', a.pendentes ? pl(a.pendentes, 'registro', 'registros') : 'Nada'], ['Conta conectada', esc(App.db.empresa.nome)]])}
      <div>${ALVA_ITENS.map(([k, t, d]) => liga(t, a.envia[k], d, 'alvaItem', k)).join('')}</div>
      <div class="entre">${botao('Desconectar', 'alvaDesligar', '', 'perigo sm')}${botao('Sincronizar agora', 'alvaSync', '', 'pri sm', 'refresh')}</div>`), selo(a.pendentes ? 'Com pendência' : 'Em sincronia', a.pendentes ? 'aviso' : 'ok'));
}
tela('integracoes', () => {
  const a = App.db.alva, outros = App.cfg.conectores();
  const log = [['Vendas enviadas', 12, a.ultima, 'vendas'], ['Produtos conferidos', App.db.produtos.length, a.ultima - 6e4, 'produtos'], ['Recebimentos lançados', 9, a.ultima - 36e5, 'financeiro'], ['Clientes recebidos', 3, a.ultima - 72e5, 'pessoas']].filter(x => a.envia[x[3]]);
  return topo('Integrações', 'O que conversa com o ' + esc(prod()) + '.')
    + cartoes([[a.ligado ? (a.pendentes ? 'Pendente' : 'Em dia') : 'Desligado', 'Conector ' + MARCA.alva, a.ligado ? haQuanto(a.ultima) : 'opcional', a.ligado ? (a.pendentes ? 'aviso' : 'ok') : ''], [outros.filter(c => c.ligado).length + (a.ligado ? 1 : 0), 'Conexões ativas'], [a.ligado ? a.pendentes : 0, 'Aguardando envio']])
    + `<div class="duas"><div class="pilha">${cartaoAlva()}</div><div class="pilha">${outros.map(c => painel(c.nome, corpoP(`<p class="mute">${c.texto}</p>${c.detalhe ? kv(c.detalhe) : ''}<div class="linha">${c.botao}</div>`), selo(c.ligado ? 'Conectado' : 'Não conectado', c.ligado ? 'ok' : 'neutro'))).join('')}</div></div>`
    + (a.ligado ? painel('Últimas sincronias', tabela([['O quê'], ['Registros', 'r'], ['Quando', 'r']], log.map(x => ({ c: [x[0], x[1], quando(x[2])] })), 'Nada ligado para sincronizar.')) : '');
});
acao('alvaLigar', () => dialogo({
  titulo: 'Conectar o ' + MARCA.alva, ok: 'Conectar',
  corpo: `<p>Cole o código gerado no ${MARCA.alva}, em Integrações.</p>${campo('codigo', 'Código de conexão', { ph: 'Qualquer código, é um protótipo' })}`,
  aoConfirmar: f => { if (!exige(f, [['codigo', 'Informe o código.']])) return false; Object.assign(App.db.alva, { ligado: true, ultima: Date.now(), pendentes: 0 }); toast(MARCA.alva + ' conectado.'); }
}));
acao('alvaDesligar', () => confirmar('Desconectar o ' + MARCA.alva, 'Os dados já enviados continuam lá. Novas vendas deixam de ser enviadas.', 'Desconectar', () => { App.db.alva.ligado = false; toast('Desconectado.'); }));
acao('alvaItem', (on, el) => { App.db.alva.envia[el.dataset.v] = on; atualizar(); toast(on ? 'Passa a sincronizar.' : 'Deixa de sincronizar.'); });
acao('alvaSync', () => { Object.assign(App.db.alva, { ultima: Date.now(), pendentes: 0 }); atualizar(); toast('Sincronizado.'); });

/* ---------- plano e assinatura ---------- */
tela('plano', () => {
  const p = App.db.plano, planos = App.cfg.planos, at = planos.find(x => x.id === p.atual);
  const prox = new Date(); prox.setDate(1); prox.setMonth(prox.getMonth() + 1);
  const faturas = p.atual === 'teste' ? [] : [1, 2, 3].map(i => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i + 1); return { c: [diaAno(d), at ? at.nome : '—', selo('Paga', 'ok'), botao('Ver recibo', 'avisar', 'Recibo aberto (simulado).', 'sm')] }; });
  return topo('Plano e assinatura', 'Planos de exemplo: valores ainda a definir.')
    + cartoes([[at ? at.nome : 'Teste grátis', 'Plano atual', p.atual === 'teste' ? '14 dias' : p.ciclo], [App.cfg.aparelhos().length, App.cfg.nomeAparelhos, at ? 'até ' + at.limite : 'no teste'], [p.atual === 'teste' ? '—' : diaAno(prox), 'Próxima cobrança']])
    + `<div class="grade">${planos.map(x => `<div class="cx">${x.id === p.atual ? selo('Plano atual', 'info') : ''}<b class="t">${x.nome}</b><small>Preço a definir</small><ul>${x.itens.map(i => `<li class="linha">${ic('check', 14)}${i}</li>`).join('')}</ul>${x.id === p.atual ? botao('Em uso', '', '', '', null, 'disabled') : botao('Mudar para este', 'planoMudar', x.id, 'pri')}</div>`).join('')}</div>`
    + `<div class="duas">${painel('Forma de cobrança', corpoP(`<p class="mute">Cadastrada direto na página segura do provedor de cobrança.</p><div class="linha">${botao('Trocar a forma de cobrança', 'avisar', 'Abriria a página segura do provedor de cobrança.')}${p.atual !== 'teste' ? botao('Cancelar assinatura', 'planoCancelar', '', 'perigo') : ''}</div>`))}${painel('Cobranças', tabela([['Data'], ['Plano'], ['Situação'], ['', 'r']], faturas, 'Nenhuma cobrança ainda.'))}</div>`;
});
acao('planoMudar', id => { const x = App.cfg.planos.find(y => y.id === id); confirmar('Mudar de plano', 'Passar para o plano <b>' + x.nome + '</b>? Vale a partir de agora.', 'Mudar de plano', () => { App.db.plano.atual = id; toast('Plano alterado.'); }, 'pri'); });
acao('planoCancelar', () => pedirMotivo('Cancelar assinatura', 'O acesso segue até o fim do período pago.', 'Cancelar assinatura', () => { App.db.plano.atual = 'teste'; toast('Assinatura cancelada (simulado).'); }));

/* ---------- maquininhas (os dois webs) ---------- */
const TIPOS_MAQ = { solta: 'Solta', nuvem: 'Na nuvem', tef: 'Pinpad (TEF)' };
function tabelaMaquininhas() {
  const L = daLoja(App.db.maquininhas);
  return `<div class="linha">${botao('Nova maquininha', 'maqForm', '', 'pri', 'plus')}<span class="mute">Cada maquininha serve a um aparelho por vez.</span></div>`
    + painel('', tabela([['Maquininha'], ['Tipo'], ['Loja'], ['Usada em'], ['Situação']], L.map(m => ({ a: 'maqForm', v: m.id, c: [`<b>${esc(m.nome)}</b><small class="mono">${esc(m.codigo || 'sem código')}</small>`, TIPOS_MAQ[m.tipo] + `<small>${esc(m.adq)}</small>`, esc(lojaNome(m.loja)), m.uso ? esc(apNome(m.uso)) : 'Nenhum', selo(m.ativa ? 'Ativa' : 'Desativada', m.ativa ? 'ok' : 'neutro')] })), 'Nenhuma maquininha nesta loja.'));
}
acao('maqForm', id => {
  const m = App.db.maquininhas.find(x => x.id === id) || { nome: '', tipo: 'nuvem', adq: 'Mercado Pago', codigo: '', loja: App.db.lojas[0].id, uso: '', ativa: true };
  dialogo({
    titulo: id ? 'Editar maquininha' : 'Nova maquininha',
    corpo: `<div class="campos">${campo('nome', 'Nome', { valor: m.nome, largo: true })}${campo('tipo', 'Tipo', { valor: m.tipo, opcoes: Object.entries(TIPOS_MAQ), dica: 'Na nuvem: o valor vai sozinho' })}${campo('adq', 'Empresa', { valor: m.adq, opcoes: ['Mercado Pago', 'Stone', 'Cielo', 'Rede', 'Getnet', 'Outra'].map(x => [x, x]) })}
      ${campo('codigo', 'Código do terminal', { valor: m.codigo })}${campo('loja', 'Loja', { valor: m.loja, opcoes: opLojas() })}
      ${campo('uso', 'Usada em', { valor: m.uso, largo: true, opcoes: [['', 'Nenhum aparelho'], ...App.cfg.aparelhos().map(a => [a.id, a.nome + ' · ' + lojaNome(a.loja)])] })}</div>${liga('Maquininha ativa', m.ativa, '', '', '1', 'ativa')}`,
    aoConfirmar: f => {
      if (!exige(f, [['nome', 'Informe o nome.']])) return false;
      const d = { nome: val(f, 'nome'), tipo: val(f, 'tipo'), adq: val(f, 'adq'), codigo: val(f, 'codigo'), loja: val(f, 'loja'), uso: val(f, 'uso'), ativa: marcado(f, 'ativa') };
      if (d.tipo === 'nuvem' && !d.codigo) return erro(f, 'codigo', 'Na nuvem precisa do código do terminal.');
      const a = d.uso && aparelho(d.uso);
      if (a && a.loja !== d.loja) return erro(f, 'uso', 'Este aparelho é de outra loja.');
      if (d.uso) App.db.maquininhas.forEach(x => { if (x.id !== id && x.uso === d.uso) x.uso = ''; });
      if (id) Object.assign(m, d); else App.db.maquininhas.push(Object.assign({ id: novoId('m') }, d));
      toast('Maquininha salva.');
    }
  });
});
/* código para ligar um aplicativo novo à conta */
function mostrarCodigo(nome) {
  const c = 'ATV-' + (1000 + Math.floor(Math.random() * 9000)) + '-' + (1000 + Math.floor(Math.random() * 9000));
  dialogo({ titulo: 'Ligar o aplicativo', cancelar: 'Fechar', corpo: `<p>No computador de <b>${esc(nome)}</b>, abra o aplicativo e digite este código:</p><p class="mono" style="font-size:28px;font-weight:700;text-align:center;letter-spacing:.06em">${c}</p><p class="mute">Vale por 30 minutos e só uma vez.</p><div>${botao('Onde baixar o aplicativo', 'avisar', 'No protótipo nada é baixado.', 'sm')}</div>` });
}
