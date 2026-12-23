/* VEM · web · eventos que vêm do Alva: aprovação da organização, versões do evento (antes e depois) e liderança da igreja.
   Regra: nada vai para a vitrine sem a aprovação da organização. Dados informativos e líderes entram direto; ingresso, voucher, preço e reembolso pedem aprovação. */
import { esc, ic } from '../shared/ui.js';
import * as D from '../shared/data.js';
import { AUDIT } from '../shared/data2.js';
import { S, A, toast, val, fld, ferr, fclear, dlg, closeDlg, confirmAct, chip, note, page, kpis, empty, render, orgOf } from './core.js';
import { avatar } from './people.js';

const evOf = id => D.evOf(id);
const VST = { aprovada: ['pago', 'Aprovada'], aguardando: ['pendente', 'Aguardando aprovação'], direto: ['transf', 'Aplicada direto'], recusada: ['vencido', 'Recusada'] };
export const recvChip = c => chip(...D.RECV[c.recv]);
const priceTxt = e => D.evFrom(e) ? (e.tickets.length > 1 ? 'a partir de ' : '') + D.moneyS(D.evFrom(e)) : 'Grátis';
const audit = (e, what) => AUDIT.unshift({ at: D.TODAY + ' 12:00', who: orgOf().owner, what, ref: e.t, org: e.org });

/* ---------- avisos no topo do evento e das abas ---------- */
export function apprBanner(e) {
  if (e.origin !== 'alva') return '';
  const c = D.evChurch(e);
  if (e.appr === 'pendente') return note('userCheck', `<b>Aguardando a sua aprovação.</b> Enviado pelo Alva em ${D.dBR(e.sent)}${c ? ' · ' + esc(c.n) : ''}. Este evento ainda não aparece na vitrine. Nada vai para a vitrine sem a aprovação da organização.<div class="row g2" style="margin-top:10px;flex-wrap:wrap"><button class="btn sm" data-a="apvOk" data-v="${e.id}">Aprovar</button><button class="btn dng sm" data-a="apvNo" data-v="${e.id}">Recusar</button></div>`, 'warn');
  if (e.appr === 'recusado') return note('ban', `<b>${e.auto ? 'Recusado automaticamente' : 'Recusado pela organização'}.</b> ${esc(e.apprReason || '')}`, 'bad');
  if (D.onHold(e)) return note('alert', `<b>Aguardando recebimento: configure a conta antes de abrir vendas.</b> A igreja ${esc(c.n)} ainda não tem conta de recebimento no provedor do VEM. O evento está aprovado, mas as vendas só abrem quando a conta estiver ativa. Até lá, o repasse é manual por Pix.`, 'warn');
  return '';
}
export function verNote(e) {
  const p = D.pendVer(e); if (!p || e.appr !== 'aprovado') return '';
  return note('clock', `<b>A V${p.v} espera a sua aprovação.</b> ${p.changes.length} ${p.changes.length === 1 ? 'mudança' : 'mudanças'} enviadas pelo Alva. Enquanto isso, a <b>V${D.saleVer(e)}</b> continua valendo na venda. <button class="btn sec sm" data-a="evTab" data-v="versoes">Ver antes e depois</button>`, 'warn');
}

/* ---------- liderança do evento: administradores da igreja, vindos do Alva (somente leitura) ---------- */
export function leadersHtml(e) {
  const c = D.evChurch(e), ad = (D.CH_ADMINS[e.church] || []); if (!c) return '';
  return `<section class="card" style="margin-bottom:14px"><div class="sh"><h2>Liderança do evento</h2>${chip('transf', 'Vem do Alva')}</div><p class="foot" style="margin:-6px 0 12px">Os administradores da igreja <b>${esc(c.n)}</b> são os líderes deste evento. A lista vem do Alva e não se edita aqui. Mudança de líder entra direto, sem aprovação.</p>${ad.length ? `<ul class="plist">${ad.map(p => `<li>${avatar(p.n)}<span class="grow"><b>${esc(p.n)}</b><small>${esc(p.e)} · ${esc(p.role)}</small></span>${chip('transf', 'Vem do Alva')}<span class="muted2">${ic('lock', 12, 2)} Somente leitura</span></li>`).join('')}</ul>` : empty('Sem administradores cadastrados.')}</section>`;
}

