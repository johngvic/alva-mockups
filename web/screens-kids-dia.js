/* ================= Kids · Dia do culto e Crianças (KID-WEB §10; KID-UC-18 a 29) ================= */
/* Telas novas, sem protótipo anterior: o dia do culto (salas ao vivo, balcão, entrada e entrega) e a visão Crianças
   (lista, a conferir, pedidos de responsável, contatos e a ficha). Estado em memória em S.kd; todos os nomes começam com "kd".
   Quem opera (Editar ou voluntário escalado) usa o balcão e a sala; ficha, entrega sem código, reimprimir a etiqueta do responsável,
   trocar código, culto extra e histórico são de Editar; bloquear, de Administrar. "Protótipo: ver como voluntário" mostra o recorte. */

/* ---------- menu e rota ---------- */
(()=>{const k=NAV.find(x=>x[0]==='Geral')[1].find(x=>x[0]==='kids');k[3].splice(1,0,['kdia','Dia do culto'],['kcriancas','Crianças'],['kvisit','Visitantes']);})();
Object.assign(I,{
 qr:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2h-2zM19 15h2M15 19h2v2M19 19h2v2h-2"/>',
 printer:'<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>'
});
Object.assign(S,{kdAge:'',kdSim:false,kdVol:false,kdSala:null,kdKid:null,kdKeep:false,kdF:'todas',kdCF:'todas',kdCT:'cri',kdQ:'',kdVQ:'',kdPrinter:'Recepção do Kids e eventos'});
const kdPage=id=>{if(!S.kdKeep){S.kdSala=null;S.kdKid=null;}S.kdKeep=false;return id==='kvisit'?kdVisitantes():id==='kdia'?(S.kdSala?kdSalaPage():kdDia()):(S.kdKid?kdFicha():kdCriancas());};
{const _n=A.nav;A.nav=function(v){S.kTu=null;S.kPres=null;return _n.apply(this,arguments);};}
{const _r=render;render=function(){_r.apply(this,arguments);if(S.active==='kturmas'&&S.kTu&&!S.kPres)requestAnimationFrame(tabInd);};}
{const _ph=placeholder;placeholder=id=>id==='kdia'||id==='kcriancas'||id==='kvisit'?kdPage(id):_ph(id);}
const kdRe=top=>{S.kdKeep=true;const y=window.scrollY;render();window.scrollTo(0,top?0:y);};

/* ---------- dados de exemplo ---------- */
const KD_KIDS=[
 ['Alice Lima',2,'t1',{al:'Amendoim',cu:'Usa protetor solar antes do parquinho.'},[['Marina Lima','mãe','ativo'],['Paulo Lima','pai','ativo'],['Rosa Lima','avó','pedido']]],
 ['Bento Moura',1,'t1',{at:'Autismo leve: evitar barulho alto'},[['Fernanda Moura','mãe','ativo']]],
 ['Cecília Rocha',2,'t1',{},[['Daniela Rocha','mãe','ativo']]],
 ['Davi Souza',4,'t2',{},[['Mônica Souza','mãe','ativo']],1],
 ['Elisa Prado',3,'t2',{al:'Lactose'},[['Juliana Prado','mãe','ativo'],['Carlos Prado','tio','bloqueado']]],
 ['Felipe Andrade',4,'t2',{},[['Felipe Andrade Sr.','pai','ativo']]],
 ['Gabriel Costa',5,'t3',{},[['Marina Costa','mãe','ativo'],['Rafael Costa','pai','pedido']]],
 ['Helena Duarte',6,'t3',{},[['Helena Duarte Sr.','mãe','ativo']],1],
 ['Isaque Nunes',8,'t4',{},[['Carla Nunes','mãe','ativo']]],
 ['Júlia Reis',7,'t4',{at:'TDAH'},[['Bruno Reis','pai','ativo']]],
 ['Laura Mendes',9,'t4',{},[['Carlos Mendes','pai','ativo']]]
];
const kdInit=()=>{if(S.kd)return S.kd;let n=0;const id=p=>p+(++n);
 const kids=KD_KIDS.map(([nm,age,turma,c,g,rev],i)=>({id:id('kc'),n:nm,age,turma,al:c.al||'',at:c.at||'',cu:c.cu||'',review:!!rev,never:i===10,
  guard:g.map(([gn,rel,st],j)=>({id:id('kg'),n:gn,rel,st,em:gn.normalize('NFD').replace(/[^\w ]/g,'').toLowerCase().split(' ').filter(x=>x!=='sr').join('.')+'@email.com',ph:`(11) 9${String(8100+i*37+j*11).slice(0,4)}-${String(2000+i*113+j*7).slice(0,4)}`})),
  notes:i===0?[{id:id('kn'),t:'Só a mãe ou o pai retiram.',by:'Marina Costa',d:'2026-11-30'}]:[],inc:i===4?[{id:id('ki'),r:'Queda',t:'Caiu no parquinho, sem machucado. Mãe avisada na saída.',by:'Marina Costa',d:'2026-11-23'}]:[],
  hist:i===10?[]:['2026-09-27','2026-09-20','2026-09-13'].slice(0,1+i%3)}));
 const act=SALAS.filter(s=>s.active);
 const sess=act.map((s,i)=>({id:id('ks'),sala:s.id,turmas:[s.turma],cap:s.cap,team:kTeamOf(s)?s.team.n:'',st:'open'}));
 const sessOf=t=>sess.find(x=>x.turmas.includes(t));
 const st=['in','in','wait','in','in','wait','in','in','in','left','in'];
 const codes=['K7P2QX','M3RT8A','B9WQ2C','LN4D7E','TF2K9H','PZ8C1A','HD6V3M','QN5J2R','RX7B4T','CM2L8K','JW3F6N'];
 const ci=kids.filter((k,i)=>!k.never).map((k,i)=>({id:id('kk'),kid:k.id,sess:(sessOf(k.turma)||sess[0]).id,st:st[i],code:codes[i],guard:k.guard[0].id,at:'09:'+String(40+i).padStart(2,'0'),out:st[i]==='left'?'11:05':'',printed:i!==3&&i!==6}));
 const walk=[{id:id('kw'),n:'Lucas (sem cadastro)',age:5,turma:'t3',al:'',at:'',cu:'',review:false,never:false,walk:true,guard:[],notes:[],inc:[],hist:[]}],s3=sessOf('t3')||sess[0];
 ci.push({id:id('kk'),kid:walk[0].id,sess:s3.id,st:'in',code:'WK4R2P',guard:'',at:'09:55',out:'',printed:true});
 S.kd={kids,walk,sess,ci,extra:null,seq:n,calls:{}};kdVisSeed();return S.kd;};
/* criança visitante: é um aluno do Kids como os outros (turma pela idade, check-in e presença), marcado com vis; o cadastro
   da pessoa e do responsável é o de visitante (screens-visitantes.js), o mesmo da Casa e do Projeto social */
const kdVisTag='<em class="tag">Visitante</em>';
const kdTurmaDe=a=>TURMAS.find(t=>a>=t.min&&a<=t.max);
function kdVisAdd(ref,hist){
 const D=S.kd,v=psoVisBy(ref),r=psoPes(v.resp.ref),a=age(v.nasc),t=kdTurmaDe(a);
 const k={id:'kc'+(++D.seq),ref,vis:true,n:v.n,nasc:v.nasc,age:a,turma:t?t.id:'',al:'',at:'',cu:'',review:false,never:false,notes:[],inc:[],hist,
  guard:[{id:'kg'+(++D.seq),n:r.n,rel:v.resp.rel.toLowerCase(),st:'ativo',em:(r.em||r.e||'').toLowerCase(),ph:r.ph||''}]};
 D.kids.push(k);return k;}
