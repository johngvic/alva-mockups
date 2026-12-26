/* Alva Print Server · protótipo navegável. Simula o app de Windows: instalar, entrar, vincular a estação, impressoras, fila e histórico.
   Nada é impresso de verdade e nada sai deste navegador. A faixa de cima simula check-ins, queda de internet e defeito de impressora. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n, l) => String(n).padStart(l, '0');
const hhmm = t => { const d = new Date(t); return pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2); };
const dmy = t => { const d = new Date(t); return pad(d.getDate(), 2) + '/' + pad(d.getMonth() + 1, 2) + ' ' + hhmm(t); };
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const code6 = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

const IC = {
  home: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
  out: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  wifioff: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/><path d="M3 3l18 18"/>',
  warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  child: '<circle cx="12" cy="7" r="3.5"/><path d="M6 21v-3a6 6 0 0 1 12 0v3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  band: '<rect x="2" y="9" width="20" height="6" rx="3"/><path d="M7 9v6M17 12h1"/>',
  badge: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 15h6M9 18h4"/><circle cx="12" cy="10.5" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2M20 14v6h-6v-2M18 18h2"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------- estado ---------- */
const KEY = 'alva-printserver-v2';
const S = {
  screen: 'install', inst: { step: 'welcome' }, installed: false, tema: 'noite', online: true, regOk: true, blockWhy: 'removed', user: null, term: null, stations: null,
  printers: [], jobs: [], manual: [], man: null, manDone: '', sending: false, nextAt: 0, protoSendFail: false, protoReject: false, synclog: [], ver: APP_VER, protoUpd: 'none', updCheck: null, prefs: { startWin: true, tray: true, sound: true }, paused: false,
  setup: null, scan: null, tests: {}, qtab: 'queue', hfilter: 'all', hq: '', hperiod: 'today', lab: { kind: 'KidsChild', media: 'Roll62x30', long: false, flags: true, printer: '' },
  loginErr: '', hidden: false, quit: false, trayMenu: false, balloon: null, lastClaim: null, kidN: 0, evN: 0, nowKey: '', modal: false
};
const KEEP = ['installed', 'tema', 'term', 'stations', 'printers', 'jobs', 'manual', 'synclog', 'ver', 'prefs', 'user', 'kidN', 'evN'];
function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j) KEEP.forEach(k => { if (j[k] !== undefined) S[k] = j[k]; }); } catch (e) { /* sem armazenamento: segue em memória */ }
  if (!S.stations) S.stations = JSON.parse(JSON.stringify(STATIONS));
  S.jobs.forEach(j => { if (j.status === 'printing') j.status = 'queued'; });
  S.man = emptyMan();
  S.screen = S.installed ? 'login' : 'install';
}
function save() { try { const o = {}; KEEP.forEach(k => { o[k] = S[k]; }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ok */ } }
function logSync(kind, ok, msg) { S.synclog.unshift({ at: Date.now(), kind, ok, msg }); if (S.synclog.length > 80) S.synclog.length = 80; save(); }

const station = code => S.stations.find(s => s.code === code);
const church = () => CHURCHES.find(c => c.id === ((S.setup && S.setup.church) || (S.term && S.term.church) || 'sede'));
const agent = () => station((S.setup && S.setup.code) || (S.term && S.term.code));
const agentModels = () => { const a = agent(); return a ? a.models : Object.keys(MODELS); };
const agentKinds = () => Object.keys(KINDS).filter(k => agentModels().some(m => MODELS[m].kinds.includes(k)));
const canKids = () => agentKinds().includes('KidsChild');
const modelOf = media => Object.keys(MODELS).find(m => MODELS[m].media.includes(media));
const modelNames = () => agentModels().map(m => MODELS[m].name).join(', ');
const orgName = () => ORGS.find(o => o.id === church().org).name;
const printer = id => S.printers.find(p => p.id === id);
const jobById = id => S.jobs.find(j => j.id === id);
const byStatus = (...st) => S.jobs.filter(j => st.includes(j.status));
const waiting = () => byStatus('queued', 'printing');
const failed = () => byStatus('failed');
const isToday = t => new Date(t).toDateString() === new Date().toDateString();
const printedToday = () => S.jobs.filter(j => j.status === 'printed' && isToday(j.doneAt));
const STATE_TXT = { ready: 'Pronta', paper: 'Sem papel', offline: 'Desligada ou sem cabo' };

/* ---------- avisos e janelas ---------- */
function toast(kind, msg) {
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.innerHTML = (kind === 'ok' ? ic('check') : '') + '<span>' + esc(msg) + '</span>';
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3800);
}
function openModal(html, w) {
  S.modal = true; const m = $('#modal');
  m.innerHTML = `<div class="scrim" data-a="scrim"><div class="dlg" style="--dw:${w || 560}px" role="dialog" aria-modal="true">${html}</div></div>`; m.classList.add('on');
}
function closeModal() { S.modal = false; const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; }
const dlg = (title, body, foot) => `<header><h2>${title}</h2><button class="xbtn" data-a="closeModal" aria-label="Fechar">${ic('x')}</button></header><div class="cont">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}`;

