/* Menu, planos, conexões e início do web do totem. */
iniciar({
  produto: 'totem',
  chave: 'comercio-web-totem',
  semear: totemSemear,
  movimentos: totemMovimentos,
  aoCarregar: preparaCardapios,
  chamada: 'O cliente pede e paga sozinho. Você cuida de tudo daqui.',
  resumo: 'A gestão do autoatendimento: totens, cardápios, aparência, pagamentos e pedidos.',
  pontos: ['Publique o cardápio para todos os totens', 'Pedido, comanda e balança', 'Impressão já vem no aplicativo'],
  menu: [
    ['', [['inicio', 'home', 'Início']]],
    ['Totens', [['totens', 'kiosk', 'Totens'], ['aparencia', 'palette', 'Aparência'], ['portas', 'door', 'Portas'], ['impressao', 'printer', 'Impressão']]],
    ['Vender', [['cardapios', 'menuBook', 'Cardápios'], ['pedidos', 'bell', 'Pedidos e senhas'], ['pagamentos', 'card', 'Pagamentos'], ['comandas', 'ticket', 'Comandas'], ['balanca', 'scale', 'Balança'], ['relatorios', 'chart', 'Relatórios']]],
    ['Empresa', [['lojas', 'store', 'Lojas'], ['usuarios', 'users', 'Usuários'], ['integracoes', 'plug', 'Integrações'], ['plano', 'crown', 'Plano e assinatura']]]
  ],
  pai: { cardapio: 'cardapios', totem: 'totens' },
  nomeAparelho: 'totem',
  nomeAparelhos: 'Totens',
  aparelhos: () => App.db.totens,
  catalogo: {
    pagina: 'cardapios', titulo: 'Cardápios', sub: 'Monte, veja como fica e publique nos totens.', abas: ['cardapios', 'produtos', 'categorias', 'complementos', 'esgotados'],
    aviso: () => App.db.conexoes.pdv ? nota(`Produtos e preços são os mesmos do <b>${MARCA.pdv.nome}</b>. O que mudar aqui muda lá.`) : ''
  },
  planos: [
    { id: 'essencial', nome: 'Essencial', limite: '1 totem', itens: ['1 totem', 'Pedido, pagamento e senha', 'Impressão no aplicativo'] },
    { id: 'completo', nome: 'Completo', limite: '6 totens', itens: ['Até 6 totens', 'Comanda e balança', 'Relatórios de desistência'] },
    { id: 'redes', nome: 'Redes', limite: 'sem limite', itens: ['Totens sem limite', 'Várias empresas', 'Atendimento dedicado'] }
  ],
  conectores: () => {
    const c = App.db.conexoes, P = MARCA.pdv.nome;
    return [{ nome: P, ligado: c.pdv, texto: 'Mesmos produtos, preços e estoque. Os pedidos caem no caixa e na fila de preparo, e a comanda lançada no balcão é paga no totem.', detalhe: c.pdv ? [['Caixas ligados', '5'], ['Produtos em comum', String(App.db.produtos.length)]] : null, botao: botao(c.pdv ? 'Desligar' : 'Ligar o ' + P, 'conexao', 'pdv', c.pdv ? 'sm perigo' : 'sm pri') }];
  }
});
acao('conexao', k => { const c = App.db.conexoes; c[k] = !c[k]; atualizar(); toast(c[k] ? 'Ligado (simulado).' : 'Desligado.'); });
