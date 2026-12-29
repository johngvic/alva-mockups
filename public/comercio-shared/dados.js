/* Dados fictícios comuns aos dois webs. Nada sai deste navegador. */
const EMOJIS = ['☕', '🥛', '🧃', '🥤', '💧', '🧀', '🍗', '🍔', '🍟', '🍰', '🍽️', '🍪', '🍨', '🥪', '🥗', '🍵', '👕', '🛍️'];
const TONS = ['ambar', 'rosado', 'ceu', 'lima', 'menta'];

function cardapio0(id, nome, canais, cats, x) {
  const c = Object.assign({ id, nome, canais, dias: [0, 1, 2, 3, 4, 5, 6], diaTodo: true, de: '08:00', ate: '18:00', cats: cats.map(([cat, its]) => ({ cat, itens: its.map(p => ({ id: p, preco: null })) })), pub: null, hist: [] }, x || {});
  c.pub = { v: 1, em: Date.now() - 3 * 864e5, por: 'Marina Alves', retrato: null };
  c.hist = [{ v: 1, em: c.pub.em, por: c.pub.por, txt: 'Primeira publicação' }];
  return c;
}

/* modelos de impressão: definidos aqui na web, baixados pelos aparelhos */
const MODELOS0 = () => ({
  cupom: { papel: '80', titulo: '{{empresa}}', rodape: 'Obrigado pela preferência!', logo: true, cnpj: true, cliente: true, copias: 1 },
  senha: { papel: '80', titulo: 'Sua senha', rodape: 'Acompanhe no painel.', logo: true, itens: true, qr: true, copias: 1 },
  cozinha: { papel: '80', titulo: 'PEDIDO', rodape: '', grande: true, obs: true, precos: false, copias: 1 },
  etiqueta: { papel: '60x30', titulo: '{{produto}}', rodape: '{{loja}}', codigo: true, preco: true, validade: false, copias: 1 }
});

