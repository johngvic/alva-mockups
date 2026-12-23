/* VEM · web · comprador: descobrir eventos, comprar (taxa de serviço, termos do VEM e reembolso do evento) e ver ingressos com QR por código. */
import { $, $$, esc, ic, initials } from '../shared/ui.js';
import * as D from '../shared/data.js';
import { couponOk } from '../shared/data2.js';
import { qrSVG } from '../shared/logic.js';
import { S, A, toast, val, dlg, closeDlg, chip, note, tabs, empty, cvr, originTag, ordChip, render, later } from './core.js';

const evById = id => D.evOf(id);
const orgN = e => D.orgOf(e.org).n;
const stateOf = e => D.isPast(e) ? ['bad', 'Encerrado'] : e.st === 'pausado' ? ['warn', 'Vendas pausadas'] : D.onHold(e) ? ['warn', 'Vendas em breve'] : D.evLeft(e) === 0 ? ['bad', 'Esgotado'] : null;
const myOrder = e => S.profile === 'buyer' && D.MY().find(o => o.ev === e.id && o.st !== 'cancelado' && o.st !== 'reembolsado');
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const cities = () => [...new Set(D.EVENTS.filter(e => (e.st === 'publicado' || e.st === 'pausado') && D.listed(e)).map(e => e.city))].sort();
const GCLS = { Conferência: 'ceu', Retiro: 'lima', Congresso: 'damasco', Curso: 'menta', Show: 'rosado', Encontro: 'salvia', Outro: 'ceu' };