/* ---------- aba Versões ---------- */
const needs = c => D.NEEDS_OK.includes(c.k);
const cmp = (e, vr) => `<div class="cmp"><div class="cmp-h"><span>O que mudou</span><span>Antes · V${D.saleVer(e)}</span><span>Depois · V${vr.v}</span></div>${vr.changes.map(c => `<div class="cmp-r"><span><b>${esc(c.label)}</b>${needs(c) ? chip('pendente', 'Pede aprovação') : chip('neutro', 'Entra direto')}</span><span class="cmp-a" data-l="Antes">${esc(c.before)}</span><span class="cmp-d" data-l="Depois">${esc(c.after)}</span></div>`).join('')}</div>`;
export function tVersoes(e) {
  const vs = [...e.versions].sort((a, b) => b.v - a.v), pend = e.appr === 'aprovado' ? D.pendVer(e) : null, sale = D.saleVer(e);
  const nOrd = n => D.ordersOf(e).filter(o => (o.ver || 1) === n).length;
  return note('info', 'Cada mudança feita no Alva chega ao VEM como uma <b>versão</b>. Novo ingresso, novo voucher, mudança de preço e política de reembolso <b>pedem a sua aprovação</b>. Dados informativos (local, descrição, imagem) e líderes <b>entram direto</b>, porque o Alva é o dono dessa informação. Quem já comprou <b>mantém o preço e as condições</b> da versão em que comprou.')
    + (pend ? `<section class="card ver-p"><div class="sh"><h2>V${pend.v} aguardando aprovação</h2>${chip(...VST.aguardando)}</div><p class="foot" style="margin:-6px 0 12px">${esc(pend.title)} · enviada por ${esc(pend.by)} em ${D.dBR(pend.at)}. <b>A V${sale} continua valendo na venda</b> até você decidir.</p>${cmp(e, pend)}<div class="row g2" style="margin-top:14px;flex-wrap:wrap"><button class="btn" data-a="verOk" data-v="${e.id}|${pend.v}">Aprovar V${pend.v}</button><button class="btn dng sm" data-a="verNo" data-v="${e.id}|${pend.v}">Recusar</button></div></section>` : '')
    + `<section class="card"><h2>Histórico de versões <span class="dash-count">${vs.length}</span></h2><ul class="vlist">${vs.map(vr => { const n = nOrd(vr.v); return `<li class="${vr.v === sale && e.appr === 'aprovado' ? 'cur' : ''}"><span class="vtile">V${vr.v}</span><span class="grow"><b>${esc(vr.title)}</b><small>${D.dBR(vr.at)} · ${esc(vr.by)}${e.appr === 'aprovado' && vr.st !== 'aguardando' && vr.st !== 'recusada' ? ` · ${n} ${n === 1 ? 'inscrição comprada' : 'inscrições compradas'} nesta versão` : ''}</small>${vr.changes.length ? `<span class="vchg">${vr.changes.map(c => `<i><b>${esc(c.label)}</b> ${esc(c.before)} → ${esc(c.after)}</i>`).join('')}</span>` : ''}${vr.st === 'recusada' && vr.reason ? `<small class="bad-t">Motivo: ${esc(vr.reason)}</small>` : ''}</span><span class="vst">${vr.v === sale && e.appr === 'aprovado' ? chip('pago', 'Valendo na venda') : ''}${chip(...VST[vr.st])}</span></li>`; }).join('')}</ul></section>`;
}

