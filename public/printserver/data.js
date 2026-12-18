/* Dados fictícios do protótipo do Alva Print Server. Nada é salvo fora deste navegador. */
const APP_VER = '1.0.0';
const APP_NEW = '1.1.0';
const MACHINE = 'RECEPCAO-KIDS-01';
const MACHINE_IP = '192.168.0.37';
const ORGS = [
  { id: 'rede', name: 'Rede Alva' },
  { id: 'vida', name: 'Comunidade Vida' }
];
const CHURCHES = [
  { id: 'sede', org: 'rede', name: 'Alva Sede', domain: 'alva.org' },
  { id: 'norte', org: 'rede', name: 'Alva Norte', domain: 'alvanorte.org' },
  { id: 'centro', org: 'vida', name: 'Vida Centro', domain: 'vidacentro.org' }
];
/* Print Agents cadastrados no Alva Web (Administração › Equipamentos). Cada um é ligado a UM computador, tem os modelos que oferece e um QR só. */
const STATIONS = [
  { code: 'PA-SEDE-01', name: 'Recepção do Kids e eventos', church: 'sede', models: ['label', 'wrist', 'badge'], qr: 'K7M2QX', inst: null },
  { code: 'PA-SEDE-02', name: 'Credenciamento do auditório', church: 'sede', models: ['wrist', 'badge'], qr: 'R4TN8B', inst: { machine: 'CREDENCIAL-HALL', ip: '192.168.0.52', seen: 'há 3 min' } },
  { code: 'PA-SEDE-03', name: 'Sala dos bebês', church: 'sede', models: ['label'], qr: 'M9CD3H', inst: { machine: 'SALA-BEBES-01', ip: '192.168.0.58', seen: 'há 3 dias' } },
  { code: 'PA-SEDE-04', name: 'Secretaria (novo)', church: 'sede', models: ['label'], qr: 'W2FP6Y', inst: null },
  { code: 'PA-NORTE-01', name: 'Recepção da Norte', church: 'norte', models: ['label', 'wrist'], qr: 'H5JK9D', inst: null }
];

/* Papéis. w e h em milímetros; layout diz como o conteúdo é desenhado. */
const MEDIA = {
  Label60x30: { name: 'Etiqueta 60 × 30 mm', w: 60, h: 30, layout: 'compact' },
  Roll62x30: { name: 'Rolo contínuo 62 × 30 mm', w: 62, h: 30, layout: 'compact', note: 'Corte a cada 30 mm; borda morta de 1,5 mm.' },
  Label50x30: { name: 'Etiqueta 50 × 30 mm (58 mm)', w: 50, h: 30, layout: 'compact', head: 48, note: 'A cabeça de 58 mm imprime só 48 mm.' },
  Label29x90: { name: 'Etiqueta 29 × 90 mm', w: 90, h: 29, layout: 'compact', note: 'O papel sai em pé; o texto corre no comprimento.' },
  Wristband25x289: { name: 'Pulseira 25 × 289 mm', w: 289, h: 25, layout: 'wrist', note: 'Os 40 mm finais são a cola: nada é impresso ali.' },
  Badge90x55: { name: 'Crachá 90 × 55 mm', w: 90, h: 55, layout: 'badge', note: 'Papel novo, a homologar.' },
  Label62x100: { name: 'Crachá 62 × 100 mm', w: 62, h: 100, layout: 'badgev', note: 'Papel novo, a homologar.' },
  Continuous: { name: 'Contínua / cupom 80 mm', w: 72, h: 78, layout: 'stack', note: 'Bobina: o comprimento acompanha o conteúdo.' }
};
const KINDS = {
  KidsChild: { name: 'Criança', long: 'Etiqueta da criança', icon: 'child' },
  KidsGuardian: { name: 'Responsável', long: 'Etiqueta do responsável', icon: 'user' },
  EventLabel: { name: 'Etiqueta', long: 'Etiqueta de evento', icon: 'tag' },
  EventWristband: { name: 'Pulseira', long: 'Pulseira de evento', icon: 'band' },
  EventBadge: { name: 'Crachá', long: 'Crachá de evento', icon: 'badge' }
};
/* Modelos: cada um só leva o que o papel aceita. Na impressora diz-se apenas qual modelo ela usa. */
const MODELS = {
  label: { name: 'Etiqueta', kinds: ['KidsChild', 'KidsGuardian', 'EventLabel'], media: ['Label60x30', 'Roll62x30', 'Label50x30', 'Label29x90', 'Continuous'] },
  wrist: { name: 'Pulseira', kinds: ['KidsChild', 'EventWristband'], media: ['Wristband25x289'] },
  badge: { name: 'Crachá', kinds: ['EventBadge'], media: ['Badge90x55', 'Label62x100'] }
};
const MEDIA_KINDS = Object.fromEntries(Object.values(MODELS).flatMap(m => m.media.map(x => [x, m.kinds])));