/* exemplos: o Davi, que já visita a Casa Norte, e uma família que só visita o Kids */
function kdVisSeed(){
 const davi=PSO_VIS.find(v=>v.n==='Davi Matos');if(davi)kdVisAdd(davi.id,['2026-09-20','2026-09-27']);
 const mae=psoVisNovo({n:'Renata Vieira',ph:'(11) 98432-7710',em:'renata.vieira@exemplo.com',nasc:'1990-06-12',orig:'Kids'});
 [['Theo Vieira','2021-05-14',['2026-09-27']],['Lia Vieira','2024-02-20',[]]].forEach(([n,nasc,hist])=>{const c=psoVisNovo({n,nasc,resp:{ref:mae.id,rel:'Mãe'},orig:'Kids'});psoLigar(c.id,mae.id,'Pai/Mãe');kdVisAdd(c.id,hist);});
}
const kdKid=id=>kdInit().kids.find(k=>k.id===id)||kdInit().walk.find(k=>k.id===id);
const kdSess=id=>kdInit().sess.find(s=>s.id===id);
const kdSalaN=s=>{const x=sById(s.sala);return x?x.n:'Sala';};
const kdIn=s=>kdInit().ci.filter(c=>c.sess===s.id&&c.st==='in');
const kdWait=s=>kdInit().ci.filter(c=>c.sess===s.id&&c.st==='wait');
const kdAge=n=>n===1?'1 ano':n+' anos';
const kdObs=k=>k.notes&&k.notes[0]?`<span class="kd-obs">${ic('info',12,2)}${esc(k.notes[0].t)}</span>`:'';
const kdAlerts=k=>(k.al?`<em class="tag kd-al" title="${esc(k.al)}">Alergia</em>`:'')+(k.at?`<em class="tag kd-at" title="${esc(k.at)}">Atípico</em>`:'');
const kdTurmaChip=(tid,i)=>{const t=tById(tid);return t?`<span class="kd-tu" style="background:var(--tone-${kTone(i)});color:var(--tone-${kTone(i)}-ink)">${esc(t.n)} · ${faixa(t)}</span>`:'';};
const kdNow=()=>{const e=kOcc(kSundayOf(NOWD))[0];return e?`${['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][new Date(e.d+'T12:00').getDay()]}, ${dBR(e.d).slice(0,5)} · Culto Kids das ${esc(e.time)} · salas abertas às 8h`:'Hoje';};
const kdChip=(a,v,l,n,on)=>`<button role="tab" class="chipf ${on?'on':''}" data-a="${a}" data-v="${v}" aria-selected="${on}">${l}${n!=null?`<small>${n}</small>`:''}</button>`;
const kdRow=(av,main,sub,end,attr)=>`<div class="kz-row kd-r" ${attr||''}>${av}<span class="kz-tx2"><b>${main}</b><small>${sub}</small></span>${end||''}</div>`;

/* ---------- Dia do culto ---------- */
const kdHeadAct=()=>S.kdVol?'':`<button class="btn sec" data-a="kdHist">${ic('calendar',15)}Histórico</button><button class="btn sec" data-a="kdExtra">${ic('plus',15,2.2)}Culto extra</button>`;
/* sem culto hoje (nenhuma sala aberta): a tela diz quando é o próximo e mostra os últimos; abrir antes da hora só vale no próprio dia */
const KD_WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const kdDayTxt=iso=>`${KD_WD[new Date(iso+'T12:00').getDay()]}, ${dBR(iso).slice(0,5)}`;
function kdSemCulto(){
 const nx=EVTS.filter(e=>kIsKidsEv(e)&&e.d>=NOWD).sort(kCmpEv)[0];
 return kHead('Dia do culto',`${kdDayTxt(NOWD)} · nenhum Culto Kids hoje`,kdHeadAct())
 +`<section class="card kd-none rise" style="--d:1"><span class="htile" style="--s:52px;background:var(--brand-soft);color:var(--brand-text)">${ic('door',24)}</span>
  <h2>Nenhum culto hoje</h2>
  ${nx?`<p>O próximo é <b>${kdDayTxt(nx.d).toLowerCase()}, Culto Kids das ${esc(nx.time)}</b>. As salas abrem sozinhas 2 horas antes, e aí o balcão e as salas aparecem aqui.${nx.d===NOWD?' Precisa antes? Abra agora.':''}</p>
  <div class="kd-nact">${nx.d===NOWD?`<button class="btn pri" data-a="kdAbrir">${ic('door',15)}Abrir agora</button>`:''}<button class="btn sec" data-a="nav" data-v="kplano">${ic('book',15)}Ver o planejamento</button><button class="btn sec" data-a="nav" data-v="kescalas">${ic('calendar',15)}Ver a escala</button></div>`
  :`<p>Não há Culto Kids agendado. Crie um na Agenda; ele reserva as salas e abre o planejamento.</p><div class="kd-nact"><button class="btn pri" data-a="kCultoNew">${ic('plus',15,2.2)}Novo culto Kids</button></div>`}
  <button class="lnk kd-sim" data-a="kdSim">Protótipo: ver como num domingo com culto</button></section>`;
}
function kdDia(){
 if(!S.kdSim)return kdSemCulto();
 const D=kdInit(),open=D.sess.filter(s=>s.st==='open'),inn=D.ci.filter(c=>c.st==='in').length,wait=D.ci.filter(c=>c.st==='wait').length,
  vag=open.reduce((a,s)=>a+Math.max(0,s.cap-kdIn(s).length-kdWait(s).length),0),np=D.ci.filter(c=>!c.printed&&c.st!=='left').length;
 return kHead('Dia do culto',kdNow(),kdHeadAct())+`<button class="lnk kd-sim" data-a="kdSim">Protótipo: voltar para hoje, sem culto</button> <button class="lnk kd-sim" data-a="kdVol">${S.kdVol?'Protótipo: voltar à coordenação':'Protótipo: ver como voluntário escalado'}</button>`
 +sxKpis([['Na sala',inn,`em ${open.length} ${open.length===1?'sala aberta':'salas abertas'}`],['Aguardando entrada',wait,'fizeram check-in, ainda na porta'],['Vagas',vag,'somando as salas abertas'],['Não imprimiu',np,np?'imprima pela lista da sala':'todas as etiquetas saíram',np?'var(--st-sol)':'']])
 +`<section class="card kd-panel rise" style="--d:2"><div class="tbar kd-desk"><label class="sbox kd-code">${ic('qr',17)}<input id="kdCode" placeholder="Aponte o leitor para o QR ou digite o código (ex.: K7P2QX)" autocomplete="off" aria-label="Código da etiqueta ou do app" aria-describedby="kdCodeErr"></label>
  <span class="kd-sep"></span>
  <button class="btn pri" data-a="kdBalcao">${ic('userplus',15)}Check-in no balcão</button>
  <button class="btn sec" data-a="kdPrinter" title="Print Agent das etiquetas">${ic('printer',15)}${esc(S.kdPrinter||'Sem Print Agent')}</button><p class="kd-err" id="kdCodeErr" role="alert" hidden></p></div>
 <div class="kd-rooms">${D.sess.map((s,i)=>{const n=kdIn(s).length,w=kdWait(s).length,p=Math.min(100,Math.round((n+w)/s.cap*100)),full=n+w>=s.cap,t=tById(s.turmas[0]),a=t?kAulaOn(t,kSundayOf(NOWD)):null;
  return s.st==='open'?`<article class="kd-room" tabindex="0" data-a="kdOpenSala" data-v="${s.id}">
   <div class="kd-rh"><b>${esc(kdSalaN(s))}</b><div style="position:relative"><button class="ibtn sm" data-a="kdMenu" data-v="${s.id}" aria-label="Ações da sala">${ic('dots',15)}</button><div class="pop" id="kdPop-${s.id}" style="right:0;top:calc(100% + 4px)"><button class="pi" data-a="kdAjustar" data-v="${s.id}">${ic('sliders',16)}Ajustar</button><button class="pi" data-a="kdEncerrar" data-v="${s.id}">${ic('pause',16)}Encerrar</button></div></div></div>
   <div class="kd-tus">${s.turmas.map((x,j)=>kdTurmaChip(x,TURMAS.findIndex(y=>y.id===x))).join('')}</div>
   <p class="kd-aula">${s.turmas.length>1?'Turmas juntas · ':''}${a?esc(a.t):'<span class="soft">Sem aula planejada</span>'}</p>
   <span class="kd-bar"><i style="width:${p}%;${full?'background:var(--st-sol)':''}"></i></span>
   <div class="kd-rf"><span>${n} na sala${w?` · ${w} aguardando`:''}${full?' · <b style="color:var(--st-sol)">lotada</b>':''}</span><b>${n+w}<small>/${s.cap}</small></b></div>
   <small class="soft">${s.team?esc(s.team):'Sem time'}</small></article>`
  :`<article class="kd-room off"><div class="kd-rh"><b>${esc(kdSalaN(s))}</b><span class="soft">Encerrada</span></div><div class="kd-tus">${s.turmas.map(x=>kdTurmaChip(x,TURMAS.findIndex(y=>y.id===x))).join('')}</div><p class="kd-aula soft">${kdInit().ci.filter(c=>c.sess===s.id).length} alunos passaram por aqui</p><button class="btn sec sm" data-a="kdReabrir" data-v="${s.id}">${ic('swap',14)}Desfazer encerramento</button></article>`;}).join('')}</div></section>`;
}

