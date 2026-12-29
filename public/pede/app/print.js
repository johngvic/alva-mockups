/* Agente de impressão embutido no totem: impressoras, o que cada uma imprime, fila, falhas, histórico e reimpressão. */
const PKINDS = { senha: 'Senha', comprovante: 'Comprovante', cozinha: 'Cozinha' };
const PSTATE = { ready: 'Pronta', paper: 'Sem papel', offline: 'Desligada ou sem cabo' };
/* o que o "Reconhecer impressoras" encontra: filas do Windows e quem responde na rede */
const PFOUND = [
  { key: 'usb80', name: 'Térmica 80 mm do totem', conn: 'USB', target: 'USB001', width: '80', kinds: ['senha', 'comprovante'] },
  { key: 'net80', name: 'Térmica da cozinha', conn: 'Rede', target: '192.168.0.50:9100', width: '80', kinds: ['cozinha'] },
  { key: 'usb58', name: 'Térmica 58 mm de reserva', conn: 'USB', target: 'USB002', width: '58', kinds: [] }
];
const newPrinterData = f => ({ id: 'p-' + f.key, key: f.key, name: f.name, conn: f.conn, target: f.target, width: f.width, cut: true, sensor: true, kinds: f.kinds.slice(), paused: false, state: 'ready', tested: '' });

const prnBy = id => DB.printers.find(p => p.id === id);
const jobBy = id => DB.jobs.find(j => j.id === id);
const routeFor = kind => DB.printers.find(p => p.kinds.includes(kind)) || null;
const prnName = id => (prnBy(id) || {}).name || 'Sem impressora';
const waiting = () => DB.jobs.filter(j => j.status === 'queued' || j.status === 'printing');
const failed = () => DB.jobs.filter(j => j.status === 'failed');
/* o totem só "sabe" que acabou o papel quando a impressora do cliente tem sensor */
function syncPaper() { const p = routeFor('senha') || routeFor('comprovante'); DB.paper = !(p && p.state === 'paper' && p.sensor); }
const clientPrinter = () => routeFor('comprovante') || routeFor('senha');

function addJob(kind, title, lines, origin, extra) {
  const p = routeFor(kind);
  const j = Object.assign({ id: 'j' + Date.now() + '-' + Math.floor(Math.random() * 1e6), kind, title, lines, origin: origin || PONTO.totem, printerId: p ? p.id : '', status: p ? 'queued' : 'failed', at: hhmm(), tries: 0, retryAt: 0, until: 0, attempts: p ? [] : [{ at: hhmm(), ok: false, printer: '', why: 'Nenhuma impressora imprime ' + PKINDS[kind].toLowerCase() }] }, extra || {});
  DB.jobs.unshift(j); if (DB.jobs.length > 60) DB.jobs.length = 60; save(); return j;
}
/* senha do cliente e via da cozinha saem sozinhas quando o pedido é registrado */
function printOrder(senha, items, mode, nome) {
  addJob('senha', 'Senha ' + senha, [PONTO.nome, 'Senha ' + senha, mode === 'levar' ? 'Para levar' : 'Comer aqui', '-', ...items.map(i => [i.q + 'x ' + i.n, '']), '-', hhmm()]);
  const coz = items.filter(i => i.prep === 'cozinha');
  if (coz.length) addJob('cozinha', 'Cozinha ' + senha, ['COZINHA', 'Senha ' + senha + (nome ? ' · ' + nome : ''), mode === 'levar' ? 'PARA LEVAR' : 'COMER AQUI', '-', ...coz.flatMap(i => i.o ? [i.q + 'x ' + i.n, i.o] : [i.q + 'x ' + i.n]), '-', hhmm()]);
}

