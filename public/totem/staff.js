/* Avisos, fora de serviço, chamar atendente, acessibilidade e área do atendente (com os aparelhos). */

/* ---------- fora de serviço ---------- */
const outScreen = (icon, title, text, extra) => frame({
  noTools: true,
  body: `<div class="state warn out"><span class="mark">${ic(icon)}</span><h1>${title}</h1><p>${text}</p></div>${extra || ''}`,
  foot: `<span class="grow"></span>${btn(ic('bell') + 'Chamar atendente', 'help', null, 'lg')}`
});
SC.paused = { kind: 'cust', render: () => outScreen('pause', 'Totem em pausa', 'Faça seu pedido no caixa. Voltamos já.'), tests: () => [['Voltar a atender', 'tPause']] };
SC.closed = { kind: 'cust', render: () => outScreen('clock', 'Fora do horário', 'O café atende aos domingos das 8h às 13h e das 17h às 21h.', `<div class="center">${btn('Ver o cardápio no celular', 'go', 'qrprint', 'lg')}</div>`) };
SC.nopaper = {
  kind: 'cust',
  render: () => frame({ noTools: true, body: `<div class="state full paperless"><span class="mark">${ic('printer')}</span><h1>Sem papel</h1><p>Este totem não consegue imprimir agora.</p><p><b>Faça seu pedido no caixa.</b></p><p>A equipe já foi avisada. O totem volta sozinho quando o papel for reposto.</p></div>`, foot: `<span class="grow"></span>${btn(ic('bell') + 'Chamar atendente', 'help', null, 'lg')}` }),
  tests: () => [['Repor o papel', 'tPaper']]
};
SC.offline = {
  kind: 'cust',
  render() {
    const has = S.cart && S.cart.length;
    return frame({
      noTools: true,
      body: `<div class="state full"><span class="mark">${ic('wifioff')}</span><h1>Sem internet</h1><p>O totem não consegue cobrar agora.</p><p><b>Pague no caixa.</b></p>
        ${has ? `<p>Seu pedido de ${brl(cartTotal())} não se perde: leve o código ao caixa. Nada foi cobrado.</p>` : ''}<p class="retry">Tentando de novo em <b id="retry">15</b> s</p></div>`,
      foot: `${btn(ic('bell') + 'Chamar atendente', 'help', null, 'lg')}<span class="grow"></span>${has ? btn('Gerar código para o caixa', 'offCounter', null, 'lg pri') : ''}`
    });
  },
  enter() { retryEvery(15, () => { if (DB.online) go(S.cart.length ? (S.mode === 'ler' ? 'scan' : 'review') : 'home'); }); },
  tests: () => [['A internet voltou', 'tNet']]
};
A.offCounter = () => { S.counterCode = 'C-' + (118 + DB.seq); S.pay = null; go('counter'); };
SC.updating = {
  kind: 'cust',
  render: () => frame({ noTools: true, body: `<div class="state info out"><span class="mark">${ic('refresh')}</span><h1>Atualizando o cardápio</h1><p>Leva poucos segundos.</p></div><div class="bar"><i></i></div>` }),
  enter() { later(() => { newSession(); go('home'); toast('Cardápio atualizado.', 'ok'); }, 4000); }
};

/* ---------- inatividade ---------- */
function stillThere() {
  let left = 20;
  ov(`<h2>Ainda está aí?</h2><p>Vamos limpar tudo em</p><div class="count-big" id="stillleft">${left}</div><div class="row2">${btn('Sair agora', 'home', null, 'lg')}${btn('Continuar', 'ovClose', null, 'lg pri')}</div>`, 'still');
  ovTimer = setInterval(() => { left--; const e = $('#stillleft'); if (e) e.textContent = left; if (left <= 0) A.home(); }, 1000);
}
A.still = () => { if (SC[S.screen].kind === 'pay') return toast('Durante o pagamento o totem não limpa a tela.'); if (SC[S.screen].kind !== 'cust') S.screen = 'home'; if (S.screen === 'home') { addLine(item('capp'), 10, [], {}, '', 1); go('menu'); } stillThere(); };
const NO_IDLE = ['home', 'done', 'posted', 'counter', 'tabPaid', 'tabProblem', 'paused', 'closed', 'nopaper', 'offline', 'updating', 'scaleLost'];
function idleTick() {
  const sc = SC[S.screen];
  if (sc && sc.kind === 'staff' && Date.now() - S.idleAt > 180000) return void A.home();
  if (!sc || sc.kind !== 'cust' || NO_IDLE.includes(S.screen) || $('#ov').classList.contains('on')) return;
  if (Date.now() - S.idleAt > DB.cfg.idle * 1000) stillThere();
}

