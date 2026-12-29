/* Dados fictícios do protótipo do Alva Totem. Nada sai deste navegador. */
const APELIDO = 'PEDE'; /* apelido provisório do Alva Totem */
const PONTO = { nome: 'Café Alva Sede', totem: 'Totem 1', igreja: 'Alva Sede' };

const CATS = [
  { id: 'bebidas', nome: 'Bebidas', em: '☕', tom: 'ceu' },
  { id: 'salgados', nome: 'Salgados e lanches', em: '🥪', tom: 'ambar' },
  { id: 'combos', nome: 'Combos', em: '🍔', tom: 'rosado' },
  { id: 'quilo', nome: 'Por quilo', em: '⚖️', tom: 'lima' },
  { id: 'loja', nome: 'Loja', em: '🛍️', tom: 'menta' }
];

/* grupos de escolha no formato mínimo e máximo (o mesmo desenho do Open Delivery) */
const GRUPOS = {
  tamCafe: { nome: 'Tamanho', min: 1, max: 1, preco: 'cheio', ops: [{ id: 'p', nome: 'P (150 ml)', desc: 'Xícara pequena', add: 0 }, { id: 'm', nome: 'M (250 ml)', desc: 'Xícara grande', add: 2 }] },
  tamCam: { nome: 'Tamanho', min: 1, max: 1, ops: [{ id: 'p', nome: 'P', desc: 'Pequena', add: 0 }, { id: 'm', nome: 'M', desc: 'Média', add: 0 }, { id: 'g', nome: 'G', desc: 'Grande', add: 0 }] },
  addX: { nome: 'Adicionais', min: 0, max: 2, rep: true, ops: [{ id: 'bacon', nome: 'Bacon', desc: 'Fatias crocantes', add: 4 }, { id: 'ovo', nome: 'Ovo', desc: 'Frito na chapa', add: 3 }] },
  bebCombo: { nome: 'Escolha a bebida', min: 1, max: 1, ops: [{ id: 'refri', nome: 'Refrigerante lata', desc: 'Lata gelada', add: 0 }, { id: 'suco', nome: 'Suco natural', desc: 'Fruta do dia', add: 3 }] }
};

/* prep: cozinha, balcao ou '' (sai na hora) */
const ITENS = [
  { id: 'cafe', cod: '7890001', nome: 'Café coado', cat: 'bebidas', preco: 5, em: '☕', prep: 'balcao', grupos: ['tamCafe'], desc: 'Coado na hora' },
  { id: 'capp', cod: '7890002', nome: 'Cappuccino', cat: 'bebidas', preco: 10, em: '🥛', prep: 'balcao', desc: 'Café, leite e espuma' },
  { id: 'suco', cod: '7890003', nome: 'Suco natural', cat: 'bebidas', preco: 9, em: '🧃', prep: 'balcao', desc: 'Fruta do dia' },
  { id: 'refri', cod: '7890004', nome: 'Refrigerante lata', cat: 'bebidas', preco: 6, em: '🥤', prep: '', desc: 'Lata gelada' },
  { id: 'agua', cod: '7890005', nome: 'Água', cat: 'bebidas', preco: 4, em: '💧', prep: '', desc: 'Sem gás' },
  { id: 'paoq', cod: '7890006', nome: 'Pão de queijo', cat: 'salgados', preco: 6, em: '🧀', prep: 'balcao', desc: 'Assado no dia' },
  { id: 'coxinha', cod: '7890007', nome: 'Coxinha', cat: 'salgados', preco: 8, em: '🍗', prep: 'balcao', desc: 'De frango' },
  { id: 'xsalada', cod: '7890008', nome: 'X-salada', cat: 'salgados', preco: 18, em: '🍔', prep: 'cozinha', grupos: ['addX'], obs: ['Sem cebola', 'Sem tomate', 'Sem alface', 'Bem passado'], desc: 'Pão, carne, queijo e salada', aPartir: 11 },
  { id: 'combo', cod: '7890009', nome: 'Combo lanche e refri', cat: 'combos', preco: 24, em: '🍟', prep: 'cozinha', grupos: ['addX', 'bebCombo'], obs: ['Sem cebola', 'Sem tomate', 'Bem passado'], combo: true, desc: 'X-salada e uma bebida', aPartir: 11 },
  { id: 'bolo', cod: '7890010', nome: 'Bolo no quilo', cat: 'quilo', preco: 49.9, kg: true, em: '🍰', prep: '', desc: 'Pese na balança' },
  { id: 'comida', cod: '7890011', nome: 'Comida no quilo', cat: 'quilo', preco: 59.9, kg: true, em: '🍽️', prep: '', desc: 'Almoço, das 11h às 15h' },
  { id: 'livro', cod: '7890012', nome: 'Livro devocional', cat: 'loja', preco: 39.9, em: '📖', prep: '', desc: 'Leitura diária' },
  { id: 'camiseta', cod: '7890013', nome: 'Camiseta', cat: 'loja', preco: 55, em: '👕', prep: '', grupos: ['tamCam'], desc: 'Algodão' },
  { id: 'caneca', cod: '7890014', nome: 'Caneca', cat: 'loja', preco: 30, em: '🍵', prep: '', desc: 'Cerâmica' }
];

