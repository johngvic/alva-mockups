/* Produtos, categorias, complementos, cardápios (com ver antes e publicar) e esgotados. Usado pelos dois webs. */
const CANAIS = [['totem', 'Totem', 'Nos totens que usam este cardápio'], ['caixa', 'Caixa', 'Nos caixas que usam este cardápio'], ['celular', 'Celular (QR)', 'Página aberta pelo QR, só para ver'], ['painel', 'Painel na TV', 'Tela de TV com produtos e preços']];
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const produto = id => App.db.produtos.find(p => p.id === id);
const categoria = id => App.db.categorias.find(c => c.id === id) || { nome: 'Sem categoria', em: '📦', tom: 'ceu' };
const foraDeVenda = p => !!p.acabou || p.estoque === 0;
const tile = p => `<span class="tile ${categoria(p.cat).tom}">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : p.em}</span>`;
const precoTxt = (v, kg) => brl(v) + (kg ? '/kg' : '');
const precoNo = (p, l) => l && l.preco != null ? l.preco : p.preco;
const itensDe = m => m.cats.reduce((n, c) => n + c.itens.length, 0);
const horarioTxt = m => `${m.dias.length === 7 ? 'Todos os dias' : m.dias.length ? m.dias.slice().sort().map(d => DIAS[d]).join(', ') : 'Nenhum dia'}, ${m.diaTodo ? 'o dia todo' : m.de + ' às ' + m.ate}`;

/* o que vai para os aparelhos: mudou algo aqui, há o que publicar */
const retrato = m => JSON.stringify({
  n: m.nome, ch: CANAIS.map(c => c[0]).filter(c => m.canais.includes(c)), h: horarioTxt(m),
  cats: m.cats.map(c => ({ c: c.cat, i: c.itens.map(l => { const p = produto(l.id); return p && p.ativo ? [p.id, p.nome, precoNo(p, l), p.foto ? 1 : 0, p.grupos] : null; }).filter(Boolean) }))
});
function preparaCardapios() { App.db.cardapios.forEach(m => { if (m.pub && !m.pub.retrato) m.pub.retrato = retrato(m); }); }
const porPublicar = m => !m.pub || m.pub.retrato !== retrato(m);
const seloCardapio = m => !m.pub ? selo('Rascunho') : porPublicar(m) ? selo('Há mudanças por publicar', 'aviso') : selo('Publicado · versão ' + m.pub.v, 'ok');

/* ---------- prévia do aparelho ---------- */
const APARENCIA0 = { nome: '', logo: '', cor: '#07486e', fundo: '#eef0ea', titulo: 'Toque para começar', frase: 'Peça aqui e pague sem fila', foto: '', segundos: 60, banner: true, bannerTxt: 'Combo lanche e refri por R$ 24,00' };
const aparencia = () => App.db.aparRasc || App.db.aparencia || APARENCIA0; /* o rascunho aparece no "ver antes" */
const estiloPrevia = () => { const a = aparencia(); return `--p-brand:${esc(a.cor)};--p-bg:${esc(a.fundo)}`; };
const topoPrevia = () => { const a = aparencia(); return `<header>${a.logo ? `<img src="${esc(a.logo)}" alt="">` : ''}<span>${esc(a.nome || App.db.empresa.nome)}</span></header>`; };
function previaCardapio(m, tipo = 'totem') {
  const a = aparencia(), cats = m.cats.filter(c => c.itens.length);
  const i = Math.min(App.filtro.pvCat || 0, Math.max(0, cats.length - 1)), c = cats[i];
  const itens = c ? c.itens.map(l => ({ l, p: produto(l.id) })).filter(x => x.p && x.p.ativo) : [];
  return `<div class="previa ${tipo === 'caixa' ? 'larga' : tipo === 'celular' ? 'celular' : ''}" style="${estiloPrevia()}" aria-label="Prévia: ${tipo}">${topoPrevia()}
    ${a.banner && tipo === 'totem' && a.bannerTxt ? `<div class="p-ban">${esc(a.bannerTxt)}</div>` : ''}
    <div class="p-corpo"><div class="p-cats">${cats.map((x, k) => `<button type="button" data-a="pvCat" data-v="${k}" aria-pressed="${k === i}"><span>${categoria(x.cat).em}</span>${esc(categoria(x.cat).nome)}</button>`).join('')}</div>
    <div class="p-grade">${itens.map(({ l, p }) => `<div class="p-it ${foraDeVenda(p) ? 'fora' : ''}"><span class="em">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : p.em}</span><b>${esc(p.nome)}</b><span>${precoTxt(precoNo(p, l), p.kg)}</span></div>`).join('') || '<p class="mute">Sem produtos.</p>'}</div></div>
    ${tipo === 'celular' ? '' : '<footer><span>Cancelar</span><span>Ver pedido</span></footer>'}</div>`;
}
acao('pvCat', v => { App.filtro.pvCat = +v; desenhar(); });

