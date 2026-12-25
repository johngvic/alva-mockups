/* ================= Eventos: tipos de ingresso e compras adicionais ================= */
let _tkn=0;
function evMoney(e){return !!e.paid||(e.items||[]).some(i=>+i.price>0);}
function evEnsure(e){
 e.items=e.items||[];e.tickets=e.tickets||[];
 e.items.forEach(i=>{if(!i.id)i.id='it'+(++_tkn);});
 if(e.paid&&!e.tickets.length)e.tickets.push({id:'tk'+(++_tkn),n:'Inscrição',desc:'',price:+e.price||0,cap:0,incl:[],per:[],off:false});
 e.tickets.forEach(t=>{if(!t.id)t.id='tk'+(++_tkn);t.incl=t.incl||[];t.per=t.per||[];});
 evSync(e);return e;
}
function evSync(e){const act=(e.tickets||[]).filter(t=>!t.off);if(act.length)e.price=Math.min(...act.map(t=>+t.price||0));}
const tkPrice=(e,t)=>e.paid?(+t.price||0):0;
const tkSold=(e,t)=>e.regs.filter(r=>r.tk===t.id).length;
const tkFull=(e,t)=>!!t.cap&&tkSold(e,t)>=t.cap;
const tkOf=(e,r)=>(e.tickets||[]).find(t=>t.id===r.tk)||null;
const itById=(e,id)=>(e.items||[]).find(i=>i.id===id);
const itLabel=i=>i.n+(i.p?' · '+i.p:'');
const itSold=(e,it)=>e.regs.reduce((a,r)=>a+(r.buy||[]).filter(x=>x===it.id).length,0);
function buyOf(e,r){return (r.buy||[]).map(id=>itById(e,id)).filter(Boolean);}
function regTot(e,r){return (+r.val||0)+buyOf(e,r).reduce((a,i)=>a+(+i.price||0),0)-(+r.cd||0);}
function evTop(e){const p=(e.tickets||[]).map(t=>+t.price||0);return p.length?Math.max(...p):(+e.price||0);}
function evFromTxt(e){const act=(e.tickets||[]).filter(t=>!t.off);if(act.length>1){const m=Math.min(...act.map(t=>+t.price||0)),M=Math.max(...act.map(t=>+t.price||0));return m===M?brl(m):'a partir de '+brl(m);}return brl(e.price);}
function evMulti(e){return (e.tickets||[]).filter(t=>!t.off).length>1;}
function tkInclTxt(e,t){return (t.incl||[]).map(id=>itById(e,id)).filter(Boolean).map(itLabel);}

/* ---------- detalhe do evento ---------- */
evDet=function(e){
 evEnsure(e);
 const base=`<div class="pgrid"><div class="col">
  <section class="card pc evi"><div class="sh"><h2>Informações</h2><button class="btn sec sm" data-a="evEdit">${ic('pen',14)}Editar</button></div><div class="evi-g">${evInfoRows(e)}</div></section>`;
 if(e.st==='previsao')return base+`<section class="card pc"><div class="soft-empty"><p>Ainda é uma previsão.</p><span class="who">Inscrições, pagamento e check-in ficam disponíveis quando a data for confirmada.</span><button class="btn pri" data-a="evConfirm" data-v="${e.id}">Confirmar data</button></div></section></div><div class="col"></div></div>`;
 if(!SPECIAL.includes(e.type))return base+`</div><div class="col"></div></div>`;
 const tks=e.tickets,act=tks.filter(t=>!t.off);
 const tkCard=`<section class="card pc"><div class="sh"><h2>Ingressos</h2><button class="btn sec sm" data-a="tkNew">${ic('plus',14,2.2)}Novo ingresso</button></div>
  <p class="who" style="margin:-6px 0 12px">${tks.length?'Os tipos que a pessoa escolhe ao se inscrever.':'Hoje a inscrição é uma só. Crie tipos de ingresso se precisar separar, por exemplo, participante e equipe.'}</p>
  ${tks.length?`<div class="tg-list">${tks.map(t=>{const sold=tkSold(e,t),inc=tkInclTxt(e,t),pr=tkPrice(e,t),ad=tkOffers(e,t);return `<div class="tg-r ${t.off?'off':''}" tabindex="0" data-a="tkEdit" data-v="${t.id}">
   <span class="tg-main"><span class="tg-t"><b>${esc(t.n)}</b>${t.off?'<span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>Ingresso inativo</span>':tkFull(e,t)?'<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Esgotado</span>':''}</span>${t.desc?`<small>${esc(t.desc)}</small>`:''}
    ${inc.length||(t.per||[]).length||ad.length?`<span class="tg-chips">${inc.map(x=>`<i>${ic('check',10,3)}${esc(x)}</i>`).join('')}${ad.map(i=>`<i class="add">${ic('plus',10,3)}${esc(itLabel(i))} · ${brl(itPx(e,i,t))}</i>`).join('')}${(t.per||[]).length?`<i class="per">${ic('calendar',10,2.4)}${esc(t.per.join(' + '))}</i>`:''}</span>`:''}</span>
   <span class="tg-pr"><b class="mono">${brl(pr)}</b><small>${sold}${t.cap?'/'+t.cap:''} ${sold===1?'inscrito':'inscritos'}</small>${t.cap?`<span class="tr"><i style="width:${Math.min(100,sold/t.cap*100)}%"></i></span>`:''}</span>
   <span class="hact"><div style="position:relative"><button class="ibtn sm" data-a="tkMenu" data-v="${t.id}" aria-label="Ações">${ic('dots',15)}</button><div class="pop" id="tgPop-${t.id}" style="right:0;top:calc(100% + 4px)"><button class="pi" data-a="tkEdit" data-v="${t.id}">${ic('pen',16)}Editar</button><button class="pi" data-a="tkPause" data-v="${t.id}">${ic(t.off?'check':'pause',16)}${t.off?'Reativar ingresso':'Inativar ingresso'}</button><hr><button class="pi danger" data-a="tkDel" data-v="${t.id}">${ic('x',16)}Excluir ingresso</button></div></div></span></div>`;}).join('')}</div>`:`<button class="btn sec" data-a="tkNew">${ic('plus',14,2.2)}Criar tipos de ingresso</button>`}
  ${e.paid&&!act.length?`<div class="rgwarn" style="margin-top:12px">${ic('alert',14,2)}Nenhum ingresso à venda. Retome ou crie um ingresso.</div>`:''}</section>`;
 const insc=`<section class="card pc"><div class="sh"><h2>Inscrição</h2></div>
   <div class="yn" style="max-width:280px" id="payG"><label><input type="radio" name="pay" value="0" ${!e.paid?'checked':''}><span>Gratuita</span></label><label><input type="radio" name="pay" value="1" ${e.paid?'checked':''}><span>Paga</span></label></div>
   ${e.paid?`<p class="hint" style="margin:12px 0 0">${ic('shield',13,2)} Pix e cartão. Taxas e repasse seguem a configuração de pagamentos da sua igreja no Alva.</p>`:''}</section>`;
 const its=e.items;
 const rfCard=evMoney(e)?rfHtml(e):'';
 const itCard=`<section class="card pc"><div class="sh"><h2>Compras adicionais</h2><span class="who">almoço, café, camiseta…</span></div>
   <p class="who" style="margin:-6px 0 12px">Itens que a pessoa pode comprar junto com o ingresso${e.checkin==='off'?'. Sem check-in, o item é cobrado mas não gera código':''}.</p>
   ${its.length?`<div class="eitems">${its.map(it=>{const n=itSold(e,it),inTk=e.tickets.filter(t=>t.incl.includes(it.id));return `<div class="eit ${it.off?'off':''}"><span><b>${esc(it.n)}</b><small>${it.p||'Evento inteiro'}${n?` · ${n} ${n===1?'comprou':'compraram'}`:''}${inTk.length?` · incluso em ${inTk.map(t=>esc(t.n)).join(', ')}`:''}${it.off?' · venda encerrada':''}</small></span><b class="mono">${brl(it.price)}</b><button class="ibtn sm" data-a="evItemDel" data-v="${it.id}" aria-label="${it.off?'Retomar':'Remover'}" title="${it.off?'Retomar venda':'Remover'}">${ic(it.off?'check':'x',14)}</button></div>`;}).join('')}</div>`:'<p class="who" style="margin:0 0 12px">Nenhum item ainda.</p>'}
   <form class="itF ${e.checkin==='periodo'&&e.periods.length?'wp':''}" id="itF2"><input name="n" placeholder="Ex.: Almoço" aria-label="Item" autocomplete="off"><span class="mpre sm"><em>R$</em><input name="p" type="number" min="1" step="0.01" placeholder="0" aria-label="Preço"></span>${e.checkin==='periodo'&&e.periods.length?`<span class="selw"><select name="per" aria-label="Vale para"><option value="">Evento inteiro</option>${e.periods.map(p=>`<option>${esc(p)}</option>`).join('')}</select>${ic('updown',13)}</span>`:''}<button class="btn sec sm" type="submit">${ic('plus',13,2.2)}Adicionar item</button></form></section>`;
 const ckCard=`<section class="card pc"><div class="sh"><h2>Check-in</h2></div><p class="who" style="margin:-6px 0 12px">Escolha de quem monta o evento, independe de ser gratuito ou pago. A entrada é confirmada pela equipe no app do VEM.</p>
   <div class="vis" id="ckG">${[['off','Desabilitado','Sem controle de entrada.'],['inteiro','Evento inteiro','Um código vale para o evento todo.'],['periodo','Por período','Um código por dia ou turno.']].map(o=>`<label><input type="radio" name="ck" value="${o[0]}" ${e.checkin===o[0]?'checked':''}><span><b>${o[1]}</b><small>${o[2]}</small></span></label>`).join('')}</div>
   ${e.checkin==='inteiro'?`<div class="fld ckc"><span class="fl">Código de acesso</span><div class="ccode"><span class="mono">${codeOf(e,'*')}</span><button class="btn sec sm" data-a="copy" data-v="${codeOf(e,'*')}">Copiar</button><button class="ibtn sm" data-a="ckRegen" data-v="*" aria-label="Gerar novo código" title="Gerar novo código">${ic('swap',14)}</button></div><span class="hint">Vale do início ao fim do evento. Use no totem ou no app de check-in.</span></div>`:''}
   ${e.checkin==='periodo'?`<div class="fld ckc"><span class="fl">Períodos <small>cada um gera seu próprio código</small></span>
    ${e.periods.length?`<div class="pers">${e.periods.map((p,i)=>`<div class="per"><span class="pn">${esc(p)}</span><span class="mono">${codeOf(e,p)}</span><button class="ibtn sm" data-a="copy" data-v="${codeOf(e,p)}" aria-label="Copiar código de ${esc(p)}" title="Copiar">${ic('clipboard',14)}</button><button class="ibtn sm" data-a="evPerDel" data-v="${i}" aria-label="Remover ${esc(p)}" title="Remover">${ic('x',14)}</button></div>`).join('')}</div>`:'<p class="who" style="margin:0">Nenhum período ainda. Adicione o primeiro, ex.: Sábado.</p>'}
    <form class="perF" id="perF"><input placeholder="Ex.: Sábado" aria-label="Novo período" autocomplete="off"><button class="btn sec sm" type="submit">${ic('plus',13,2.2)}Adicionar período</button></form></div>`:''}</section>`;
 return base+tkCard.replace('<h2>Ingressos</h2>','<h2>Inscrição e ingressos</h2>').replace('</div>',`</div><div class="evpay"><div class="yn pillt" id="payG"><label><input type="radio" name="pay" value="0" ${!e.paid?'checked':''}><span>Gratuita</span></label><label><input type="radio" name="pay" value="1" ${e.paid?'checked':''}><span>Paga</span></label></div><span class="evpay-h">${ic(e.paid?'shield':'check',14,2)}${e.paid?'Pix e cartão. Taxas e repasse seguem a configuração de pagamentos da igreja.':'Sem cobrança. A pessoa só confirma a inscrição.'}</span></div>`)+evFinDet(e)+rfCard+`</div><div class="col">${ckCard}${itCard}${vemCard(e)}</div></div>`;
};