const CUPONS = { BEMVINDO10: { pct: 10 } };

const AGORA = Date.now();
const min = m => AGORA - m * 60000;

const SEED = () => ({
  seq: 42,
  online: true,
  paper: true,
  fiscal: true,
  manha: false,
  paused: false,
  out: { caneca: 'volta amanhã' },
  orders: [
    { senha: 'A-038', at: min(12), status: 'preparo', origem: 'Caixa', modo: 'aqui', nome: 'Carlos', total: 24, items: [{ n: 'Combo lanche e refri', q: 1, o: 'Refrigerante lata', prep: 'cozinha' }] },
    { senha: 'A-039', at: min(7), status: 'preparo', origem: 'Comanda 027', modo: 'aqui', nome: '', total: 16, items: [{ n: 'Cappuccino', q: 1, o: '', prep: 'balcao' }, { n: 'Pão de queijo', q: 1, o: '', prep: 'balcao' }] },
    { senha: 'A-040', at: min(5), status: 'pronto', origem: 'Totem 1', modo: 'levar', nome: 'Marta', total: 8, items: [{ n: 'Coxinha', q: 1, o: '', prep: 'balcao' }] },
    { senha: 'A-041', at: min(2), status: 'novo', origem: 'Totem 1', modo: 'aqui', nome: 'Davi', total: 22, items: [{ n: 'X-salada', q: 1, o: 'Ovo · Sem cebola', prep: 'cozinha' }] }
  ],
  tabs: {
    '015': { status: 'aberta', pago: 0, items: [
      { u: 'a1', n: 'Cappuccino', v: 10, at: '12:05', de: 'Balcão' },
      { u: 'a2', n: 'Pão de queijo (2)', v: 12, at: '12:05', de: 'Balcão' },
      { u: 'a3', n: 'Comida no quilo · 0,520 kg', v: 31.15, at: '12:31', de: 'Balança' }] },
    '027': { status: 'aberta', pago: 0, items: [
      { u: 'b1', n: 'X-salada com bacon', v: 22, at: '12:12', de: 'Balcão' },
      { u: 'b2', n: 'Suco natural', v: 9, at: '12:12', de: 'Balcão' },
      { u: 'b3', n: 'Bolo no quilo · 0,140 kg', v: 6.99, at: '12:44', de: 'Balança' }] },
    '042': { status: 'paga', pago: 0, items: [], pagaAs: '12:41' },
    '055': { status: 'em_pagamento', por: 'Caixa 1', pago: 0, items: [{ u: 'c1', n: 'Coxinha', v: 8, at: '12:20', de: 'Balcão' }] },
    '066': { status: 'perdida', pago: 0, items: [] },
    '080': { status: 'livre', pago: 0, items: [] }
  },
  exits: { 'S-7310': { tabs: '042', at: '12:41', usado: false } },
  weighs: [
    { at: '12:31', item: 'Comida no quilo', kg: 0.52, total: 31.15, dest: 'Comanda 015' },
    { at: '12:44', item: 'Bolo no quilo', kg: 0.14, total: 6.99, dest: 'Comanda 027' }
  ],
  sales: [
    { id: 'A-040', at: '12:48', total: 8, forma: 'Cartão', fiscal: 'ok', status: 'paga' },
    { id: 'A-041', at: '12:51', total: 22, forma: 'Pix', fiscal: 'pendente', status: 'paga' }
  ],
  alerts: [],
  pend: [{ cod: 'P-204', txt: 'Pix de R$ 18,00 caiu depois do tempo. Devolver ao cliente.', at: '11:58' }],
  logs: [],
  checks: [],
  printers: [
    { id: 'p-usb80', key: 'usb80', name: 'Térmica 80 mm do totem', conn: 'USB', target: 'USB001', width: '80', cut: true, sensor: true, kinds: ['senha', 'comprovante'], paused: false, state: 'ready', tested: '08:02' },
    { id: 'p-net80', key: 'net80', name: 'Térmica da cozinha', conn: 'Rede', target: '192.168.0.50:9100', width: '80', cut: true, sensor: true, kinds: ['cozinha'], paused: false, state: 'ready', tested: '08:04' }
  ],
  jobs: [
    { id: 'j3', kind: 'senha', title: 'Senha A-041', lines: ['Café Alva Sede', 'Senha A-041', 'Comer aqui', '-', ['1x X-salada', '']], origin: 'Totem 1', printerId: 'p-usb80', status: 'printed', at: '12:51', tries: 1, retryAt: 0, until: 0, attempts: [{ at: '12:51', ok: true, printer: 'Térmica 80 mm do totem', why: '' }] },
    { id: 'j2', kind: 'cozinha', title: 'Cozinha A-038', lines: ['COZINHA', 'Senha A-038 · Carlos', '-', '1x Combo lanche e refri'], origin: 'Totem 1', printerId: 'p-net80', status: 'failed', at: '12:40', tries: 3, retryAt: 0, until: 0, attempts: [{ at: '12:40', ok: false, printer: 'Térmica da cozinha', why: 'Desligada ou sem cabo' }] },
    { id: 'j1', kind: 'comprovante', title: 'Comprovante A-040', lines: ['Café Alva Sede', 'Senha A-040', '-', ['1x Coxinha', 'R$ 8,00'], '-', ['Total', 'R$ 8,00']], origin: 'Totem 1', printerId: 'p-usb80', status: 'printed', at: '12:48', tries: 1, retryAt: 0, until: 0, attempts: [{ at: '12:48', ok: true, printer: 'Térmica 80 mm do totem', why: '' }] }
  ],
  cfg: {
    doors: { pedir: true, comanda: true, pesar: true, ler: true, lancar: false },
    cats: { bebidas: true, salgados: true, combos: true, quilo: true, loja: true },
    destaque: { combo: true, capp: true },
    idle: 60, pin: '1234',
    machine: 'nuvem', term: 'Point 0231',
    scaleModel: 'Balcão 15 kg (serial)', port: 'COM3', tare: 0.38, minKg: 0.1, ceil: 44.9, cap: 15,
    reader: true,
    nomePainel: false, banner: true
  }
});

const TERMINAIS = [
  { id: 'Point 0231', uso: '' },
  { id: 'Point 0198', uso: 'Caixa 1' },
  { id: 'Point 0442', uso: '' }
];
const BALANCAS = ['Balcão 15 kg (serial)', 'Balcão 30 kg (USB)', 'Nenhuma'];