const semearComum = () => {
  const P = (id, cod, nome, cat, preco, em, x) => Object.assign({ id, cod, nome, cat, preco, em, kg: false, prep: '', grupos: [], combo: false, desc: '', estoque: null, minimo: 0, ativo: true, acabou: null, ncm: '2106.90.90', cfop: '5102', foto: '' }, x || {});
  return {
    logado: false, tema: 'dia', lojaSel: '',
    conta: { nome: 'Marina Alves', email: 'marina@cafeaurora.example' },
    empresa: { nome: 'Café Aurora', razao: 'Café Aurora Alimentos Ltda', cnpj: '00.000.000/0001-00', ramo: 'Cafeteria' },
    lojas: [
      { id: 'centro', nome: 'Loja Centro', cidade: 'Campinas', endereco: 'Rua das Flores, 120', horario: 'Seg a sáb, 8h às 19h', ativa: true },
      { id: 'shop', nome: 'Loja Shopping', cidade: 'Campinas', endereco: 'Shopping do Vale, piso 2', horario: 'Todos os dias, 10h às 22h', ativa: true },
      { id: 'estacao', nome: 'Quiosque Estação', cidade: 'Jundiaí', endereco: 'Estação Central', horario: 'Seg a sex, 7h às 18h', ativa: true }
    ],
    usuarios: [
      { id: 'u1', nome: 'Marina Alves', email: 'marina@cafeaurora.example', lojas: ['centro', 'shop', 'estacao'], ativo: true, pin: true, ultimo: Date.now() - 6e5 },
      { id: 'u2', nome: 'Diego Ramos', email: 'diego@cafeaurora.example', lojas: ['centro'], ativo: true, pin: true, ultimo: Date.now() - 36e5 },
      { id: 'u3', nome: 'Bianca Souza', email: 'bianca@cafeaurora.example', lojas: ['shop'], ativo: true, pin: true, ultimo: Date.now() - 9e7 },
      { id: 'u4', nome: 'Rafael Lima', email: 'rafael@cafeaurora.example', lojas: ['estacao'], ativo: false, pin: false, ultimo: Date.now() - 2e9 }
    ],
    categorias: [
      { id: 'cafes', nome: 'Cafés', em: '☕', tom: 'ambar' },
      { id: 'salgados', nome: 'Salgados', em: '🧀', tom: 'rosado' },
      { id: 'lanches', nome: 'Lanches', em: '🍔', tom: 'lima' },
      { id: 'bebidas', nome: 'Bebidas', em: '🥤', tom: 'ceu' },
      { id: 'quilo', nome: 'Por quilo', em: '⚖️', tom: 'menta' },
      { id: 'loja', nome: 'Presentes', em: '🛍️', tom: 'ceu' }
    ],
    grupos: [
      { id: 'tam', nome: 'Tamanho', min: 1, max: 1, ops: [{ nome: 'P (150 ml)', add: 0 }, { nome: 'M (250 ml)', add: 2 }] },
      { id: 'adic', nome: 'Adicionais', min: 0, max: 2, ops: [{ nome: 'Bacon', add: 4 }, { nome: 'Ovo', add: 3 }] },
      { id: 'beb', nome: 'Escolha a bebida', min: 1, max: 1, ops: [{ nome: 'Refrigerante lata', add: 0 }, { nome: 'Suco natural', add: 3 }] },
      { id: 'camisa', nome: 'Tamanho da camiseta', min: 1, max: 1, ops: [{ nome: 'P', add: 0 }, { nome: 'M', add: 0 }, { nome: 'G', add: 0 }] }
    ],
    produtos: [
      P('cafe', '7890001', 'Café coado', 'cafes', 5, '☕', { prep: 'Balcão', grupos: ['tam'], desc: 'Coado na hora' }),
      P('capp', '7890002', 'Cappuccino', 'cafes', 10, '🥛', { prep: 'Balcão', desc: 'Café, leite e espuma' }),
      P('paoq', '7890006', 'Pão de queijo', 'salgados', 6, '🧀', { prep: 'Balcão', estoque: 34, minimo: 20 }),
      P('coxinha', '7890007', 'Coxinha', 'salgados', 8, '🍗', { prep: 'Balcão', estoque: 9, minimo: 12 }),
      P('xsalada', '7890008', 'X-salada', 'lanches', 18, '🍔', { prep: 'Cozinha', grupos: ['adic'], desc: 'Pão, carne, queijo e salada' }),
      P('combo', '7890009', 'Combo lanche e refri', 'lanches', 24, '🍟', { prep: 'Cozinha', grupos: ['adic', 'beb'], combo: true, desc: 'X-salada e uma bebida' }),
      P('suco', '7890003', 'Suco natural', 'bebidas', 9, '🧃', { prep: 'Balcão' }),
      P('refri', '7890004', 'Refrigerante lata', 'bebidas', 6, '🥤', { estoque: 72, minimo: 24, ncm: '2202.10.00' }),
      P('agua', '7890005', 'Água', 'bebidas', 4, '💧', { estoque: 0, minimo: 24, ncm: '2201.10.00' }),
      P('bolo', '7890010', 'Bolo no quilo', 'quilo', 49.9, '🍰', { kg: true }),
      P('comida', '7890011', 'Comida no quilo', 'quilo', 59.9, '🍽️', { kg: true, desc: 'Almoço, das 11h às 15h' }),
      P('caneca', '7890014', 'Caneca', 'loja', 30, '🍵', { estoque: 18, minimo: 6, ncm: '6912.00.00' }),
      P('camiseta', '7890013', 'Camiseta', 'loja', 55, '👕', { grupos: ['camisa'], estoque: 5, minimo: 8, ncm: '6109.10.00' })
    ],
    cardapios: [
      cardapio0('c1', 'Cardápio do dia', ['totem', 'caixa', 'celular'], [['cafes', ['cafe', 'capp']], ['salgados', ['paoq', 'coxinha']], ['lanches', ['xsalada', 'combo']], ['bebidas', ['suco', 'refri', 'agua']], ['quilo', ['bolo']]]),
      cardapio0('c2', 'Almoço', ['totem', 'caixa'], [['quilo', ['comida']], ['bebidas', ['suco', 'refri', 'agua']]], { diaTodo: false, de: '11:00', ate: '15:00', dias: [1, 2, 3, 4, 5] })],
    modelos: MODELOS0(),
    alva: { ligado: true, ultima: Date.now() - 4 * 6e4, envia: { vendas: true, financeiro: true, produtos: true, pessoas: false }, pendentes: 0 },
    plano: { atual: 'completo', ciclo: 'Mensal' }
  };
};

