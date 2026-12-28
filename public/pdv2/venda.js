/* Alva PDV V2 · venda: montar item (complementos, combo, tamanho), peso com balança, venda em espera,
   senha do gerente e produtos esgotados. */

/* ---------- montar item ---------- */
const grupoDe = g => GRUPOS[g];
function openMontar(it, editKey) {
  const l = editKey && S.cart.find(x => x.key === editKey);
  const sel = {};
  (it.groups || []).forEach(g => { const G = grupoDe(g); sel[g] = l ? (l.sel && l.sel[g] || []).slice() : G.min ? [0] : []; });
  S.mont = { id: it.id, sel, obs: l ? l.obs || '' : '', qty: l ? l.qty : (S.qtyNext || 1), step: 0, edit: editKey || '' };
  S.qtyNext = 0;
  openModal('<div id="mont" class="mdlg"></div>', it.combo ? 620 : 560); paintMontar();
}
function montDelta() {
  const it = items().find(x => x.id === S.mont.id);
  return (it.groups || []).reduce((a, g) => a + S.mont.sel[g].reduce((b, i) => b + grupoDe(g).opts[i][1], 0), 0);
}
function montOpts() {
  const it = items().find(x => x.id === S.mont.id), out = [];
  (it.groups || []).forEach(g => S.mont.sel[g].forEach(i => { const o = grupoDe(g).opts[i]; out.push(o[0] + (o[1] ? ' +' + fmtN(o[1]) : '')); }));
  return out;
}
function paintMontar() {
  const el = $('#mont'); if (!el) return;
  const m = S.mont, it = items().find(x => x.id === m.id), gs = it.groups || [], combo = it.combo;
  const last = !combo || m.step >= gs.length - 1, unit = round2(it.price + montDelta());
  const grupo = g => {
    const G = grupoDe(g);
    return `<div class="grp"><div class="grp-h"><b>${esc(G.nome)}</b><small>${G.min ? 'Escolha ' + G.max : 'Opcional, até ' + G.max}</small></div><div class="optgrid">${G.opts.map((o, i) => `<button class="opt" data-a="montPick" data-v="${g}:${i}" aria-pressed="${m.sel[g].includes(i)}"><span class="${G.max === 1 ? 'rad' : 'box'}"></span><span style="flex:1"><b>${esc(o[0])}</b></span><span class="d">${o[1] ? '+ ' + brl(o[1]) : ''}</span></button>`).join('')}</div></div>`;
  };
  const steps = combo ? `<ol class="steps">${gs.map((g, i) => `<li class="${i === m.step ? 'on' : i < m.step ? 'done' : ''}"><i>${i + 1}</i>${esc(grupoDe(g).nome)}</li>`).join('')}</ol>` : '';
  el.innerHTML = dlg(esc(it.name) + (combo ? ' · montar combo' : ''),
    `${steps}${combo ? grupo(gs[m.step]) : gs.map(grupo).join('')}
     ${it.prep && last ? `<div class="field"><label for="mobs">Observação (opcional)</label><input class="inp" id="mobs" maxlength="80" value="${esc(m.obs)}" placeholder="Ex.: sem cebola"></div>` : ''}
     <div class="row"><div class="stepper big"><button data-a="montQty" data-v="-1" aria-label="Menos">${ic('minus')}</button><b>${m.qty}</b><button data-a="montQty" data-v="1" aria-label="Mais">${ic('plus')}</button></div><span class="montv"><small>${montOpts().length ? esc(montOpts().join(', ')) : 'Sem opções'}</small><b>${brl(unit * m.qty)}</b></span></div>`,
    `${combo && m.step ? '<button class="btn" data-a="montStep" data-v="-1">Voltar</button>' : '<button class="btn" data-a="closeModal">Cancelar</button>'}
     ${last ? `<button class="btn ok" data-a="montOk">${m.edit ? 'Salvar item' : 'Adicionar à venda'}</button>` : '<button class="btn pri" data-a="montStep" data-v="1">Continuar</button>'}`);
}