const kdRespTxt=k=>{const g=k.guard.filter(x=>x.st==='ativo');return g.length?'Responsáveis: '+g.map(x=>`${esc(x.n)} (${esc(x.rel)})`).join(', '):'Responsáveis: sem cadastro';};
/* lista de uma sala: quem está, quem aguarda e quem saiu, com as ações de cada criança */
function kdSalaPage(){
 const s=kdSess(S.kdSala),D=kdInit(),L=D.ci.filter(c=>c.sess===s.id&&c.st!=='expired'),f=S.kdF,n=k=>L.filter(c=>c.st===k).length,R=L.filter(c=>f==='todas'||c.st===f);
 const t=tById(s.turmas[0]),a=t?kAulaOn(t,kSundayOf(NOWD)):null,ST={in:['Na sala','var(--st-int)','var(--st-int-bg)'],wait:['Aguardando','var(--st-ace)','var(--st-ace-bg)'],left:['Saiu','var(--ink-muted)','var(--surface-2)']};
 return `<nav class="crumb rise"><span class="soft">Kids</span>${ic('chevR',13,2)}<button class="lnk back" data-a="kdBack">Dia do culto</button>${ic('chevR',13,2)}<span>${esc(kdSalaN(s))}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid"><div class="pn"><h1>${esc(kdSalaN(s))}</h1><p>${s.turmas.map(x=>esc(tById(x).n)).join(' + ')} · ${a?esc(a.t):'sem aula planejada'} · ${s.team?esc(s.team):'sem time'}</p></div></div>
  <div class="pact"><button class="btn sec" data-a="kdAjustar" data-v="${s.id}">${ic('sliders',15)}Ajustar</button></div></header>`
 +`<section class="card mtab rise" style="--d:2"><div class="tbar"><div class="chips" role="tablist">${kdChip('kdF','todas','Todas',L.length,f==='todas')}${kdChip('kdF','in','Na sala',n('in'),f==='in')}${kdChip('kdF','wait','Aguardando',n('wait'),f==='wait')}${kdChip('kdF','left','Saíram',n('left'),f==='left')}</div><span class="who" style="margin:0 0 0 auto">${n('in')+n('wait')}/${s.cap} · ${Math.max(0,s.cap-n('in')-n('wait'))} vagas</span></div>
  ${R.length?R.map((c,i)=>{const k=kdKid(c.kid),st=ST[c.st],ed=!S.kdVol;return `<div class="kz-row kd-r">${pav(k.n,kTone(i))}<span class="kz-tx2"><b>${esc(k.n)} <span class="soft" style="font-weight:400">· ${kdAge(k.age)}</span></b><small class="kd-sub">${kdAlerts(k)}${k.vis?kdVisTag:''}${k.walk?'<em class="tag">Sem cadastro</em>':''}${!c.printed&&c.st!=='left'?`<em class="tag warn">Não imprimiu</em>`:''}${c.st!=='left'?kdObs(k):''}</small><small style="white-space:normal">${kdRespTxt(k)}</small></span>
   ${sxPill(st[0],st[1],st[2])}
   <span class="kd-act">${c.st==='wait'?`<button class="btn sec sm" data-a="kdEntrar" data-v="${c.id}">Entrou</button>`:c.st==='in'?`${ed&&!k.walk?`<button class="btn sec sm" data-a="kdEntregar" data-v="${c.id}">Check-out</button>`:''}${k.walk?'':`<button class="ibtn sm" data-a="kdChamar" data-v="${c.id}" aria-label="Chamar o responsável" title="Chamar o responsável">${ic('bell',15)}</button>`}`:`<button class="btn sec sm" data-a="kdDesfazerSaida" data-v="${c.id}">Desfazer saída</button>`}
   <div style="position:relative"><button class="ibtn sm" data-a="kdMenu" data-v="${c.id}" aria-label="Mais ações">${ic('dots',15)}</button><div class="pop" id="kdPop-${c.id}" style="right:0;top:calc(100% + 4px)">${c.st!=='left'?`<button class="pi" data-a="kdImprimir" data-v="${c.id}">${ic('printer',16)}${c.printed?'Reimprimir etiqueta':'Imprimir etiqueta'}</button>`:''}${ed&&c.st!=='left'&&!k.walk?`<button class="pi" data-a="kdImprimirResp" data-v="${c.id}">${ic('printer',16)}Reimprimir etiqueta do responsável</button>`:''}${ed&&!k.walk?`<button class="pi" data-a="kdOpenKid" data-v="${k.id}">${ic('user',16)}Ficha da criança</button>`:''}${c.st==='wait'?`<hr><button class="pi danger" data-a="kdCancelar" data-v="${c.id}">${ic('x',16)}Cancelar check-in</button>`:''}</div></div></span></div>`;}).join('')
  :ensEmpty('Ninguém aqui.','Nada corresponde a esse filtro.')}
  <div class="tfoot"><span>A entrada e o check-out manuais (sem o código) pedem uma nota. A criança sem cadastro sai só pelo código.</span></div></section>`;
}