function card(e) {
  const s = stateOf(e), d = new Date(e.d + 'T12:00:00');
  return `<button class="bc" data-a="bEvento" data-v="${e.id}"><div class="bc-c">${cvr(e, 150)}<span class="bc-d"><b>${d.getDate()}</b><small>${D.MON[d.getMonth()]}</small></span>${s ? `<span class="bc-s ${s[0]}">${s[1]}</span>` : ''}</div><div class="bc-b"><div class="row g2"><span class="pill">${esc(e.cat)}</span>${originTag(e)}</div><b>${esc(e.t)}</b><small>${D.whenOf(e)} · ${esc(e.city)}</small><div class="bc-f"><span>${esc(orgN(e))}</span><b>${D.evFrom(e) ? (e.tickets.length > 1 ? 'a partir de ' : '') + D.moneyS(D.evFrom(e)) : 'Grátis'}</b></div></div></button>`;
}
export function descobrir() {
  const q = norm(S.bq.trim()), ban = D.EVENTS.filter(e => e.banner && e.banner.on && e.st === 'publicado' && D.listed(e) && !D.isPast(e));
  const l = D.EVENTS.filter(e => (e.st === 'publicado' || e.st === 'pausado') && D.listed(e) && !D.isPast(e) && (S.bcat === 'Todos' || e.cat === S.bcat) && (S.bcity === 'todas' || e.city === S.bcity) && (S.bprice === 'todos' || (S.bprice === 'free' ? !D.evFrom(e) : D.evFrom(e) > 0)) && (!q || norm(e.t + ' ' + orgN(e) + ' ' + e.city + ' ' + e.cat).includes(q))).sort((a, b) => a.d < b.d ? -1 : 1);
  return `<section class="hero"><div class="hero-in"><p class="eb2">Eventos de igrejas e organizadores</p><h1>Encontre o próximo evento<br>e garanta o seu lugar.</h1><label class="hs">${ic('search', 20, 2)}<input id="bq" placeholder="Busque por evento, cidade ou organizador" value="${esc(S.bq)}" autocomplete="off"></label></div></section>
  <div class="bwrap">${ban.length && !q && S.bcat === 'Todos' ? `<div class="bbn">${ban.map(e => `<button class="bn cv-${GCLS[e.cat] || 'ceu'}" data-a="bEvento" data-v="${e.id}"><span>${D.whenOf(e)} · ${esc(e.city)}</span><b>${esc(e.banner.title || e.t)}</b><em>${esc(e.banner.line || '')}</em><i class="btn sm">${D.evFrom(e) ? 'Ver ingressos' : 'Inscrever-se'}</i></button>`).join('')}</div>` : ''}
  <div class="bfil"><div class="bchips">${['Todos', ...D.CATS.filter(c => c !== 'Outro')].map(c => `<button class="bchip" aria-pressed="${S.bcat === c}" data-a="bCat" data-v="${c}">${c}</button>`).join('')}</div><div class="bsel"><select data-a="bCity" aria-label="Cidade"><option value="todas">Todas as cidades</option>${cities().map(c => `<option ${S.bcity === c ? 'selected' : ''}>${c}</option>`).join('')}</select><select data-a="bPrice" aria-label="Preço">${[['todos', 'Qualquer preço'], ['free', 'Gratuitos'], ['paid', 'Pagos']].map(([k, t]) => `<option value="${k}" ${S.bprice === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
  <p class="bcount">${l.length} ${l.length === 1 ? 'evento' : 'eventos'}</p>${l.length ? `<div class="bgrid">${l.map(card).join('')}</div>` : empty('Nenhum evento encontrado. Tente outros filtros.')}</div>`;
}

/* ---------- página do evento e compra ---------- */
function rgCalc() {
  const g = S.rg, e = evById(g.ev), t = D.tkOf(e, g.tk), c = e.coupons.find(x => x.code === g.cp), disc = c ? Math.min(t.price, c.type === 'pct' ? Math.round(t.price * c.v) / 100 : c.v) : 0;
  const adds = g.buy.map(id => D.itOf(e, id)).filter(i => i && !t.incl.includes(i.id)), add = adds.reduce((a, i) => a + i.price, 0);
  const base = t.price - disc + add, svc0 = D.feeCalc(D.ruleOf(D.orgOf(e.org)), base), fb0 = e.feeBy === 'org' ? 0 : svc0;
  const extra = (g.extra || []).map(x => { const e2 = evById(x.ev), t2 = D.tkOf(e2, x.tk), sv = D.feeCalc(D.ruleOf(D.orgOf(e2.org)), t2.price); return { e: e2, t: t2, base: t2.price, fee: e2.feeBy === 'org' ? 0 : sv }; });
  const sub = base + extra.reduce((a, x) => a + x.base, 0), svc = fb0 + extra.reduce((a, x) => a + x.fee, 0);
  return { e, t, c, disc, adds, add, extra, sub, svc, total: sub + svc };
}
const initRg = e => { const t = e.tickets.find(x => !x.off && D.tkLeft(e, x) !== 0) || e.tickets[0]; S.rg = { ev: e.id, tk: t.id, buy: [], cp: '', cpTxt: '', other: false, pn: '', pe: '', extra: [] }; };
export function bEventoPage() {
  const e = evById(S.buyEv); if (!e) { S.screen = 'descobrir'; return descobrir(); }
  if (!S.rg || S.rg.ev !== e.id) initRg(e);
  const s = stateOf(e), org = D.orgOf(e.org), mine = myOrder(e), left = D.evLeft(e), c = rgCalc(), g = S.rg, t = c.t, tks = e.tickets.filter(x => !x.off), adds = e.items.filter(i => !i.off);
  const panel = s ? `<div class="bp"><h3>${s[1]}</h3><p class="sub">${D.isPast(e) ? 'Este evento já aconteceu.' : e.st === 'pausado' ? 'O organizador pausou as vendas por enquanto.' : D.onHold(e) ? 'A igreja ainda está configurando o recebimento. As vendas abrem em breve.' : 'Todas as vagas foram preenchidas.'}</p></div>`
    : `<div class="bp"><h3>Sua inscrição</h3>
    <div class="bsel1"><span><small>Ingresso escolhido</small><b>${esc(t.n)}</b></span><b class="px">${t.price ? D.moneyS(t.price) : 'Grátis'}</b></div>
    ${adds.length ? `<h4>Compras adicionais <small>opcional</small></h4><div class="opts3">${adds.map(i => { const inc = t.incl.includes(i.id), on = inc || g.buy.includes(i.id); return `<button class="o3" role="checkbox" aria-checked="${on}" data-a="rgAdd" data-v="${i.id}" ${inc ? 'disabled' : ''}><span class="grow"><b>${esc(i.n)}</b><small>${inc ? 'Já incluso no seu ingresso' : esc(i.p || 'Evento todo')}</small></span><b class="px">${inc ? 'Incluso' : D.moneyS(i.price)}</b><i class="ck">${ic('check', 12, 3)}</i></button>`; }).join('')}</div>` : ''}
    <label class="chk2"><input type="checkbox" id="bOther" ${g.other ? 'checked' : ''} data-a="rgWho"><span>Estou comprando para <b>outra pessoa</b></span></label>
    ${g.other ? `<div class="fgrid2"><div class="fld"><label for="pn">Nome da pessoa</label><input id="pn" value="${esc(g.pn)}"></div><div class="fld"><label for="pe">E-mail</label><input id="pe" type="email" value="${esc(g.pe)}"></div></div>` : ''}
    ${t.price ? `<h4>Cupom ou voucher <small>opcional</small></h4>${c.c ? `<div class="cpok">${ic('percent', 16, 2)}<span class="grow"><code>${esc(c.c.code)}</code> − ${D.money(c.disc)}</span><button class="btn ghost sm" data-a="cpClear">Remover</button></div>` : `<div class="cpf"><input id="cp" placeholder="Código do cupom" value="${esc(g.cpTxt || '')}" autocomplete="off"><button class="btn sec sm" data-a="cpApply">Aplicar</button></div>`}` : ''}
    <h4>Mais de um evento? <small>mesmo organizador</small></h4>${c.extra.map((x, i) => `<div class="cpok">${ic('ticket', 16, 2)}<span class="grow"><b>${esc(x.e.t)}</b> · ${esc(x.t.n)}${x.base ? ' · ' + D.money(x.base) : ' · Grátis'}</span><button class="btn ghost sm" data-a="rgMoreDel" data-v="${i}">Remover</button></div>`).join('')}<button class="btn sec sm" data-a="rgMore">${ic('plus', 14, 2.2)}Adicionar outro evento</button><p class="foot" style="margin:6px 0 0">Cada compra é de um só organizador: ${esc(org.n)}.</p>
    ${c.total ? `<h4>Pagamento</h4>${note('lock', 'Você vai concluir o pagamento com Pix ou cartão no ambiente seguro do provedor. Parcelamento conforme o provedor.')}` : ''}
    <div class="bsum"><div><span>${esc(t.n)}</span><span>${t.price ? D.money(t.price) : 'Grátis'}</span></div>${c.disc ? `<div><span>Cupom ${esc(c.c.code)}</span><span>− ${D.money(c.disc)}</span></div>` : ''}${c.add ? `<div><span>${c.adds.length} ${c.adds.length === 1 ? 'compra adicional' : 'compras adicionais'}</span><span>${D.money(c.add)}</span></div>` : ''}${c.extra.map(x => `<div><span>${esc(x.e.t)} · ${esc(x.t.n)}</span><span>${x.base ? D.money(x.base) : 'Grátis'}</span></div>`).join('')}${c.svc ? `<div><span>Taxa de serviço <button type="button" class="btn ghost sm" data-a="svcHelp">O que é a taxa de serviço?</button></span><span>${D.money(c.svc)}</span></div>` : ''}<div class="tot"><span>Total</span><span>${c.total ? D.money(c.total) : 'Grátis'}</span></div></div>
    ${note('undo', `<b>Reembolso deste evento.</b> ${esc(D.refundTxt(e))}`)}
    <label class="chk2"><input type="checkbox" id="bTerms" ${S.vemTerms ? 'checked' : ''} data-a="rgTerms"><span>Li e aceito os <a href="#" data-a="vemTerms">Termos de uso e de compra do VEM</a> e a política de reembolso deste evento.</span></label>
    <button class="btn block" data-a="rgGo">${S.profile !== 'buyer' ? 'Entrar para comprar' : c.total ? 'Ir para o pagamento · ' + D.money(c.total) : 'Confirmar inscrição'}</button><p class="foot" style="text-align:center;margin-top:10px">${c.total ? 'Os códigos são liberados quando o pagamento confirmar.' : 'Seus códigos aparecem em Meus ingressos.'}</p></div>`;
  return `<div class="bwrap"><nav class="crumb" aria-label="Trilha"><button class="crumb-bk" data-a="bBack">${ic('chevL', 16, 2.2)}<span>Voltar</span></button><i class="crumb-sep"></i><a href="#" data-a="bBack">Descobrir</a>${ic('chevR', 13, 2)}<span>${esc(e.t)}</span></nav>
  <header class="bhero cv-${GCLS[e.cat] || 'ceu'}"><div class="row g2" style="flex-wrap:wrap"><span class="pill gl">${esc(e.cat)}</span>${originTag(e)}${s ? `<span class="pill gl">${s[1]}</span>` : left && left < 30 ? `<span class="pill gl">Últimas ${left} vagas</span>` : ''}</div><h1>${esc(e.t)}</h1><p>por <b>${esc(org.n)}</b>${org.via === 'alva' ? ` · ${esc(D.evChurch(e).n)}, evento publicado pelo Alva` : ''}</p>
   <div class="binfo"><div>${ic('calendar', 18, 1.9)}<span><b>${D.whenOf(e)}</b>${e.time}${e.periods.length ? ' · ' + e.periods.join(' e ') : ''}</span></div><div>${ic('pin', 18, 1.9)}<span><b>${esc(e.venue)}</b>${esc(e.city)}, ${e.uf}</span></div></div></header>
  ${mine ? `<div class="bmine">${ic('ticket', 18, 2)}<span class="grow"><b>Você já tem ingresso para este evento</b> · ${esc(D.tkOf(e, mine.tk).n)}. Se quiser, pode comprar outro, por exemplo para um amigo.</span><button class="btn sec sm" data-a="bOrd" data-v="${mine.id}">Ver meus ingressos</button></div>` : ''}
  <div class="bev"><div class="bev-m"><h3>Sobre o evento</h3><p class="bdesc">${esc(e.desc)}</p>
   <h3>Escolha o ingresso</h3><div class="opts3 big" role="radiogroup">${tks.map(x => { const l = D.tkLeft(e, x), out = l === 0; return `<button class="o3" role="radio" aria-checked="${x.id === g.tk}" data-a="rgTk" data-v="${x.id}" ${out || s ? 'disabled' : ''}><span class="grow"><b>${esc(x.n)}</b><small>${out ? 'Esgotado' : esc(x.desc)}</small>${x.incl.length ? `<small class="inc">Inclui ${x.incl.map(id => esc(D.itLabel(D.itOf(e, id)))).join(', ')}</small>` : ''}${x.per.length ? `<small class="inc">Vale só ${x.per.join(' e ')}</small>` : ''}${l != null && l > 0 && l <= 15 ? `<small class="inc">Restam ${l}</small>` : ''}</span><b class="px">${x.price ? D.moneyS(x.price) : 'Grátis'}</b><i class="rd"></i></button>`; }).join('')}</div>
   ${adds.length ? `<p class="foot">${ic('gift', 13, 2)} Você escolhe as compras adicionais (${adds.map(D.itLabel).join(', ')}) no painel ao lado.</p>` : ''}
   <div class="bog"><span class="oav">${initials(org.n)}</span><span class="grow"><b>${esc(org.n)}</b><small>${org.via === 'alva' ? 'Organização do Alva · ' + esc(D.evChurch(e).n) : 'Organizador no VEM'}</small></span></div>
   <p class="foot">Política de reembolso: ${esc(D.refundTxt(e))}</p></div><aside class="bev-s">${panel}</aside></div></div>`;
}
Object.assign(A, {
  bEvento: v => { S.buyEv = v; S.screen = 'bEvento'; render(); window.scrollTo(0, 0); },
  bBack: () => { S.screen = 'descobrir'; render(); }, bCat: v => { S.bcat = v; render(true); }, bCity: v => { S.bcity = v; render(true); }, bPrice: v => { S.bprice = v; render(true); },
  rgTk: v => { const t = D.tkOf(evById(S.rg.ev), v); S.rg.tk = v; S.rg.buy = S.rg.buy.filter(id => !t.incl.includes(id)); render(true); },
  rgAdd: v => { const g = S.rg; g.buy = g.buy.includes(v) ? g.buy.filter(x => x !== v) : [...g.buy, v]; render(true); },
  rgWho: () => { S.rg.other = !S.rg.other; render(true); },
  cpApply: () => { const g = S.rg, e = evById(g.ev), code = (val('cp') || '').toUpperCase(), c = e.coupons.find(x => x.code === code); if (!code) return toast('Digite o código do cupom.', 'bad'); const why = couponOk(c, D.BUYER.e); if (why) { g.cpTxt = code; return toast(why + '.', 'bad'); } g.cp = c.code; g.cpTxt = ''; render(true); toast('Cupom aplicado'); },
  cpClear: () => { S.rg.cp = ''; render(true); },
  rgGo: () => { if (S.profile !== 'buyer') { toast('Entre na sua conta para comprar.', 'bad'); S.profile = null; S.screen = 'login'; render(); return; } if (!S.vemTerms) return toast('Aceite os termos do VEM e a política de reembolso para continuar.', 'bad'); const g = S.rg; if (g.other) { if (!g.pn.trim() || !/@/.test(g.pe)) return toast('Informe o nome e um e-mail válido da pessoa.', 'bad'); } const c = rgCalc(); if (!c.total) return place(c); pay(c); },
  rgTerms: (v, el) => { S.vemTerms = el.checked; },
  svcHelp: () => dlg(`<h2>O que é a taxa de serviço?</h2><p class="lede">É a taxa do VEM pelo uso da plataforma: inscrição segura, QR Code de cada ingresso, atendimento e envio do valor ao organizador.</p><dl class="dlist">${[['Quando aparece', 'Quando o organizador escolhe repassá-la ao comprador. Ela fica separada do preço do ingresso.'], ['Quanto é', 'Um percentual, um valor fixo por ingresso, ou os dois, conforme o organizador.'], ['Ingresso gratuito', 'Não tem taxa de serviço.']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="ft2"><button class="btn" data-a="closeDlg">Entendi</button></div>`),
  vemTerms: () => dlg(`<h2>Termos do VEM</h2><p class="lede">Os documentos do VEM, separados dos termos do Alva. Resumo de demonstração.</p><dl class="dlist">${[['Termos de uso e privacidade', 'Versão 2.0 · obrigatório · como o VEM usa os seus dados'], ['Termos de compra de ingressos', 'Versão 1.1 · obrigatório · taxa de serviço, reembolso e QR Code'], ['Receber novidades de eventos', 'Versão 1.0 · opcional']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="foot">O texto completo fica disponível no site final. A política de reembolso de cada evento aparece na página dele, antes de pagar.</p><div class="ft2"><button class="btn" data-a="closeDlg">Fechar</button></div>`),
  rgMore: () => { const g = S.rg, e = evById(g.ev), l = D.EVENTS.filter(x => x.id !== e.id && x.st === 'publicado' && D.listed(x) && !D.onHold(x) && !D.isPast(x) && D.evLeft(x) > 0);
    dlg(`<h2>Adicionar outro evento</h2><p class="lede">Cada compra é de um só organizador: ${esc(orgN(e))}. Eventos de outros organizadores precisam de outra compra.</p><div class="opts3">${l.map(x => { const same = x.org === e.org, t = x.tickets.find(y => !y.off && D.tkLeft(x, y) !== 0); return t ? `<button class="o3" data-a="rgMoreAdd" data-v="${x.id}|${t.id}"><span class="grow"><b>${esc(x.t)}</b><small>${esc(orgN(x))} · ${D.whenOf(x)}${same ? '' : ' · outro organizador'}</small></span><b class="px">${t.price ? D.moneyS(t.price) : 'Grátis'}</b></button>` : ''; }).join('') || '<p class="foot">Nenhum outro evento aberto agora.</p>'}</div><div class="ft2"><button class="btn sec" data-a="closeDlg">Fechar</button></div>`, true); },
  rgMoreAdd: v => { const [id, tk] = v.split('|'), g = S.rg, e = evById(g.ev), x = evById(id);
    if (x.org !== e.org) { closeDlg(); dlg(`<div class="cf-ic">${ic('alert', 22, 2)}</div><h2>Não dá para misturar organizadores</h2><p class="lede">Esta compra é de <b>${esc(orgN(e))}</b> e <b>${esc(x.t)}</b> é de <b>${esc(orgN(x))}</b>. Cada finalização de compra é de um só organizador. Conclua esta compra e depois faça outra para o evento de ${esc(orgN(x))}.</p><div class="ft2"><button class="btn" data-a="closeDlg">Entendi</button></div>`); return; }
    g.extra = g.extra || []; if (g.extra.some(y => y.ev === id)) { closeDlg(); return toast('Esse evento já está na compra.', 'bad'); } g.extra.push({ ev: id, tk }); closeDlg(); render(true); toast('Evento adicionado à compra'); },
  rgMoreDel: v => { S.rg.extra.splice(+v, 1); render(true); },
  bOrd: v => { S.ord = v; S.screen = 'ingressos'; render(); const o = D.ORDERS.find(x => x.id === v); if (o) ordDlg(o); },
  bTicket: v => ordDlg(D.ORDERS.find(x => x.id === v)),
  bTab: v => { S.bt = v; render(true); },
  bCancel: v => cancelDlg(D.ORDERS.find(x => x.id === v)),
});
function place(c) {
  /* retorno simulado do provedor: a compra volta ao VEM já paga; a forma (Pix ou cartão) foi escolhida na página do provedor */
  const g = S.rg, e = c.e, m = c.total ? 'pix' : undefined, o = { id: 'p' + Date.now(), ev: e.id, buyer: D.BUYER, at: D.TODAY, tk: g.tk, buy: c.adds.map(i => i.id), cp: c.c ? c.c.code : '', st: 'pago', m, ck: {} }; if (e.versions) o.ver = D.saleVer(e);
  if (g.other) o.part = { n: g.pn.trim(), e: g.pe.trim() }; D.ORDERS.push(o); if (c.c) c.c.uses++;
  c.extra.forEach((x, i) => { const y = { id: o.id + 'x' + i, ev: x.e.id, buyer: D.BUYER, at: D.TODAY, tk: x.t.id, buy: [], cp: '', st: 'pago', m, ck: {} }; if (x.e.versions) y.ver = D.saleVer(x.e); if (g.other) y.part = o.part; D.ORDERS.push(y); }); S.rg = null; closeDlg();
  dlg(`<div class="okc">${ic('check', 30, 2.5)}</div><h2>${c.total ? 'Pagamento confirmado!' : 'Inscrição confirmada!'}</h2><p class="lede">Seus QR Codes já estão em Meus ingressos.</p><div class="ft2"><button class="btn" data-a="bOrd" data-v="${o.id}">Ver meus ingressos</button></div>`);
}
function pay(c) {
  const brk = `<dl class="dlist" style="margin:0 0 14px">${[['Ingressos e compras', D.money(c.sub)], ...(c.svc ? [['Taxa de serviço', D.money(c.svc)]] : []), ['Total', D.money(c.total)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="foot" style="margin:0 0 12px">${esc(D.refundTxt(c.e))}</p>`;
  /* o VEM só abre o link de pagamento do provedor; Pix ou cartão são escolhidos lá, e o VEM não guarda cartão. O retorno é simulado */
  const d = dlg(`<h2>Ir para o pagamento</h2><p class="lede">${D.money(c.total)} · parcelamento conforme o provedor.</p>${brk}<div class="cardv">${ic('lock', 22, 1.9)}<span class="grow"><b>Você vai concluir o pagamento com Pix ou cartão no ambiente seguro do provedor</b><small>O VEM não guarda os dados do seu cartão.</small></span></div><div class="ft2"><button class="btn sec" data-a="closeDlg">Voltar</button><button class="btn" id="pgo">Ir para o pagamento</button></div>`);
  $('#pgo', d).addEventListener('click', e => later(e.currentTarget, 1600, () => place(c)));
}

/* ---------- meus ingressos ---------- */
export function ingressos() {
  const mine = D.MY().sort((a, b) => evById(a.ev).d < evById(b.ev).d ? -1 : 1), up = mine.filter(o => !D.isPast(evById(o.ev))), past = mine.filter(o => D.isPast(evById(o.ev))), all = S.bt === 'past' ? past : up;
  const stub = o => { const e = evById(o.ev), t = D.tkOf(e, o.tk), ci = D.cancelInfo(e, o), n = ci.k === 'cancelada' ? 0 : D.codes(e, o).length, used = D.codes(e, o).filter(c => o.ck[c.k]).length;
    return `<button class="stub" data-a="bTicket" data-v="${o.id}">${cvr(e, 120, 'stubc')}<span class="stub-b"><b>${esc(e.t)}</b><small>${D.whenOf(e)} · ${esc(e.city)}</small><small>${esc(t.n)}${D.verTxt(e, o) ? ' · ' + D.verTxt(e, o) : ''}${o.buy.length ? ' · +' + o.buy.length + ' ' + (o.buy.length === 1 ? 'compra' : 'compras') : ''}${n ? ` · ${n} ${n === 1 ? 'código' : 'códigos'}${used ? ` · ${used} usado${used === 1 ? '' : 's'}` : ''}` : ''}</small>${['pode', 'fora', 'encerrado'].includes(ci.k) ? `<small>${ci.txt}</small>` : ''}<span class="row g2" style="margin-top:8px">${ci.k === 'participou' ? chip('pago', 'Participou') : ordChip(o)}</span></span>${ic('chevR', 16, 2.2)}</button>`; };
  return `<div class="bwrap"><h1 class="bh1">Meus ingressos</h1>${tabs([['prox', 'Próximos', up.length], ['past', 'Já aconteceram', past.length]], S.bt === 'past' ? 'past' : 'prox', 'bTab')}${all.length ? `<div class="stubs">${all.map(stub).join('')}</div>` : empty(S.bt === 'past' ? 'Nenhum evento que já aconteceu.' : 'Você ainda não tem ingressos para eventos futuros.')}</div>`;
}
function ordDlg(o) {
  const e = evById(o.ev), t = D.tkOf(e, o.tk), ci = D.cancelInfo(e, o), gone = ci.k === 'cancelada', cs = gone ? [] : D.codes(e, o), locked = o.st !== 'pago';
  const polBox = ci.k === 'pode' && ci.free ? note('info', '<b>Inscrição gratuita.</b> Você pode cancelar a participação até o evento. Não há valor nem reembolso, e a vaga é liberada.')
    : ci.k === 'pode' ? note('info', `<b>Você pode cancelar até ${D.dBR(ci.by)}.</b> ${esc(D.refundTxtO(e, o))}${D.verTxt(e, o) ? ' Vale a política da versão em que você comprou.' : ''}`)
    : ci.k === 'fora' ? note('alert', `<b>${ci.txt}.</b> ${esc(D.refundTxtO(e, o))} Depois do prazo não há cancelamento.`, 'warn')
    : ci.k === 'encerrado' ? note('alert', ci.free ? '<b>Evento encerrado.</b> Este evento já aconteceu.' : '<b>Encerrado, sem reembolso.</b> O prazo de reembolso já passou e o evento acabou.', 'warn')
    : ci.k === 'participou' ? note('check', '<b>Você participou deste evento.</b> Quem já fez check-in não pode mais cancelar.', 'ok') : '';
  dlg(`<h2>${esc(e.t)}</h2><p class="lede">${D.whenOf(e)} · ${esc(e.venue)} · ${ci.k === 'participou' ? chip('pago', 'Participou') : ordChip(o)}</p>
  ${o.st === 'pendente' ? note('alert', 'Os códigos são liberados quando o pagamento confirmar.', 'warn') : gone ? note('alert', o.st === 'reembolsado' ? `<b>${ci.txt}.</b> ${o.rfSt === 'solicitado' ? 'O valor volta para a mesma forma de pagamento em alguns dias.' : 'O valor já voltou para a mesma forma de pagamento.'} Os QR Codes não valem mais.` : (ci.free ? 'Participação cancelada. Sua vaga foi liberada. Os códigos não valem mais.' : 'Esta inscrição foi cancelada. Os códigos não valem mais.'), 'warn') : ''}
  <dl class="dlist">${[['Ingresso', t.n], ...(D.verTxt(e, o) ? [['Versão', D.verTxtFull(e, o)]] : []), ...(o.part ? [['Participante', o.part.n]] : []), ...(D.addons(e, o).length ? [['Compras', D.addons(e, o).map(D.itLabel).join(', ')]] : []), ...(o.cp ? [['Cupom', o.cp]] : []), ...(D.feeBuyer(e, o) ? [['Taxa de serviço', D.money(D.feeBuyer(e, o))]] : []), ['Total', D.buyerTotal(e, o) ? D.money(D.buyerTotal(e, o)) : 'Grátis'], ...(o.st === 'reembolsado' ? [['Reembolso', `${D.money(D.buyerTotal(e, o))} · ${o.rfSt === 'ok' ? 'feito' : 'solicitado'} em ${D.dBR(o.rfAt || D.TODAY)}`]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  ${polBox}
  ${cs.length ? `<p class="eb" style="margin:18px 0 10px">${cs.length} ${cs.length === 1 ? 'código' : 'códigos'} · um QR para cada</p><div class="qrs">${cs.map(c => { const at = o.ck[c.k]; return `<article class="qrc ${at ? 'used' : ''}"><div class="row between"><span><b>${esc(c.n)}</b><small>${c.tag === 'Acesso' ? 'Entrada' : c.tag === 'Incluso' ? 'Incluso no ingresso' : 'Compra adicional'}</small></span>${at ? '<span class="pill">Usado às ' + at + '</span>' : locked ? chip('pendente', 'Bloqueado') : chip('pago', 'Válido')}</div>${locked ? `<div class="qrbox lock">${ic('lock', 30, 1.8)}</div>` : `<div class="qrbox">${qrSVG(c.code)}</div>`}<code>${c.code}</code></article>`; }).join('')}</div><p class="foot">A equipe lê o QR na entrada, pelo app do VEM.</p>` : ''}
  <div class="ft2">${ci.k === 'pode' ? `<button class="btn dng sm" data-a="bCancel" data-v="${o.id}" style="margin-right:auto">${ci.free ? 'Cancelar participação' : 'Cancelar compra'}</button>` : ''}<button class="btn sec" data-a="closeDlg">Fechar</button></div>`, true);
}
/* cancelar a compra: mostra a política da versão em que comprou, o prazo e o valor a reembolsar antes de confirmar */
function cancelDlg(o) {
  const e = evById(o.ev), ci = D.cancelInfo(e, o); if (ci.k !== 'pode') return ordDlg(o);
  const d = dlg(`<h2>${ci.free ? 'Cancelar participação?' : 'Cancelar esta compra?'}</h2><p class="lede">${esc(e.t)} · ${esc(D.tkOf(e, o.tk).n)}</p><dl class="dlist">${(ci.free ? [['Valor', 'Grátis, sem reembolso']] : [['Política do evento', D.refundTxtO(e, o)], ...(D.verTxt(e, o) ? [['Versão', D.verTxt(e, o) + ': vale a política dessa versão']] : []), ['Prazo', `Até ${D.dBR(ci.by)}. Hoje ainda está dentro do prazo`], ['Valor a reembolsar', ci.valor ? `${D.money(ci.valor)}, integral, na mesma forma de pagamento usada no provedor` : 'Nada foi cobrado, então não há reembolso']]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${note('alert', ci.free ? 'Os QR Codes deixam de valer e a vaga volta para outras pessoas.' : 'Os QR Codes deixam de valer na hora e a vaga volta para a venda. A compra continua no seu histórico como cancelada.', 'warn')}<div class="ft2"><button class="btn sec" id="cnBack">Voltar</button><button class="btn dng" id="cnGo">${ci.free ? 'Cancelar participação' : 'Confirmar cancelamento'}</button></div>`);
  $('#cnBack', d).addEventListener('click', () => ordDlg(o));
  $('#cnGo', d).addEventListener('click', () => { if (o.st === 'pago' && ci.valor) { o.st = 'reembolsado'; o.rfSt = 'solicitado'; o.rfAt = D.TODAY; } else o.st = 'cancelado'; closeDlg(); render(true); ordDlg(o); toast(ci.free ? 'Sua vaga foi liberada' : ci.valor ? 'Compra cancelada. Reembolso solicitado' : 'Compra cancelada'); });
}

/* ---------- perfil ---------- */
export function perfil() {
  return `<div class="bwrap narrow"><h1 class="bh1">Perfil</h1><section class="card"><div class="org-h"><span class="oav">${initials(D.BUYER.n)}</span><span class="grow"><b>${esc(D.BUYER.n)}</b><small>${esc(D.BUYER.e)}</small></span></div><dl class="dlist">${[['Formas de pagamento', 'Pix ou cartão, escolhidos na página do provedor; parcelamento conforme o provedor. O VEM não guarda cartão'], ['Termos do VEM', 'Aceitos · versão 2.0 de uso e 1.1 de compra'], ['Notificações', 'Lembretes de eventos por e-mail'], ['Conta', 'A mesma no app e no site']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div style="margin-top:12px"><button class="btn sec sm" data-a="vemTerms">Ler os termos do VEM</button></div></section></div>`;
}
export const buyerViews = { descobrir, bEvento: bEventoPage, ingressos, perfil };
export function buyerAfter() {
  const q = $('#bq'); if (q) q.addEventListener('input', e => { S.bq = e.target.value; const p = e.target.selectionStart; render(true); const n = $('#bq'); n.focus(); n.setSelectionRange(p, p); });
  const pn = $('#pn'); if (pn) pn.addEventListener('input', e => { S.rg.pn = e.target.value; }); const pe = $('#pe'); if (pe) pe.addEventListener('input', e => { S.rg.pe = e.target.value; });
  const cp = $('#cp'); if (cp) cp.addEventListener('input', e => { S.rg.cpTxt = e.target.value; });
}