/* ---------- página do catálogo (abas na ordem de cada produto) ---------- */
const ABAS_CAT = {
  cardapios: ['Cardápios', () => App.db.cardapios.length], produtos: ['Produtos', () => App.db.produtos.length], categorias: ['Categorias', () => App.db.categorias.length],
  complementos: ['Complementos', () => App.db.grupos.length], esgotados: ['Esgotados', () => App.db.produtos.filter(p => p.ativo && foraDeVenda(p)).length]
};
function paginaCatalogo() {
  const cfg = App.cfg.catalogo, lista = cfg.abas.map(k => [k, ABAS_CAT[k][0], ABAS_CAT[k][1]()]), at = abaDe('cat', lista);
  const P = App.db.produtos;
  const botoes = { produtos: botao('Importar planilha', 'prodImportar', '', '') + botao('Novo produto', 'prodForm', '', 'pri', 'plus'), cardapios: botao('Novo cardápio', 'cardNovo', '', 'pri', 'plus'), categorias: botao('Nova categoria', 'catForm', '', 'pri', 'plus'), complementos: botao('Novo grupo', 'grupoForm', '', 'pri', 'plus'), esgotados: botao('Marcar que acabou', 'esgPick', '', 'pri', 'plus') }[at];
  const sujos = App.db.cardapios.filter(porPublicar).length;
  return topo(cfg.titulo, cfg.sub, botoes)
    + cartoes([[P.filter(p => p.ativo).length, 'Produtos ativos'], [App.db.cardapios.length, 'Cardápios'], [sujos, 'Por publicar', 'mudanças que ainda não saíram', sujos ? 'aviso' : ''], [P.filter(p => p.ativo && foraDeVenda(p)).length, 'Esgotados agora', 'em todos os aparelhos', P.some(p => p.ativo && foraDeVenda(p)) ? 'erro' : '']])
    + (cfg.aviso ? cfg.aviso() : '') + abas('cat', lista) + ({ cardapios: abaCardapios, produtos: abaProdutos, categorias: abaCategorias, complementos: abaGrupos, esgotados: abaEsgotados }[at])();
}

tela('produtos', () => paginaCatalogo());  /* PDV */
tela('cardapios', () => paginaCatalogo()); /* Totem */

