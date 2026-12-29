/* Dados fictícios do web do PDV. */
function pdvSemear() {
  const db = semearComum();
  const T = (id, nome, loja, modo, online, versao) => ({ id, nome, loja, modo, online, versao, visto: Date.now() - (online ? 6e4 : 5 * 36e5), computador: 'CAIXA-' + id.toUpperCase() });
  db.terminais = [T('t1', 'Caixa 1', 'centro', 'completo', true, '2.0.1'), T('t2', 'Caixa 2', 'centro', 'completo', true, '2.0.1'), T('t3', 'Caixa Shopping', 'shop', 'completo', true, '2.0.0'), T('t4', 'Caixa Quiosque', 'estacao', 'completo', false, '2.0.0'), T('t5', 'Balcão de preparo', 'centro', 'impressao', true, '2.0.1')];
  db.impressoras = [
    novaImp('t1', 'EPSON TM-T20X', 'Driver', 'USB001', '80', ['cupom', 'senha']),
    novaImp('t2', 'Bematech MP-4200', 'Driver', 'USB002', '80', ['cupom', 'senha']),
    novaImp('t3', 'EPSON TM-T20X', 'Driver', 'USB001', '80', ['cupom', 'senha']),
    novaImp('t3', 'Zebra de etiquetas', 'Driver', 'USB003', '60x30', ['etiqueta']),
    novaImp('t4', 'Térmica 58 mm', 'Driver', 'USB001', '58', ['cupom'], 'desligada'),
    novaImp('t5', 'Elgin i9 (cozinha)', 'Rede', '192.168.0.50:9100', '80', ['cozinha'], 'sem-papel')
  ];
  const M = (id, nome, tipo, adq, codigo, loja, uso) => ({ id, nome, tipo, adq, codigo, loja, uso, ativa: true });
  db.maquininhas = [M('m1', 'Point do caixa 1', 'nuvem', 'Mercado Pago', 'N950-123456', 'centro', 't1'), M('m2', 'Stone do caixa 2', 'solta', 'Stone', '', 'centro', 't2'), M('m3', 'Point do shopping', 'nuvem', 'Mercado Pago', 'N950-987654', 'shop', 't3'), M('m4', 'Pinpad reserva', 'tef', 'Cielo', '', 'estacao', '')];
  db.formas = { dinheiro: true, pix: true, debito: true, credito: true, parcelas: '3', pixChave: 'pix@cafeaurora.example' };
  db.balancas = [{ id: 'b1', nome: 'Balcão 15 kg', aparelho: 't1', porta: 'COM3', estado: 'ok' }, { id: 'b2', nome: 'Balcão 30 kg', aparelho: 't3', porta: 'USB', estado: 'ok' }];
  db.perifericos = [{ id: 'x1', tipo: 'Leitor', nome: 'Leitor de código', aparelho: 't1', estado: 'ok' }, { id: 'x2', tipo: 'Gaveta', nome: 'Gaveta de dinheiro', aparelho: 't1', estado: 'ok' }, { id: 'x3', tipo: 'Leitor', nome: 'Leitor de código', aparelho: 't3', estado: 'ok' }, { id: 'x4', tipo: 'Gaveta', nome: 'Gaveta de dinheiro', aparelho: 't4', estado: 'sem' }];
  db.fiscal = { emite: true, ambiente: 'Testes', serie: '1', csc: true, validade: Date.now() + 41 * 864e5 };
  db.ajustes = { descMax: 10, difMax: 5, bloqueio: 15, semEstoque: true, cpf: true, comandas: true, cmdDe: 1, cmdAte: 200, bloqueadas: ['066'] };
  db.conexoes = { totem: true, contabil: false };
  return db;
}
/* o que depende do dia: vendas, caixas, estoque e fila de impressão */
function pdvMovimentos(db) {
  const caixas = db.terminais.filter(t => t.modo === 'completo'), agora = Date.now();
  const vendas = vendasExemplo(db, caixas.map(t => ({ id: t.id, loja: t.loja })), 20261228);
  const ops = { t1: 'Diego Ramos', t2: 'Marina Alves', t3: 'Bianca Souza', t4: 'Rafael Lima' };
  vendas.forEach(v => { v.operador = ops[v.aparelho]; });
  const marca = (i, o) => Object.assign(vendas[i], o);
  marca(3, { nf: 'pendente' }); marca(6, { nf: 'erro' });
  marca(9, { status: 'cancelada', nf: 'cancelada', motivo: 'Cliente desistiu', cancelEm: vendas[9].ts + 4 * 6e4, cancelPor: 'Marina Alves' });
  marca(31, { status: 'cancelada', nf: 'cancelada', motivo: 'Item lançado em duplicidade', cancelEm: vendas[31].ts + 2 * 6e4, cancelPor: 'Diego Ramos' });
  const d = vendas[18], it = d.itens[0];
  Object.assign(d, { status: 'devolvida', devolvido: it.total, devItens: it.nome, motivo: 'Produto com defeito', devEm: d.ts + 36e5 });
  if (d.itens.length > 1) d.status = 'parcial';

  const abertos = [{ id: 'cx1', aparelho: 't1', loja: 'centro', op: 'Diego Ramos', em: agora - 6 * 36e5, fundo: 100 }, { id: 'cx2', aparelho: 't3', loja: 'shop', op: 'Bianca Souza', em: agora - 5 * 36e5, fundo: 150 }];
  const movCaixa = [{ ts: agora - 2 * 36e5, aparelho: 't1', tipo: 'Sangria', v: 120, motivo: 'Excesso na gaveta', por: 'Diego Ramos' }, { ts: agora - 4 * 36e5, aparelho: 't3', tipo: 'Suprimento', v: 50, motivo: 'Falta de troco', por: 'Bianca Souza' }];
  const fechamentos = [];
  for (let k = 1; k <= 8; k++) caixas.slice(0, 3).forEach((t, i) => {
    const ini = new Date(); ini.setHours(19, 5 + i * 7, 0, 0); ini.setDate(ini.getDate() - k);
    const dinheiro = soma(vendas.filter(v => v.aparelho === t.id && v.forma === 'Dinheiro' && v.status !== 'cancelada' && new Date(v.ts).toDateString() === ini.toDateString()), v => v.total);
    const san = dinheiro > 60 ? Math.floor(dinheiro / 50) * 50 : 0, esp = r2(100 + dinheiro - san);
    const dif = (k * 3 + i) % 11 === 0 ? -5 : (k + i * 2) % 9 === 0 ? 8.5 : 0;
    fechamentos.push({ id: 'f' + k + '-' + t.id, ts: ini.getTime(), aparelho: t.id, loja: t.loja, op: ops[t.id], fundo: 100, dinheiro, sup: 0, san, esperado: esp, contado: r2(esp + dif), dif, motivo: dif < 0 ? 'Troco dado a mais' : dif > 0 ? 'Cliente não quis o troco' : '', conferido: Math.abs(dif) <= db.ajustes.difMax });
  });
  const estoqueMov = [
    { ts: agora - 3 * 36e5, prod: 'paoq', tipo: 'Entrada', q: 40, motivo: 'Produção da manhã', por: 'Diego Ramos' },
    { ts: agora - 26 * 36e5, prod: 'refri', tipo: 'Entrada', q: 48, motivo: 'Compra', por: 'Marina Alves' },
    { ts: agora - 28 * 36e5, prod: 'coxinha', tipo: 'Ajuste', q: -3, motivo: 'Perda', por: 'Marina Alves' },
    { ts: agora - 50 * 36e5, prod: 'camiseta', tipo: 'Saída', q: -2, motivo: 'Uso da equipe', por: 'Marina Alves' }
  ];
  return { vendas, abertos, movCaixa, fechamentos, estoqueMov, trabalhos: trabalhosExemplo(db, 77) };
}