/* ---------- balança e venda por peso ---------- */
const kgTxt = w => Number(w).toFixed(3).replace('.', ',') + ' kg';
function scaleState() {
  const c = S.scale;
  if (!c.on) return { k: 'off', t: 'Balança desligada ou sem cabo', d: 'Confira o cabo. Enquanto isso, dá para digitar o peso.' };
  if (c.w < 0) return { k: 'neg', t: 'Peso negativo', d: 'Tire tudo do prato e toque em Zerar.' };
  if (c.w > SCALE_MAX) return { k: 'over', t: 'Acima da capacidade (' + SCALE_MAX + ' kg)', d: 'Tire parte do peso.' };
  if (c.unstable) return { k: 'unst', t: 'Aguarde, o peso está mudando', d: 'Se não parar, tire e coloque o prato de novo.' };
  if (c.w === 0) return { k: 'empty', t: 'Coloque o prato na balança', d: '' };
  if (c.w < SCALE_MIN) return { k: 'low', t: 'Abaixo do peso mínimo (' + Math.round(SCALE_MIN * 1000) + ' g)', d: '' };
  return { k: 'ok', t: 'Peso parado', d: '' };
}
function openPeso(it) {
  S.peso = { id: it.id, manual: !S.scale.on || S.cfg.peso === 'manual', val: '', why: '' }; S.qtyNext = 0;
  openModal('<div id="peso" class="mdlg"></div>', 520); paintPeso();
}
const pesoValor = () => S.peso.manual ? Math.max(0, num(S.peso.val)) : Math.max(0, S.scale.w);
const pesoOk = () => S.peso.manual ? pesoValor() >= SCALE_MIN && pesoValor() <= SCALE_MAX : scaleState().k === 'ok';
function paintPeso() {
  const el = $('#peso'); if (!el || !S.peso) return;
  const p = S.peso, it = items().find(x => x.id === p.id), st = scaleState(), w = pesoValor();
  const auto = `<div class="scale ${st.k}"><div class="lcd"><span>${S.scale.on ? kgTxt(S.scale.w) : '--,--- kg'}</span></div><b>${esc(st.t)}</b>${st.d ? `<small>${esc(st.d)}</small>` : ''}</div>
     <div class="tb"><button class="btn sm ghost" data-a="scaleZero" ${S.scale.on ? '' : 'disabled'}>Zerar</button><button class="btn sm ghost" data-a="scaleTare" ${S.scale.on && S.scale.w > 0 ? '' : 'disabled'}>Tara (desconta o prato)</button><span class="grow"></span>${S.scale.tare ? `<span class="tg mut">Tara ${kgTxt(S.scale.tare)}</span>` : ''}</div>
     <div class="simbar"><span>Simular balança</span><button data-a="scaleSim" data-v="put">Colocar prato</button><button data-a="scaleSim" data-v="take">Tirar</button><button data-a="scaleSim" data-v="unst">Instável</button><button data-a="scaleSim" data-v="off">${S.scale.on ? 'Desligar' : 'Religar'}</button></div>`;
  const manual = `<div class="banner info">${ic('edit')}<span>Peso digitado à mão. A venda fica marcada para a equipe conferir.</span></div>
     <div class="field"><label for="pval">Peso em kg</label><input class="inp" id="pval" inputmode="decimal" value="${esc(p.val)}" placeholder="0,000" style="font:700 30px/36px var(--mono)"></div>`;
  el.innerHTML = dlg(esc(it.name) + ' · ' + brl(it.price) + '/kg',
    `<div class="seg full"><button data-a="pesoModo" data-v="auto" aria-pressed="${!p.manual}">Balança automática</button><button data-a="pesoModo" data-v="manual" aria-pressed="${p.manual}">Digitar o peso</button></div>
     ${p.manual ? manual : auto}<div class="pesototal"><span id="pesoconta">${kgTxt(w)} × ${brl(it.price)}</span><b id="pesototal">${brl(round2(w * it.price))}</b></div>`,
    `<button class="btn" data-a="closeModal">Cancelar</button><button class="btn ok" id="pesook" data-a="pesoOk" ${pesoOk() ? '' : 'disabled'}>Adicionar à venda</button>`);
  if (p.manual) { const i = $('#pval'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
}
/* etiqueta de balança: 2 + produto (6) + preço em centavos (5) + dígito */
const etiquetaBalanca = (it, total) => '2' + String(it.code).slice(-6) + pad(Math.round(total * 100), 5) + '7';
function lerEtiqueta(v) {
  if (!/^2\d{12}$/.test(v)) return false;
  const it = items().find(x => x.unit === 'kg' && x.code.slice(-6) === v.slice(1, 7));
  if (!it) return false;
  const total = +v.slice(7, 12) / 100;
  addItem(it, { weight: Math.round(total / it.price * 1000) / 1000, label: total });
  toast('ok', 'Etiqueta de balança: ' + it.name + ' ' + brl(total) + '.');
  return true;
}

/* ---------- venda em espera ---------- */
function holdAsk() {
  if (!S.cart.length) return toast('warn', 'Não há itens para colocar em espera.');
  if (S.payCtx) return toast('warn', 'O fechamento de comanda não vai para a espera: a comanda já guarda os itens.');
  openModal(dlg('Colocar a venda em espera', `<div class="field"><label for="hn">Nome para achar depois (opcional)</label><input class="inp" id="hn" maxlength="30" placeholder="Ex.: senhor de camisa azul"></div>`,
    '<button class="btn" data-a="closeModal">Voltar</button><button class="btn pri" data-a="holdDo">Guardar venda</button>'), 440);
}
function holdListOpen() {
  const l = S.db.held;
  openModal(dlg('Vendas em espera', l.length ? l.map(h => `<div class="rowcard"><div><b>${esc(h.label || 'Sem nome')}</b><small>${hhmm(h.at)} · ${h.cart.length} ${h.cart.length === 1 ? 'item' : 'itens'} · ${brl(h.cart.reduce((a, x) => a + lineSum(x), 0))}</small><small>${esc(h.cart.map(x => x.name).join(', '))}</small></div>
      <div class="tb"><button class="btn sm ghost" data-a="holdDrop" data-v="${h.id}">${ic('trash')}Descartar</button><button class="btn sm pri" data-a="holdBack" data-v="${h.id}">Retomar</button></div></div>`).join('')
    : '<p class="note">Nenhuma venda em espera. Use F9 com itens no carrinho.</p>', null), 560);
}

/* ---------- senha do gerente (só uma janela) ---------- */
function askManager(what, cb, extra) {
  S.mgr = { what, cb };
  openModal(dlg('Senha do gerente', `<p class="note">${esc(what)}</p>${extra || ''}<div class="field"><label for="mgrpw">Senha</label><input class="inp pin" id="mgrpw" type="password" inputmode="numeric" autocomplete="off" maxlength="6"><small class="hint2">No protótipo vale qualquer número de 4 a 6 dígitos. 0000 simula senha errada.</small></div><span class="verr" id="mgrerr"></span>`,
    '<button class="btn" data-a="closeModal">Voltar</button><button class="btn pri" data-a="mgrOk">Autorizar</button>'), 440);
  setTimeout(() => { const i = $('#mgrpw'); if (i) i.focus(); }, 30);
}
const discPct = () => { const t = calc(); return t.sub ? t.disc / t.sub * 100 : 0; };
const discNeedsOk = () => discPct() > DISC_MAX_PCT + 0.001 && S.discOk !== JSON.stringify(S.disc);
function approveDiscount(then) {
  askManager('Desconto de ' + discPct().toFixed(1).replace('.', ',') + '% (o limite do caixa é ' + DISC_MAX_PCT + '%).', () => {
    S.discOk = JSON.stringify(S.disc); logApproval('Desconto acima do limite', brl(calc().disc)); if (then) then();
  });
}
function logApproval(what, detail) { S.db.approvals.unshift({ at: Date.now(), what, detail: detail || '', by: S.user || 'Operador' }); save(); }

/* ---------- esgotado ---------- */
const soldKey = id => (S.lojaId || 'sede') + ':' + id;
const soldOf = it => S.db.sold[soldKey(it.id)] || null;
function availView() {
  const q = (S.aq || '').toLowerCase(), l = items().filter(i => !q || i.name.toLowerCase().includes(q));
  const out = items().filter(soldOf).length;
  return `<div class="pg"><h1>Catálogo</h1>${ctabs('avail')}<p class="sub">${out ? out + (out === 1 ? ' produto esgotado' : ' produtos esgotados') : 'Nada esgotado'}. "Acabou" vale na hora no caixa, na fila de preparo e no totem.</p>
   <div class="tb"><label class="srch">${ic('search')}<input id="aq" placeholder="Buscar produto" value="${esc(S.aq || '')}"></label></div>
   <div class="panel"><table class="tbl"><thead><tr><th>Produto</th><th>Categoria</th><th>Situação</th><th class="r">Ação</th></tr></thead><tbody>
   ${l.map(i => { const s = soldOf(i); return `<tr><td><b>${esc(i.name)}</b></td><td>${esc(i.cat)}</td><td>${s ? `<span class="tg bad">Esgotado</span> <small class="hint3">${esc(s.volta)}</small>` : i.stock != null && i.stock <= 0 ? '<span class="tg wait">Sem estoque</span>' : '<span class="tg ok">Disponível</span>'}</td><td class="r">${s ? `<button class="btn sm pri" data-a="soldBack" data-v="${i.id}">Voltou</button>` : `<button class="btn sm" data-a="soldAsk" data-v="${i.id}">Acabou</button>`}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}
PAGES.avail = availView;

Object.assign(A, {
  montPick(v) {
    const [g, i] = v.split(':'), G = grupoDe(g), s = S.mont.sel[g], n = +i, at = s.indexOf(n);
    if (G.max === 1) S.mont.sel[g] = [n];
    else if (at >= 0) s.splice(at, 1);
    else if (s.length < G.max) s.push(n);
    else toast('warn', 'Até ' + G.max + ' opções.');
    paintMontar();
  },
  montQty(v) { S.mont.qty = Math.max(1, S.mont.qty + +v); paintMontar(); },
  montStep(v) { S.mont.step += +v; paintMontar(); },
  montOk() {
    const m = S.mont, it = items().find(x => x.id === m.id);
    const x = { sel: m.sel, opts: montOpts(), delta: montDelta(), obs: m.obs.trim(), qty: m.qty };
    closeModal();
    if (m.edit) {
      const l = S.cart.find(c => c.key === m.edit);
      if (l) { const b = round2(it.price + x.delta); Object.assign(l, { sel: x.sel, opts: x.opts, obs: x.obs, qty: x.qty, base: b, price: b }); }
      render();
    } else addItem(it, x);
  },
  lineEdit(v) { const l = S.cart.find(x => x.key === v), it = l && items().find(x => x.id === l.id); if (it) openMontar(it, v); },
  pesoModo(v) { S.peso.manual = v === 'manual'; paintPeso(); },
  scaleZero() { S.scale.w = 0; S.scale.tare = 0; S.scale.unstable = false; paintPeso(); paintScaleTest(); },
  scaleTare() { S.scale.tare = S.scale.w; S.scale.w = 0; paintPeso(); paintScaleTest(); },
  scaleSim(v) { scaleSim(v); },
  pesoOk() {
    if (!pesoOk()) return;
    const it = items().find(x => x.id === S.peso.id), w = Math.round(pesoValor() * 1000) / 1000, manual = S.peso.manual;
    closeModal(); S.scale.w = 0; S.scale.tare = 0; addItem(it, { weight: w, manualW: manual }); S.peso = null;
  },
  holdAsk, holdListOpen,
  holdDo() {
    const label = ($('#hn').value || '').trim();
    S.db.held.unshift({ id: 'h' + Date.now(), at: Date.now(), label, cart: S.cart, disc: S.disc, voucher: S.voucher });
    S.cart = []; resetDisc(); save(); closeModal(); S.screen = 'sale'; render(); toast('ok', 'Venda guardada em espera.');
  },
  holdBack(v) {
    const h = S.db.held.find(x => x.id === v); if (!h) return;
    if (S.cart.length) return toast('warn', 'Termine ou guarde a venda atual antes de retomar outra.');
    S.cart = h.cart; S.disc = h.disc; S.voucher = h.voucher; S.db.held = S.db.held.filter(x => x.id !== v); S.panel = 'cart'; save(); closeModal(); S.screen = 'sale'; render(); toast('ok', 'Venda retomada.');
  },
  holdDrop(v) { S.db.held = S.db.held.filter(x => x.id !== v); save(); holdListOpen(); refreshTop(); },
  mgrOk() {
    const i = $('#mgrpw'), v = i ? i.value : '';
    if (!/^\d{4,6}$/.test(v) || v === '0000') { const e = $('#mgrerr'); if (e) e.textContent = 'Senha do gerente não confere.'; return; }
    const m = S.mgr; if (m.before && m.before() === false) return;
    S.mgr = null; closeModal(); m.cb();
  },
  soldAsk(v) {
    const it = items().find(x => x.id === v);
    openModal(dlg(esc(it.name) + ' acabou?', `<p class="note">Quando volta a vender?</p><div class="lojas">${['Volta amanhã', 'Volta às 14:00', 'Só quando eu avisar'].map((t, i) => `<button class="opt" data-a="soldDo" data-v="${v}|${t}"><span class="rad"></span><span><b>${t}</b></span></button>`).join('')}</div>`, '<button class="btn" data-a="closeModal">Cancelar</button>'), 420);
  },
  soldDo(v) { const [id, t] = v.split('|'); S.db.sold[soldKey(id)] = { volta: t, at: Date.now() }; save(); closeModal(); render(); toast('warn', 'Marcado como esgotado.'); },
  soldBack(v) { delete S.db.sold[soldKey(v)]; save(); render(); toast('ok', 'Disponível de novo.'); }
});
function scaleSim(v) {
  const c = S.scale;
  if (v === 'put') { c.on = true; c.unstable = true; c.w = Math.round((0.25 + Math.random() * 0.45) * 1000) / 1000; if (S.peso) S.peso.manual = false; const w = c.w; setTimeout(() => { if (c.w === w) { c.unstable = false; paintPeso(); paintScaleTest(); } }, 1100); }
  else if (v === 'take') { c.w = 0; c.unstable = false; }
  else if (v === 'unst') c.unstable = !c.unstable;
  else if (v === 'off') { c.on = !c.on; c.w = 0; c.unstable = false; }
  paintPeso(); paintScaleTest(); if (S.screen === 'equip') refreshTop();
}