/* ---------- produtos ---------- */
function abaProdutos() {
  const q = App.filtro.prod, c = App.filtro.pcat || '';
  const L = App.db.produtos.filter(p => casa(p.nome + ' ' + p.cod, q) && (!c || p.cat === c));
  return `<div class="ferr">${busca('prod', 'Buscar por nome ou código')}${escolha('pcat', [['', 'Todas as categorias'], ...App.db.categorias.map(x => [x.id, x.nome])], 'Categoria')}</div>`
    + painel('', tabela([['Produto'], ['Categoria'], ['Preço', 'r'], ['Preparo'], ['Estoque', 'r'], ['Situação']], L.map(p => ({ a: 'prodForm', v: p.id, c: [`<span class="item">${tile(p)}<span><b>${esc(p.nome)}</b><small class="mono">${esc(p.cod)}</small></span></span>`, esc(categoria(p.cat).nome), precoTxt(p.preco, p.kg), p.prep || '—', p.estoque == null ? '—' : p.estoque, !p.ativo ? selo('Inativo') : foraDeVenda(p) ? selo('Esgotado', 'erro') : selo('À venda', 'ok')] })), 'Nenhum produto encontrado.'));
}
let fotoNova = null;
acao('prodForm', id => {
  const p = produto(id) || { nome: '', cod: '', cat: App.db.categorias[0].id, preco: '', em: '☕', kg: false, prep: '', grupos: [], combo: false, desc: '', estoque: null, minimo: 0, ativo: true, ncm: '', cfop: '5102', foto: '' };
  fotoNova = null;
  dialogo({
    titulo: id ? 'Editar produto' : 'Novo produto', largo: true,
    corpo: `<div class="campos">${campo('nome', 'Nome', { valor: p.nome, largo: true })}
      ${campo('cat', 'Categoria', { valor: p.cat, opcoes: App.db.categorias.map(c => [c.id, c.nome]) })}
      ${campo('preco', 'Preço (R$)', { valor: p.preco === '' ? '' : dec(p.preco), attrs: 'inputmode="decimal"' })}
      ${campo('unid', 'Vendido por', { valor: p.kg ? 'kg' : 'un', opcoes: [['un', 'Unidade'], ['kg', 'Quilo']] })}
      ${campo('cod', 'Código de barras', { valor: p.cod, attrs: 'inputmode="numeric"' })}
      ${campo('desc', 'Texto curto', { valor: p.desc, largo: true })}
      ${campo('prep', 'Onde prepara', { valor: p.prep, opcoes: [['', 'Sai na hora'], ['Cozinha', 'Cozinha'], ['Balcão', 'Balcão']] })}
      ${campo('em', 'Ícone', { valor: p.em, opcoes: EMOJIS.map(e => [e, e]) })}
      ${campo('foto', 'Foto (opcional)', { tipo: 'file', attrs: 'accept="image/*" data-c="fotoProd"', dica: p.foto ? 'Já tem foto. Escolha outra para trocar.' : 'Fica só neste navegador', largo: true })}</div>
      <div class="campo"><span class="rotulo">Complementos</span><div class="marcas">${App.db.grupos.map(g => `<label><input type="checkbox" name="grupos" value="${g.id}" ${p.grupos.includes(g.id) ? 'checked' : ''}><span>${esc(g.nome)}</span></label>`).join('')}</div></div>
      ${liga('É um combo', p.combo, 'Os complementos viram etapas no totem.', '', '1', 'combo')}
      <div class="campos">${campo('estoque', 'Estoque atual', { valor: p.estoque == null ? '' : p.estoque, dica: 'Vazio: não controla', attrs: 'inputmode="numeric"' })}${campo('minimo', 'Avisar abaixo de', { valor: p.minimo || '', attrs: 'inputmode="numeric"' })}
      ${campo('ncm', 'NCM', { valor: p.ncm, dica: 'Para a nota fiscal' })}${campo('cfop', 'CFOP', { valor: p.cfop })}</div>
      ${liga('Produto ativo', p.ativo, '', '', '1', 'ativo')}`,
    aoConfirmar: f => {
      if (!exige(f, [['nome', 'Informe o nome.']])) return false;
      const preco = num(val(f, 'preco')); if (!(preco > 0)) return erro(f, 'preco', 'Informe um preço maior que zero.');
      const est = val(f, 'estoque'); if (est !== '' && !/^\d+$/.test(est)) return erro(f, 'estoque', 'Use um número inteiro.');
      const d = { nome: val(f, 'nome'), cat: val(f, 'cat'), preco, kg: val(f, 'unid') === 'kg', cod: val(f, 'cod'), desc: val(f, 'desc'), prep: val(f, 'prep'), em: val(f, 'em'), grupos: marcados(f, 'grupos'), combo: marcado(f, 'combo'), estoque: est === '' || val(f, 'unid') === 'kg' ? null : +est, minimo: +val(f, 'minimo') || 0, ncm: val(f, 'ncm'), cfop: val(f, 'cfop'), ativo: marcado(f, 'ativo') };
      if (fotoNova) d.foto = fotoNova;
      if (id) Object.assign(p, d); else App.db.produtos.push(Object.assign({ id: novoId('p'), acabou: null, foto: '' }, d));
      toast('Produto salvo. Publique o cardápio para levar aos aparelhos.');
    }
  });
});
/* lê a imagem no próprio navegador e reduz para caber no armazenamento */
function lerImagem(input, max, fn) {
  const file = input.files && input.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); fn(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.8)); };
    img.onerror = () => toast('Não consegui ler esta imagem.', 'erro');
    img.src = r.result;
  };
  r.readAsDataURL(file);
}
acao('fotoProd', (v, el) => lerImagem(el, 400, d => { fotoNova = d; toast('Foto pronta. Salve o produto.'); }));
acao('prodImportar', () => dialogo({
  titulo: 'Importar planilha', ok: 'Importar exemplo',
  corpo: `<p>Uma linha por produto, com nome, categoria, preço e código de barras.</p>${nota('No protótipo nenhum arquivo é enviado: o botão acrescenta dois produtos de exemplo.')}`,
  aoConfirmar: () => {
    [['Brownie', 'salgados', 9, '🍪'], ['Chá gelado', 'bebidas', 7, '🥤']].forEach(([nome, cat, preco, em]) => { if (!App.db.produtos.some(p => p.nome === nome)) App.db.produtos.push({ id: novoId('p'), cod: '', nome, cat, preco, em, kg: false, prep: '', grupos: [], combo: false, desc: '', estoque: null, minimo: 0, ativo: true, acabou: null, ncm: '', cfop: '5102', foto: '' }); });
    toast('Produtos importados.');
  }
}));

