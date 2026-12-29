/* Dados fictícios do web do totem. */
function totemSemear() {
  const db = semearComum();
  const T = (id, nome, loja, online, versao, portas) => ({ id, nome, loja, online, versao, portas, pausado: false, visto: Date.now() - (online ? 6e4 : 3 * 36e5), computador: 'TOTEM-' + id.toUpperCase(), cardapio: 'c1', catsOcultas: [], destaques: ['combo', 'capp'] });
  db.totens = [
    T('tt1', 'Totem da entrada', 'centro', true, '1.0.0', { comprar: true, comanda: true, balanca: true }),
    T('tt2', 'Totem do salão', 'centro', true, '1.0.0', { comprar: true, comanda: true, balanca: false }),
    T('tt3', 'Totem do shopping', 'shop', true, '1.0.0', { comprar: true, comanda: false, balanca: false }),
    T('tt4', 'Totem da estação', 'estacao', false, '0.9.4', { comprar: true, comanda: false, balanca: false })
  ];
  db.impressoras = [
    novaImp('tt1', 'Térmica embutida 80 mm', 'Driver', 'USB001', '80', ['cupom', 'senha']),
    novaImp('tt1', 'Elgin i9 (cozinha)', 'Rede', '192.168.0.50:9100', '80', ['cozinha']),
    novaImp('tt2', 'Térmica embutida 80 mm', 'Driver', 'USB001', '80', ['cupom', 'senha'], 'sem-papel'),
    novaImp('tt3', 'Térmica embutida 80 mm', 'Driver', 'USB001', '80', ['cupom', 'senha']),
    novaImp('tt4', 'Térmica 58 mm', 'Driver', 'USB001', '58', ['cupom', 'senha'], 'desligada')
  ];
  const M = (id, nome, loja, uso, codigo) => ({ id, nome, tipo: 'nuvem', adq: 'Mercado Pago', codigo, loja, uso, ativa: true });
  db.maquininhas = [M('m1', 'Point da entrada', 'centro', 'tt1', 'N950-200111'), M('m2', 'Point do salão', 'centro', 'tt2', 'N950-200222'), M('m3', 'Point do shopping', 'shop', 'tt3', 'N950-200333'), M('m4', 'Point reserva', 'estacao', '', 'N950-200444')];
  db.balancas = [{ id: 'b1', nome: 'Balcão 15 kg', aparelho: 'tt1', porta: 'COM3', tara: 0.38, minimo: 0.1, estado: 'ok' }];
  db.aparencia = Object.assign({}, APARENCIA0);
  db.aparRasc = null;
  db.comprar = { comerLevar: true, cpf: true, nome: true, sugestao: true };
  db.comandaCfg = { de: 1, ate: 200, dividir: true, saida: true, lancar: false, soltaMin: '5' };
  db.balCfg = { destino: 'ambos', bebida: true };
  db.senhaCfg = { prefixo: 'A', inicio: 1, zera: true, nomePainel: false, som: true };
  db.pag = { cartao: true, pix: true, noCaixa: true, pixMin: '3' };
  db.bloqueadas = [{ n: '066', motivo: 'Cliente perdeu', em: Date.now() - 2 * 864e5 }];
  db.conexoes = { pdv: true };
  return db;
}
function totemMovimentos(db) {
  const agora = Date.now(), min = m => agora - m * 6e4;
  const vendas = vendasExemplo(db, db.totens.filter(t => t.online).map(t => ({ id: t.id, loja: t.loja, totem: true })), 31415);
  const hoje = vendas.filter(v => new Date(v.ts).toDateString() === new Date().toDateString());
  const nomes = ['Davi', 'Marta', 'Carlos', '', 'Lia', '', 'Bruno', 'Sofia'];
  const pedidos = hoje.slice().reverse().map((v, i, l) => ({ id: 'o' + i, senha: db.senhaCfg.prefixo + '-' + pad(i + db.senhaCfg.inicio, 3), ts: v.ts, totem: v.aparelho, loja: v.loja, modo: i % 3 ? 'aqui' : 'levar', nome: nomes[i % nomes.length], itens: v.itens, total: v.total, status: i >= l.length - 2 ? 'novo' : i >= l.length - 5 ? 'preparo' : i >= l.length - 7 ? 'pronto' : 'entregue', minutos: 4 + (i * 3) % 9 })).reverse();
  const comandas = [
    { n: '015', loja: 'centro', desde: min(48), estado: 'aberta', itens: [['Cappuccino', 10], ['Pão de queijo (2)', 12], ['Comida no quilo · 0,520 kg', 31.15]] },
    { n: '027', loja: 'centro', desde: min(36), estado: 'aberta', itens: [['X-salada com bacon', 22], ['Suco natural', 9], ['Bolo no quilo · 0,140 kg', 6.99]] },
    { n: '055', loja: 'centro', desde: min(21), estado: 'pagando', itens: [['Coxinha', 8]] },
    { n: '102', loja: 'shop', desde: min(12), estado: 'aberta', itens: [['Café coado', 5], ['Coxinha', 8]] }
  ];
  const itemKg = ['Comida no quilo', 'Bolo no quilo'], precoKg = [59.9, 49.9], pesagens = [];
  for (let i = 0; i < 14; i++) { const k = i % 3 === 2 ? 1 : 0, kg = r2(0.18 + (i * 67 % 520) / 1000); pesagens.push({ id: 'w' + i, ts: min(15 + i * 47), totem: 'tt1', loja: 'centro', item: itemKg[k], kg, total: r2(kg * precoKg[k]), destino: i % 4 === 1 ? 'Pago no totem' : 'Comanda ' + pad(1 + i * 7 % 90, 3) }); }
  const passos = ['Conferir o pedido', 'Pagar', 'Cardápio', 'Pagar', 'Ler a comanda'], porques = ['Parado sem resposta', 'Cartão recusado', 'Cancelado pelo cliente', 'Pix não chegou no tempo', 'Comanda já paga'];
  const ativos = db.totens.filter(t => t.online);
  const naoConcluidos = Array.from({ length: 16 }, (_, i) => { const t = ativos[i % ativos.length]; return { ts: min(30 + i * 610), totem: t.id, loja: t.loja, passo: passos[i % 5], porque: porques[i % 5], valor: (1 + i % 3) * (i % 2 ? 8 : 11.5) }; });
  const pendencias = [
    { id: 'p1', ts: min(95), totem: 'tt1', loja: 'centro', valor: 18, txt: 'Pix caiu depois do tempo. Devolver ao cliente.' },
    { id: 'p2', ts: min(1500), totem: 'tt3', loja: 'shop', valor: 24, txt: 'Maquininha sem resposta. Conferir se cobrou.' }
  ];
  const registro = [];
  db.totens.forEach((t, i) => { registro.push({ totem: t.id, ts: min(200 + i), txt: 'Aplicativo iniciado' }, { totem: t.id, ts: min(190 + i), txt: 'Cardápio atualizado' }); });
  registro.push({ totem: 'tt2', ts: min(14), txt: 'Impressora sem papel' }, { totem: 'tt2', ts: min(11), txt: 'Cliente chamou o atendente: sem papel' }, { totem: 'tt4', ts: min(180), txt: 'Perdeu a conexão' }, { totem: 'tt1', ts: min(95), txt: 'Pix pago depois do tempo' });
  return { vendas, pedidos, comandas, pesagens, naoConcluidos, pendencias, registro, comandasPagas: 23, trabalhos: trabalhosExemplo(db, 99) };
}