/* O que o "Reconhecer impressoras" encontra: filas do Windows e quem responde na rede na porta 9100. */
const FOUND = [
  { key: 'ql800', name: 'Brother QL-800', conn: 'Driver', target: 'Brother QL-800', port: 'USB', media: 'Roll62x30', tag: 'Conhecida', tone: 'ok', tip: 'O papel escolhido no driver tem de ser o mesmo do rolo. Deixe a luz "Editor Lite" apagada.' },
  { key: 'ql800b', name: 'Brother QL-800 · crachás', conn: 'Driver', target: 'Brother QL-800 (cópia 1)', port: 'USB', media: 'Label62x100', tag: 'Conhecida', tone: 'ok', tip: 'Troque o papel no driver junto com o rolo.' },
  { key: 'zd220', name: 'Zebra ZD220', conn: 'Driver', target: 'ZDesigner ZD220-203dpi ZPL', port: 'USB', media: 'Label60x30', tag: 'Conhecida · pelo driver', tone: 'ok', tip: 'Zebra não entende ESC/POS: use sempre o driver do Windows e calibre a mídia.' },
  { key: 'mpt2', name: 'Portátil MPT-II (58 mm)', conn: 'Driver', target: 'POS-58', port: 'USB', media: 'Label50x30', tag: 'Testada', tone: 'ok', tip: 'A primeira etiqueta do rolo pode sair deslocada: imprima o teste duas vezes.' },
  { key: 'wrist', name: 'Térmica de pulseira', conn: 'Driver', target: 'Wristband Printer', port: 'USB', media: 'Wristband25x289', tag: 'Modelo a confirmar', tone: 'wait', tip: 'O bloco com o QR sai no fim da fita, que fica por cima ao fechar no braço.' },
  { key: 'net80', name: 'Térmica de rede 80 mm', conn: 'Network', target: '192.168.0.60:9100', port: 'Rede', media: 'Continuous', tag: 'ESC/POS genérica', tone: 'mut', tip: 'Fixe o IP da impressora no roteador, para ele não mudar.' },
  { key: 'laser', name: 'HP LaserJet Secretaria', conn: 'Driver', target: 'HP LaserJet M111', port: 'USB', media: null, tag: 'Não é de etiqueta', tone: 'mut', tip: '' }
];

const CHILDREN = [
  { name: 'Lia Andrade', age: 4, room: 'Sala Sementinha', allergy: true, atypical: false, guardian: 'Camila Andrade' },
  { name: 'Davi Souza', age: 7, room: 'Sala Exploradores', allergy: false, atypical: true, guardian: 'Rafael Souza' },
  { name: 'Maria Fernanda Albuquerque de Vasconcelos', age: 6, room: 'Sala Exploradores', allergy: true, atypical: true, guardian: 'Juliana Albuquerque de Vasconcelos' },
  { name: 'Noah Pereira', age: 2, room: 'Sala dos Bebês', allergy: false, atypical: false, guardian: 'Bruno Pereira' },
  { name: 'Sofia Lima', age: 9, room: 'Sala Embaixadores', allergy: false, atypical: false, guardian: 'Patrícia Lima' },
  { name: 'Theo Martins', age: 5, room: 'Sala Sementinha', allergy: false, atypical: false, guardian: 'André Martins' }
];
const ATTENDEES = [
  { name: 'Mariana Costa', role: 'Participante', ticket: 'Passaporte completo' },
  { name: 'Pedro Henrique Alves', role: 'Equipe', ticket: 'Equipe' },
  { name: 'Ana Beatriz Rocha', role: 'Palestrante', ticket: 'Convidada' },
  { name: 'Lucas Ferreira', role: 'Participante', ticket: 'Sábado' }
];
const EVENT_NAME = 'Conferência Raízes 2026';

/* Impressão manual. Para este computador descem só as salas e os horários, sem nomes de crianças nem de voluntários. */
const ROOMS = [
  { name: 'Sala dos Bebês', periods: [['09:00', '11:00'], ['19:00', '21:00']] },
  { name: 'Sala Sementinha', periods: [['09:00', '11:00'], ['19:00', '21:00']] },
  { name: 'Sala Exploradores', periods: [['09:00', '11:00'], ['19:00', '21:00']] },
  { name: 'Sala Embaixadores', periods: [['19:00', '21:00']] },
  { name: 'Sala de apoio', periods: [] }
];
const SYNC_S = 30; /* o processo interno confere a conexão e envia o que está guardado, como no PDV */
const MANUAL_MAX_KIDS = 6;
const MANUAL_NO_SCHEDULE_HOURS = 6;
/* Faz de conta que é o Alva Web: só é consultado com internet, por telefone ou e-mail exato. */
const FAMILIES = [
  { guardian: 'Camila Andrade', phone: '11988887777', email: 'camila.andrade@exemplo.com', children: [
    { name: 'Lia Andrade', age: 4, room: 'Sala Sementinha', allergy: true, atypical: false },
    { name: 'Miguel Andrade', age: 8, room: 'Sala Embaixadores', allergy: false, atypical: false }
  ] }
];
