/* ================= Pessoas › Integração ================= */
/* generic destructive confirmation */
function confirmDel({title,body,label='Excluir',typed,why,back,onConfirm}){
 openDlg(`<div class="cdel"><span class="cdi">${ic('alert',20,2)}</span>${dlgHead(title,body)}</div>
  ${typed?`<label class="fld"><span class="fl">Para confirmar, digite <b>${esc(typed)}</b></span><input id="cdq" autocomplete="off"><span class="err"></span></label>`:''}
  ${why?`<label class="fld"><span class="fl">Motivo</span><textarea class="ta" id="cdw" rows="3" maxlength="200" placeholder="${esc(why===true?'Escreva o motivo':why)}"></textarea><span class="hint"><span id="cdwN">0</span>/200</span></label>`:''}
  <div class="dfoot"><button class="btn sec" data-a="closeDlg">${back||'Cancelar'}</button><button class="btn dang" id="cdok" ${typed||why?'disabled':''}>${!back&&/^(Cancelar|Desistir)/.test(label)?'Confirmar':label}</button></div>`,'sm del');
 const ok=$('#cdok');
 const chk=()=>{ok.disabled=!!(typed&&norm($('#cdq').value.trim())!==norm(typed))||!!(why&&!$('#cdw').value.trim());};/* com texto de confirmação e motivo juntos, o botão só libera quando os dois estão preenchidos */
 if(typed)$('#cdq').addEventListener('input',chk);
 if(why)$('#cdw').addEventListener('input',e=>{chk();$('#cdwN').textContent=e.target.value.length;});
 ok.addEventListener('click',()=>{const w=why?$('#cdw').value.trim():'';ok.classList.add('busy');setTimeout(()=>{closeDlg();onConfirm(w);},650);});
 setTimeout(()=>(typed?$('#cdq'):why?$('#cdw'):$('.dlg .btn.sec'))?.focus(),80);
}

const POOL=['Aline Rocha','Bruna Tavares','Caio Almeida','Davi Monteiro','Érica Lopes','Fábio Nogueira','Gabriela Sá','Heitor Cunha','Isabela Freitas','João Vitor Reis','Karina Melo','Leonardo Paiva','Mariana Dias','Nathan Borges','Olívia Prado','Paula Serra','Rodrigo Leal','Sabrina Costa','Tiago Moraes','Úrsula Neves','Vinícius Lara','Yasmin Castro','Wesley Porto','Alice Fontes','Bernardo Vaz','Cecília Ramos','Diego Antunes','Elaine Moura','Felipe Brito','Giovana Lemos','Hugo Marins','Ingrid Sales','Júlia Arruda','Kevin Rocha','Luana Pires'];
const STEPS_DEF=[['Boas-vindas','Culto de domingo','calendar'],['Café com a liderança','Salão social','coffee'],['Fundamentos da fé','3 encontros','book'],['Batismo','Chácara Alva','sprout'],['Integração','Culto de celebração','check']];
const IST={pendente:['Pendente','var(--st-sol)','var(--st-sol-bg)'],aceito:['Aceito','var(--st-ace)','var(--st-ace-bg)'],andamento:['Em etapas','var(--ink-muted)','var(--surface-2)'],integrado:['Integrado','var(--st-int)','var(--st-int-bg)']};
let _iid=0;
/* a integração é o período de admissão: os pedidos abrem em `date` e fecham em `close` (15 dias por padrão); o dia da integração é um evento da Agenda (g.ev) */
function igAdd(d,n){const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);}
function mkInteg(n,date,time,total,integ,o={}){
 const id='i'+(++_iid),ppl=[];
 const nA=o.aceitos??(total>integ?Math.min(1,total-integ):0),nP=o.pend??(total-integ-nA>0?1:0);
 for(let i=0;i<total;i++){const nm=POOL[(i+_iid*7)%POOL.length];const st=i<integ?'integrado':i<integ+nA?'aceito':i<integ+nA+nP?'pendente':'andamento';
  ppl.push({id:id+'p'+i,n:nm,tone:TONES[(i+_iid)%6],st,step:st==='integrado'?5:st==='andamento'?1+(i%3):st==='aceito'?1:0,ph:`(11) 9${String(8000+i*37).slice(0,4)}-${String(1000+i*91).slice(-4)}`});}
 return {id,n,date,close:o.close||igAdd(date,15),ev:null,time,limit:o.limit||'',link:o.link||'',resp:o.resp||'',contact:o.contact||'',current:!!o.current,active:!!o.active,ppl,steps:STEPS_DEF.map((s,i)=>({id:id+'s'+i,t:s[0],w:s[1],icon:s[2],date:o.stepDates?o.stepDates[i]:''}))};
}
const INTEGS=[
 mkInteg('Setembro/2026','2026-09-18','08:00',34,12,{current:true,active:true,limit:40,link:'https://chat.whatsapp.com/grupo-do-zap',resp:'m3',contact:'https://wa.me/5511987542201',stepDates:['2026-09-21','2026-09-28','2026-10-05','2026-10-18','2026-10-25']}),
 mkInteg('Agosto/2026','2026-08-18','08:00',28,21,{link:'https://chat.whatsapp.com/agosto',resp:'m10'}),
 mkInteg('Julho/2026','2026-07-18','08:00',19,19,{aceitos:0,pend:0,resp:'m12'}),
 mkInteg('Abril/2026','2026-04-17','08:00',25,23,{resp:'m10'}),
 mkInteg('Teste1','2026-04-23','08:00',3,0,{aceitos:0,pend:3}),
 mkInteg('Admin_teste','2026-04-17','08:00',1,0,{aceitos:0,pend:1}),
 mkInteg('Pietra B','2026-08-19','08:00',1,0,{aceitos:0,pend:1}),
];
{const p0=INTEGS.find(g=>g.current).ppl.find(p=>p.st==='pendente');if(p0)p0.prev={s:'Desligado',d:'2026-04-12',r:'Decisão pastoral'};}
/* regras da igreja para as integrações (valem como padrão; cada integração ainda pode mudar o seu limite) */
const INTR={max:30,aceite:'manual',cert:false};
/* fila de espera: lista da igreja (não de uma integração). Entra quem pede com a integração lotada, fora do prazo ou sem integração aberta; ordem de chegada */
const IGFILA=[['Mariana Teixeira','(11) 98811-2034','2026-09-12','lotada'],['Gustavo Lopes','(11) 97722-3410','2026-09-15','lotada'],['Paula Menezes','(11) 98123-9087','2026-09-22','prazo'],['Rogério Alves','(11) 99144-7755','2026-09-25','prazo'],['Tatiane Duarte','(11) 96655-2218','2026-09-28','sem']].map((x,i)=>({id:'f'+(i+1),n:x[0],ph:x[1],since:x[2],why:x[3],tone:TONES[i%6]}));
Object.assign(S,{igTop:'lista'});
Object.assign(S,{integ:null,itab:'det',iq:'',ifilter:'todas',iedit:null,imq:'',imf:'todos'});
const ibyId=id=>INTEGS.find(x=>x.id===id);
const icount=(g,st)=>g.ppl.filter(p=>p.st===st).length;
const iprog=g=>g.ppl.length?Math.round(icount(g,'integrado')/g.ppl.length*100):0;
const dBR=d=>{if(!d)return '';const [y,m,dd]=d.split('-');return `${dd}/${m}/${y}`;};
/* data curta para o Período da lista ("16 out"); o ano só aparece quando não é o ano de hoje */
const igShort=d=>{if(!d)return '';const [y,m,dd]=d.split('-');return `${+dd} ${MONTHS[+m-1].slice(0,3).toLowerCase()}${y!==NOWD.slice(0,4)?' '+y:''}`;};
const dLong=d=>{if(!d)return '';const [y,m,dd]=d.split('-');return `${+dd} ${MONTHS[+m-1].slice(0,3)} ${y}`;};
const pAv=p=>`${pav(p.n,p.tone,'')}`;
const iPill=g=>g.current?`<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Atual</span>`:`<span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>Encerrada</span>`;