/* ---------- categorias e complementos ---------- */
function abaCategorias() {
  const L = App.db.categorias;
  return painel('', `<ul class="lista">${L.map((c, i) => `<li><span class="tile ${c.tom}">${c.em}</span><span class="txt"><b>${esc(c.nome)}</b><small>${pl(App.db.produtos.filter(p => p.cat === c.id).length, 'produto', 'produtos')}</small></span><span class="linha"><button class="ibtn" data-a="catMover" data-v="${i}|-1" ${i ? '' : 'disabled'} aria-label="Subir">${ic('up', 16)}</button><button class="ibtn" data-a="catMover" data-v="${i}|1" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Descer">${ic('down', 16)}</button>${botao('Editar', 'catForm', c.id, 'sm')}</span></li>`).join('')}</ul>`);
}
const mover = (l, v) => { const [i, d] = v.split('|').map(Number), j = i + d; if (j >= 0 && j < l.length) [l[i], l[j]] = [l[j], l[i]]; };
acao('catMover', v => { mover(App.db.categorias, v); atualizar(); });
acao('catForm', id => {
  const c = App.db.categorias.find(x => x.id === id) || { nome: '', em: '☕', tom: 'ambar' };
  dialogo({
    titulo: id ? 'Editar categoria' : 'Nova categoria',
    corpo: `${campo('nome', 'Nome', { valor: c.nome })}<div class="campos">${campo('em', 'Ícone', { valor: c.em, opcoes: [...new Set([c.em, '⚖️', ...EMOJIS])].map(e => [e, e]) })}${campo('tom', 'Cor', { valor: c.tom, opcoes: [['ambar', 'Âmbar'], ['rosado', 'Rosado'], ['ceu', 'Céu'], ['lima', 'Lima'], ['menta', 'Menta']] })}</div>`,
    aoConfirmar: f => { if (!exige(f, [['nome', 'Informe o nome.']])) return false; const d = { nome: val(f, 'nome'), em: val(f, 'em'), tom: val(f, 'tom') }; if (id) Object.assign(c, d); else App.db.categorias.push(Object.assign({ id: novoId('k') }, d)); toast('Categoria salva.'); }
  });
});
const regraGrupo = g => g.min ? (g.min === g.max ? 'Obrigatório: escolha ' + g.min : 'Escolha de ' + g.min + ' a ' + g.max) : 'Opcional: até ' + g.max;
function abaGrupos() {
  return `<div class="grade">${App.db.grupos.map(g => `<button class="cx" data-a="grupoForm" data-v="${g.id}">${selo(regraGrupo(g), g.min ? 'info' : 'neutro')}<b class="t">${esc(g.nome)}</b><small>${g.ops.map(o => esc(o.nome) + (o.add ? ' (+ ' + brl(o.add) + ')' : '')).join(' · ')}</small><small>Usado em ${pl(App.db.produtos.filter(p => p.grupos.includes(g.id)).length, 'produto', 'produtos')}</small></button>`).join('') || vazio('Nenhum grupo ainda.')}</div>`;
}
const linhaOp = o => `<div class="op"><input name="opNome" value="${esc(o.nome)}" placeholder="Opção" aria-label="Nome da opção"><input name="opAdd" value="${o.add ? dec(o.add) : ''}" placeholder="+ R$" inputmode="decimal" aria-label="Acréscimo"><button type="button" class="ibtn" data-a="opTira" aria-label="Tirar opção">${ic('x', 15)}</button></div>`;
acao('opMais', () => $('#ops').insertAdjacentHTML('beforeend', linhaOp({ nome: '', add: 0 })));
acao('opTira', (v, el) => el.closest('.op').remove());
acao('grupoForm', id => {
  const g = App.db.grupos.find(x => x.id === id) || { nome: '', min: 0, max: 1, ops: [{ nome: '', add: 0 }, { nome: '', add: 0 }] };
  dialogo({
    titulo: id ? 'Editar grupo' : 'Novo grupo',
    corpo: `${campo('nome', 'Nome', { valor: g.nome, ph: 'Tamanho, Adicionais...' })}<div class="campos">${campo('min', 'Mínimo', { valor: g.min, attrs: 'inputmode="numeric"', dica: '0 = opcional' })}${campo('max', 'Máximo', { valor: g.max, attrs: 'inputmode="numeric"' })}</div>
      <span class="rotulo">Opções e acréscimo</span><div id="ops" class="pilha">${g.ops.map(linhaOp).join('')}</div><div>${botao('Opção', 'opMais', '', 'sm', 'plus')}</div>`,
    aoConfirmar: f => {
      if (!exige(f, [['nome', 'Informe o nome.']])) return false;
      const ad = $$('input[name="opAdd"]', f), ops = $$('input[name="opNome"]', f).map((i, k) => ({ nome: i.value.trim(), add: num(ad[k].value) || 0 })).filter(o => o.nome);
      const min = +val(f, 'min') || 0, max = +val(f, 'max') || 0;
      if (!ops.length) { toast('Informe ao menos uma opção.', 'erro'); return false; }
      if (max < 1 || min > max) return erro(f, 'max', 'O máximo precisa ser 1 ou mais e não menor que o mínimo.');
      const d = { nome: val(f, 'nome'), min, max, ops };
      if (id) Object.assign(g, d); else App.db.grupos.push(Object.assign({ id: novoId('g') }, d));
      toast('Grupo salvo.');
    }
  });
});

/* ---------- esgotados ---------- */
function abaEsgotados() {
  const L = App.db.produtos.filter(p => p.ativo && foraDeVenda(p));
  return nota('Marcar que acabou vale na hora em todos os aparelhos. Não precisa publicar.')
    + painel('', tabela([['Produto'], ['Por quê'], ['Volta'], ['', 'r']], L.map(p => ({ c: [`<span class="item">${tile(p)}<b>${esc(p.nome)}</b></span>`, p.acabou ? `Marcado como acabou<small>${esc(p.acabou.por)} · ${quando(p.acabou.em)}</small>` : 'Sem estoque', p.acabou ? esc(p.acabou.volta) : 'Quando entrar estoque', p.acabou ? botao('Voltou a ter', 'esgVolta', p.id, 'sm') : botao('Ver o produto', 'prodForm', p.id, 'sm')] })), 'Nada esgotado.'));
}
acao('esgPick', () => dialogo({
  titulo: 'Marcar que acabou', ok: 'Marcar',
  corpo: `${campo('p', 'Produto', { opcoes: App.db.produtos.filter(p => p.ativo && !foraDeVenda(p)).map(p => [p.id, p.nome]) })}${campo('volta', 'Quando volta', { opcoes: ['Amanhã', 'Ainda hoje', 'Sem previsão'].map(x => [x, x]) })}`,
  aoConfirmar: f => { const p = produto(val(f, 'p')); if (p) { p.acabou = { por: App.db.conta.nome, em: Date.now(), volta: val(f, 'volta') }; toast(p.nome + ' saiu de venda.'); } }
}));
acao('esgVolta', id => { produto(id).acabou = null; atualizar(); toast('Voltou a vender.'); });

/* ---------- cardápios ---------- */
function abaCardapios() {
  return `<div class="grade">${App.db.cardapios.map(m => `<button class="cx" data-a="ir" data-v="cardapio|${m.id}">${seloCardapio(m)}<b class="t">${esc(m.nome)}</b><small>${horarioTxt(m)}</small><span class="linha">${CANAIS.filter(c => m.canais.includes(c[0])).map(c => selo(c[1], 'info')).join('')}</span><span class="linha">${m.cats.flatMap(c => c.itens).slice(0, 5).map(l => produto(l.id)).filter(Boolean).map(tile).join('')}</span><small>${pl(itensDe(m), 'produto', 'produtos')} em ${pl(m.cats.length, 'categoria', 'categorias')}</small></button>`).join('')}
    <button class="cx novo" data-a="cardNovo">${ic('plus', 22)}<b>Novo cardápio</b><small>Em branco ou copiando outro</small></button></div>`;
}
acao('cardNovo', () => dialogo({
  titulo: 'Novo cardápio', ok: 'Criar',
  corpo: `${campo('nome', 'Nome')}${campo('copia', 'Começar de', { opcoes: [['', 'Em branco'], ...App.db.cardapios.map(m => [m.id, 'Cópia de ' + m.nome])] })}`,
  aoConfirmar: f => {
    if (!exige(f, [['nome', 'Informe o nome.']])) return false;
    const base = App.db.cardapios.find(m => m.id === val(f, 'copia'));
    const novo = { id: novoId('c'), nome: val(f, 'nome'), canais: base ? base.canais.slice() : ['totem', 'caixa'], dias: [0, 1, 2, 3, 4, 5, 6], diaTodo: true, de: '08:00', ate: '18:00', cats: base ? JSON.parse(JSON.stringify(base.cats)) : [], pub: null, hist: [] };
    App.db.cardapios.push(novo); salvar(); fecha(); App.aba.card = 'montar'; ir('cardapio', novo.id); return false;
  }
}));
const cardAtual = () => App.db.cardapios.find(m => m.id === rota().arg);
tela('cardapio', id => {
  const m = App.db.cardapios.find(x => x.id === id);
  if (!m) return topo('Cardápio não encontrado', '', '', [App.cfg.catalogo.pagina, App.cfg.catalogo.titulo]);
  const lista = [['montar', 'Montagem'], ['quando', 'Horários e canais'], ['ver', 'Ver antes'], ['hist', 'Publicações', m.hist.length]], at = abaDe('card', lista);
  return topo(esc(m.nome), `${horarioTxt(m)} · ${m.pub ? 'publicado ' + quando(m.pub.em) + ' por ' + esc(m.pub.por) : 'nunca publicado'}`,
    botao('Renomear', 'cardRenomear', '', '', 'pen') + (App.db.cardapios.length > 1 ? botao('Excluir', 'cardExcluir', '', '', 'trash') : '') + botao('Publicar', 'cardPublicar', '', 'pri', 'check', porPublicar(m) ? '' : 'disabled'), [App.cfg.catalogo.pagina, App.cfg.catalogo.titulo])
    + cartoes([[itensDe(m), 'Produtos'], [m.cats.length, 'Categorias'], [m.canais.length, 'Canais'], [porPublicar(m) ? 'Pendente' : 'Em dia', 'Publicação', m.pub ? 'versão ' + m.pub.v + ' nos aparelhos' : 'nenhum aparelho recebeu', porPublicar(m) ? 'aviso' : 'ok']])
    + abas('card', lista) + ({ montar: cardMontar, quando: cardQuando, ver: cardVer, hist: cardHist })[at](m);
});
const setas = (a, v, i, n) => `<button class="ibtn" data-a="${a}" data-v="${v}|-1" ${i ? '' : 'disabled'} aria-label="Subir">${ic('up', 15)}</button><button class="ibtn" data-a="${a}" data-v="${v}|1" ${i < n - 1 ? '' : 'disabled'} aria-label="Descer">${ic('down', 15)}</button>`;
function cardMontar(m) {
  return nota('As mudanças ficam em rascunho até <b>Publicar</b>. Só o "Acabou" vale na hora.') + m.cats.map((c, ci) => {
    const k = categoria(c.cat);
    return painel(`${k.em} ${esc(k.nome)}`, `<ul class="lista">${c.itens.map((l, ii) => { const p = produto(l.id); if (!p) return ''; return `<li>${tile(p)}<span class="txt"><b>${esc(p.nome)}</b><small>${precoTxt(precoNo(p, l), p.kg)}${l.preco != null ? ' · preço deste cardápio' : ''}${!p.ativo ? ' · inativo' : foraDeVenda(p) ? ' · esgotado' : ''}</small></span><span class="linha">${setas('itemMover', ci + '|' + ii, ii, c.itens.length)}${botao('Preço', 'itemPreco', ci + '|' + ii, 'sm')}${botao(p.acabou ? 'Voltou' : 'Acabou', p.acabou ? 'esgVolta' : 'esgUm', p.id, 'sm')}<button class="ibtn" data-a="itemTira" data-v="${ci}|${ii}" aria-label="Tirar do cardápio" title="Tirar do cardápio">${ic('x', 15)}</button></span></li>`; }).join('') || '<li class="mute">Categoria sem produtos.</li>'}</ul>`,
      `<span class="linha">${setas('cardCatMover', ci, ci, m.cats.length)}${botao('Produto', 'itemNovo', ci, 'sm', 'plus')}<button class="ibtn" data-a="cardCatTira" data-v="${ci}" aria-label="Tirar categoria" title="Tirar categoria">${ic('x', 15)}</button></span>`);
  }).join('') + `<div>${botao('Adicionar categoria', 'cardCatNova', '', '', 'plus')}</div>`;
}
acao('esgUm', id => { produto(id).acabou = { por: App.db.conta.nome, em: Date.now(), volta: 'Amanhã' }; atualizar(); toast('Saiu de venda em todos os aparelhos.'); });
acao('cardCatMover', v => { mover(cardAtual().cats, v); atualizar(); });
acao('itemMover', v => { const [ci, ii, d] = v.split('|'); mover(cardAtual().cats[ci].itens, ii + '|' + d); atualizar(); });
acao('itemTira', v => { const [ci, ii] = v.split('|'); cardAtual().cats[ci].itens.splice(+ii, 1); atualizar(); });
acao('cardCatTira', ci => { const m = cardAtual(); confirmar('Tirar categoria', 'Sai só deste cardápio. Os produtos continuam cadastrados.', 'Tirar', () => { m.cats.splice(+ci, 1); }); });
acao('cardCatNova', () => {
  const m = cardAtual(), livres = App.db.categorias.filter(c => !m.cats.some(x => x.cat === c.id));
  if (!livres.length) return toast('Todas as categorias já estão neste cardápio.', 'erro');
  dialogo({ titulo: 'Adicionar categoria', ok: 'Adicionar', corpo: campo('c', 'Categoria', { opcoes: livres.map(c => [c.id, c.nome]) }), aoConfirmar: f => { m.cats.push({ cat: val(f, 'c'), itens: [] }); } });
});
acao('itemNovo', ci => {
  const m = cardAtual(), usados = m.cats.flatMap(c => c.itens.map(l => l.id)), livres = App.db.produtos.filter(p => p.ativo && !usados.includes(p.id));
  if (!livres.length) return toast('Não há produto fora deste cardápio.', 'erro');
  livres.sort((a, b) => (b.cat === m.cats[ci].cat) - (a.cat === m.cats[ci].cat));
  dialogo({ titulo: 'Adicionar produtos', ok: 'Adicionar', corpo: `<div class="marcas">${livres.map(p => `<label><input type="checkbox" name="p" value="${p.id}"><span>${p.em} ${esc(p.nome)}</span></label>`).join('')}</div>`, aoConfirmar: f => { marcados(f, 'p').forEach(id => m.cats[ci].itens.push({ id, preco: null })); } });
});
acao('itemPreco', v => {
  const [ci, ii] = v.split('|'), l = cardAtual().cats[ci].itens[ii], p = produto(l.id);
  dialogo({
    titulo: 'Preço neste cardápio', corpo: `<p><b>${esc(p.nome)}</b> · preço do cadastro: ${precoTxt(p.preco, p.kg)}</p>${campo('preco', 'Preço aqui (R$)', { valor: l.preco != null ? dec(l.preco) : '', dica: 'Vazio: usa o do cadastro', attrs: 'inputmode="decimal"' })}`,
    aoConfirmar: f => { const t = val(f, 'preco'), n = num(t); if (t && !(n > 0)) return erro(f, 'preco', 'Informe um valor maior que zero.'); l.preco = t ? n : null; }
  });
});
function cardQuando(m) {
  return `<div class="duas">${painel('Onde aparece', corpoP(CANAIS.map(c => liga(c[1], m.canais.includes(c[0]), c[2], 'cardCanal', c[0])).join('')))}
    ${painel('Quando vale', corpoP(`<div class="linha">${DIAS.map((d, i) => `<button class="chip" data-a="cardDia" data-v="${i}" aria-pressed="${m.dias.includes(i)}">${d}</button>`).join('')}</div>${liga('O dia todo', m.diaTodo, 'Desligue para escolher o horário.', 'cardDiaTodo')}
      ${m.diaTodo ? '' : `<div class="campos">${campo('de', 'Das', { tipo: 'time', valor: m.de, attrs: 'data-c="cardHora" data-k="de"' })}${campo('ate', 'Até', { tipo: 'time', valor: m.ate, attrs: 'data-c="cardHora" data-k="ate"' })}</div>`}`))}</div>`;
}
const alternar = (l, x) => { const i = l.indexOf(x); if (i < 0) l.push(x); else l.splice(i, 1); };
acao('cardCanal', (on, el) => { alternar(cardAtual().canais, el.dataset.v); atualizar(); });
acao('cardDia', v => { alternar(cardAtual().dias, +v); atualizar(); });
acao('cardDiaTodo', on => { cardAtual().diaTodo = on; atualizar(); });
acao('cardHora', (v, el) => { if (v) { cardAtual()[el.dataset.k] = v; atualizar(); } });
function cardVer(m) {
  const tipo = App.filtro.pv || 'totem';
  return `<div class="linha">${seg('pv', [['totem', 'Totem'], ['caixa', 'Caixa'], ['celular', 'Celular']], tipo)}<span class="mute">Rascunho, como vai ficar.</span></div>${previaCardapio(m, tipo)}`;
}
function cardHist(m) {
  return painel('', tabela([['Versão'], ['Quando'], ['Quem'], ['O quê']], m.hist.map(h => ({ c: ['Versão ' + h.v, quando(h.em), esc(h.por), esc(h.txt)] })), 'Ainda não publicado.'));
}
acao('cardPublicar', () => {
  const m = cardAtual(), ap = App.cfg.aparelhos();
  if (!itensDe(m)) return toast('Inclua ao menos um produto antes de publicar.', 'erro');
  if (!m.canais.length || !m.dias.length) return toast('Escolha onde e em que dias ele vale.', 'erro');
  confirmar('Publicar cardápio', `<b>${esc(m.nome)}</b> vai para ${pl(ap.length, 'aparelho', 'aparelhos')}. Quem estiver sem internet recebe ao voltar.`, 'Publicar', () => {
    const v = m.pub ? m.pub.v + 1 : 1;
    m.pub = { v, em: Date.now(), por: App.db.conta.nome, retrato: retrato(m) };
    m.hist.unshift({ v, em: m.pub.em, por: m.pub.por, txt: pl(itensDe(m), 'produto', 'produtos') + ' em ' + pl(m.cats.length, 'categoria', 'categorias') });
    toast('Publicado.');
  }, 'pri');
});
acao('cardRenomear', () => { const m = cardAtual(); dialogo({ titulo: 'Renomear', corpo: campo('nome', 'Nome', { valor: m.nome }), aoConfirmar: f => { if (!exige(f, [['nome', 'Informe o nome.']])) return false; m.nome = val(f, 'nome'); } }); });
acao('cardExcluir', () => { const m = cardAtual(); confirmar('Excluir cardápio', 'Os aparelhos que usam <b>' + esc(m.nome) + '</b> ficam sem ele. Os produtos continuam.', 'Excluir', () => { App.db.cardapios = App.db.cardapios.filter(x => x !== m); salvar(); ir(App.cfg.catalogo.pagina); }); });