/* ---------- diálogos do dia ---------- */
/* o leitor USB funciona como teclado: digita o conteúdo do QR e aperta Enter. O QR traz um token longo (KID-API-44, `qr`); o código de 6 letras é o digitado (`code`) */
const kdVisit=raw=>{const D=kdInit(),v=raw.replace(/^ALVA-KIDS:/,'').slice(-6);return D.ci.filter(c=>c.code===v&&c.st!=='left');};
/* um código por criança (26/12/2026): a entrada e a saída são de uma criança por vez, cada uma com o código dela */
const kdNovoCodigo=()=>'B'+Math.random().toString(36).slice(2,7).toUpperCase();
function kdScanDlg(code){
 const c=kdVisit(code)[0];if(!c){toast('Código não encontrado. Confira as letras ou use a entrada manual.');return;}
 const k=kdKid(c.kid),nm=k.n.split(' ')[0],wait=c.st==='wait',walk=!wait&&k.walk,auth=wait?[]:k.guard.filter(g=>g.st==='ativo');
 const d=openDlg(dlgHead('Criança deste código',wait?'Confirme quem está entrando':walk?'Criança sem cadastro: sai pelo código, com quem a trouxe':'Toque em quem está buscando e confira pela foto')
 +`<div class="kd-vis"><div class="kd-vk"><b>${esc(k.n)}</b><span class="soft">${esc(kdSalaN(kdSess(c.sess)))}</span>${kdAlerts(k)}</div></div>
 ${auth.length?`<p class="fl" style="margin:14px 0 8px">Responsáveis autorizados</p><div class="kd-gs">${auth.map((g,i)=>`<button type="button" class="kd-g" data-g="${esc(g.n)}">${pav(g.n,kTone(i),'lg')}<b>${esc(g.n.split(' ')[0])}</b><small>${esc(g.rel)}</small></button>`).join('')}</div>`:''}
 <div class="dfoot">${S.kdVol?'':'<button type="button" class="btn sec" id="kdTroca" style="margin-right:auto">Trocar código</button>'}<button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdGo" ${!wait&&!walk?'disabled':''}>${wait?'Confirmar entrada':'Check-out'}</button></div>`,'sm');
 const tr=d.querySelector('#kdTroca');if(tr)tr.onclick=()=>{c.code=kdNovoCodigo();closeDlg();toast(`Código de ${nm} trocado. O novo vai para o app do responsável; o antigo deixa de valer.`);};
 let who='';d.querySelectorAll('.kd-g[data-g]').forEach(b=>b.onclick=()=>{who=b.dataset.g;d.querySelectorAll('.kd-g').forEach(x=>x.classList.toggle('on',x===b));const go=d.querySelector('#kdGo');go.disabled=false;go.textContent=`Check-out com ${who.split(' ')[0]}`;});
 d.querySelector('#kdGo').onclick=()=>{if(wait){c.st='in';closeDlg();kdRe();toast(`${nm} entrou · os responsáveis foram avisados`);return;}
  c.st='left';c.out='11:10';closeDlg();kdRe();toast(`Check-out de ${nm} feito${who?` com ${who.split(' ')[0]}`:''}`,()=>{c.st='in';c.out='';kdRe();});};
}
function kdBalcaoDlg(){
 const D=kdInit(),G=[...new Map(D.kids.flatMap(k=>k.guard.filter(g=>g.st==='ativo').map(g=>[g.n,g]))).values()].sort((a,b)=>a.n.localeCompare(b.n));
 const open=D.sess.filter(s=>s.st==='open');
 const d=openDlg(dlgHead('Check-in no balcão','Em nome de um responsável cadastrado. Quem não tem cadastro faz pelo app, ou a equipe cadastra em Visitantes.')
 +`<form class="fgrid one" novalidate>${sxF('Telefone ou e-mail do responsável',`<span style="display:flex;gap:8px"><input id="kdGQ" placeholder="Ex.: marina.lima@email.com" autocomplete="off" style="flex:1"><button type="button" class="btn sec" id="kdGB">Buscar</button></span>`,'A busca é pelo contato exato, não pelo nome.')}
  <div id="kdKids"><p class="hint">Busque o responsável para ver as crianças.</p></div>
  <label class="fld"><span class="fl">Nota <small>opcional</small></span><input id="kdNote" placeholder="Ex.: chegou sem o celular" autocomplete="off"><span class="hint">Com nota, a criança já entra na sala, sem passar pela porta, e os responsáveis são avisados.</span></label>
  <p class="hint" style="margin:0">${ic('printer',14)} ${S.kdPrinter?`As etiquetas vão para o Print Agent ${esc(S.kdPrinter)}; cada uma sai na impressora do modelo certo.`:'Nenhum Print Agent escolhido.'} Sem impressão, o check-in vale e o código aparece no app do responsável.</p>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdBOk" disabled>Fazer check-in</button></div></form>`);
 const box=d.querySelector('#kdKids'),ok=d.querySelector('#kdBOk');let sel=[];
 const look=()=>{const q=d.querySelector('#kdGQ').value.trim().toLowerCase(),dg=q.replace(/\D/g,'');if(q.length<3){box.innerHTML='<p class="hint">Digite pelo menos 3 caracteres do telefone ou do e-mail.</p>';ok.disabled=true;return;}const g=G.find(x=>x.em===q||(dg.length>=8&&x.ph.replace(/\D/g,'')===dg));if(!g){box.innerHTML=`<p class="hint">Nenhum responsável com este contato. A busca é pelo contato exato; quem não tem cadastro faz pelo app ou entra em Visitantes.</p>`;ok.disabled=true;return;}
  const K=D.kids.filter(k=>k.guard.some(x=>x.n===g.n&&x.st==='ativo'));
  box.innerHTML=`<p class="fl" style="margin:0 0 6px">Crianças de ${esc(g.n.split(' ')[0])}</p>${K.map(k=>{const busy=D.ci.some(c=>c.kid===k.id&&c.st!=='left'),s=open.find(x=>x.turmas.includes(k.turma));
   return `<div class="kd-bk"><label class="kd-ck"><input type="checkbox" value="${k.id}"><span><b>${esc(k.n)}</b><small>${kdAge(k.age)}</small></span></label>${`<span class="selw"><select data-k="${k.id}" aria-label="Sala de ${esc(k.n)}">${open.map(x=>`<option value="${x.id}" ${s&&x.id===s.id?'selected':''}>${esc(kdSalaN(x))}${x.turmas.includes(k.turma)?'':' (fora da idade)'}</option>`).join('')}</select>${ic('updown',14)}</span>`}</div>`;}).join('')}`;
  box.querySelectorAll('input[type=checkbox]').forEach(c=>c.onchange=()=>{sel=[...box.querySelectorAll('input:checked')].map(x=>x.value);ok.disabled=!sel.length;ok.textContent=sel.length>1?`Fazer check-in de ${sel.length}`:'Fazer check-in';});
  /* uma criança por vez: cada uma com o seu código e o seu resultado; a que falha não segura as outras */
  ok.onclick=()=>{const gid=g.id,now=!!d.querySelector('#kdNote').value.trim(),feitos=[],falhas=[];
   sel.forEach(id=>{const nm=kdKid(id).n.split(' ')[0],sid=box.querySelector(`select[data-k="${id}"]`).value,s=kdSess(sid);
    if(D.ci.some(c=>c.kid===id&&c.st!=='left')){falhas.push([nm,'já fez check-in hoje']);return;}
    if(kdIn(s).length+kdWait(s).length>=s.cap){falhas.push([nm,kdSalaN(s)+' está lotada']);return;}
    const code=kdNovoCodigo();D.ci.push({id:'kk'+(++D.seq),kid:id,sess:sid,st:now?'in':'wait',code,guard:gid,at:'10:02',out:'',printed:!!S.kdPrinter});feitos.push([nm,code]);});
   closeDlg();kdRe();
   if(feitos.length&&!S.kdPrinter){setTimeout(()=>kdCodeOnce(feitos,falhas),260);return;}
   if(falhas.length){setTimeout(()=>openDlg(dlgHead('Resultado do check-in',`${feitos.length} com sucesso · ${falhas.length} sem sucesso`)+feitos.map(x=>kdResRow(x[0],'Check-in feito · etiquetas enviadas',1)).join('')+falhas.map(x=>kdResRow(x[0],'Não entrou: '+x[1],0)).join('')+'<div class="dfoot"><button type="button" class="btn pri" data-a="closeDlg">Fechar</button></div>','sm'),260);return;}
   toast(feitos.length>1?`${feitos.length} check-ins feitos, um código por criança · etiquetas enviadas`:'Check-in feito · etiquetas enviadas');};};
 d.querySelector('#kdGB').onclick=look;d.querySelector('#kdGQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();look();}};
}
const kdResRow=(nm,txt,ok)=>`<div class="sx-note" style="--c:var(--${ok?'st-int':'st-rec'});margin:0 0 8px">${ic(ok?'check':'alert',16,2)}<span><b>${esc(nm)}</b><br><small>${esc(txt)}</small></span></div>`;
/* KID-P-79: sem a etiqueta do responsável, a equipe vê o código de retirada uma única vez, para anotar numa pulseira improvisada */
function kdCodeOnce(feitos,falhas){
 openDlg(dlgHead(feitos.length>1?'Anote os códigos de retirada':'Anote o código de retirada','A etiqueta do responsável não saiu. O código aparece só agora.')
 +feitos.map(([nm,code])=>`<div class="kd-once"><b>${esc(code)}</b><span>${esc(nm)}</span></div>`).join('')+(falhas||[]).map(x=>kdResRow(x[0],'Não entrou: '+x[1],0)).join('')
 +`<p class="hint" style="margin:12px 0 0">Cada criança tem o seu código: escreva na pulseira dela. Ele não volta a aparecer nesta tela; o responsável também o vê no app.</p>
 <div class="dfoot"><button type="button" class="btn pri" id="kdNoted">Já anotei</button></div>`,'sm');
 /* não fecha com Esc nem com clique fora: o código não volta a aparecer */
 const d=$$('.dlgw').pop();d.dataset.lock='1';d.querySelector('.dlg').addEventListener('click',e=>e.stopPropagation());d.addEventListener('click',e=>{if(e.target===d)e.stopImmediatePropagation();},true);
 d.querySelector('#kdNoted').onclick=()=>{delete d.dataset.lock;closeDlg();};
}
function kdAjustarDlg(id){
 const s=kdSess(id),n=kdIn(s).length;
 const d=openDlg(dlgHead(`Ajustar ${esc(kdSalaN(s))}`,'Vale só para este culto. O cadastro da sala não muda.')
 +`<form class="fgrid one" novalidate><div class="fld"><span class="fl">Turmas <small>marque mais de uma para juntar</small></span><div class="chips" id="kdAT">${TURMAS.map(t=>`<button type="button" class="chipf ${s.turmas.includes(t.id)?'on':''}" data-t="${t.id}">${esc(t.n)} <small>${faixa(t)}</small></button>`).join('')}</div></div>
  ${sxF('Limite de alunos',`<input id="kdCap" type="number" min="${Math.max(1,n)}" max="999" value="${s.cap}">`,n?`Não pode ficar abaixo de ${n}, quem já está na sala. Quem aguarda não conta.`:'')}
  ${sxF('Time',sxSel('team',['',...kTeams().map(t=>t.n)].map(x=>[x,x||'Sem time']),s.team,'kdTeam'))}
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdAOk">Salvar</button></div></form>`,'sm');
 d.querySelectorAll('#kdAT .chipf').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
 d.querySelector('#kdAOk').onclick=()=>{const T=[...d.querySelectorAll('#kdAT .chipf.on')].map(b=>b.dataset.t),cap=+d.querySelector('#kdCap').value;
  if(!T.length){toast('Escolha ao menos uma turma');return;}if(cap<n){toast(`O limite não pode ficar abaixo de ${n}`);return;}
  Object.assign(s,{turmas:T,cap,team:d.querySelector('#kdTeam').value});closeDlg();kdRe();toast(`${kdSalaN(s)} ajustada`);};
}
function kdNotaDlg(title,sub,label,done,why){
 const d=openDlg(dlgHead(title,sub)+`<form class="fgrid one" novalidate>${why?'<label class="fld"><span class="fl">Motivo</span><textarea class="ta" id="kdN" rows="3" maxlength="200" placeholder="Ex.: não conhecemos essa pessoa; fale com a coordenação"></textarea><span class="hint"><span id="kdWN">0</span>/200</span></label>':sxF('Nota','<input id="kdN" placeholder="Obrigatória" autocomplete="off">')}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdNOk" disabled>${label}</button></div></form>`,'sm');
 const i=d.querySelector('#kdN'),b=d.querySelector('#kdNOk');i.oninput=()=>{b.disabled=!i.value.trim();const c=d.querySelector('#kdWN');if(c)c.textContent=i.value.length;};b.onclick=()=>{closeDlg();done(i.value.trim());};
}
function kdEntregaManual(c){
 const k=kdKid(c.kid),G=k.guard.filter(g=>g.st==='ativo');
 const d=openDlg(dlgHead(`Check-out de ${esc(k.n.split(' ')[0])}`,'Sem o código: escolha quem está buscando e registre o motivo.')
 +`<div class="kd-gs">${G.map((g,i)=>`<button type="button" class="kd-g" data-g="${esc(g.n)}">${pav(g.n,kTone(i),'lg')}<b>${esc(g.n.split(' ')[0])}</b><small>${esc(g.rel)}</small></button>`).join('')}</div>
 <form class="fgrid one" novalidate style="margin-top:12px">${sxF('Nota','<input id="kdN" placeholder="Obrigatória: por que sem o código" autocomplete="off">')}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdGo" disabled>Check-out</button></div></form>`,'sm');
 let who='';const go=d.querySelector('#kdGo'),nt=d.querySelector('#kdN'),chk=()=>{go.disabled=!(who&&nt.value.trim());};
 d.querySelectorAll('.kd-g').forEach(b=>b.onclick=()=>{who=b.dataset.g;d.querySelectorAll('.kd-g').forEach(x=>x.classList.toggle('on',x===b));go.textContent=`Check-out com ${who.split(' ')[0]}`;chk();});nt.oninput=chk;
 go.onclick=()=>{c.st='left';c.out='11:12';closeDlg();kdRe();toast(`Check-out de ${k.n.split(' ')[0]} feito com ${who.split(' ')[0]}`,()=>{c.st='in';c.out='';kdRe();});};
}
function kdPrinterDlg(){
 /* um QR por Print Agent: lê o QR ou escolhe na lista os que têm modelo para o Kids; lembrado neste navegador */
 const P=PAGENTS.filter(p=>!p.off&&p.models.some(m=>m!=='badge'));
 const d=openDlg(dlgHead('Print Agent das etiquetas','Leia o QR dele ou escolha na lista. Lembrado neste navegador.')
 +`<label class="sbox" style="margin-bottom:10px">${ic('qr',16)}<input id="kdPQr" placeholder="Aponte o leitor para o QR do Print Agent" autocomplete="off" aria-label="QR do Print Agent"></label>
 <div class="kz-list">${P.map(p=>`<button type="button" class="kz-row kd-pr ${S.kdPrinter===p.n?'on':''}" data-p="${esc(p.n)}">${ic('printer',18)}<span class="kz-tx2"><b>${esc(p.n)}</b><small>${p.models.map(paModel).join(', ')}</small></span>${paPill(p)}</button>`).join('')}</div>
 <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn sec" id="kdPNone">Sem Print Agent</button></div>`,'sm');
 const set=v=>{S.kdPrinter=v;closeDlg();kdRe();toast(v?`As etiquetas vão para ${v}`:'Check-in sem etiqueta');};
 d.querySelectorAll('.kd-pr').forEach(b=>b.onclick=()=>set(b.dataset.p));d.querySelector('#kdPNone').onclick=()=>set('');
 d.querySelector('#kdPQr').onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const v=e.target.value.trim().toUpperCase().slice(-6),p=P.find(x=>x.qr===v);if(!p){toast('QR não reconhecido');return;}set(p.n);};
}
function kdExtraDlg(){
 const d=openDlg(dlgHead('Culto extra',`Hoje, ${kdDayTxt(NOWD).toLowerCase()}. Sem evento na Agenda: não há escala, então opera quem tem Editar em Kids.`)
 +`<form class="fgrid" novalidate style="grid-template-columns:1fr 1fr">${sxF('Nome','<input id="kdXN" placeholder="Ex.: Vigília de Natal" autocomplete="off">')}${sxF('Início','<input type="time" value="19:00">')}${sxF('Fim <small>opcional</small>','<input type="time" value="21:00">')}
 <div class="fld wide"><span class="fl">Salas</span><div class="chips" id="kdXS">${SALAS.filter(s=>s.active).map(s=>`<button type="button" class="chipf on" data-s="${s.id}">${esc(s.n)}</button>`).join('')}</div><span class="hint">Cada sala abre com a turma, o limite e o time do cadastro; ajuste depois, se precisar.</span></div>
 <div class="dfoot wide"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdXOk">Abrir culto</button></div></form>`);
 d.querySelectorAll('#kdXS .chipf').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
 d.querySelector('#kdXOk').onclick=()=>{const n=d.querySelector('#kdXN').value.trim();if(!n){toast('Dê um nome ao culto');return;}const k=d.querySelectorAll('#kdXS .chipf.on').length;closeDlg();S.kdSim=true;kdRe(true);toast(`${n} aberto com ${k} ${k===1?'sala':'salas'}`);};
}

