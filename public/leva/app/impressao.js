/* Alva PDV V2 · impressão dentro do PDV (as telas do agente de impressão): impressoras, fila, falhas,
   histórico, reimpressão e etiquetas. Quem não tem tela de venda usa o mesmo programa só para imprimir. */

const MEDIA = {
  T80: { name: 'Bobina térmica 80 mm', w: 72, h: 78, layout: 'stack' },
  T58: { name: 'Bobina térmica 58 mm', w: 48, h: 78, layout: 'stack' },
  A4: { name: 'Folha comum A4', w: 105, h: 148, layout: 'stack' },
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
  cliente: { name: 'Cupom', long: 'Cupom e comprovante', icon: 'list' },
  expedicao: { name: 'Senha', long: 'Senha de retirada', icon: 'ticket' },
  cozinha: { name: 'Cozinha', long: 'Pedido na cozinha', icon: 'pot' },
  Price: { name: 'Preço', long: 'Etiqueta de preço', icon: 'tag' },
  KidsChild: { name: 'Criança', long: 'Etiqueta da criança', icon: 'child' },
  KidsGuardian: { name: 'Responsável', long: 'Etiqueta do responsável', icon: 'user' },
  EventLabel: { name: 'Etiqueta', long: 'Etiqueta de evento', icon: 'tag' },
  EventWristband: { name: 'Pulseira', long: 'Pulseira de evento', icon: 'band' },
  EventBadge: { name: 'Crachá', long: 'Crachá de evento', icon: 'badge' }
};
/* Modelos: cada um só leva o que o papel aceita. Na impressora diz-se apenas qual modelo ela usa. */
const MODELS = {
  cupom: { name: 'Cupom (térmica ou comum)', kinds: ['cliente', 'expedicao', 'cozinha'], media: ['T80', 'T58', 'A4'] },
  label: { name: 'Etiqueta', kinds: ['KidsChild', 'KidsGuardian', 'EventLabel', 'Price'], media: ['Label60x30', 'Roll62x30', 'Label50x30', 'Label29x90', 'Continuous'] },
  wrist: { name: 'Pulseira', kinds: ['KidsChild', 'EventWristband'], media: ['Wristband25x289'] },
  badge: { name: 'Crachá', kinds: ['EventBadge'], media: ['Badge90x55', 'Label62x100'] }
};
const MEDIA_KINDS = Object.fromEntries(Object.values(MODELS).flatMap(m => m.media.map(x => [x, m.kinds])));
/* o que o "Reconhecer impressoras" encontra: filas do Windows e quem responde na rede na porta 9100 */
const FOUND = [
  { key: 'epson', name: 'EPSON TM-T20X (caixa)', conn: 'Driver', target: 'EPSON TM-T20X', port: 'USB', model: 'cupom', media: 'T80', roles: ['cliente', 'expedicao'] },
  { key: 'elgin', name: 'Elgin i9 (cozinha)', conn: 'Network', target: '192.168.0.50:9100', port: 'Rede', model: 'cupom', media: 'T80', roles: ['cozinha'] },
  { key: 'ql800', name: 'Brother QL-800', conn: 'Driver', target: 'Brother QL-800', port: 'USB', model: 'label', media: 'Roll62x30' },
  { key: 'wrist', name: 'Térmica de pulseira', conn: 'Driver', target: 'Wristband Printer', port: 'USB', model: 'wrist', media: 'Wristband25x289' },
  { key: 'ql800b', name: 'Brother QL-800 (crachás)', conn: 'Driver', target: 'Brother QL-800 (cópia 1)', port: 'USB', model: 'badge', media: 'Label62x100' },
  { key: 'laser', name: 'HP LaserJet Secretaria', conn: 'Driver', target: 'HP LaserJet M111', port: 'USB', model: 'cupom', media: 'A4', roles: ['cliente'] }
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

/* ---------- desenho da etiqueta ---------- */
function lblQR(seed) {
  let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const n = 25, finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd() > 0.52) d += `M${x} ${y}h1v1h-1z`;
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#000" fill-rule="evenodd" d="${d}"/></svg>`;
}
const mmv = v => `calc(${v.toFixed(2)} * var(--mm))`;
const fit = (text, base, max) => base * (String(text).length > max ? Math.max(0.55, Math.sqrt(max / String(text).length)) : 1);
const fs = v => `style="font-size:${mmv(v)}"`;
const qrBox = (seed, side) => `<span class="qrbox" style="width:${mmv(side)};height:${mmv(side)}">${lblQR(seed)}</span>`;
const shownPickup = (code, mask) => !mask ? code : '••••••';
const flagsHTML = (d, size) => (d.allergy || d.atypical) ? `<div class="flags" ${fs(size)}>${d.allergy ? '<span>&#9888; ALERGIA</span>' : ''}${d.atypical ? '<span>ATÍPICO</span>' : ''}</div>` : '';
function textCol(kind, d, h, o) {
  const logo = `<div class="logo" ${fs(h * 0.11)}>alva</div>`;
  if (kind === 'KidsGuardian') return `<div class="tag" ${fs(h * 0.08)}>Responsável</div><div class="nm" ${fs(fit(d.name, h * 0.115, 20))}>${esc(d.name)}</div><div class="code" ${fs(fit(d.pickup, h * 0.18, 6))}>${esc(shownPickup(d.pickup, o.mask))}</div><div ${fs(h * 0.082)}>${esc((d.children || []).join(', '))}</div>`;
  if (kind === 'KidsChild') return `${logo}<div class="nm" ${fs(fit(d.name, h * 0.165, 14))}>${esc(d.name)}</div><div ${fs(h * 0.095)}>${esc(d.room)} · ${d.age} ${d.age === 1 ? 'ano' : 'anos'}</div>${flagsHTML(d, h * 0.095)}${d.shownCode ? '<div class="code" ' + fs(h * 0.11) + '>' + esc(shownPickup(d.shownCode, o.mask)) + '</div>' : ''}${d.attention ? '<div class="att" ' + fs(h * 0.095) + '>Atenção:<i></i></div>' : ''}`;
  return `${logo}<div class="nm" ${fs(fit(d.name, h * 0.15, 15))}>${esc(d.name)}</div><div ${fs(h * 0.095)}>${esc(d.event)}</div><div class="tag" ${fs(h * 0.082)}>${esc(d.ticket || d.role || '')}</div>`;
}
function labelHTML(kind, media, d, o = {}) {
  const m = MEDIA[media], mm = o.mm || 4, style = `--mm:${mm}px;--w:${m.w};--h:${m.h}`;
  const seed = d.code || d.name;
  if (kind === 'Price') return `<div class="lbl compact" style="${style}">${qrBox(seed, m.h - 8)}<div class="col"><div class="nm" ${fs(fit(d.name, m.h * 0.16, 18))}>${esc(d.name)}</div><div class="code" ${fs(m.h * 0.24)}>${esc(d.price)}</div><div ${fs(m.h * 0.09)}>${esc(d.code)}</div></div></div>`;
  if (m.layout === 'compact') {
    const qr = media === 'Label50x30' ? 18 : m.h - 5, cut = m.head ? m.w - m.head : 0;
    return `<div class="lbl compact" style="${style};${cut ? 'padding-right:' + mmv(cut + 2) : ''}">${qrBox(seed, qr)}<div class="col">${textCol(kind, d, m.h, o)}</div>${cut ? `<span class="cutoff" style="width:${mmv(cut)}" title="Fora do alcance da cabeça"></span>` : ''}</div>`;
  }
  if (m.layout === 'stack') return `<div class="lbl stack" style="${style}"><div class="col">${textCol(kind, d, 46, o)}</div>${qrBox(seed, 30)}</div>`;
  if (m.layout === 'wrist') {
    const sub = kind === 'KidsChild' ? d.room + (d.shownCode ? ' · ' + shownPickup(d.shownCode, o.mask) : '') + (d.attention ? ' · Atenção: ______________' : '') : d.event;
    return `<div class="lbl wrist" style="${style}"><div class="rep" ${fs(6)}>${esc(kind === 'KidsChild' ? 'alva kids' : d.event)}</div><div class="main-b">${qrBox(seed, 21)}<div><div class="nm" ${fs(fit(d.name, 7.4, 24))}>${esc(d.name)}</div><div ${fs(4.8)}>${esc(sub)}</div></div>${kind === 'KidsChild' ? flagsHTML(d, 4.6) : ''}</div><div class="glue"></div></div>`;
  }
  const band = `<div class="band" ${fs(4)}><span class="logo">alva</span><span>${esc(d.event || 'alva kids')}</span></div>`;
  const who = `<div class="nm" ${fs(fit(d.name, m.layout === 'badge' ? 8.4 : 8.8, 14))}>${esc(d.name)}</div><span class="role" ${fs(3.4)}>${esc(d.role || d.ticket || 'Participante')}</span>`;
  if (m.layout === 'badge') return `<div class="lbl badge" style="${style}">${band}<div class="in"><div class="col" style="gap:${mmv(2)}">${who}</div>${qrBox(seed, 26)}</div></div>`;
  if (kind === 'EventLabel') return `<div class="lbl stack" style="${style}">${qrBox(seed, 36)}<div class="col">${textCol(kind, d, 50, o)}</div></div>`;
  return `<div class="lbl badgev" style="${style}">${band}<div class="in">${who}${qrBox(seed, 34)}</div></div>`;
}
const fitMM = (media, maxW, maxH, cap) => +Math.min(maxW / MEDIA[media].w, maxH / MEDIA[media].h, cap).toFixed(2);
function sample(kind, long) {
  const name = long ? 'Maria Fernanda Albuquerque de Vasconcelos' : kind === 'KidsGuardian' ? 'Camila Andrade' : kind === 'KidsChild' ? 'Lia Andrade' : 'Mariana Costa';
  return { name, age: 4, room: 'Sala Sementinha', allergy: true, atypical: false, pickup: 'M7WK2Q', children: ['Lia', 'Miguel'], event: EVENT_NAME, role: 'Participante', ticket: 'Passaporte completo', code: 'exemplo-' + kind };
}

