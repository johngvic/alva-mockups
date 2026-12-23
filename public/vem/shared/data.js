/* VEM · dados fictícios compartilhados pelo app e pela web do produto de inscrições.
   Eventos das igrejas (origem "alva") chegam do Alva; eventos de empresas (origem "vem") nascem aqui.
   Cobrança e taxa de serviço vêm da política de cobrança da plataforma VEM (valores de exemplo). */

export const TODAY = '2026-10-17';
export const money = v => 'R$ ' + (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const moneyS = v => (+v || 0) ? 'R$ ' + (+v).toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(+v) ? 0 : 2, maximumFractionDigits: 2 }) : 'Grátis';
export const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dt = s => new Date(s + 'T12:00:00');
export const dayLabel = s => { const d = dt(s); return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`; };
export const dShort = s => { const d = dt(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const dBR = s => s ? s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
export const diffDays = (a, b) => Math.round((dt(a) - dt(b)) / 864e5);
export const addDays = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const whenOf = e => e.d2 && e.d2 !== e.d ? `${dShort(e.d)} a ${dShort(e.d2)}` : dayLabel(e.d);

/* ---------- organizadores ---------- */
export const ORGS = [
  /* organizador = organização do Alva (com várias igrejas e seus administradores) ou empresa/pessoa de fora. origin: 'alva' (criada no 1º evento enviado, aprovada automaticamente) ou 'fora' (aprovada pela plataforma) */
  { id: 'o1', n: 'Rede Alva Brasil', kind: 'alva', via: 'alva', origin: 'alva', since: '2026-03-02', city: 'São Paulo', uf: 'SP', doc: 'CNPJ 12.345.678/0001-90', owner: 'Rafael Pereira', email: 'financeiro@alvasede.org', fee: { mode: 'pct', pct: 3, fix: 0, why: 'Organização cliente do Alva' } },
  { id: 'o5', n: 'Comunidade Vida Nova', kind: 'alva', via: 'alva', origin: 'alva', since: '2026-10-16', city: 'Guarulhos', uf: 'SP', doc: 'CNPJ 23.456.789/0001-01', owner: 'Beatriz Cardoso', email: 'beatriz@vidanova.org', fee: null },
  { id: 'o3', n: 'Studio Vida Eventos', kind: 'empresa', via: 'vem', origin: 'fora', city: 'São Paulo', uf: 'SP', doc: 'CNPJ 45.678.901/0001-23', owner: 'Marina Duarte', email: 'marina@studiovida.com.br', recv: 'ativa', fee: null },
  { id: 'o4', n: 'Conecta Treinamentos', kind: 'empresa', via: 'vem', origin: 'fora', city: 'Campinas', uf: 'SP', doc: 'CNPJ 56.789.012/0001-34', owner: 'Bruno Tavares', email: 'bruno@conecta.com.br', recv: 'ativa', fee: null },
];
export const orgOf = id => ORGS.find(o => o.id === id);
export const ORIGIN = { alva: 'Alva (criada no 1º evento, aprovada automaticamente)', fora: 'De fora (aprovada pela plataforma)' };

/* igrejas das organizações do Alva. A organização NÃO recebe: cada igreja tem a sua conta de recebimento no provedor.
   O VEM cobra tudo na conta dele, separa a taxa e envia o restante por split para a carteira da conta no provedor da igreja. O depósito e o saque são da igreja, no provedor dela.
   recv: 'ativa' (carteira vinculada) · 'aguardando' (a igreja ainda não informou a conta no provedor: o evento aprovado fica em "Vendas em breve") */
export const CHURCHES = [
  { id: 'c1', org: 'o1', n: 'Alva Sede', city: 'São Paulo', uf: 'SP', doc: 'CNPJ 12.345.678/0001-90', recv: 'ativa' },
  { id: 'c2', org: 'o1', n: 'Alva Norte', city: 'São Paulo', uf: 'SP', doc: 'CNPJ 12.345.678/0002-71', recv: 'ativa' },
  { id: 'c3', org: 'o5', n: 'Vida Nova Centro', city: 'Guarulhos', uf: 'SP', doc: 'CNPJ 23.456.789/0001-01', recv: 'ativa' },
  { id: 'c4', org: 'o5', n: 'Vida Nova Jardim', city: 'Guarulhos', uf: 'SP', doc: 'CNPJ 23.456.789/0002-82', recv: 'aguardando' },
];
export const churchOf = id => CHURCHES.find(c => c.id === id);
export const churchesOf = orgId => CHURCHES.filter(c => c.org === orgId);
export const RECV = { ativa: ['pago', 'Carteira vinculada'], aguardando: ['pendente', 'Aguardando carteira'] };
/* administradores de cada igreja: vêm do Alva e viram os líderes dos eventos da igreja (somente leitura no VEM) */
export const CH_ADMINS = {
  c1: [{ n: 'Rafael Pereira', e: 'financeiro@alvasede.org', role: 'Administrador da igreja' }, { n: 'Larissa Pires', e: 'larissa@alvasede.org', role: 'Administradora da igreja' }],
  c2: [{ n: 'Ana Clara Lima', e: 'norte@alva.org', role: 'Administradora da igreja' }],
  c3: [{ n: 'Beatriz Cardoso', e: 'beatriz@vidanova.org', role: 'Administradora da igreja' }],
  c4: [{ n: 'Tomás Furtado', e: 'tomas@vidanova.org', role: 'Administrador da igreja' }],
};

/* formas de pagamento aceitas. A cobrança do VEM é só a taxa de serviço (política da plataforma, abaixo). */
export const PAY = {
  pix: { n: 'Pix', settle: 'confirma na hora' },
  cartao: { n: 'Cartão', settle: 'parcelamento conforme o provedor' },
};
/* política de cobrança da plataforma: duas taxas padrão, uma para organização vinda do Alva (menor) e outra para organizador de fora (maior).
   Cada uma é taxa fixa por ingresso, percentual, ou as duas somadas. A taxa de um organizador pode ser ajustada (org.fee). */
export const POLICY = { alva: { mode: 'both', pct: 4, fix: 1 }, fora: { mode: 'both', pct: 8, fix: 2 } };
export const POLICY_N = { alva: 'Organização vinda do Alva', fora: 'Organizador de fora' };
export const polKey = org => org && org.origin === 'alva' ? 'alva' : 'fora';
export const MODES = { pct: 'Percentual', fix: 'Fixa por ingresso', both: 'Percentual + fixa' };
export const ruleOf = org => (org && org.fee) || POLICY[polKey(org)];
export const ruleTxt = r => { const p = (r.pct || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%', f = money(r.fix || 0); return r.mode === 'pct' ? p : r.mode === 'fix' ? f + ' por ingresso' : p + ' + ' + f; };
export const feeCalc = (r, amount) => { const a = +amount || 0; if (a <= 0) return 0; return Math.round(((r.mode !== 'fix' ? a * (r.pct || 0) / 100 : 0) + (r.mode !== 'pct' ? (r.fix || 0) : 0)) * 100) / 100; };
export const refundTxt = e => e.refund === 0 ? 'Sem reembolso depois da compra.' : `Reembolso integral até ${e.refund || 7} dias antes do evento. Depois disso, só a critério do organizador.`;
export const CATS = ['Conferência', 'Retiro', 'Congresso', 'Curso', 'Show', 'Encontro', 'Outro'];
export const CATG = { Conferência: 'ceu', Retiro: 'lima', Congresso: 'damasco', Curso: 'menta', Show: 'rosado', Encontro: 'salvia', Outro: 'ceu' };

/* ---------- eventos ---------- */
const T = (id, n, desc, price, o = {}) => ({ id, n, desc, price, cap: 0, incl: [], per: [], off: false, ...o });
const I = (id, n, price, p = '') => ({ id, n, price, p, off: false });
export const EVENTS = [
  { id: 'e1', org: 'o1', church: 'c1', origin: 'alva', t: 'Retiro de Jovens 2026', cat: 'Retiro', city: 'Mairiporã', uf: 'SP', venue: 'Chácara Alva', d: '2026-10-17', d2: '2026-10-18', time: '08h', st: 'publicado', checkin: 'periodo', periods: ['Sábado', 'Domingo'], cap: 100,
    desc: 'Dois dias de retiro para jovens na Chácara Alva: louvor, estudos e comunhão. Vagas limitadas.',
    tickets: [T('t1', 'Participante', 'Hospedagem e programação do retiro.', 120), T('t2', 'Participante + almoços', 'Programação e os dois almoços.', 160, { cap: 40, incl: ['a1', 'a2'] }), T('t3', 'Equipe de serviço', 'Para quem serve no retiro.', 80, { cap: 20 })],
    items: [I('a1', 'Almoço', 25, 'Sábado'), I('a2', 'Almoço', 25, 'Domingo')], coupons: [{ code: 'RETIRO10', type: 'val', v: 20, exp: '2026-10-16', uses: 0 }] },
  { id: 'e2', org: 'o1', church: 'c1', origin: 'alva', t: 'Conferência Missões', cat: 'Conferência', city: 'São Paulo', uf: 'SP', venue: 'Auditório Alva Sede', d: '2026-10-09', d2: '', time: '19h30', st: 'encerrado', checkin: 'inteiro', periods: [], cap: 150,
    desc: 'Noite de conferência sobre missões, com missionários convidados.',
    tickets: [T('t1', 'Ingresso', 'Entrada na conferência.', 60)], items: [], coupons: [] },
  { id: 'e3', org: 'o1', church: 'c1', origin: 'alva', t: 'Conferência de Mulheres', cat: 'Conferência', city: 'São Paulo', uf: 'SP', venue: 'Auditório Alva Sede', d: '2026-11-14', d2: '', time: '08h30', st: 'publicado', checkin: 'inteiro', periods: [], cap: 300,
    desc: 'Uma manhã de conferência para mulheres, com palestras, louvor e comunhão. Escolha o ingresso com café, almoço ou VIP.',
    tickets: [T('t1', 'Normal', 'Entrada na conferência.', 80), T('t2', 'Com café', 'Entrada e café da manhã.', 95, { incl: ['c1'] }), T('t3', 'Com café e almoço', 'Entrada, café da manhã e almoço.', 125, { incl: ['c1', 'c2'] }), T('t4', 'VIP', 'Lugar na frente, café, almoço e kit.', 180, { cap: 40, incl: ['c1', 'c2', 'c3'] })],
    items: [I('c1', 'Café da manhã', 15), I('c2', 'Almoço', 35), I('c3', 'Kit de boas-vindas', 20)], coupons: [{ code: 'MULHERES10', type: 'val', v: 10, exp: '2026-11-10', uses: 0 }] },
  { id: 'e4', org: 'o1', church: 'c2', origin: 'alva', t: 'Noite de Louvor Norte', cat: 'Show', city: 'São Paulo', uf: 'SP', venue: 'Alva Norte · Santana', d: '2026-10-24', d2: '', time: '19h30', st: 'publicado', checkin: 'inteiro', periods: [], cap: 220,
    desc: 'Uma noite aberta de louvor e adoração. Entrada gratuita, mas é preciso se inscrever.',
    tickets: [T('t1', 'Inscrição', 'Entrada gratuita.', 0)], items: [], coupons: [] },
  { id: 'e5', org: 'o3', origin: 'vem', t: 'Workshop de Fotografia Urbana', cat: 'Curso', city: 'São Paulo', uf: 'SP', venue: 'Estúdio Vida · Pinheiros', d: '2026-10-24', d2: '', time: '09h', st: 'publicado', checkin: 'inteiro', periods: [], cap: 40,
    desc: 'Um dia de prática nas ruas de Pinheiros com fotógrafos profissionais: composição, luz natural e edição no celular.',
    tickets: [T('t1', 'Individual', 'Uma vaga no workshop.', 180, { cap: 30 }), T('t2', 'Dupla', 'Duas vagas, para você e um amigo.', 320, { cap: 10 }), T('t3', 'Premium', 'Vaga, almoço e apostila impressa.', 260, { cap: 12, incl: ['i1', 'i2'] })],
    items: [I('i1', 'Almoço', 40), I('i2', 'Apostila impressa', 25)], coupons: [{ code: 'FOTO15', type: 'pct', v: 15, exp: '2026-10-22', uses: 0 }] },
  { id: 'e6', org: 'o3', origin: 'vem', t: 'Festival Gospel Zona Sul', cat: 'Show', city: 'São Paulo', uf: 'SP', venue: 'Espaço Interlagos', d: '2026-10-31', d2: '2026-11-01', time: '16h', st: 'publicado', checkin: 'periodo', periods: ['Sábado', 'Domingo'], cap: 1200,
    desc: 'Dois dias de música com grandes nomes do gospel nacional, praça de alimentação e área kids.',
    tickets: [T('t1', 'Pista', 'Acesso à pista.', 90), T('t2', 'Pista Premium', 'Pista com área reservada e fila rápida.', 160, { cap: 300 }), T('t3', 'Camarote', 'Camarote com open bar de sucos e lanches.', 280, { cap: 80, incl: ['f2'] }), T('t4', 'Pista · só sábado', 'Acesso à pista apenas no sábado.', 60, { per: ['Sábado'] })],
    items: [I('f1', 'Estacionamento', 30, 'Sábado'), I('f1b', 'Estacionamento', 30, 'Domingo'), I('f2', 'Camiseta oficial', 60)], coupons: [{ code: 'FESTIVAL20', type: 'pct', v: 20, exp: '2026-10-28', uses: 0 }] },
  { id: 'e7', org: 'o3', origin: 'vem', t: 'Congresso de Empreendedores 2027', cat: 'Congresso', city: 'São Paulo', uf: 'SP', venue: '', d: '2027-03-20', d2: '', time: '09h', st: 'rascunho', checkin: 'inteiro', periods: [], cap: 500, desc: '',
    tickets: [T('t1', 'Ingresso', '', 0)], items: [], coupons: [] },
  { id: 'e8', org: 'o4', origin: 'vem', t: 'Curso Intensivo de Liderança', cat: 'Curso', city: 'Campinas', uf: 'SP', venue: 'Centro de Convenções Conecta', d: '2026-11-07', d2: '2026-11-08', time: '08h30', st: 'publicado', checkin: 'periodo', periods: ['Sábado', 'Domingo'], cap: 60,
    desc: 'Dois dias de imersão em liderança de equipes, comunicação e gestão de conflitos.',
    tickets: [T('t1', 'Presencial', 'Os dois dias, com material.', 450, { cap: 40 }), T('t2', 'Presencial + almoços', 'Os dois dias, material e almoços.', 520, { cap: 20, incl: ['l1', 'l2'] })],
    items: [I('l1', 'Almoço', 35, 'Sábado'), I('l2', 'Almoço', 35, 'Domingo')], coupons: [] },
  { id: 'e9', org: 'o3', origin: 'vem', t: 'Encontro de Casais Aliança', cat: 'Encontro', city: 'Atibaia', uf: 'SP', venue: 'Pousada Recanto', d: '2026-11-21', d2: '2026-11-22', time: '14h', st: 'pausado', checkin: 'inteiro', periods: [], cap: 24,
    desc: 'Um fim de semana para casais fortalecerem a relação, com programação, refeições e hospedagem.',
    tickets: [T('t1', 'Casal', 'Hospedagem e refeições para duas pessoas.', 890, { cap: 24 })], items: [], coupons: [] },
  /* eventos enviados pelo Alva: chegam PENDENTES e só vão para a vitrine depois da aprovação da organização (appr: pendente · aprovado · recusado) */
  { id: 'e10', org: 'o1', church: 'c2', origin: 'alva', appr: 'pendente', sent: '2026-10-16', t: 'Encontro de Líderes Norte', cat: 'Encontro', city: 'São Paulo', uf: 'SP', venue: 'Alva Norte · Santana', d: '2026-11-28', d2: '', time: '09h', st: 'publicado', checkin: 'inteiro', periods: [], cap: 80,
    desc: 'Uma manhã de treinamento e conversa para os líderes de células e ministérios da Alva Norte.',
    tickets: [T('t1', 'Inscrição', 'Entrada, material e café.', 40)], items: [], coupons: [] },
  { id: 'e11', org: 'o1', church: 'c1', origin: 'alva', appr: 'pendente', sent: '2026-10-15', t: 'Jantar de Casais', cat: 'Encontro', city: 'São Paulo', uf: 'SP', venue: 'Salão Alva Sede', d: '2026-11-27', d2: '', time: '20h', st: 'publicado', checkin: 'inteiro', periods: [], cap: 120,
    desc: 'Uma noite para casais, com jantar, música ao vivo e uma mensagem sobre aliança.',
    tickets: [T('t1', 'Casal', 'Jantar para duas pessoas.', 140, { cap: 60 })], items: [], coupons: [] },
  { id: 'e12', org: 'o1', church: 'c1', origin: 'alva', appr: 'recusado', auto: true, sent: '2026-10-14', apprReason: 'Usa link externo de pagamento. No VEM o pagamento é só pelo provedor da plataforma.', extLink: 'pague.exemplo.com.br/feira-natal', t: 'Feira de Natal da Igreja', cat: 'Outro', city: 'São Paulo', uf: 'SP', venue: 'Pátio da Alva Sede', d: '2026-12-12', d2: '', time: '10h', st: 'publicado', checkin: 'off', periods: [], cap: 400,
    desc: 'Barracas de comidas, artesanato e atrações para a família. A entrada é paga por um link de pagamento próprio.',
    tickets: [T('t1', 'Entrada', 'Acesso à feira.', 20)], items: [], coupons: [] },
  { id: 'e13', org: 'o5', church: 'c3', origin: 'alva', appr: 'pendente', sent: '2026-10-16', t: 'Retiro de Casais Vida Nova', cat: 'Retiro', city: 'Atibaia', uf: 'SP', venue: 'Pousada Montanhas', d: '2027-01-23', d2: '2027-01-24', time: '14h', st: 'publicado', checkin: 'periodo', periods: ['Sábado', 'Domingo'], cap: 40,
    desc: 'Um fim de semana de descanso, estudos e conversa para casais da Comunidade Vida Nova.',
    tickets: [T('t1', 'Casal', 'Hospedagem e refeições para duas pessoas.', 780, { cap: 20 })], items: [], coupons: [] },
  { id: 'e14', org: 'o5', church: 'c4', origin: 'alva', appr: 'aprovado', sent: '2026-10-10', t: 'Culto de Ação de Graças Jardim', cat: 'Show', city: 'Guarulhos', uf: 'SP', venue: 'Vida Nova Jardim', d: '2026-11-22', d2: '', time: '18h', st: 'publicado', checkin: 'inteiro', periods: [], cap: 200,
    desc: 'Uma noite de gratidão, com louvor, testemunhos e um jantar de comunhão.',
    tickets: [T('t1', 'Ingresso', 'Culto e jantar.', 30)], items: [], coupons: [] },
  { id: 'e15', org: 'o1', church: 'c2', origin: 'alva', appr: 'aprovado', sent: '2026-09-02', t: 'Curso Bíblico Norte', cat: 'Curso', city: 'São Paulo', uf: 'SP', venue: 'Alva Norte · Santana', d: '2026-10-31', d2: '', time: '09h', st: 'publicado', checkin: 'inteiro', periods: [], cap: 60,
    desc: 'Um sábado de estudo bíblico com material e café, aberto a toda a comunidade.',
    tickets: [T('t1', 'Participante', 'Aula, apostila e café.', 60)], items: [], coupons: [] },
];
export const evOf = id => EVENTS.find(e => e.id === id);

/* ---------- eventos do Alva: aprovação, versões e igreja ---------- */
EVENTS.forEach(e => { if (e.origin === 'alva') { e.appr = e.appr || 'aprovado'; e.sent = e.sent || '2026-08-01'; } });
/* o que uma mudança vinda do Alva exige: novo ingresso, novo voucher, mudança de preço, reembolso ou condições pedem aprovação da organização; dados informativos e líderes entram direto */
export const NEEDS_OK = ['ticket+', 'voucher+', 'price', 'refund', 'cond'];
export const CH_KIND = { 'ticket+': 'Novo tipo de ingresso', 'voucher+': 'Novo voucher', price: 'Mudança de preço', refund: 'Política de reembolso', cond: 'Condições', info: 'Dados informativos', leaders: 'Líderes do evento' };
const V = (v, at, st, title, changes = [], by = 'Alva') => ({ v, at, eff: st === 'aguardando' || st === 'recusada' ? '' : at, st, title, changes, by });
EVENTS.forEach(e => { if (e.origin !== 'alva') return; const ok = e.appr === 'aprovado'; e.versions = [V(1, e.sent, ok ? 'aprovada' : e.appr === 'recusado' ? 'recusada' : 'aguardando', 'Versão inicial enviada pelo Alva', [], 'Alva')]; e.vSale = ok ? 1 : 0; });
/* Retiro de Jovens: V2 mudou o local e a liderança. Dado informativo e líder entram direto, sem aprovação */
evOf('e1').versions.push(V(2, '2026-10-13', 'direto', 'Local e liderança atualizados', [{ k: 'info', label: 'Local', before: 'Sítio Recanto, Mairiporã', after: 'Chácara Alva, Mairiporã' }, { k: 'leaders', label: 'Líderes do evento', before: 'Rafael Pereira', after: 'Rafael Pereira e Larissa Pires' }], 'Alva · Rafael Pereira'));
evOf('e1').vSale = 2;
/* Conferência de Mulheres: V1 aprovada; V2 espera a organização (novo ingresso, novo voucher e preço). Enquanto isso a V1 continua valendo na venda */
evOf('e3').versions.push(V(2, '2026-10-16', 'aguardando', 'Ingresso Casal, voucher AMIGAS15 e novo preço do VIP', [
  { k: 'ticket+', label: 'Novo tipo de ingresso', before: 'Não existe', after: 'Casal · R$ 150,00 · 30 vagas · inclui café e almoço', ticket: T('t5', 'Casal', 'Duas entradas, café e almoço.', 150, { cap: 30, incl: ['c1', 'c2'] }) },
  { k: 'voucher+', label: 'Novo voucher', before: 'Não existe', after: 'AMIGAS15 · 15% de desconto · vale até 10/11', coupon: { code: 'AMIGAS15', type: 'pct', v: 15, exp: '2026-11-10', uses: 0, mode: 'liberado', email: '' } },
  { k: 'price', label: 'Preço do ingresso VIP', before: 'R$ 180,00', after: 'R$ 200,00', tk: 't4', to: 200 },
], 'Alva · Ana Clara Lima'));
export const evChurch = e => e.church ? churchOf(e.church) : null;
/* o evento aparece na vitrine? Os eventos do Alva só depois da aprovação da organização */
export const listed = e => e.origin !== 'alva' || e.appr === 'aprovado';
/* igreja sem conta de recebimento no provedor: o evento é aprovado, mas as vendas só abrem depois que a conta for configurada */
export const onHold = e => { const c = evChurch(e); return e.origin === 'alva' && e.appr === 'aprovado' && !!c && c.recv === 'aguardando'; };
export const hasVer = e => !!(e.versions && e.versions.length);
export const saleVer = e => e.vSale || 1;
export const pendVer = e => (e.versions || []).find(x => x.v > 1 && x.st === 'aguardando');
/* versão em vigor numa data (para saber em qual versão cada pessoa comprou) */
export const verAt = (e, d) => Math.max(1, ...(e.versions || []).filter(x => (x.st === 'aprovada' || x.st === 'direto') && x.eff && x.eff <= d).map(x => x.v));
/* "Comprado na V1": só aparece em eventos que já tiveram mais de uma versão */
export const verTxt = (e, o) => e.versions && e.versions.length > 1 && o.ver ? 'Comprado na V' + o.ver : '';
export const verTxtFull = (e, o) => verTxt(e, o) ? verTxt(e, o) + ' · mantém o preço e as condições dessa versão' : '';
/* aplica no evento as mudanças de uma versão aprovada. Quem já comprou guarda o preço antigo (o.px) */
export function applyVer(e, vr) {
  vr.changes.forEach(c => {
    if (c.k === 'ticket+' && !e.tickets.some(t => t.id === c.ticket.id)) e.tickets.push({ ...c.ticket });
    else if (c.k === 'voucher+' && !e.coupons.some(x => x.code === c.coupon.code)) e.coupons.push({ ...c.coupon });
    else if (c.k === 'price') { const t = e.tickets.find(x => x.id === c.tk); if (t) { ORDERS.filter(o => o.ev === e.id && o.tk === t.id && o.px === undefined).forEach(o => { o.px = t.price; }); t.price = c.to; } }
    else if (c.k === 'refund') { ORDERS.filter(o => o.ev === e.id && o.rf === undefined).forEach(o => { o.rf = e.refund; }); e.refund = c.to; }
  });
}
/* pendências de aprovação da organização: eventos novos e versões novas de eventos já aprovados */
export const pendEvents = (orgId, churchId = 'todas') => EVENTS.filter(e => e.origin === 'alva' && e.org === orgId && e.appr === 'pendente' && (churchId === 'todas' || e.church === churchId));
export const pendVers = (orgId, churchId = 'todas') => EVENTS.filter(e => e.origin === 'alva' && e.org === orgId && e.appr === 'aprovado' && pendVer(e) && (churchId === 'todas' || e.church === churchId));
export const pendCount = (orgId, churchId) => pendEvents(orgId, churchId).length + pendVers(orgId, churchId).length;
/* banners que o organizador configurou para aparecer no topo do Descobrir (app e site) */
Object.assign(EVENTS.find(e => e.id === 'e6'), { banner: { on: true, title: 'Festival Gospel Zona Sul', line: 'Dois dias de música, praça de alimentação e área kids.' } });
Object.assign(EVENTS.find(e => e.id === 'e3'), { banner: { on: true, title: 'Conferência de Mulheres', line: 'Uma manhã para mulheres: escolha o ingresso com café, almoço ou VIP.' } });
Object.assign(EVENTS.find(e => e.id === 'e1'), { banner: { on: true, title: 'Retiro de Jovens 2026', line: 'Hoje e amanhã na Chácara Alva. Últimos ingressos.' } });
/* quem paga a taxa de serviço (padrão: o comprador), formato do evento e política de reembolso (dias antes; 0 = sem reembolso) */
EVENTS.forEach(e => { e.feeBy = e.feeBy || 'buyer'; e.mode = e.mode || 'presencial'; if (e.refund === undefined) e.refund = 7; });
Object.assign(EVENTS.find(e => e.id === 'e8'), { feeBy: 'org', refund: 15 });
export const tkOf = (e, id) => e.tickets.find(t => t.id === id) || e.tickets[0];
export const itOf = (e, id) => e.items.find(i => i.id === id);
export const itLabel = i => i.n + (i.p ? ' · ' + i.p : '');
export const evFrom = e => { const a = e.tickets.filter(t => !t.off); return a.length ? Math.min(...a.map(t => t.price)) : 0; };
export const isPast = e => (e.d2 || e.d) < TODAY;
export const isToday = e => e.d <= TODAY && (e.d2 || e.d) >= TODAY;
/* o que falta para publicar (a mesma regra do Alva) */
export const missing = e => [!e.desc?.trim() && 'descrição', !e.venue?.trim() && 'local', !e.city?.trim() && 'cidade', !e.tickets.length && 'ingresso'].filter(Boolean);

/* ---------- inscrições (pedidos) ---------- */
const NAMES = ['Giovanna Martins', 'Renan Ferreira', 'Camila Sousa', 'Thiago Mendes', 'Larissa Rocha', 'Marcos Vieira', 'Beatriz Nunes', 'Juliana Reis', 'Patrícia Gomes', 'Débora Alves', 'Helena Costa', 'Sandra Lopes', 'Rebeca Dias', 'Marta Silveira', 'Aline Barros', 'Felipe Andrade', 'Diego Faria', 'Renata Campos', 'Elisa Moura', 'Lucas Prado', 'Gabriela Telles', 'Pedro Henrique Lima', 'Carolina Furtado', 'Bruno Xavier', 'Natália Pires', 'Vinícius Rangel', 'Mariana Cunha', 'Rodrigo Esteves', 'Fernanda Lacerda', 'Gustavo Brandão', 'Isabela Moraes', 'Leonardo Teixeira', 'Priscila Antunes', 'Eduardo Salgado', 'Vanessa Duarte', 'André Luiz Ramos', 'Tatiane Peixoto', 'Fábio Nogueira', 'Cristiane Matos', 'Samuel Barreto', 'Raquel Figueira', 'Henrique Zanetti', 'Luciana Azevedo', 'Matheus Coelho', 'Bianca Falcão', 'Otávio Menezes', 'Paula Guimarães', 'Caio Albuquerque', 'Sofia Bittencourt', 'Joaquim Neves'];
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const mail = n => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.') + '@email.com';
export const ORDERS = [];
let oid = 0;
export const accKeys = (e, tk) => e.checkin === 'inteiro' ? ['geral'] : e.checkin === 'periodo' ? (tk.per?.length ? e.periods.filter(p => tk.per.includes(p)) : e.periods).map(p => 'p:' + p) : [];
function gen(e, n, opts = {}) {
  const { weights, paidRate = .86, usedRate = 0, items = .3, coupon = .12 } = opts;
  const start = addDays(e.d, -(opts.win || 70));
  for (let i = 0; i < n; i++) {
    const buyer = NAMES[(i * 7 + e.id.charCodeAt(1) * 3 + Math.floor(rnd() * 5)) % NAMES.length];
    let r = rnd() * (weights ? weights.reduce((a, b) => a + b, 0) : e.tickets.length), ti = 0;
    if (weights) { for (; ti < weights.length - 1 && r > weights[ti]; ti++) r -= weights[ti]; } else ti = Math.floor(r);
    const tk = e.tickets[ti], x = rnd();
    const st = x < paidRate ? 'pago' : x < paidRate + .08 ? 'pendente' : x < paidRate + .11 ? 'cancelado' : 'reembolsado';
    const buy = e.items.filter(it => !tk.incl.includes(it.id) && rnd() < items).map(it => it.id);
    const cp = e.coupons.length && rnd() < coupon ? e.coupons[0].code : '';
    const span = Math.max(1, Math.min(diffDays(TODAY, start), diffDays(e.d, start) - 1)), at = addDays(start, Math.floor(rnd() * span));
    const o = { id: 'p' + (++oid), ev: e.id, buyer: { n: buyer, e: mail(buyer) }, at, tk: tk.id, buy, cp, st, m: rnd() < .62 ? 'pix' : 'cartao', ck: {} };
    if (st === 'pago' && usedRate) {
      const keys = accKeys(e, tk);
      keys.forEach((k, ki) => { if (rnd() < usedRate / (1 + ki * .6)) o.ck[k] = String(8 + Math.floor(rnd() * 3)).padStart(2, '0') + ':' + String(Math.floor(rnd() * 60)).padStart(2, '0'); });
    }
    ORDERS.push(o);
  }
}
gen(EVENTS[0], 78, { weights: [6, 3, 1.2], usedRate: .62, items: .35 });
gen(EVENTS[1], 112, { usedRate: .78 });
gen(EVENTS[2], 64, { weights: [4, 3, 4, 1], items: .3 });
gen(EVENTS[3], 140, { paidRate: 1 });
gen(EVENTS[4], 22, { weights: [5, 2, 2], items: .5 });
gen(EVENTS[5], 96, { weights: [5, 3, 1.5, 2], items: .4 });
gen(EVENTS[7], 14, { weights: [3, 1] });
gen(EVENTS[8], 9, { paidRate: .8 });
/* cupons e vendas do dia a dia: contagem de usos */
ORDERS.forEach(o => { const c = evOf(o.ev).coupons.find(x => x.code === o.cp); if (c && o.st === 'pago') c.uses++; });

/* ---------- cálculo ---------- */
/* preço do ingresso para esta inscrição: quem comprou mantém o preço da versão em que comprou (o.px guarda o preço antigo quando o Alva muda o valor) */
export const pxOf = (e, o) => o.px !== undefined ? o.px : tkOf(e, o.tk).price;
export const couponDisc = (e, o) => { const c = e.coupons.find(x => x.code === o.cp); if (!c) return 0; const p = pxOf(e, o); return Math.min(p, c.type === 'pct' ? Math.round(p * c.v) / 100 : c.v); };
export const ticketNet = (e, o) => pxOf(e, o) - couponDisc(e, o);
export const addons = (e, o) => o.buy.map(id => itOf(e, id)).filter(Boolean);
export const total = (e, o) => ticketNet(e, o) + addons(e, o).reduce((a, i) => a + i.price, 0);
/* taxa de serviço do VEM sobre o pedido (regra do organizador). Quem paga é escolha do evento: e.feeBy = 'buyer' (padrão) ou 'org' */
export const svcFee = (e, o) => feeCalc(ruleOf(orgOf(e.org)), total(e, o));
export const feeBuyer = (e, o) => e.feeBy === 'org' ? 0 : svcFee(e, o);
export const fee = (e, o) => e.feeBy === 'org' ? svcFee(e, o) : 0; /* parte da taxa que sai do organizador */
export const buyerTotal = (e, o) => total(e, o) + feeBuyer(e, o);
export const slug = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toUpperCase();
/* códigos de uma inscrição: acesso, itens inclusos e compras (mesma regra do Alva) */
export function codes(e, o) {
  const tk = tkOf(e, o.tk), num = String(400 + (+e.id.slice(1)) * 37 + (+o.id.slice(1) % 97));
  const ps = tk.per?.length ? e.periods.filter(p => tk.per.includes(p)) : e.periods;
  const acc = e.checkin === 'inteiro' ? [{ k: 'geral', n: 'Entrada geral', tag: 'Acesso', code: `VEM-${num}-ACESSO-GERAL` }] : e.checkin === 'periodo' ? ps.map(p => ({ k: 'p:' + p, n: 'Entrada · ' + p, tag: 'Acesso', code: `VEM-${num}-${slug(p)}` })) : [];
  const inc = tk.incl.map(id => itOf(e, id)).filter(Boolean).map(i => ({ k: 'inc:' + i.id, n: itLabel(i), tag: 'Incluso', code: `VEM-${num}-${slug(itLabel(i))}-INC` }));
  const buy = addons(e, o).map(i => ({ k: 'i:' + i.id, n: itLabel(i), tag: 'Compra', code: `VEM-${num}-${slug(itLabel(i))}` }));
  return e.checkin === 'off' ? [] : [...acc, ...inc, ...buy];
}
export const ordersOf = e => ORDERS.filter(o => o.ev === e.id);
export function stats(e) {
  const os = ordersOf(e), live = os.filter(o => o.st === 'pago' || o.st === 'pendente'), paid = os.filter(o => o.st === 'pago'), pend = os.filter(o => o.st === 'pendente');
  const gross = paid.reduce((a, o) => a + total(e, o), 0), fees = paid.reduce((a, o) => a + fee(e, o), 0), svc = paid.reduce((a, o) => a + svcFee(e, o), 0), toRec = pend.reduce((a, o) => a + total(e, o), 0);
  const acc = paid.flatMap(o => codes(e, o).filter(c => c.tag === 'Acesso').map(c => ({ o, c, at: o.ck[c.k] || '' })));
  return { os, sold: live.length, paid: paid.length, pend: pend.length, gross, fees, svc, net: gross - fees, toRec, disc: paid.reduce((a, o) => a + couponDisc(e, o), 0), codes: acc.length, used: acc.filter(x => x.at).length };
}
/* split: o VEM cobra tudo na conta dele, separa a taxa de serviço e envia o restante por split para a carteira da conta no provedor de quem recebe.
   O depósito e a data de saque são de quem recebe, no provedor dele: o VEM só acompanha o status do split.
   Status de cada venda: enviado (já assentada, mais de 2 dias) · pendente · falhou (o.splitFail) · estornado (venda reembolsada). */
export const SPLIT_ST = { enviado: ['pago', 'Enviado'], pendente: ['pendente', 'Pendente'], falhou: ['vencido', 'Falhou'], estornado: ['transf', 'Estornado'] };
export const SPLIT_KIND = { ...SPLIT_ST, aguardando: ['pendente', 'Aguardando carteira'], nenhum: ['neutro', '—'] };
export const hasWallet = e => { const c = evChurch(e); return c ? c.recv === 'ativa' : orgOf(e.org).recv !== 'aguardando'; };
export const splitSt = (e, o) => o.st === 'reembolsado' ? 'estornado' : o.st !== 'pago' ? '' : o.splitFail ? 'falhou' : o.at <= addDays(TODAY, -2) ? 'enviado' : 'pendente';
const r2 = v => Math.round(v * 100) / 100;
/* valores do split de um evento: cobrado dos compradores, taxa do VEM, valor que vai à carteira (enviado + pendente + falhou) e estornos. Saldo líquido = cobrado − taxa − estornos */
export function split(e) {
  const r = { wallet: hasWallet(e), cobrado: 0, taxa: 0, carteira: 0, enviado: 0, pendente: 0, falhou: 0, estornos: 0 };
  ordersOf(e).forEach(o => {
    const k = splitSt(e, o); if (!k) return;
    const cob = buyerTotal(e, o); r.cobrado += cob;
    if (k === 'estornado') { r.estornos += cob; return; }
    const tx = svcFee(e, o); r.taxa += tx; r.carteira += cob - tx; r[k] += cob - tx;
  });
  Object.keys(r).forEach(k => { if (typeof r[k] === 'number') r[k] = r2(r[k]); });
  r.liquido = r2(r.cobrado - r.taxa - r.estornos);
  return r;
}
/* soma de vários eventos (uma igreja, uma organização). wallet: se há carteira para receber */
export function splitSum(es, wallet = !es.length || es.some(hasWallet)) {
  const ps = es.map(split), r = { es, ps, wallet };
  ['cobrado', 'taxa', 'carteira', 'enviado', 'pendente', 'falhou', 'estornos', 'liquido'].forEach(k => { r[k] = r2(ps.reduce((a, p) => a + p[k], 0)); });
  return r;
}
export const splitKind = r => !r.wallet ? 'aguardando' : r.falhou > 0 ? 'falhou' : r.pendente > 0 ? 'pendente' : r.enviado > 0 ? 'enviado' : r.estornos > 0 ? 'estornado' : 'nenhum';
/* cancelamento pelo comprador: vale a política de reembolso da versão em que ele comprou (o.rf guarda os dias da versão antiga).
   Dentro do prazo (até N dias antes do evento) pode cancelar e recebe o valor integral; fora do prazo não há cancelamento, tenha ou não participado.
   Quem já fez check-in não cancela mais: o pedido vira "Participou". Depois de cancelar, a compra fica no histórico e o QR some (o.st 'reembolsado'; o.rfSt 'solicitado' ou 'ok'). */
export const refundDays = (e, o) => o.rf !== undefined ? o.rf : (e.refund === undefined ? 7 : e.refund);
export const refundBy = (e, o) => addDays(e.d, -refundDays(e, o));
export const refundTxtO = (e, o) => refundDays(e, o) === 0 ? 'Sem reembolso depois da compra.' : `Reembolso integral até ${refundDays(e, o)} dias antes do evento (${dBR(refundBy(e, o))}).`;
/* evento gratuito: a inscrição é gratuita; o botão é "Cancelar participação", sem valor e sem reembolso, e libera a vaga (vale até o evento acontecer) */
export function cancelInfo(e, o) {
  const days = refundDays(e, o), took = Object.keys(o.ck || {}).length > 0, free = buyerTotal(e, o) === 0, inTime = days > 0 && TODAY <= refundBy(e, o);
  if (o.st === 'reembolsado') return { k: 'cancelada', free, tone: 'transf', txt: o.rfSt === 'solicitado' ? 'Cancelada · reembolso solicitado' : 'Cancelada · reembolsado' };
  if (o.st === 'cancelado') return { k: 'cancelada', free, tone: 'neutro', txt: free ? 'Participação cancelada' : 'Cancelada' };
  if (took) return { k: 'participou', free, tone: 'pago', txt: 'Participou' };
  if (o.st !== 'pago' && o.st !== 'pendente') return { k: '', free, tone: 'neutro', txt: '' };
  if (free) return isPast(e) ? { k: 'encerrado', free, tone: 'neutro', txt: 'Evento encerrado' } : { k: 'pode', free, tone: 'pago', txt: 'Pode cancelar a participação', valor: 0, by: e.d };
  if (inTime) return { k: 'pode', free, tone: 'pago', txt: 'Pode cancelar até ' + dBR(refundBy(e, o)), valor: o.st === 'pago' ? buyerTotal(e, o) : 0, by: refundBy(e, o) };
  return isPast(e) ? { k: 'encerrado', free, tone: 'neutro', txt: 'Encerrado, sem reembolso' } : { k: 'fora', free, tone: 'pendente', txt: days === 0 ? 'Este evento não tem reembolso' : 'Fora do prazo de reembolso' };
}
/* quem recebe o split: uma linha por igreja nas organizações do Alva; uma por organizador nos demais */
export const PAYEES = () => ORGS.flatMap(o => churchesOf(o.id).length ? churchesOf(o.id).map(c => ({ id: c.id, org: o, church: c, n: c.n, es: EVENTS.filter(e => e.church === c.id) })) : [{ id: o.id, org: o, church: null, n: o.n, es: EVENTS.filter(e => e.org === o.id) }]);
export const payeeSplit = p => splitSum(p.es, p.church ? p.church.recv === 'ativa' : p.org.recv !== 'aguardando');
export const tkSold = (e, t) => ORDERS.filter(o => o.ev === e.id && o.tk === t.id && (o.st === 'pago' || o.st === 'pendente')).length;
export const tkLeft = (e, t) => t.cap ? Math.max(0, t.cap - tkSold(e, t)) : null;
export const evLeft = e => { const left = e.cap - stats(e).sold; return Math.max(0, left); };

/* ---------- pessoas ---------- */
export const BUYER = { n: 'Ana Costa', e: 'ana.costa@email.com' };
const mine = (ev, tk, buy, st, m, cp = '', ck = {}) => { const o = { id: 'p' + (++oid), ev, buyer: BUYER, at: addDays(TODAY, -6), tk, buy, cp, st, m, ck }; ORDERS.push(o); return o; };
mine('e1', 't2', [], 'pago', 'cartao', '', {});
mine('e3', 't3', ['c3'], 'pago', 'pix');
mine('e5', 't1', ['i2'], 'pendente', 'pix');
mine('e2', 't1', [], 'pago', 'pix', '', { geral: '19:41' });
/* um pedido já cancelado, com o reembolso feito */
const canc = mine('e6', 't1', [], 'reembolsado', 'pix'); canc.rfSt = 'ok'; canc.rfAt = addDays(TODAY, -2);
export const MY = () => ORDERS.filter(o => o.buyer === BUYER);
export const STAFF = [
  { id: 's1', n: 'Rafael Pereira', e: 'rafael@alvasede.org', org: 'o1', role: 'Coordenação', events: ['e1', 'e2', 'e3'], last: 'hoje' },
  { id: 's2', n: 'Juliana Reis', e: 'juliana.reis@email.com', org: 'o1', role: 'Portaria', events: ['e1'], last: 'hoje' },
  { id: 's3', n: 'Diego Martins', e: 'diego.martins@email.com', org: 'o1', role: 'Portaria', events: ['e1', 'e3'], last: 'há 2 dias' },
  { id: 's4', n: 'Camila Ribeiro', e: 'camila@studiovida.com.br', org: 'o3', role: 'Coordenação', events: ['e5', 'e6'], last: 'ontem' },
  { id: 's5', n: 'Tiago Nunes', e: 'tiago.n@email.com', org: 'o3', role: 'Portaria', events: ['e5', 'e6'], last: 'há 5 dias' },
  { id: 's6', n: 'Larissa Pinto', e: 'larissa.p@email.com', org: 'o4', role: 'Portaria', events: ['e8'], last: 'nunca' },
];
export const STAFF_ME = STAFF[1];

/* vendas do curso da Alva Norte e a versão em que cada pessoa comprou */
gen(evOf('e15'), 14, { paidRate: .92, items: 0 });
/* uma venda do curso do organizador de fora com o split recusado pela carteira, para mostrar o status Falhou */
{ const f = ordersOf(evOf('e8')).find(o => o.st === 'pago'); if (f) f.splitFail = true; }
ORDERS.forEach(o => { const e = evOf(o.ev); if (e.versions && o.ver === undefined) o.ver = verAt(e, o.at); });