/* KID-API-67: o histórico de check-ins por período, para a coordenação */
function kdHistDlg(){
 const D=kdInit(),rows=()=>{const f=d.querySelector('#kdHF').value,t=d.querySelector('#kdHT').value;
  const today=D.ci.filter(c=>c.st!=='wait').map(c=>({d:NOWD,n:kdKid(c.kid).n,sala:kdSalaN(kdSess(c.sess)),in:c.at,out:c.out,who:c.out?(kdKid(c.kid).guard[0]||{}).n||'':''}));
  const past=D.kids.flatMap(k=>k.hist.filter(x=>x!==NOWD).map(x=>({d:x,n:k.n,sala:'Sala '+(TURMAS.find(t=>k.age>=t.min&&k.age<=t.max)||{n:''}).n,in:'09:48',out:'11:06',who:(k.guard[0]||{}).n||''})));
  const L=[...today,...past].filter(r=>(!f||r.d>=f)&&(!t||r.d<=t)).sort((a,b)=>b.d.localeCompare(a.d)||a.n.localeCompare(b.n));
  d.querySelector('#kdHL').innerHTML=f&&t&&f>t?'<p class="hint">A data final vem depois da inicial.</p>':L.length?`<div class="kz-list">${L.map(r=>kdRow(`<span class="htile" style="--s:34px">${ic('calendar',15)}</span>`,`${esc(r.n)} <span class="soft" style="font-weight:400">· ${dBR(r.d)} · ${esc(r.sala)}</span>`,`entrou ${r.in}${r.out?` · saiu ${r.out}${r.who?` com ${esc(r.who.split(' ')[0])}`:''}`:''}`)).join('')}</div>`:ensEmpty('Nenhum check-in nesse período.','Mude as datas.');};
 const d=openDlg(dlgHead('Histórico de check-ins','Quem veio, em que sala, a que horas entrou e saiu e com quem.')
 +`<div class="fgrid" style="grid-template-columns:1fr 1fr;max-width:420px">${sxF('De',`<input type="date" id="kdHF" value="${addD(NOWD,-28)}">`)}${sxF('Até',`<input type="date" id="kdHT" value="${NOWD}">`)}</div><div id="kdHL" style="margin-top:12px"></div>
 <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Fechar</button></div>`,'lg');
 d.querySelectorAll('#kdHF,#kdHT').forEach(i=>i.onchange=rows);rows();
}

