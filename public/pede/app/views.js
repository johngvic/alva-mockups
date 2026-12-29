/* Telas fora do totem: fila de preparo, painel de senhas, acompanhamento e cardápio no celular, QR e TV. */

/* ---------- fila de preparo ---------- */
const COLS = [['novo', 'Novo', 'Começar'], ['preparo', 'Em preparo', 'Pronto'], ['pronto', 'Pronto', 'Entregue']];
const NEXT = { novo: 'preparo', preparo: 'pronto', pronto: 'entregue' };
const mins = o => Math.max(0, Math.floor((Date.now() - o.at) / 60000));
const sectorItems = o => o.items.filter(i => S.sector && S.sector !== 'tudo' ? i.prep === S.sector : true);
function ticket(o) {
  const m = mins(o), col = COLS.find(c => c[0] === o.status);
  const late = o.status === 'pronto' ? 'ok' : m >= 10 ? 'late' : m >= 6 ? 'mid' : 'ok';
  return `<article class="tk ${late}"><header><b>${o.senha}</b><span>${o.nome ? esc(o.nome) : ''}</span><em>${m} min</em></header>
    <p><span class="tag mut">${esc(o.origem)}</span> <span class="tag ${o.modo === 'levar' ? 'wait' : 'mut'}">${o.modo === 'levar' ? 'Para levar' : 'Comer aqui'}</span></p>
    <ul>${sectorItems(o).map(i => `<li><b>${i.q}x</b> ${esc(i.n)}${i.o ? `<small>${esc(i.o)}</small>` : ''}</li>`).join('')}</ul>
    <footer>${o.status !== 'novo' ? btn('Desfazer', 'undo', o.senha, 'sm ghost') : ''}${o.status === 'pronto' ? btn('Chamar de novo', 'recall', o.senha, 'sm') : ''}${btn(col[2], 'advance', o.senha, 'sm pri')}</footer></article>`;
}
SC.kitchen = {
  view: 'land', kind: 'board',
  render() {
    S.sector = S.sector || 'tudo';
    const live = DB.orders.filter(o => sectorItems(o).length);
    const canc = DB.orders.filter(o => o.status === 'cancelado');
    return `<div class="bhead"><h1>Fila de preparo</h1>
      <div class="seg">${[['tudo', 'Tudo'], ['cozinha', 'Cozinha'], ['balcao', 'Balcão']].map(([k, t]) => `<button data-a="sector" data-v="${k}" aria-pressed="${S.sector === k}">${t}</button>`).join('')}</div>
      <span class="grow"></span>${btn(ic('bell') + (S.sound ? 'Som ligado' : 'Som desligado'), 'sound', null, 'sm')}${btn('Acabou hoje', 'soldPanel', null, 'sm')}</div>
      ${DB.alerts.length ? `<div class="alert warn balert">${ic('bell')} ${PONTO.totem} precisa de ajuda: ${esc(DB.alerts[0].txt.toLowerCase())} (${DB.alerts[0].at}) ${btn('Atendido', 'clearAlerts', null, 'sm')}</div>` : ''}
      ${canc.map(o => `<div class="alert bad balert"><b>${o.senha} cancelado.</b> Não preparar. ${btn('Ok, vi', 'ackCancel', o.senha, 'sm')}</div>`).join('')}
      <div class="cols">${COLS.map(([k, t]) => { const l = live.filter(o => o.status === k); return `<section><h2>${t}<span>${l.length}</span></h2>${l.map(ticket).join('') || '<p class="none">Nada aqui.</p>'}</section>`; }).join('')}</div>`;
  },
  enter() { every(() => { if (!$('#ov').classList.contains('on')) render(); }, 15000); },
  tests: () => [['Chegar um pedido novo', 'fakeOrder']]
};
function beep() {
  if (!S.sound) return;
  try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.08; o.start(); o.stop(c.currentTime + 0.18); o.onended = () => c.close(); } catch (e) { /* sem áudio */ }
}
A.sector = v => { S.sector = v; render(); };
A.sound = () => { S.sound = !S.sound; beep(); render(); };
A.advance = s => { const o = DB.orders.find(x => x.senha === s); if (!o) return; o.status = NEXT[o.status] || o.status; o.t = Object.assign(o.t || {}, { [o.status]: Date.now() }); if (o.status === 'pronto') { S.called = s; beep(); } save(); render(); };
A.undo = s => { const o = DB.orders.find(x => x.senha === s); if (!o) return; o.status = o.status === 'pronto' ? 'preparo' : 'novo'; save(); render(); };
A.recall = s => { S.called = s; beep(); toast('Senha ' + s + ' chamada no painel.', 'ok'); };
A.ackCancel = s => { DB.orders = DB.orders.filter(o => o.senha !== s); save(); render(); };
A.fakeOrder = () => { DB.orders.push({ senha: 'A-' + pad(DB.seq++, 3), at: Date.now(), status: 'novo', origem: 'Caixa', modo: 'levar', nome: '', total: 14, items: [{ n: 'Coxinha', q: 1, o: '', prep: 'balcao' }, { n: 'Pão de queijo', q: 1, o: '', prep: 'balcao' }] }); save(); beep(); render(); };
function soldBox() {
  ov(`<h2>Acabou hoje</h2><p>Vale no totem, no caixa, no celular e na TV.</p><div class="soldlist">${ITENS.map(i => `<div class="kvrow"><span class="dot ${DB.out[i.id] ? 'bad' : 'ok'}"></span><b>${i.nome}</b><span>${DB.out[i.id] ? esc(DB.out[i.id]) + ' ' + btn('Voltou', 'soldSet', i.id + '|', 'sm') : btn('Acabou', 'soldAsk', i.id, 'sm')}</span></div>`).join('')}</div>${btn('Fechar', 'ovClose', null, 'lg pri')}`, 'wide');
}
A.soldPanel = soldBox;
A.soldAsk = id => ov(`<h2>${item(id).nome} acabou</h2><p>Quando volta?</p><div class="col">${['volta às 15h', 'volta amanhã', 'sem previsão'].map(t => btn(t, 'soldSet', id + '|' + t, 'lg')).join('')}</div>${btn('Cancelar', 'soldPanel', null, 'ghost')}`);
A.soldSet = v => { const [id, t] = v.split('|'); if (t) DB.out[id] = t; else delete DB.out[id]; save(); render(); soldBox(); };