function finishJob(j, p) {
  const ok = p.state === 'ready';
  j.attempts.push({ at: hhmm(), ok, printer: p.name, why: ok ? '' : PSTATE[p.state] }); j.tries++;
  if (ok) { j.status = 'printed'; return; }
  if (j.tries < 3) { j.status = 'queued'; j.retryAt = Date.now() + 1500; return; }
  j.status = 'failed';
  DB.alerts.unshift({ at: hhmm(), txt: 'Impressão não saiu: ' + j.title }); DB.alerts.length = Math.min(DB.alerts.length, 8);
  log('Impressão não saiu: ' + j.title + ' em ' + p.name);
}
function printTick() {
  const now = Date.now(); let changed = false;
  DB.printers.forEach(p => {
    const busy = DB.jobs.find(j => j.status === 'printing' && j.printerId === p.id);
    if (busy) { if (now >= busy.until) { finishJob(busy, p); changed = true; } return; }
    if (p.paused) return;
    for (let i = DB.jobs.length - 1; i >= 0; i--) {
      const j = DB.jobs[i];
      if (j.status === 'queued' && j.printerId === p.id && j.retryAt <= now) { j.status = 'printing'; j.until = now + 1200; changed = true; break; }
    }
  });
  if (!changed) return;
  save();
  if (S.screen === 'staff' && ['fila', 'falhas', 'historico', 'impressora', 'situacao'].includes(S.stab) && !$('#ov').classList.contains('on')) render();
}
function retry(j, printerId) {
  const p = printerId ? prnBy(printerId) : prnBy(j.printerId) || routeFor(j.kind);
  if (!p) return false;
  Object.assign(j, { printerId: p.id, status: 'queued', tries: 0, retryAt: 0 }); save(); return true;
}

/* ---------- telas da área do atendente ---------- */
const jobTag = j => j.status === 'printing' ? '<span class="tag wait">Imprimindo</span>'
  : j.status === 'queued' ? `<span class="tag">${j.tries ? 'Tentando de novo (' + j.tries + '/3)' : (prnBy(j.printerId) || {}).paused ? 'Impressora pausada' : 'Na fila'}</span>`
    : { printed: '<span class="tag ok">Impressa</span>', failed: '<span class="tag bad">Não saiu</span>', cancelled: '<span class="tag">Cancelada</span>' }[j.status];
const jobWhy = j => (j.attempts[j.attempts.length - 1] || {}).why || '';
const jobCard = (j, acts) => `<div class="card"><b>${esc(j.title)}</b><span>${PKINDS[j.kind]} · ${esc(prnName(j.printerId))} · ${j.at} ${jobTag(j)}${j.reprintOf ? ' <span class="tag">reimpressão</span>' : ''}${j.status === 'failed' && jobWhy(j) ? '<br>' + esc(jobWhy(j)) : ''}</span><div class="row2">${acts}</div></div>`;