/* ---------- Crianças ---------- */
function kdCriancas(){
 /* o que a lista do server traz por criança (KID-API-53): nome, nascimento, idade, foto e se está a conferir; filtros: busca, a conferir e idade */
 const D=kdInit(),t=S.kdCT,q=(S.kdQ||'').toLowerCase(),rev=D.kids.filter(k=>k.review),req=D.kids.flatMap(k=>k.guard.filter(g=>g.st==='pedido').map(g=>({k,g})));
 const tabs=[['cri','Crianças',D.kids.length],['rev','A conferir',rev.length],['req','Pedidos de responsável',req.length],['con','Contatos',null]];
 const head=kHead('Crianças','O cadastro vem do app do responsável (o de visitante, também da equipe). Aqui a equipe confere, aprova responsáveis e cuida da ficha.','')
  +sxKpis([['Crianças',D.kids.length,'cadastradas no Kids'],['A conferir',rev.length,'cadastros novos pelo app',rev.length?'var(--st-sol)':''],['Pedidos de responsável',req.length,'aguardando aprovação',req.length?'var(--st-sol)':'']])
  +`<div class="kd-tabs rise" style="--d:2" role="tablist">${tabs.map(x=>`<button role="tab" class="${t===x[0]?'on':''}" aria-selected="${t===x[0]}" data-a="kdCT" data-v="${x[0]}">${x[1]}${x[2]!=null?`<small>${x[2]}</small>`:''}</button>`).join('')}</div>`;
 const search=`<label class="sbox">${ic('search',16)}<input id="kdQ" placeholder="Buscar criança" value="${esc(S.kdQ||'')}" autocomplete="off"></label>`;
 if(t==='req')return head+`<section class="card mtab rise" style="--d:3">${req.length?req.map(({k,g},i)=>kdRow(pav(g.n,kTone(i)),`${esc(g.n)} <span class="soft" style="font-weight:400">· ${esc(g.rel)} de ${esc(k.n)}</span>`,'Pedido em 12/12 · vale só depois da aprovação',`<button class="btn sec sm" data-a="kdRecusar" data-v="${k.id}|${g.id}">Recusar</button><button class="btn pri sm" data-a="kdAprovar" data-v="${k.id}|${g.id}">Aprovar</button>`)).join(''):ensEmpty('Nenhum pedido.','Quando um pai ou mãe indicar outro adulto pelo app, o pedido aparece aqui.')}</section>`;
 if(t==='con'){const L=D.kids.filter(k=>!q||k.n.toLowerCase().includes(q));
  return head+`<section class="card mtab rise" style="--d:3"><div class="tbar">${search}</div>${L.map((k,i)=>`<div class="kz-row kd-r kd-con">${pav(k.n,kTone(i))}<span class="kz-tx2"><b>${esc(k.n)}</b><small>${k.guard.filter(g=>g.st==='ativo').map(g=>`<span class="kd-cg">${esc(g.n)} · ${esc(g.rel)} ${g.ph?`<span>${ic('phone',13)}${esc(g.ph)}</span>`:''}${g.em?`<span>${ic('mail',13)}${esc(g.em)}</span>`:''}</span>`).join('')}</small></span></div>`).join('')}<div class="tfoot"><span>Quem opera vê só as famílias das crianças nas salas do seu time.</span></div></section>`;}
 const f=S.kdCF,AG=S.kdAge||'',ag=TURMAS.find(x=>x.id===AG);
 const L=(t==='rev'?rev:D.kids).filter(k=>(!q||k.n.toLowerCase().includes(q))&&(t==='rev'||f==='todas'||(f==='never'&&!k.hist.length)||(f==='rev'&&k.review))&&(!ag||(k.age>=ag.min&&k.age<=ag.max)));
 return head+`<section class="card mtab rise" style="--d:3"><div class="tbar">${search}${t==='cri'?`<div class="chips" role="tablist">${kdChip('kdCF','todas','Todas',null,f==='todas')}${kdChip('kdCF','rev','A conferir',null,f==='rev')}${kdChip('kdCF','never','Nunca veio',null,f==='never')}</div>`:''}
  <span class="selw kd-agesel"><select id="kdAge" aria-label="Idade"><option value="">Todas as idades</option>${TURMAS.map(x=>`<option value="${x.id}" ${AG===x.id?'selected':''}>${faixa(x)}</option>`).join('')}</select>${ic('updown',14)}</span></div>
  ${L.length?`<div class="trow kdl thead"><span>Criança</span><span>Idade</span><span>Nascimento</span><span>Cadastro</span><span></span></div>${L.map((k,i)=>`<div class="trow kdl" tabindex="0" data-a="kdOpenKid" data-v="${k.id}"><span class="tn">${pav(k.n,kTone(i))}<span class="hn"><b>${esc(k.n)}</b>${k.vis?`<small>${kdVisTag}</small>`:''}</span></span><span>${kdAge(k.age)}</span><span>${dBR(k.nasc||`${2026-k.age}-0${1+i%9}-1${i%9}`)}</span><span>${k.review?'<em class="tag warn">A conferir</em>':'<span class="soft">Conferido</span>'}</span><span class="tc">${ic('chevR',16)}</span></div>`).join('')}`:ensEmpty('Ninguém aqui.','Nada corresponde à busca ou ao filtro.')}
  <div class="tfoot"><span>Mostrando ${L.length} de ${D.kids.length}</span></div></section>`;
}
function kdFicha(){
 /* a ficha do server (KID-API-54): cuidados e responsáveis; observações (60), ocorrências (61) e histórico (67) vêm cada um da sua rota */
 const k=kdKid(S.kdKid),tu=TURMAS.find(x=>k.age>=x.min&&k.age<=x.max),GS={ativo:['Ativo','var(--st-int)','var(--st-int-bg)'],pedido:['Pedido','var(--st-sol)','var(--st-sol-bg)'],bloqueado:['Bloqueado','var(--st-rec)','var(--st-rec-bg)'],recusado:['Recusado','var(--ink-muted)','var(--surface-2)']};
 return `<nav class="crumb rise"><span class="soft">Kids</span>${ic('chevR',13,2)}<button class="lnk back" data-a="kdBackKids">Crianças</button>${ic('chevR',13,2)}<span>${esc(k.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid">${pav(k.n,'ceu','xl')}<div class="pn"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1>${esc(k.n)}</h1>${k.review?sxPill('A conferir','var(--st-sol)','var(--st-sol-bg)'):sxPill('Conferido','var(--st-int)','var(--st-int-bg)')}</div><p>${kdAge(k.age)}${tu?' · '+esc(tu.n):''} · ${k.vis?'visitante':'cadastrado pelo app'}</p></div></div>
  <div class="pact">${k.review?`<button class="btn pri" data-a="kdConferida" data-v="${k.id}">${ic('check',15,2.2)}Marcar como conferido</button>`:''}</div></header>
 <div class="kd-two rise" style="--d:2">
 <section class="card kz-card"><div class="kz-h"><h2>Cuidados</h2></div>${k.al||k.at||k.cu?`${k.al?`<div class="kd-cr al">${ic('alert',16,2)}<span><b>Alergia</b><small>${esc(k.al)}</small></span></div>`:''}${k.at?`<div class="kd-cr at">${ic('info',16,2)}<span><b>Atípico</b><small>${esc(k.at)}</small></span></div>`:''}${k.cu?`<p class="who" style="margin:0">${esc(k.cu)}</p>`:''}`:'<p class="who" style="margin:0">Nada informado pelo responsável.</p>'}<p class="hint" style="margin:0">Quem cuida desses dados é o responsável, pelo app. A equipe só lê.</p></section>
 <section class="card kz-card"><div class="kz-h"><h2>Responsáveis</h2><button class="btn sec sm" data-a="kdAddResp" data-v="${k.id}">${ic('userplus',14)}Acrescentar</button></div>
  <div class="kz-list">${k.guard.map((g,i)=>`<div class="kz-row" style="min-height:0;padding:9px 0">${pav(g.n,kTone(i))}<span class="kz-tx2"><b>${esc(g.n)}</b><small>${esc(g.rel)}</small></span>${sxPill(...GS[g.st])}${g.st==='pedido'?`<button class="btn sec sm" data-a="kdAprovar" data-v="${k.id}|${g.id}">Aprovar</button>`:g.st==='recusado'?'':g.st==='ativo'?`<button class="lnk" data-a="kdBloquear" data-v="${k.id}|${g.id}">Bloquear</button>`:`<button class="lnk" data-a="kdDesbloquear" data-v="${k.id}|${g.id}">Desbloquear</button>`}</div>`).join('')}</div>
  <p class="hint" style="margin:0">Só quem consta aqui faz check-in e retira. Bloquear é da liderança (Administrar) e vale também para pai e mãe.</p></section>
 <section class="card kz-card"><div class="kz-h"><h2>Observações</h2><button class="btn sec sm" data-a="kdNota" data-v="${k.id}|notes">${ic('plus',14,2.2)}Escrever</button></div>${k.notes.length?k.notes.map(n=>`<div class="kd-note"><p>${esc(n.t)}</p><small>${esc(n.by)} · ${dBR(n.d)}</small><button class="lnk" data-a="kdNotaRm" data-v="${k.id}|${n.id}">Retirar</button></div>`).join(''):'<p class="who" style="margin:0">Nenhuma observação.</p>'}<p class="hint" style="margin:0">Quem opera a sala lê as observações dos alunos presentes.</p></section>
 <section class="card kz-card"><div class="kz-h"><h2>Ocorrências</h2><button class="btn sec sm" data-a="kdOcorr" data-v="${k.id}">${ic('plus',14,2.2)}Registrar</button></div>${k.inc.length?k.inc.map(n=>`<div class="kd-note"><p><b>${esc(n.r||'Ocorrência')}</b> · ${esc(n.t)}</p><small>${esc(n.by)} · ${dBR(n.d)}</small></div>`).join(''):'<p class="who" style="margin:0">Nenhuma ocorrência.</p>'}<p class="hint" style="margin:0">Só a coordenação escreve e lê. Não se apaga e não vai para o responsável.</p></section>
 </div>
 <section class="card kz-card rise" style="--d:3"><div class="kz-h"><h2>Histórico de check-ins</h2></div>${k.hist.length?`<div class="kz-list">${k.hist.map(d=>kdRow(`<span class="htile" style="--s:34px">${ic('calendar',15)}</span>`,`${dBR(d)} · ${esc(tu?'Sala '+tu.n:'Sala')}`,`entrou 9h48 · saiu 11h06 com ${esc(k.guard[0].n.split(' ')[0])}`)).join('')}</div>`:'<p class="who" style="margin:0">Ainda não veio.</p>'}</section>`;
}