/* ---------- painel de senhas (TV do salão) ---------- */
const label = o => DB.cfg.nomePainel && o.nome ? o.nome : o.senha;
SC.board = {
  view: 'tv', kind: 'board',
  render() {
    const prep = DB.orders.filter(o => o.status === 'preparo' || o.status === 'novo'), ready = DB.orders.filter(o => o.status === 'pronto');
    const hi = ready.find(o => o.senha === S.called) || ready[ready.length - 1];
    return `<div class="bhead">${LOGO}<h1>${PONTO.nome}</h1><span class="grow"></span>${DB.online ? '' : '<span class="tag wait">Sem conexão · atualizado às ' + hhmm(S.boardAt) + '</span>'}${btn(DB.cfg.nomePainel ? 'Mostrando nomes' : 'Mostrando senhas', 'boardNames', null, 'sm ghost')}</div>
      <div class="board"><section><h2>Preparando</h2><div class="nums-b">${prep.map(o => `<span>${esc(label(o))}</span>`).join('')}</div></section>
      <section class="rd"><h2>Pronto</h2>${hi ? `<div class="hi"><small>Retire no balcão</small><b>${esc(label(hi))}</b></div>` : '<p class="none">Aguardando.</p>'}<div class="nums-b">${ready.filter(o => o !== hi).map(o => `<span>${esc(label(o))}</span>`).join('')}</div></section></div>`;
  },
  enter() { if (DB.online) S.boardAt = Date.now(); every(render, 3000); },
  tests: () => [['Deixar a próxima senha pronta', 'nextReady']]
};
A.boardNames = () => { DB.cfg.nomePainel = !DB.cfg.nomePainel; save(); render(); };
A.nextReady = () => { const o = DB.orders.find(x => x.status === 'preparo') || DB.orders.find(x => x.status === 'novo'); if (!o) return toast('Nenhum pedido em preparo.', 'warn'); o.status = 'pronto'; o.t = Object.assign(o.t || {}, { pronto: Date.now() }); S.called = o.senha; save(); beep(); render(); };