/* ---------- inscrições do evento ---------- */
evIns=function(e){
 evEnsure(e);const mny=evMoney(e),pd=e.regs.filter(r=>r.pay==='pago').length;
 const chips=e.tickets.length>1?`<div class="tg-sumbar">${e.tickets.map(t=>`<span><b>${tkSold(e,t)}</b> ${esc(t.n)}</span>`).join('')}</div>`:'';
 return `<section class="card mtab"><div class="tbar"><span class="who" style="margin-right:auto"><b style="color:var(--ink)">${e.regs.length}</b>${e.cap?` de ${e.cap} vagas`:' inscritos'}${mny?` · ${pd} pagos · ${brl(raised(e))}`:''}</span><button class="btn pri sm" data-a="evReg">${ic('plus',14,2.2)}Adicionar inscrição</button></div>${chips}
  ${e.regs.length?`<div class="trow rg thead"><span>Nome</span><span>Inscrição</span>${mny?'<span>Pagamento</span><span>Valor</span>':''}<span></span></div>${e.regs.map(r=>{const tk=tkOf(e,r),nb=buyOf(e,r).length,tot=regTot(e,r);return `<div class="trow rg ${mny?'':'free'} ${S.rgHi===r.id?'hi':''}" id="rg-${r.id}" tabindex="0" data-a="rgView" data-v="${r.id}" style="cursor:pointer"><span class="tn">${pav(r.n,TONES[r.n.length%6],'')}<span class="hn"><b>${esc(r.n)}</b>${tk&&e.tickets.length>1||nb?`<span class="tg-sub">${tk&&e.tickets.length>1?esc(tk.n):''}${nb?`${tk&&e.tickets.length>1?' · ':''}+${nb} ${nb===1?'compra':'compras'}`:''}</span>`:''}${r.vch?`<span class="mono vtag">${ic('ticket',11)}${esc(r.vch)}</span>`:''}</span></span>
   <span class="rdt">${dBR(r.d)}</span>${mny?`<span class="ts">${r.pay==='pago'?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Pago</span>':r.pay==='pendente'?'<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Pendente</span>':'<span class="soft">Gratuita</span>'}</span><span class="rv mono">${r.pay==='—'?'—':tot?brl(tot):'Bolsa'}</span>`:''}
   <span class="hact"><div style="position:relative"><button class="ibtn sm" data-a="rgMenu" data-v="${r.id}" aria-label="Ações">${ic('dots',15)}</button><div class="pop" id="rgPop-${r.id}" style="right:0;top:calc(100% + 4px)"><button class="pi" data-a="rgView" data-v="${r.id}">${ic('eye',16)}Ver inscrição</button><hr>${mny&&r.pay==='pendente'?`<button class="pi" data-a="rgPaid" data-v="${r.id}">${ic('check',16)}Marcar como pago</button><button class="pi" data-a="rgLink" data-v="${r.id}">${ic('mail',16)}Reenviar link de pagamento</button><hr>`:''}<button class="pi danger" data-a="rgDel" data-v="${r.id}">${ic('x',16)}Cancelar compra</button></div></div></span></div>`;}).join('')}`
  :`<div class="mempty"><p>Ninguém inscrito ainda.</p><span>Compartilhe o link do evento ou adicione alguém manualmente.</span></div>`}</section>`;
};

/* ---------- ingressos e compras de uma inscrição ---------- */
tickets=function(e,r){
 const num=String(400+EVTS.indexOf(e)*37+e.regs.indexOf(r)+1),slug=t=>norm(t).replace(/[^a-z0-9]+/g,'-').toUpperCase(),tk=tkOf(e,r);
 const ps=tk&&tk.per&&tk.per.length?e.periods.filter(p=>tk.per.includes(p)):e.periods;
 const acc=e.checkin==='off'?[{k:'insc',n:'Inscrição'+(tk&&e.tickets.length>1?' · '+tk.n:''),tag:'Inscrição',code:''}]:e.checkin==='inteiro'?[{k:'geral',n:'Entrada geral',tag:'Acesso',code:`ALVA-${num}-ACESSO-GERAL`}]:ps.map(p=>({k:'p:'+p,n:'Entrada · '+p,tag:'Acesso',code:`ALVA-${num}-${slug(p)}`}));
 const inc=(tk?tk.incl:[]).map(id=>itById(e,id)).filter(Boolean).map(it=>({k:'inc:'+it.id,n:itLabel(it),tag:'Incluso',price:0,code:e.checkin==='off'?'':`ALVA-${num}-${slug(it.n+(it.p?'-'+it.p:''))}-INC`}));
 const seen={},its=buyOf(e,r).map(it=>{const n=seen[it.id]=(seen[it.id]||0)+1,x=n>1?'-'+n:'';return {k:'i:'+it.id+(n>1?'#'+n:''),n:itLabel(it),tag:'Compra',price:itPx(e,it,tk),code:e.checkin==='off'?'':`ALVA-${num}-${slug(it.n+(it.p?'-'+it.p:''))}${x}`};});
 return [...acc,...inc,...its];
};
rgDlg=function(e,rid){
 const r=e.regs.find(x=>x.id===rid);if(!r)return;r.ck=r.ck||{};evEnsure(e);S.rgE=e.id;
 const mail=(MEMBERS.find(m=>m.n===r.n)||{}).e||norm(r.n).replace(/\s+/g,'.')+'@email.com',mny=evMoney(e);
 const tk=tickets(e,r),tkt=tkOf(e,r),tot=regTot(e,r),done=tk.filter(t=>r.ck[t.k]).length,blocked=mny&&r.pay==='pendente';
 openDlg(`<div class="dh"><div class="drh">${pav(r.n,TONES[r.n.length%6],'lg')}<div><h3>${esc(r.n)}</h3><p>${esc(e.t)}</p></div></div><button class="ibtn sm" data-a="closeDlg" aria-label="Fechar">${ic('x',16)}</button></div>
  <dl class="kv grid2 rgkv"><div><dt>E-mail</dt><dd><span class="cp" data-a="copy" data-v="${esc(mail)}">${esc(mail)}</span></dd></div><div><dt>Inscrição</dt><dd>${dBR(r.d)}</dd></div>
   ${tkt?`<div><dt>Ingresso</dt><dd>${esc(tkt.n)}</dd></div>`:''}
   ${mny?`<div><dt>Situação</dt><dd>${rgSit(r)}</dd></div><div><dt>Pagamento</dt><dd>${rgPay(r)}</dd></div><div><dt>Total</dt><dd class="mono">${tot?brl(tot):r.pay==='—'?'—':'Bolsa integral'}${r.vch?` <span class="vtag mono">${ic('ticket',11)}${esc(r.vch)}</span>`:''}</dd></div>`:''}</dl>
  <div class="sh" style="margin:20px 0 10px"><span class="fl">Ingressos e compras</span><span class="who">${e.checkin==='off'?'check-in desabilitado':`${done} de ${tk.length} com check-in`}</span></div>
  ${blocked?payWait(r.n.split(' ')[0],'O check-in libera quando o pagamento for confirmado.'):''}
  <div class="tks">${tk.map(t=>{const c=r.ck[t.k],alt=t.tag==='Compra'||t.tag==='Incluso';return `<div class="tk ${c?'in':''}"><div class="tkl"><div class="tk1"><b>${esc(t.n)}</b><span class="stp" style="--c:${alt?'var(--st-ace)':'var(--st-int)'};--b:${alt?'var(--st-ace-bg)':'var(--st-int-bg)'}"><i></i>${t.tag}</span>${t.price?`<span class="mono who">${brl(t.price)}</span>`:''}</div>${t.code?`<span class="mono tkc">${t.code}</span>`:''}</div>
   ${e.checkin==='off'?'':c?`<button class="tks-st ok" data-a="rgCk" data-v="${r.id}|${t.k}" title="Desfazer check-in">${ic('check',13,2.6)}Entrou às ${c}</button>`:`<button class="tks-st" data-a="rgCk" data-v="${r.id}|${t.k}" ${blocked?'disabled':''}>Aguardando · fazer check-in</button>`}</div>`;}).join('')}</div>
  <div class="dfoot" style="justify-content:space-between;margin-top:18px"><span></span><button class="btn sec" data-a="closeDlg">Fechar</button></div>`,'');
};

/* ---------- vouchers: o mesmo bloco no evento (vários ingressos) e na turma do Ensino ----------
   alvo c = { list, intro, vazio, one, ref, max, multi, item, insc, qun, lugar, sub, done } */
function evVchCtx(){
 const e=eById(S.evt);evEnsure(e);const one=e.tickets.filter(t=>!t.off).length<2,ref=e.tickets.length?Math.min(...e.tickets.map(t=>+t.price||0)):e.price;
 return {list:e.vouchers,intro:'Códigos de desconto válidos só para este evento.'+(one?'':' O desconto vale para qualquer ingresso, sem passar do valor dele.'),vazio:'Crie códigos de desconto ou bolsas para este evento.',
  one,ref,max:evTop(e),multi:evMulti(e),item:'ingresso',insc:'inscrição',qun:'ingressos',lugar:'neste evento',sub:`Desconto no ${esc(e.t)}`,done:rerEv};
}
evVch=function(){S.vchCtx=evVchCtx;return vchCards(evVchCtx());};
function vchCards(c){
 const one=c.one,ref=c.ref;
 return `<section class="card mtab"><div class="tbar"><span class="who" style="margin-right:auto">${c.intro}</span><button class="btn pri sm" data-a="vAdd">${ic('plus',14,2.2)}Novo cupom</button></div>
  ${c.list.length?`<div class="vgrid">${c.list.map((v,i)=>{const exp=v.exp&&inDays(v.exp)<0,pct=v.type==='pct',full=pct?v.disc>=100:one&&v.disc>=ref;if(v.type==='q')return `<article class="vc ${exp?'exp':''}"><div class="vc1"><span class="mono vcode">${esc(v.name)}</span><button class="ibtn sm" data-a="vQEdit" data-v="${i}" aria-label="Editar cupom">${ic('pen',14)}</button><button class="ibtn sm" data-a="vDel" data-v="${i}" aria-label="Excluir cupom">${ic('x',14)}</button></div>
   <div class="vc2"><b>até ${Math.max(...v.faixas.map(f=>f.pct))}%</b><span>${vchFaixasTxt(v.faixas)} ${c.qun}</span></div>
   <div class="vc3"><span>${ic('users',13)}Entra sozinho, sem código</span><span>${v.uses} ${v.uses===1?'uso':'usos'}</span></div>
   <div class="vc4 ${exp?'bad':''}">${v.exp?(exp?'Expirou em ':'Vale até ')+dBR(v.exp):'Nunca expira'}</div></article>`;
   return `<article class="vc ${exp?'exp':''}"><div class="vc1"><span class="mono vcode">${esc(v.code)}</span><button class="ibtn sm" data-a="vDel" data-v="${i}" aria-label="Excluir cupom">${ic('x',14)}</button></div>
   <div class="vc2"><b>${full?'100%':pct?v.disc+'%':'− '+brl(v.disc)}</b><span>${full?'bolsa integral':!pct&&one?`paga ${brl(Math.max(0,ref-v.disc))}`:'de desconto no '+c.item}</span></div>
   <div class="vc3"><span>${v.mode==='liberado'?`${ic('users',13)}Qualquer pessoa`:`${ic('lock',13)}${esc(v.email)}`}</span><span>${v.uses}${v.limit?' de '+v.limit:''} ${(v.limit||v.uses)===1?'uso':'usos'}</span></div>
   <div class="vc4 ${exp?'bad':''}">${v.from&&inDays(v.from)>0?`Começa em ${dBR(v.from)}${v.exp?' · vale até '+dBR(v.exp):''}`:v.exp?(exp?`Expirou em ${dBR(v.exp)}`:`Vale até ${dBR(v.exp)}`):'Nunca expira'}</div></article>`;}).join('')}</div>`:`<div class="mempty"><p>Nenhum cupom.</p><span>${c.vazio}</span></div>`}</section>`;
};

/* ---------- diálogo de ingresso ---------- */
function tkDlg(tid){
 const e=eById(S.evt);evEnsure(e);const t=tid?e.tickets.find(x=>x.id===tid):null,sold=t?tkSold(e,t):0,money=e.paid,per=e.checkin==='periodo'&&e.periods.length;
 const shown=e.items.filter(i=>!i.off||(t&&t.incl.includes(i.id)));
 openDlg(`${dlgHead(t?'Editar ingresso':'Novo ingresso',esc(e.t))}<form class="fgrid" id="tgF" novalidate style="grid-template-columns:1fr 1fr">
  <label class="fld wide"><span class="fl">Nome</span><input name="n" placeholder="Ex.: VIP" value="${esc(t?t.n:'')}" autocomplete="off"><span class="err"></span></label>
  <label class="fld wide"><span class="fl">Descrição <small>opcional</small></span><input name="desc" placeholder="Ex.: Lugar na frente e kit de boas-vindas" value="${esc(t?t.desc||'':'')}" autocomplete="off"></label>
  ${money?`<label class="fld"><span class="fl">Valor</span><span class="mpre"><em>R$</em><input name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${t?t.price:''}" placeholder="0,00"></span><span class="err"></span></label>`:''}
  <label class="fld ${money?'':'wide'}"><span class="fl">Vagas <small>opcional</small></span><input name="cap" type="number" min="1" inputmode="numeric" value="${t&&t.cap?t.cap:''}" placeholder="Sem limite"><span class="err"></span>${sold?`<span class="hint">${sold} ${sold===1?'inscrito':'inscritos'} neste ingresso</span>`:''}</label>
  ${per?`<div class="fld wide"><span class="fl">Vale para <small>sem marcar, vale para o evento todo</small></span><div class="tg-inc">${e.periods.map(p=>`<label class="tg-ic"><input type="checkbox" name="per" value="${esc(p)}" ${t&&t.per.includes(p)?'checked':''}><span><b>${esc(p)}</b></span></label>`).join('')}</div></div>`:''}
  <div class="fld wide"><span class="fl">O que já vem incluso <small>opcional</small></span>
   ${shown.length?`<div class="tg-inc">${shown.map(i=>`<label class="tg-ic"><input type="checkbox" name="inc" value="${i.id}" ${t&&t.incl.includes(i.id)?'checked':''}><span><b>${esc(i.n)}</b><small>${i.p||'Evento inteiro'} · ${brl(i.price)} à parte</small></span></label>`).join('')}</div><span class="hint">Cada item incluso gera o próprio código de acesso.</span>`:`<p class="who" style="margin:0">Nenhum item cadastrado. Crie almoço, café ou kit em “Compras adicionais” e volte aqui para incluí-los.</p>`}</div>
  <div class="dfoot" style="grid-column:1/-1"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${t?'Salvar':'Criar ingresso'}</button></div></form>`,'sm');
 const f=$('#tgF'),bad=(n,m)=>{const el=f.elements[n],fl=el.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent=m;el.focus();};
 f.addEventListener('input',x=>x.target.closest('.fld')?.classList.remove('bad'));
 f.addEventListener('submit',x=>{x.preventDefault();const n=f.elements.n.value.trim();
  if(!n)return bad('n','Informe o nome');
  if(e.tickets.some(o=>o!==t&&norm(o.n)===norm(n)))return bad('n','Já existe um ingresso com esse nome');
  let price=t?t.price:0;if(money){if(f.elements.price.value==='')return bad('price','Informe o valor (0 para gratuito)');price=+f.elements.price.value;if(!(price>=0))return bad('price','Valor inválido');}
  const cap=+f.elements.cap.value||0;if(cap&&cap<sold)return bad('cap',`Já há ${sold} inscritos; as vagas não podem ser menos que isso`);
  const incl=[...f.querySelectorAll('input[name=inc]:checked')].map(i=>i.value),pers=[...f.querySelectorAll('input[name=per]:checked')].map(i=>i.value);
  const d={n,desc:f.elements.desc.value.trim(),price,cap,incl,per:pers};
  if(t)Object.assign(t,d);else e.tickets.push({id:'tk'+(++_tkn),off:false,...d});
  evSync(e);closeDlg();rerEv();toast(t?`${n} atualizado`:`${n} criado`);});
 setTimeout(()=>f.elements.n.focus(),80);
}

/* ---------- venda rápida de balcão: a mesma janela da venda rápida da cafeteria e da loja ---------- */
const cmLab=k=>k;
const POS_COR={t:'#2f7de1',i:'#c2410c'};
function posPayHtml(st){return `<p class="fl">Pagamento</p><div class="pos-pay">${Object.entries(FOOD_PAY).map(([p,[icn,c]])=>`<button type="button" class="${st.m===p?'on':''}" data-pm="${p}"><span class="ax-kt" style="--k:${c};--s:26px">${ic(icn,12)}</span>${p}</button>`).join('')}</div>
 <p class="fl" style="margin-top:14px">Desconto <small>opcional</small></p><div class="pos-disc"><div class="segc"><button type="button" data-dt="value" aria-pressed="${st.dt==='value'}">R$</button><button type="button" data-dt="percent" aria-pressed="${st.dt==='percent'}">%</button></div><input id="posD" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0"></div>`;}
/* o desconto nunca passa do valor da venda */
function posDisc(st,base){const v=Math.max(0,+st.dv||0),d=st.dt==='percent'?base*Math.min(100,v)/100:v;return Math.min(base,Math.round(d*100)/100);}
function posWire(root,st,paint){$(root).addEventListener('click',x=>{const t=x.target.closest('[data-pm],[data-dt]');if(!t)return;
  if(t.dataset.pm){st.m=t.dataset.pm;$$('.pos-pay button').forEach(b=>b.classList.toggle('on',b===t));}
  if(t.dataset.dt){st.dt=t.dataset.dt;$$('.pos-disc .segc button').forEach(b=>b.setAttribute('aria-pressed',b===t));}
  paint();});
 $('#posD').addEventListener('input',x=>{st.dv=+x.target.value||0;paint();});}

/* ---------- inscrição manual com ingresso, compras e voucher ---------- */
/* desconto do voucher sobre o valor do ingresso: valor fixo (padrão) ou percentual; nunca passa do ingresso */
function vDisc(v,price){return v.type==='pct'?Math.min(price,Math.round(price*v.disc)/100):Math.min(price,v.disc);}
function regCalc(e,st,m){
 const t=e.tickets.find(x=>x.id===st.tk),base=t?tkPrice(e,t):0,code=(st.vc||'').trim().toUpperCase(),vc=code?e.vouchers.find(x=>x.code===code):null;
 let err='',disc=0;
 if(code&&!vc)err='Cupom não encontrado neste evento';
 else if(vc&&evVchBlock(vc))err=evVchBlock(vc);else if(vc&&vc.exp&&inDays(vc.exp)<0)err=`Expirou em ${dBR(vc.exp)}`;
 else if(vc&&vc.mode==='especifico'&&m&&vc.email!==m.e)err=`Este cupom é só para ${vc.email}`;
 else if(vc)disc=vDisc(vc,base);
 const adds=[...st.buy].map(id=>itById(e,id)).filter(i=>i&&!(t&&t.incl.includes(i.id))),add=adds.reduce((a,i)=>a+(+i.price||0),0);
 return {t,base,vc,code,disc,err,adds,add,val:base-disc,tot:base-disc+add};
}
function regTotHtml(e,c){
 if(!evMoney(e)&&!c.add)return '';
 const rows=[];if(c.t&&e.paid)rows.push(`<span>${esc(c.t.n)}</span><b>${brl(c.base)}</b>`);
 if(c.disc)rows.push(`<span>Cupom ${esc(c.code)}${c.vc&&c.vc.type==='pct'?' ('+c.vc.disc+'%)':''}</span><b>− ${brl(c.disc)}</b>`);
 if(c.add)rows.push(`<span>${c.adds.length} ${c.adds.length===1?'compra adicional':'compras adicionais'}</span><b>${brl(c.add)}</b>`);
 return `<div class="tg-tot">${rows.map(r=>`<div>${r}</div>`).join('')}<div class="tt"><span>Total</span><b>${c.tot?brl(c.tot):'Gratuito'}</b></div></div>`;
}
/* Aguardando pagamento (FND-M-45): o MESMO bloco na ficha do pedido de Eventos, Loja, Ensino e Doações. O link do provedor já foi por e-mail; "Ir para o pagamento" abre o mesmo link; "Reenviar link" é de quem tem Editar ou Admin no módulo (estas telas já são só dessa equipe) */
const payWait=(who,extra)=>`<div class="rgwarn" style="align-items:flex-start;margin:14px 0 10px">${ic('alert',14,2)}<span><b>Aguardando pagamento.</b> Enviamos o link de pagamento para o e-mail do comprador.${extra?' '+esc(extra):''}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn pri" data-a="payGo">Ir para o pagamento</button><button type="button" class="btn sec" data-a="payResend" data-v="${esc(who)}">${ic('mail',15)}Reenviar link</button></div>`;
Object.assign(A,{
 payGo:()=>toast('Abrindo a página de pagamento do provedor (a forma de pagar é escolhida lá)'),
 payResend:v=>toast(`Link de pagamento reenviado para ${v}`),
 tkNew:()=>tkDlg(),
 tkEdit:(v,b,x)=>{if(x&&x.target.closest('.hact'))return;closePops();tkDlg(v);},
 tkMenu:v=>{const p=$('#tgPop-'+v);closePops(p);p.classList.toggle('open');},
 tkPause:v=>{closePops();const e=eById(S.evt),t=e.tickets.find(x=>x.id===v);t.off=!t.off;evSync(e);rerEv();toast(t.off?`${t.n} inativado`:`${t.n} reativado`,()=>{t.off=!t.off;evSync(e);rerEv();});},
 tkDel:v=>{closePops();const e=eById(S.evt),i=e.tickets.findIndex(x=>x.id===v),t=e.tickets[i],sold=tkSold(e,t);
  if(sold){toast(`${sold} ${sold===1?'pessoa já está inscrita':'pessoas já estão inscritas'} em ${t.n}. Inative o ingresso em vez de excluir.`);return;}
  if(e.paid&&e.tickets.length<2){toast('Um evento pago precisa de pelo menos um ingresso');return;}
  confirmDel({title:`Excluir o ingresso ${t.n}?`,body:'Ele deixa de ser oferecido na inscrição.',label:'Excluir ingresso',onConfirm:()=>{e.tickets.splice(i,1);evSync(e);rerEv();toast('Ingresso excluído',()=>{e.tickets.splice(i,0,t);evSync(e);rerEv();});}});},
 evItemDel:v=>{const e=eById(S.evt),it=itById(e,v);if(!it)return;
  if(it.off){it.off=false;rerEv();toast(`${it.n} voltou a ser vendido`);return;}
  const inTk=e.tickets.filter(t=>t.incl.includes(it.id));if(inTk.length){toast(`${it.n} está incluso em ${inTk.map(t=>t.n).join(', ')}. Tire de lá antes de remover.`);return;}
  const n=itSold(e,it);
  confirmDel({title:`Remover ${itLabel(it)}?`,body:n?`${n} ${n===1?'pessoa já comprou':'pessoas já compraram'}; o item continua valendo para ${n===1?'ela':'elas'} e só deixa de ser vendido.`:'Ele deixa de ser oferecido na inscrição.',label:n?'Parar de vender':'Remover item',onConfirm:()=>{if(n){it.off=true;rerEv();toast(`${it.n} não é mais vendido`,()=>{it.off=false;rerEv();});}else{const i=e.items.indexOf(it);e.items.splice(i,1);rerEv();toast('Item removido',()=>{e.items.splice(i,0,it);rerEv();});}}});},
 evReg:()=>{const e=eById(S.evt);evEnsure(e);
  const tks=e.tickets.length?e.tickets:[{id:'',n:'Inscrição',desc:'',price:0,incl:[],off:false}],adds=e.items.filter(i=>!i.off),mny=evMoney(e);
  if(e.paid&&!tks.filter(t=>!t.off).length){toast('Nenhum ingresso à venda. Crie ou retome um ingresso primeiro.');return;}
  const st={tk:{},buy:{},cat:'all',q:'',m:'Pix',dt:'value',dv:0,vc:''};
  const prods=()=>[...tks.map(t=>({k:'t',id:t.id,n:t.n,price:tkPrice(e,t),off:!!t.off,sub:t.off?'Ingresso inativo':[tkFull(e,t)?'Esgotado · a equipe pode vender':'',t.desc,tkInclTxt(e,t).length?'Inclui '+tkInclTxt(e,t).join(', '):''].filter(Boolean).join(' · '),ic:'ticket'})),...adds.map(i=>({k:'i',id:i.id,n:i.n,price:+i.price||0,off:false,sub:i.p||'Evento inteiro',ic:'gift'}))];
  const qty=p=>(p.k==='t'?st.tk:st.buy)[p.id]||0;
  const email=()=>($('#rgE').value||'').trim().toLowerCase();
  const calc=()=>{const ps=prods(),tl=ps.filter(p=>p.k==='t'&&qty(p)),il=ps.filter(p=>p.k==='i'&&qty(p)),nT=tl.reduce((a,p)=>a+qty(p),0),nI=il.reduce((a,p)=>a+qty(p),0),tkTot=tl.reduce((a,p)=>a+p.price*qty(p),0),itTot=il.reduce((a,p)=>a+p.price*qty(p),0),
    code=st.vc.trim().toUpperCase(),vc=code?e.vouchers.find(x=>x.type!=='q'&&x.code===code):null;let err='',vd=0;
   if(code&&!vc)err='Cupom não encontrado neste evento';else if(vc&&vc.exp&&inDays(vc.exp)<0)err=`Expirou em ${dBR(vc.exp)}`;else if(vc&&vc.mode==='especifico'&&vc.email!==email())err=`Este cupom é só para ${vc.email}`;else if(vc)vd=vDisc(vc,tkTot);
   /* desconto por quantidade: entra sozinho e não soma com o código; vale o maior */
   const qv=e.vouchers.find(x=>x.type==='q'&&!evVchBlock(x)&&!(x.exp&&inDays(x.exp)<0)),qd=qv?Math.round(tkTot*vchQtdPct(qv.faixas,nT))/100:0,auto=!err&&qd>vd;if(auto)vd=qd;
   const base=Math.round((tkTot-vd+itTot)*100)/100,disc=mny?posDisc(st,base):0;
   return {tl,il,nT,nI,tkTot,itTot,code:auto?qv.code:code,vc:auto?qv:vc,auto,err,vd,base,disc,tot:Math.round((base-disc)*100)/100};};
  openDlg(`${dlgHead('Adicionar inscrição','Escolha os ingressos e as compras, a forma de pagamento e confirme.')}<div class="pos"><div class="pos-l"><label class="sbox">${ic('search',16)}<input id="posQ" placeholder="Buscar ingresso ou compra" autocomplete="off"></label>
   ${adds.length?`<div class="chips pos-cats">${[['all','Todos'],['t','Ingressos'],['i','Compras adicionais']].map(([v,l])=>`<button type="button" class="chipf ${v==='all'?'on':''}" data-pc="${v}">${l}</button>`).join('')}</div>`:''}<div class="pos-g" id="posG"></div></div>
   <aside class="pos-r"><p class="fl">Carrinho</p><div id="evCart"></div>
    ${mny?`<div style="margin-top:14px">${posPayHtml(st)}</div>`:''}
    ${e.paid?`<p class="fl" style="margin-top:14px">Cupom <small>opcional</small></p><div class="pos-disc"><input id="rv" class="mono" placeholder="Código do cupom" autocomplete="off" style="text-transform:uppercase"></div><small class="hint" id="rvH"></small>`:''}
    <p class="fl" style="margin-top:14px">Comprador</p><div class="pos-buy"><div class="pos-disc"><input id="rgN" placeholder="Nome e sobrenome" autocomplete="off"></div><div class="pos-disc"><input id="rgE" type="email" placeholder="E-mail" autocomplete="off"></div><div class="pos-disc"><input id="rgP" type="tel" placeholder="Telefone com DDD" autocomplete="off"></div><div class="pos-disc"><input id="rgD" placeholder="CPF (opcional)" inputmode="numeric" autocomplete="off"></div></div><small class="hint" id="rgEh">Os ingressos e os QR Codes vão para este e-mail.</small>
    <div id="posTot" class="pos-tot"></div></aside></div>
   <div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" id="evPosOk" data-a="evRegDo">Confirmar venda</button></div>`,'xl pos-dlg');
  const D=$('.pos-dlg');D._st=st;D._calc=calc;D._tks=tks;
  const paintG=()=>{const q=norm(st.q),l=prods().filter(p=>(st.cat==='all'||p.k===st.cat)&&(!q||norm(p.n+' '+p.sub).includes(q)));
   $('#posG').innerHTML=l.length?l.map(p=>{const n=qty(p);return `<button type="button" class="pos-p ${n?'in':''}" data-add="${p.k}|${p.id}" ${p.off?'disabled':''}><span class="ax-kt" style="--k:${POS_COR[p.k]};--s:44px">${ic(p.ic,20)}</span><span class="dkt"><b>${esc(p.n)}</b><span>${esc(p.sub)||'&nbsp;'}</span></span><b class="fd-v">${p.price?brl(p.price):'Grátis'}</b>${n?`<em class="pos-badge">${n}</em>`:`<span class="pos-plus">${ic('plus',13,2.4)}</span>`}</button>`;}).join(''):'<div class="mempty"><p>Nada encontrado.</p></div>';};
  const paintC=()=>{const c=calc(),ps=prods().filter(p=>qty(p));
   $('#evCart').innerHTML=ps.length?`<div class="pos-cart">${ps.map(p=>`<div class="pos-ln"><span class="dkt"><b>${esc(p.n)}</b><span>${p.price?brl(p.price)+' cada':'Grátis'}</span></span><span class="pos-q"><button type="button" data-q="${p.k}|${p.id}|-1" aria-label="Menos">${ic('minus',12,2.4)}</button><b>${qty(p)}</b><button type="button" data-q="${p.k}|${p.id}|1" aria-label="Mais">${ic('plus',12,2.4)}</button></span><b class="fd-v">${brl(p.price*qty(p))}</b><button type="button" class="ibtn sm" data-rm="${p.k}|${p.id}" aria-label="Tirar ${esc(p.n)}">${ic('x',12)}</button></div>`).join('')}</div>`:`<div class="pos-empty">${ic('ticket',18)}<span>Toque nos ingressos para adicionar.</span></div>`;
   const rows=[];if(mny&&c.nT)rows.push(`<div><span>Subtotal</span><b>${brl(c.tkTot+c.itTot)}</b></div>`);if(c.vd)rows.push(`<div><span>${c.auto?'Desconto por quantidade ('+vchQtdPct(c.vc.faixas,c.nT)+'%)':'Cupom '+esc(c.code)}</span><b>− ${brl(c.vd)}</b></div>`);if(c.disc)rows.push(`<div><span>Desconto</span><b>− ${brl(c.disc)}</b></div>`);
   $('#posTot').innerHTML=rows.join('')+(mny?`<div class="big"><span>Total · ${st.m}</span><b>${c.nT?brl(c.tot):"—"}</b></div>`:`<div class="big"><span>Inscrições</span><b>${c.nT}</b></div>`);
   const rv=$('#rv'),h=$('#rvH');if(rv){rv.classList.toggle('bad',!!c.err&&!!c.code);h.textContent=c.auto?(st.vc.trim()?'O desconto por quantidade é maior: vale só ele.':'Desconto por quantidade aplicado.'):c.code?(c.err||'Cupom aplicado.'):'';}
   const ok=$('#evPosOk');ok.disabled=!c.nT;ok.textContent=c.nT?(mny?`Confirmar venda · ${brl(c.tot)}`:`Confirmar ${c.nT===1?'inscrição':c.nT+' inscrições'}`):'Confirmar venda';};
  const act=d=>{const [k,id,dl]=String(d.add||d.q||d.rm||'').split('|'),m=k==='t'?st.tk:st.buy;
   if(d.pc!=null){st.cat=d.pc;$$('.pos-cats .chipf').forEach(x=>x.classList.toggle('on',x.dataset.pc===d.pc));}
   if(d.pm!=null)st.m=d.pm;if(d.dt!=null)st.dt=d.dt;
   if(d.add!=null)m[id]=Math.min(50,(m[id]||0)+1);
   if(d.q!=null){m[id]=Math.max(0,Math.min(50,(m[id]||0)+(+dl)));if(!m[id])delete m[id];}
   if(d.rm!=null)delete m[id];
   paintG();paintC();};
  D._act=act;
  D.addEventListener('click',x=>{const t=x.target.closest('[data-pc],[data-pm],[data-dt],[data-add],[data-q],[data-rm]');if(!t||t.disabled)return;if(t.dataset.pm){$$('.pos-pay button').forEach(b=>b.classList.toggle('on',b===t));}if(t.dataset.dt){$$('.pos-disc .segc button').forEach(b=>b.setAttribute('aria-pressed',b===t));}act(t.dataset);});
  $('#posQ').addEventListener('input',x=>{st.q=x.target.value;paintG();});
  const pd=$('#posD');if(pd)pd.addEventListener('input',x=>{st.dv=+x.target.value||0;paintC();});
  const rv=$('#rv');if(rv)rv.addEventListener('input',x=>{st.vc=x.target.value;paintC();});
  $('#rgE').addEventListener('input',()=>{const em=email(),dup=em&&e.regs.some(r=>r.em===em&&r.st!=='cancelada');$('#rgEh').textContent=dup?'Já existe inscrição neste evento com este e-mail. Você pode continuar.':'Os ingressos e os QR Codes vão para este e-mail.';paintC();});
  paintG();paintC();setTimeout(()=>$('#posQ')?.focus(),60);},
 evRegDo:(v,b)=>{const e=eById(S.evt),D=$('.pos-dlg'),st=D._st,c=D._calc(),mny=evMoney(e);
  const fail=(id,m)=>{const el=$(id);el.classList.add('bad');toast(m);if(el.focus)el.focus();return true;};
  ['#rgN','#rgE','#rgP','#rgD'].forEach(id=>$(id).classList.remove('bad'));
  const name=$('#rgN').value.trim().replace(/\s+/g,' '),em=$('#rgE').value.trim().toLowerCase(),ph=$('#rgP').value.trim(),doc=$('#rgD').value.replace(/\D/g,'');
  if(!c.nT){toast('Adicione ao menos um ingresso');return;}
  if(name.split(' ').length<2&&fail('#rgN','Informe o nome e o sobrenome'))return;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)&&fail('#rgE','Informe um e-mail válido'))return;
  if(ph.replace(/\D/g,'').length<10&&fail('#rgP','Informe o telefone com DDD'))return;
  if($('#rgD').value.trim()&&doc.length!==11&&fail('#rgD','O CPF tem 11 números'))return;
  if(past(e)){toast('O evento já terminou. Não dá mais para vender no balcão.');return;}
  if(c.code&&c.err){toast(c.err);return;}
  if(mny&&c.base>0&&c.tot<=0){toast('O desconto não pode ser igual ao total. Para cortesia, use um cupom de bolsa integral.');return;}
  b.classList.add('busy');
  setTimeout(()=>{const units=[];c.tl.forEach(p=>{for(let k=0;k<st.tk[p.id];k++)units.push(D._tks.find(t=>t.id===p.id));});
   const buyIds=[];c.il.forEach(p=>{for(let k=0;k<st.buy[p.id];k++)buyIds.push(p.id);});
   const sale='sl'+Math.random().toString(36).slice(2,7),rd=x=>Math.round(x*100)/100;let left=c.vd;
   const pre=units.map(t=>{const p=tkPrice(e,t),take=Math.min(p,left);left=rd(left-take);return {t,val:rd(p-take)};});
   const lt=pre.map((u,i)=>u.val+(i===0?c.itTot:0)),D2=c.disc;let dl=D2;
   pre.forEach((u,i)=>{const share=i===pre.length-1?dl:Math.min(dl,rd(D2*lt[i]/c.base));dl=rd(dl-share);
    const r=R(name,'2026-10-01',mny?'pago':'—',u.val,c.vc?c.code:'');
    Object.assign(r,{tk:u.t.id||undefined,buy:i===0?buyIds.slice():[],sale,em,ph,doc,cm:mny?st.m:undefined,cd:share||undefined});e.regs.push(r);});
   if(c.vc)c.vc.uses++;closeDlg();rerEv();
   toast(units.length===1?`${name.split(' ')[0]} inscrito(a)`:`${name.split(' ')[0]} inscrito(a) · ${units.length} ingressos`);},600);},
});
{const _ag=agAfter;agAfter=function(){_ag();const e=S.evt&&eById(S.evt);if(!e)return;
 const it=$('#itF2');if(it)it.addEventListener('submit',x=>{x.preventDefault();const fd=new FormData(it),n=fd.get('n').trim(),p=+fd.get('p'),per=fd.get('per')||'';if(!n){it.n.focus();return;}if(!(p>0)){it.p.focus();toast('Informe o preço do item');return;}
  if(e.items.some(i=>norm(i.n)===norm(n)&&(i.p||'')===per)){toast('Esse item já existe');return;}
  e.items.push({id:'it'+(++_tkn),n,price:p,p:per});rerEv();toast(`${n} adicionado`);});};}

/* dados de demonstração */
(function evSeed(){
 const buyRule=(e,r)=>{const tk=tkOf(e,r);r.buy=r.buy||e.items.filter((_,i)=>(r.n.length+i)%2===0&&r.pay!=='pendente'&&!(tk&&tk.incl.includes(e.items[i].id))).map(i=>i.id);};
 // Retiro de Jovens: três ingressos, almoço por dia
 const rj=EVTS.find(x=>x.t==='Retiro de Jovens 2026');evEnsure(rj);
 const [aS,aD]=rj.items;
 rj.tickets=[{id:'tkRJa',n:'Participante',desc:'Hospedagem e programação do retiro.',price:120,cap:0,incl:[],per:[]},
  {id:'tkRJb',n:'Participante + almoços',desc:'Programação e os dois almoços.',price:160,cap:40,incl:[aS.id,aD.id],per:[]},
  {id:'tkRJc',n:'Equipe de serviço',desc:'Para quem serve no retiro.',price:80,cap:20,incl:[],per:[]}];
 rj.regs.forEach(r=>{r.tk='tkRJa';});
 const cam=rj.regs.find(r=>r.n==='Camila Sousa');cam.tk='tkRJb';cam.val=160;
 rj.regs.push(Object.assign(R('Marcos Vieira','2026-09-15','pago',80),{tk:'tkRJc'}),Object.assign(R('Beatriz Nunes','2026-09-16','pendente',120),{tk:'tkRJa',buy:[aS.id]}));
 rj.regs.forEach(r=>buyRule(rj,r));evSync(rj);
 // Conferência Missões: ingresso único
 const cm=EVTS.find(x=>x.t==='Conferência Missões');evEnsure(cm);cm.regs.forEach(r=>{r.tk=cm.tickets[0].id;buyRule(cm,r);});
 // Conferência de Mulheres: quatro ingressos e três compras
 const cafe={id:'itMc',n:'Café da manhã',price:15,p:''},alm={id:'itMa',n:'Almoço',price:35,p:''},kit={id:'itMk',n:'Kit de boas-vindas',price:20,p:''};
 const cmu=EV({t:'Conferência de Mulheres',type:'Conferência',d:'2026-11-14',time:'08h30',place:'Auditório',min:'Eventos',paid:true,price:80,cap:300,checkin:'inteiro',items:[cafe,alm,kit],
  tickets:[{id:'tkMa',n:'Normal',desc:'Entrada na conferência.',price:80,cap:0,incl:[],per:[]},{id:'tkMb',n:'Com café',desc:'Entrada e café da manhã.',price:95,cap:0,incl:['itMc'],per:[]},{id:'tkMc',n:'Com café e almoço',desc:'Entrada, café da manhã e almoço.',price:125,cap:0,incl:['itMc','itMa'],per:[]},{id:'tkMd',n:'VIP',desc:'Lugar na frente, café, almoço e kit.',price:180,cap:40,incl:['itMc','itMa','itMk'],per:[]}],
  vouchers:[{code:'MULHERES10',disc:10,exp:'2026-11-10',mode:'liberado',email:'',uses:2}],
  regs:[Object.assign(R('Juliana Reis','2026-10-02','pago',80),{tk:'tkMa',buy:['itMa']}),Object.assign(R('Patrícia Gomes','2026-10-02','pago',95),{tk:'tkMb',buy:[]}),Object.assign(R('Débora Alves','2026-10-03','pago',125),{tk:'tkMc',buy:['itMk']}),Object.assign(R('Helena Costa','2026-10-03','pago',180),{tk:'tkMd',buy:[]}),Object.assign(R('Sandra Lopes','2026-10-04','pendente',70,'MULHERES10'),{tk:'tkMa',buy:['itMc','itMa']}),Object.assign(R('Rebeca Dias','2026-10-04','pago',115,'MULHERES10'),{tk:'tkMb',buy:[]}),Object.assign(R('Marta Silveira','2026-10-05','pendente',125),{tk:'tkMc',buy:[]}),Object.assign(R('Aline Barros','2026-10-05','pago',80),{tk:'tkMa',buy:[]})]});
 EVTS.push(cmu);evEnsure(cmu);
})();

/* ---------- política de reembolso do evento: simples por padrão, faixas se a equipe quiser (REG-UC-03) ---------- */
const rfOf=e=>e.refund||(e.refund={mode:'simples',bands:[{n:24,u:'horas',p:100}]});
const rfHrs=b=>b.n*(b.u==='dias'?24:1);
function rfCheck(e){const l=rfOf(e).bands.slice().sort((a,b)=>rfHrs(b)-rfHrs(a));if(l.some(b=>!(b.n>0)||b.p<0||b.p>100))return 'Informe um prazo maior que zero e um percentual de 0 a 100.';for(let k=1;k<l.length;k++){if(l[k].p>l[k-1].p)return 'Quanto mais perto do início, menor (ou igual) o percentual devolvido.';}return '';}
/* cancelamento feito pela equipe (Tiago, 25/12/2026): o percentual da política na data já vem preenchido e só pode aumentar, até 100%.
   Cancelar o evento ou a turma inteira continua 100%; o cancelamento pela própria pessoa não muda. */
function rfPct(e,r,veio){
 if(!veio&&r.d&&(new Date(NOWD)-new Date(r.d))/864e5<=7)return {p:100,why:'arrependimento: até 7 dias da compra, sem check-in'};
 const R=rfOf(e),m=String(e.time||'').match(/(\d{1,2})(?:[:h](\d{2}))?/),ini=e.d?new Date(e.d+'T'+(m?m[1].padStart(2,'0')+':'+(m[2]||'00'):'00:00')):null;
 const falta=ini?(ini-new Date(NOWD+'T00:00'))/36e5-NOWM/60:Infinity;
 const b=(R.mode==='custom'?R.bands.slice():[{n:24,u:'horas',p:100}]).sort((a,b)=>rfHrs(b)-rfHrs(a)).find(b=>falta>=rfHrs(b));
 return b?{p:b.p,why:`até ${b.n} ${b.u} antes do início`}:{p:0,why:'fora do prazo'};
}
const rfReais=(total,p)=>R$(Math.round(total*p)/100);
function rfEquipeCampo(pol,total,canal){
 return `<label class="fld"><span class="fl">Percentual a reembolsar</span><span class="sp-unit"><input name="p" type="number" min="${pol.p}" max="100" value="${pol.p}"${pol.p>=100?' readonly':''}><em>%</em></span>
  <span class="hint"><b data-rfv>Devolve ${rfReais(total,pol.p)}</b> de ${R$(total)} · pela política: ${pol.p}% (${rfReais(total,pol.p)}), ${pol.why}. ${pol.p>=100?'Já é o máximo.':'Só dá para aumentar, até 100%.'} ${canal}</span><span class="err"></span></label>`;
}
const rfEquipeErro=(v,min)=>v===''||!(+v>=min)?`Não pode ser menor que a política (${min}%)`:+v>100?'No máximo 100%':'';
function rfEquipeLigar(fm,min,total){
 fm.p.addEventListener('input',()=>{const fl=fm.p.closest('.fld'),er=rfEquipeErro(fm.p.value,min);fl.classList.toggle('bad',!!er);fl.querySelector('.err').textContent=er;fl.querySelector('[data-rfv]').textContent=er?'Devolve —':`Devolve ${rfReais(total,+fm.p.value)}`;});
 fm.why.addEventListener('input',()=>fm.why.closest('.fld').classList.remove('bad'));
}
function rfHtml(e){const R=rfOf(e),cu=R.mode==='custom',err=cu?rfCheck(e):'';
 return `<section class="card pc rfp"><div class="sh"><h2>Política de reembolso</h2><span class="who">Salva sozinha</span></div>
  <p class="who" style="margin:-6px 0 12px">Vale para quem cancela a compra. O reembolso sai pelo provedor de pagamento.</p>
  <div class="yn" id="rfG" style="max-width:360px"><label><input type="radio" name="rfm" value="simples" ${cu?'':'checked'}><span>Simples</span></label><label><input type="radio" name="rfm" value="custom" ${cu?'checked':''}><span>Personalizada</span></label></div>
  ${cu?`<div class="rfbs" style="margin-top:14px">${R.bands.map((b,i)=>`<div class="rfb" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px"><span class="who">Até</span><label class="fld" style="width:84px"><input type="number" min="1" value="${b.n}" data-rf="n|${i}" aria-label="Prazo"></label><label class="fld" style="width:104px"><span class="selw"><select data-rf="u|${i}" aria-label="Unidade"><option value="horas" ${b.u==='horas'?'selected':''}>horas</option><option value="dias" ${b.u==='dias'?'selected':''}>dias</option></select>${ic('updown',14)}</span></label><span class="who">antes do início, devolve</span><label class="fld" style="width:84px"><input type="number" min="0" max="100" value="${b.p}" data-rf="p|${i}" aria-label="Percentual"></label><span class="who">%</span><button type="button" class="ibtn sm" data-a="rfDel" data-v="${i}" aria-label="Remover faixa" title="Remover faixa" ${R.bands.length<2?'disabled':''}>${ic('x',14)}</button></div>`).join('')}</div>
   <button type="button" class="btn sec sm" data-a="rfAdd">${ic('plus',13,2.2)}Adicionar faixa</button>
   <p class="hint" style="margin:10px 0 0">Depois da última faixa não há reembolso.</p>
   ${err?`<div class="rgwarn" style="margin-top:10px">${ic('alert',14,2)}${err}</div>`:''}`
  :`<dl class="kv" style="margin-top:14px"><div><dt>Até 24 horas antes do início</dt><dd>100% de reembolso</dd></div><div><dt>Depois disso</dt><dd>Sem reembolso</dd></div></dl>`}
  <p class="hint" style="margin:12px 0 0;display:flex;gap:6px;align-items:flex-start"><span style="flex:none;margin-top:1px">${ic('shield',13,2)}</span><span>Em qualquer política, quem se arrepende em até 7 dias depois da compra, e ainda não fez check-in, tem direito ao reembolso integral.</span></p></section>`;}
Object.assign(A,{
 rfAdd:()=>{const e=eById(S.evt),R=rfOf(e);R.bands.push({n:2,u:'dias',p:100});rerEv();},
 rfDel:v=>{const e=eById(S.evt),R=rfOf(e);if(R.bands.length<2)return;R.bands.splice(+v,1);rerEv();toast('Faixa removida');}});
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.closest)return;
 if(t.name==='rfm'&&t.closest('#rfG')){const e=eById(S.evt);if(!e)return;rfOf(e).mode=t.value;rerEv();toast(t.value==='custom'?'Política personalizada':'Política simples (100% até 24 horas antes)');return;}
 const k=t.dataset&&t.dataset.rf;if(!k)return;const e=eById(S.evt),[f,i]=k.split('|'),b=rfOf(e).bands[+i];if(!b)return;b[f]=f==='u'?t.value:+t.value;rerEv();if(!rfCheck(e))toast('Política salva');});