/* ---------- tela Aguardando aprovação (menu do organizador) ---------- */
export function aguardando() {
  const org = orgOf(), all = S.church === 'todas', chs = D.churchesOf(org.id).filter(c => all || c.id === S.church);
  const pEv = D.pendEvents(org.id, S.church), pVer = D.pendVers(org.id, S.church), ref = D.EVENTS.filter(e => e.origin === 'alva' && e.org === org.id && e.appr === 'recusado' && (all || e.church === S.church));
  const evRow = e => `<li style="flex-wrap:wrap"><span class="grow"><b>${esc(e.t)}</b><small>${D.whenOf(e)} · ${esc(e.venue)}, ${esc(e.city)} · ${priceTxt(e)} · enviado em ${D.dBR(e.sent)}</small></span><span class="row g2" style="flex-wrap:wrap"><button class="btn sec sm" data-a="apvInfo" data-v="${e.id}">Detalhes</button><button class="btn sm" data-a="apvOk" data-v="${e.id}">Aprovar</button><button class="btn dng sm" data-a="apvNo" data-v="${e.id}">Recusar</button></span></li>`;
  return page('Aguardando aprovação', 'Eventos enviados pelo Alva que ainda não aparecem na vitrine do VEM.', '', 'Geral')
    + note('userCheck', '<b>Nada vai para a vitrine sem a aprovação da organização.</b> Os eventos criados no Alva pelas igrejas chegam aqui pendentes. Você aprova ou recusa, com o motivo em texto livre.')
    + kpis([['Eventos novos', pEv.length, pEv.length ? 'esperam a sua decisão' : 'nenhum pendente'], ['Mudanças em eventos', pVer.length, pVer.length ? 'versões para aprovar' : 'nenhuma pendente'], ['Recusados', ref.length, 'não aparecem na vitrine']])
    + chs.map(c => { const l = pEv.filter(e => e.church === c.id); return `<section class="card"><div class="sh"><h2>${esc(c.n)} <span class="dash-count">${l.length}</span></h2>${recvChip(c)}</div>${c.recv === 'aguardando' ? note('alert', '<b>Aguardando recebimento: configure a conta antes de abrir vendas.</b> Se você aprovar, o evento fica aprovado, mas as vendas só abrem quando a igreja tiver a conta de recebimento no provedor. O repasse é manual por Pix.', 'warn') : ''}${l.length ? `<ul class="plist">${l.map(evRow).join('')}</ul>` : empty('Nada aguardando aprovação nesta igreja.')}</section>`; }).join('')
    + `<section class="card"><h2>Mudanças em eventos já aprovados <span class="dash-count">${pVer.length}</span></h2><p class="foot" style="margin:-6px 0 8px">Novo ingresso, voucher, preço ou reembolso pedem aprovação. Até lá, a versão anterior continua valendo na venda.</p>${pVer.length ? `<ul class="plist">${pVer.map(e => { const p = D.pendVer(e); return `<li style="flex-wrap:wrap"><span class="grow"><b>${esc(e.t)} · V${p.v}</b><small>${esc(D.evChurch(e).n)} · ${p.changes.map(c => esc(D.CH_KIND[c.k] || c.label)).join(', ')} · enviada em ${D.dBR(p.at)}</small></span><button class="btn sm" data-a="evTabGo" data-v="${e.id}|versoes">Ver antes e depois</button></li>`; }).join('')}</ul>` : empty('Nenhuma mudança esperando.')}</section>`
    + `<section class="card"><h2>Recusados <span class="dash-count">${ref.length}</span></h2>${ref.length ? `<ul class="plist">${ref.map(e => `<li style="flex-wrap:wrap"><span class="grow"><b>${esc(e.t)}</b><small>${esc(D.evChurch(e).n)} · ${esc(e.apprReason || '')}</small></span>${chip('vencido', e.auto ? 'Recusado automaticamente' : 'Recusado')}<button class="btn sec sm" data-a="apvInfo" data-v="${e.id}">Ver detalhe</button></li>`).join('')}</ul>` : empty('Nenhum evento recusado.')}</section>`;
}

/* ---------- ações ---------- */
const reasonDlg = (title, lede, label, fn) => { const d = dlg(`<h2>${title}</h2><p class="lede">${lede}</p>${fld('rzT', 'Motivo da recusa', { ta: 1, ph: 'Ex.: o valor do ingresso não é o combinado. Ajuste no Alva e envie de novo.', hint: 'Até 300 caracteres. A igreja recebe o motivo.' })}<div class="ft2"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn dng" id="rzGo">${label}</button></div>`);
  d.querySelector('#rzGo').addEventListener('click', () => { fclear(); const t = val('rzT'); if (!t) return ferr('rzT', 'Escreva o motivo da recusa'); if (t.length > 300) return ferr('rzT', 'No máximo 300 caracteres'); fn(t); }); };