/* ---------- impressoras e fila ---------- */
const prnById = id => S.db.printers.find(p => p.id === id);
const jobById = id => S.db.jobs.find(j => j.id === id);
const capable = kind => S.db.printers.filter(p => p.kinds.includes(kind));
const routeFor = kind => { const l = capable(kind); return l.find(p => p.defaults.includes(kind) && !p.paused) || l.find(p => !p.paused) || l[0] || null; };
const waitingJobs = () => S.db.jobs.filter(j => j.status === 'queued' || j.status === 'printing');
const failedJobs = () => S.db.jobs.filter(j => j.status === 'failed');
const PRN_STATE = { ready: 'Pronta', paper: 'Sem papel', offline: 'Desligada ou sem cabo' };
const pname = id => { const p = prnById(id); return p ? p.name : id ? 'Impressora removida' : 'Sem impressora'; };
const cupomPrinter = () => routeFor('cliente');
const paperCols = () => { const p = cupomPrinter(); return p && p.media === 'T58' ? 32 : 48; };

function newPrinter(f) {
  const model = f.model, kinds = f.roles || MODELS[model].kinds.slice();
  let name = f.name, n = 2; while (S.db.printers.some(p => p.name === name)) name = f.name + ' ' + n++;
  const p = { id: 'p' + Date.now() + Math.floor(Math.random() * 9999), key: f.key, name, conn: f.conn, target: f.target, model, media: f.media, kinds, defaults: kinds.filter(k => !S.db.printers.some(x => x.defaults.includes(k))), paused: false, state: 'ready', tested: null };
  S.db.printers.push(p); return p;
}
function fixDefaults() { Object.keys(KINDS).forEach(k => { const l = capable(k); S.db.printers.forEach(p => { if (!p.kinds.includes(k)) p.defaults = p.defaults.filter(x => x !== k); }); if (l.length && !l.some(p => p.defaults.includes(k))) l[0].defaults.push(k); }); }