/* ---------- list ---------- */
function integList(){
 const cur=INTEGS.find(g=>g.current);
 return `<header class="ph rise"><div><p class="eb">Pessoas</p><h1>Integração</h1><p class="lede">Fluxo de integração de novos membros</p><p class="who" style="margin:6px 0 0">${INTR.max?'Até '+INTR.max+' pessoas':'Sem limite de pessoas'} · aceite ${INTR.aceite==='auto'?'automático':'manual'}${INTR.cert?' · com certificado':''}${IGFILA.length?' · '+IGFILA.length+' na fila de espera':''}</p></div>
  <div class="pact">${rpBtn('integracao','turmas')}<button class="btn sec" data-a="igRules">${ic('sliders',15)}Regras</button>
   <button class="btn pri" data-a="addInteg">${ic('plus',15,2.2)}Nova integração</button></div></header>
 ${cur?`<div class="card icur rise" style="--d:1" data-a="openInteg" data-v="${cur.id}" role="group" tabindex="0" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()">
   <div class="ic1"><span class="eb" style="margin:0">Integração atual</span><b>${cur.n}</b><span class="who">Pedidos de ${dLong(cur.date)} a ${dLong(cur.close)} · ${cur.ppl.length}${cur.limit?' de '+cur.limit:''} pessoas</span><button type="button" class="btn sec sm" style="align-self:flex-start;margin-top:8px" data-a="endInteg" data-v="${cur.id}">Encerrar integração</button></div>
   <div class="ic2">${ibar(cur)}</div>
   <div class="ic3"><span class="big">${iprog(cur)}<small>%</small></span><span class="who">integrados</span></div>
  </div>`:''}
 <section class="card mtab rise" style="--d:2" aria-label="Integrações">
  <div class="tbar"><label class="sbox">${ic('search',16)}<input id="iq" placeholder="Pesquisar integração" value="${esc(S.iq)}" autocomplete="off"></label>
   <div class="chips" role="tablist">${[['todas','Todas',INTEGS.length],['ativa','Atual',INTEGS.filter(g=>g.current).length],['inativa','Encerradas',INTEGS.filter(g=>!g.current).length]].map(c=>`<button role="tab" class="chipf ${S.ifilter===c[0]?'on':''}" data-a="ifilter" data-v="${c[0]}" aria-selected="${S.ifilter===c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  <div id="irows">${irows()}</div>
 </section>`;
}
/* ---------- fila de espera ---------- */
const IGWHY={lotada:['Integração lotada','var(--st-sol)','var(--st-sol-bg)'],prazo:['Fora do prazo','var(--st-ace)','var(--st-ace-bg)'],sem:['Sem integração aberta','var(--ink-muted)','var(--surface-2)']};
function igFree(){const cur=INTEGS.find(g=>g.current);return !cur?0:cur.limit?Math.max(0,+cur.limit-cur.ppl.length):Infinity;}
function igCallIds(ids){const cur=INTEGS.find(g=>g.current);if(!cur)return 0;let k=0;
 for(const id of ids){const i=IGFILA.findIndex(x=>x.id===id);if(i<0)continue;const p=IGFILA.splice(i,1)[0];cur.ppl.push({id:cur.id+'q'+p.id,n:p.n,tone:p.tone,st:'aceito',step:1,ph:p.ph});k++;}return k;}
/* chamar não depende de vaga (INT-P-09): o líder pode passar do limite; a confirmação mostra o quanto */
const igOverMsg=(cur,k)=>`${esc(cur.n)} tem ${cur.ppl.length} de ${cur.limit}. Chamar ${k===1?'1 pessoa':k+' pessoas'} deixa em ${cur.ppl.length+k} de ${cur.limit}. A decisão é sua.`;
function igOverDlg({title,body,label,onConfirm}){openDlg(`${dlgHead(title,body)}<div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" id="ovok">${label}</button></div>`,'sm');const ok=$('#ovok');ok.addEventListener('click',()=>{ok.classList.add('busy');setTimeout(()=>{closeDlg();onConfirm();},450);});}
function igCnHint(){const cur=INTEGS.find(g=>g.current),h=$('#cnH'),i=$('#cnN');if(!cur||!h||!i)return;const k=Math.max(1,Math.min(IGFILA.length,+i.value||1)),free=igFree();h.textContent=free===Infinity?'Sem limite de vagas.':k<=free?`Cabem nas ${free} ${free===1?'vaga livre':'vagas livres'}.`:`Passa do limite: a integração fica com ${cur.ppl.length+k} de ${cur.limit}.`;}
function igFila(){
 const cur=INTEGS.find(g=>g.current),free=igFree(),n=IGFILA.length,over=cur&&cur.limit?Math.max(0,cur.ppl.length-cur.limit):0;
 const info=!cur?'Não há integração atual. Crie uma integração para chamar a fila.':free===Infinity?`${esc(cur.n)} está aberta, sem limite de vagas.`:free>0?`${esc(cur.n)} tem ${free} ${free===1?'vaga livre':'vagas livres'}.`:`${esc(cur.n)} ${over?`está ${over} ${over===1?'pessoa':'pessoas'} acima do limite`:'está lotada'}. Chamar continua valendo: a decisão é do líder.`;
 return `<div class="sx-note rise" style="--d:2;--c:var(--brand-text)">${ic('info',17,2)}<span><b>A fila é da igreja, não de uma integração.</b> <small>Entra quem pede com a integração lotada, fora da janela de pedidos ou sem integração aberta, por ordem de chegada. Chamar aceita a pessoa na integração atual, mesmo lotada ou fora da janela de pedidos, e avisa no app${INTR.aceite==='auto'?'; com o aceite automático, a fila é chamada sozinha quando uma integração abre':''}.</small></span></div><section class="card sx-list rise" style="--d:3" aria-label="Fila de espera"><div class="sx-bar"><span class="who" style="margin:0">${info}</span>${n>0?`<button class="btn pri sm" data-a="igCallN">${ic('userplus',14)}Chamar os próximos…</button>`:''}</div>
  ${IGFILA.length?IGFILA.map((p,i)=>`<div class="sx-r static"><span class="sx-ti" style="font:700 15px/1 var(--font-display)">${i+1}º</span><span class="sx-m"><b>${esc(p.n)}</b><small>${esc(p.ph)} · na fila desde ${dBR(p.since)}</small></span><span class="sx-c">${sxPill(IGWHY[p.why][0],IGWHY[p.why][1],IGWHY[p.why][2])}</span><span class="sx-s"></span><span class="sx-ch"><button class="btn sec sm" data-a="igCall" data-v="${p.id}" ${cur?'':'disabled'} title="${cur?'':'Sem integração atual'}">Chamar</button><button class="ibtn sm" data-a="igRm" data-v="${p.id}" aria-label="Remover da fila" title="Remover da fila">${ic('x',15)}</button></span></div>`).join(''):`<div class="mempty"><p>Ninguém na fila.</p><span>Quando uma integração lotar ou não houver uma aberta, quem pedir entra aqui.</span></div>`}</section>`;
}
{const _il=integList;integList=function(){
 const h=_il(),i=h.indexOf('<section class="card mtab rise" style="--d:2" aria-label="Integrações">');
 /* abas depois do card de status, como em Discipulado */
 const tabs=`<div class="utabs rise" style="--d:2;margin-top:16px" role="tablist">${[['lista','Integrações',0],['fila','Fila de espera',IGFILA.length],['familia','Pedidos de família',IGFAM.length]].map(t=>`<button role="tab" class="${S.igTop===t[0]?'on':''}" aria-selected="${S.igTop===t[0]}" data-a="igTop" data-v="${t[0]}">${t[1]}${t[2]?`<span class="bdg">${t[2]}</span>`:''}</button>`).join('')}</div>`;
 if(i<0)return h;
 return S.igTop==='fila'?h.slice(0,i)+tabs+igFila():S.igTop==='familia'?h.slice(0,i)+tabs+igFamilia():h.slice(0,i)+tabs+h.slice(i);};}
/* Pedidos de família: pedidos de vínculo, remoção e alteração dos dados do familiar (MEM-UC-35, INT-UC-23) feitos no app; aprovar e recusar apenas avisam. Alteração: valor atual × proposto, documento sempre mascarado. */
const IGFAM=[{id:'fr1',k:'vinculo',q:'Rafael Pereira',n:'Helena Pereira',rel:'Filha',age:3,d:'2026-09-28'},{id:'fr2',k:'remocao',q:'Rafael Pereira',n:'Marcos Lima',rel:'Cunhado',age:41,d:'2026-09-27'},
 {id:'fr3',k:'alteracao',q:'Rafael Pereira',n:'Antônio Pereira',rel:'Pai',age:68,d:'2026-09-29',ch:[['Telefone','(11) 98877-1020','(11) 98877-4455'],['Estado civil','Casado(a)','Viúvo(a)'],['Documento pessoal','CPF ***.456.789-**','CPF ***.111.222-**']]},
 {id:'fr4',k:'alteracao',q:'Rafael Pereira',n:'Helena Pereira',rel:'Filha',age:3,d:'2026-09-28',ch:[['Nome completo','Helena Pereira','Helena Souza Pereira'],['Data de nascimento','12 de fevereiro de 2026','12 de fevereiro de 2023']]}];
const IGFAM_T={vinculo:['Vínculo','var(--st-int)','var(--st-int-bg)'],remocao:['Remoção','var(--st-rec)','var(--st-rec-bg)'],alteracao:['Alteração','var(--st-ace)','var(--st-ace-bg)']};
const igFamList=()=>IGFAM.filter(p=>!S.igFamT||S.igFamT==='todos'||p.k===S.igFamT);
function igFamilia(){
 return `<div class="sx-note rise" style="--d:2;--c:var(--brand-text)">${ic('info',17,2)}<span><b>Pedidos feitos no app.</b> <small>Aprovar cria ou liga o cadastro do familiar (ou grava a alteração proposta); recusar fecha o pedido e exige o motivo.</small></span></div><section class="card sx-list rise" style="--d:3" aria-label="Pedidos de família"><div class="sx-bar"><div class="chips">${[['todos','Todos'],['vinculo','Vínculo'],['remocao','Remoção'],['alteracao','Alteração']].map(c=>`<button class="chipf ${(S.igFamT||'todos')===c[0]?'on':''}" data-a="igFamT" data-v="${c[0]}">${c[1]}<small>${c[0]==='todos'?IGFAM.length:IGFAM.filter(p=>p.k===c[0]).length}</small></button>`).join('')}</div></div>
  ${igFamList().map(p=>`<div class="sx-r static sx-fam"><span class="sx-ti">${ic('users',17)}</span><span class="sx-m"><b>${esc(p.n)}</b><small>${esc(p.rel)} · ${p.age} anos · pedido de ${esc(p.q)} · ${dBR(p.d)}${p.ch?` · ${p.ch.length} ${p.ch.length>1?'campos':'campo'} a alterar`:''}</small></span><span class="sx-c">${sxPill(...IGFAM_T[p.k])}</span><span class="sx-s">${sxPill('Em análise','var(--st-sol)','var(--st-sol-bg)')}</span><span class="sx-ch">${p.ch?`<button class="btn sec sm" data-a="igFamVer" data-v="${p.id}">Ver alteração</button>`:''}<button class="btn sec sm" data-a="igFamOk" data-v="${p.id}">Aprovar</button><button class="btn sec sm" data-a="igFamNo" data-v="${p.id}">Recusar</button></span></div>`).join('')}</section>`;}
function ibar(g,noLeg){const t=g.ppl.length||1,seg=[['integrado',icount(g,'integrado')],['andamento',icount(g,'andamento')],['aceito',icount(g,'aceito')],['pendente',icount(g,'pendente')]];
 return `<div class="ibar">${seg.map(s=>s[1]?`<i style="flex-grow:${s[1]};background:${s[0]==='andamento'?'var(--seq2)':IST[s[0]][1]}" title="${IST[s[0]][0]}: ${s[1]}"></i>`:'').join('')}</div>${noLeg?`<div class="ileg"><span><i style="background:var(--seq2)"></i>Em etapas <b>${icount(g,'andamento')}</b></span><span class="soft">· ${iprog(g)}% concluído</span></div>`:''}${noLeg?'':`
 <div class="ileg">${seg.filter(s=>s[1]).map(s=>`<span><i style="background:${s[0]==='andamento'?'var(--seq2)':IST[s[0]][1]}"></i>${IST[s[0]][0]} <b>${s[1]}</b></span>`).join('')}</div>`}`;}
function irows(){
 const q=norm(S.iq);const list=INTEGS.filter(g=>(S.ifilter==='todas'||(S.ifilter==='ativa')===g.current)&&(!q||norm(g.n).includes(q)));
 if(!list.length)return `<div class="mempty"><p>Nada encontrado.</p><span>Nenhuma integração corresponde a esses filtros.</span></div>`;
 return `<div class="trow ig thead"><span>Nome</span><span>Período</span><span>Membros</span><span>Integrados</span><span>Progresso</span><span>Status</span><span></span></div>
 ${list.map(g=>{const p=iprog(g);return `<div class="trow ig" tabindex="0" data-a="openInteg" data-v="${g.id}">
  <span class="tn"><b>${esc(g.n)}</b></span><span class="idt">${igShort(g.date)} <span class="soft">a ${igShort(g.close)}</span></span>
  <span class="inum"><b>${g.ppl.length}</b>${g.limit?`<span class="soft">/${g.limit}</span>`:''}<em> membros</em></span><span class="inum"><b>${icount(g,'integrado')}</b><em> integrados</em></span>
  <span class="ipg"><span class="tr"><i style="width:${p}%;${p===100?'background:var(--st-int)':''}"></i></span><b>${p}%</b></span>
  <span class="ts">${iPill(g)}</span><span class="tc">${ic('chevR',16)}</span></div>`;}).join('')}
 <div class="tfoot"><span>Mostrando ${list.length} de ${INTEGS.length}</span></div>`;
}

/* ---------- detail ---------- */
const ITABS=[['det','Detalhes'],['etapas','Etapas'],['membros','Membros']];
function integDetail(){
 const g=ibyId(S.integ);if(!g){S.integ=null;return integList();}
 const t=g.ppl.length;
 return `<nav class="crumb rise"><span class="soft">Pessoas</span>${ic('chevR',13,2)}<button class="lnk back" data-a="backInteg">Integração</button>${ic('chevR',13,2)}<span>${esc(g.n)}</span></nav>
 <header class="card prof rise" style="--d:1">
  <div class="pid"><div class="pn"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1>${esc(g.n)}</h1>${iPill(g)}</div><p>Pedidos de ${dBR(g.date)} a ${dBR(g.close)} · ${t} ${t===1?'membro':'membros'}${g.limit?' de '+g.limit:''}</p></div></div>
  <div class="pact">${igEvBtn(g)}<button class="btn sec" data-a="resend">${ic('mail',15)}Reenviar e-mail</button>${rpBtn('integracao','pessoas')}
   <div style="position:relative"><button class="ibtn" data-a="igMenu" aria-label="Mais ações">${ic('dots',17)}</button><div class="pop" id="igPop" style="right:0;top:calc(100% + 6px)"><button class="pi danger" data-a="delInteg">${ic('x',17)}Excluir integração</button></div></div></div>
  <div class="ikpi">
   <div><b>${t}</b><span>Total</span></div><div><b>${icount(g,'integrado')}</b><span>Integrados</span></div><div><b>${icount(g,'aceito')}</b><span>Aceitos</span></div><div><b>${icount(g,'pendente')}</b><span>Pendentes</span></div>
   <div class="ikbar">${ibar(g,1)}</div>
  </div>
  <div class="ptabs" role="tablist">${ITABS.map(x=>`<button role="tab" class="${S.itab===x[0]?'on':''}" aria-selected="${S.itab===x[0]}" data-a="itab" data-v="${x[0]}">${x[1]}${x[0]==='membros'?`<small>${t}</small>`:x[0]==='etapas'?`<small>${g.steps.length}</small>`:''}</button>`).join('')}<span class="tind"></span></div>
 </header>
 <div id="itabBody" class="rise" style="--d:2">${itabBody(g)}</div>`;
}
function itabBody(g){return ({det:iDet,etapas:iSteps,membros:iMembers})[S.itab](g);}
const ISECS={
 info:{t:'Informações',f:[['n','Nome da integração','text'],['date','Pedidos abrem em','date'],['close','Pedidos fecham em','date'],['limit','Limite de membros','number','Deixe vazio para sem limite']]},
 wa:{t:'Comunicação via WhatsApp',f:[['link','Link do grupo','url'],['resp','Responsável','person'],['contact','Contato do responsável','url']]},
};
function iVal(g,f){const v=g[f[0]];if(f[0]==='date'||f[0]==='close')return v?dLong(v):'';if(f[0]==='time')return v?v.replace(':00','h').replace(/^0/,''):'';if(f[0]==='resp')return v&&byId(v)?byId(v).n:'';if(f[0]==='limit')return v?v+' pessoas':'Sem limite';return v;}
function iDet(g){
 return `<div class="dgrid">${Object.keys(ISECS).map(k=>{const s=ISECS[k],ed=S.iedit===k;return `<section class="card pc sec ${ed?'editing':''}" id="isec-${k}"><div class="sh"><h2>${s.t}</h2>${ed?'':`<button class="btn sec sm" data-a="iEdit" data-v="${k}">${ic('pen',14)}Editar</button>`}</div>
  ${ed?`<form class="fgrid" data-isec="${k}" novalidate>${s.f.map(f=>ifield(g,f)).join('')}<div class="dfoot"><button type="button" class="btn sec" data-a="iCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div></form>`
  :`<dl class="kv grid">${s.f.map(f=>{const v=iVal(g,f);return `<div><dt>${f[1]}</dt><dd>${!v?'<span class="soft">Não informado</span>':(f[2]==='url'?`<span class="cp" data-a="copy" data-v="${esc(v)}" title="Copiar">${esc(v.replace('https://',''))}</span>`:esc(v))}</dd></div>`;}).join('')}</dl>`}</section>`;}).join('')}
  <section class="card pc curc"><div class="curr"><div><h2 style="margin:0;font:600 17px/22px var(--font-display)">Integração atual</h2><p class="who" style="margin:4px 0 0">É para ela que vão os novos pedidos de integração feitos pelo app.</p></div>
   <label class="tog"><input type="checkbox" id="curTog" ${g.current?'checked':''}><span class="sw"></span></label></div></section>
 </div>`;
}
/* Responsável: só quem é do ministério responsável pelo módulo Integração; o atual continua na lista */
function iResps(cur){const mn=MINIS.find(x=>x.n===MODMIN['Integração']),names=mn?mnPpl(mn).map(p=>p.n):[];return MEMBERS.filter(m=>m.tit&&m.ph&&(names.includes(m.n)||m.id===cur));}
function ifield(g,f){const id='if-'+f[0],v=g[f[0]]||'';
 if(f[2]==='person')return `<label class="fld" for="${id}"><span class="fl">${f[1]}</span><span class="selw"><select id="${id}" name="${f[0]}"><option value="">Sem responsável</option>${iResps(v).map(m=>`<option value="${m.id}" ${v===m.id?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></label>`;
 return `<label class="fld ${f[0]==='link'?'wide':''}" for="${id}"><span class="fl">${f[1]}</span><input id="${id}" name="${f[0]}" type="${f[2]}" value="${esc(v)}" ${f[2]==='number'?'min="1" inputmode="numeric" placeholder="Sem limite"':''} ${f[2]==='url'?'placeholder="https://"':''}>${f[3]?`<span class="hint">${f[3]}</span>`:''}<span class="err"></span></label>`;}
function iSteps(g){
 const t=g.ppl.length||1;
 return `<section class="card pc"><div class="sh"><h2>Etapas da integração</h2><button class="btn sec sm" data-a="addStep">${ic('plus',14,2.2)}Nova etapa</button></div>
  ${g.steps.length?`<ol class="steps">${g.steps.map((s,i)=>{const done=g.ppl.filter(p=>p.step>i).length,pct=Math.round(done/t*100);return `<li class="${pct===100?'full':pct>0?'part':''}">
   <span class="sn">${i+1}</span>
   <div class="sb"><div class="st1"><div><b>${esc(s.t)}</b><span class="who">${esc(s.w)}${s.date?' · '+dLong(s.date):''}</span></div>
    <div class="sa"><span class="who"><b>${done}</b> de ${g.ppl.length} concluíram</span><button class="ibtn sm" data-a="delStep" data-v="${i}" aria-label="Excluir etapa" title="Excluir etapa">${ic('x',14)}</button></div></div>
    <span class="tr"><i style="width:${pct}%"></i></span></div></li>`;}).join('')}</ol>`:`<div class="soft-empty"><p>Nenhuma etapa definida.</p><button class="btn pri" data-a="addStep">${ic('plus',14,2.2)}Criar primeira etapa</button></div>`}
 </section>`;
}
function iMembers(g){
 const q=norm(S.imq),ord={pendente:0,aceito:1,andamento:2,integrado:3};const list=g.ppl.filter(p=>(S.imf==='todos'||p.st===S.imf)&&(!q||norm(p.n).includes(q))).sort((a,b)=>ord[a.st]-ord[b.st]||b.step-a.step);
 return `<section class="card mtab"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="imq" placeholder="Buscar pessoa" value="${esc(S.imq)}" autocomplete="off"></label>
  <div class="chips">${[['todos','Todos',g.ppl.length],...Object.keys(IST).map(k=>[k,IST[k][0],icount(g,k)])].map(c=>`<button class="chipf ${S.imf===c[0]?'on':''}" data-a="imf" data-v="${c[0]}">${c[0]!=='todos'?`<i style="background:${c[0]==='andamento'?'var(--seq2)':IST[c[0]][1]}"></i>`:''}${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  ${list.length?`<div class="trow im thead"><span>Pessoa</span><span>Etapa atual</span><span>Status</span><span></span></div>${list.map(p=>`<div class="trow im" id="${p.id}">
   <span class="tn">${pAv(p)}<span><b>${esc(p.n)}</b>${p.prev?` <button type="button" class="chipf" style="min-height:24px;padding:0 8px;margin-left:8px" data-a="igPrev" data-v="${p.id}">Já saiu antes</button>`:''}</span></span>
   <span class="ist">${p.st==='integrado'?'<span class="soft">Concluiu todas</span>':p.step===0?'<span class="soft">Aguardando aceite</span>':`<span class="stepdots">${g.steps.map((s,i)=>`<i class="${i<p.step?'on':''}"></i>`).join('')}</span>${esc((g.steps[p.step]||g.steps[g.steps.length-1]||{t:''}).t)}`}</span>
   <span class="ts"><span class="stp" style="--c:${IST[p.st][1]};--b:${IST[p.st][2]}"><i></i>${IST[p.st][0]}</span></span>
   <span class="iact">${p.st==='pendente'?`<button class="btn pri sm" data-a="acceptP" data-v="${p.id}">Aceitar</button>`:p.st!=='integrado'?`<button class="btn sec sm" data-a="advanceP" data-v="${p.id}">Avançar etapa</button>`:''}<button class="ibtn sm" data-a="removeP" data-v="${p.id}" aria-label="Remover da integração" title="Remover da integração">${ic('x',14)}</button></span></div>`).join('')}`
  :`<div class="mempty"><p>Ninguém por aqui.</p><span>Nenhuma pessoa nesse filtro.</span></div>`}
  <div class="tfoot"><span>${list.length} de ${g.ppl.length} pessoas</span></div></section>`;
}

function integAfter(){
 const iq=$('#iq');if(iq)iq.addEventListener('input',e=>{S.iq=e.target.value;$('#irows').innerHTML=irows();});
 bindIntegTab();requestAnimationFrame(tabInd);
}
function bindIntegTab(){
 const imq=$('#imq');if(imq)imq.addEventListener('input',e=>{S.imq=e.target.value;const pos=e.target.selectionStart;reITab();const n=$('#imq');n.focus();n.setSelectionRange(pos,pos);});
 $$('form[data-isec]').forEach(f=>f.addEventListener('submit',saveISec));
 const rs=$('#if-resp');if(rs)rs.addEventListener('change',()=>{const m=byId(rs.value),c=$('#if-contact');if(m&&c)c.value='https://wa.me/55'+m.ph.replace(/\D/g,'');});
 const ct=$('#curTog');if(ct)ct.addEventListener('change',curToggle);
}
function reITab(){const g=ibyId(S.integ);$('#itabBody').innerHTML=itabBody(g);$$('.ptabs button').forEach(b=>{b.classList.toggle('on',b.dataset.v===S.itab);});tabInd();bindIntegTab();}
function saveISec(e){e.preventDefault();const f=e.target,g=ibyId(S.integ),k=f.dataset.isec,fd=new FormData(f);
 const n=f.querySelector('[name=n]');if(n&&!n.value.trim()){n.closest('.fld').classList.add('bad');n.parentNode.querySelector('.err').textContent='Informe um nome';n.focus();return;}
 const l=f.querySelector('[name=link]');if(l&&l.value&&!/^https:\/\/chat\.whatsapp\.com\//.test(l.value)){l.closest('.fld').classList.add('bad');l.parentNode.querySelector('.err').textContent='Use um link de convite do WhatsApp (chat.whatsapp.com/…)';l.focus();return;}
 const dt=f.querySelector('[name=date]'),cl=f.querySelector('[name=close]');if(dt&&cl&&dt.value&&cl.value&&cl.value<dt.value){cl.closest('.fld').classList.add('bad');cl.parentNode.querySelector('.err').textContent='O fechamento não pode ser antes da abertura';cl.focus();return;}
 const day=g.ev&&eById(g.ev)?eById(g.ev).d:'';if(cl&&day&&cl.value>=day){cl.closest('.fld').classList.add('bad');cl.parentNode.querySelector('.err').textContent=`As inscrições têm que fechar antes do dia da integração (${dBR(day)})`;cl.focus();return;}
 const b=f.querySelector('button[type=submit]');b.classList.add('busy');
 setTimeout(()=>{ISECS[k].f.forEach(x=>{if(fd.has(x[0]))g[x[0]]=fd.get(x[0]);});S.iedit=null;render();toast(`${ISECS[k].t} atualizadas`);},800);}
function curToggle(e){const g=ibyId(S.integ),on=e.target.checked,other=INTEGS.find(x=>x.current&&x!==g);
 if(!on){e.target.checked=true;toast('Para encerrar, use "Encerrar integração" no card da integração atual');return;}
 e.target.checked=false;
 openDlg(`${dlgHead(`Tornar ${g.n} a integração atual?`,other?`<b>${esc(other.n)}</b> deixará de ser a atual e não receberá novos pedidos. As pessoas que já estão nela continuam no fluxo.`:'Novos pedidos de integração passarão a entrar nela.')}<div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" data-a="doCurrent">Tornar atual</button></div>`,'sm');}

/* ---------- evento do dia da integração (tipo "Integração" na Agenda, não público) ----------
   Quem foi aceito entra como inscrito do evento; a lista é lida da integração (aceitar, remover e chamar da fila refletem sozinhos). */
const igIn=g=>g.ppl.filter(p=>p.st!=='pendente');
const igiCount=e=>{const g=ibyId(e.ig);return g?igIn(g).length:0;};
const igEvBtn=g=>g.ev&&eById(g.ev)?`<button class="btn sec" data-a="igEvOpen" data-v="${g.id}">${ic('calendar',15)}Ver evento</button>`:`<button class="btn sec" data-a="igDay">${ic('calendar',15)}Informar o dia</button>`;
function igiTab(e){
 const g=ibyId(e.ig);if(!g)return '<section class="card pc"><div class="soft-empty"><p>Integração não encontrada.</p></div></section>';
 const l=igIn(g);
 return `<section class="card mtab"><div class="tbar"><span class="who" style="margin-right:auto"><b style="color:var(--ink)">${l.length}</b> ${l.length===1?'inscrito':'inscritos'} · gerenciados pela Integração</span><button class="btn sec sm" data-a="igGoto" data-v="${g.id}">${ic('users',14)}Abrir integração</button></div>
  ${l.length?`<div class="trow im thead"><span>Pessoa</span><span></span><span>Situação na integração</span><span></span></div>${l.map(p=>`<div class="trow im"><span class="tn">${pAv(p)}<span><b>${esc(p.n)}</b></span></span><span></span><span class="ts"><span class="stp" style="--c:${IST[p.st][1]};--b:${IST[p.st][2]}"><i></i>${IST[p.st][0]}</span></span><span></span></div>`).join('')}`:`<div class="mempty"><p>Ninguém aceito ainda.</p><span>Quem for aceito na integração entra aqui sozinho.</span></div>`}
  <div class="tfoot"><span>Quem é aceito entra como inscrito; quem é removido sai. Para mudar a lista, use a Integração.</span></div></section>`;
}
/* "Nova integração" (e "Informar o dia", só o passo Dia e local): passo a passo e componentes do Novo evento; horário e local vêm de screens-agenda.js */
function igDayEvent(g,F){const t='Integração '+g.n,ev=EV({kind:'evento',t,type:'Integração',d:F.start,time:hm(F.f),end:F.to,place:evPlaceOf(F),rooms:F.rooms.slice(),min:'Integração',ig:g.id});EVTS.push(ev);g.ev=ev.id;
 F.rooms.forEach(id=>RESERVAS.push(Object.assign(RV(id,F.start,F.f,F.to,+g.limit||0,'Evento · Integração',t),{ev:ev.id})));return ev;}
function igWizard(g){
 const cur=INTEGS.find(x=>x.current);
 const F=Object.assign(qdInit({f:'08:00',to:'13:00'}),{n:'Outubro/2026',resp:'',contact:'',link:'',date:'2026-10-16',close:'2026-10-31',limit:INTR.max||'',cur:true,rooms:[],other:false,addr:''});
 const steps=g?[['day','Dia e local']]:[['about','Sobre'],['req','Pedidos'],['day','Dia e local'],['rev','Revisão']];
 let i=0,reach=0;
 const HINT={about:'Nome, responsável e grupo',req:'Quando a integração recebe pedidos',day:'Quando e onde a integração acontece',rev:'Confira antes de salvar'};
 const body=k=>{
  if(k==='about')return `<div class="evs-g">
   <label class="fld wide"><span class="fl">Nome da integração</span><input data-k="n" value="${esc(F.n)}" autocomplete="off"><span class="err"></span></label>
   <label class="fld"><span class="fl">Responsável</span><span class="selw"><select data-k="resp"><option value="">Sem responsável</option>${iResps(F.resp).map(m=>`<option value="${m.id}" ${F.resp===m.id?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></label>
   <label class="fld"><span class="fl">Contato</span><input data-k="contact" type="url" value="${esc(F.contact)}" placeholder="Preenchido pelo responsável"></label>
   <label class="fld wide"><span class="fl">Link do grupo <small>opcional</small></span><input data-k="link" type="url" value="${esc(F.link)}" placeholder="https://chat.whatsapp.com/…"><span class="err"></span></label></div>`;
  if(k==='req')return `<div class="evs-g">
   <label class="fld"><span class="fl">Pedidos abrem em</span><input data-k="date" type="date" value="${F.date}"><span class="err"></span></label>
   <label class="fld"><span class="fl">Pedidos fecham em</span><input data-k="close" type="date" value="${F.close}"><span class="err"></span></label>
   <label class="fld wide"><span class="fl">Limite de membros <small>opcional</small></span><input data-k="limit" type="number" min="1" inputmode="numeric" placeholder="Sem limite" value="${esc(F.limit)}"></label>
   <label class="tog wide"><input type="checkbox" data-cur ${F.cur?'checked':''}><span class="sw"></span><span><b>Definir como integração atual</b><small>${cur?`${esc(cur.n)} deixará de receber novos pedidos`:'Novos pedidos entram nesta integração'}</small></span></label></div>`;
  if(k==='day')return `${qdBlock(F,{noFreq:true,min:[EVTODAY,igAdd(g?g.close:F.close||EVTODAY,1)].sort()[1],time:evTimeRow(F)})}${evWhereHtml(F)}`;
  const m=byId(F.resp);
  return `${F.rooms.length?`<div class="sx-note sm" style="--c:var(--st-int)">${ic('check',13,2.4)}<span><small>A reserva das salas é criada em Espaços.</small></span></div>`:''}<div class="evrv"><p class="fl">Revisão</p>
   ${[['Nome',esc(F.n),'about'],['Responsável',m?esc(m.n):'Sem responsável','about'],['Grupo',F.link?esc(F.link.replace('https://','')):'Não informado','about'],['Pedidos',`${dBR(F.date)} a ${dBR(F.close)}${F.limit?' · até '+esc(F.limit)+' pessoas':' · sem limite'}${F.cur?' · integração atual':''}`,'req'],['Dia',esc(evRecTxt(F,false)),'day'],['Local',esc(evPlaceOf(F)),'day']].map(([l,v,go])=>`<div class="evrv-r"><span>${l}</span><b>${v}</b><button type="button" class="lnk" data-jump="${go}">Editar</button></div>`).join('')}</div>`;};
 openDlg(`<div id="igW"></div>`,'lg evs');
 const W=$('#igW');
 const draw=()=>{const k=steps[i][0],last=i===steps.length-1;
  W.innerHTML=`${dlgHead(g?'Informar o dia':'Nova integração',g?esc(g.n):HINT[k])}
   ${g?'':`<div class="evs-steps">${steps.map(([,l],n)=>`<button type="button" class="evs-st ${n<i?'done':''} ${n===i?'on':''}" data-go="${n}" ${n>reach?'disabled':''}><span>${n<i?ic('check',11,3):n+1}</span><em>${l}</em></button>`).join('<i class="evs-ln"></i>')}</div>`}
   <div class="evs-body">${body(k)}</div>
   <div class="dfoot evs-foot"><button type="button" class="btn sec" ${i?'data-back':'data-a="closeDlg"'}>${i?ic('chevL',14,2)+'Voltar':'Cancelar'}</button><button type="button" class="btn pri" data-next>${last?(g?'Salvar':'Criar integração'):'Continuar'+ic('arrowR',14,2)}</button></div>`;};
 /* devolve [campo, mensagem] do primeiro problema do passo, ou null */
 const check=k=>{
  if(k==='about'){const n=F.n.trim();if(!n)return ['[data-k=n]','Informe um nome'];if(INTEGS.some(x=>norm(x.n)===norm(n)))return ['[data-k=n]','Já existe uma integração com esse nome'];if(F.link&&!/^https:\/\/chat\.whatsapp\.com\//.test(F.link))return ['[data-k=link]','Use um link de convite do WhatsApp'];}
  if(k==='req'){if(!F.date)return ['[data-k=date]','Escolha a data de abertura'];if(!F.close)return ['[data-k=close]','Escolha a data de fechamento'];if(F.close<F.date)return ['[data-k=close]','O fechamento não pode ser antes da abertura'];}
  if(k==='day'){if(!F.start)return ['[data-k=start]','Escolha a data'];if(F.start<EVTODAY)return ['[data-k=start]','A data não pode ser anterior a hoje'];const cl=g?g.close:F.close;if(F.start<=cl)return ['[data-k=start]',`Escolha uma data depois do fim das inscrições (${dBR(cl)})`];if(!F.f||!F.to||mm(F.to)<=mm(F.f))return ['[data-k=to]','Termina antes de começar'];
   if(!F.rooms.length&&!F.other)return ['','Escolha onde vai ser'];if(F.other&&!F.addr.trim())return ['[data-k=addr]','Informe o endereço'];if(F.rooms.some(id=>evRoomSt2(slById(id),F).k==='bad'))return ['.evf-sum',''];}
  return null;};
 const show=([sel,msg])=>{if(!sel)return toast(msg);const el=W.querySelector(sel);if(!el)return;if(sel==='.evf-sum'){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk');return;}const fl=el.closest('.fld');fl.classList.add('bad');const er=fl.querySelector('.err');if(er)er.textContent=msg;el.focus();};
 const save=bt=>{bt.classList.add('busy');setTimeout(()=>{
  if(g){igDayEvent(g,F);closeDlg();render();toast(`Dia informado: ${dBR(F.start)}`);return;}
  const n=F.n.trim(),ng=mkInteg(n,F.date,F.f,0,0,{close:F.close,aceitos:0,pend:0,link:F.link,resp:F.resp,contact:F.contact,limit:F.limit});if(F.cur){INTEGS.forEach(x=>x.current=false);ng.current=true;}INTEGS.unshift(ng);igDayEvent(ng,F);
  let called=0;const waiting=IGFILA.length;if(ng.current&&waiting&&INTR.aceite==='auto')called=igCallIds(IGFILA.map(x=>x.id));closeDlg();S.active='integracao';S.evt=null;S.integ=ng.id;S.itab='det';render();window.scrollTo({top:0});
  toast(`${n} criada${ng.current?' e definida como atual':''}.${waiting?(called?` ${called} ${called===1?'pessoa foi chamada':'pessoas foram chamadas'} da fila (aceite automático).`:ng.current?` ${waiting} ${waiting===1?'pessoa espera':'pessoas esperam'} na fila: chame em Fila de espera.`:''):''}`);},700);};
 W.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.go!=null){i=+t.dataset.go;draw();return;}
  if(t.dataset.jump){i=steps.findIndex(x=>x[0]===t.dataset.jump);draw();return;}
  if(t.hasAttribute('data-back')){i--;draw();return;}
  if(t.hasAttribute('data-next')){const r=check(steps[i][0]);if(r)return show(r);
   if(i<steps.length-1){i++;reach=Math.max(reach,i);draw();W.closest('.dlg').scrollTop=0;return;}
   const bad=steps.findIndex(x=>check(x[0]));if(bad>=0){i=bad;draw();return show(check(steps[bad][0]));}
   save(t);}});
 W.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.room){F.rooms=t.checked?[...F.rooms,t.dataset.room]:F.rooms.filter(x=>x!==t.dataset.room);draw();return;}
  if(t.hasAttribute('data-other')){F.other=t.checked;draw();return;}
  if(t.hasAttribute('data-cur')){F.cur=t.checked;return;}
  const k=t.dataset.k;if(!k)return;
  if(k==='f'&&F.f&&F.to){const dur=mm(F.to)-mm(F.f);F.f=t.value;if(dur>0&&t.value)F.to=tt(Math.min(1439,mm(t.value)+dur));}else F[k]=t.value;
  if(k==='resp'){const m=byId(t.value);F.contact=m?'https://wa.me/55'+m.ph.replace(/\D/g,''):'';W.querySelector('[data-k=contact]').value=F.contact;}
  if(['start','f','to'].includes(k))draw();});
 W.addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k)return;F[k]=t.value;t.closest('.fld')?.classList.remove('bad');
  if(k==='addr'){const s2=W.querySelector('#evSum2');if(s2)s2.innerHTML=evWhereSum(F);}});
 draw();setTimeout(()=>W.querySelector('[data-k=n]')?.focus(),80);
}
const IA={
 igDay:()=>{const g=ibyId(S.integ);if(g&&!(g.ev&&eById(g.ev)))igWizard(g);},
 igEvOpen:v=>{const g=ibyId(v),e=g&&eById(g.ev);if(!e)return;S.evFrom='calendario';S.evt=e.id;S.etab='det';S.active='calendario';render();window.scrollTo({top:0});},
 igGoto:v=>{S.active='integracao';S.integ=v;S.itab='membros';S.evt=null;render();window.scrollTo({top:0});},
 igFamT:v=>{S.igFamT=v;render();},
 igFamVer:v=>{const p=IGFAM.find(x=>x.id===v);if(!p||!p.ch)return;sxDlg('Alteração dos dados de '+esc(p.n),esc(p.rel)+' · pedido de '+esc(p.q)+' · '+dBR(p.d),`<div style="display:grid;grid-template-columns:minmax(110px,.8fr) 1fr 1fr;gap:8px 16px;font-size:13px"><span class="soft">Campo</span><span class="soft">Valor atual</span><span class="soft">Valor proposto</span>${p.ch.map(c=>`<b>${esc(c[0])}</b><span>${esc(c[1])}</span><span style="color:var(--brand-text);font-weight:600">${esc(c[2])}</span>`).join('')}</div><p class="hint">Aprovar ou recusar vale para o pedido inteiro. Se tiver dúvida, fale com ${esc(p.q)} pelo contato do cadastro antes de decidir; a conversa não fica guardada no pedido.</p>`,`<button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn sec" data-a="igFamNo" data-v="${p.id}">Recusar</button><button type="button" class="btn pri" data-a="igFamOk" data-v="${p.id}">Aprovar</button>`);},
 igFamOk:v=>{closeDlg();toast('Pedido aprovado (demonstração)');},igFamNo:v=>{const p=IGFAM.find(x=>x.id===v);sxDlg('Recusar pedido',esc(p.n)+' · '+({vinculo:'vínculo',remocao:'remoção',alteracao:'alteração'}[p.k])+' pedido por '+esc(p.q),sxF('Motivo','<input name="w" maxlength="200" placeholder="Ex.: não conseguimos confirmar o parentesco" autocomplete="off">','O motivo fica registrado no pedido.'),sxOk('Recusar pedido'));const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);if(!f.w.value.trim())return sxErr(f,'w','Informe o motivo');closeDlg();toast('Pedido recusado (demonstração)');};},
 iexpMenu:()=>{const p=$('#iexpPop');closePops(p);p.classList.toggle('open');},
 igMenu:()=>{const p=$('#igPop');closePops(p);p.classList.toggle('open');},
 ifilter:v=>{S.ifilter=v;$$('.chipf[data-a=ifilter]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#irows').innerHTML=irows();},
 openInteg:v=>{S.integ=v;S.itab='det';S.iedit=null;S.imq='';S.imf='todos';render();window.scrollTo({top:0});},
 endInteg:v=>{const g=ibyId(v);if(!g||!g.current)return;confirmDel({title:`Encerrar ${esc(g.n)}?`,body:'Ela deixa de ser a integração atual e não recebe novos pedidos nem chamadas da fila. Quem já está nela continua o processo.',label:'Encerrar integração',onConfirm:()=>{g.current=false;render();toast(`${g.n} encerrada`);}});},
 backInteg:()=>{S.integ=null;render();},
 itab:v=>{S.itab=v;S.iedit=null;reITab();},
 iEdit:v=>{S.iedit=v;reITab();$(`#isec-${v} input`)?.focus();},
 iCancel:()=>{S.iedit=null;reITab();},
 imf:v=>{S.imf=v;reITab();},
 resend:(v,b)=>busy(b,1000,'E-mail reenviado',()=>loteRun({titulo:'Reenviar e-mails',items:ibyId(S.integ).ppl.filter(p=>p.st==='pendente'||p.st==='aceito'),nome:p=>p.n,apply:()=>{},done:n=>`E-mail reenviado para ${n} ${n===1?'pessoa':'pessoas'} com etapas em aberto`})),
 doCurrent:(v,b)=>{b.classList.add('busy');setTimeout(()=>{const g=ibyId(S.integ);INTEGS.forEach(x=>x.current=false);g.current=true;closeDlg();render();toast(`${g.n} agora é a integração atual`);},700);},
 igPrev:v=>{const p=INTEGS.flatMap(g=>g.ppl).find(x=>x.id===v);if(!p||!p.prev)return;openDlg(`${dlgHead('Já saiu da igreja antes',esc(p.n))}
  <p class="sx-kv"><span>Situação</span><b>${p.prev.s}</b></p><p class="sx-kv"><span>Em</span><b>${dBR(p.prev.d)}</b></p><p class="sx-kv"><span>Motivo</span><b>${esc(p.prev.r)}</b></p>
  <p class="who" style="margin:10px 0 0">Quem decide se aceita é a equipe de integração. Para saber mais, converse com os pastores.</p>
  <div class="dfoot"><button class="btn sec" data-a="closeDlg">Fechar</button></div>`,'sm');},
 acceptP:v=>{const g=ibyId(S.integ),p=g.ppl.find(x=>x.id===v);p.st='aceito';p.step=1;render();toast(`${p.n.split(' ')[0]} aceito(a) na integração`);},
 advanceP:v=>{const g=ibyId(S.integ),p=g.ppl.find(x=>x.id===v);p.step++;if(p.st==='aceito')p.st='andamento';let au='';if(p.step>=g.steps.length){p.st='integrado';p.step=g.steps.length;const mm=MEMBERS.find(x=>x.n===p.n);if(mm){const was=mm.st;mm.st='integrado';if(was!=='integrado')au=sxIntegrated(mm);}}render();toast(p.st==='integrado'?`${p.n.split(' ')[0]} concluiu a integração`+(au?'. '+au:''):`${p.n.split(' ')[0]} avançou para ${g.steps[p.step].t}`);},
 removeP:v=>{const g=ibyId(S.integ),i=g.ppl.findIndex(x=>x.id===v),p=g.ppl[i];
  confirmDel({title:`Remover ${p.n.split(' ')[0]} desta integração?`,body:'A pessoa sai do fluxo e das estatísticas desta integração. O cadastro de membro não é apagado.',label:'Remover',onConfirm:()=>{g.ppl.splice(i,1);render();toast(`${p.n.split(' ')[0]} removido(a)`,()=>{g.ppl.splice(i,0,p);render();});}});},
 delStep:v=>{const g=ibyId(S.integ),i=+v,s=g.steps[i];
  confirmDel({title:`Excluir a etapa “${s.t}”?`,body:'O progresso das pessoas nesta etapa será perdido. As demais etapas são renumeradas.',label:'Excluir etapa',onConfirm:()=>{g.steps.splice(i,1);render();toast(`Etapa “${s.t}” excluída`,()=>{g.steps.splice(i,0,s);render();});}});},
 delInteg:()=>{closePops();const g=ibyId(S.integ);
  confirmDel({title:`Excluir ${g.n}?`,body:`As ${g.ppl.length} pessoas vinculadas perdem o histórico desta integração. Esta ação não pode ser desfeita.`,label:'Excluir integração',typed:g.n,onConfirm:()=>{INTEGS.splice(INTEGS.indexOf(g),1);if(g.current&&INTEGS[0])INTEGS[0].current=true;S.integ=null;render();toast(`${g.n} excluída`);}});},
 addStep:()=>{openDlg(`${dlgHead('Nova etapa','Aparece no fim do fluxo desta integração.')}<form class="fgrid one" id="stF" novalidate>
   <label class="fld"><span class="fl">Nome da etapa</span><input name="t" placeholder="Ex.: Entrevista pastoral" autocomplete="off"><span class="err"></span></label>
   <label class="fld"><span class="fl">Local ou formato <small>opcional</small></span><input name="w" placeholder="Ex.: Sala 2 · 30 min" autocomplete="off"></label>
   <label class="fld"><span class="fl">Data <small>opcional</small></span><input name="date" type="date"></label>
   <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Criar etapa</button></div></form>`,'sm');
  $('#stF').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.target),t=fd.get('t').trim();if(!t){const i=e.target.querySelector('[name=t]');i.closest('.fld').classList.add('bad');i.nextElementSibling.textContent='Dê um nome à etapa';i.focus();return;}
   const b=e.target.querySelector('[type=submit]');b.classList.add('busy');setTimeout(()=>{const g=ibyId(S.integ);g.steps.push({id:g.id+'s'+Date.now(),t,w:fd.get('w')||'—',date:fd.get('date')});closeDlg();render();toast(`Etapa “${t}” criada`);},600);});},
 addInteg:()=>igWizard(),
};