function printerCard(p) {
  const t = S.ptest && S.ptest.id === p.id ? S.ptest : null;
  const busy = DB.jobs.some(j => j.status === 'printing' && j.printerId === p.id);
  const state = p.paused ? '<span class="tag">Pausada</span>' : p.state !== 'ready' ? `<span class="tag bad">${PSTATE[p.state]}</span>` : busy ? '<span class="tag wait">Imprimindo</span>' : '<span class="tag ok">Pronta</span>';
  return `<div class="card prn"><div class="ph"><div><b>${esc(p.name)}</b><span>${p.conn} · ${esc(p.target)}${p.tested ? ' · testada às ' + p.tested : ' · ainda não testada'}</span></div>${state}</div>
    <div class="field"><label>O que sai nela</label><div class="chips">${Object.entries(PKINDS).map(([k, n]) => `<button data-a="prnKind" data-v="${p.id}:${k}" aria-pressed="${p.kinds.includes(k)}">${p.kinds.includes(k) ? '✓ ' : ''}${n}</button>`).join('')}</div></div>
    <div class="chips"><button data-a="prnOpt" data-v="${p.id}:80" aria-pressed="${p.width === '80'}">80 mm</button><button data-a="prnOpt" data-v="${p.id}:58" aria-pressed="${p.width === '58'}">58 mm</button><button data-a="prnOpt" data-v="${p.id}:cut" aria-pressed="${p.cut}">Guilhotina</button><button data-a="prnOpt" data-v="${p.id}:sensor" aria-pressed="${p.sensor}">Sensor de papel</button></div>
    ${p.sensor ? '' : '<div class="alert warn">Sem sensor o totem não sabe que o papel acabou. A falha só aparece na fila.</div>'}
    ${p.state !== 'ready' ? `<div class="alert warn">${p.state === 'paper' ? 'Troque a bobina e feche a tampa.' : 'Confira o cabo e se ela está ligada.'} ${btn('Já resolvi', 'prnFix', p.id, 'sm')}</div>` : ''}
    <div class="row2">${btn(ic('printer') + 'Imprimir teste', 'prnTest', p.id, 'sm pri')}${btn(p.paused ? 'Retomar' : 'Pausar', 'prnPause', p.id, 'sm')}${btn(ic('edit') + 'Apelido', 'prnName', p.id, 'sm')}${btn(ic('trash') + 'Remover', 'prnRemoveAsk', p.id, 'sm ghost')}</div>
    ${t && t.step === 'ask' ? paper([PONTO.nome, 'Teste de impressão', '-', ['Impressora', p.name], ['Largura', p.width + ' mm'], 'Ação, café, pão: acentos OK', '-', hhmm()]) + `<p class="ask">Saiu certo no papel?</p><div class="row2">${btn('Saiu certo', 'prnAns', 'ok', 'sm pri')}${btn('Cortado', 'prnAns', 'cut', 'sm')}${btn('Não saiu nada', 'prnAns', 'none', 'sm')}</div>` : ''}
    ${t && t.step === 'bad' ? `<div class="alert bad">${esc(t.msg)}</div>` : ''}</div>`;
}
const PADVICE = { cut: 'Saiu cortado: confira se a largura escolhida é a mesma do rolo.', none: 'Não saiu nada: confira se está ligada, com papel, tampa fechada e o cabo firme.' };