/* ---------- acompanhamento no celular ---------- */
const itemByName = n => ITENS.find(i => i.nome === n) || { id: 'combo' };
SC.track = {
  view: 'phone', kind: 'board',
  render() {
    const senha = (S.last && S.last.senha) || S.trackSenha || (DB.orders.find(o => o.status !== 'cancelado') || {}).senha || 'A-041';
    S.trackSenha = senha;
    const o = DB.orders.find(x => x.senha === senha), st = o ? o.status : 'entregue';
    const steps = [['novo', 'Pedido recebido'], ['preparo', 'Em preparo'], ['pronto', 'Pronto para retirar'], ['entregue', 'Entregue']];
    const at = steps.findIndex(s => s[0] === st);
    const day = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    return `<div class="trackhead"><span class="logobox">${LOGO}</span><div><b>${PONTO.nome}</b><small>Acompanhe seu pedido</small></div></div><div class="body">
      <div class="ordercard"><small>Número do pedido</small><b>${senha}</b><span class="status s-${st}">${st === 'cancelado' ? 'Cancelado' : steps[at][1]}</span></div>
      ${st === 'cancelado' ? '<div class="alert bad">Pedido cancelado. Fale com o caixa.</div>' : ''}
      ${st === 'pronto' ? '<div class="alert ok"><b>Pode retirar no balcão.</b></div>' : ''}
      ${st === 'cancelado' ? '' : `<section class="card"><b>Histórico</b><ol class="timeline">${steps.map((s, i) => { const when = i > at ? '' : s[0] === 'novo' ? o && o.at : o && o.t && o.t[s[0]]; return `<li class="${i < at ? 'done' : i === at ? 'on' : ''}"><i>${i <= at ? ic('check') : ''}</i><span>${s[1]}</span><small>${when ? day(when) + '<br>' + hhmm(when) : ''}</small></li>`; }).join('')}</ol></section>`}
      ${o ? `<section class="card"><b>Itens do pedido</b>${o.items.map(i => `<div class="titem">${pic(i.id || itemByName(i.n).id)}<span>${i.q} × ${esc(i.n)}${i.o ? `<small>${esc(i.o)}</small>` : ''}</span></div>`).join('')}<div class="ttotal"><span>Total</span><b>${brl(o.total)}</b></div></section>${btn(S.trackPaper ? 'Fechar o comprovante' : 'Ver comprovante', 'trackPaper', null, 'pri lg')}${S.trackPaper ? paper([PONTO.nome, 'Senha ' + senha, '-', ...o.items.map(i => [i.q + 'x ' + i.n, '']), '-', ['Total', brl(o.total)], hhmm(o.at)]) : ''}` : ''}<p class="fine">Esta página se atualiza sozinha.</p>${btn('Voltar ao totem', 'home', null, 'ghost')}</div>`;
  },
  enter() { every(render, 3000); },
  tests: () => [['Avançar este pedido', 'advance', S.trackSenha]]
};

A.trackPaper = () => { S.trackPaper = !S.trackPaper; render(); };