/* ---------- acessibilidade ---------- */
function accessBox() {
  const row = (k, t, d) => `<button class="opt" data-a="acc" data-v="${k}" aria-pressed="${!!S[k]}"><i class="chk"></i><b>${t}<small>${d}</small></b></button>`;
  ov(`<h2>${ic('access')} Acessibilidade</h2>${row('reach', 'Modo de alcance', 'Tudo na parte de baixo da tela')}${row('big', 'Letra maior', 'Textos e botões maiores')}${row('hc', 'Alto contraste', 'Preto, branco e amarelo')}${row('voice', 'Ler em voz alta', 'Fala o título de cada tela')}${btn('Pronto', 'ovClose', null, 'lg pri')}`, 'acc');
}
A.access = accessBox;
A.acc = k => { S[k] = !S[k]; render(); accessBox(); };

/* ---------- chamar atendente ---------- */
A.help = () => {
  ov(`<h2>${ic('bell')} Chamar atendente</h2><p>Toque no motivo.</p><div class="col">${['Tenho uma dúvida', 'Problema no pagamento', 'Sem papel', 'Preciso de ajuda para usar'].map(m => btn(m, 'called', m, 'lg')).join('')}</div>${btn('Fechar', 'ovClose', null, 'ghost')}`);
};
A.called = m => {
  DB.alerts.unshift({ at: hhmm(), txt: m }); DB.alerts.length = Math.min(DB.alerts.length, 8); save();
  ov(`<div class="state ok"><span class="mark">${ic('bell')}</span><h2>Atendente a caminho</h2><p>O caixa foi avisado: "${PONTO.totem} precisa de ajuda: ${esc(m.toLowerCase())}".</p></div>${btn('Voltar', 'ovClose', null, 'lg pri')}`);
};