function addJob(kind, title, payload, origin) {
  const p = routeFor(kind);
  const j = Object.assign({ id: 'j' + Date.now() + Math.floor(Math.random() * 99999), kind, title, origin, printerId: p ? p.id : '', status: p ? 'queued' : 'failed', at: Date.now(), doneAt: p ? null : Date.now(), tries: 0, attempts: p ? [] : [{ at: Date.now(), ok: false, printer: '', why: 'Nenhuma impressora para este papel' }], retryAt: 0, until: 0 }, payload);
  S.db.jobs.unshift(j); if (S.db.jobs.length > 120) S.db.jobs.length = 120; save(); return j;
}
const printText = (kind, title, text, origin) => addJob(kind, title, { text }, origin);
const printLabel = (kind, data, origin) => { const p = routeFor(kind), media = p ? p.media : Object.keys(MEDIA).find(m => MEDIA_KINDS[m] && MEDIA_KINDS[m].includes(kind)); return addJob(kind, data.name, { label: { media, data } }, origin); };

function finishJob(j, p) {
  const ok = p.state === 'ready';
  j.attempts.push({ at: Date.now(), ok, printer: p.name, why: ok ? '' : PRN_STATE[p.state] }); j.tries++;
  if (ok) { j.status = 'printed'; j.doneAt = Date.now(); return; }
  if (j.tries >= 3) { j.status = 'failed'; j.doneAt = Date.now(); logSync('Impressão', false, j.title + ' não saiu em ' + p.name + ': ' + PRN_STATE[p.state].toLowerCase()); toast('bad', 'Não saiu: ' + j.title + ' · ' + PRN_STATE[p.state].toLowerCase()); }
  else { j.status = 'queued'; j.retryAt = Date.now() + 2500; }
}
function printTick() {
  if (!S.db || !S.term) return;
  const now = Date.now(); let changed = false;
  S.db.printers.forEach(p => {
    const busy = S.db.jobs.find(j => j.status === 'printing' && j.printerId === p.id);
    if (busy) { if (now >= busy.until) { finishJob(busy, p); changed = true; } return; }
    if (p.paused) return;
    for (let i = S.db.jobs.length - 1; i >= 0; i--) {
      const j = S.db.jobs[i];
      if (j.status === 'queued' && j.printerId === p.id && j.retryAt <= now) { j.status = 'printing'; j.until = now + 1500; changed = true; break; }
    }
  });
  if (!changed) return;
  save();
  if (['pqueue', 'pfailed', 'phist'].includes(S.screen) && !S.modal && !S.locked) render();
  else if (S.term && !S.locked && !['login', 'setup', 'sync', 'blocked'].includes(S.screen)) refreshTop();
}
function retryJobs(list, target) {
  let sent = 0;
  list.forEach(j => {
    const p = target ? prnById(target) : capable(j.kind).find(x => !x.paused && x.state === 'ready');
    if (!p) return;
    Object.assign(j, { printerId: p.id, status: 'queued', tries: 0, retryAt: 0, doneAt: null }); sent++;
  });
  save(); return sent;
}