/* ---------- cardápio no celular (só para ver) ---------- */
SC.phoneMenu = {
  view: 'phone', kind: 'board',
  render() {
    return `<div class="phone-head">${LOGO}<span>${PONTO.nome}</span></div>
      <div class="pm-cats">${CATS.map(c => btn(c.nome, 'pmGo', c.id, 'sm line')).join('')}</div>
      <div class="body">${CATS.map(c => `<section id="pm-${c.id}"><h2>${c.nome}</h2>${ITENS.filter(i => i.cat === c.id).map(i => `<div class="pm ${bloqueio(i) ? 'off' : ''}">${pic(i.id)}<div><b>${i.nome}</b><small>${i.desc}${i.id === 'cafe' ? ' · P e M' : i.id === 'camiseta' ? ' · P, M e G' : i.id === 'xsalada' ? ' · bacon + ' + brl(4) + ', ovo + ' + brl(3) : ''}</small>${bloqueio(i) ? `<span class="tag bad">${esc(bloqueio(i))}</span>` : ''}</div><strong>${i.id === 'cafe' ? 'P ' + brl(5) + '<br>M ' + brl(7) : brl(i.preco) + (i.kg ? '/kg' : '')}</strong></div>`).join('')}</section>`).join('')}
      <p class="fine">Para pedir, use o totem ou o caixa.</p></div>`;
  }
};
A.pmGo = id => { const e = $('#pm-' + id); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

/* ---------- QR para imprimir ---------- */
SC.qrprint = {
  view: 'phone', kind: 'board',
  render() {
    return `<div class="body"><div class="qrsheet">${LOGO}<h1>Cardápio no celular</h1><p>Aponte a câmera</p><button class="qrbtn" data-a="go" data-v="phoneMenu" aria-label="Abrir o cardápio no celular">${qr('alva.org/cardapio/cafe-sede', 'xl')}</button><b>${PONTO.nome}</b><small>Endereço fixo: mudar o cardápio não obriga a reimprimir.</small></div>
      <div class="col">${btn(ic('printer') + 'Imprimir o cartaz', 'printQr', null, 'lg pri')}${btn('Abrir como o cliente vê', 'go', 'phoneMenu', 'lg')}${btn('Voltar ao totem', 'home', null, 'ghost')}</div></div>`;
  }
};
A.printQr = () => toast('Demonstração: cartaz enviado para a impressora.', 'ok');

/* ---------- painel de cardápio na TV ---------- */
const PAGES = [['bebidas'], ['salgados', 'combos'], ['quilo'], ['loja']];
SC.tvmenu = {
  view: 'tv', kind: 'board',
  render() {
    S.page = (S.page || 0) % PAGES.length;
    const cats = PAGES[S.page].map(id => CATS.find(c => c.id === id));
    return `<div class="bhead">${LOGO}<h1>${cats.map(c => c.nome).join(' e ')}</h1><span class="grow"></span>${DB.online ? '' : '<span class="tag wait">Sem internet · último cardápio recebido</span>'}<span class="dots">${PAGES.map((_, i) => `<button data-a="page" data-v="${i}" class="${i === S.page ? 'on' : ''}" aria-label="Página ${i + 1}"></button>`).join('')}</span></div>
      <div class="tvgrid">${ITENS.filter(i => PAGES[S.page].includes(i.cat)).map(i => `<div class="tvi ${bloqueio(i) ? 'off' : ''}">${pic(i.id)}<div><b>${i.nome}</b><small>${bloqueio(i) || (i.id === 'camiseta' ? 'P, M e G' : i.id === 'xsalada' ? 'Bacon + ' + brl(4) + ' · Ovo + ' + brl(3) : i.desc)}</small></div><strong>${i.id === 'cafe' ? 'P ' + brl(5) + ' · M ' + brl(7) : brl(i.preco) + (i.kg ? '<i>/kg</i>' : '')}</strong></div>`).join('')}</div>`;
  },
  enter() { every(() => { S.page++; render(); }, 8000); },
  tests: () => [['Próxima página', 'page', ((S.page || 0) + 1) % PAGES.length], [DB.out.coxinha ? 'Voltar a Coxinha' : 'Acabar a Coxinha', 'tOut', 'coxinha']]
};
A.page = v => { S.page = Number(v); clearTimers(); SC.tvmenu.enter(); render(); };
