/* Alva PDV V2 · comanda (abrir, lançar, transferir, juntar, dividir, fechar) e saída conferida.
   A comanda é um cartão numerado com código de barras. Precisa de internet: outros aparelhos usam a mesma. */
const cmdCode = n => 'CMD' + pad(n, 3);
const cmdNum = v => { const m = String(v || '').trim().toUpperCase().match(/^(?:CMD|C)?(\d{1,3})$/); return m && +m[1] >= 1 && +m[1] <= CMD_MAX ? +m[1] : 0; };
const cmdOf = n => S.db.comandas[n] || null;
const cmdTotal = c => round2((c.items || []).reduce((a, l) => a + lineSum(l), 0) - (c.credit || 0));
const cmdStatus = c => !c ? 'livre' : c.status === 'perdida' ? 'perdida' : c.status === 'pagando' ? 'pagando' : c.parcial ? 'parcial' : 'aberta';
const CMD_TXT = { livre: 'Livre', aberta: 'Aberta', parcial: 'Parcial', pagando: 'Em pagamento', perdida: 'Perdida' };
const cmdOff = () => S.online ? '' : `<div class="banner">${ic('wifioff')}<span><b>Sem internet, a comanda fica parada.</b> Outro aparelho pode estar usando a mesma. A venda direta no caixa continua normal.</span></div>`;

function cmdOpen(n) {
  let c = cmdOf(n);
  if (!c) { c = S.db.comandas[n] = { n, name: '', opened: Date.now(), items: [], status: 'aberta' }; save(); }
  return c;
}
/* lê uma comanda em qualquer tela: abre a ficha (ou lança nela o que está no carrinho) */
function cmdRead(n) {
  const c = cmdOf(n);
  if (c && c.status === 'perdida') return toast('bad', 'Comanda ' + pad(n, 3) + ' está bloqueada como perdida.');
  if (!S.online) return toast('warn', 'Sem internet: a comanda não pode ser usada agora.');
  if (c && c.status === 'pagando') { S.cmd = n; S.screen = 'comanda'; return render(); }
  if (S.screen === 'sale' && S.cart.length && !S.payCtx) return cmdLaunch(n);
  if (S.screen === 'sale' && !c) { S.launchTo = n; cmdOpen(n); render(); return toast('ok', 'Comanda ' + pad(n, 3) + ' aberta. Adicione os itens e toque em Lançar.'); }
  cmdOpen(n); S.cmd = n; S.screen = 'comanda'; render();
}
function cmdLaunch(n) {
  if (!S.cart.length) return;
  if (!S.online) return toast('warn', 'Sem internet: não dá para lançar na comanda.');
  const c = cmdOf(n);
  if (c && (c.status === 'perdida' || c.status === 'pagando')) return toast('bad', 'Comanda ' + pad(n, 3) + ' ' + (c.status === 'perdida' ? 'bloqueada como perdida.' : 'está sendo paga. Aguarde.'));
  const com = cmdOpen(n), lines = S.cart.map(l => Object.assign({}, l, { at: Date.now(), where: 'Caixa' }));
  com.items.push(...lines);
  lines.forEach(l => { const it = items().find(x => x.id === l.id); if (it && it.stock != null) it.stock -= l.qty; });
  const o = makeOrder(lines, 'Comanda ' + pad(n, 3), com.name);
  S.cart = []; resetDisc(); S.launchTo = 0; S.cmd = n; S.screen = 'comanda'; S.panel = 'cart'; save(); closeModal(); render();
  toast('ok', 'Lançado na comanda ' + pad(n, 3) + (o ? ' · senha ' + o.senha + ' no preparo.' : '.'));
}
/* leva a comanda (ou parte dela) para o carrinho, para pagar */
function cmdCharge(n, keys, people) {
  const c = cmdOf(n); if (!c || !S.online) return;
  if (!cashOpen()) return toast('warn', 'Abra o caixa antes de receber.');
  if (c.status === 'pagando') return toast('bad', 'Esta comanda está sendo paga em ' + c.payer + '.');
  const lines = c.items.filter(l => !keys || keys.includes(l.key));
  if (!lines.length) return toast('warn', 'Escolha ao menos um item.');
  S.stash = S.cart.length ? { cart: S.cart, disc: S.disc, voucher: S.voucher } : null;
  S.cart = lines.map(l => Object.assign({}, l)); resetDisc();
  S.payCtx = { comanda: n, keys: lines.map(l => l.key), all: lines.length === c.items.length, people: people || 0, credit: lines.length === c.items.length ? (c.credit || 0) : 0 };
  c.status = 'pagando'; c.payer = 'este caixa'; S.screen = 'sale'; S.panel = 'cart'; S.pay = null; save(); closeModal(); render();
  if (people > 1) openPay();
}
function cmdRelease() {
  const x = S.payCtx; if (!x) return;
  const c = cmdOf(x.comanda); if (c) c.status = 'aberta';
  S.payCtx = null; S.cart = []; resetDisc();
  if (S.stash) { S.cart = S.stash.cart; S.disc = S.stash.disc; S.voucher = S.stash.voucher; S.stash = null; }
  save();
}
/* chamado quando a venda da comanda é paga; devolve o código de saída se a comanda zerou */
function cmdPaid(sale) {
  const x = S.payCtx, c = cmdOf(x.comanda); S.payCtx = null;
  if (!c) return '';
  c.items = c.items.filter(l => !x.keys.includes(l.key)); c.status = 'aberta';
  if (x.credit) c.credit = 0;
  if (c.items.length) { c.parcial = true; return ''; }
  delete S.db.comandas[x.comanda];
  const code = 'S' + pad(x.comanda, 3) + '-' + String(Date.now()).slice(-4);
  S.db.exits.unshift({ code, comanda: x.comanda, total: sale.total, at: Date.now(), used: 0 });
  return code;
}