/* ---------- telas da fila ---------- */
const impTabs = cur => `<div class="utabs" role="tablist">${[['pqueue', 'Fila', waitingJobs().length], ['pfailed', 'Não saíram', failedJobs().length], ['phist', 'Histórico'], ['plabels', 'Etiquetas']].map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}${x[2] ? ' (' + x[2] + ')' : ''}</button>`).join('')}</div>`;
const jobTag = j => j.status === 'printing' ? '<span class="tg run">Imprimindo</span>' : j.status === 'queued' ? (j.tries ? `<span class="tg wait">Tentando de novo (${j.tries}/3)</span>` : (prnById(j.printerId) || {}).paused ? '<span class="tg mut">Impressora pausada</span>' : '<span class="tg mut">Na fila</span>') : { printed: '<span class="tg ok">Impressa</span>', failed: '<span class="tg bad">Não saiu</span>', cancelled: '<span class="tg mut">Cancelada</span>' }[j.status];
const jobIcon = j => ic(KINDS[j.kind] ? KINDS[j.kind].icon : 'printer');
function jobRow(j) {
  const why = j.status === 'failed' ? (j.attempts[j.attempts.length - 1] || {}).why || '' : '';
  const acts = j.status === 'failed' ? `<button class="btn sm pri" data-a="jobRetry" data-v="${j.id}">Tentar de novo</button><button class="btn sm" data-a="jobOpen" data-v="${j.id}">Outra impressora</button><button class="btn sm ghost" data-a="jobCancel" data-v="${j.id}" aria-label="Cancelar">${ic('x')}</button>`
    : j.status === 'queued' ? `${jobTag(j)}<button class="btn sm ghost" data-a="jobCancel" data-v="${j.id}" aria-label="Cancelar">${ic('x')}</button>`
      : j.status === 'printed' ? `${jobTag(j)}<button class="btn sm" data-a="jobOpen" data-v="${j.id}">Reimprimir</button>` : jobTag(j);
  return `<div class="job ${j.status === 'printing' ? 'running' : ''}"><span class="ki">${jobIcon(j)}</span><span data-a="jobOpen" data-v="${j.id}" style="cursor:pointer;min-width:0"><b>${esc(j.title)}</b><small class="${why ? 'err' : ''}">${why ? esc(pname(j.printerId) + ': ' + why.toLowerCase()) : esc((KINDS[j.kind] || {}).long + ' · ' + pname(j.printerId) + ' · ' + hhmm(j.doneAt || j.at))}</small></span><span class="acts2">${acts}</span></div>`;
}
const jobList = (l, empty) => `<div class="jobs">${l.length ? l.map(jobRow).join('') : `<div class="empty">${empty}</div>`}</div>`;
const prnBanners = () => S.db.printers.filter(p => !p.paused && p.state !== 'ready').map(p => `<div class="banner">${ic('printer')}<span style="flex:1"><b>${esc(p.name)}: ${PRN_STATE[p.state].toLowerCase()}.</b> ${p.state === 'paper' ? 'Troque o rolo e feche a tampa.' : 'Confira o cabo e se ela está ligada.'}</span><button class="btn sm" data-a="prnFix" data-v="${p.id}">Já resolvi</button></div>`).join('');
const simPrint = () => `<div class="simbar"><span>Simular</span><button data-a="simKids">Check-in no Kids</button><button data-a="simEvent">Check-in no evento</button><button data-a="simPaper">Primeira impressora sem papel</button></div>`;
function pqueueView() {
  return `<div class="pg"><h1>Impressão</h1>${impTabs('pqueue')}<p class="sub">Comprovantes, senhas, cozinha e etiquetas saem daqui. ${S.online ? '' : 'Sem internet o que é deste computador continua saindo.'}</p>${prnBanners()}${jobList(waitingJobs().slice().reverse(), 'Nada esperando.')}
   <div class="tb"><button class="btn" data-a="go" data-v="equip" data-t="prn">${ic('printer')}Impressoras</button><button class="btn" data-a="showQr">${ic('scan')}QR deste computador</button></div>${simPrint()}</div>`;
}
function pfailedView() {
  const f = failedJobs();
  return `<div class="pg"><h1>Impressão</h1>${impTabs('pfailed')}<p class="sub">O que não saiu depois de três tentativas. A venda e o check-in já estão feitos.</p>${prnBanners()}${f.length ? `<div class="tb"><button class="btn pri" data-a="jobRetryAll">Imprimir tudo de novo</button></div>` : ''}${jobList(f, 'Tudo o que foi pedido saiu.')}${simPrint()}</div>`;
}
function phistView() {
  const q = (S.hq || '').toLowerCase(), f = S.hfilter || 'all';
  const l = S.db.jobs.filter(j => (f === 'all' || (f === 'reprint' ? j.reprintOf : j.status === f)) && (!q || j.title.toLowerCase().includes(q)));
  return `<div class="pg"><h1>Impressão</h1>${impTabs('phist')}<p class="sub">Tudo o que este computador recebeu. Toque para ver e reimprimir.</p>
   <div class="tb"><label class="srch">${ic('search')}<input id="hq" value="${esc(S.hq || '')}" placeholder="Buscar" aria-label="Buscar no histórico"></label><div class="seg">${[['all', 'Todas'], ['printed', 'Impressas'], ['failed', 'Não saíram'], ['reprint', 'Reimpressões'], ['cancelled', 'Canceladas']].map(o => `<button data-a="hfilter" data-v="${o[0]}" aria-pressed="${f === o[0]}">${o[1]}</button>`).join('')}</div></div>
   <div class="panel"><table class="tbl"><thead><tr><th>Quando</th><th>O quê</th><th>Impressora</th><th>Origem</th><th>Resultado</th></tr></thead><tbody>${l.map(j => `<tr class="click" data-a="jobOpen" data-v="${j.id}"><td>${dmy(j.at)}</td><td><b>${esc(j.title)}</b><small class="hint3">${esc((KINDS[j.kind] || {}).long || '')}${j.reprintOf ? ' · reimpressão' : ''}</small></td><td>${esc(pname(j.printerId))}</td><td>${esc(j.origin)}</td><td>${jobTag(j)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Nada encontrado.</td></tr>'}</tbody></table></div></div>`;
}
function jobPreview(j) {
  if (j.label) return `<div class="stage" style="min-height:0;padding:18px">${labelHTML(j.kind, j.label.media, j.label.data, { mm: fitMM(j.label.media, 440, 220, 5), mask: true })}${j.kind === 'KidsGuardian' ? '<span class="lblcap">O código de retirada não aparece na tela, só no papel.</span>' : ''}</div>`;
  return `<div class="paper w80 jobpaper"><pre>${esc(j.text || '')}</pre></div>`;
}
function jobOpen(id) {
  const j = jobById(id); if (!j) return;
  const opts = capable(j.kind);
  const steps = j.attempts.length ? `<ul class="tsteps">${j.attempts.map((a, i) => `<li class="${a.ok ? 'ok' : 'bad'}"><i>${a.ok ? '&#10003;' : '&#10005;'}</i><span><b>Tentativa ${i + 1} · ${a.ok ? 'saiu' : esc(a.why.toLowerCase())}</b><small>${esc(a.printer)} · ${dmy(a.at)}</small></span></li>`).join('')}</ul>` : '<p class="note">Ainda sem tentativas.</p>';
  const sel = opts.length && j.status !== 'printing' ? `<select class="inp grow" id="jp" aria-label="Impressora">${opts.map(o => `<option value="${o.id}" ${o.id === j.printerId ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>` : '';
  const btn = j.status === 'failed' ? `<button class="btn ghost" data-a="jobCancel" data-v="${j.id}">Cancelar</button><button class="btn pri" data-a="jobRetry" data-v="${j.id}" ${opts.length ? '' : 'disabled'}>Tentar de novo</button>` : j.status === 'printing' ? '' : j.status === 'queued' ? `<button class="btn ghost" data-a="jobCancel" data-v="${j.id}">Cancelar</button><button class="btn pri" data-a="jobRetry" data-v="${j.id}">Mandar para esta</button>` : `<button class="btn pri" data-a="jobReprint" data-v="${j.id}" ${opts.length ? '' : 'disabled'}>${ic('printer')}Reimprimir</button>`;
  openModal(dlg(esc(j.title), `${jobPreview(j)}<div class="kv"><span>Origem</span><span>${esc(j.origin)} · ${dmy(j.at)}</span><span>Situação</span><span>${jobTag(j)}</span></div>${steps}`, sel + btn), 540);
}

/* ---------- etiquetas ---------- */
function plabelsView() {
  const l = S.lab, kinds = ['KidsChild', 'KidsGuardian', 'EventLabel', 'EventWristband', 'EventBadge', 'Price'];
  if (!kinds.includes(l.kind)) l.kind = kinds[0];
  const medias = Object.keys(MEDIA).filter(m => MEDIA_KINDS[m] && MEDIA_KINDS[m].includes(l.kind));
  if (!medias.includes(l.media)) l.media = medias[0];
  const targets = capable(l.kind), m = MEDIA[l.media];
  return `<div class="pg wide"><h1>Impressão</h1>${impTabs('plabels')}<p class="sub">Os modelos vêm do Alva com o logo da igreja. Aqui você confere como cada um fica em cada papel.</p>
   <div class="seg" style="align-self:flex-start">${kinds.map(k => `<button data-a="labKind" data-v="${k}" aria-pressed="${l.kind === k}">${KINDS[k].long}</button>`).join('')}</div>
   <div class="studio"><div class="panel"><h3>${ic('tag')} Prévia</h3><div class="cont pc">
     <div class="field"><label for="labm">Papel</label><select class="inp" id="labm">${medias.map(x => `<option value="${x}" ${x === l.media ? 'selected' : ''}>${MEDIA[x].name}</option>`).join('')}</select></div>
     <label class="check"><input type="checkbox" id="lablong" ${l.long ? 'checked' : ''}> Simular um nome bem comprido</label>
     ${l.kind === 'Price' ? `<div class="field"><label for="labprod">Produto</label><select class="inp" id="labprod">${items().map(i => `<option value="${i.id}" ${i.id === l.prod ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}</select></div>` : ''}
     ${targets.length ? `<button class="btn pri" data-a="labTest">${ic('printer')}Imprimir</button>` : '<p class="note">Nenhuma impressora deste computador usa este modelo.</p>'}</div></div>
   <div class="stage">${labelHTML(l.kind, l.media, labData(), { mm: fitMM(l.media, 620, 360, 7) })}<span class="lblcap">${m.name}${m.note ? ' · ' + m.note : ''}</span></div></div></div>`;
}
function labData() {
  const l = S.lab;
  if (l.kind !== 'Price') return sample(l.kind, l.long);
  const it = items().find(x => x.id === l.prod) || items()[0];
  return { name: l.long ? it.name + ' edição especial da conferência' : it.name, price: brl(it.price) + (it.unit === 'kg' ? '/kg' : ''), code: it.code };
}

/* ---------- impressoras (aba de Equipamentos) ---------- */
function prnTestHTML(p) {
  const t = S.tests[p.id] || { state: 'idle' };
  if (t.state === 'run') return `<div class="tlisten"><div class="spin"></div><span>Enviando o teste para ${esc(p.name)}…</span></div>`;
  if (t.state === 'ask') { const k = p.kinds[0] || MODELS[p.model].kinds[0]; return `${p.model === 'cupom' ? testPaper(p) : `<div class="lblwrap">${labelHTML(k, p.media, sample(k), { mm: fitMM(p.media, 340, 180, 4) })}</div>`}<b>Saiu certo no papel?</b><div class="tb"><button class="btn sm ok" data-a="prnOk" data-v="${p.id}">Saiu certo</button><button class="btn sm" data-a="prnBad" data-v="${p.id}" data-w="cut">Cortado</button><button class="btn sm" data-a="prnBad" data-v="${p.id}" data-w="skew">Desalinhado</button><button class="btn sm" data-a="prnBad" data-v="${p.id}" data-w="none">Não saiu nada</button></div>`; }
  if (t.state === 'fail') return `<div class="tres bad"><span class="badmark sm">${ic('x')}</span><div><b>${esc(t.title)}</b><small>${esc(t.msg)}</small></div></div><button class="btn sm" data-a="prnTest" data-v="${p.id}">Imprimir outro teste</button>`;
  if (p.tested) return `<div class="tb"><span class="okmark sm">${ic('check')}</span><b style="flex:1">Testada em ${dmy(p.tested)}</b><button class="btn sm" data-a="prnTest" data-v="${p.id}">Testar de novo</button></div>`;
  return `<div class="tb"><span style="flex:1" class="note">Ainda não testada.</span><button class="btn sm" data-a="prnTest" data-v="${p.id}">${ic('printer')}Imprimir teste</button></div>`;
}
const PRN_ADVICE = {
  cut: ['Saiu cortado nas bordas', 'O papel escolhido não é o do rolo. Escolha o certo aqui e no driver do Windows.'],
  skew: ['Saiu desalinhado', 'Imprima duas vezes. Se o desvio crescer, calibre a mídia no driver.'],
  none: ['Não saiu nada', 'Confira se está ligada, com papel e com a tampa fechada, o cabo USB ou a rede.']
};
function printerCard(p) {
  const busy = S.db.jobs.some(j => j.status === 'printing' && j.printerId === p.id);
  const state = p.paused ? '<span class="tg mut">Pausada</span>' : p.state !== 'ready' ? `<span class="tg wait">${PRN_STATE[p.state]}</span>` : busy ? '<span class="tg run">Imprimindo</span>' : '<span class="tg ok">Pronta</span>';
  return `<div class="pcard"><div class="h"><span class="dev ${p.paused ? 'paused' : p.state !== 'ready' ? p.state : busy ? 'printing' : ''}" aria-hidden="true"><u></u><i></i></span><div class="t"><b>${esc(p.name)}</b><small>${p.conn === 'Network' ? 'Rede' : 'Driver do Windows'} · ${esc(p.target)}</small></div>${state}
      <button class="btn sm" data-a="prnPause" data-v="${p.id}">${p.paused ? 'Retomar' : 'Pausar'}</button><button class="btn sm ghost" data-a="prnRemoveAsk" data-v="${p.id}" aria-label="Remover">${ic('trash')}</button></div>
    <div class="cfg"><div class="field"><label for="md_${p.id}">Esta usa o modelo</label><select class="inp" id="md_${p.id}" data-model="${p.id}">${Object.keys(MODELS).map(m => `<option value="${m}" ${p.model === m ? 'selected' : ''}>${MODELS[m].name}</option>`).join('')}</select></div>
      <div class="field"><label for="m_${p.id}">Tamanho do papel</label><select class="inp" id="m_${p.id}" data-media="${p.id}">${MODELS[p.model].media.map(m => `<option value="${m}" ${p.media === m ? 'selected' : ''}>${MEDIA[m].name}</option>`).join('')}</select></div></div>
    <div class="field"><label>O que sai nela</label><div class="kchips">${MODELS[p.model].kinds.map(k => `<button class="kchip" data-a="prnKind" data-v="${p.id}:${k}" aria-pressed="${p.kinds.includes(k)}">${ic(KINDS[k].icon)}${KINDS[k].long}${p.defaults.includes(k) && capable(k).length > 1 ? ' (padrão)' : ''}</button>`).join('')}</div></div>
    ${p.kinds.filter(k => !p.defaults.includes(k) && capable(k).length > 1).map(k => `<button class="btn sm ghost" data-a="prnDefault" data-v="${p.id}:${k}" style="align-self:flex-start">Usar como padrão para ${KINDS[k].long.toLowerCase()}</button>`).join('')}
    <div class="tbox boxed" id="t_${p.id}">${prnTestHTML(p)}</div></div>`;
}
function printersPanel() {
  let found;
  if (S.scan === 'run') found = '<div class="tlisten"><div class="spin"></div><span>Procurando no Windows e na rede local (porta 9100)…</span></div>';
  else if (S.scan === 'done') found = FOUND.map(f => `<div class="found"><span class="t"><b>${esc(f.name)}</b><small>${f.port} · ${esc(f.target)} · ${MEDIA[f.media].name}</small></span>${S.db.printers.some(p => p.key === f.key) ? '<span class="tg ok">Adicionada</span>' : `<button class="btn sm pri" data-a="prnAdd" data-v="${f.key}">Adicionar</button>`}</div>`).join('');
  else found = '<p class="note">Ligue a impressora no computador ou na rede. O programa lista as do Windows e procura as de rede.</p>';
  const cards = S.db.printers.length ? S.db.printers.map(printerCard).join('') : `<div class="pcard"><div class="empty"><b>Nenhuma impressora ainda</b><br>Reconheça as impressoras ao lado e adicione.</div></div>`;
  return `<div class="pgrid"><div class="panel"><h3>${ic('search')} Reconhecer</h3><div class="cont pc">${found}<div class="tb"><button class="btn ${S.scan === 'done' ? '' : 'pri'}" data-a="prnScan" ${S.scan === 'run' ? 'disabled' : ''}>${ic('refresh')}${S.scan === 'done' ? 'Procurar de novo' : 'Reconhecer impressoras'}</button><button class="btn ghost" data-a="prnIp">${ic('plus')}Por IP</button></div></div></div><div class="list">${cards}</div></div>`;
}

PAGES.pqueue = pqueueView; PAGES.pfailed = pfailedView; PAGES.phist = phistView; PAGES.plabels = plabelsView;

const prnRefresh = () => { save(); render(); };
let kidN = 0, evN = 0;
Object.assign(A, {
  jobOpen(v) { jobOpen(v); },
  jobRetry(v) { const j = jobById(v); if (!j) return; const sel = $('#jp'); if (!retryJobs([j], S.modal && sel ? sel.value : '')) return toast('bad', 'Nenhuma impressora pronta para este papel.'); closeModal(); render(); toast('ok', 'De volta à fila.'); },
  jobRetryAll() { const l = failedJobs(), n = retryJobs(l); if (!n) return toast('bad', 'Nenhuma impressora pronta.'); render(); toast('ok', n + ' na fila.'); },
  jobCancel(v) { const j = jobById(v); if (!j || j.status === 'printing') return; j.status = 'cancelled'; j.doneAt = Date.now(); save(); closeModal(); render(); toast('ok', 'Cancelada.'); },
  jobReprint(v) {
    const j = jobById(v), sel = $('#jp'); if (!j) return;
    const go = () => { const n = addJob(j.kind, j.title, j.label ? { label: j.label, reprintOf: j.id } : { text: j.text, reprintOf: j.id }, j.origin); if (sel && sel.value) n.printerId = sel.value; save(); closeModal(); render(); toast('ok', 'Reimpressão na fila de ' + pname(n.printerId) + '.'); };
    if (j.kind === 'KidsGuardian') return askManager('Esta etiqueta tem o código de retirada. Entregue só ao responsável.', () => { logApproval('Reimpressão com código de retirada', j.title); go(); });
    go();
  },
  hfilter(v) { S.hfilter = v; render(); },
  labKind(v) { S.lab.kind = v; render(); },
  labTest() { printLabel(S.lab.kind, labData(), 'Etiqueta avulsa'); toast('ok', 'Na fila de impressão.'); },
  prnScan() { S.scan = 'run'; render(); setTimeout(() => { if (S.scan !== 'run') return; S.scan = 'done'; if (S.screen === 'equip' || S.screen === 'setup') render(); }, 1200); },
  prnAdd(v) { const p = newPrinter(FOUND.find(f => f.key === v)); logSync('Impressoras', true, p.name + ' adicionada'); prnRefresh(); toast('ok', p.name + ' adicionada. Imprima o teste.'); },
  prnIp() {
    openModal(dlg('Impressora de rede', '<div class="field"><label for="ipv">Endereço (IP e porta)</label><input class="inp" id="ipv" placeholder="192.168.0.60:9100" style="font-family:var(--mono)"></div><div class="field"><label for="ipn">Apelido</label><input class="inp" id="ipn" maxlength="40" placeholder="Ex.: Cozinha"></div>', '<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="prnIpSave">Conectar e adicionar</button>'), 440);
  },
  prnIpSave() {
    const raw = ($('#ipv').value || '').trim(), m = raw.match(/^((?:\d{1,3}\.){3}\d{1,3})(?::(\d{2,5}))?$/);
    if (!m || m[1].split('.').some(x => +x > 255)) return toast('bad', 'Informe um IP válido, como 192.168.0.60.');
    const target = m[1] + ':' + (m[2] || 9100);
    if (S.db.printers.some(p => p.target === target)) return toast('bad', 'Esse endereço já está cadastrado.');
    newPrinter({ key: 'ip-' + target, name: ($('#ipn').value || '').trim() || 'Rede ' + m[1], conn: 'Network', target, model: 'cupom', media: 'T80' }); closeModal(); prnRefresh();
  },
  prnKind(v) { const [id, k] = v.split(':'), p = prnById(id); p.kinds = p.kinds.includes(k) ? p.kinds.filter(x => x !== k) : p.kinds.concat(k); fixDefaults(); prnRefresh(); },
  prnDefault(v) { const [id, k] = v.split(':'); S.db.printers.forEach(p => { p.defaults = p.defaults.filter(x => x !== k); }); prnById(id).defaults.push(k); prnRefresh(); },
  prnPause(v) { const p = prnById(v); p.paused = !p.paused; prnRefresh(); },
  prnFix(v) { const p = prnById(v); p.state = 'ready'; prnRefresh(); toast('ok', p.name + ' pronta. Tente de novo o que não saiu.'); },
  prnRemoveAsk(v) { const p = prnById(v); openModal(dlg('Remover impressora', `<p>Remover <b>${esc(p.name)}</b>? O que estiver na fila dela vai para "Não saíram".</p>`, `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" data-a="prnRemove" data-v="${v}">Remover</button>`), 420); },
  prnRemove(v) { const p = prnById(v); waitingJobs().filter(j => j.printerId === v).forEach(j => { j.status = 'failed'; j.doneAt = Date.now(); j.attempts.push({ at: Date.now(), ok: false, printer: p.name, why: 'Impressora removida' }); }); S.db.printers = S.db.printers.filter(x => x.id !== v); fixDefaults(); closeModal(); prnRefresh(); },
  prnTest(v) {
    const p = prnById(v); S.tests[v] = { state: 'run' }; const paint = () => { const el = $('#t_' + v); if (el && prnById(v)) el.innerHTML = prnTestHTML(p); }; paint();
    setTimeout(() => { S.tests[v] = p.state === 'ready' && !S.protoFail ? { state: 'ask' } : { state: 'fail', title: 'Não consegui imprimir: ' + (S.protoFail ? 'sem resposta' : PRN_STATE[p.state].toLowerCase()), msg: PRN_ADVICE.none[1] }; paint(); }, 900);
  },
  prnOk(v) { const p = prnById(v); p.tested = Date.now(); S.tests[v] = { state: 'idle' }; prnRefresh(); toast('ok', p.name + ' testada.'); },
  prnBad(v, e) { const w = PRN_ADVICE[e.target.closest('[data-w]').dataset.w]; prnById(v).tested = null; S.tests[v] = { state: 'fail', title: w[0], msg: w[1] }; prnRefresh(); },
  showQr() {
    openModal(dlg('QR deste computador', `<p class="note">Quem faz o check-in pelo app lê este código (ou escolhe o computador na lista), e a etiqueta sai aqui.</p><div class="stage" style="min-height:0;padding:20px"><div class="lbl stack" style="--mm:4px;--w:60;--h:70">${qrBox('pdv-' + termCode(), 40)}<div class="nm" style="font-size:18px">${esc(termCode())}</div><div>${esc(loja().nome)}</div></div></div>`,
      '<button class="btn" data-a="closeModal">Fechar</button><button class="btn pri" data-a="printQr">Imprimir o QR</button>'), 420);
  },
  printQr() { closeModal(); printText('cliente', 'QR deste computador', '[ QR ]\n' + termCode() + '\n' + loja().nome, 'Equipamentos'); toast('ok', 'QR na fila.'); },
  simKids() {
    const c = CHILDREN[kidN++ % CHILDREN.length], code = 'M' + String(Date.now()).slice(-5);
    printLabel('KidsChild', { name: c.name, age: c.age, room: c.room, allergy: c.allergy, atypical: c.atypical, code: 'k' + code }, 'Check-in no Kids');
    printLabel('KidsGuardian', { name: c.guardian, pickup: code, children: [c.name.split(' ')[0]], code: 'g' + code }, 'Check-in no Kids');
    render(); toast('ok', 'Check-in no Kids: 2 etiquetas.');
  },
  simEvent() {
    const a = ATTENDEES[evN++ % ATTENDEES.length];
    printLabel(capable('EventBadge').length ? 'EventBadge' : 'EventLabel', { name: a.name, role: a.role, ticket: a.ticket, event: EVENT_NAME, code: 'e' + Date.now() }, 'Check-in no evento');
    render(); toast('ok', 'Check-in no evento: ' + a.name + '.');
  },
  simPaper() { const p = S.db.printers[0]; if (!p) return toast('warn', 'Adicione uma impressora.'); p.state = p.state === 'paper' ? 'ready' : 'paper'; prnRefresh(); toast(p.state === 'ready' ? 'ok' : 'warn', p.name + ': ' + PRN_STATE[p.state].toLowerCase() + '.'); }
});