/* ---------- Visitantes (01/01/2027): as famílias que visitam o Kids, o responsável e as crianças; visitante não entra em Membros ---------- */
function kdVisitantes(){
 const D=kdInit(),q=norm(S.kdVQ||''),F=new Map();
 D.kids.filter(k=>k.vis).forEach(k=>{const r=psoVisBy(k.ref).resp;if(!F.has(r.ref))F.set(r.ref,{resp:r,kids:[]});F.get(r.ref).kids.push(k);});
 const L=[...F.values()].filter(f=>{const p=psoPes(f.resp.ref);return !q||norm([p.n,p.ph,p.em||p.e,...f.kids.map(k=>k.n)].join(' ')).includes(q);});
 return kHead('Visitantes','Famílias que visitam o Kids e não são membros. A criança entra na turma pela idade.',`<button class="btn pri" data-a="kdVisNovo">${ic('userplus',15)}Cadastrar visitante</button>`)
 +`<section class="card mtab rise" style="--d:1"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="kdVQ" placeholder="Buscar responsável, criança, telefone ou e-mail" value="${esc(S.kdVQ||'')}" autocomplete="off"></label></div>
 ${L.length?L.map((f,i)=>{const p=psoPes(f.resp.ref);return kdRow(pav(p.n,kTone(i)),`${esc(p.n)} <span class="soft" style="font-weight:400">· ${esc(f.resp.rel.toLowerCase())}${psoEhVis(f.resp.ref)?'':' · membro'}</span>`,esc([p.ph,p.em||p.e,...new Set(f.kids.flatMap(k=>k.guard.slice(1).filter(g=>g.st==='ativo').map(g=>`também: ${g.n} (${g.rel.toLowerCase()})`)))].filter(Boolean).join(' · ')),`<button class="btn sec sm" data-a="kdVisNovo" data-v="${f.resp.ref}">${ic('plus',14,2.2)}Adicionar criança</button>`)
   +f.kids.map(k=>{const t=tById(k.turma);return kdRow(pav(k.n,kTone(i)),`${esc(k.n)} <span class="soft" style="font-weight:400">· ${kdAge(k.age)}</span>`,`${t?esc(t.n):'Sem turma'} ${kdVisTag}`,ic('chevR',16),`tabindex="0" data-a="kdOpenKid" data-v="${k.id}" style="padding-left:52px"`);}).join('');}).join(''):ensEmpty('Nenhum visitante.',q?'Nada corresponde à busca.':'Cadastre a primeira família visitante.')}
  <div class="tfoot"><span>${L.length} ${L.length===1?'família':'famílias'}</span></div></section>`;
}
/* a janela é a de visitante da Casa e do Projeto social; a família toda entra criança por criança, com o mesmo responsável */
function kdVisDlg(resp){
 const D=kdInit(),r=resp?D.kids.filter(k=>k.vis).map(k=>psoVisBy(k.ref).resp).find(x=>x.ref===resp):null;
 psoPessoaDlg({title:r?'Adicionar criança':'Cadastrar visitante',sub:r?'Família de '+esc(psoPri(psoPes(resp))):'A criança e o responsável. Os irmãos entram depois, em "Adicionar criança".',
  comMembro:false,fora:D.kids.filter(k=>k.ref).map(k=>k.ref),foraMsg:'Já está cadastrada no Kids',projeto:null,resp:r,origem:'Kids',
  valida:n=>kdTurmaDe(age(n))?'':`Não há turma do Kids para ${age(n)} anos`,
  onSave:({ref})=>{const k=kdVisAdd(ref,[]);kdRe();toast(`${k.n.split(' ')[0]} entrou na turma ${tById(k.turma).n} como visitante`);}});
}