/* gerador com semente: os mesmos números a cada dia */
const sorteio = semente => () => { semente = (semente * 48271) % 2147483647; return semente / 2147483647; };
/* vendas de exemplo dos últimos 30 dias */
function vendasExemplo(db, aparelhos, semente) {
  const rnd = sorteio(semente), pick = l => l[Math.floor(rnd() * l.length)];
  const lista = [], agora = Date.now(), vendaveis = db.produtos.filter(p => p.ativo);
  for (let d = 29; d >= 0; d--) {
    const base = new Date(); base.setHours(8, 0, 0, 0); base.setDate(base.getDate() - d);
    const doDia = [];
    aparelhos.forEach(ap => {
      const n = 4 + Math.floor(rnd() * 8);
      for (let i = 0; i < n; i++) {
        const ts = d ? base.getTime() + Math.floor(rnd() * 11 * 36e5) : agora - Math.floor(rnd() * 5 * 36e5);
        const itens = [];
        for (let k = 0, q = 1 + Math.floor(rnd() * 3); k < q; k++) {
          const p = pick(vendaveis);
          const qt = p.kg ? r2(0.2 + rnd() * 0.5) : 1 + (rnd() > 0.85 ? 1 : 0);
          itens.push({ id: p.id, nome: p.nome, q: qt, kg: p.kg, total: r2(p.preco * qt) });
        }
        const formas = ap.totem ? ['Pix', 'Débito', 'Crédito', 'Crédito'] : ['Dinheiro', 'Pix', 'Pix', 'Débito', 'Crédito'];
        doDia.push({ ts, loja: ap.loja, aparelho: ap.id, itens, total: soma(itens, x => x.total), forma: pick(formas), status: 'paga', motivo: '', nf: 'emitida' });
      }
    });
    doDia.sort((a, b) => a.ts - b.ts).forEach(v => lista.push(v));
  }
  lista.forEach((v, i) => { v.id = 'v' + i; v.num = 1000 + i; });
  return lista.reverse();
}

/* ---------- contas dos relatórios ---------- */
const inicioDe = dias => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (dias - 1)); return d.getTime(); };
const noPeriodo = (l, dias) => l.filter(v => v.ts >= inicioDe(dias));
const validas = l => l.filter(v => v.status !== 'cancelada');
const somaV = l => soma(validas(l), v => v.total - (v.devolvido || 0));
const agrupa = (l, f) => l.reduce((m, x) => { const k = f(x); (m[k] || (m[k] = [])).push(x); return m; }, {});
const porDia = (l, dias) => Array.from({ length: dias }, (_, i) => { const t = inicioDe(dias - i), k = new Date(t).toDateString(); return [dias > 10 && i % 5 ? '&nbsp;' : dia(t), somaV(l.filter(v => new Date(v.ts).toDateString() === k))]; });
const porHora = l => { const m = agrupa(validas(l), v => new Date(v.ts).getHours()); return Object.keys(m).sort((a, b) => a - b).map(h => [h + 'h', somaV(m[h])]); };
const porForma = l => Object.entries(agrupa(validas(l), v => v.forma)).map(([k, x]) => [k, somaV(x)]).sort((a, b) => b[1] - a[1]);
const porProduto = l => Object.entries(agrupa(validas(l).flatMap(v => v.itens), i => i.nome)).map(([n, x]) => ({ nome: n, q: soma(x, i => i.q), kg: x[0].kg, total: soma(x, i => i.total) })).sort((a, b) => b.total - a.total);
const PERIODOS = [['1', 'Hoje'], ['7', '7 dias'], ['30', '30 dias']];