/* comandas em cartões: número, valor, há quanto tempo e situação (cor e palavra) */
const haQuanto = t => { const m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + ' h ' + pad(m % 60, 2); };
function comandasView() {
  const all = Object.values(S.db.comandas), open = all.filter(c => c.status !== 'perdida');
  const lost = all.length - open.length, f = S.cmdFilter || 'todas';
  const nums = [...new Set([...Array.from({ length: 24 }, (_, i) => i + 1), ...Object.keys(S.db.comandas).map(Number)])].sort((a, b) => a - b)
    .filter(n => { const st = cmdStatus(cmdOf(n)); return f === 'todas' || (f === 'abertas' ? st === 'aberta' || st === 'parcial' : st === f); });
  const card = n => { const c = cmdOf(n), st = cmdStatus(c); return `<button class="cmd ${st}" data-a="cmdPick" data-v="${n}" ${S.online ? '' : 'disabled'}><span class="h"><b>${pad(n, 3)}</b><i>${CMD_TXT[st]}</i></span>${c && st !== 'perdida' ? `<strong>${brl(cmdTotal(c))}</strong><small>${haQuanto(c.opened)}${c.name ? ' · ' + esc(c.name) : ''}</small>` : st === 'perdida' ? '<small>Cartão bloqueado</small>' : '<small>Toque para abrir</small>'}</button>`; };
  return `<div class="pg wide"><h1>Comandas</h1>${cmdTabs('comandas')}<p class="sub">${open.length} abertas · ${brl(open.reduce((a, c) => a + cmdTotal(c), 0))} a receber · ${lost} perdidas · numeração de 001 a ${CMD_MAX}</p>${cmdOff()}
   <div class="tb"><label class="srch">${ic('scan')}<input id="cmdq" placeholder="Passe o cartão ou digite o número" inputmode="numeric" autocomplete="off"></label><button class="btn pri" data-a="cmdGo">Abrir comanda <kbd>Enter</kbd></button><span class="grow"></span>
     <div class="seg">${[['todas', 'Todas'], ['abertas', 'Abertas'], ['pagando', 'Em pagamento'], ['livre', 'Livres'], ['perdida', 'Perdidas']].map(x => `<button data-a="cmdFilter" data-v="${x[0]}" aria-pressed="${f === x[0]}">${x[1]}</button>`).join('')}</div></div>
   <div class="cmdgrid">${nums.map(card).join('') || '<p class="note">Nenhuma comanda nesta situação.</p>'}</div>
   <div class="simbar"><span>Simular</span><button data-a="cmdTotem">Totem cobrando uma comanda</button></div></div>`;
}
const cmdTabs = cur => `<div class="utabs" role="tablist">${[['comandas', 'Mapa'], ['exit', 'Saída conferida']].map(x => `<button role="tab" data-a="go" data-v="${x[0]}" aria-selected="${cur === x[0]}">${x[1]}</button>`).join('')}</div>`;
function comandaView() {
  const n = S.cmd, c = cmdOf(n);
  if (!c) return `<div class="pg"><h1>Comanda ${pad(n, 3)}</h1><p class="sub">Comanda livre.</p><div class="tb"><button class="btn" data-a="go" data-v="comandas">Voltar ao mapa</button><button class="btn pri" data-a="cmdAdd" data-v="${n}">Abrir e lançar itens</button></div></div>`;
  const st = cmdStatus(c), busy = st === 'pagando', lost = st === 'perdida', dis = busy || lost || !S.online ? 'disabled' : '';
  return `<div class="pg"><div class="tb"><button class="btn sm ghost" data-a="go" data-v="comandas">← Mapa</button><span class="grow"></span></div>
   <h1>Comanda ${pad(n, 3)} <span class="tg ${st === 'aberta' ? 'ok' : lost ? 'bad' : 'wait'}">${CMD_TXT[st]}</span></h1>
   <p class="sub">Aberta às ${hhmm(c.opened)}${c.name ? ' · ' + esc(c.name) : ''} · cartão ${cmdCode(n)}</p>${cmdOff()}
   ${busy ? `<div class="banner">${ic('lock')}<span><b>Em pagamento em ${esc(c.payer)}.</b> Ninguém lança nem paga em outro aparelho. A trava solta sozinha se o pagamento for abandonado.</span><button class="btn sm" data-a="cmdUnlock">Soltar a trava</button></div>` : ''}
   ${lost ? `<div class="banner">${ic('x')}<span><b>Cartão perdido.</b> Bloqueado desde ${hhmm(c.lostAt || c.opened)}. Os itens continuam guardados.</span></div>` : ''}
   <div class="panel">${c.items.length ? `<table class="tbl"><thead><tr><th><input type="checkbox" id="cmdall" aria-label="Marcar todos"></th><th>Item</th><th>Hora</th><th>Lançado em</th><th class="r">Valor</th><th></th></tr></thead><tbody>
     ${c.items.map(l => `<tr><td><input type="checkbox" class="cmdsel" value="${l.key}" aria-label="Marcar ${esc(l.name)}"></td><td><b>${qtyTxt(l)} ${esc(l.name)}</b>${lineExtra(l)}</td><td>${hhmm(l.at || c.opened)}</td><td>${esc(l.where || 'Caixa')}</td><td class="r">${brl(lineSum(l))}</td><td class="r"><button class="btn sm ghost" data-a="cmdRemove" data-v="${l.key}" ${dis} aria-label="Remover">${ic('x')}</button></td></tr>`).join('')}
     ${c.credit ? `<tr><td></td><td><b>Já pago por pessoas</b></td><td></td><td></td><td class="r">− ${brl(c.credit)}</td><td></td></tr>` : ''}</tbody></table>` : '<div class="empty" style="padding:30px">Nenhum item. Toque em Lançar itens.</div>'}</div>
   <div class="row cmdsum"><span class="l">Total a pagar</span><b>${brl(cmdTotal(c))}</b></div>
   <div class="tb"><button class="btn" data-a="cmdAdd" data-v="${n}" ${dis}>${ic('plus')}Lançar itens</button><button class="btn" data-a="cmdMoveAsk" ${dis}>Transferir marcados</button><button class="btn" data-a="cmdJoinAsk" ${dis}>Juntar outra comanda</button><button class="btn" data-a="cmdSplitAsk" ${dis || !c.items.length ? 'disabled' : ''}>Dividir a conta</button><button class="btn" data-a="cmdPrint" ${c.items.length ? '' : 'disabled'}>${ic('printer')}Imprimir conta</button><span class="grow"></span>
     <button class="btn ghost" data-a="cmdLostAsk" ${busy || !S.online ? 'disabled' : ''}>${lost ? 'Desbloquear' : 'Marcar como perdida'}</button>
     ${c.items.length ? `<button class="btn ok lg" data-a="cmdClose" ${dis}>Fechar e receber ${brl(cmdTotal(c))}</button>` : `<button class="btn" data-a="cmdFree" ${dis}>Liberar o cartão vazio</button>`}</div></div>`;
}
function exitView() {
  const r = S.exitRes;
  const res = !r ? `<div class="gate idle">${ic('scan')}<b>Leia o comprovante de saída ou o cartão da comanda</b></div>`
    : r.ok ? `<div class="gate ok">${ic('check')}<b>Saída liberada</b><span>${esc(r.txt)}</span></div>`
      : `<div class="gate bad">${ic('x')}<b>Não liberar</b><span>${esc(r.txt)}</span></div>`;
  return `<div class="pg"><h1>Comandas</h1>${cmdTabs('exit')}<p class="sub">Quem está na porta confere se a comanda foi paga.</p>
   <div class="tb"><label class="srch">${ic('scan')}<input id="exitq" placeholder="Código de saída ou número da comanda" autocomplete="off"></label><button class="btn pri" data-a="exitCheck">Conferir</button></div>${res}
   <div class="panel"><h3>Saídas de hoje</h3>${S.db.exits.length ? `<table class="tbl"><thead><tr><th>Comprovante</th><th>Comanda</th><th>Pago às</th><th class="r">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${S.db.exits.slice(0, 12).map(e => `<tr><td style="font-family:var(--mono)">${esc(e.code)}</td><td>${pad(e.comanda, 3)}</td><td>${hhmm(e.at)}</td><td class="r">${brl(e.total)}</td><td>${e.used ? `<span class="tg mut">Saiu às ${hhmm(e.used)}</span>` : '<span class="tg wait">Aguardando saída</span>'}</td><td class="r"><button class="btn sm" data-a="exitDo" data-v="${e.code}">Conferir</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty" style="padding:26px">Nenhuma comanda paga ainda.</div>'}</div></div>`;
}
function exitCheck(v) {
  const s = String(v || '').trim().toUpperCase(); if (!s) return;
  const e = S.db.exits.find(x => x.code === s);
  if (e) {
    if (e.used) S.exitRes = { ok: false, txt: 'O comprovante ' + e.code + ' já foi usado às ' + hhmm(e.used) + '.' };
    else { e.used = Date.now(); S.exitRes = { ok: true, txt: 'Comanda ' + pad(e.comanda, 3) + ' paga às ' + hhmm(e.at) + ' · ' + brl(e.total) }; save(); }
  } else {
    const n = cmdNum(s), c = n && cmdOf(n);
    if (c && c.items.length) S.exitRes = { ok: false, txt: 'Comanda ' + pad(n, 3) + ' em aberto: falta ' + brl(cmdTotal(c)) + '.' };
    else if (n) { const last = S.db.exits.find(x => x.comanda === n); S.exitRes = last ? { ok: true, txt: 'Comanda ' + pad(n, 3) + ' sem consumo. Último pagamento às ' + hhmm(last.at) + '.' } : { ok: true, txt: 'Comanda ' + pad(n, 3) + ' sem consumo hoje.' }; if (last && !last.used) { last.used = Date.now(); save(); } }
    else S.exitRes = { ok: false, txt: 'Código desconhecido. Peça o comprovante ou o cartão.' };
  }
  render();
}
PAGES.comandas = comandasView; PAGES.comanda = comandaView; PAGES.exit = exitView;

const cmdMarked = () => $$('.cmdsel').filter(x => x.checked).map(x => x.value);
const askNum = (title, label, act) => { openModal(dlg(title, `<div class="field"><label for="cmdn">${label}</label><input class="inp" id="cmdn" inputmode="numeric" autocomplete="off" placeholder="Número ou leitura do cartão" style="font:700 22px/28px var(--mono)"></div>`, `<button class="btn" data-a="closeModal">Voltar</button><button class="btn pri" data-a="${act}">Confirmar</button>`), 420); setTimeout(() => { const i = $('#cmdn'); if (i) i.focus(); }, 30); };
const askDest = () => { const n = cmdNum(($('#cmdn') || {}).value); if (!n) toast('bad', 'Informe um número de 1 a ' + CMD_MAX + '.'); return n; };

Object.assign(A, {
  cmdFilter(v) { S.cmdFilter = v; render(); },
  cmdGo() { const n = cmdNum($('#cmdq').value); if (!n) return toast('bad', 'Informe um número de 1 a ' + CMD_MAX + '.'); A.cmdPick(n); },
  cmdPick(v) { if (!S.online) return toast('warn', 'Sem internet: a comanda não pode ser usada agora.'); S.cmd = +v; S.screen = 'comanda'; render(); },
  cmdAdd(v) {
    const n = +v; if (!S.online) return;
    if (S.cart.length && !S.launchTo) return cmdLaunch(n);
    cmdOpen(n); S.launchTo = n; S.screen = 'sale'; S.panel = 'cart'; render();
  },
  cmdStop() { S.launchTo = 0; S.cart = []; resetDisc(); render(); },
  cmdLaunchNow() { cmdLaunch(S.launchTo); },
  cmdLaunchAsk() { if (!S.cart.length) return; askNum('Lançar em comanda', 'Qual comanda?', 'cmdLaunchDo'); },
  cmdLaunchDo() { const n = askDest(); if (n) cmdLaunch(n); },
  cmdRemove(v) {
    const n = S.cmd, c = cmdOf(n), l = c.items.find(x => x.key === v);
    askManager('Remover "' + l.name + '" da comanda ' + pad(n, 3) + '.', () => {
      c.items = c.items.filter(x => x.key !== v);
      const it = items().find(x => x.id === l.id); if (it && it.stock != null) it.stock += l.qty;
      logApproval('Item removido da comanda', pad(n, 3) + ' · ' + l.name + ' · ' + S.mgrWhy); save(); render(); toast('ok', 'Item removido.');
    }, '<div class="field"><label for="mgrwhy">Motivo</label><input class="inp" id="mgrwhy" maxlength="120" placeholder="Por que o item está saindo?"></div>');
    S.mgr.before = () => { S.mgrWhy = ($('#mgrwhy').value || '').trim(); if (!S.mgrWhy) { $('#mgrerr').textContent = 'Escreva o motivo.'; return false; } };
  },
  cmdMoveAsk() { S.moveKeys = cmdMarked(); if (!S.moveKeys.length) return toast('warn', 'Marque os itens que vão sair desta comanda.'); askNum('Transferir ' + S.moveKeys.length + (S.moveKeys.length === 1 ? ' item' : ' itens'), 'Para qual comanda?', 'cmdMoveDo'); },
  cmdMoveDo() {
    const n = askDest(); if (!n) return;
    const from = cmdOf(S.cmd), to = cmdOf(n);
    if (n === S.cmd) return toast('bad', 'Escolha outra comanda.');
    if (to && to.status !== 'aberta') return toast('bad', 'A comanda ' + pad(n, 3) + ' não pode receber itens agora.');
    const moved = from.items.filter(l => S.moveKeys.includes(l.key));
    cmdOpen(n).items.push(...moved.map(l => Object.assign(l, { where: 'Transferido da ' + pad(S.cmd, 3) })));
    from.items = from.items.filter(l => !S.moveKeys.includes(l.key));
    save(); closeModal(); render(); toast('ok', moved.length + (moved.length === 1 ? ' item foi' : ' itens foram') + ' para a comanda ' + pad(n, 3) + '.');
  },
  cmdJoinAsk() { askNum('Juntar outra comanda nesta', 'Qual comanda vem para cá?', 'cmdJoinDo'); },
  cmdJoinDo() {
    const n = askDest(); if (!n) return;
    const other = cmdOf(n);
    if (n === S.cmd || !other || !other.items.length) return toast('bad', 'Essa comanda não tem itens para juntar.');
    if (other.status !== 'aberta') return toast('bad', 'A comanda ' + pad(n, 3) + ' não pode ser juntada agora.');
    const c = cmdOf(S.cmd); c.items.push(...other.items); c.credit = (c.credit || 0) + (other.credit || 0); delete S.db.comandas[n];
    save(); closeModal(); render(); toast('ok', 'Comanda ' + pad(n, 3) + ' juntada. O cartão dela ficou livre.');
  },
  cmdSplitAsk() {
    const k = cmdMarked(); S.moveKeys = k; const c = cmdOf(S.cmd), t = cmdTotal(c);
    openModal(dlg('Dividir a conta', `<div class="rowcard"><div><b>Cada um paga o que consumiu</b><small>${k.length ? k.length + (k.length === 1 ? ' item marcado' : ' itens marcados') + ' · ' + brl(c.items.filter(l => k.includes(l.key)).reduce((a, l) => a + lineSum(l), 0)) : 'Marque os itens na lista antes de abrir esta janela.'}</small></div><button class="btn pri" data-a="cmdPayItems" ${k.length ? '' : 'disabled'}>Pagar os marcados</button></div>
      <div class="rowcard"><div><b>Dividir por pessoas</b><small>Total ${brl(t)}. Cada parte é um pagamento.</small></div><div class="tb"><select class="inp" id="people" aria-label="Quantas pessoas">${[2, 3, 4, 5, 6, 8, 10].map(n => `<option value="${n}">${n} pessoas · ${brl(t / n)}</option>`).join('')}</select><button class="btn pri" data-a="cmdPayPeople">Dividir</button></div></div>`, '<button class="btn" data-a="closeModal">Voltar</button>'), 560);
  },
  cmdPayItems() { cmdCharge(S.cmd, S.moveKeys); },
  cmdPayPeople() { cmdCharge(S.cmd, null, +$('#people').value); },
  cmdClose() { cmdCharge(S.cmd); },
  cmdPayBack() { const n = S.payCtx && S.payCtx.comanda; cmdRelease(); S.cmd = n; S.screen = 'comanda'; S.panel = 'cart'; S.pay = null; render(); },
  cmdPrint() {
    const c = cmdOf(S.cmd);
    printText('cliente', 'Conta da comanda ' + pad(c.n, 3), 'CONTA DA COMANDA ' + pad(c.n, 3) + '\nNÃO É DOCUMENTO FISCAL\n' + dmy(Date.now()) + '\n--------------------------------\n' + c.items.map(l => qtyTxt(l) + ' ' + l.name + '  ' + brl(lineSum(l))).join('\n') + '\n--------------------------------\nTOTAL  ' + brl(cmdTotal(c)), 'Comanda');
    toast('ok', 'Conta na fila de impressão.');
  },
  cmdLostAsk() {
    const c = cmdOf(S.cmd);
    askManager((c.status === 'perdida' ? 'Desbloquear' : 'Bloquear como perdida') + ' a comanda ' + pad(c.n, 3) + '.', () => { c.status = c.status === 'perdida' ? 'aberta' : 'perdida'; c.lostAt = Date.now(); logApproval('Comanda ' + (c.status === 'perdida' ? 'bloqueada' : 'desbloqueada'), pad(c.n, 3)); save(); render(); });
  },
  cmdFree() { delete S.db.comandas[S.cmd]; save(); S.screen = 'comandas'; render(); toast('ok', 'Cartão liberado.'); },
  cmdUnlock() { const c = cmdOf(S.cmd); c.status = 'aberta'; save(); render(); },
  cmdTotem() { const c = Object.values(S.db.comandas).find(x => x.status === 'aberta' && x.items.length); if (!c) return toast('warn', 'Nenhuma comanda aberta.'); c.status = 'pagando'; c.payer = 'Totem 1'; save(); render(); toast('warn', 'Totem 1 está cobrando a comanda ' + pad(c.n, 3) + '.'); },
  exitCheck() { exitCheck($('#exitq').value); },
  exitDo(v) { exitCheck(v); }
});