/* ---------- desenho da etiqueta ---------- */
function qrSVG(seed) {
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
const qrBox = (seed, side) => `<span class="qrbox" style="width:${mmv(side)};height:${mmv(side)}">${qrSVG(seed)}</span>`;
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

/* ---------- roteamento, pedidos e fila ---------- */
const capable = kind => S.printers.filter(p => p.kinds.includes(kind));
function routeFor(kind) { const l = capable(kind); return l.find(p => p.defaults.includes(kind)) || l[0] || null; }
function makeJob(kind, data, printerId, origin, extra) {
  return Object.assign({ id: uid(), group: '', kind, title: data.name, data, printerId, origin, status: 'queued', at: Date.now(), doneAt: null, tries: 0, attempts: [], retryAt: 0, until: 0 }, extra || {});
}
function makeRouted(kind, data, origin, extra) {
  const p = routeFor(kind);
  return makeJob(kind, data, p ? p.id : '', origin, p ? extra : Object.assign({}, extra, { status: 'failed', doneAt: Date.now(), attempts: [{ at: Date.now(), ok: false, printer: '', why: 'Nenhuma impressora para o modelo' }] }));
}
function warnNoPrint(list) {
  const n = list.filter(j => j.status === 'failed').length; if (!n) return false;
  logSync('Falha', false, 'Não imprimiu: ' + plural(n, 'etiqueta sem impressora', 'etiquetas sem impressora') + ' para o modelo');
  toast('bad', 'Não imprimiu: não há impressora para o modelo.'); notify('bad', 'Não imprimiu', 'Ligue a impressora e toque em Imprimir etiquetas.'); return true;
}
function push(list) { S.jobs.unshift(...list.slice().reverse()); if (S.jobs.length > 160) S.jobs.length = 160; if (S.online) S.lastClaim = Date.now(); save(); }
function canReceive() {
  if (!S.term) { toast('warn', 'Configure o computador primeiro (ou entre com a conta demo).'); return false; }
  if (S.screen === 'blocked' || S.screen === 'setup') { toast('warn', 'Este computador não está recebendo a fila agora.'); return false; }
  if (!S.online) { toast('warn', 'Sem internet: o pedido não chega a este computador. Para quem está no balcão, use a Impressão manual.'); return false; }
  if (S.quit) { toast('warn', 'O programa está encerrado: o pedido espera no Alva.'); return false; }
  return true;
}
function kidsCheckin() {
  if (!canReceive()) return;
  const c = CHILDREN[S.kidN % CHILDREN.length], two = S.kidN % 3 === 0; S.kidN++;
  const kids = [c]; if (two) kids.push({ name: 'Miguel ' + c.name.split(' ').pop(), age: 8, room: 'Sala Embaixadores', allergy: false, atypical: false, guardian: c.guardian });
  const group = uid(), origin = 'Check-in no Kids';
  /* um código por criança: a etiqueta dela e a do responsável, com o código dela */
  const list = kids.flatMap(k => [makeRouted('KidsChild', { name: k.name, age: k.age, room: k.room, allergy: k.allergy, atypical: k.atypical, code: uid() }, origin, { group }),
    makeRouted('KidsGuardian', { name: c.guardian, pickup: code6(), children: [k.name.split(' ')[0]], code: uid() }, origin, { group })]);
  push(list); logSync('Fila', true, plural(list.length, 'etiqueta recebida', 'etiquetas recebidas') + ' do Kids');
  if (!warnNoPrint(list)) notify('ok', 'Check-in no Kids', plural(list.length, 'etiqueta na fila', 'etiquetas na fila'));
  liveRefresh();
}
function eventCheckin() {
  if (!canReceive()) return;
  const a = ATTENDEES[S.evN % ATTENDEES.length]; S.evN++;
  let kinds = ['EventBadge', 'EventWristband'].filter(k => routeFor(k));
  if (!kinds.length && routeFor('EventLabel')) kinds = ['EventLabel'];
  if (!kinds.length) { kinds = ['EventBadge', 'EventWristband'].filter(k => agentKinds().includes(k)); if (!kinds.length) kinds = ['EventLabel']; }
  const group = uid(), list = kinds.map(k => makeRouted(k, { name: a.name, role: a.role, ticket: a.ticket, event: EVENT_NAME, code: uid() }, 'Check-in no evento', { group }));
  push(list);
  logSync('Fila', true, 'Check-in de ' + EVENT_NAME + ': ' + plural(kinds.length, 'impressão recebida', 'impressões recebidas'));
  if (!warnNoPrint(list)) notify('ok', 'Check-in no evento', a.name);
  liveRefresh();
}
function notify(kind, title, msg) { S.balloon = { kind, title, msg }; if (S.hidden) renderTray(); }
function finishJob(j, p) {
  const ok = p.state === 'ready';
  j.attempts.push({ at: Date.now(), ok, printer: p.name, why: ok ? '' : STATE_TXT[p.state] });
  j.tries++;
  if (ok) { j.status = 'printed'; j.doneAt = Date.now(); if (j.eraseAfter) eraseSent(j); return; }
  if (j.tries >= 3) {
    j.status = 'failed'; j.doneAt = Date.now(); logSync('Falha', false, 'Etiqueta de ' + j.title + ' não saiu em ' + p.name + ': ' + STATE_TXT[p.state].toLowerCase());
    toast('bad', 'Não saiu: ' + j.title + ' · ' + STATE_TXT[p.state].toLowerCase()); notify('bad', 'Uma etiqueta não saiu', p.name + ': ' + STATE_TXT[p.state].toLowerCase());
  } else { j.status = 'queued'; j.retryAt = Date.now() + 3200; }
}
function tick() {
  if (!S.term || S.quit || S.paused || ['install', 'setup', 'blocked', 'sync'].includes(S.screen)) return;
  const now = Date.now(); let changed = false;
  byStatus('queued').forEach(j => { if (now - j.at > 3600e3) { j.status = 'expired'; j.doneAt = now; changed = true; logSync('Fila', 'wait', 'Etiqueta de ' + j.title + ' venceu na fila e não foi impressa'); } });
  S.printers.forEach(p => {
    const busy = S.jobs.find(j => j.status === 'printing' && j.printerId === p.id);
    if (busy) { if (now >= busy.until) { finishJob(busy, p); changed = true; } return; }
    if (p.paused) return;
    for (let i = S.jobs.length - 1; i >= 0; i--) {
      const j = S.jobs[i];
      if (j.status === 'queued' && j.printerId === p.id && j.retryAt <= now) { j.status = 'printing'; j.until = now + 2300; changed = true; break; }
    }
  });
  if (changed) { save(); liveRefresh(); }
}

/* ---------- peças comuns ---------- */
function devHTML(p, printing) { return `<span class="dev ${p.paused ? 'paused' : p.state !== 'ready' ? p.state : printing ? 'printing' : ''}" aria-hidden="true"><u></u><i></i></span>`; }
function stateTag(p) {
  if (p.paused) return '<span class="tg mut">Pausada</span>';
  if (p.state !== 'ready') return `<span class="tg wait">${STATE_TXT[p.state]}</span>`;
  return S.jobs.some(j => j.status === 'printing' && j.printerId === p.id) ? '<span class="tg run">Imprimindo</span>' : '<span class="tg ok">Pronta</span>';
}
function jobTag(j) {
  if (j.status === 'printing') return '<span class="tg run">Imprimindo</span>';
  if (j.status === 'queued') { const p = printer(j.printerId); return j.tries ? `<span class="tg wait">Tentando de novo (${j.tries}/3)</span>` : p && p.paused ? '<span class="tg mut">Aguardando impressora</span>' : '<span class="tg mut">Na fila</span>'; }
  return { printed: '<span class="tg ok">Impressa</span>', failed: '<span class="tg bad">Não saiu</span>', cancelled: '<span class="tg mut">Cancelada</span>', expired: '<span class="tg wait">Venceu na fila</span>' }[j.status];
}
const pname = id => { const p = printer(id); return p ? p.name : id ? 'Impressora removida' : 'Sem impressora'; };
const lastWhy = j => { const a = j.attempts[j.attempts.length - 1]; return a && !a.ok ? a.why : ''; };

/* ---------- telas: instalar, entrar, vincular ---------- */
function render() {
  document.documentElement.setAttribute('data-tema', S.tema);
  renderProto(); S.nowKey = '';
  $('#wintitle').textContent = S.screen === 'install' ? 'Instalação do Alva Print Server' : 'Alva Print Server';
  const app = $('#app');
  const views = { install: installView, login: loginView, setup: setupView, blocked: blockedView, sync: syncView };
  const pages = { home: homeView, manual: manualView, history: historyView, printers: printersView, labels: labelsView, synclog: syncLogView, config: configView };
  app.innerHTML = views[S.screen] ? views[S.screen]() : shell(pages[S.screen]());
  if (S.screen === 'sync') runSync();
  if (S.screen === 'home') paintHome();
  renderTray();
}
function rerender() { const el = $('.eqwrap') || $('.body'), top = el ? el.scrollTop : 0; render(); const e2 = $('.eqwrap') || $('.body'); if (e2) e2.scrollTop = top; }
function renderProto() {
  const p = S.printers[0];
  $('#proto').innerHTML = `<b>Protótipo</b>
   <button class="pb hot" data-a="kids" type="button">Check-in no Kids</button><button class="pb hot" data-a="event" type="button">Check-in no evento</button>
   <span class="sw" role="switch" tabindex="0" aria-pressed="${S.online}" data-a="toggleNet"><i></i>Internet ${S.online ? 'ligada' : 'caída'}</span>
   <span class="sw" role="switch" tabindex="0" aria-pressed="${S.protoSendFail}" data-a="toggleSendFail"><i></i>Envio de check-in falhando</span>
   <span class="sw" role="switch" tabindex="0" aria-pressed="${S.protoReject}" data-a="toggleReject"><i></i>Alva recusando o check-in</span>
   <span class="sw" role="switch" tabindex="0" aria-pressed="${!!p && p.state === 'paper'}" data-a="toggleFault"><i></i>Primeira impressora sem papel</span>
   <span class="sw" role="switch" tabindex="0" aria-pressed="${S.regOk}" data-a="toggleReg"><i></i>Print Agent vinculado no web</span>
   <button class="pb" data-a="moveStation" type="button">Simular: vinculado a outro computador</button>
   <button class="pb" data-a="closeChurch" type="button">Simular: igreja encerrada</button>
   <button class="pb" data-a="toggleUpd" type="button">Atualização: ${S.protoUpd === 'none' ? 'em dia' : S.protoUpd === 'opt' ? 'nova versão' : 'obrigatória'}</button>
   <span class="grow"></span>
   <button class="pb" data-a="showInstall" type="button">Ver o instalador</button>
   <button class="pb" data-a="tema" type="button">Tema: ${S.tema === 'noite' ? 'noite' : 'dia'}</button><button class="pb" data-a="reset" type="button">Reiniciar demonstração</button>`;
}
function installView() {
  const st = S.inst.step;
  const head = `<div class="hdr"><span class="appicon">${ic('printer')}</span><div><h2 style="margin:0">Alva Print Server</h2><p class="note">Versão ${APP_VER} · etiquetas, pulseiras e crachás da igreja</p></div></div>`;
  let b;
  if (st === 'welcome') b = `<p class="note">Este programa transforma este computador em um Print Agent do Alva: ligue a impressora, diga o modelo e quem faz o check-in pelo app ou pelo painel vê a etiqueta sair aqui.</p>
      <div class="field"><label for="dir">Pasta de instalação</label><input class="inp mono" id="dir" readonly value="C:\\Users\\recepcao\\AppData\\Local\\Alva\\PrintServer"></div>
      <label class="check"><input type="checkbox" checked> Criar atalho na área de trabalho</label>
      <label class="check"><input type="checkbox" id="startw" ${S.prefs.startWin ? 'checked' : ''}> Iniciar junto com o Windows, na bandeja</label>
      <button class="btn pri lg" data-a="installGo">Instalar</button><p class="note">Instala só para o seu usuário do Windows, sem pedir senha de administrador. As impressoras precisam estar com o driver instalado.</p>`;
  else if (st === 'run') b = ['Copiando os arquivos', 'Preparando o banco local criptografado', 'Registrando o início com o Windows', 'Conferindo os drivers de impressora'].map((t, i) => `<div class="step" id="in${i}"><div class="h"><span>${t}</span></div><div class="bar"><i></i></div></div>`).join('');
  else b = `<div class="okcard"><div class="okmark">${ic('check')}</div><div><b>Instalado</b><p class="note">Agora é escolher a organização, a igreja e qual Print Agent é este computador.</p></div></div><button class="btn ok lg" data-a="installDone">Abrir o Alva Print Server</button>`;
  return `<div class="center"><div class="setupbox">${head}${b}</div></div>`;
}
function runInstall() {
  let i = 0;
  const step = () => {
    if (S.screen !== 'install' || S.inst.step !== 'run') return;
    const el = $('#in' + i);
    if (!el) { S.inst.step = 'done'; render(); return; }
    $('i', el).style.width = '100%'; el.classList.add('done'); i++; setTimeout(step, 560);
  };
  setTimeout(step, 200);
}
function heroHTML(sub, art) {
  const demo = art ? `<div class="heroart"><div class="mhead"><div class="nm"><span>Recepção</span><span class="led"></span></div><div class="mslot"></div></div><div class="paperway"><div class="out">${labelHTML('KidsChild', 'Roll62x30', sample('KidsChild'), { mm: 3.7 })}</div></div></div>` : '';
  return `<div class="hero"><div class="brandline">alva <span>PRINT SERVER</span></div>
    <h1>A etiqueta sai antes de a criança chegar à sala.</h1><p>${sub || 'Liga as impressoras da recepção ao Alva: etiquetas do Kids, crachás e pulseiras dos eventos.'}</p>
    <ul><li>${ic('check')}Imprime sozinho, mesmo com ninguém logado</li><li>${ic('check')}Mostra o que falhou e reimprime em um toque</li><li>${ic('check')}Etiqueta, pulseira e crachá no mesmo programa</li></ul>${demo}</div>`;
}
function termCard() {
  if (!S.term) return `<div class="termcard off"><span class="ti">${ic('printer')}</span><div><b>Computador ainda não configurado</b><small>A conta demo já vem pronta, com impressoras e histórico.</small></div></div>`;
  return `<div class="termcard"><span class="ti">${ic('printer')}</span><div><b>${esc(S.term.name)}</b><small>${esc(church().name)} · ${esc(orgName())}</small></div><code>${esc(S.term.code)}</code></div>`;
}
const bgNote = () => {
  if (!S.term) return '';
  if (S.paused) return 'Impressão pausada pela bandeja.';
  const w = waiting().length, f = failed().length;
  return 'Impressão em segundo plano ativa: ' + (w ? plural(w, 'etiqueta na fila', 'etiquetas na fila') : 'nada na fila') + (f ? ' · ' + plural(f, 'não saiu', 'não saíram') : '') + (S.manual.length ? ' · ' + pendingText(S.manual.length) : '') + (S.online ? '.' : '. Sem internet: sem pedidos novos.');
};
function loginView() {
  const err = S.loginErr ? `<div class="banner">${ic('x')}<span>${esc(S.loginErr)}</span></div>` : '';
  return `<div class="login">${heroHTML('', true)}<div class="formwrap"><div class="form"><h2>Entrar</h2>${termCard()}
      ${!S.online ? `<div class="banner">${ic('wifioff')}<span>${S.user ? 'Sem internet. Dá para entrar com os dados do último acesso.' : 'Sem internet. O primeiro acesso precisa de conexão.'}</span></div>` : ''}${err}
      <div class="field"><label for="em">E-mail</label><input class="inp" id="em" type="email" autocomplete="username" placeholder="voce@${esc(church().domain)}"></div>
      <div class="field"><label for="pw">Senha</label><input class="inp" id="pw" type="password" autocomplete="current-password" placeholder="Qualquer senha, é um protótipo"></div>
      <button class="btn pri lg" data-a="login">Entrar</button><button class="btn lg" data-a="demo">${ic('spark')}Entrar com conta demo</button>
      ${S.term ? `<p class="note">Só usuários da ${esc(church().name)} entram neste computador.</p><p class="note" id="bgnote">${esc(bgNote())}</p>` : ''}
      <div class="sep2"><button class="btn sm" data-a="reconfig">${ic('gear')}${S.term ? 'Reconfigurar este computador' : 'Configurar este computador'}</button><button class="btn sm ghost" data-a="quickTest">${ic('printer')}Testar impressão sem entrar</button></div></div></div></div>`;
}
const SETUP_STEPS = ['Super operador', 'Organização e igreja', 'Print Agent', 'Baixar os modelos'];
function setupView() {
  const st = S.setup, idx = { cred: 0, church: 1, station: 2, done: 3 }[st.step];
  const bar = `<p class="stepline">Passo ${idx + 1} de ${SETUP_STEPS.length} · ${SETUP_STEPS[idx]}</p>`;
  const err = st.err ? `<div class="banner">${ic('x')}<span>${esc(st.err)}</span></div>` : '';
  let b;
  if (st.step === 'cred') b = `<h2>Configurar este computador</h2><p class="note">Só um super operador faz isso, uma vez por computador. É preciso estar com internet.</p>${bar}${err}
      <div class="field"><label for="em">E-mail do super operador</label><input class="inp" id="em" type="email" placeholder="super@alva.org"></div>
      <div class="field"><label for="pw">Senha</label><input class="inp" id="pw" type="password" placeholder="Qualquer senha, é um protótipo"></div>
      <button class="btn pri lg" data-a="setupLogin">Entrar</button><button class="btn lg" data-a="setupDemo">${ic('spark')}Entrar como super operador (demo)</button>
      <button class="btn ghost sm" data-a="setupCancel" style="align-self:flex-start">Voltar ao login</button>`;
  else if (st.step === 'church') b = `<h2>De qual igreja é este computador?</h2>${bar}
      <div class="field"><label for="stOrg">Organização</label><select class="inp" id="stOrg">${ORGS.map(o => `<option value="${o.id}" ${o.id === CHURCHES.find(c => c.id === st.church).org ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="stCh">Igreja</label><select class="inp" id="stCh">${CHURCHES.filter(c => c.org === CHURCHES.find(x => x.id === st.church).org).map(c => `<option value="${c.id}" ${c.id === st.church ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <p class="note">Só usuários desta igreja poderão entrar, e as etiquetas saem com o nome e o logo dela.</p>
      <div class="tb"><button class="btn" data-a="setupBack">Voltar</button><button class="btn pri lg grow" data-a="setupNext">Continuar</button></div>`;
  else if (st.step === 'station') {
    const list = S.stations.filter(s => s.church === st.church), sel = station(st.code), other = sel && sel.inst && sel.inst.machine !== MACHINE ? sel.inst : null;
    const chip = s => !s.inst ? '<span class="tg ok">Livre</span>' : s.inst.machine === MACHINE ? '<span class="tg ok">Já é este computador</span>' : '<span class="tg wait">Em uso em ' + esc(s.inst.machine) + '</span>';
    b = `<h2>Qual Print Agent é este computador?</h2><p class="note">Os Print Agents de ${esc(church().name)} vêm do Alva Web (Administração › Equipamentos). Cada um é um computador só.</p>${bar}${err}
      ${list.length ? `<div class="list">${list.map(s => `<button class="opt" data-a="setupPick" data-v="${s.code}" aria-pressed="${st.code === s.code}"><span class="rad"></span><span style="flex:1;min-width:0"><b>${esc(s.name)}</b><span class="d mono">${s.code}</span><span class="d">Modelos: ${s.models.map(m => MODELS[m].name).join(', ')}${s.inst ? ' · último contato ' + esc(s.inst.seen) : ''}</span></span>${chip(s)}</button>`).join('')}</div>` : `<div class="banner info">${ic('printer')}<span>Nenhum Print Agent cadastrado nesta igreja. Cadastre no Alva Web e volte aqui.</span></div>`}
      ${other ? `<div class="banner">${ic('refresh')}<span><b>Este Print Agent está em ${esc(other.machine)} (IP ${esc(other.ip)}).</b> Ao continuar, ele é desvinculado de lá e aquele computador para de imprimir.</span></div>` : ''}
      <div class="tb"><button class="btn" data-a="setupBack">Voltar</button><button class="btn pri lg grow" data-a="setupRegister" ${st.busy || !st.code ? 'disabled' : ''}>${st.busy ? 'Vinculando no Alva Web…' : other ? 'Desvincular de lá e usar aqui' : 'Este computador é este Print Agent'}</button></div>`;
  } else {
    const s = station(st.code);
    b = `<h2>Tudo certo</h2>${bar}<div class="okcard"><div class="okmark">${ic('check')}</div><div class="kv" style="flex:1"><span>Igreja</span><span>${esc(church().name)}</span><span>Organização</span><span>${esc(orgName())}</span><span>Print Agent</span><span>${esc(s.name)}</span><span>Código</span><span class="mono">${s.code}</span><span>Modelos</span><span>${modelNames()}</span><span>Configurada por</span><span>${esc(st.user)}</span></div></div>
      <div class="banner info">${ic('lock')}<span>A impressão passa a usar a credencial deste computador. Trocar a senha de alguém não derruba a fila no meio do culto.</span></div>
      <div class="banner info">${ic('printer')}<span>Ao concluir, abre a tela de Impressoras: lá você liga cada impressora a um modelo e imprime o teste.</span></div>
      <div class="tb"><button class="btn" data-a="setupBack">Voltar</button><button class="btn ok lg grow" data-a="setupFinish">Baixar os modelos e concluir</button></div>`;
  }
  return `<div class="login">${heroHTML('Antes de imprimir, o computador é ligado a uma igreja e a um Print Agent. Assim ele sabe qual fila é a dele e quais modelos baixar.')}<div class="formwrap"><div class="form">${b}</div></div></div>`;
}
function blockedView() {
  if (S.blockWhy === 'closed') {
    const held = waiting().length + S.manual.length;
    return `<div class="center"><div class="box" style="align-items:center;text-align:center"><div class="badmark">${ic('lock')}</div><h2>Igreja encerrada</h2>
    <p class="note">Esta igreja não está mais ativa neste Alva. O computador tentou enviar o que estava na fila e parou. Para continuar, limpe a fila ou troque de igreja.</p>
    ${held ? `<div class="banner info">${ic('lock')}<span>${plural(held, 'item retido', 'itens retidos')} neste computador. Nada é enviado nem impresso até limpar a fila ou trocar de igreja.</span></div>` : ''}
    <div class="tb">${held ? `<button class="btn bad lg" data-a="askClearQueue">Limpar fila</button>` : ''}<button class="btn pri lg" data-a="reconfig">Trocar de igreja</button></div></div></div>`;
  }
  const moved = S.blockWhy === 'moved', s = S.term && station(S.term.code), where = s && s.inst ? s.inst.machine : 'outro computador';
  return `<div class="center"><div class="box" style="align-items:center;text-align:center"><div class="badmark">${ic('lock')}</div><h2>${moved ? 'Print Agent vinculado a outro computador' : 'Computador desvinculado'}</h2>
    <p class="note">${moved ? `O Print Agent <b class="mono">${esc(S.term.code)}</b> agora está em <b>${esc(where)}</b>. Este computador parou de buscar a fila.` : `No Alva Web, este computador foi desvinculado do Print Agent <b class="mono">${esc(S.term.code)}</b> (ou o cadastro foi excluído). Reconfigure para continuar.`}</p>
    ${waiting().length ? `<div class="banner info">${ic('refresh')}<span>${plural(waiting().length, 'etiqueta esperava', 'etiquetas esperavam')} na fila e continua no Alva para o Print Agent certo.</span></div>` : ''}
    ${S.manual.length ? `<div class="banner info">${ic('refresh')}<span>${pendingText(S.manual.length)}: continuam guardados neste computador e saem para o Alva mesmo com o computador bloqueado.</span></div>` : ''}
    <button class="btn pri lg" data-a="reconfig">Reconfigurar este computador</button></div></div>`;
}
function syncView() {
  const st = [['Configurações', 'Print Agent, igreja e parâmetros'], ['Modelos da igreja', modelNames() + ', com o logo'], ['Impressoras', plural(S.printers.length, 'impressora', 'impressoras')], ...(canKids() ? [['Salas e horários', 'Sem nomes de crianças']] : []), ['Fila', plural(waiting().length, 'etiqueta esperando', 'etiquetas esperando')]];
  return `<div class="center"><div class="box"><div><h2>Baixando os dados da igreja</h2><p class="note">${esc(church().name)}. Depois disto o computador fica ouvindo a fila.</p></div>${st.map((s, i) => `<div class="step" id="st${i}"><div class="h"><span>${s[0]}</span><span>${s[1]}</span></div><div class="bar"><i></i></div></div>`).join('')}</div></div>`;
}
let syncTimer = null, afterSync = 'home';
function runSync() {
  clearTimeout(syncTimer);
  const done = () => { S.screen = afterSync; afterSync = 'home'; S.lastClaim = Date.now(); render(); };
  if (S.online && !S.regOk) { S.screen = 'blocked'; render(); return; }
  if (!S.online) { toast('warn', 'Sem internet: usando os dados já baixados.'); syncTimer = setTimeout(done, 500); return; }
  let i = 0;
  const step = () => {
    if (S.screen !== 'sync') return;
    const el = $('#st' + i);
    if (!el) { logSync('Dados', true, 'Configurações, modelos e logo baixados'); done(); return; }
    $('i', el).style.width = '100%'; el.classList.add('done'); i++; syncTimer = setTimeout(step, 430);
  };
  syncTimer = setTimeout(step, 200);
}

/* ---------- casco ---------- */
function topHTML() {
  const n = S.manual.length;
  const chipP = S.online && n ? `<button class="chip off" data-a="showPending" title="Ver o que falta enviar"><i></i>${pendingText(n)}</button>` : '';
  const chip = !S.online ? (n ? `<button class="chip off" data-a="showPending" title="Ver o que falta enviar"><i></i>Sem internet · ${pendingText(n)}</button>` : `<button class="chip off" data-a="go" data-v="synclog"><i></i>Sem internet · sem pedidos novos</button>`)
    : S.paused ? `<button class="chip off" data-a="togglePause"><i></i>Impressão pausada · retomar</button>`
    : `<button class="chip" data-a="go" data-v="synclog"><i></i>Online · ouvindo a fila</button>`;
  const upd = S.protoUpd !== 'none' ? `<button class="chip off" data-a="go" data-v="config"><i></i>${S.protoUpd === 'must' ? 'Atualização obrigatória' : 'Nova versão ' + APP_NEW}</button>` : '';
  const eqs = S.printers.slice(0, 5).map(p => `<button class="eq ${p.paused ? 'off' : p.state !== 'ready' ? 'wait' : ''}" data-a="go" data-v="printers" title="${esc(p.name)}: ${p.paused ? 'pausada' : STATE_TXT[p.state].toLowerCase()}" aria-label="${esc(p.name)}">${ic('printer')}<i></i></button>`).join('');
  return `<div class="where"><b>${esc(S.term.name)}</b><span>${esc(S.term.code)} · ${esc(church().name)}</span></div><span class="grow"></span><span class="eqs">${eqs}</span>${upd}${chip}${chipP}<div class="who"><span class="av">${esc((S.user || 'OP').slice(0, 2).toUpperCase())}</span>${esc(S.user || 'Operador')}</div>`;
}
function railHTML() {
  const nav = [['home', 'Painel', 'home', 'F1'], ...(canKids() ? [['manual', 'Impressão manual', 'child', 'F2']] : []), ['history', 'Histórico', 'clock', 'F5'], ['printers', 'Impressoras', 'printer', 'F6'], ['labels', 'Modelos', 'tag', 'F4'], ['synclog', 'Sync', 'refresh', 'F8'], ['config', 'Ajustes', 'gear', 'F7']];
  const f = failed().length;
  return `<div class="logo">alva<small>PRINT</small></div>${nav.map(n => `<button data-a="go" data-v="${n[0]}" ${S.screen === n[0] ? 'aria-current="page"' : ''}>${ic(n[2])}${n[1]}<kbd>${n[3]}</kbd>${n[0] === 'home' && f ? `<em>${f}</em>` : ''}</button>`).join('')}<span class="sp"></span><button data-a="logout">${ic('out')}Sair</button>`;
}
function shell(inner) { return `<div class="shell"><nav class="rail" aria-label="Menu">${railHTML()}</nav><div class="main"><header class="top">${topHTML()}</header><div class="body">${inner}</div></div></div>`; }
function liveRefresh() {
  if (S.hidden) renderTray();
  if (S.screen === 'login') { const e = $('#bgnote'); if (e) e.textContent = bgNote(); return; }
  if (!$('.shell')) return;
  $('.top').innerHTML = topHTML(); $('.rail').innerHTML = railHTML();
  if (S.screen === 'home') paintHome();
  if (S.screen === 'history') { const b = $('#hbody'); if (b) b.innerHTML = histRows(); }
  if (S.screen === 'printers') S.printers.forEach(p => { const el = $('#ps_' + p.id); if (el) el.innerHTML = stateTag(p); });
}

/* ---------- painel ---------- */
function homeView() {
  return `<div class="dash"><section class="dmain"><div class="cards" id="cards"></div><div id="alerts"></div><div class="utabs" role="tablist" id="qtabs"></div><div id="qlist"></div>
    <h2>Impressoras <button class="btn sm ghost" data-a="go" data-v="printers">${ic('plus')}Adicionar ou testar</button><button class="btn sm ghost" data-a="showQr">${ic('qr')}QR deste Print Agent</button></h2><div class="ptiles" id="ptiles"></div></section>
    <aside class="now" id="now" aria-label="Saindo agora"></aside></div>`;
}
function jobRow(j) {
  const acts = j.status === 'failed' && !j.printerId ? `<button class="btn sm pri" data-a="printFailed" data-v="${j.id}">Imprimir etiquetas</button><button class="btn sm ghost" data-a="cancelJob" data-v="${j.id}" aria-label="Cancelar">${ic('x')}</button>`
    : j.status === 'failed' ? `<button class="btn sm pri" data-a="retry" data-v="${j.id}">Tentar de novo</button><button class="btn sm" data-a="detail" data-v="${j.id}">Outra impressora</button><button class="btn sm ghost" data-a="cancelJob" data-v="${j.id}" aria-label="Cancelar">${ic('x')}</button>`
    : j.status === 'queued' ? `${jobTag(j)}<button class="btn sm ghost" data-a="cancelJob" data-v="${j.id}" aria-label="Cancelar">${ic('x')}</button>`
    : j.status === 'printed' && !j.erased ? `${jobTag(j)}<button class="btn sm" data-a="detail" data-v="${j.id}">Reimprimir</button>` : jobTag(j);
  const sub = j.status === 'failed' && !j.printerId ? `<small class="err">Não imprimiu: nenhuma impressora para ${KINDS[j.kind].long.toLowerCase()}</small>` : j.status === 'failed' ? `<small class="err">${esc(pname(j.printerId))}: ${esc(lastWhy(j).toLowerCase())} · ${plural(j.tries, 'tentativa', 'tentativas')}</small>` : `<small>${KINDS[j.kind].long} · ${esc(pname(j.printerId))} · ${hhmm(j.doneAt || j.at)}</small>`;
  return `<div class="job ${j.status === 'printing' ? 'running' : ''}"><span class="ki">${ic(KINDS[j.kind].icon)}</span><span data-a="detail" data-v="${j.id}" style="cursor:pointer;min-width:0"><b>${esc(j.title)}</b>${sub}</span><span class="acts">${acts}</span></div>`;
}
function paintHome() {
  if (!$('#cards')) return;
  const w = waiting(), f = failed(), ok = printedToday(), ready = S.printers.filter(p => !p.paused && p.state === 'ready').length;
  $('#cards').innerHTML = `<button class="card" data-a="qtab" data-v="queue"><b>${w.length}</b><span>Na fila</span></button>
    <button class="card" data-a="qtab" data-v="done"><b>${ok.length}</b><span>Impressas hoje</span></button>
    <button class="card ${f.length ? 'alert' : ''}" data-a="qtab" data-v="failed"><b>${f.length}</b><span>Não saíram</span></button>
    <button class="card ${ready < S.printers.length ? 'alert' : ''}" data-a="go" data-v="printers"><b>${ready}<small style="font-size:16px;color:var(--muted)"> de ${S.printers.length}</small></b><span>Impressoras prontas</span></button>`;
  const bad = S.printers.filter(p => !p.paused && p.state !== 'ready');
  $('#alerts').innerHTML = (!S.online ? `<div class="banner">${ic('wifioff')}<span><b>Sem internet.</b> Pedidos novos não chegam. O que já está aqui é impresso, e o histórico reimprime. Para quem chegar agora, use a Impressão manual.</span></div>` : '')
    + bad.map(p => `<div class="banner">${ic('warn')}<span style="flex:1"><b>${esc(p.name)}: ${STATE_TXT[p.state].toLowerCase()}.</b> ${p.state === 'paper' ? 'Troque o rolo e feche a tampa.' : 'Confira o cabo e se ela está ligada.'}</span><button class="btn sm" data-a="fixPrinter" data-v="${p.id}">Já resolvi</button></div>`).join('')
    + (f.length ? `<div class="banner">${ic('printer')}<span style="flex:1"><b>Não imprimiu:</b> ${plural(f.length, 'etiqueta', 'etiquetas')}.</span><button class="btn sm pri" data-a="printFailed">Imprimir etiquetas</button></div>` : '')
    + (!S.printers.length ? `<div class="banner">${ic('printer')}<span>Nenhuma impressora neste computador. Ligue uma e diga que modelo ela usa.</span></div>` : '');
  const tabs = [['queue', 'Na fila', w.length], ['failed', 'Não saíram', f.length], ['done', 'Impressas hoje', ok.length]];
  $('#qtabs').innerHTML = tabs.map(t => `<button role="tab" data-a="qtab" data-v="${t[0]}" aria-selected="${S.qtab === t[0]}">${t[1]} (${t[2]})</button>`).join('');
  const list = S.qtab === 'queue' ? w.slice().reverse() : S.qtab === 'failed' ? f : ok.slice().sort((a, b) => b.doneAt - a.doneAt).slice(0, 8);
  const empty = { queue: 'Nada esperando. A etiqueta sai sozinha quando alguém faz o check-in.', failed: 'Tudo o que foi pedido saiu.', done: 'Nada impresso hoje ainda.' }[S.qtab];
  $('#qlist').innerHTML = list.length ? `<div class="jobs">${list.map(jobRow).join('')}</div>${S.qtab === 'done' ? '<button class="btn sm ghost" data-a="go" data-v="history">Ver o histórico completo</button>' : ''}` : `<div class="jobs"><div class="empty">${empty}</div></div>`;
  $('#ptiles').innerHTML = S.printers.map(p => {
    const busy = S.jobs.some(j => j.status === 'printing' && j.printerId === p.id), n = w.filter(j => j.printerId === p.id).length;
    return `<button class="ptile ${!p.paused && p.state !== 'ready' ? 'warn' : ''}" data-a="go" data-v="printers"><span class="h">${devHTML(p, busy)}<span><b>${esc(p.name)}</b><small>${MODELS[p.model].name} · ${MEDIA[p.media].name}</small></span></span><span class="row">${stateTag(p)}<small>${n ? plural(n, 'na fila', 'na fila') : 'fila vazia'}</small></span></button>`;
  }).join('');
  paintNow();
}
function paintNow() {
  const el = $('#now'); if (!el) return;
  const running = byStatus('printing'), next = byStatus('queued').slice().reverse().slice(0, 4);
  const j = running[0], p = j ? printer(j.printerId) : S.printers[0];
  const key = [j ? j.id + j.tries : '-', next.map(x => x.id + x.tries).join(','), p ? p.id + p.state + p.paused : '', running.length].join('|');
  if (key === S.nowKey) return;
  S.nowKey = key;
  const head = p ? `<div class="mhead"><div class="nm"><span>${esc(p.name)}</span><span class="led ${p.state !== 'ready' ? 'bad' : j ? 'busy' : ''}"></span></div><div class="mslot"></div></div>` : '';
  const body = j && p ? `<div class="paperway"><div class="out">${labelHTML(j.kind, p.media, j.data, { mm: fitMM(p.media, 340, 240, 4.8), mask: true })}</div></div><div class="progress"><i></i></div><p class="note" style="text-align:center;margin-top:8px"><b>${esc(j.title)}</b> · ${KINDS[j.kind].long.toLowerCase()}${running.length > 1 ? ' · e mais ' + (running.length - 1) + ' em outra impressora' : ''}</p>`
    : `<div class="idle"><b>${!p ? 'Sem impressora' : p.state !== 'ready' ? STATE_TXT[p.state] : 'Pronta e esperando'}</b><span>${!p ? 'Adicione uma em Impressoras.' : 'A próxima etiqueta aparece aqui enquanto sai.'}</span></div>`;
  el.innerHTML = `<h2>Saindo agora <span>${S.paused ? 'pausado' : 'ao vivo'}</span></h2><div class="machine">${head}${body}</div>
    ${next.length ? `<div><p class="stepline" style="margin-bottom:8px">A seguir</p><div class="nextlist">${next.map(x => `<div><b>${esc(x.title)}</b><span>${KINDS[x.kind].name} · ${esc(pname(x.printerId).split(' ')[0])}</span></div>`).join('')}</div></div>` : ''}`;
}

/* ---------- histórico e ficha da etiqueta ---------- */
function historyView() {
  const seg = (a, cur, opts) => `<div class="seg">${opts.map(o => `<button data-a="${a}" data-v="${o[0]}" aria-pressed="${cur === o[0]}">${o[1]}</button>`).join('')}</div>`;
  return `<div class="pg"><h1>Histórico</h1><p class="sub">Tudo o que este computador recebeu. Dá para reimprimir por 24 horas; depois o conteúdo é apagado e fica só o registro.</p>
    <div class="tb"><label class="srch">${ic('search')}<input id="hq" value="${esc(S.hq)}" placeholder="Buscar por nome" aria-label="Buscar por nome"></label>${seg('hperiod', S.hperiod, [['today', 'Hoje'], ['week', '7 dias']])}${seg('hfilter', S.hfilter, [['all', 'Todas'], ['pending', 'Aguardando envio'], ['printed', 'Impressas'], ['failed', 'Não saíram'], ['reprint', 'Reimpressões'], ['expired', 'Venceram'], ['cancelled', 'Canceladas']])}${S.hfilter === 'pending' ? `<button class="btn sm" data-a="sendNow" ${S.online && sendable().length ? '' : 'disabled'}>${ic('refresh')}Sincronizar agora</button>` : ''}</div>
    <div class="panel"><table class="tbl"><thead><tr><th>Quando</th><th>Etiqueta</th><th>Impressora</th><th>Origem</th><th>Resultado</th></tr></thead><tbody id="hbody">${histRows()}</tbody></table></div></div>`;
}
function histRows() {
  const q = S.hq.trim().toLowerCase();
  if (S.hfilter === 'pending') return pendingRows(q);
  const l = S.jobs.filter(j => (S.hperiod === 'week' || isToday(j.at)) && (S.hfilter === 'all' || (S.hfilter === 'reprint' ? !!j.reprintOf : j.status === S.hfilter)) && (!q || j.title.toLowerCase().includes(q))).sort((a, b) => b.at - a.at);
  if (!l.length) return '<tr><td colspan="5"><div class="empty">Nada encontrado.</div></td></tr>';
  return l.map(j => `<tr class="click" data-a="detail" data-v="${j.id}"><td style="white-space:nowrap">${dmy(j.at)}</td><td><b>${esc(j.title)}</b><small>${KINDS[j.kind].long}${j.reprintOf ? ' · reimpressão por ' + esc(j.by) : ''}${j.local ? ' · registro aguardando envio' : ''}${j.manualId && !j.erased ? (manRec(j) && manRec(j).rejected ? ' · check-in recusado' : ' · check-in aguardando envio') : ''}</small></td><td>${esc(pname(j.printerId))}</td><td>${esc(j.origin)}</td><td>${jobTag(j)}</td></tr>`).join('');
}
const manRec = j => S.manual.find(r => r.id === j.manualId);
function pendingRows(q) {
  const l = S.manual.filter(r => !q || r.kids.some(k => k.name.toLowerCase().includes(q)));
  if (!l.length) return '<tr><td colspan="5"><div class="empty">Nada aguardando envio.</div></td></tr>';
  return l.map(r => {
    const j = S.jobs.find(x => x.manualId === r.id);
    if (r.rejected) return `<tr><td style="white-space:nowrap">${dmy(r.at)}</td><td><b>${r.kids.map(k => esc(k.name)).join(', ')}</b><small>Check-in manual · responsável ${esc(r.guardian)}</small></td><td>${esc(j ? pname(j.printerId) : '—')}</td><td>Impressão manual sem internet</td><td><span class="tg bad">Recusado</span><small>Motivo: ${esc(r.rejected)}. Não é reenviado.</small><button class="btn sm bad" style="margin-top:6px" data-a="askDiscard" data-v="${r.id}">Descartar</button></td></tr>`;
    const why = r.error ? 'Falhou: ' + r.error + '. Tenta de novo sozinho.' : S.online ? 'Sai sozinho em instantes' : 'Sai quando a internet voltar';
    return `<tr><td style="white-space:nowrap">${dmy(r.at)}</td><td><b>${r.kids.map(k => esc(k.name)).join(', ')}</b><small>Check-in manual · responsável ${esc(r.guardian)}</small></td><td>${esc(j ? pname(j.printerId) : '—')}</td><td>Impressão manual sem internet</td><td><span class="tg wait">Aguardando envio</span><small>${esc(why)}</small></td></tr>`;
  }).join('');
}
function detail(id, confirm) {
  const j = jobById(id); if (!j) return;
  const p = printer(j.printerId), opts = capable(j.kind), media = p ? p.media : (opts[0] ? opts[0].media : Object.keys(MEDIA_KINDS).find(m => MEDIA_KINDS[m].includes(j.kind)));
  const preview = j.discarded ? `<div class="banner info">${ic('lock')}<span>Check-in recusado e descartado neste computador. O conteúdo foi apagado; fica só o registro local do descarte.</span></div>`
    : j.sent ? `<div class="banner info">${ic('lock')}<span>Enviado ao Alva e apagado deste computador. Fica só o registro de quando e onde saiu.</span></div>`
    : j.erased ? `<div class="banner info">${ic('lock')}<span>O conteúdo desta etiqueta já foi apagado (passaram 24 horas). Fica o registro de quando e onde saiu; para imprimir de novo, refaça o check-in.</span></div>`
    : `<div class="stage" style="min-height:0;padding:18px">${labelHTML(j.kind, media, j.data, { mm: fitMM(media, 440, 220, 5), mask: true })}${j.kind === 'KidsGuardian' ? '<span class="lblcap">O código de retirada não aparece na tela, só no papel.</span>' : ''}</div>`;
  const steps = j.attempts.length ? `<ul class="tsteps">${j.attempts.map((a, i) => `<li class="${a.ok ? 'ok' : 'bad'}"><i>${a.ok ? '&#10003;' : '&#10005;'}</i><span><b>Tentativa ${i + 1} · ${a.ok ? 'saiu' : esc(a.why.toLowerCase())}</b><small>${esc(a.printer)} · ${dmy(a.at)}</small></span></li>`).join('')}</ul>` : '<p class="note">Ainda sem tentativas.</p>';
  const sel = opts.length && !j.erased && j.status !== 'printing' ? `<select class="inp grow" id="jp" aria-label="Impressora">${opts.map(o => `<option value="${o.id}" ${o.id === j.printerId ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>` : '';
  let btns = '';
  if (!j.erased) {
    if (j.status === 'failed') btns = `<button class="btn ghost" data-a="cancelJob" data-v="${j.id}">Cancelar etiqueta</button><button class="btn pri" data-a="retry" data-v="${j.id}" ${opts.length ? '' : 'disabled'}>${j.printerId ? 'Tentar de novo' : 'Imprimir etiquetas'}</button>`;
    else if (j.status === 'queued') btns = `<button class="btn ghost" data-a="cancelJob" data-v="${j.id}">Cancelar etiqueta</button><button class="btn pri" data-a="moveJob" data-v="${j.id}">Mandar para esta</button>`;
    else if (j.status !== 'printing') btns = `<button class="btn pri" data-a="reprint" data-v="${j.id}" data-c="${confirm ? 1 : 0}" ${opts.length ? '' : 'disabled'}>${ic('printer')}${confirm ? 'Confirmar reimpressão' : 'Reimprimir'}</button>`;
  }
  openModal(dlg(esc(j.title), `${preview}<div class="kv"><span>Etiqueta</span><span>${KINDS[j.kind].long}</span><span>Origem</span><span>${esc(j.origin)} · ${dmy(j.at)}</span><span>Situação</span><span>${jobTag(j)}</span>${j.reprintOf ? `<span>Reimpressa por</span><span>${esc(j.by)}</span>` : ''}</div>
    ${confirm ? `<div class="banner">${ic('lock')}<span><b>Esta etiqueta tem o código de retirada.</b> Entregue só ao responsável. A reimpressão fica registrada em nome de ${esc(S.user || 'Operador')}.</span></div>` : ''}${steps}`, (sel || btns) ? sel + btns : ''), 520);
}

/* ---------- impressoras ---------- */
function addPrinter(f, silent) {
  const offered = agentModels(), own = modelOf(f.media), model = offered.includes(own) ? own : offered[0];
  const media = model === own ? f.media : MODELS[model].media[0], kinds = MODELS[model].kinds.slice();
  let name = f.name, n = 2; while (S.printers.some(p => p.name === name)) name = f.name + ' ' + n++;
  const defaults = kinds.filter(k => !S.printers.some(p => p.defaults.includes(k)));
  const p = { id: uid(), key: f.key, name, conn: f.conn, target: f.target, model, media, kinds, defaults, paused: false, state: 'ready', tested: null };
  S.printers.push(p); save();
  if (!silent) { logSync('Impressoras', true, name + ' adicionada (modelo ' + MODELS[model].name + ')'); toast('ok', name + ' adicionada com o modelo ' + MODELS[model].name + '. Confira e imprima o teste.'); }
  return p;
}
function fixDefaults() { Object.keys(KINDS).forEach(k => { const l = capable(k); S.printers.forEach(p => { if (!p.kinds.includes(k)) p.defaults = p.defaults.filter(x => x !== k); }); if (l.length && !l.some(p => p.defaults.includes(k))) l[0].defaults.push(k); }); }
function foundPanel() {
  let b;
  if (S.scan === 'run') b = `<div class="scanning"><span class="spin"></span><span>Procurando nas filas do Windows e na rede local (porta 9100)…</span></div>`;
  else if (S.scan === 'done') b = `<div>${FOUND.map(f => {
    const added = S.printers.some(p => p.key === f.key);
    return `<div class="found"><span class="dev" aria-hidden="true" style="transform:scale(.75);margin:-4px -7px"><i></i></span><span class="t"><b>${esc(f.name)}</b><small>${f.port} · ${esc(f.target)}${f.media ? ' · ' + MEDIA[f.media].name : ''}</small><span class="tg ${f.tone}">${f.tag}</span></span>${!f.media ? '' : added ? '<span class="tg ok">Adicionada</span>' : `<button class="btn sm pri" data-a="addFound" data-v="${f.key}">Adicionar</button>`}</div>`;
  }).join('')}</div>`;
  else b = `<p class="note">Ligue a impressora no computador ou na rede. O programa lista as que o Windows já conhece e procura as de rede.</p>`;
  return `<div class="panel"><h3>${ic('search')} Reconhecer</h3><div class="cont">${b}<div class="tb"><button class="btn ${S.scan === 'done' ? '' : 'pri'}" data-a="scanPrinters" ${S.scan === 'run' ? 'disabled' : ''}>${ic('refresh')}${S.scan === 'done' ? 'Procurar de novo' : 'Reconhecer impressoras'}</button><button class="btn ghost" data-a="addIp">${ic('plus')}Por IP</button></div></div></div>`;
}
const ADVICE = {
  cut: ['Saiu cortada nas bordas', 'O papel escolhido não é o do rolo. Escolha o papel certo aqui e no driver do Windows (a Brother usa o do driver). Em térmica de 58 mm, use 50 × 30.'],
  skew: ['Saiu desalinhada', 'Imprima o teste duas vezes seguidas. Se a segunda sair certa, era só o começo do rolo. Se o desvio crescer, calibre a mídia no driver.'],
  none: ['Não saiu nada', 'Confira se está ligada, com papel e com a tampa fechada. Na Brother QL, a luz "Editor Lite" precisa estar apagada.']
};
function testHTML(p) {
  const t = S.tests[p.id] || { state: 'idle' };
  if (t.state === 'run') return `<div class="scanning"><span class="spin"></span><span>Enviando a etiqueta de teste para ${esc(p.name)}…</span></div>`;
  if (t.state === 'ask') { const k = p.kinds[0] || MEDIA_KINDS[p.media][0]; return `<div class="lblwrap">${labelHTML(k, p.media, sample(k), { mm: fitMM(p.media, 360, 190, 4) })}</div><b>Saiu certo no papel?</b><div class="tb"><button class="btn sm ok" data-a="testOk" data-v="${p.id}">Saiu certa</button><button class="btn sm" data-a="testBad" data-v="${p.id}" data-w="cut">Cortada</button><button class="btn sm" data-a="testBad" data-v="${p.id}" data-w="skew">Desalinhada</button><button class="btn sm" data-a="testBad" data-v="${p.id}" data-w="none">Não saiu nada</button></div>`; }
  if (t.state === 'fail') return `<div class="tres"><span class="badmark sm">${ic('x')}</span><div><b>${esc(t.title)}</b><small>${esc(t.msg)}</small></div></div><div class="tb"><button class="btn sm" data-a="test" data-v="${p.id}">Imprimir outro teste</button></div>`;
  if (t.state === 'ok' || p.tested) return `<div class="tb"><span class="okmark sm">${ic('check')}</span><span style="flex:1"><b>Testada em ${dmy(p.tested)}</b></span><button class="btn sm" data-a="test" data-v="${p.id}">Testar de novo</button></div>`;
  return `<div class="tb"><span style="flex:1" class="note">Ainda não testada nesta máquina.</span><button class="btn sm" data-a="test" data-v="${p.id}">${ic('printer')}Imprimir teste</button></div>`;
}
function paintTest(id) { const el = $('#t_' + id), p = printer(id); if (el && p) el.innerHTML = testHTML(p); }
function printerCard(p) {
  const f = FOUND.find(x => x.key === p.key), mnote = [MEDIA[p.media].note, f && f.tip].filter(Boolean).join(' ');
  const busy = S.jobs.some(j => j.status === 'printing' && j.printerId === p.id);
  const defs = p.kinds.filter(k => !p.defaults.includes(k) && capable(k).length > 1);
  const models = agentModels().includes(p.model) ? agentModels() : agentModels().concat(p.model);
  return `<div class="pcard"><div class="h">${devHTML(p, busy)}<div class="t"><b>${esc(p.name)}</b><small>${p.conn === 'Network' ? 'Rede' : 'Driver do Windows'} · ${esc(p.target)}</small></div><span id="ps_${p.id}">${stateTag(p)}</span>
      <button class="btn sm" data-a="pausePrinter" data-v="${p.id}">${ic(p.paused ? 'play' : 'pause')}${p.paused ? 'Retomar' : 'Pausar'}</button><button class="btn sm ghost" data-a="askRemove" data-v="${p.id}" aria-label="Remover">${ic('trash')}</button></div>
    <div class="cfg"><div class="field"><label for="md_${p.id}">Esta usa o modelo</label><select class="inp" id="md_${p.id}" data-model="${p.id}">${models.map(m => `<option value="${m}" ${p.model === m ? 'selected' : ''}>${MODELS[m].name}</option>`).join('')}</select></div>
      <div class="field"><label for="m_${p.id}">Tamanho do papel</label><select class="inp" id="m_${p.id}" data-media="${p.id}">${MODELS[p.model].media.map(m => `<option value="${m}" ${p.media === m ? 'selected' : ''}>${MEDIA[m].name}</option>`).join('')}</select></div></div>
    <p class="note">Sai nela: ${p.kinds.map(k => KINDS[k].long.toLowerCase() + (p.defaults.includes(k) && capable(k).length > 1 ? ' (padrão)' : '')).join(', ')}.</p>
    ${defs.length ? `<div class="tb">${defs.map(k => `<button class="btn sm ghost" data-a="makeDefault" data-v="${p.id}" data-k="${k}">Usar como padrão para ${KINDS[k].long.toLowerCase()}</button>`).join('')}</div>` : ''}
    ${mnote ? `<p class="note">${esc(mnote)}</p>` : ''}<div class="tbox" id="t_${p.id}">${testHTML(p)}</div></div>`;
}
function printersPanel() {
  const cards = S.printers.length ? S.printers.map(printerCard).join('') : `<div class="pcard"><div class="empty">${ic('printer')}<br><b>Nenhuma impressora ainda</b><br>Reconheça as impressoras ao lado e adicione.</div></div>`;
  return `<div class="pgrid">${foundPanel()}<div class="list">${cards}</div></div>`;
}
function printersView() { return `<div class="pg" style="max-width:1240px"><h1>Impressoras</h1><p class="sub">Ligue a impressora, diga que modelo ela usa e imprima o teste. Elas não são cadastradas no Alva Web: valem só neste computador.</p><div class="tb"><button class="btn" data-a="showQr">${ic('qr')}QR deste Print Agent</button></div>${printersPanel()}</div>`; }
function startTest(id) {
  const p = printer(id); if (!p) return;
  S.tests[id] = { state: 'run' }; paintTest(id);
  setTimeout(() => {
    if (!printer(id)) return;
    S.tests[id] = p.state === 'ready' ? { state: 'ask' } : { state: 'fail', title: 'Não consegui imprimir: ' + STATE_TXT[p.state].toLowerCase(), msg: ADVICE.none[1] };
    paintTest(id);
  }, 1100);
}

/* ---------- etiquetas ---------- */
function labelsView() {
  const l = S.lab, offered = agentKinds(); if (!offered.includes(l.kind)) l.kind = offered[0];
  const medias = Object.keys(MEDIA).filter(m => MEDIA_KINDS[m].includes(l.kind));
  if (!medias.includes(l.media)) l.media = medias[0];
  const targets = capable(l.kind), m = MEDIA[l.media];
  return `<div class="pg" style="max-width:1240px"><h1>Modelos</h1><p class="sub">Os modelos deste Print Agent (${modelNames()}) vêm do Alva com o logo da igreja e o texto que a igreja personalizou no Alva Web. Aqui você confere como cada um fica em cada papel.</p>
    <div class="seg" style="align-self:flex-start">${offered.map(k => `<button data-a="labKind" data-v="${k}" aria-pressed="${l.kind === k}">${KINDS[k].long}</button>`).join('')}</div>
    <div class="studio"><div class="panel"><h3>${ic('tag')} Prévia</h3><div class="cont">
      <div class="field"><label for="labm">Papel</label><select class="inp" id="labm">${medias.map(x => `<option value="${x}" ${x === l.media ? 'selected' : ''}>${MEDIA[x].name}</option>`).join('')}</select></div>
      <label class="check"><input type="checkbox" id="lablong" ${l.long ? 'checked' : ''}> Simular um nome bem comprido</label>
      ${l.kind === 'KidsChild' ? `<label class="check"><input type="checkbox" id="labflags" ${l.flags ? 'checked' : ''}> Criança com alergia e atípica</label>` : ''}
      <p class="note">O nome encolhe para caber. Os selos de alergia e atípico e o código de retirada nunca são cortados.</p>
      ${targets.length ? `<div class="field"><label for="labp">Imprimir teste em</label><select class="inp" id="labp">${targets.map(p => `<option value="${p.id}" ${p.id === l.printer ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div><button class="btn pri" data-a="labTest">${ic('printer')}Imprimir teste</button>` : '<p class="note">Nenhuma impressora deste computador usa este modelo.</p>'}</div></div>
    <div class="stage">${labelHTML(l.kind, l.media, Object.assign(sample(l.kind, l.long), l.kind === 'KidsChild' ? { allergy: l.flags, atypical: l.flags } : {}), { mm: fitMM(l.media, 700, 400, 7) })}<span class="lblcap">${m.name}${m.note ? ' · ' + m.note : ''}</span></div></div></div>`;
}

/* ---------- impressão manual ---------- */
const emptyKid = () => ({ name: '', age: '', room: '' });
const emptyMan = () => ({ q: '', result: null, fam: -1, picked: [], rooms: [], g: { name: '', phone: '', email: '' }, kids: [emptyKid()], err: '' });
const digits = s => String(s || '').replace(/\D/g, '');
function findFamily(phone, email) {
  const p = digits(phone), e = String(email || '').trim().toLowerCase();
  const found = FAMILIES.map((f, i) => ((!!p && f.phone === p) || (!!e && f.email === e) ? i : -1)).filter(i => i >= 0);
  return found.length === 1 ? found[0] : -1; /* mais de uma pessoa: o sistema não adivinha */
}
const manualMode = () => !S.online ? 'offline' : S.man.result === 'found' ? 'found' : S.man.result === 'none' ? 'walkin' : 'search';
const roomHours = r => r.periods.length ? r.periods.map(p => p[0] + ' às ' + p[1]).join(' e ') : 'sem horário';
const roomOptions = cur => '<option value="">Escolha a sala</option>' + ROOMS.map(r => '<option value="' + esc(r.name) + '"' + (r.name === cur ? ' selected' : '') + '>' + esc(r.name) + ' · ' + roomHours(r) + '</option>').join('');
/* Quem vai ser impresso, conforme o caminho: família achada no Alva ou o que foi digitado. */
function manualData() {
  const m = S.man;
  if (manualMode() === 'found') {
    const f = FAMILIES[m.fam];
    return { guardian: f.guardian, kids: f.children.map((c, i) => Object.assign({}, c, { room: m.rooms[i] })).filter((c, i) => m.picked[i]), known: true };
  }
  return { guardian: m.g.name.trim(), kids: m.kids.map(k => ({ name: k.name.trim(), age: k.age === '' ? '' : +k.age, room: k.room, allergy: false, atypical: false })), known: false };
}
function manualPreview() {
  const mode = manualMode(), d = manualData();
  if (mode === 'search') return '<p class="note">Busque o responsável para ver as etiquetas.</p>';
  if (!d.kids.length) return '<p class="note">Marque ao menos uma criança.</p>';
  const pc = routeFor('KidsChild'), pg = routeFor('KidsGuardian'), mc = pc ? pc.media : 'Roll62x30', mg = pg ? pg.media : mc;
  const code = '••••••';
  const labels = d.kids.map((k, i) => labelHTML('KidsChild', mc, { name: k.name || 'Nome da criança', age: k.age === '' ? '–' : k.age, room: k.room || 'Sala', allergy: k.allergy, atypical: k.atypical, shownCode: code, attention: !d.known, code: 'manual-c' + i }, { mm: fitMM(mc, 320, 170, 4.2) })
    + labelHTML('KidsGuardian', mg, { name: d.guardian || 'Nome do responsável', pickup: code, children: [(k.name || 'Criança').split(' ')[0]], code: 'manual-g' + i }, { mm: fitMM(mg, 320, 170, 4.2) })).join('');
  return labels + '<span class="lblcap">Um código por criança. Ele não aparece na tela, só no papel.</span>';
}
function paintManualPreview() { const el = $('#manprev'); if (el) el.innerHTML = manualPreview(); }
function manualForm() {
  const m = S.man, mode = manualMode();
  const inp = (key, label, value, extra) => '<div class="field"><label for="mf_' + key + '">' + label + '</label><input class="inp" id="mf_' + key + '" data-man="' + key + '" value="' + esc(value) + '" ' + (extra || '') + '></div>';
  const kids = m.kids.map((k, i) => '<div class="kidrow">' + inp('k.' + i + '.name', i ? 'Nome do irmão' : 'Nome da criança', k.name, 'maxlength="150" autocomplete="off"') + inp('k.' + i + '.age', 'Idade', k.age, 'type="number" min="0" max="17"')
    + '<div class="field"><label for="mf_r' + i + '">Sala</label><select class="inp" id="mf_r' + i + '" data-man="k.' + i + '.room">' + roomOptions(k.room) + '</select></div>'
    + (m.kids.length > 1 ? '<button class="btn sm ghost" data-a="manDelKid" data-v="' + i + '" aria-label="Tirar esta criança">' + ic('x') + '</button>' : '<span></span>') + '</div>').join('');
  return '<div class="panel"><h3>' + ic('child') + ' Crianças</h3><div class="cont">' + kids + (m.kids.length < MANUAL_MAX_KIDS ? '<button class="btn sm" data-a="manAddKid" style="align-self:flex-start">' + ic('plus') + 'Adicionar irmão</button>' : '') + '</div></div>'
    + '<div class="panel"><h3>' + ic('user') + ' Responsável</h3><div class="cont">' + inp('g.name', 'Nome', m.g.name, 'maxlength="150" autocomplete="off"')
    + '<div class="two">' + inp('g.phone', 'Telefone', m.g.phone, 'inputmode="tel" maxlength="20" autocomplete="off"') + inp('g.email', 'E-mail', m.g.email, 'type="email" maxlength="254" autocomplete="off"') + '</div>'
    + '<p class="note">' + (mode === 'walkin' ? 'Informe o telefone ou o e-mail. Nenhum cadastro é criado.' : 'Sem internet, telefone e e-mail são os dois obrigatórios.') + '</p></div></div>';
}
function manualSearch() {
  const m = S.man;
  return '<div class="panel"><h3>' + ic('search') + ' Já tem cadastro?</h3><div class="cont"><div class="tb"><input class="inp grow" id="manq" value="' + esc(m.q) + '" placeholder="Telefone ou e-mail completo" aria-label="Telefone ou e-mail do responsável" autocomplete="off"><button class="btn pri" data-a="manFind">Buscar</button></div>'
    + '<p class="note">Só pelo telefone ou e-mail completo do responsável. Não dá para buscar por nome.</p>'
    + '<div class="tb"><span class="note">Para testar:</span><button class="btn sm ghost" data-a="manExample" data-v="(11) 98888-7777">um que encontra</button><button class="btn sm ghost" data-a="manExample" data-v="(11) 97777-0000">um que não encontra</button></div></div></div>';
}
function manualFound() {
  const m = S.man, f = FAMILIES[m.fam];
  const rows = f.children.map((c, i) => '<div class="famrow"><label class="check"><input type="checkbox" data-man="pick.' + i + '" ' + (m.picked[i] ? 'checked' : '') + '><span><b>' + esc(c.name) + '</b> · ' + c.age + ' anos ' + (c.allergy ? '<span class="tg wait">Alergia</span>' : '') + (c.atypical ? '<span class="tg wait">Atípico</span>' : '') + '</span></label><select class="inp" data-man="room.' + i + '" aria-label="Sala de ' + esc(c.name) + '">' + roomOptions(m.rooms[i]) + '</select></div>').join('');
  return '<div class="panel"><h3>' + ic('user') + ' ' + esc(f.guardian) + '</h3><div class="cont"><p class="note">Encontrado no Alva: é um check-in normal, com os alertas da criança.</p>' + rows + '</div></div>';
}
function manualView() {
  const mode = manualMode();
  const top = mode === 'offline' ? '<div class="banner">' + ic('wifioff') + '<span><b>Sem internet.</b> A etiqueta sai igual à normal: código de 6 caracteres e QR. O check-in vai para o Alva quando a internet voltar.</span></div>' : '';
  const body = mode === 'offline' ? manualForm() : mode === 'search' ? manualSearch() : mode === 'found' ? manualSearch() + manualFound()
    : manualSearch() + '<div class="banner info">' + ic('user') + '<span><b>Não encontramos.</b> Entra como avulso, sem criar cadastro. A saída é pela leitura do código.</span></div>' + manualForm();
  const btn = mode === 'search' ? '' : '<button class="btn pri lg" data-a="manPrint">' + ic('printer') + (mode === 'found' ? 'Fazer check-in e imprimir' : 'Imprimir etiquetas') + '</button>';
  return '<div class="pg" style="max-width:1240px"><h1>Impressão manual</h1><p class="sub">Para quem não consegue usar o aplicativo ou se cadastrar. Para cada criança saem a etiqueta dela e a do responsável, com o código dela.</p>'
    + top + manualNoPrint() + '<div class="studio manual"><div class="list">' + body + manualError() + btn + '</div><div class="stage" id="manprev">' + manualPreview() + '</div></div></div>';
}
const manualNoPrint = () => {
  const n = failed().filter(j => j.group === S.manDone).length;
  return n ? '<div class="banner">' + ic('printer') + '<span style="flex:1"><b>Não imprimiu:</b> ' + plural(n, 'etiqueta', 'etiquetas') + '. O check-in está feito.</span><button class="btn sm pri" data-a="printFailed">Imprimir etiquetas</button></div>' : '';
};
const manualError = () => S.man.err ? '<div class="banner">' + ic('x') + '<span>' + esc(S.man.err) + '</span></div>' : '';
function manualProblem(mode, d) {
  if (mode === 'found') return !d.kids.length ? 'Marque ao menos uma criança.' : d.kids.some(k => !k.room) ? 'Escolha a sala de cada criança.' : '';
  if (d.kids.some(k => !k.name || k.age === '' || k.age < 0 || k.age > 17 || !k.room)) return 'Preencha nome, idade (0 a 17) e sala de cada criança.';
  if (!d.guardian) return 'Informe o nome do responsável.';
  const phone = digits(S.man.g.phone), email = S.man.g.email.trim();
  if (mode === 'offline' && (!phone || !email)) return 'Sem internet, informe o telefone e o e-mail do responsável.';
  if (!phone && !email) return 'Informe o telefone ou o e-mail do responsável.';
  return '';
}
function manualPrint() {
  const mode = manualMode(), d = manualData(); if (mode === 'search') return;
  S.man.err = manualProblem(mode, d);
  if (S.man.err) return rerender();
  const offline = mode === 'offline', group = uid();
  const origin = offline ? 'Impressão manual sem internet' : mode === 'found' ? 'Check-in manual no Kids' : 'Check-in avulso no Kids';
  /* uma criança por vez: código, etiquetas e item de envio próprios */
  const list = [];
  d.kids.forEach(k => {
    const code = code6(), manualId = uid(), extra = () => offline ? { group, manualId } : { group };
    list.push(makeRouted('KidsChild', { name: k.name, age: k.age, room: k.room, allergy: k.allergy, atypical: k.atypical, shownCode: code, attention: !d.known, code: uid() }, origin, extra()));
    list.push(makeRouted('KidsGuardian', { name: d.guardian, pickup: code, children: [k.name.split(' ')[0]], code: uid() }, origin, extra()));
    if (offline) S.manual.unshift({ id: manualId, at: Date.now(), code, guardian: d.guardian, phone: S.man.g.phone.trim(), email: S.man.g.email.trim(), kids: [{ name: k.name, age: k.age, room: k.room }] });
  });
  push(list); logSync('Fila', true, plural(list.length, 'etiqueta', 'etiquetas') + ' da impressão manual' + (offline ? ', aguardando envio' : ''));
  S.man = emptyMan(); S.manDone = group; rerender();
  if (!warnNoPrint(list)) toast('ok', plural(list.length, 'etiqueta na fila', 'etiquetas na fila') + '.');
}
/* Como o check-in feito sem internet entra no Alva, pelo horário da sala. */
function sentAs(rec, kid) {
  if (!isToday(rec.at)) return 'entrou já com a saída dada';
  const hm = hhmm(rec.at), now = hhmm(Date.now()), room = ROOMS.find(r => r.name === kid.room);
  const period = room && room.periods.find(p => p[1] > hm);
  if (!period) return Date.now() - rec.at >= MANUAL_NO_SCHEDULE_HOURS * 36e5 ? 'entrou já com a saída dada' : 'na sala; saída considerada ' + MANUAL_NO_SCHEDULE_HOURS + ' horas depois da impressão';
  return now >= period[1] ? 'entrou já com a saída dada' : 'na sala';
}
function eraseSent(j) { Object.assign(j, { erased: true, sent: true, title: 'Impressão manual', data: {} }); delete j.eraseAfter; }
/* Envio igual ao do PDV: um processo dentro do programa manda sozinho, sem ninguém logado; o que falha fica na lista e é tentado de novo. */
const pendingText = n => plural(n, 'check-in aguardando envio', 'check-ins aguardando envio');
const sendable = () => S.manual.filter(r => !r.rejected);
/* Igreja encerrada (PRT-P-304): o computador tentou enviar uma vez, parou e fica sem enviar nada até Limpar fila ou trocar de igreja. */
const stopped = () => S.screen === 'blocked' && S.blockWhy === 'closed';
function sendManual() {
  if (!S.online || !sendable().length || S.sending || stopped()) return;
  S.sending = true;
  setTimeout(() => {
    S.sending = false;
    const todo = sendable();
    if (!S.online || !todo.length) return;
    if (S.protoReject) {
      /* O Alva respondeu e recusou: não é reenviado sozinho (PRT-P-288); fica como Recusado até alguém descartar. */
      todo.forEach(r => { r.rejected = 'o Alva não aceitou este check-in (a criança já tem um check-in aberto)'; r.rejCode = 'CHECKIN_REJECTED'; logSync('Check-ins', false, 'Check-in das ' + hhmm(r.at) + ' recusado pelo Alva: ' + r.rejected + '. Não é reenviado; descarte na lista Aguardando envio'); });
      toast('bad', plural(todo.length, 'check-in recusado pelo Alva.', 'check-ins recusados pelo Alva.'));
    } else if (S.protoSendFail) {
      todo.forEach(r => { r.error = 'o Alva não respondeu'; });
      logSync('Check-ins', false, 'Envio falhou: o Alva não respondeu. Tenta de novo sozinho');
    } else {
      const n = todo.length;
      todo.slice().reverse().forEach(r => {
        S.jobs.filter(j => j.manualId === r.id).forEach(j => { if (j.status === 'printed' || j.status === 'cancelled' || j.status === 'expired') eraseSent(j); else j.eraseAfter = true; });
        const as = [...new Set(r.kids.map(k => sentAs(r, k)))].join(' / ');
        logSync('Check-ins', true, 'Check-in das ' + hhmm(r.at) + ' enviado e apagado deste computador: ' + as + (findFamily(r.phone, r.email) >= 0 ? ' · ligado ao responsável' : ' · como avulso'));
      });
      S.manual = S.manual.filter(r => r.rejected); toast('ok', plural(n, 'check-in enviado.', 'check-ins enviados.'));
    }
    save(); liveRefresh(); if (S.screen === 'synclog' || (S.screen === 'history' && S.hfilter === 'pending')) rerender();
  }, 1500);
}
function syncTick(manual) {
  S.nextAt = Date.now() + SYNC_S * 1000;
  if (!S.term || S.quit || stopped() || ['install', 'setup', 'sync'].includes(S.screen)) return;
  if (S.online && sendable().length) sendManual();
  else if (manual) toast(S.online ? 'ok' : 'warn', S.online ? 'Nada a enviar: tudo em dia.' : 'Sem internet: o programa continua tentando a cada ' + SYNC_S + ' s.');
}
const nextIn = () => Math.max(0, Math.round((S.nextAt - Date.now()) / 1000));

/* ---------- sincronização e ajustes ---------- */
function syncLogView() {
  const loc = S.jobs.filter(j => j.local).length;
  const st = k => k === true ? '<span class="tg ok">Ok</span>' : k === 'wait' ? '<span class="tg wait">Atenção</span>' : '<span class="tg bad">Falhou</span>';
  return `<div class="pg"><h1>Sincronização</h1><p class="sub">Um processo dentro do próprio programa fica ouvindo a fila com a credencial deste computador. Não depende de ninguém logado. A cada ${SYNC_S} segundos ele também envia os check-ins feitos sem internet.</p>
    <div class="cards c3"><div class="card"><b>${S.online ? 'Online' : 'Sem internet'}</b><span>Conexão</span></div>
     <div class="card"><b>${S.lastClaim ? hhmm(S.lastClaim) : '—'}</b><span>Última resposta da fila · a busca fica aberta por até 25 s</span></div>
     <div class="card"><b>${loc}</b><span>Reimpressões feitas sem internet, aguardando envio</span></div>
     <button class="card ${S.manual.length ? 'alert' : ''}" data-a="showPending"><b>${S.manual.length}</b><span>Check-ins aguardando envio</span></button>
     <div class="card"><b id="nextin">${nextIn()} s</b><span>Próxima verificação</span></div></div>
    <div class="tb"><button class="btn" data-a="syncNow" ${S.online ? '' : 'disabled'}>${ic('refresh')}Baixar os dados de novo</button><button class="btn" data-a="sendNow" ${S.online && sendable().length ? '' : 'disabled'}>Sincronizar agora</button><button class="btn ghost" data-a="checkNow">Verificar agora</button></div>
    <div class="panel"><h3>Registro</h3>${S.synclog.length ? `<table class="tbl"><thead><tr><th>Quando</th><th>O quê</th><th>Resultado</th><th>Detalhe</th></tr></thead><tbody>${S.synclog.map(x => `<tr><td style="white-space:nowrap">${dmy(x.at)}</td><td>${esc(x.kind)}</td><td>${st(x.ok)}</td><td>${esc(x.msg)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nada registrado ainda.</div>'}</div></div>`;
}
function configView() {
  const t = S.term, w = waiting().length, u = S.protoUpd, chk = (k, label) => `<label class="check"><input type="checkbox" data-pref="${k}" ${S.prefs[k] ? 'checked' : ''}> ${label}</label>`;
  return `<div class="pg"><h1>Ajustes</h1><div class="two">
    <div class="panel"><h3>${ic('printer')} Print Agent</h3><div class="cont"><div class="kv"><span>Organização</span><span>${esc(orgName())}</span><span>Igreja</span><span>${esc(church().name)}</span><span>Nome</span><span>${esc(t.name)}</span><span>Código</span><span class="mono">${t.code}</span><span>Modelos</span><span>${modelNames()}</span><span>Computador</span><span class="mono">${MACHINE}</span><span>IP</span><span class="mono">${MACHINE_IP}</span><span>Vinculado</span><span>${dmy(t.at)} por ${esc(t.by)}</span></div>
      <button class="btn sm" data-a="showQr" style="align-self:flex-start">${ic('qr')}QR deste Print Agent</button>
      <button class="btn sm" data-a="reconfig" style="align-self:flex-start">${ic('gear')}Reconfigurar este computador</button></div></div>
    <div class="panel"><h3>${ic('gear')} Comportamento</h3><div class="cont">${chk('startWin', 'Iniciar junto com o Windows, na bandeja')}${chk('tray', 'Fechar a janela deixa na bandeja, imprimindo')}${chk('sound', 'Tocar um som quando uma etiqueta não sair')}
      <p class="note">Nomes e códigos das etiquetas ficam criptografados neste computador e são apagados depois de 24 horas. O cadastro das crianças nunca é baixado: só as salas e os horários.</p></div></div>
    <div class="panel"><h3>${ic('refresh')} Atualizações</h3><div class="cont"><div class="row"><span class="l">Versão instalada</span><b class="mono">${S.ver}</b></div><div class="row"><span class="l">Última verificação</span><b>${S.updCheck ? dmy(S.updCheck) : 'nunca'}</b></div>
      ${u === 'none' ? '<span class="tg ok" style="align-self:flex-start">Está na versão mais recente</span>' : u === 'opt' ? `<div class="banner info">${ic('refresh')}<span>A versão <b>${APP_NEW}</b> está disponível.</span></div>` : `<div class="banner">${ic('warn')}<span><b>Atualização obrigatória em 14 dias.</b> Instale a ${APP_NEW} fora do horário de culto.</span></div>`}
      <div class="tb"><button class="btn" data-a="updCheck" ${S.online ? '' : 'disabled'}>Verificar</button>${u !== 'none' ? `<button class="btn pri" data-a="updInstall" ${S.online && !w ? '' : 'disabled'}>Instalar ${APP_NEW}</button>` : ''}</div>
      ${u !== 'none' && w ? '<p class="note">Há etiquetas na fila. A instalação espera a fila esvaziar.</p>' : ''}</div></div></div></div>`;
}

/* ---------- bandeja do Windows ---------- */
function renderTray() {
  const tray = $('#tray'); $('#win').classList.toggle('hidden', S.hidden);
  tray.classList.toggle('on', S.hidden);
  if (!S.hidden) { tray.innerHTML = ''; return; }
  const bar = icon => `<div class="taskbar">${icon}<span style="text-align:right">${hhmm(Date.now())}<br>${dmy(Date.now()).slice(0, 5)}</span></div>`;
  if (S.quit) { tray.innerHTML = `<div class="balloon bad" style="align-self:center;margin:auto">${ic('warn')}<div><b>Programa encerrado</b><span>Nada é impresso até abrir de novo.</span><button class="btn sm pri" data-a="openApp" style="margin-top:10px">Abrir pelo atalho</button></div></div>${bar('')}`; return; }
  const b = S.balloon || { kind: 'ok', title: 'Alva Print Server continua imprimindo', msg: 'Ele fica aqui, na bandeja do Windows.' };
  const menu = S.trayMenu ? `<div class="traymenu"><span>${S.term ? plural(waiting().length, 'etiqueta na fila', 'etiquetas na fila') : 'Computador não configurado'}</span><button data-a="openApp">Abrir o painel</button><button data-a="togglePause">${S.paused ? 'Retomar a impressão' : 'Pausar a impressão'}</button><button data-a="quit">Sair e parar de imprimir</button></div>` : '';
  const warn = failed().length || S.paused || S.printers.some(p => p.state !== 'ready');
  tray.innerHTML = `${menu || `<div class="balloon ${b.kind === 'bad' ? 'bad' : ''}">${ic('printer')}<div><b>${esc(b.title)}</b><span>${esc(b.msg)}</span></div></div>`}${bar(`<button class="ticon" data-a="trayMenu" aria-label="Alva Print Server na bandeja">${ic('printer')}<i class="${warn ? 'bad' : ''}"></i></button>`)}`;
}

/* ---------- demonstração ---------- */
function seedDemo() {
  const s = station('PA-SEDE-01');
  s.inst = { machine: MACHINE, ip: MACHINE_IP, seen: 'agora' };
  S.term = { church: 'sede', code: s.code, name: s.name, at: Date.now(), by: 'Configuração demo' };
  S.printers = []; S.jobs = []; S.manual = []; S.man = emptyMan();
  const [a, b, c] = ['ql800', 'ql800b', 'wrist'].map(k => addPrinter(FOUND.find(f => f.key === k), true));
  a.tested = Date.now() - 36e5 * 3; b.tested = a.tested;
  const now = Date.now(), min = 60000;
  const done = (kind, data, p, origin, ago, extra) => makeJob(kind, data, p.id, origin, Object.assign({ at: now - ago * min, doneAt: now - ago * min + 4000, status: 'printed', tries: 1, attempts: [{ at: now - ago * min + 4000, ok: true, printer: p.name, why: '' }] }, extra || {}));
  const kid = i => Object.assign({}, CHILDREN[i], { code: 'seed' + i });
  S.jobs = [
    done('KidsChild', kid(0), a, 'Check-in no Kids', 6),
    done('KidsGuardian', { name: 'Camila Andrade', pickup: 'M7WK2Q', children: ['Lia'], code: 'g0' }, a, 'Check-in no Kids', 6),
    done('KidsChild', kid(4), a, 'Check-in no Kids', 11),
    done('EventBadge', { name: 'Ana Beatriz Rocha', role: 'Palestrante', event: EVENT_NAME, code: 'e1' }, b, 'Check-in no evento', 18),
    makeJob('EventWristband', { name: 'Lucas Ferreira', event: EVENT_NAME, ticket: 'Sábado', code: 'e2' }, c.id, 'Check-in no evento', { at: now - 22 * min, doneAt: now - 21 * min, status: 'failed', tries: 3, attempts: [0, 1, 2].map(i => ({ at: now - 22 * min + i * 4000, ok: false, printer: c.name, why: 'Sem papel' })) }),
    done('KidsChild', kid(1), a, 'Check-in no Kids', 25),
    makeJob('KidsChild', kid(5), a.id, 'Check-in no Kids', { at: now - 95 * min, doneAt: now - 35 * min, status: 'expired' }),
    done('KidsChild', { name: 'Theo Martins', age: 5, room: 'Sala Sementinha', code: 'old' }, a, 'Check-in no Kids', 60 * 30, { erased: true })
  ];
  S.synclog = [];
  logSync('Registro', true, 'Print Agent ' + s.code + ' vinculado a este computador (' + MACHINE + ')');
  logSync('Falha', false, 'Pulseira de Lucas Ferreira não saiu: sem papel');
}
const nameOf = em => em.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, c => c.toUpperCase());
function enterApp() { S.loginErr = ''; afterSync = 'home'; S.screen = 'sync'; save(); render(); }

/* ---------- ações ---------- */
const A = {
  closeModal, scrim: (v, e) => { if (e.target.classList.contains('scrim')) closeModal(); },
  tema() { S.tema = S.tema === 'noite' ? 'dia' : 'noite'; save(); render(); },
  reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ok */ } location.reload(); },
  showInstall() { closeModal(); S.hidden = false; S.quit = false; S.inst = { step: 'welcome' }; S.screen = 'install'; render(); },
  installGo() { const c = $('#startw'); if (c) S.prefs.startWin = c.checked; S.inst.step = 'run'; render(); runInstall(); },
  installDone() { S.installed = true; S.screen = 'login'; save(); render(); },
  kids: kidsCheckin, event: eventCheckin,
  toggleNet() {
    S.online = !S.online; logSync('Conexão', S.online ? true : 'wait', S.online ? 'Internet de volta' : 'Sem internet: sem pedidos novos; o que já chegou é impresso');
    if (S.online) { const n = S.jobs.filter(j => j.local).length; if (n) { S.jobs.forEach(j => { delete j.local; }); logSync('Histórico', true, plural(n, 'reimpressão enviada', 'reimpressões enviadas') + ' ao Alva'); } }
    toast(S.online ? 'ok' : 'warn', S.online ? 'Internet de volta.' : 'Sem internet.');
    Object.assign(S.man, { result: null, fam: -1, err: '' });
    if (S.online) sendManual();
    if (S.online && !S.regOk && S.term && !['install', 'setup', 'login'].includes(S.screen)) S.screen = 'blocked';
    rerender();
  },
  toggleFault() {
    const p = S.printers[0]; if (!p) return toast('warn', 'Adicione uma impressora primeiro.');
    p.state = p.state === 'paper' ? 'ready' : 'paper'; toast(p.state === 'ready' ? 'ok' : 'warn', p.name + ': ' + STATE_TXT[p.state].toLowerCase() + '.'); save(); rerender();
  },
  fixPrinter(v) { const p = printer(v); if (!p) return; p.state = 'ready'; save(); toast('ok', p.name + ' pronta. O que não saiu pode ser tentado de novo.'); rerender(); },
  toggleReg() {
    S.regOk = !S.regOk; S.blockWhy = 'removed';
    if (S.regOk && S.term) station(S.term.code).inst = { machine: MACHINE, ip: MACHINE_IP, seen: 'agora' };
    toast(S.regOk ? 'ok' : 'warn', S.regOk ? 'Computador vinculado de novo no Alva Web.' : 'Computador desvinculado no Alva Web.');
    if (!S.regOk && S.online && S.term && !['install', 'setup'].includes(S.screen)) S.screen = 'blocked';
    if (S.regOk && S.screen === 'blocked') S.screen = 'home';
    render();
  },
  closeChurch() {
    if (!S.term) return toast('warn', 'Configure o computador primeiro.');
    S.regOk = false; S.blockWhy = 'closed';
    logSync('Registro', false, 'Igreja encerrada (CHURCH_CLOSED): o computador tentou enviar a fila e parou');
    if (!['install', 'setup'].includes(S.screen)) S.screen = 'blocked';
    render();
  },
  moveStation() {
    if (!S.term) return toast('warn', 'Configure o computador primeiro.');
    station(S.term.code).inst = { machine: 'RECEPCAO-KIDS-02', ip: '192.168.0.44', seen: 'agora' }; S.regOk = false; S.blockWhy = 'moved';
    logSync('Registro', false, 'Print Agent vinculado a outro computador (RECEPCAO-KIDS-02)');
    if (S.online && !['install', 'setup'].includes(S.screen)) S.screen = 'blocked';
    render();
  },
  toggleUpd() { S.protoUpd = S.protoUpd === 'none' ? 'opt' : S.protoUpd === 'opt' ? 'must' : 'none'; rerender(); },
  login() {
    const em = ($('#em').value || '').trim();
    if (!em) S.loginErr = 'Informe o e-mail.';
    else if (!S.term) S.loginErr = 'Este computador ainda não foi configurado. Use "Configurar este computador" abaixo, ou a conta demo.';
    else if (em.includes('@') && em.split('@')[1].toLowerCase() !== church().domain) S.loginErr = 'Só usuários da ' + church().name + ' entram neste computador.';
    else if (!S.online && !S.user) S.loginErr = 'Sem internet. O primeiro acesso precisa de conexão.';
    else { S.user = nameOf(em); return enterApp(); }
    render();
  },
  demo() { if (!S.term) seedDemo(); S.user = 'Operador Demo'; enterApp(); },
  logout() { S.screen = 'login'; render(); },
  reconfig() {
    if (stopped()) { S.setup = { step: 'cred', user: '', church: (S.term && S.term.church) || 'sede', code: '', err: '', busy: false, backup: JSON.stringify(S.printers), cleared: false }; S.scan = null; S.screen = 'setup'; return render(); }
    if (waiting().length) return toast('bad', 'Há etiquetas na fila. Imprima ou cancele antes de reconfigurar.');
    if (S.manual.length) return toast('bad', 'Há ' + pendingText(S.manual.length) + '. Eles saem sozinhos com internet; reconfigure depois.');
    S.setup = { step: 'cred', user: '', church: (S.term && S.term.church) || 'sede', code: '', err: '', busy: false, backup: JSON.stringify(S.printers), cleared: false };
    S.scan = null; S.screen = 'setup'; render();
  },
  setupCancel() { S.printers = JSON.parse(S.setup.backup); S.setup = null; S.screen = 'login'; render(); },
  setupLogin() {
    const em = ($('#em').value || '').trim(), st = S.setup;
    st.err = !S.online ? 'Sem internet. O setup precisa de conexão.' : !em ? 'Informe o e-mail do super operador.' : '';
    if (!st.err) { st.user = nameOf(em); st.step = 'church'; }
    render();
  },
  setupDemo() { const st = S.setup; st.err = S.online ? '' : 'Sem internet. O setup precisa de conexão.'; if (!st.err) { st.user = 'Super Operador Demo'; st.step = 'church'; } render(); },
  setupPick(v) { S.setup.code = v; S.setup.err = ''; render(); },
  setupBack() { const st = S.setup; st.err = ''; st.step = { church: 'cred', station: 'church', done: 'station' }[st.step]; render(); },
  setupNext() { const st = S.setup; st.step = st.step === 'church' ? 'station' : 'done'; if (st.step === 'station' && station(st.code) && station(st.code).church !== st.church) st.code = ''; render(); },
  setupRegister() {
    const st = S.setup;
    if (!S.online) { st.err = 'Sem internet. Não dá para vincular no Alva Web.'; return render(); }
    st.busy = true; render();
    setTimeout(() => {
      if (S.setup !== st) return;
      st.busy = false; st.step = 'done';
      const same = !!S.term && S.term.code === st.code;
      if (same && st.cleared) { S.printers = JSON.parse(st.backup); st.cleared = false; }
      else if (!same && !st.cleared) { S.printers = []; st.cleared = true; }
      render();
    }, 900);
  },
  setupFinish() {
    const st = S.setup, s = station(st.code), was = s.inst && s.inst.machine !== MACHINE ? s.inst.machine : null;
    if (S.term && S.term.code !== st.code) { const old = station(S.term.code); if (old && old.inst && old.inst.machine === MACHINE) old.inst = null; S.jobs = []; }
    s.inst = { machine: MACHINE, ip: MACHINE_IP, seen: 'agora' };
    S.term = { church: st.church, code: s.code, name: s.name, at: Date.now(), by: st.user };
    S.regOk = true; S.user = st.user; S.setup = null; S.scan = 'done'; logSync('Registro', true, 'Print Agent ' + s.code + ' vinculado a este computador' + (was ? '; desvinculado de ' + was : ''));
    afterSync = 'printers'; S.screen = 'sync'; save(); render();
  },
  askDiscard(v) {
    const r = S.manual.find(x => x.id === v); if (!r) return;
    openModal(dlg('Descartar check-in recusado', `<p>Descartar o check-in de <b>${r.kids.map(k => esc(k.name)).join(', ')}</b>?</p><div class="kv"><span>Motivo</span><span>${esc(r.rejected)}</span></div>
      <div class="banner">${ic('warn')}<span><b>${r.kids.length > 1 ? 'As crianças ficam sem check-in' : 'A criança fica sem check-in'} no servidor.</b> O item e o conteúdo das etiquetas são apagados deste computador e não dá para desfazer.</span></div>`,
      `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" data-a="discard" data-v="${v}">Descartar</button>`), 480);
  },
  discard(v) {
    const r = S.manual.find(x => x.id === v); if (!r) return;
    S.jobs.filter(j => j.manualId === r.id).forEach(j => { Object.assign(j, { erased: true, discarded: true, title: 'Impressão manual', data: {} }); delete j.eraseAfter; });
    S.manual = S.manual.filter(x => x.id !== v);
    logSync('Check-ins', 'wait', 'Check-in das ' + hhmm(r.at) + ' recusado e descartado: ' + r.rejCode + ' (só o registro local, sem nome nem conteúdo)');
    save(); closeModal(); toast('ok', 'Check-in descartado.'); rerender(); liveRefresh();
  },
  askClearQueue() {
    const w = waiting().length, m = S.manual.length;
    openModal(dlg('Limpar fila', `<p>Descartar o que está retido neste computador?</p><div class="kv">${w ? `<span>Etiquetas na fila</span><span>${w}</span>` : ''}${m ? `<span>Check-ins aguardando envio</span><span>${m}</span>` : ''}</div>
      <div class="banner">${ic('warn')}<span><b>Com a igreja encerrada o servidor não aceita o aviso.</b> O descarte vale só neste computador: o conteúdo é apagado e não dá para desfazer. Confirme com o login de um operador.</span></div>
      <div class="field"><label for="clem">E-mail do operador</label><input class="inp" id="clem" type="email" autocomplete="username" placeholder="voce@${esc(church().domain)}"></div>
      <div class="field"><label for="clpw">Senha</label><input class="inp" id="clpw" type="password" autocomplete="current-password" placeholder="Qualquer senha, é um protótipo"></div>`,
      `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" data-a="clearQueue">Limpar fila</button>`), 480);
  },
  clearQueue() {
    const em = ($('#clem').value || '').trim(), w = waiting(), m = S.manual.length;
    if (!em) return toast('bad', 'Informe o e-mail do operador.');
    if (em.includes('@') && em.split('@')[1].toLowerCase() !== church().domain) return toast('bad', 'Só usuários da ' + church().name + ' confirmam neste computador.');
    const jobs = new Set(w.map(j => j.id)); S.jobs.filter(j => jobs.has(j.id) || j.manualId).forEach(j => { Object.assign(j, { erased: true, discarded: true, title: 'Fila descartada', data: {} }); delete j.eraseAfter; });
    S.manual = [];
    logSync('Fila', 'wait', 'Fila descartada por ' + nameOf(em) + ' (' + plural(w.length + m, 'item', 'itens') + '); o servidor foi avisado do descarte');
    save(); closeModal(); toast('ok', 'Fila descartada. O servidor foi avisado.'); render();
  },
  showPending() { S.hfilter = 'pending'; S.hq = ''; A.go('history'); },
  sendNow() { syncTick(true); },
  toggleSendFail() { S.protoSendFail = !S.protoSendFail; rerender(); },
  toggleReject() { S.protoReject = !S.protoReject; rerender(); },
  go(v) { S.man.err = ''; S.screen = v; closeModal(); render(); },
  manExample(v) { S.man.q = v; A.manFind(); },
  manFind() {
    const m = S.man; m.q = m.q.trim();
    const isMail = m.q.includes('@'), valid = isMail ? /^\S+@\S+\.\S+$/.test(m.q) : digits(m.q).length >= 10;
    m.err = valid ? '' : 'Informe o telefone com DDD ou o e-mail completo.';
    if (!valid) { m.result = null; return rerender(); }
    m.fam = findFamily(isMail ? '' : m.q, isMail ? m.q : ''); m.result = m.fam >= 0 ? 'found' : 'none';
    if (m.result === 'found') { m.picked = FAMILIES[m.fam].children.map(() => true); m.rooms = FAMILIES[m.fam].children.map(c => c.room); }
    else Object.assign(m.g, isMail ? { email: m.q } : { phone: m.q });
    rerender();
  },
  manAddKid() { if (S.man.kids.length < MANUAL_MAX_KIDS) S.man.kids.push(emptyKid()); rerender(); },
  manDelKid(v) { S.man.kids.splice(+v, 1); rerender(); },
  manPrint: manualPrint,
  qtab(v) { S.qtab = v; paintHome(); },
  hfilter(v) { S.hfilter = v; render(); }, hperiod(v) { S.hperiod = v; render(); },
  detail(v) { detail(v); },
  retry(v) {
    const j = jobById(v); if (!j) return;
    const sel = $('#jp'), target = S.modal && sel ? sel.value : j.printerId;
    if (!printer(target)) return toast('bad', 'Esta impressora não existe mais: escolha outra.');
    Object.assign(j, { printerId: target, status: 'queued', tries: 0, retryAt: 0, at: Date.now(), doneAt: null }); save(); closeModal(); liveRefresh(); toast('ok', 'De volta à fila.');
  },
  moveJob(v) { const j = jobById(v), sel = $('#jp'); if (j && sel && j.status === 'queued') { j.printerId = sel.value; j.retryAt = 0; j.tries = 0; save(); closeModal(); liveRefresh(); toast('ok', 'Enviada para ' + pname(j.printerId) + '.'); } },
  cancelJob(v) { const j = jobById(v); if (!j || j.status === 'printing') return; j.status = 'cancelled'; j.doneAt = Date.now(); save(); closeModal(); liveRefresh(); toast('ok', 'Etiqueta cancelada.'); },
  reprint(v, e) {
    const j = jobById(v), sel = $('#jp'); if (!j) return;
    const target = sel ? sel.value : j.printerId;
    if (j.kind === 'KidsGuardian' && e.target.closest('[data-c]').dataset.c !== '1') { detail(v, true); const s2 = $('#jp'); if (s2) s2.value = target; return; }
    const n = makeJob(j.kind, j.data, target, j.origin, { reprintOf: j.id, by: S.user || 'Operador', group: j.group, manualId: j.manualId, eraseAfter: j.eraseAfter });
    if (!S.online) n.local = true;
    push([n]); closeModal(); liveRefresh(); toast('ok', 'Reimpressão na fila de ' + pname(target) + '.');
  },
  scanPrinters() {
    S.scan = 'run'; rerender();
    setTimeout(() => { if (S.scan !== 'run') return; S.scan = 'done'; if (S.screen === 'printers') rerender(); }, 1400);
  },
  addFound(v) { addPrinter(FOUND.find(f => f.key === v)); rerender(); },
  addIp() {
    openModal(dlg('Impressora de rede', `<div class="field"><label for="ipv">Endereço (IP e porta)</label><input class="inp mono" id="ipv" placeholder="192.168.0.60:9100"></div><div class="field"><label for="ipn">Apelido</label><input class="inp" id="ipn" maxlength="40" placeholder="Ex.: Balcão dos bebês"></div><div class="field"><label for="ipm">Papel</label><select class="inp" id="ipm">${Object.keys(MEDIA).map(m => `<option value="${m}" ${m === 'Continuous' ? 'selected' : ''}>${MEDIA[m].name}</option>`).join('')}</select></div><p class="note">Vale para térmicas ESC/POS que aceitam RAW na porta 9100. Zebra e Brother entram pelo driver do Windows.</p>`,
      '<button class="btn" data-a="closeModal">Cancelar</button><button class="btn pri" data-a="saveIp">Conectar e adicionar</button>'), 460);
    const i = $('#ipv'); if (i) i.focus();
  },
  saveIp() {
    const raw = ($('#ipv').value || '').trim(), m = raw.match(/^((?:\d{1,3}\.){3}\d{1,3})(?::(\d{2,5}))?$/);
    if (!m || m[1].split('.').some(x => +x > 255)) return toast('bad', 'Informe um IP válido, como 192.168.0.60.');
    const target = m[1] + ':' + (m[2] || 9100);
    if (S.printers.some(p => p.target === target)) return toast('bad', 'Esse endereço já está cadastrado.');
    addPrinter({ key: 'ip-' + target, name: ($('#ipn').value || '').trim() || 'Rede ' + m[1], conn: 'Network', target, media: $('#ipm').value }); closeModal(); rerender();
  },
  makeDefault(v, e) { const k = e.target.closest('[data-k]').dataset.k; S.printers.forEach(p => { p.defaults = p.defaults.filter(x => x !== k); }); printer(v).defaults.push(k); save(); rerender(); },
  pausePrinter(v) { const p = printer(v); p.paused = !p.paused; save(); toast(p.paused ? 'warn' : 'ok', p.name + (p.paused ? ' pausada: o que for dela espera.' : ' de volta.')); rerender(); },
  askRemove(v) {
    const p = printer(v), n = waiting().filter(j => j.printerId === v).length;
    openModal(dlg('Remover impressora', `<p>Remover <b>${esc(p.name)}</b>? Ela deixa de receber etiquetas e o QR colado nela para de valer.</p>${n ? `<div class="banner">${ic('warn')}<span>${plural(n, 'etiqueta desta impressora vai', 'etiquetas desta impressora vão')} para "Não saíram", para você mandar a outra.</span></div>` : ''}`, `<button class="btn" data-a="closeModal">Voltar</button><button class="btn bad" data-a="removePrinter" data-v="${v}">Remover</button>`), 440);
  },
  removePrinter(v) {
    const p = printer(v);
    waiting().filter(j => j.printerId === v).forEach(j => { j.status = 'failed'; j.doneAt = Date.now(); j.attempts.push({ at: Date.now(), ok: false, printer: p.name, why: 'Impressora removida' }); });
    S.printers = S.printers.filter(x => x.id !== v); delete S.tests[v]; fixDefaults(); logSync('Impressoras', true, p.name + ' removida'); closeModal(); rerender();
  },
  showQr() {
    const a = agent(); if (!a) return;
    openModal(dlg('QR deste Print Agent', `<p class="note">Um só QR para este computador. Quem faz o check-in pelo app ou pelo painel lê este código (ou escolhe o Print Agent na lista), e cada etiqueta sai na impressora do modelo certo.</p><div class="stage" style="min-height:0;padding:20px"><div class="lbl stack" style="--mm:4px;--w:60;--h:74">${qrBox('agent-' + a.qr, 42)}<div ${fs(4.6)} class="nm">${esc(a.name)}</div><div ${fs(3.4)}>${a.code} · ${a.qr}</div></div></div>`,
      `<button class="btn ghost" data-a="newQr">Gerar outro código</button><button class="btn pri" data-a="printQr">${ic('printer')}Imprimir o QR</button>`), 420);
  },
  newQr() { agent().qr = code6(); save(); A.showQr(); toast('warn', 'Código novo. O QR anterior deixou de valer.'); },
  printQr() { closeModal(); toast('ok', 'QR enviado para a impressora.'); },
  printFailed(v) {
    const list = failed().filter(j => !v || j.id === v); let sent = 0;
    list.forEach(j => {
      const can = capable(j.kind).filter(p => !p.paused && p.state === 'ready'), p = can.find(x => x.defaults.includes(j.kind)) || can[0];
      if (!p) return;
      Object.assign(j, { printerId: p.id, status: 'queued', tries: 0, retryAt: 0, at: Date.now(), doneAt: null }); sent++;
    });
    if (!sent) return toast('bad', 'Ainda não há impressora pronta para este modelo. Ligue uma e diga que modelo ela usa.');
    save(); toast(sent < list.length ? 'warn' : 'ok', plural(sent, 'etiqueta na fila', 'etiquetas na fila') + (sent < list.length ? ' · ' + (list.length - sent) + ' ainda sem impressora' : '') + '.'); rerender();
  },
  test(v) { startTest(v); },
  testOk(v) { const p = printer(v); p.tested = Date.now(); S.tests[v] = { state: 'ok' }; save(); paintTest(v); toast('ok', p.name + ' testada.'); },
  testBad(v, e) { const w = ADVICE[e.target.closest('[data-w]').dataset.w]; printer(v).tested = null; S.tests[v] = { state: 'fail', title: w[0], msg: w[1] }; save(); paintTest(v); },
  quickTest() {
    openModal(dlg('Testar impressão sem entrar', `<p class="note">Imprime uma etiqueta de exemplo direto numa impressora do Windows, para conferir o papel. Não usa a fila.</p><div class="field"><label for="qp">Impressora</label><select class="inp" id="qp">${FOUND.filter(f => f.media).map(f => `<option value="${f.key}">${esc(f.name)}</option>`).join('')}</select></div><div id="qprev"></div>`,
      '<button class="btn" data-a="closeModal">Fechar</button><button class="btn pri" data-a="quickGo">Imprimir teste</button>'), 480);
    quickPreview();
  },
  quickGo() { toast('ok', 'Etiqueta de teste enviada.'); },
  labKind(v) { S.lab.kind = v; render(); },
  labTest() { const s = $('#labp'), p = s && printer(s.value); if (!p) return; if (p.state !== 'ready') return toast('bad', p.name + ': ' + STATE_TXT[p.state].toLowerCase() + '.'); toast(p.media === S.lab.media ? 'ok' : 'warn', p.media === S.lab.media ? 'Teste enviado para ' + p.name + '.' : 'Teste enviado. Atenção: ' + p.name + ' está com ' + MEDIA[p.media].name.toLowerCase() + '.'); },
  syncNow() { afterSync = 'synclog'; S.screen = 'sync'; render(); },
  checkNow() { syncTick(); S.lastClaim = S.online ? Date.now() : S.lastClaim; logSync('Conexão', S.online ? true : 'wait', S.online ? 'Fila conferida: ' + plural(waiting().length, 'etiqueta esperando', 'etiquetas esperando') : 'Sem internet: tenta de novo sozinha'); render(); },
  updCheck() { S.updCheck = Date.now(); logSync('Atualização', true, S.protoUpd === 'none' ? 'Versão ' + S.ver + ' é a mais recente' : 'Versão ' + APP_NEW + ' disponível'); render(); },
  updInstall() { if (waiting().length) return; toast('ok', 'Instalando a versão ' + APP_NEW + '… o programa reinicia.'); setTimeout(() => { S.ver = APP_NEW; S.protoUpd = 'none'; S.updCheck = Date.now(); logSync('Atualização', true, 'Atualizado para a versão ' + APP_NEW); render(); }, 1200); },
  hideWin() {
    if (S.screen === 'install') return toast('warn', 'Conclua a instalação primeiro.');
    closeModal(); S.hidden = true; S.trayMenu = false; S.quit = !S.prefs.tray; S.balloon = null; renderTray();
  },
  trayMenu() { S.trayMenu = !S.trayMenu; renderTray(); },
  openApp() { const was = S.quit; S.hidden = false; S.quit = false; S.trayMenu = false; if (was) S.screen = 'login'; render(); },
  quit() { S.quit = true; S.trayMenu = false; byStatus('printing').forEach(j => { j.status = 'queued'; }); save(); renderTray(); },
  togglePause() { S.paused = !S.paused; S.trayMenu = false; if (S.paused) byStatus('printing').forEach(j => { j.status = 'queued'; }); logSync('Impressão', S.paused ? 'wait' : true, S.paused ? 'Impressão pausada' : 'Impressão retomada'); toast(S.paused ? 'warn' : 'ok', S.paused ? 'Impressão pausada. A fila espera, sem gastar tentativa.' : 'Imprimindo de novo.'); rerender(); }
};
function quickPreview() {
  const s = $('#qp'), box = $('#qprev'); if (!s || !box) return;
  const f = FOUND.find(x => x.key === s.value), k = MEDIA_KINDS[f.media][0];
  box.innerHTML = `<div class="stage" style="min-height:0;padding:18px">${labelHTML(k, f.media, sample(k), { mm: fitMM(f.media, 380, 200, 4.4) })}<span class="lblcap">${MEDIA[f.media].name} · ${esc(f.tip)}</span></div>`;
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || t.disabled) return;
  const f = A[t.dataset.a]; if (f) f(t.dataset.v, e);
});
/* Guarda o que foi digitado na impressão manual sem redesenhar o formulário. */
function manualInput(t) {
  const [a, b, c] = t.dataset.man.split('.');
  if (a === 'g') S.man.g[b] = t.value;
  else if (a === 'k') S.man.kids[+b][c] = t.value;
  else if (a === 'pick') S.man.picked[+b] = t.checked;
  else if (a === 'room') S.man.rooms[+b] = t.value;
  paintManualPreview();
}
document.addEventListener('input', e => { if (e.target.dataset.man) return manualInput(e.target); if (e.target.id === 'manq') S.man.q = e.target.value; if (e.target.id === 'hq') { S.hq = e.target.value; const b = $('#hbody'); if (b) b.innerHTML = histRows(); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.man) manualInput(t);
  else if (t.dataset.model) {
    const p = printer(t.dataset.model); p.model = t.value; p.media = MODELS[p.model].media[0]; p.kinds = MODELS[p.model].kinds.slice(); p.tested = null; delete S.tests[p.id]; fixDefaults(); save(); rerender();
  } else if (t.dataset.media) {
    const p = printer(t.dataset.media); p.media = t.value; p.tested = null; delete S.tests[p.id]; save(); rerender();
  } else if (t.dataset.pref) { S.prefs[t.dataset.pref] = t.checked; save(); }
  else if (t.id === 'stOrg') { S.setup.church = CHURCHES.find(c => c.org === t.value).id; S.setup.code = ''; render(); }
  else if (t.id === 'stCh') { S.setup.church = t.value; S.setup.code = ''; render(); }
  else if (t.id === 'labm') { S.lab.media = t.value; rerender(); }
  else if (t.id === 'lablong') { S.lab.long = t.checked; rerender(); }
  else if (t.id === 'labflags') { S.lab.flags = t.checked; rerender(); }
  else if (t.id === 'labp') S.lab.printer = t.value;
  else if (t.id === 'qp') quickPreview();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.modal) closeModal(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('sw')) { e.preventDefault(); const f = A[e.target.dataset.a]; if (f) f(); return; }
  if (e.key === 'Enter' && (e.target.id === 'em' || e.target.id === 'pw')) { e.preventDefault(); if (S.screen === 'login') A.login(); else if (S.screen === 'setup') A.setupLogin(); return; }
  if (e.key === 'Enter' && e.target.id === 'manq') { e.preventDefault(); A.manFind(); return; }
  const fk = { F1: 'home', F2: 'manual', F4: 'labels', F5: 'history', F6: 'printers', F7: 'config', F8: 'synclog' };
  if (fk[e.key] && $('.shell') && !S.modal && !S.hidden && (fk[e.key] !== 'manual' || canKids())) { e.preventDefault(); A.go(fk[e.key]); }
});

load();
render();
setInterval(tick, 400);
S.nextAt = Date.now() + SYNC_S * 1000;
setInterval(() => { const el = $('#nextin'); if (el) el.textContent = nextIn() + ' s'; if (Date.now() >= S.nextAt) syncTick(); }, 1000);