Object.assign(TABS, {
  impressora: () => `${DB.printers.map(printerCard).join('') || '<p class="note">Nenhuma impressora. Reconheça e adicione abaixo.</p>'}
    <p class="note">Cada tipo sai em uma impressora só: marcar aqui tira da outra.</p>
    ${Object.keys(PKINDS).filter(k => !routeFor(k)).map(k => `<div class="alert warn">Nenhuma impressora imprime ${PKINDS[k].toLowerCase()}.</div>`).join('')}
    <h3 class="sect">Cadastrar impressora</h3>
    ${S.pscan === 'run' ? '<div class="alert info"><div class="spin sm"></div> Procurando no computador e na rede...</div>' : ''}
    ${S.pscan === 'done' ? PFOUND.map(f => `<div class="kvrow"><span class="dot ok"></span><b>${f.name}<small> ${f.conn} · ${f.target}</small></b>${DB.printers.some(p => p.key === f.key) ? '<span class="tag ok">Adicionada</span>' : btn('Adicionar', 'prnAdd', f.key, 'sm pri')}</div>`).join('') : ''}
    <div class="row2">${btn(ic('refresh') + 'Reconhecer impressoras', 'prnScan', null, 'lg', S.pscan === 'run')}${btn(ic('plus') + 'Por endereço IP', 'prnIp', null, 'lg')}</div>`,
  fila: () => `<p class="note">Esperando para sair neste totem.</p>${waiting().slice().reverse().map(j => jobCard(j, btn('Ver', 'jobOpen', j.id, 'sm') + btn('Cancelar', 'jobCancel', j.id, 'sm ghost', j.status === 'printing'))).join('') || '<p class="none">Nada esperando.</p>'}`,
  falhas: () => `<p class="note">O que não saiu depois de três tentativas. A venda já está feita.</p>
    ${failed().length > 1 ? btn('Imprimir tudo de novo', 'jobRetryAll', null, 'lg pri') : ''}
    ${failed().map(j => jobCard(j, btn('Tentar de novo', 'jobRetry', j.id, 'sm pri') + btn('Outra impressora', 'jobOther', j.id, 'sm') + btn('Cancelar', 'jobCancel', j.id, 'sm ghost'))).join('') || '<p class="none">Tudo o que foi pedido saiu.</p>'}`,
  historico: () => {
    const f = S.pfilter || 'all';
    const list = DB.jobs.filter(j => f === 'all' || (f === 'reprint' ? j.reprintOf : j.status === f));
    return `<div class="chips">${[['all', 'Todas'], ['printed', 'Impressas'], ['failed', 'Não saíram'], ['reprint', 'Reimpressões'], ['cancelled', 'Canceladas']].map(([k, t]) => `<button data-a="pfilter" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>
      ${list.map(j => jobCard(j, btn('Ver', 'jobOpen', j.id, 'sm') + (j.status === 'printed' || j.status === 'cancelled' ? btn(ic('printer') + 'Reimprimir', 'jobReprint', j.id, 'sm pri') : ''))).join('') || '<p class="none">Nada encontrado.</p>'}`;
  }
});

A.pfilter = v => { S.pfilter = v; render(); };
A.prnScan = () => { S.pscan = 'run'; render(); later(() => { S.pscan = 'done'; render(); }, 1200); };
A.prnAdd = key => {
  const f = PFOUND.find(x => x.key === key); if (!f || DB.printers.some(p => p.key === key)) return;
  const p = newPrinterData(f); p.kinds = p.kinds.filter(k => !routeFor(k)); DB.printers.push(p); syncPaper(); save(); render(); toast(p.name + ' adicionada. Imprima o teste.', 'ok');
};
A.prnIp = () => openKb({
  title: 'Endereço da impressora', hint: 'Número IP. A porta 9100 é a padrão.', num: true, ip: true, max: 15, back: 'staff',
  check: v => { const m = v.split('.'); if (m.length !== 4 || m.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return 'Digite um IP como 192.168.0.60.'; return DB.printers.some(p => p.target === v + ':9100') ? 'Esse endereço já está cadastrado.' : ''; },
  ok: v => { DB.printers.push(newPrinterData({ key: 'ip' + v, name: 'Rede ' + v, conn: 'Rede', target: v + ':9100', width: '80', kinds: [] })); save(); go('staff'); toast('Impressora adicionada. Escolha o que ela imprime.', 'ok'); }
});
A.prnName = id => { const p = prnBy(id); openKb({ title: 'Apelido da impressora', value: p.name, back: 'staff', max: 30, check: v => v ? '' : 'Digite um apelido.', ok: v => { p.name = v; save(); go('staff'); } }); };
A.prnKind = v => {
  const [id, k] = v.split(':'), p = prnBy(id), on = p.kinds.includes(k);
  DB.printers.forEach(x => { x.kinds = x.kinds.filter(y => y !== k); });
  if (!on) p.kinds.push(k);
  syncPaper(); save(); render();
};
A.prnOpt = v => { const [id, k] = v.split(':'), p = prnBy(id); if (k === 'cut' || k === 'sensor') p[k] = !p[k]; else p.width = k; syncPaper(); save(); render(); };
A.prnPause = id => { const p = prnBy(id); p.paused = !p.paused; save(); render(); };
A.prnFix = id => { const p = prnBy(id); p.state = 'ready'; syncPaper(); save(); render(); toast(p.name + ' pronta. Tente de novo o que não saiu.', 'ok'); };
A.prnTest = id => {
  const p = prnBy(id);
  S.ptest = p.state === 'ready' ? { id, step: 'ask' } : { id, step: 'bad', msg: 'Não consegui imprimir: ' + PSTATE[p.state].toLowerCase() + '.' };
  render();
};
A.prnAns = v => {
  const p = prnBy(S.ptest.id);
  if (v === 'ok') { p.tested = hhmm(); S.ptest = null; toast(p.name + ' testada.', 'ok'); } else { p.tested = ''; S.ptest = { id: p.id, step: 'bad', msg: PADVICE[v] }; }
  log('Teste de impressão em ' + p.name + ': ' + (v === 'ok' ? 'ok' : 'falhou')); save(); render();
};
A.prnRemoveAsk = id => ov(`<h2>Remover a impressora?</h2><p><b>${esc(prnName(id))}</b>. O que estiver na fila dela vai para "Não saíram".</p><div class="row2">${btn('Voltar', 'ovClose', null, 'lg')}${btn('Remover', 'prnRemove', id, 'lg bad')}</div>`);
A.prnRemove = id => {
  const p = prnBy(id);
  waiting().filter(j => j.printerId === id).forEach(j => { j.status = 'failed'; j.attempts.push({ at: hhmm(), ok: false, printer: p.name, why: 'Impressora removida' }); });
  DB.printers = DB.printers.filter(x => x.id !== id); syncPaper(); save(); ovClose(); render();
};

A.jobRetry = id => { const j = jobBy(id); if (!retry(j, routeFor(j.kind) && !prnBy(j.printerId) ? routeFor(j.kind).id : '')) return toast('Nenhuma impressora para este papel.', 'warn'); ovClose(); render(); toast('De volta à fila.', 'ok'); };
A.jobRetryAll = () => { const n = failed().filter(j => retry(j)).length; render(); toast(n ? n + ' na fila.' : 'Nenhuma impressora disponível.', n ? 'ok' : 'warn'); };
A.jobOther = id => ov(`<h2>Mandar para qual?</h2><div class="col">${DB.printers.map(p => btn(esc(p.name) + (p.state !== 'ready' ? ' · ' + PSTATE[p.state].toLowerCase() : ''), 'jobSend', id + '|' + p.id, 'lg')).join('') || '<p>Nenhuma impressora cadastrada.</p>'}</div>${btn('Cancelar', 'ovClose', null, 'ghost')}`);
A.jobSend = v => { const [id, pid] = v.split('|'); if (retry(jobBy(id), pid)) toast('Na fila de ' + prnName(pid) + '.', 'ok'); ovClose(); render(); };
A.jobCancel = id => { const j = jobBy(id); if (!j || j.status === 'printing') return; j.status = 'cancelled'; save(); ovClose(); render(); };
/* reimpressão: cria um novo trabalho na fila, marcado como segunda via */
function reprintJob(j) { const n = addJob(j.kind, j.title, j.lines, 'Reimpressão', { reprintOf: j.id }); if (j.printerId && prnBy(j.printerId)) { n.printerId = j.printerId; n.status = 'queued'; n.attempts = []; save(); } return n; }
A.jobReprint = id => { const n = reprintJob(jobBy(id)); ovClose(); render(); toast('Reimpressão na fila de ' + prnName(n.printerId) + '.', 'ok'); };
A.jobOpen = id => {
  const j = jobBy(id); if (!j) return;
  ov(`<h2>${esc(j.title)}</h2>${paper(j.lines)}<p>${PKINDS[j.kind]} · ${esc(j.origin)} · ${j.at} ${jobTag(j)}</p>
    ${j.attempts.map((a, i) => `<div class="kvrow"><span class="dot ${a.ok ? 'ok' : 'bad'}"></span><b>Tentativa ${i + 1}</b><span>${a.ok ? 'saiu' : esc(a.why.toLowerCase())} · ${a.at}</span></div>`).join('') || '<p class="note">Ainda sem tentativas.</p>'}
    <div class="row2">${btn('Fechar', 'ovClose', null, 'lg')}${j.status === 'printed' || j.status === 'cancelled' ? btn('Reimprimir', 'jobReprint', j.id, 'lg pri') : j.status === 'failed' ? btn('Tentar de novo', 'jobRetry', j.id, 'lg pri') : ''}</div>`);
};

/* simulações dos testes da área do atendente */
A.tKitchen = () => { const p = routeFor('cozinha'); if (!p) return toast('Nenhuma impressora de cozinha.', 'warn'); p.state = p.state === 'ready' ? 'offline' : 'ready'; save(); render(); toast(p.name + ': ' + PSTATE[p.state].toLowerCase() + '.', p.state === 'ready' ? 'ok' : 'warn'); };
A.tPrintOrder = () => { const senha = 'A-' + pad(DB.seq++, 3); printOrder(senha, [{ q: 1, n: 'X-salada', o: 'Bacon', prep: 'cozinha' }, { q: 1, n: 'Cappuccino', o: '', prep: 'balcao' }], 'aqui', ''); render(); toast('Pedido ' + senha + ' mandado para a impressão.', 'ok'); };