Object.assign(A, {
  apvOk: v => { const e = evOf(v), c = D.evChurch(e), hold = c && c.recv === 'aguardando';
    confirmAct({ title: `Aprovar ${esc(e.t)}?`, body: hold ? `O evento é aprovado, mas as vendas só abrem quando a igreja ${esc(c.n)} tiver a conta de recebimento ativa. Até lá, o repasse é manual por Pix.` : 'O evento entra na vitrine do VEM, no app e no site, e as vendas abrem agora.', label: 'Aprovar evento', tone: '', fn: () => { e.appr = 'aprovado'; e.vSale = 1; Object.assign(e.versions[0], { st: 'aprovada', eff: D.TODAY }); audit(e, `Aprovou o evento ${e.t} (${c ? c.n : ''})`); closeDlg(); render(true); toast(hold ? 'Evento aprovado. Vendas abrem quando a conta de recebimento estiver ativa' : 'Evento aprovado e na vitrine'); } }); },
  apvNo: v => { const e = evOf(v); reasonDlg(`Recusar ${esc(e.t)}`, 'O evento não vai para a vitrine. Escreva o motivo com as suas palavras.', 'Recusar evento', t => { e.appr = 'recusado'; e.auto = false; e.apprReason = t; Object.assign(e.versions[0], { st: 'recusada', reason: t }); audit(e, `Recusou o evento ${e.t}: ${t}`); closeDlg(); render(true); toast('Evento recusado'); }); },
  apvInfo: v => { const e = evOf(v), c = D.evChurch(e), rows = [['Igreja', c ? c.n : '—'], ['Quando', `${D.whenOf(e)} · ${e.time}`], ['Onde', `${e.venue}, ${e.city}`], ['Ingressos', e.tickets.map(t => `${t.n} (${D.moneyS(t.price)})`).join(', ')], ['Enviado pelo Alva', D.dBR(e.sent)], ...(e.extLink ? [['Link de pagamento informado', e.extLink]] : [])];
    dlg(`<h2>${esc(e.t)}</h2><p class="lede">${e.appr === 'pendente' ? chip('pendente', 'Aguardando aprovação') : e.appr === 'recusado' ? chip('vencido', e.auto ? 'Recusado automaticamente' : 'Recusado') : chip('pago', 'Aprovado')}</p>${e.appr === 'recusado' ? note('ban', `<b>Motivo.</b> ${esc(e.apprReason || '')}`, 'bad') : ''}<dl class="dlist">${rows.map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl><p class="foot">${esc(e.desc)}</p><div class="ft2"><button class="btn sec" data-a="closeDlg">Fechar</button>${e.appr === 'pendente' ? `<button class="btn dng sm" data-a="apvNo" data-v="${e.id}">Recusar</button><button class="btn" data-a="apvOk" data-v="${e.id}">Aprovar</button>` : ''}</div>`, true); },
  verOk: v => { const [id, n] = v.split('|'), e = evOf(id), vr = e.versions.find(x => x.v === +n), old = D.saleVer(e);
    confirmAct({ title: `Aprovar a V${vr.v} de ${esc(e.t)}?`, body: `A V${vr.v} passa a valer nas novas vendas. Quem já comprou na V${old} mantém o preço e as condições da V${old}.`, label: `Aprovar V${vr.v}`, tone: '', fn: () => { D.applyVer(e, vr); Object.assign(vr, { st: 'aprovada', eff: D.TODAY }); e.vSale = vr.v; audit(e, `Aprovou a V${vr.v} do evento ${e.t}`); render(true); toast(`V${vr.v} aprovada e valendo na venda`); } }); },
  verNo: v => { const [id, n] = v.split('|'), e = evOf(id), vr = e.versions.find(x => x.v === +n); reasonDlg(`Recusar a V${vr.v}`, `A V${D.saleVer(e)} continua valendo na venda. A igreja recebe o motivo.`, `Recusar V${vr.v}`, t => { Object.assign(vr, { st: 'recusada', reason: t }); audit(e, `Recusou a V${vr.v} do evento ${e.t}: ${t}`); closeDlg(); render(true); toast(`V${vr.v} recusada`); }); },
  churchSel: v => { S.church = v; S.pg = {}; const e = D.evOf(S.evId); if (S.screen === 'evento' && e && v !== 'todas' && e.church !== v) { S.screen = 'eventos'; S.evId = null; } render(true); },
});