/* ---------- ações ---------- */
const kdCi=id=>kdInit().ci.find(c=>c.id===id);
const kdKG=v=>{const [kid,gid]=v.split('|'),k=kdKid(kid);return {k,g:k.guard.find(x=>x.id===gid)};};
Object.assign(A,{
 kdSim:()=>{S.kdSim=!S.kdSim;S.kdSala=null;kdRe(true);},
 kdOpenSala:v=>{S.kdSala=v;S.kdF='todas';kdRe(true);},
 kdBack:()=>{S.kdSala=null;kdRe(true);},
 kdF:v=>{S.kdF=v;kdRe();},
 kdMenu:v=>{const p=$('#kdPop-'+v);const o=p&&p.classList.contains('open');closePops();if(p&&!o)p.classList.add('open');},
 kdBalcao:()=>kdBalcaoDlg(),
 kdVisNovo:v=>kdVisDlg(v),
 kdPrinter:()=>kdPrinterDlg(),
 kdExtra:()=>kdExtraDlg(),
 kdAjustar:v=>{closePops();kdAjustarDlg(v);},
 /* encerrar conta só quem está na sala; quem aguarda expira ao encerrar (C2) */
 kdEncerrar:v=>{closePops();const s=kdSess(v),n=kdIn(s).length,w=kdWait(s);if(n){toast(`${kdSalaN(s)} ainda tem ${n} ${n===1?'aluno':'alunos'} na sala: faça o check-out de todos antes de encerrar`);return;}
  const close=()=>{w.forEach(c=>c.st='expired');s.st='closed';kdRe();toast(`${kdSalaN(s)} encerrada`,()=>{w.forEach(c=>c.st='wait');s.st='open';kdRe();});};
  if(!w.length){close();return;}confirmDel({title:`Encerrar ${esc(kdSalaN(s))}?`,body:`${w.length} ${w.length===1?'aluno ainda aguarda':'alunos ainda aguardam'} na porta. O check-in ${w.length===1?'dele':'deles'} expira ao encerrar.`,label:'Encerrar',onConfirm:close});},
 kdVol:()=>{S.kdVol=!S.kdVol;kdRe(true);toast(S.kdVol?'Vendo como voluntário escalado':'Vendo como coordenação');},
 kdHist:()=>kdHistDlg(),
 kdAbrir:()=>{S.kdSim=true;kdRe(true);toast('Salas do culto de hoje abertas');},
 kdReabrir:v=>{const s=kdSess(v);s.st='open';kdRe();toast(`${kdSalaN(s)} reaberta, com os mesmos códigos`);},
 /* "Entrou" pela lista é a entrada manual (sem o código): pede a nota; não tem desfazer (B3, A5) */
 kdEntrar:v=>{const D=kdInit(),c=kdCi(v),nm=kdKid(c.kid).n.split(' ')[0];kdNotaDlg(`Confirmar a entrada de ${esc(nm)}?`,'Sem o código: registre por quê. Os responsáveis são avisados.','Entrou',()=>{c.st='in';kdRe();D.shown=D.shown||{};if(!c.printed&&!D.shown[c.code]){D.shown[c.code]=1;kdCodeOnce(c.code,[nm]);return;}toast(`${nm} entrou · os responsáveis foram avisados`);});},
 kdEntregar:v=>kdEntregaManual(kdCi(v)),
 kdDesfazerSaida:v=>{const c=kdCi(v);c.st='in';c.out='';kdRe();toast(`${kdKid(c.kid).n.split(' ')[0]} voltou para a sala · os responsáveis foram avisados`);},
 kdChamar:v=>{const D=kdInit();if(D.calls[v]){toast('Já chamado há pouco. Dá para chamar de novo em 3 minutos');return;}D.calls[v]=1;toast(`Responsáveis de ${kdKid(kdCi(v).kid).n.split(' ')[0]} chamados`);},
 kdImprimir:v=>{closePops();const c=kdCi(v);if(!S.kdPrinter){toast('Escolha o Print Agent no balcão');return;}c.printed=true;kdRe();toast(`Etiqueta de ${kdKid(c.kid).n.split(' ')[0]} enviada para ${S.kdPrinter}`);},
 kdImprimirResp:v=>{closePops();const c=kdCi(v);if(!S.kdPrinter){toast('Escolha o Print Agent no balcão');return;}toast(`Etiqueta do responsável de ${kdKid(c.kid).n.split(' ')[0]} enviada para ${S.kdPrinter}`);},
 kdCancelar:v=>{closePops();const D=kdInit(),c=kdCi(v);confirmDel({title:`Desistir do check-in de ${esc(kdKid(c.kid).n.split(' ')[0])}?`,body:'A criança sai da lista de quem aguarda. Não dá para desfazer.',label:'Desistir',onConfirm:()=>{D.ci=D.ci.filter(x=>x!==c);kdRe();toast('Check-in cancelado');}});},
 kdOpenKid:v=>{closePops();S.active='kcriancas';S.kdKid=v;S.kdSala=null;kdRe(true);},
 kdBackKids:()=>{S.kdKid=null;kdRe(true);},
 kdCT:v=>{S.kdCT=v;S.kdCF='todas';kdRe();},
 kdCF:v=>{S.kdCF=v;kdRe();},
 kdConferida:v=>{const k=kdKid(v);k.review=false;kdRe();toast(`Cadastro de ${k.n} conferido`);},
 kdOcorr:v=>{const k=kdKid(v);const d=openDlg(dlgHead('Registrar ocorrência','Só a coordenação lê. Não se apaga depois.')+`<form class="fgrid one" novalidate>${sxF('Motivo','<input id="kdOR" placeholder="Ex.: queda no parquinho" autocomplete="off">')}${sxF('O que aconteceu','<textarea class="ta" id="kdOT" rows="3"></textarea>')}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdOOk" disabled>Registrar</button></div></form>`,'sm');
  const r=d.querySelector('#kdOR'),x=d.querySelector('#kdOT'),b=d.querySelector('#kdOOk'),chk=()=>{b.disabled=!(r.value.trim()&&x.value.trim());};r.oninput=chk;x.oninput=chk;
  b.onclick=()=>{k.inc.unshift({id:'ki'+(++kdInit().seq),r:r.value.trim(),t:x.value.trim(),by:'Você',d:NOWD});closeDlg();kdRe();toast('Ocorrência registrada');};},
 kdAprovar:v=>{const {k,g}=kdKG(v);g.st='ativo';kdRe();toast(`${g.n.split(' ')[0]} agora é responsável por ${k.n.split(' ')[0]} · os outros responsáveis foram avisados`);},
 kdRecusar:v=>{const {k,g}=kdKG(v);kdNotaDlg(`Recusar ${esc(g.n)}?`,`Pedido para ${esc(k.n)}.`,'Recusar',why=>{g.st='recusado';g.why=why;kdRe();toast('Pedido recusado');},true);},
 kdBloquear:v=>{const {k,g}=kdKG(v);kdNotaDlg(`Bloquear ${esc(g.n)}?`,`Só para ${esc(k.n)}. Não faz check-in, não retira e não vê o código dela.`,'Bloquear',()=>{g.st='bloqueado';kdRe();toast(`${g.n.split(' ')[0]} bloqueado para ${k.n.split(' ')[0]}`);});},
 kdDesbloquear:v=>{const {k,g}=kdKG(v);g.st='ativo';kdRe();toast(`${g.n.split(' ')[0]} desbloqueado`);},
 kdAddResp:v=>{const k=kdKid(v);const d=openDlg(dlgHead('Acrescentar responsável',`Para ${esc(k.n)}. Pela equipe, já entra ativo e fica registrado.`)+`<form class="fgrid one" novalidate>${sxF('Nome','<input id="kdRN" autocomplete="off">')}${sxF('Parentesco','<input id="kdRP" placeholder="Ex.: avó" autocomplete="off">')}${sxF('E-mail','<input id="kdRE" type="email" autocomplete="off">','Com conta neste e-mail, ele passa a ver a criança no app; sem conta, recebe um convite.')}${k.vis?sxF('Telefone','<input id="kdRT" type="tel" placeholder="(11) 90000-0000" autocomplete="off">','Quem não é membro entra como visitante.'):''}<label class="kd-ck" style="margin:2px 0"><input type="checkbox" id="kdRPai"><span><b>É pai ou mãe</b><small>Pai e mãe podem indicar outros responsáveis.</small></span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kdROk">Acrescentar</button></div></form>`,'sm');
  d.querySelector('#kdROk').onclick=()=>{const n=d.querySelector('#kdRN').value.trim(),p=d.querySelector('#kdRP').value.trim();const em=d.querySelector('#kdRE').value.trim();const tel=k.vis?d.querySelector('#kdRT').value.trim():'';if(!n||!p||!em||(k.vis&&!tel)){toast(k.vis?'Informe o nome, o parentesco, o e-mail e o telefone':'Informe o nome, o parentesco e o e-mail');return;}
   if(k.vis&&!MEMBERS.some(m=>(m.e||'').toLowerCase()===em.toLowerCase())){const v=psoAchar(em)||psoVisNovo({n,em,ph:tel,orig:'Kids'});psoLigar(k.ref,v.id,['mãe','pai'].includes(p.toLowerCase())?'Pai/Mãe':'Outro');}
   k.guard.push({id:'kg'+(++kdInit().seq),n,rel:p,st:'ativo',em:em.toLowerCase(),ph:tel});closeDlg();kdRe();toast(`${n.split(' ')[0]} acrescentado`);};},
 kdNota:v=>{const [id,kind]=v.split('|'),k=kdKid(id),inc=kind==='inc';kdNotaDlg(inc?'Registrar ocorrência':'Escrever observação',inc?'Só a coordenação lê. Não se apaga depois.':'Quem opera a sala lê quando a criança está presente.',inc?'Registrar':'Salvar',t=>{k[kind].unshift({id:'kn'+(++kdInit().seq),t,by:'Você',d:NOWD});kdRe();toast(inc?'Ocorrência registrada':'Observação salva');});},
 kdNotaRm:v=>{const [id,nid]=v.split('|'),k=kdKid(id),n=k.notes.find(x=>x.id===nid);confirmDel({title:'Retirar a observação?',body:`“${esc(n.t)}” sai da ficha de ${esc(k.n.split(' ')[0])}. Não dá para desfazer.`,label:'Retirar',onConfirm:()=>{k.notes=k.notes.filter(x=>x!==n);kdRe();toast('Observação retirada');}});}
});
/* busca das Crianças e Enter no código do balcão */
/* o código abre sozinho: o leitor digita rápido e o voluntário digita as 6 letras; 150 ms depois da última tecla, se o código existe, abre a visita.
   Código completo que não existe mostra o aviso embaixo do campo (no web real, a própria leitura KID-API-44 responde CODE_NOT_FOUND) */
let kdT=null;
const kdHint=t=>{const h=$('#kdCodeErr');if(h){h.textContent=t||'';h.hidden=!t;}};
const kdTry=strict=>{const i=$('#kdCode');if(!i||$('.dlgw'))return;const raw=i.value.trim().toUpperCase(),v=raw.replace(/^ALVA-KIDS:/,'').slice(-6);
 if(!raw){kdHint('');return;}if(v.length<6&&!strict){kdHint('');return;}
 if(kdVisit(raw).length){kdHint('');kdScanDlg(v);return;}
 kdHint('Código não encontrado. Confira as letras ou use o check-in no balcão.');};
document.addEventListener('input',e=>{if(e.target.id==='kdCode'){clearTimeout(kdT);kdHint('');kdT=setTimeout(()=>kdTry(false),150);return;}
 const id=e.target.id;if(id==='kdQ'||id==='kdVQ'){S[id]=e.target.value;const p=e.target.selectionStart;kdRe();const i=$('#'+id);if(i){i.focus();i.setSelectionRange(p,p);}}});
document.addEventListener('change',e=>{if(e.target.id==='kdAge'){S.kdAge=e.target.value;kdRe();}});
document.addEventListener('keydown',e=>{if(e.target.id==='kdCode'&&e.key==='Enter'){e.preventDefault();clearTimeout(kdT);kdTry(true);}});
/* o campo do balcão volta a ter o foco depois de cada leitura, para o próximo scan cair nele */
const kdFocus=()=>setTimeout(()=>{if(!$('.dlgw')){const i=$('#kdCode');if(i){i.value='';i.focus();}}},280);
{const _cd=closeDlg;closeDlg=now=>{if(!now&&$('.dlgw[data-lock]'))return;_cd(now);if(S.active==='kdia'&&!S.kdSala)kdFocus();};}
{const _r=render;render=()=>{_r();if(S.active==='kdia'&&S.kdSim&&!S.kdSala&&!$('.dlgw'))kdFocus();};}