/* ---------- área do atendente ---------- */
A.atendente = () => openKb({ title: 'Área do atendente', hint: 'Senha da equipe. Demonstração: ' + DB.cfg.pin, num: true, mask: 'pin', max: 4, back: 'home', check: v => v === DB.cfg.pin ? '' : 'Senha errada.', ok: () => { S.stab = 'situacao'; go('staff'); } });
const STABS = [['situacao', 'Situação'], ['impressora', 'Impressora'], ['maquininha', 'Maquininha'], ['balanca', 'Balança'], ['leitor', 'Leitor'], ['vendas', 'Vendas e pendências'], ['ajustes', 'Este totem']];
const status = () => [
  { k: 'impressora', t: 'Impressora', ok: DB.paper && DB.cfg.printer !== 'Nenhuma', s: DB.cfg.printer === 'Nenhuma' ? 'Não configurada' : DB.paper ? 'Com papel' : 'Sem papel: troque a bobina' },
  { k: 'maquininha', t: 'Maquininha', ok: DB.online && DB.cfg.machine !== 'nenhuma', s: DB.cfg.machine === 'nenhuma' ? 'Só Pix' : DB.online ? DB.cfg.term : 'Sem internet' },
  { k: 'balanca', t: 'Balança', ok: DB.cfg.scaleModel !== 'Nenhuma', s: DB.cfg.scaleModel === 'Nenhuma' ? 'Sem balança' : DB.cfg.port + ' conectada' },
  { k: 'leitor', t: 'Leitor', ok: DB.cfg.reader, s: DB.cfg.reader ? 'Pronto' : 'Não encontrado: veja o cabo' },
  { k: 'situacao', t: 'Internet', ok: DB.online, s: DB.online ? 'Ligada' : 'Caiu: veja o roteador' }
];
const field = (label, inner) => `<div class="field"><label>${label}</label>${inner}</div>`;
const choose = (key, list, cur) => `<div class="chips">${list.map(o => `<button data-a="cfg" data-v="${key}|${esc(o[0])}" aria-pressed="${cur === o[0]}" ${o[2] ? 'disabled' : ''}>${o[1]}</button>`).join('')}</div>`;
const toggle = (a, v, on, t, d) => `<button class="opt" data-a="${a}" data-v="${v}" aria-pressed="${on}"><i class="chk"></i><b>${t}${d ? `<small>${d}</small>` : ''}</b></button>`;
const TABS = {
  situacao: () => `${status().map(s => `<div class="kvrow"><span class="dot ${s.ok ? 'ok' : 'bad'}"></span><b>${s.t}</b><span>${s.s}</span>${s.k === 'situacao' ? '' : btn('Testar', 'stab', s.k, 'sm')}</div>`).join('')}
    <h3 class="sect">Chamados</h3>${DB.alerts.length ? DB.alerts.map(a => `<div class="kvrow"><span class="dot warn"></span><b>${a.at}</b><span>${esc(a.txt)}</span></div>`).join('') + btn('Marcar como atendidos', 'clearAlerts') : '<p class="note">Nenhum chamado aberto.</p>'}`,
  impressora: () => `${field('Impressora deste totem', choose('printer', IMPRESSORAS.map(i => [i, i]), DB.cfg.printer))}
    ${field('Largura do papel', choose('width', [['80', '80 mm'], ['58', '58 mm']], DB.cfg.width))}
    ${toggle('cfgBool', 'cut', DB.cfg.cut, 'Cortar o papel (guilhotina)')}${toggle('cfgBool', 'sensor', DB.cfg.sensor, 'Tem sensor de papel', 'Sem sensor, o atendente precisa conferir a bobina de tempos em tempos')}
    ${DB.cfg.sensor ? '' : '<div class="alert warn">Sem sensor o totem não sabe que o papel acabou. Prefira impressora com sensor.</div>'}
    ${btn(ic('printer') + 'Imprimir teste', 'testPrint', null, 'lg pri', DB.cfg.printer === 'Nenhuma')}
    ${S.test === 'print' ? paper([PONTO.nome, 'Teste de impressão', '-', ['Totem', PONTO.totem], ['Largura', DB.cfg.width + ' mm'], 'Ação, café, pão: acentos OK', '-', hhmm()]) + `<p class="ask">Saiu o papel certinho?</p><div class="row2">${btn('Não saiu', 'testAns', 'nao', 'lg')}${btn('Saiu', 'testAns', 'sim', 'lg pri')}</div>` : ''}
    ${S.test === 'printBad' ? '<div class="alert bad"><b>Confira:</b> 1. A impressora está ligada? 2. O cabo está firme? 3. Há papel e a tampa está fechada?</div>' : ''}
    ${S.test === 'printOk' ? '<div class="alert ok">Impressora testada agora.</div>' : ''}`,
  maquininha: () => `${field('Como este totem cobra no cartão', choose('machine', [['nuvem', 'Maquininha na nuvem'], ['tef', 'Pinpad no cabo (depois)', true], ['nenhuma', 'Sem maquininha (só Pix)']], DB.cfg.machine))}
    ${DB.cfg.machine === 'nuvem' ? field('Maquininha (do cadastro)', choose('term', TERMINAIS.map(t => [t.id, t.id + (t.uso ? ' · em uso no ' + t.uso : ''), !!t.uso]), DB.cfg.term)) + '<p class="note">Cada maquininha serve a um só caixa ou totem por vez. Precisa de internet.</p>' + btn(ic('card') + 'Testar comunicação', 'testMachine', null, 'lg pri') : '<p class="note">O cliente paga somente com Pix na tela.</p>'}
    ${S.test === 'machWait' ? '<div class="alert info"><div class="spin sm"></div> Chamando a maquininha...</div>' : ''}
    ${S.test === 'machOk' ? `<div class="alert ok">A maquininha ${esc(DB.cfg.term)} respondeu. Nada foi cobrado.</div>` : ''}
    ${S.test === 'machBad' ? '<div class="alert bad">Sem resposta. Veja se a maquininha está ligada e com internet.</div>' : ''}`,
  balanca: () => `${field('Modelo (aprovado pelo Inmetro)', choose('scaleModel', BALANCAS.map(i => [i, i]), DB.cfg.scaleModel))}
    ${field('Porta', choose('port', [['COM1', 'COM1'], ['COM3', 'COM3'], ['USB', 'USB']], DB.cfg.port))}
    <div class="nums">${[['tare', 'Tara do prato', kgf(DB.cfg.tare), 0.01], ['minKg', 'Peso mínimo', kgf(DB.cfg.minKg), 0.01], ['ceil', 'Teto do buffet livre', brl(DB.cfg.ceil), 1], ['cap', 'Capacidade', DB.cfg.cap + ' kg', 1]].map(([k, t, v, step]) => `<div><small>${t}</small><b>${v}</b><span class="stepper"><button data-a="num" data-v="${k}:-${step}">${ic('minus')}</button><button data-a="num" data-v="${k}:${step}">${ic('plus')}</button></span></div>`).join('')}</div>
    <div class="row2">${btn('Ler peso', 'testScale', 'ler', 'lg')}${btn('Zerar', 'testScale', 'zero', 'lg')}</div>
    ${S.test === 'scaleLer' ? '<div class="alert ok">Leitura: <b>0,832 kg</b> bruto, estável.</div>' : ''}${S.test === 'scaleZero' ? '<div class="alert ok">Balança zerada: 0,000 kg.</div>' : ''}
    <p class="note">A tara precisa estar exposta em cartaz com letra de pelo menos 5 cm, perto da balança.</p>`,
  leitor: () => `${toggle('cfgBool', 'reader', DB.cfg.reader, 'Leitor de código ligado', 'Funciona como um teclado, por USB')}
    <div class="reader small"><div class="beam"></div>${ic('scan')}</div><p class="note">Passe um produto ou uma comanda para testar.</p>
    ${S.readTest ? `<div class="alert ${S.readTest.ok ? 'ok' : 'warn'}">${esc(S.readTest.txt)}</div>` : ''}`,
  vendas: () => {
    const paid = DB.sales.filter(s => s.status === 'paga');
    return `<div class="nums"><div><small>Vendas de hoje</small><b>${paid.length}</b></div><div><small>Total</small><b>${brl(sum(paid, s => s.total))}</b></div><div><small>Cartão</small><b>${brl(sum(paid.filter(s => s.forma !== 'Pix'), s => s.total))}</b></div><div><small>Pix</small><b>${brl(sum(paid.filter(s => s.forma === 'Pix'), s => s.total))}</b></div></div>
    <h3 class="sect">A conferir</h3>${DB.pend.map(p => `<div class="card"><b>${p.cod} · ${p.at}</b><span>${esc(p.txt)}</span>${btn('Resolvido', 'solve', p.cod, 'sm')}</div>`).join('') || '<p class="note">Nada pendente.</p>'}
    <h3 class="sect">Vendas</h3>${DB.sales.map((s, i) => `<div class="card"><b>${esc(s.id)} · ${brl(s.total)}</b><span>${s.at} · ${s.forma} <span class="tag ${s.fiscal === 'ok' ? 'ok' : 'wait'}">${s.fiscal === 'ok' ? 'nota emitida' : 'nota pendente'}</span>${s.status === 'estornada' ? ' <span class="tag bad">estornada</span>' : ''}</span><div class="row2">${btn('Reimprimir', 'reprint', i, 'sm', !DB.paper)}${btn('Estornar', 'refundAsk', i, 'sm bad', s.status !== 'paga')}${s.fiscal !== 'ok' ? btn('Enviar nota', 'sendNote', i, 'sm') : ''}</div></div>`).join('')}
    <h3 class="sect">Pesagens</h3>${DB.weighs.map((w, i) => `<div class="card"><b>${w.at} · ${w.item}</b><span>${kgf(w.kg)} · ${brl(w.total)} · ${w.dest}</span>${btn('Reimprimir', 'reweigh', i, 'sm', !DB.paper)}</div>`).join('')}`;
  },
  ajustes: () => `<h3 class="sect">Portas da primeira tela</h3>${DOORS.map(d => toggle('door', d.id, !!DB.cfg.doors[d.id], d.t, d.d)).join('')}
    <h3 class="sect">Categorias visíveis</h3><div class="chips">${CATS.map(c => `<button data-a="catOn" data-v="${c.id}" aria-pressed="${!!DB.cfg.cats[c.id]}">${c.em} ${c.nome}</button>`).join('')}</div>
    ${toggle('cfgBool', 'banner', DB.cfg.banner, 'Banner do combo no cardápio', 'Faixa baixa no alto do cardápio')}
    <h3 class="sect">Destaques</h3><div class="chips">${ITENS.filter(i => !i.kg).map(i => `<button data-a="star" data-v="${i.id}" aria-pressed="${!!DB.cfg.destaque[i.id]}">${i.nome}</button>`).join('')}</div>
    ${field('Perguntar "Ainda está aí?" depois de', choose('idle', [['30', '30 s'], ['60', '1 min'], ['120', '2 min']], String(DB.cfg.idle)))}
    <div class="col">${btn(ic('pause') + (DB.paused ? 'Voltar a atender' : 'Pausar o totem'), 'tPause', null, 'lg')}${btn(ic('refresh') + 'Atualizar cardápio', 'go', 'updating', 'lg')}${btn('Conferir saída de comanda', 'go', 'exit', 'lg')}${btn('Enviar registros ao suporte', 'sendLogs', null, 'lg')}${btn('Sair do aplicativo', 'quit', null, 'lg bad')}</div>
    <p class="note">${PONTO.totem} · ${PONTO.nome} · versão 0.1 (protótipo)</p>`
};
SC.staff = {
  kind: 'staff',
  render() {
    S.stab = S.stab || 'situacao';
    const st = status(), bad = st.filter(s => !s.ok).length;
    return frame({
      noTools: true, noHelp: true, title: 'Área do atendente', sub: bad ? bad + (bad === 1 ? ' item pede atenção' : ' itens pedem atenção') : 'Tudo pronto para atender',
      body: `<div class="stcards">${st.map(s => `<button class="stc ${s.ok ? 'ok' : 'bad'}" data-a="stab" data-v="${s.k}"><small>${s.t}</small><b>${s.s}</b></button>`).join('')}</div>
        <div class="utabs">${STABS.map(([k, t]) => `<button data-a="stab" data-v="${k}" aria-selected="${S.stab === k}">${t}</button>`).join('')}</div>
        <div class="panel">${TABS[S.stab]()}</div>`,
      foot: `<span class="grow"></span>${btn('Voltar a atender', 'home', null, 'lg pri')}`
    });
  },
  tests: () => [[DB.paper ? 'Acabar o papel' : 'Repor o papel', 'tPaper'], [DB.online ? 'Cair a internet' : 'Voltar a internet', 'tNet'], ...(S.stab === 'leitor' ? [['Ler Coxinha', 'scanTest', '7890007'], ['Ler comanda 015', 'scanTest', '015']] : [])]
};
A.stab = k => { S.stab = k; S.test = null; if (S.screen === 'staff') render(); else go('staff'); };
A.cfg = v => { const [k, x] = v.split('|'); DB.cfg[k] = k === 'idle' ? Number(x) : x; S.test = null; save(); render(); };
A.cfgBool = k => { DB.cfg[k] = !DB.cfg[k]; save(); render(); };
A.num = v => { const [k, d] = v.split(':'); DB.cfg[k] = Math.max(0, Math.round((DB.cfg[k] + Number(d)) * 1000) / 1000); save(); render(); };
A.testPrint = () => { if (!DB.paper) { S.test = 'printBad'; return render(); } S.test = 'print'; render(); };
A.testAns = v => { S.test = v === 'sim' ? 'printOk' : 'printBad'; log('Teste de impressão: ' + (v === 'sim' ? 'ok' : 'falhou')); render(); };
A.testMachine = () => { S.test = 'machWait'; render(); later(() => { S.test = DB.online ? 'machOk' : 'machBad'; log('Teste da maquininha: ' + (DB.online ? 'ok' : 'sem resposta')); render(); }, 1400); };
A.testScale = v => { S.test = v === 'ler' ? 'scaleLer' : 'scaleZero'; render(); };
A.scanTest = c => {
  const it = ITENS.find(i => i.cod === c);
  S.readTest = !DB.cfg.reader ? { ok: false, txt: 'Nada chegou. O leitor está desligado.' } : it ? { ok: true, txt: 'Leu ' + c + ': ' + it.nome + ' · ' + brl(it.preco) } : DB.tabs[c] ? { ok: true, txt: 'Leu a comanda ' + c } : { ok: false, txt: 'Leu ' + c + ', mas não há produto com esse código.' };
  render();
};
A.clearAlerts = () => { DB.alerts = []; save(); render(); };
A.solve = c => { DB.pend = DB.pend.filter(p => p.cod !== c); save(); render(); toast(c + ' resolvido.', 'ok'); };
A.reprint = i => { const s = DB.sales[i]; ov(`<h2>Reimpresso</h2>${paper([PONTO.nome, '2ª via', '-', [String(s.id), brl(s.total)], s.forma, s.at])}${btn('Fechar', 'ovClose', null, 'lg pri')}`); };
A.reweigh = i => { const w = DB.weighs[i]; ov(`<h2>Reimpresso</h2>${paper([PONTO.nome, 'Pesagem · 2ª via', '-', [w.item, brl(w.total)], kgf(w.kg), w.dest, w.at])}${btn('Fechar', 'ovClose', null, 'lg pri')}`); };
A.refundAsk = i => ov(`<h2>Estornar ${brl(DB.sales[i].total)}?</h2><p>O dinheiro volta para o cliente pela mesma forma de pagamento. Se houver cupom fiscal, o prazo para cancelar é curto.</p><div class="row2">${btn('Cancelar', 'ovClose', null, 'lg')}${btn('Estornar', 'refund', i, 'lg bad')}</div>`);
A.refund = i => {
  const s = DB.sales[i]; s.status = 'estornada';
  DB.orders.forEach(o => { if (o.senha === s.id && o.status !== 'entregue') o.status = 'cancelado'; });
  save(); ovClose(); render(); toast('Venda estornada.', 'ok');
};
A.sendNote = i => { if (!DB.online) return toast('Sem internet. A nota continua pendente.', 'warn'); DB.sales[i].fiscal = 'ok'; save(); render(); toast('Nota enviada.', 'ok'); };
A.door = id => { DB.cfg.doors[id] = !DB.cfg.doors[id]; if (!DOORS.some(d => DB.cfg.doors[d.id])) DB.cfg.doors[id] = true; save(); render(); };
A.catOn = id => { DB.cfg.cats[id] = !DB.cfg.cats[id]; if (!CATS.some(c => DB.cfg.cats[c.id])) DB.cfg.cats[id] = true; save(); render(); };
A.star = id => { DB.cfg.destaque[id] = !DB.cfg.destaque[id]; save(); render(); };
A.sendLogs = () => toast(DB.online ? 'Registros enviados.' : 'Sem internet. Envio quando voltar.', DB.online ? 'ok' : 'warn');
A.quit = () => ov(`<h2>Sair do aplicativo?</h2><p>O totem deixa de atender até alguém abrir de novo. Pede a senha do responsável.</p><div class="row2">${btn('Cancelar', 'ovClose', null, 'lg')}${btn('Sair', 'quitOk', null, 'lg bad')}</div>`);
A.quitOk = () => { DB.paused = true; save(); ovClose(); go('home'); toast('Demonstração: o totem ficou em pausa.'); };

/* ---------- simulações gerais ---------- */
A.tPaper = () => { DB.paper = !DB.paper; if (!DB.paper) DB.alerts.unshift({ at: hhmm(), txt: 'Sem papel' }); save(); if (S.screen === 'nopaper') go('home'); else render(); toast(DB.paper ? 'Papel reposto.' : 'O papel acabou.', DB.paper ? 'ok' : 'warn'); };
A.tNet = () => { DB.online = !DB.online; save(); if (S.screen === 'offline' && DB.online) go(!S.cart.length ? 'home' : S.mode === 'ler' ? 'scan' : 'review'); else render(); toast(DB.online ? 'Internet ligada.' : 'A internet caiu.', DB.online ? 'ok' : 'warn'); };
A.tFiscal = () => { DB.fiscal = !DB.fiscal; save(); render(); toast(DB.fiscal ? 'Nota fiscal normal.' : 'A nota fiscal vai falhar na próxima venda.', DB.fiscal ? 'ok' : 'warn'); };
A.tPause = () => { DB.paused = !DB.paused; save(); if (S.screen === 'paused' || S.screen === 'home') go('home'); else render(); toast(DB.paused ? 'Totem em pausa.' : 'Totem atendendo.', DB.paused ? 'warn' : 'ok'); };
