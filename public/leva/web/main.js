/* Menu, planos, conexões e início do web do PDV. */
iniciar({
  produto: 'pdv',
  chave: 'comercio-web-pdv',
  semear: pdvSemear,
  movimentos: pdvMovimentos,
  aoCarregar: preparaCardapios,
  chamada: 'Venda no balcão e cuide das lojas de qualquer lugar.',
  resumo: 'A gestão do caixa: produtos, estoque, fechamentos, notas, pagamentos e impressão.',
  pontos: ['O caixa vende mesmo sem internet', 'Fechamento com conferência', 'Impressão já vem no aplicativo'],
  menu: [
    ['', [['inicio', 'home', 'Início']]],
    ['Vender', [['produtos', 'menuBook', 'Produtos e cardápios'], ['estoque', 'box', 'Estoque']]],
    ['Operação', [['caixas', 'cash', 'Caixas e fechamentos'], ['vendas', 'receipt', 'Vendas e devoluções'], ['notas', 'file', 'Notas fiscais'], ['pagamentos', 'card', 'Pagamentos'], ['relatorios', 'chart', 'Relatórios']]],
    ['Aparelhos', [['terminais', 'monitor', 'Terminais'], ['impressao', 'printer', 'Impressão']]],
    ['Empresa', [['lojas', 'store', 'Lojas'], ['usuarios', 'users', 'Usuários'], ['integracoes', 'plug', 'Integrações'], ['plano', 'crown', 'Plano e assinatura'], ['ajustes', 'gear', 'Ajustes']]]
  ],
  pai: { cardapio: 'produtos' },
  nomeAparelho: 'terminal',
  nomeAparelhos: 'Terminais',
  aparelhos: () => App.db.terminais,
  catalogo: { pagina: 'produtos', titulo: 'Produtos e cardápios', sub: 'O produto é cadastrado uma vez; o cardápio monta com ele.', abas: ['produtos', 'categorias', 'complementos', 'cardapios', 'esgotados'] },
  planos: [
    { id: 'essencial', nome: 'Essencial', limite: '2 terminais', itens: ['Até 2 terminais', 'Venda, caixa e estoque', 'Impressão no aplicativo'] },
    { id: 'completo', nome: 'Completo', limite: '10 terminais', itens: ['Até 10 terminais', 'Nota fiscal e comandas', 'Relatórios de todas as lojas'] },
    { id: 'redes', nome: 'Redes', limite: 'sem limite', itens: ['Terminais sem limite', 'Várias empresas', 'Atendimento dedicado'] }
  ],
  conectores: () => {
    const c = App.db.conexoes, T = MARCA.totem.nome;
    return [
      { nome: T, ligado: c.totem, texto: 'Os pedidos do totem aparecem no caixa e no preparo, com os mesmos produtos e preços.', detalhe: c.totem ? [['Totens ligados', '2'], ['Pedidos hoje', '31']] : null, botao: botao(c.totem ? 'Desligar' : 'Ligar o ' + T, 'conexao', 'totem', c.totem ? 'sm perigo' : 'sm pri') },
      { nome: 'Contabilidade', ligado: c.contabil, texto: 'Envia todo mês as notas e o resumo de vendas para o escritório de contabilidade.', botao: botao(c.contabil ? 'Desligar' : 'Configurar', 'conexao', 'contabil', c.contabil ? 'sm perigo' : 'sm') }
    ];
  }
});
acao('conexao', k => { const c = App.db.conexoes; c[k] = !c[k]; atualizar(); toast(c[k] ? 'Ligado (simulado).' : 'Desligado.'); });
