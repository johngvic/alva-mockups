/* ================= Comunidade › Projetos sociais (01/01/2027) =================
 * Módulo NOVO, funcional mocado (estado em memória). Nenhum conceito novo: a ficha é a da Casa, a turma é a faixa de idade
 * (como no Kids) com dias e horário (como no Ensino), a chamada é a mesma tela de todos os encontros (mtPanel), a escala é a
 * do ministério do projeto (como no Ensino) e a Agenda tem o seu item, como o do Ensino. Sem pagamento.
 * Todos os nomes começam com "pso"; as pessoas que não são membros vêm de screens-visitantes.js. */
const PSO_PROJ=[];
const psoBy=id=>PSO_PROJ.find(p=>p.id===id);
const psoFaixaIdade=t=>t.max?`${t.min} a ${t.max} anos`:`a partir de ${t.min} anos`;
const psoCabe=(t,a)=>a>=t.min&&(!t.max||a<=t.max);
const psoDias=t=>t.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(w=>DOWS[w]).join(' e ');
const psoTurmaBy=(p,id)=>p.turmas.find(t=>t.id===id);
const psoAlunosDe=(p,tid)=>p.alunos.filter(a=>!tid||a.turma===tid);
const psoGraus=(p,nome)=>{const x=p.faixas.find(z=>z.n===nome),n=x?x.g:0;return Array.from({length:n+1},(_,i)=>[String(i),i?i+(i===1?' grau':' graus'):'Sem grau']);};
const psoGrauTxt=a=>a.faixa?`Faixa ${a.faixa.toLowerCase()} · ${a.grau?a.grau+(a.grau===1?' grau':' graus'):'sem grau'}`:'Sem faixa';
const psoFeitos=p=>p.treinos.filter(t=>t.done).sort((a,b)=>a.d<b.d?1:-1);
const psoPresAl=(p,ref)=>{const l=psoFeitos(p).filter(t=>t.pres[ref]!==undefined);return l.length?Math.round(l.filter(t=>t.pres[ref]).length/l.length*100):null;};
const psoTxRate=t=>{const k=Object.keys(t.pres);return k.length?Math.round(k.filter(i=>t.pres[i]).length/k.length*100):0;};
const psoRate=p=>{const l=psoFeitos(p).filter(t=>Object.keys(t.pres).length).slice(0,8);return l.length?Math.round(l.reduce((s,t)=>s+psoTxRate(t),0)/l.length):0;};
const psoMinist=p=>MINIS.find(m=>m.n===p.min)||{tone:'ceu',icon:'users',id:''};
const psoTile=(p,s=38)=>`<span class="htile" style="--s:${s}px;background:var(--tone-${p.tone});color:var(--tone-${p.tone}-ink)">${ic(p.grad?'award':'users',Math.round(s*.47),1.9)}</span>`;
const psoPav=ref=>{const x=psoPes(ref);return pv({n:x.n,tone:x.tone});};

function psoProjNovo(n,min,grad,o={}){const p=Object.assign({id:psoId('pp'),n,min,grad,lead:'',tone:TONES[PSO_PROJ.length%6],faixas:[],turmas:[],alunos:[],treinos:[]},o);PSO_PROJ.push(p);return p;}
const psoTurmaNova=(p,d)=>{const t=Object.assign({id:psoId('pt')},d);p.turmas.push(t);return t;};
const psoTreinoNovo=(p,t,d,hora)=>{const x={id:psoId('ptr'),turma:t.id,d,hora:hora||t.hora,profs:(t.profs||[]).slice(),loc:t.local||'',room:t.room||'',desc:'',pres:{},why:{},done:false};p.treinos.push(x);return x;};
/* um encontro por dia da turma no intervalo (só para montar os exemplos) */
const psoProjetar=(p,t,de,ate)=>{for(let d=de;d<=ate;d=ensAddD(d,1))if(t.days.includes(ensDow(d))&&!p.treinos.some(x=>x.turma===t.id&&x.d===d))psoTreinoNovo(p,t,d);};

/* ---------- Agenda e Escala: tudo é derivado dos encontros (mesmo caminho do Ensino) ---------- */
const psoEvId=x=>'evP'+x.id;
const psoFim=(hora,dur)=>{const [h,m]=hora.split(':').map(Number),t=h*60+m+(+dur||60);return String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
function psoSync(){
 const L=PSO_PROJ.flatMap(p=>p.treinos.map(x=>({p,x,t:psoTurmaBy(p,x.turma)})));
 L.forEach(({p,x,t})=>{const f={t:`${p.n} · ${t.n}`,d:x.d,time:ensHoraEv(x.hora),end:psoFim(x.hora,t.dur),place:x.loc||'Local a definir',rooms:x.room?[x.room]:[],min:p.min,pso:x.id};
  const ev=EVTS.find(e=>e.id===psoEvId(x));if(ev)Object.assign(ev,f);else EVTS.push(EV(Object.assign({id:psoEvId(x),kind:'evento',type:PSO_TIPO},f)));});
 const ids=new Set(L.map(z=>psoEvId(z.x)));for(let i=EVTS.length-1;i>=0;i--)if(EVTS[i].type===PSO_TIPO&&!ids.has(EVTS[i].id))EVTS.splice(i,1);
 /* sala do sistema: cada encontro reserva a sala, como o evento */
 const res=new Set();
 L.forEach(({p,x,t})=>{if(!x.room)return;const id='rvP'+x.id,d={s:x.room,d:x.d,f:x.hora,t:psoFim(x.hora,t.dur),p:psoAlunosDe(p,t.id).length,who:p.lead||'Projeto social',why:`${p.n} · ${t.n}`};res.add(id);
  const r=RESERVAS.find(z=>z.id===id);if(r)Object.assign(r,d);else RESERVAS.push(Object.assign(RV(d.s,d.d,d.f,d.t,d.p,d.who,d.why),{id,ev:psoEvId(x),pso:true}));});
 for(let i=RESERVAS.length-1;i>=0;i--)if(RESERVAS[i].pso&&!res.has(RESERVAS[i].id))RESERVAS.splice(i,1);
 PSO_PROJ.forEach(p=>{
  const doProjeto=L.filter(z=>z.p===p).sort((a,b)=>(a.x.d+a.x.hora).localeCompare(b.x.d+b.x.hora));
  let e=ESCALAS.find(z=>z.pso===p.id);
  if(!doProjeto.length){if(e&&e.dates.every(d=>String(d.ev).startsWith('evP')))ESCALAS.splice(ESCALAS.indexOf(e),1);if(!e||!ESCALAS.includes(e))return;}
  if(!e){e={id:'esPso_'+p.id,pso:p.id,n:`Escala ${p.n} — encontros`,min:p.min,desc:'Gerada pelo Planejamento do projeto: quem dá cada encontro.',st:'aguardando',dates:[]};ESCALAS.push(e);}
  const old=new Map(e.dates.map(d=>[d.ev,d])),manuais=e.dates.filter(d=>!String(d.ev).startsWith('evP'));
  e.dates=[...doProjeto.map(({x,t})=>{const d=old.get(psoEvId(x))||DT(psoEvId(x),[]);let b=d.blocks.find(z=>z.pso);if(!b){b=BK(t.n,[]);b.pso=true;d.blocks.push(b);}b.label=t.n;
   const ant=new Map(b.members.map(m=>[m.n,m]));b.members=x.profs.map(n=>ant.get(n)||{n,role:'Professor',st:x.done?'confirmado':'aguardando'});return d;}),...manuais];
  if(e.st==='aprovada'&&esMembers(e).some(m=>m.st!=='confirmado'))e.st='aguardando';
 });
}

/* quem está escalado em cada encontro (professores e voluntários, com a situação do convite), na linha da Agenda › Projetos sociais */
const psoAgEsc=ev=>{const x=ESCALAS.find(z=>z.pso&&z.dates.some(d=>d.ev===ev.id));if(!x)return '';const ms=x.dates.find(d=>d.ev===ev.id).blocks.flatMap(b=>b.members);
 return `<span>${ms.length?ms.map(m=>`<span class="stp" style="--c:${MST[m.st][1]};--b:${MST[m.st][2]}"><i></i>${esc(m.n)} · ${esc(m.role)} · ${MST[m.st][0]}</span>`).join(''):'Ninguém escalado'}<button class="lnk" data-a="psoEscAbrir" data-v="${ev.id}">Abrir escala</button></span>`;};

/* local: sala do sistema (fica reservada) ou endereço escrito, como no "Onde vai ser?" do evento */
const psoLocalFld=(room,text,rotulo)=>`<div class="fld wide"><span class="fl">${rotulo}</span><span class="selw"><select name="room">${[['','Outro endereço'],...ESPS.filter(s=>s.act||s.id===room).map(s=>[s.id,s.n])].map(o=>`<option value="${o[0]}" ${o[0]===room?'selected':''}>${esc(o[1])}</option>`).join('')}</select>${ic('updown',14)}</span>
 <div data-psoend style="margin-top:8px${room?';display:none':''}"><input name="loc" value="${esc(room?'':text)}" autocomplete="off" placeholder="Endereço ou nome do local"></div><span class="hint">A sala do sistema fica reservada no horário do encontro.</span><span class="err"></span></div>`;
const psoLocalLigar=f=>f.addEventListener('change',e=>{if(e.target.name==='room')f.querySelector('[data-psoend]').style.display=e.target.value?'none':'';});
const psoSalaOcupada=(room,d,hora,dur,x)=>room?conflict(room,d,mm(hora),mm(psoFim(hora,dur)),x?'rvP'+x.id:undefined):null;
const psoLideres=()=>MEMBERS.filter(m=>sxSitOf(m)==='ativo').map(m=>m.n).sort((a,b)=>a.localeCompare(b));
function psoLiderDlg(){
 const p=psoAtual();
 sxDlg('Líder responsável',esc(p.n),sxF('Líder',sxSel('lead',[['','Escolha o líder…'],...psoLideres()],p.lead)),sxOk('Salvar'));
 const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);if(!f.lead.value)return sxErr(f,'lead','Escolha o líder');p.lead=f.lead.value;psoSync();closeDlg();psoRe();toast('Líder atualizado');};
}

/* ---------- menu, rota e estado ---------- */
(()=>{const g=NAV.find(x=>x[0]==='Geral')[1].find(i=>i[0]==='comunidade')[3];g.splice(g.findIndex(x=>x[0]==='casas')+1,0,['pso-proj','Projetos sociais']);})();
Object.assign(S,{pso:null,psoTurma:null,psoTTab:'det',psoTab:'geral',psoAl:null,psoCh:null,psoTur:'',psoPlTab:'',psoPlT:null,psoPlM:null,psoPlMore:{}});
const psoPage=()=>{const p=S.pso&&psoBy(S.pso);if(!p){S.pso=null;return psoLista();}const t=psoTurmaBy(p,S.psoTurma);return S.psoAl?psoAlunoFicha(p):t?psoTurmaFicha(p,t):psoFicha(p);};
{const _ph=placeholder;placeholder=id=>id==='pso-proj'?psoPage():_ph(id);}
{const _nav=A.nav;A.nav=v=>{S.pso=null;S.psoTurma=null;S.psoAl=null;S.psoCh=null;_nav(v);};}
{const _r=render;render=function(){_r.apply(this,arguments);if(S.active==='pso-proj'&&S.pso&&!S.psoAl)requestAnimationFrame(tabInd);};}

/* ---------- lista ---------- */
function psoLista(){
 const al=PSO_PROJ.flatMap(p=>p.alunos),vis=al.filter(a=>psoEhVis(a.ref)).length,tur=PSO_PROJ.reduce((s,p)=>s+p.turmas.length,0),com=PSO_PROJ.filter(p=>psoFeitos(p).some(t=>Object.keys(t.pres).length)),avg=com.length?Math.round(com.reduce((s,p)=>s+psoRate(p),0)/com.length):0;
 return sxHead('Comunidade','Projetos sociais','Turmas por idade, alunos, encontros e chamada',`${rpBtn('projetos','presenca')}<button class="btn pri" data-a="psoNew">${ic('plus',15,2.2)}Novo projeto</button>`)
 +sxKpis([['Projetos',PSO_PROJ.length,PSO_PROJ.filter(p=>p.grad).length+' com graduação'],['Alunos',al.length,`${al.length-vis} ${al.length-vis===1?'membro':'membros'} e ${vis} ${vis===1?'visitante':'visitantes'}`],['Turmas',tur,'por faixa de idade'],['Presença média',avg+'%','nos últimos encontros']])
 +`<section class="card mtab rise" style="--d:2"><div class="trow hs thead"><span>Projeto</span><span>Ministério</span><span>Alunos</span><span>Presença</span><span>Último encontro</span><span></span></div>
 ${PSO_PROJ.map(p=>{const u=psoFeitos(p)[0];return `<div class="trow hs" tabindex="0" data-a="psoOpen" data-v="${p.id}">
  <span class="tn">${psoTile(p)}<span class="hn"><b>${esc(p.n)}</b><span>${p.grad?'Com graduação':'Sem graduação'} · ${p.turmas.length} ${p.turmas.length===1?'turma':'turmas'}</span></span></span>
  <span class="hl">${esc(p.min)}</span><span class="hp"><b>${p.alunos.length}</b></span><span class="hr"><b>${psoRate(p)}%</b></span>
  <span class="hlast">${u?`<span>${dmy(u.d)}</span>`:'<span class="soft">Nenhum ainda</span>'}</span><span class="tc">${ic('chevR',16)}</span></div>`;}).join('')}
 <div class="tfoot"><span>${PSO_PROJ.length} ${PSO_PROJ.length===1?'projeto':'projetos'}</span></div></section>`;
}

/* ---------- ficha (o desenho da ficha da Casa) ---------- */
function psoFicha(p){
 const tabs=[['geral','Visão geral'],['turmas','Turmas',p.turmas.length],['alunos','Alunos',p.alunos.length],['plan','Planejamento'],...(p.grad?[['grad','Graduação']]:[])];
 if(!tabs.some(t=>t[0]===S.psoTab))S.psoTab='geral';
 return `<nav class="crumb rise"><span class="soft">Comunidade</span>${ic('chevR',13,2)}<button class="lnk back" data-a="psoBack">Projetos sociais</button>${ic('chevR',13,2)}<span>${esc(p.n)}</span></nav>
 <header class="card prof rise" style="--d:1">
  <div class="pid">${psoTile(p,64)}<div class="pn"><h1>${esc(p.n)}</h1><p>${p.lead?'Líder: '+esc(p.lead)+' · ':''}Ministério de ${esc(p.min)} · ${p.grad?'com graduação':'sem graduação'}</p></div></div>
  <div class="pact">${rpBtn('projetos','presenca')}<button class="btn sec" data-a="nav" data-v="ag-pso">${ic('calendar',15)}Ver as escalas</button></div>
  <div class="ikpi hk"><div><b>${p.alunos.length}</b><span>Alunos</span></div><div><b>${p.turmas.length}</b><span>Turmas</span></div><div><b>${psoFeitos(p).length}</b><span>Encontros realizados</span></div><div><b>${psoRate(p)}%</b><span>Presença média</span></div></div>
  <div class="ptabs" role="tablist">${tabs.map(t=>`<button role="tab" class="${S.psoTab===t[0]?'on':''}" aria-selected="${S.psoTab===t[0]}" data-a="psoTab" data-v="${t[0]}">${t[1]}${t[2]?`<small>${t[2]}</small>`:''}</button>`).join('')}<span class="tind"></span></div>
 </header>
 <div class="rise" style="--d:2">${{geral:psoGeral,turmas:psoTurmas,alunos:psoAlunos,plan:psoPlan,grad:psoGrad}[S.psoTab](p)}</div>`;
}
function psoGeral(p){
 const ms=psoFeitos(p).slice(0,8).reverse(),profs=[...new Set(p.turmas.flatMap(t=>t.profs||[]))];
 return `<div class="pgrid"><div class="col">
  <section class="card pc"><div class="sh"><h2>Sobre o projeto</h2></div><dl class="kv grid2"><div><dt>Líder responsável</dt><dd>${p.lead?esc(p.lead):'<span class="soft">Não informado</span>'} <button class="lnk" data-a="psoLider">Trocar</button></dd></div><div><dt>Ministério responsável</dt><dd>Ministério de ${esc(p.min)}</dd></div><div><dt>Graduação</dt><dd>${p.grad?'Tem graduação'+(p.cert?' · emite certificado':''):'Não tem'}</dd></div><div><dt>Quem dá os encontros</dt><dd>${profs.length?profs.map(esc).join(', '):'<span class="soft">Ninguém ainda</span>'}</dd></div></dl></section>
  <section class="card pc"><div class="sh"><h2>Turmas</h2><button class="lnk" data-a="psoTab" data-v="turmas">Ver turmas ${ic('arrowR',14,2)}</button></div>${p.turmas.length?`<dl class="kv grid2">${p.turmas.map(t=>`<div><dt>${esc(t.n)} · ${psoFaixaIdade(t)}</dt><dd>${psoDias(t)} · ${ensHoraEv(t.hora)}</dd></div>`).join('')}</dl>`:'<p class="who" style="margin:0">Nenhuma turma ainda.</p>'}</section></div>
  <div class="col"><section class="card pc"><div class="sh"><h2>Presença</h2><span class="who">últimos ${ms.length} encontros</span></div>${ms.length?`<div class="hbars">${ms.map(t=>{const r=psoTxRate(t);return `<div class="hb" title="${fmtD(t.d)}"><span class="hbv">${r}%</span><span class="hbt"><i style="height:${r}%"></i></span><span class="hbl">${fmtD(t.d)}</span></div>`;}).join('')}</div>`:'<p class="who" style="margin:0">Nenhum encontro com chamada ainda.</p>'}</section></div></div>`;
}
function psoTurmas(p){
 return `<section class="card sx-list" aria-label="Turmas do projeto"><div class="sx-bar"><span class="who" style="margin:0">${p.turmas.length} ${p.turmas.length===1?'turma':'turmas'} · a turma é fixa, por faixa de idade</span><button class="btn pri sm" data-a="psoTurmaAdd">${ic('plus',14,2.2)}Nova turma</button></div>
  ${p.turmas.length?p.turmas.slice().sort((a,b)=>a.min-b.min).map(t=>{const n=psoAlunosDe(p,t.id).length;return `<div class="sx-r" tabindex="0" data-a="psoTurmaGo" data-v="${t.id}"><span class="sx-ti">${ic('users',18)}</span><span class="sx-m"><b>${esc(t.n)}</b><small>${psoFaixaIdade(t)} · ${psoDias(t)} · ${ensHoraEv(t.hora)}${t.local?' · '+esc(t.local):''}</small></span><span class="sx-c"></span><span class="sx-s"><small>${n} ${n===1?'aluno':'alunos'}${(t.profs||[]).length?' · '+t.profs.map(x=>esc(x.split(' ')[0])).join(', '):''}</small></span><span class="sx-ch">${ic('chevR',16)}</span></div>`;}).join(''):ensEmpty('Nenhuma turma ainda.','Crie a turma com a faixa de idade, os dias e o horário.')}</section>`;
}
const psoChips=p=>p.turmas.length>1?`<div class="chips">${[['','Todas'],...p.turmas.map(t=>[t.id,t.n])].map(c=>`<button class="chipf ${S.psoTur===c[0]?'on':''}" data-a="psoTur" data-v="${c[0]}">${esc(c[1])}</button>`).join('')}</div>`:'';
function psoAlunos(p,tid){
 const l=psoAlunosDe(p,tid||S.psoTur).slice().sort((a,b)=>psoPes(a.ref).n.localeCompare(psoPes(b.ref).n)),ult=psoFeitos(p).slice(0,6).reverse();
 return `<section class="card mtab"><div class="tbar">${tid?'':psoChips(p)}<span class="who" style="margin-right:auto"><b style="color:var(--ink)">${l.length}</b> ${l.length===1?'aluno':'alunos'}</span><button class="btn pri sm" data-a="psoAlAdd">${ic('plus',14,2.2)}Adicionar aluno</button></div>
  ${l.length?`<div class="trow hpp thead"><span>Nome</span><span>Vínculo</span><span>Turma</span><span>Presença recente</span><span></span></div>${l.map(a=>{const x=psoPes(a.ref),t=psoTurmaBy(p,a.turma);return `<div class="trow hpp" tabindex="0" data-a="psoAlOpen" data-v="${a.ref}" style="cursor:pointer"><span class="tn">${psoPav(a.ref)}<span><b>${esc(x.n)}</b><span class="who" style="display:block">${psoIdade(x)} anos${p.grad?' · '+psoGrauTxt(a):''}${a.alg?' <em class="tag kd-al">Alergia</em>':''}</span></span></span>
   <span class="hrole"><span class="stp" style="--c:${psoEhVis(a.ref)?'var(--st-ace)':'var(--st-int)'};--b:${psoEhVis(a.ref)?'var(--st-ace-bg)':'var(--st-int-bg)'}"><i></i>${psoEhVis(a.ref)?'Visitante':'Membro'}</span></span>
   <span class="hsince">${esc(t?t.n:'—')}</span><span class="hdots">${ult.filter(m=>m.pres[a.ref]!==undefined).map(m=>`<i class="${m.pres[a.ref]?'on':''}" title="${fmtD(m.d)}: ${m.pres[a.ref]?'presente':'ausente'}"></i>`).join('')}</span><span class="hact">${ic('chevR',16)}</span></div>`;}).join('')}`:ensEmpty('Nenhum aluno ainda.','Adicione um membro ou cadastre um visitante.')}</section>`;
}
/* ficha da turma, a mesma da turma do Ensino: Detalhes, Alunos e Presença (a chamada de cada encontro, sem módulos) */
function psoTurmaFicha(p,t){
 const al=psoAlunosDe(p,t.id),enc=p.treinos.filter(x=>x.turma===t.id),fe=enc.filter(x=>x.done),com=fe.filter(x=>Object.keys(x.pres).length),pm=com.length?Math.round(com.reduce((s,x)=>s+psoTxRate(x),0)/com.length):null;
 if(!['det','al','pre'].includes(S.psoTTab))S.psoTTab='det';
 const corpo={det:psoTurmaDet,al:(p,t)=>psoAlunos(p,t.id),pre:psoPresenca}[S.psoTTab];
 return ensHead({crumbs:`<span class="soft">Comunidade</span>${ic('chevR',13,2)}<button class="lnk back" data-a="psoBack">Projetos sociais</button>${ic('chevR',13,2)}<button class="lnk back" data-a="psoTurmaBack">${esc(p.n)}</button>${ic('chevR',13,2)}<span>${esc(t.n)}</span>`,
  title:t.n,sub:`${esc(p.n)} · ${psoFaixaIdade(t)} · ${psoDias(t)} · ${ensHoraEv(t.hora)}`,pact:`<button class="btn sec" data-a="psoTurmaEdit" data-v="${t.id}">${ic('pen',15)}Editar</button>`+rpBtn('projetos','presenca'),
  kpis:[[al.length,'Alunos'],[fe.length,'Encontros realizados'],[pm==null?'—':pm+'<small class="kof">%</small>','Presença média']],
  tabs:[['det','Detalhes','psoTTab',null],['al','Alunos','psoTTab',al.length],['pre','Presença','psoTTab',fe.length+'/'+enc.length]],tab:S.psoTTab})+`<div class="rise" style="--d:2">${corpo(p,t)}</div>`;
}
function psoTurmaDet(p,t){
 const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 return `<section class="card pc sec"><div class="sh"><h2>Informações</h2></div><dl class="kv grid2">${kv('Projeto',esc(p.n))}${kv('Turma',esc(t.n))}${kv('Idade',psoFaixaIdade(t))}${kv('Dias e horário',psoDias(t)+' · '+ensHoraEv(t.hora))}${kv('Duração de cada encontro',t.dur+' min')}${kv('Local',esc(t.local||''))}${kv('Quem dá os encontros',(t.profs||[]).map(esc).join(', '))}</dl></section>`;
}
function psoPresenca(p,t){
 if(S.psoCh){const x=p.treinos.find(z=>z.id===S.psoCh);if(x&&x.turma===t.id)return psoChamada(p,x);S.psoCh=null;}
 const l=p.treinos.filter(x=>x.turma===t.id).sort(ensCmp),fe=l.filter(x=>x.done).length,res=l.filter(x=>!x.done&&x.d<NOWD).length;
 return ensPresLista(`${l.length} ${l.length===1?'encontro':'encontros'} · ${fe} realizados · ${res} a resolver`,`<button class="btn sec sm" data-a="psoPlanTurma" data-v="${t.id}">${ic('calendar',14)}Marcar datas no Planejamento</button>`,
  l.map(x=>{const k=Object.keys(x.pres),n=k.filter(i=>x.pres[i]).length,pend=!x.done&&x.d<NOWD;return ensPresRow({a:'psoCall',v:x.id,d:x.d,titulo:esc(x.desc||'Encontro'),
   meta:[wd(x.d),ensHoraEv(x.hora),x.loc?esc(x.loc):'',x.profs.length?x.profs.map(esc).join(', '):'professor a definir'].filter(Boolean).join(' · '),
   st:x.done?'realizado':pend?'resolver':'agendado',sit:x.done?(k.length?n+' de '+k.length+' presentes':'chamada sem alunos'):pend?'chamada pendente':nxEncWhen(x.d)});}),
  ['Nenhum encontro ainda.','Marque os encontros no Planejamento.']);
}
function psoChamada(p,x){
 const t=psoTurmaBy(p,x.turma),refs=[...new Set([...(x.done?Object.keys(x.pres):[]),...psoAlunosDe(p,t.id).map(a=>a.ref)])];mtStart(x);
 return mtPanel({title:`Chamada · ${wd(x.d)}, ${fmtD(x.d)}`,sub:`${esc(p.n)} · ${esc(t.n)} · ${ensHoraEv(x.hora)}`,date:x.d,dateEditable:false,
  fields:[{name:'desc',label:'Como foi o encontro?',opt:true,ph:'O que foi trabalhado',value:x.desc}],
  people:refs.map(r=>({id:r,n:psoPes(r).n,role:psoEhVis(r)?'Visitante':'Membro',av:psoPav(r),on:!!x.pres[r],why:x.why[r]||''})),
  onBack:()=>{S.psoCh=null;psoRe();},
  onSave:data=>{x.desc=data.f.desc;x.pres={};x.why={};refs.forEach(r=>{x.pres[r]=data.pres[r];x.why[r]=data.why[r];});x.done=true;S.psoCh=null;psoRe();toast(`Chamada salva · ${refs.filter(r=>x.pres[r]).length} de ${refs.length} presentes`);}});
}
function psoGrad(p){
 const usa=n=>p.alunos.filter(a=>a.faixa===n).length;
 return `<section class="card pc"><div class="sh"><h2>Faixas e graus</h2><button class="btn pri sm" data-a="psoFxAdd">${ic('plus',14,2.2)}Nova faixa</button></div><label class="tog" style="margin-bottom:12px"><input type="checkbox" data-psocert ${p.cert?'checked':''}><span class="sw"></span><span><b>Emite certificado de graduação</b><small>Na troca de faixa (não de grau), o certificado é emitido sozinho pela Secretaria.</small></span></label><p class="who" style="margin:-4px 0 12px">Na ordem em que o aluno avança. Cada faixa diz quantos graus tem.</p>
  ${p.faixas.length?`<div class="kz-list">${p.faixas.map((x,i)=>`<div class="kz-row"><span class="kz-tx2"><b>${i+1}. ${esc(x.n)}</b><small>${usa(x.n)} ${usa(x.n)===1?'aluno':'alunos'} nesta faixa</small></span>
    <span class="ax-step"><button type="button" data-a="psoFxG" data-v="${i}|-1" ${x.g<=0?'disabled':''} aria-label="Menos um grau">${ic('minus',14,2.4)}</button><input value="${x.g}" readonly aria-label="Graus da faixa ${esc(x.n)}"><button type="button" data-a="psoFxG" data-v="${i}|1" ${x.g>=10?'disabled':''} aria-label="Mais um grau">${ic('plus',14,2.4)}</button></span><span class="who">graus</span>
    <button class="btn sec sm" data-a="psoFxUp" data-v="${i}" ${i?'':'disabled'}>Subir</button>${usa(x.n)?'':`<button class="ibtn sm" data-a="psoFxDel" data-v="${i}" aria-label="Excluir faixa" title="Excluir faixa">${ic('x',14)}</button>`}</div>`).join('')}</div>`:ensEmpty('Nenhuma faixa ainda.','Cadastre as faixas na ordem.')}</section>`;
}

/* ---------- Planejamento: aba da ficha, no padrão de Ensino › Planejamento (A resolver e Calendário).
 * Os encontros nascem e mudam aqui (data, turma, professor, local); a chamada é a Presença da turma. ---------- */
const psoVazias=(p,t,de=NOWD,ate=ensAddD(NOWD,27))=>{const o=[];for(let d=de<NOWD?NOWD:de;d<=ate;d=ensAddD(d,1))if(t.days.includes(ensDow(d))&&!(t.skip||[]).includes(d)&&!p.treinos.some(x=>x.turma===t.id&&x.d===d))o.push(d);return o;};
/* a convocação de um encontro, lida da escala do projeto */
const psoConv=(p,x)=>{const e=ESCALAS.find(z=>z.pso===p.id),d=e&&e.dates.find(z=>z.ev===psoEvId(x)),b=d&&d.blocks.find(z=>z.pso);return b?b.members:[];};
const psoCvSt=(p,x)=>{const s=psoConv(p,x).map(m=>m.st);return !s.length?null:s.includes('recusado')?'recusado':s.includes('aguardando')?'aguardando':'confirmado';};
const psoFuturo=x=>!x.done&&x.d>=NOWD;
const psoPend=(p,x)=>psoFuturo(x)&&(!x.profs.length||psoCvSt(p,x)==='recusado');
/* conflito: mesmo professor ou mesmo local, no mesmo horário, em qualquer projeto */
function psoConfl(){
 const L=PSO_PROJ.flatMap(p=>p.treinos.filter(psoFuturo).map(x=>({p,x,t:psoTurmaBy(p,x.turma)}))),m=new Map(),pares=[];
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];
  if(a.x.d!==b.x.d||!(ensMinH(a.x.hora)<ensMinH(b.x.hora)+b.t.dur&&ensMinH(b.x.hora)<ensMinH(a.x.hora)+a.t.dur))continue;
  const pf=a.x.profs.filter(n=>b.x.profs.includes(n)),lc=!!a.x.loc&&norm(a.x.loc)===norm(b.x.loc);if(!pf.length&&!lc)continue;pares.push({a,b,pf,lc});
  [[a,b],[b,a]].forEach(([y,z])=>{if(!m.has(y.x.id))m.set(y.x.id,[]);m.get(y.x.id).push({com:z,pf,lc});});}
 return {m,pares};
}
const psoConflTxt=c=>c.map(z=>[z.pf.length?`${z.pf.join(', ')} também em ${z.com.p.n} · ${z.com.t.n} às ${z.com.x.hora}`:'',z.lc?`mesmo local e horário de ${z.com.p.n} · ${z.com.t.n}`:''].filter(Boolean).join(' · ')).join(' | ');
function psoSelo(p,x){
 const z=x.done?['ok','Realizado']:x.d<NOWD?['none','Chamada pendente']:{confirmado:['ok','Confirmado'],aguardando:['wait','Aguardando'],recusado:['acao','Recusou']}[psoCvSt(p,x)]||['none','Sem professor'];
 return `<span class="kpq off"><i class="escd ${z[0]}"></i>${z[1]}</span>`;
}
function psoCelula(p,x,cf){
 const c=cf.m.get(x.id),t=psoTurmaBy(p,x.turma),mv=psoFuturo(x);
 return `<button class="kpa ens-ev${c?' cf':''}${x.done?' done':''}" ${mv?`draggable="true" data-psot="${x.id}"`:''} data-a="psoCel" data-v="${x.id}" title="${esc(c?'Conflito: '+psoConflTxt(c):mv?'Arraste para outro dia desta turma ou clique para editar':'Abrir a chamada')}"><span class="kpx"><b>${x.hora} · ${esc(t.n)}</b><small>${ic('pin',12,2)} ${esc(x.loc||'Local a definir')}</small><small>${esc(x.profs.map(n=>n.split(' ')[0]).join(', '))||'Sem professor'}</small><span class="ens-sl">${psoSelo(p,x)}${c?`<span class="ens-al">${ic('alert',12,2.2)}Conflito</span>`:''}</span></span></button>`;
}
function psoPlan(p){
 if(!p.turmas.length)return `<section class="card">${ensEmpty('Nenhuma turma ainda.','Crie uma turma para planejar os encontros.')}</section>`;
 const cf=psoConfl(),fut=p.treinos.filter(psoFuturo),vz=p.turmas.reduce((s,t)=>s+psoVazias(p,t).length,0),sp=fut.filter(x=>psoPend(p,x)).length,ag=fut.filter(x=>psoCvSt(p,x)==='aguardando').length,rc=fut.filter(x=>psoCvSt(p,x)==='recusado').length;
 const nc=cf.pares.filter(c=>c.a.p===p||c.b.p===p).length,pend=vz+sp,tab=S.psoPlTab||(pend?'pend':'cal');
 const cards=sxKpis([['A resolver',pend,`${vz} ${vz===1?'data sem encontro':'datas sem encontro'} · ${sp} ${sp===1?'encontro sem professor':'encontros sem professor'}`,pend?'var(--st-sol)':''],['Encontros marcados',fut.length,'de hoje em diante'],['Aguardando professor',ag,rc?`${rc} ${rc===1?'recusou':'recusaram'}`:'convocações sem resposta',ag||rc?'var(--st-sol)':''],['Conflitos',nc,nc?'professor ou local no mesmo horário':'nenhum cruzamento',nc?'var(--st-rec)':'']]);
 const tabs=`<div class="utabs rise" style="--d:2" role="tablist">${[['pend','A resolver',pend],['cal','Calendário',nc]].map(x=>`<button role="tab" class="${tab===x[0]?'on':''}" aria-selected="${tab===x[0]}" data-a="psoPlTab" data-v="${x[0]}">${x[1]}${x[2]?`<span class="bdg">${x[2]}</span>`:''}</button>`).join('')}</div>`;
 return `<div class="row2 rise" style="justify-content:flex-end;margin-bottom:12px"><button class="btn sec" data-a="nav" data-v="ag-pso">${ic('calendar',15)}Ver na Agenda</button><button class="btn pri" data-a="psoNovoTreino">${ic('plus',15,2.2)}Novo encontro</button></div>`
  +cards+ensNote('<b>As escalas e a Agenda nascem daqui.</b> <small>Cada encontro planejado convoca o professor na escala e aparece na Agenda.</small>')+tabs+(tab==='cal'?psoPlCal(p,cf):psoPlPend(p));
}
/* A resolver, por turma: as datas dos dias da turma ainda sem encontro (próximas 4 semanas) e os encontros sem professor ou recusados */
function psoPlPend(p){
 const G=p.turmas.map(t=>({t,v:psoVazias(p,t),l:p.treinos.filter(x=>x.turma===t.id&&psoPend(p,x)).sort(ensCmp)})).filter(g=>g.v.length||g.l.length);
 if(!G.length)return `<section class="card kz-card rise" style="--d:3"><p class="kz-ok">${ic('check',15,2.4)}Tudo certo: todas as datas têm encontro e todos os encontros têm professor.</p></section>`;
 const g=G.find(x=>x.t.id===S.psoPlT)||G[0],t=g.t,mais=S.psoPlMore[t.id],v=mais?g.v:g.v.slice(0,6),tile=txt=>ensTile(p,txt);
 const tabs=`<div class="ens-ptabs" role="tablist" aria-label="Turmas">${G.map(x=>`<button role="tab" class="${x===g?'on':''}" aria-selected="${x===g}" data-a="psoPlT" data-v="${x.t.id}"><i class="kz-sq" style="background:var(--tone-${p.tone}-ink)"></i>${esc(x.t.n)}<span class="bdg">${x.v.length+x.l.length}</span></button>`).join('')}</div>`;
 return `<section class="card kz-card ens-pl rise" style="--d:3">${tabs}<div class="kp-g"><div class="kp-gh"><span class="who">${g.v.length} ${g.v.length===1?'data sem encontro':'datas sem encontro'} · ${g.l.length} ${g.l.length===1?'encontro a resolver':'encontros a resolver'} · ${psoDias(t)}, ${ensHoraEv(t.hora)}</span>${g.v.length?`<button class="btn pri sm" data-a="psoPreencher" data-v="${t.id}">${ic('calendar',13)}Preencher as datas com a repetição</button>`:''}</div>
  ${v.map(d=>`<div class="kz-row">${tile(+d.slice(8))}<span class="kz-tx2"><b>${wd(d)}, ${dBR(d).slice(0,5)} · ${t.hora}</b><small>Dia da turma sem encontro · escolha o professor e o local</small></span><button class="btn sec sm" data-a="psoVazia" data-v="${t.id}|${d}">Planejar</button></div>`).join('')}
  ${g.l.map(x=>`<div class="kz-row">${tile(+x.d.slice(8))}<span class="kz-tx2"><b>${wd(x.d)}, ${dBR(x.d).slice(0,5)} · ${x.hora}</b><small>${!x.profs.length?'Sem professor':esc(psoConv(p,x).filter(m=>m.st==='recusado').map(m=>m.n).join(', '))+' recusou; escolha outro professor ou outra data'}</small></span><button class="btn sec sm" data-a="psoCel" data-v="${x.id}">${x.profs.length?'Trocar professor':'Escolher professor'}</button></div>`).join('')}
  ${g.v.length>6?`<button class="btn sec sm" style="align-self:flex-start;margin-top:8px" data-a="psoPlMais" data-v="${t.id}">${mais?'Mostrar menos':'Mostrar tudo ('+g.v.length+' datas)'}</button>`:''}</div></section>`;
}
/* Calendário (a mesma grade do Ensino): linhas = turmas, colunas = dias do mês; arraste um encontro para outro dia da MESMA turma */
function psoPlCal(p,cf){
 const T=p.turmas.slice().sort((a,b)=>a.min-b.min),hoje=NOWD.slice(0,7),ym=S.psoPlM||hoje,[y,m]=ym.split('-').map(Number),nd=new Date(y,m,0).getDate(),days=Array.from({length:nd},(_,i)=>`${ym}-${String(i+1).padStart(2,'0')}`);
 const first=[hoje,...p.treinos.map(x=>x.d.slice(0,7))].sort()[0],last=ensAddD(NOWD,180).slice(0,7),label=MONTHS[m-1][0].toUpperCase()+MONTHS[m-1].slice(1)+' '+y,we=d=>ensDow(d)===0||ensDow(d)===6;
 const noMes=t=>p.treinos.filter(x=>x.turma===t.id&&x.d.startsWith(ym)).sort(ensCmp),VZ=new Map(T.map(t=>[t.id,new Set(psoVazias(p,t,days[0],days[nd-1]))]));
 const vazia=(t,d)=>`<button class="kpa empty need ens-vz" data-a="psoVazia" data-v="${t.id}|${d}" title="Dia da turma sem encontro"><span class="kpadd">${ic('plus',13,2.2)}Novo encontro</span></button>`;
 const cell=(t,d)=>{const es=p.treinos.filter(x=>x.turma===t.id&&x.d===d);return `<div class="kpc ens-d${we(d)?' we':''}${d===NOWD?' now':''}${d<NOWD?' past':''}" data-turma="${t.id}" data-d="${d}">${es.map(x=>psoCelula(p,x,cf)).join('')}${!es.length&&VZ.get(t.id).has(d)?vazia(t,d):''}</div>`;};
 const pares=cf.pares.filter(c=>c.a.p===p||c.b.p===p);
 return `<div class="kp-bar rise" style="--d:3"><div class="fi-mbar fd-tb"><div class="mp"><button class="ibtn" data-a="psoPlM" data-v="-1" aria-label="Mês anterior" ${ym<=first?'disabled':''}>${ic('chevL',16,2)}</button>
   <button type="button" class="mp-btn fd-pick" data-a="psoPlM" data-v="0" title="Voltar para o mês atual">${ic('calendar',16)}<b>${label}</b>${ym===hoje?'<em>mês atual</em>':''}</button>
   <button class="ibtn" data-a="psoPlM" data-v="1" aria-label="Próximo mês" ${ym>=last?'disabled':''}>${ic('chevR',16,2)}</button></div></div></div>
 <div class="sx-note sm rise" style="--d:3;--c:var(--brand-text);margin:0">${ic('info',13,2)}<span><b>Cada linha é uma turma; cada coluna, um dia.</b> <small>As caixas tracejadas são os dias da turma ainda sem encontro: toque numa para escolher o professor e o local. Arraste um encontro para outro dia da mesma turma (a Escala e a Agenda acompanham) ou toque nele para editar.</small></span></div>
 <div class="kp-leg rise" style="--d:3"><span><i class="escd ok"></i>Professor confirmado</span><span><i class="escd wait"></i>Aguardando professor</span><span><i class="escd acao"></i>Professor recusou</span><span><i class="escd none"></i>Sem professor</span><span><i class="ens-lgv"></i>Dia da turma sem encontro</span><span class="ens-al">${ic('alert',12,2.2)}Conflito: mesmo professor ou mesmo local, no mesmo horário</span></div>
 <section class="card kpg kp-grid ens-g rise" style="--d:4"><div class="kpl" style="grid-template-columns:minmax(200px,230px) repeat(${nd},minmax(140px,1fr))">
  <div class="kph cor"></div>${days.map(d=>`<div class="kph${we(d)?' we':''}${d===NOWD?' now':''}"><b>${+d.slice(8)}</b><span>${wd(d)}</span>${d===NOWD?'<em>hoje</em>':''}</div>`).join('')}
  ${T.map(t=>{const n=noMes(t).length;return `<div class="kpt2">${ensTile(p,ic('users',16))}<span class="kz-tx2"><b>${esc(t.n)}</b><small>${n} ${n===1?'encontro':'encontros'} no mês · ${psoDias(t)}, ${ensHoraEv(t.hora)}</small></span></div>${days.map(d=>cell(t,d)).join('')}`;}).join('')}
 </div></section>
 <div class="kp-days">${T.map((t,i)=>{const L=noMes(t),V=[...VZ.get(t.id)],R=[...L.map(x=>[x.d,psoCelula(p,x,cf)]),...V.map(d=>[d,vazia(t,d)])].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);return `<section class="card kz-card rise" style="--d:${4+(i%6)}"><div class="kp-gh"><b>${esc(t.n)}</b><span class="who">${L.length} no mês${V.length?' · '+V.length+(V.length===1?' data sem encontro':' datas sem encontro'):''}</span></div>${R.length?R.map(r=>`<div class="kp-dr"><b>${wd(r[0])}, ${fmtD(r[0])}</b>${r[1]}</div>`).join(''):'<p class="who" style="margin:0">Nenhum encontro neste mês.</p>'}</section>`;}).join('')}</div>
 ${pares.length?`<section class="card kz-card rise" style="--d:5"><div class="kz-h"><h2>Conflitos · ${pares.length}</h2><span class="who">Encontros que se cruzam</span></div>${pares.map(c=>{const meu=c.a.p===p?c.a:c.b,o=meu===c.a?c.b:c.a;return `<div class="kz-row"><span class="kp-ti mute" style="color:var(--st-rec)">${ic('alert',16)}</span><span class="kz-tx2"><b>${wd(meu.x.d)}, ${dBR(meu.x.d).slice(0,5)} · ${meu.x.hora}</b><small>${[c.pf.length?esc(c.pf.join(', '))+' em dois encontros':'',c.lc?'mesmo local ('+esc(meu.x.loc)+')':''].filter(Boolean).join(' · ')} · ${esc(meu.t.n)} × ${esc(o.p.n)} · ${esc(o.t.n)}</small></span><button class="btn sec sm" data-a="psoCel" data-v="${meu.x.id}">Abrir</button></div>`;}).join('')}</section>`:''}`;
}
/* arrastar e soltar: só dentro da linha da turma */
{let drag=null;
 const cells=()=>$$('.ens-d');
 document.addEventListener('dragstart',ev=>{const b=ev.target.closest&&ev.target.closest('[data-psot][draggable=true]');if(!b)return;const p=psoAtual(),x=p&&p.treinos.find(z=>z.id===b.dataset.psot);if(!x)return;drag=x;ev.dataTransfer.setData('text/plain',x.id);ev.dataTransfer.effectAllowed='move';b.classList.add('drag');cells().forEach(c=>{if(c.dataset.turma===x.turma&&c.dataset.d>=NOWD)c.classList.add('ok');});});
 document.addEventListener('dragend',()=>{if(!drag)return;drag=null;$$('.ens-ev.drag').forEach(z=>z.classList.remove('drag'));cells().forEach(c=>c.classList.remove('ok','over'));});
 document.addEventListener('dragover',ev=>{const c=drag&&ev.target.closest&&ev.target.closest('.ens-d');if(!c||c.dataset.turma!==drag.turma||c.dataset.d<NOWD)return;ev.preventDefault();ev.dataTransfer.dropEffect='move';if(!c.classList.contains('over')){cells().forEach(z=>z.classList.remove('over'));c.classList.add('over');}});
 document.addEventListener('drop',ev=>{const c=drag&&ev.target.closest&&ev.target.closest('.ens-d');if(!c||c.dataset.turma!==drag.turma||c.dataset.d<NOWD)return;ev.preventDefault();const id=drag.id,d=c.dataset.d;drag=null;cells().forEach(z=>z.classList.remove('ok','over'));A.psoMover(id+'|'+d);});
}
/* ---------- diálogo Planejar encontro (o mesmo desenho do Planejar encontro do Ensino) ---------- */
function psoPlanejar(id,opt){
 opt=opt||{};const p=psoAtual();if(!p.turmas.length){toast('Crie uma turma primeiro');return;}
 const x=id?p.treinos.find(z=>z.id===id):null;if(id&&!x)return;
 const t=psoTurmaBy(p,x?x.turma:opt.tid||S.psoPlT)||p.turmas[0],data=!x&&!!opt.tid&&!!opt.d;
 const v={d:opt.d||(x?x.d:psoVazias(p,t)[0]||''),hora:opt.hora||(x?x.hora:t.hora),loc:opt.loc!=null?opt.loc:(x?x.loc:t.local||''),room:x?x.room||'':t.room||''};
 let profs=(opt.profs||(x?x.profs:t.profs)||[]).slice();
 const m=psoMinist(p),time=m.id?mnPpl(m).map(z=>z.n):[],pool=[...profs.filter(n=>!time.includes(n)),...time];
 const cv=x&&psoFuturo(x)?psoConv(p,x):[],semProf=p.treinos.filter(z=>z!==x&&z.turma===t.id&&psoFuturo(z)&&!z.profs.length).length;
 const conv=(z,i)=>`<div class="kz-row" style="padding:8px 0;min-height:0">${sxAv(z.n)}<span class="kz-tx2"><b>${esc(z.n)}</b><small>Professor</small></span>${ENS_CV[z.st]?sxPill(ENS_CV[z.st][0],ENS_CV[z.st][1],ENS_CV[z.st][2]):''}${z.st==='aguardando'?`<button type="button" class="btn sec sm" data-a="psoConvSet" data-v="${x.id}|${i}|confirmado">Aceitou</button><button type="button" class="btn sec sm" data-a="psoConvSet" data-v="${x.id}|${i}|recusado">Recusou</button>`:`<button type="button" class="btn sec sm" data-a="psoConvSet" data-v="${x.id}|${i}|${z.st==='recusado'?'confirmado':'aguardando'}">${z.st==='recusado'?'Marcar como aceito':'Voltar a pendente'}</button>`}</div>`;
 openDlg(`${dlgHead(data?'Planejar data':x?'Editar encontro':'Novo encontro',esc(p.n)+' · '+esc(t.n)+(data?' · '+wd(opt.d)+', '+dBR(opt.d)+' · dia da turma':''))}
  <form class="fgrid" id="psoPLF" novalidate style="grid-template-columns:1fr 1fr">
   ${!x&&!data?ensFl('Turma',`<span class="selw"><select name="turma" id="psoPTu">${p.turmas.map(z=>`<option value="${z.id}" ${z===t?'selected':''}>${esc(z.n+' · '+psoFaixaIdade(z))}</option>`).join('')}</select>${ic('updown',14)}</span>`,1):''}
   ${ensFl('Data',`<input name="d" type="date" value="${v.d}">`)}${ensFl('Hora',`<input name="hora" type="time" value="${v.hora}">`)}
   <div class="fld wide" id="psoPFld"><span class="fl">Professores</span><div class="mtf-sel" id="psoPS" style="margin-top:0"></div><div class="mtf-list" id="psoPP" style="max-height:176px;margin-top:8px"></div><span class="hint">Do Ministério de ${esc(p.min)}. Quem muda recomeça como aguardando na escala.</span><span class="err"></span></div>
   ${semProf?`<label class="tog wide"><input type="checkbox" name="irm"><span class="sw"></span><span><b>Usar os mesmos professores nos outros encontros desta turma</b><small>${semProf} ${semProf===1?'encontro ainda sem professor':'encontros ainda sem professor'}.</small></span></label>`:''}
   ${psoLocalFld(v.room,v.loc,'Local')}
   ${cv.length?`<div style="grid-column:1/-1"><p class="fsec">${ic('hand',15)}Convocação na escala</p>${cv.map(conv).join('')}</div>`:''}
   <div class="dfoot"><span style="margin-right:auto;display:flex;gap:8px;flex-wrap:wrap">${data?`<button type="button" class="btn sec" data-a="psoPular" data-v="${t.id}|${opt.d}">Pular esta data</button>`:''}${x&&!x.done?`<button type="button" class="btn sec" data-a="psoTreinoRm" data-v="${x.id}">Remover este encontro</button>`:''}</span><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${x?'Salvar':'Agendar encontro'}</button></div></form>`,'lg');
 const f=$('#psoPLF');psoLocalLigar(f);
 if(!x&&!data)$('#psoPTu').addEventListener('change',ev=>psoPlanejar(null,{tid:ev.target.value}));
 const paint=()=>{$('#psoPS').innerHTML=profs.length?profs.map(n=>`<span class="mtf-chip">${mnAv(n)}${esc(n.split(' ').slice(0,2).join(' '))}<button type="button" data-rm="${esc(n)}" aria-label="Tirar ${esc(n)}">${ic('x',11,2.4)}</button></span>`).join(''):`<div class="mtf-empty">${ic('users',18)}<span>Escolha um ou mais professores abaixo.</span></div>`;
  $('#psoPP').innerHTML=pool.map(n=>`<button type="button" class="mtf-p ${profs.includes(n)?'on':''}" data-p="${esc(n)}">${mnAv(n)}<span class="dkt"><b>${esc(n)}</b><span>${profs.includes(n)?'Dá este encontro':'Ministério de '+esc(p.min)}</span></span><i class="mtf-ck">${ic('check',12,2.6)}</i></button>`).join('')||'<p class="who">O ministério ainda não tem pessoas.</p>';};
 paint();
 f.addEventListener('click',ev=>{const r=ev.target.closest('[data-rm]'),q=ev.target.closest('[data-p]');if(!r&&!q)return;if(r)profs=profs.filter(z=>z!==r.dataset.rm);else profs=profs.includes(q.dataset.p)?profs.filter(z=>z!==q.dataset.p):[...profs,q.dataset.p];$('#psoPFld').classList.remove('bad');paint();});
 f.addEventListener('input',ev=>ev.target.closest('.fld')?.classList.remove('bad'));
 f.addEventListener('submit',ev=>{ev.preventDefault();const fd=new FormData(f);let ok=true;
  const bad=(n,msg)=>{const i=f.elements[n];i.closest('.fld').classList.add('bad');i.closest('.fld').querySelector('.err').textContent=msg;if(ok)i.focus();ok=false;};
  const d=fd.get('d'),hora=fd.get('hora'),room=fd.get('room'),loc=room?slById(room).n:fd.get('loc').trim();
  if(!d)bad('d','Escolha a data');else if(p.treinos.some(z=>z!==x&&z.turma===t.id&&z.d===d))bad('d','Essa turma já tem encontro nessa data');
  if(!hora)bad('hora','Informe a hora');
  const rec=cv.find(z=>z.st==='recusado'&&profs.includes(z.n));
  if(!profs.length||rec){$('#psoPFld').classList.add('bad');$('#psoPFld .err').textContent=rec?`${rec.n.split(' ')[0]} recusou este encontro; tire-o ou escolha outro professor`:'Escolha ao menos um professor';ok=false;}
  if(!loc)bad('loc','Informe o local');
  const oc=d&&hora?psoSalaOcupada(room,d,hora,t.dur,x):null;if(oc)bad('room',`${loc} está ocupada nesse horário: ${oc.l}`);
  if(!ok)return;
  const z=x||psoTreinoNovo(p,t,d,hora);Object.assign(z,{d,hora,loc,room,profs:profs.slice()});
  if(fd.has('irm'))p.treinos.forEach(o=>{if(o!==z&&o.turma===t.id&&psoFuturo(o)&&!o.profs.length)o.profs=profs.slice();});
  psoSync();closeDlg();psoRe();toast(`${x?'Encontro atualizado':'Encontro agendado'} · ${dBR(d).slice(0,5)} · convocação enviada a ${profs.map(n=>n.split(' ')[0]).join(', ')}`);});
}

/* ---------- ficha do aluno ---------- */
function psoAlunoFicha(p){
 const a=p.alunos.find(z=>z.ref===S.psoAl);if(!a){S.psoAl=null;return psoFicha(p);}
 const x=psoPes(a.ref),t=psoTurmaBy(p,a.turma),pr=psoPresAl(p,a.ref),tr=psoFeitos(p).filter(m=>m.pres[a.ref]!==undefined),mn=psoMenor(x);
 const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 return `<nav class="crumb rise"><span class="soft">Comunidade</span>${ic('chevR',13,2)}<button class="lnk back" data-a="psoBack">Projetos sociais</button>${ic('chevR',13,2)}${S.psoTurma&&t?`<button class="lnk back" data-a="psoTurmaBack">${esc(p.n)}</button>${ic('chevR',13,2)}<button class="lnk back" data-a="psoAlBack">${esc(t.n)}</button>`:`<button class="lnk back" data-a="psoAlBack">${esc(p.n)}</button>`}${ic('chevR',13,2)}<span>${esc(x.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid">${pav(x.n,x.tone,'xl')}<div class="pn"><h1>${esc(x.n)}</h1><p>${psoEhVis(a.ref)?'Visitante':'Membro'} · ${psoIdade(x)} anos · ${esc(t?t.n:'sem turma')}</p></div></div>
  <div class="pact">${p.grad&&p.faixas.length?`<button class="btn pri" data-a="psoGradAl">${ic('award',15)}Atualizar graduação</button>`:''}</div>
  <div class="ikpi hk">${p.grad?`<div><b>${esc(a.faixa||'—')}</b><span>Faixa</span></div><div><b>${a.grau}</b><span>Grau</span></div>`:''}<div><b>${pr==null?'—':pr+'%'}</b><span>Presença</span></div><div><b>${tr.length}</b><span>Encontros com chamada</span></div></div></header>
 <div class="pgrid rise" style="--d:2"><div class="col">
  <section class="card pc"><div class="sh"><h2>Dados</h2></div><dl class="kv grid2">${kv('Nascimento',x.nasc?dmy(x.nasc):'')}${kv('Telefone',esc(x.ph||''))}${kv('E-mail',esc((psoEhVis(a.ref)?x.em:x.e)||''))}${kv('Turma',t?esc(t.n)+' · '+psoDias(t)+' · '+ensHoraEv(t.hora):'')}${kv('No projeto desde',dmy(a.desde))}</dl></section>
  ${mn?`<section class="card pc"><div class="sh"><h2>Responsável</h2></div><dl class="kv grid2">${kv('Responsável',esc(psoRespTxt(a.resp)))}${kv('Vínculo com a igreja',a.resp?(psoEhVis(a.resp.ref)?'Visitante':'Membro'):'')}${kv('Autorização',a.aut?'Autorizou a participação':'')}${kv('Alergia',a.alg?esc(a.alg):'Nenhuma informada')}</dl></section>`:''}
  ${(()=>{const L=SX_DOCS.filter(d=>d.t==='Certificado de graduação'&&(d.psoRef===a.ref||d.mid===a.ref)&&(!d.pso||d.pso===p.id));return L.length?`<section class="card pc"><div class="sh"><h2>Certificados</h2></div><div class="kz-list">${L.slice().reverse().map(d=>`<div class="kz-row"><span class="kz-tx2"><b>${d.faixa?'Faixa '+esc(d.faixa.toLowerCase()):'Graduação'} · nº ${d.num}</b><small>${dmy(d.d)}${d.prof?' · Professor: '+esc(d.prof):''}${d.st==='revogado'?' · revogado':''}</small></span><button class="btn sec sm" data-a="psoCertVer" data-v="${d.id}">Ver certificado</button></div>`).join('')}</div></section>`:'';})()}
  <section class="card pc"><div class="sh"><h2>Histórico</h2></div><ol class="mini-tl">${a.hist.slice().reverse().map(h=>`<li><b>${esc(h[1])}</b><span>${dmy(h[0])}</span></li>`).join('')}</ol></section></div>
  <div class="col"><section class="card pc"><div class="sh"><h2>Presenças</h2><span class="who">${tr.filter(m=>m.pres[a.ref]).length} de ${tr.length}</span></div>${tr.length?`<div class="record-attendance">${tr.map(m=>`<div><span>${wd(m.d)}, ${fmtD(m.d)}${!m.pres[a.ref]&&m.why[a.ref]?`<small>${esc(m.why[a.ref])}</small>`:''}</span><b>${m.pres[a.ref]?'Presente':'Ausente'}</b></div>`).join('')}</div>`:'<p class="who" style="margin:0">Nenhuma chamada ainda.</p>'}</section></div></div>`;
}

/* ---------- Agenda: a ficha do evento de um encontro (somente leitura, como o encontro do Ensino) ---------- */
function psoEvDet(e){
 const p=PSO_PROJ.find(z=>z.treinos.some(x=>x.id===e.pso)),x=p&&p.treinos.find(z=>z.id===e.pso),t=x&&psoTurmaBy(p,x.turma);
 if(!t)return `<section class="card pc"><p class="who" style="margin:0">Este encontro não está mais no projeto.</p></section>`;
 const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 return `<div class="pgrid"><div class="col"><section class="card pc"><div class="sh"><h2>Encontro</h2></div><dl class="kv grid2">${kv('Projeto',esc(p.n))}${kv('Turma',esc(t.n)+' · '+psoFaixaIdade(t))}${kv('Quando',`${wd(x.d)}, ${fmtD(x.d)} · ${ensHoraEv(x.hora)}`)}${kv('Local',esc(x.loc||''))}${kv('Professor',x.profs.map(esc).join(', '))}</dl></section></div>
  <div class="col"><section class="card pc"><p class="who" style="margin:0 0 12px">Este evento nasce do Planejamento do projeto: data, professor e local são marcados lá; a chamada fica na turma, em Presença.</p><button class="btn pri" data-a="psoGo" data-v="${p.id}">${ic('users',15)}Abrir o projeto</button></section></div></div>`;
}
{const o=evDet;evDet=function(e){return e&&e.type===PSO_TIPO?psoEvDet(e):o.apply(this,arguments);};}
{const o=evDetail;evDetail=function(){let h=o.apply(this,arguments);const e=eById(S.evt);if(!e||e.type!==PSO_TIPO)return h;
 const p=PSO_PROJ.find(z=>z.treinos.some(x=>x.id===e.pso));
 h=h.replace(/<button class="btn sec" data-a="copy" data-v="https:\/\/alva\.app\/e\/[^"]*">[\s\S]*?<\/button>/,p?`<button class="btn sec" data-a="psoGo" data-v="${p.id}">${ic('users',15)}Abrir o projeto</button>`:'');
 return h.replace(/<div style="position:relative"><button class="ibtn" data-a="evMenu"[\s\S]*?<\/div><\/div>/,'');};}

/* ---------- janelas e ações ---------- */
const psoAtual=()=>psoBy(S.pso);
function psoProjDlg(){
 const mins=MINIS.filter(m=>m.active).map(m=>m.n).sort((a,b)=>a.localeCompare(b));
 sxDlg('Novo projeto','As turmas, os alunos e os encontros você monta depois.',sxF('Nome','<input name="n" placeholder="Ex.: Capoeira" autocomplete="off">')+sxF('Ministério',sxSel('min',[['','Escolha o ministério…'],...mins],''))+sxF('Líder responsável',sxSel('lead',[['','Escolha o líder…'],...psoLideres()],''))+'<label class="tog"><input type="checkbox" name="grad"><span class="sw"></span><span><b>Tem graduação</b><small>Faixas e graus, como nas artes marciais.</small></span></label><div id="psoCertW" hidden><label class="tog"><input type="checkbox" name="cert"><span class="sw"></span><span><b>Emite certificado de graduação</b><small>Na troca de faixa, o certificado é emitido sozinho pela Secretaria.</small></span></label></div>',sxOk('Salvar'));
 const f=$('#sxF');f.grad.onchange=()=>{$('#psoCertW').hidden=!f.grad.checked;};f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.n.value.trim();if(!n)return sxErr(f,'n','Dê um nome ao projeto');if(PSO_PROJ.some(p=>norm(p.n)===norm(n)))return sxErr(f,'n','Já existe um projeto com esse nome');if(!f.min.value)return sxErr(f,'min','Escolha o ministério');if(!f.lead.value)return sxErr(f,'lead','Escolha o líder responsável');
  const p=psoProjNovo(n,f.min.value,f.grad.checked,{cert:f.grad.checked&&f.cert.checked,lead:f.lead.value});closeDlg();S.pso=p.id;S.psoTab='geral';S.psoAl=null;S.psoTur='';psoRe(true);toast(`${n} criado`);};
}
/* nova turma ou edição (a mesma janela, como a turma do Ensino) */
function psoTurmaDlg(id){
 const p=psoAtual(),tu=id?psoTurmaBy(p,id):null,v=tu||{n:'',min:'',max:'',days:[],hora:'18:30',dur:60,room:'',local:'',profs:[]},m=psoMinist(p),pool=[...new Set([...(v.profs||[]),...(m.id?mnPpl(m).map(x=>x.n):[])])],days=v.days.slice();
 sxDlg(tu?'Editar turma':'Nova turma',esc(p.n),sxF('Nome da turma',`<input name="n" value="${esc(v.n)}" placeholder="Ex.: Menores" autocomplete="off">`)
  +`<div class="fgrid" style="grid-template-columns:1fr 1fr">${sxF('Idade de',`<input name="min" type="number" min="1" max="99" inputmode="numeric" value="${v.min}">`)}${sxF('Idade até <small>opcional</small>',`<input name="max" type="number" min="1" max="99" inputmode="numeric" value="${v.max||''}">`,'Em branco: sem limite.')}</div>`
  +`<div class="fld"><span class="fl">Dias da semana</span><div class="chips" id="psoDs">${[1,2,3,4,5,6,0].map(w=>`<button type="button" class="chipf ${days.includes(w)?'on':''}" data-d="${w}" aria-pressed="${days.includes(w)}">${DOWS[w]}</button>`).join('')}</div><span class="err" id="psoDsE" style="color:var(--st-rec)"></span></div>`
  +`<div class="fgrid" style="grid-template-columns:1fr 1fr">${sxF('Início',`<input name="hora" type="time" value="${v.hora}">`)}${sxF('Duração (min)',`<input name="dur" type="number" min="15" step="15" value="${v.dur}">`)}</div>`
  +psoLocalFld(v.room||'',v.local||'','Local <small>opcional</small>')
  +`<div class="fld"><span class="fl">Quem dá o encontro <small>do Ministério de ${esc(p.min)}; vem marcado no Planejamento</small></span><div class="cpick">${pool.map(n=>`<label><input type="checkbox" name="profs" value="${esc(n)}" ${(v.profs||[]).includes(n)?'checked':''}>${avN(n)}<span><b>${esc(n)}</b></span><i class="cb">${ic('check',12,2.8)}</i></label>`).join('')||'<p class="who">O ministério ainda não tem pessoas.</p>'}</div></div>`,sxOk('Salvar'));
 const f=$('#sxF');psoLocalLigar(f);$('#psoDs').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const w=+b.dataset.d,i=days.indexOf(w);if(i<0)days.push(w);else days.splice(i,1);b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0);$('#psoDsE').textContent='';});
 f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.elements.n.value.trim(),min=+f.elements.min.value,max=f.elements.max.value?+f.elements.max.value:0;
  if(!n)return sxErr(f,'n','Dê um nome à turma');if(!min||min<1)return sxErr(f,'min','Informe a idade inicial');if(max&&max<min)return sxErr(f,'max','Menor que a idade inicial');
  if(!days.length){$('#psoDsE').textContent='Escolha ao menos um dia';return;}if(!f.hora.value)return sxErr(f,'hora','Informe o horário');
  const d={n,min,max,days:days.slice(),hora:f.hora.value,dur:+f.dur.value||60,room:f.elements.room.value,local:f.elements.room.value?slById(f.elements.room.value).n:f.elements.loc.value.trim(),profs:new FormData(f).getAll('profs')};
  if(!tu){psoTurmaNova(p,d);closeDlg();psoRe();toast(`${n} criada · marque os encontros no Planejamento`);return;}
  const fora=psoAlunosDe(p,tu.id).filter(a=>{const i=psoIdade(psoPes(a.ref));return i!=null&&!psoCabe(d,i);}).length;
  /* os próximos encontros acompanham a turma no que ainda era igual a ela; o que foi mudado no Planejamento fica */
  const profsAnt=(tu.profs||[]).join('|'),muda=p.treinos.filter(x=>x.turma===tu.id&&psoFuturo(x)).map(x=>{const lugar=x.loc===(tu.local||'')&&(x.room||'')===(tu.room||'');return {x,lugar,hora:x.hora===tu.hora?d.hora:x.hora,room:lugar?d.room:x.room||''};});
  const oc=muda.find(z=>psoSalaOcupada(z.room,z.x.d,z.hora,d.dur,z.x));if(oc)return sxErr(f,'room',`A sala está ocupada em ${dBR(oc.x.d).slice(0,5)}`);
  muda.forEach(z=>{z.x.hora=z.hora;if(z.lugar){z.x.room=d.room;z.x.loc=d.local;}if(z.x.profs.join('|')===profsAnt)z.x.profs=d.profs.slice();});
  Object.assign(tu,d);psoSync();closeDlg();psoRe();toast(`${n} atualizada`+(fora?` · ${fora} ${fora===1?'aluno fica':'alunos ficam'} fora da faixa de idade`:''));};
}
function psoFaixaDlg(){
 const p=psoAtual();
 sxDlg('Nova faixa',esc(p.n),sxF('Nome da faixa','<input name="n" placeholder="Ex.: Azul" autocomplete="off">')+sxF('Quantos graus','<input name="g" type="number" min="0" max="10" value="4">'),sxOk('Salvar'));
 const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.n.value.trim(),g=+f.g.value;if(!n)return sxErr(f,'n','Informe o nome');if(p.faixas.some(x=>norm(x.n)===norm(n)))return sxErr(f,'n','Essa faixa já existe');if(!(g>=0&&g<=10))return sxErr(f,'g','De 0 a 10');p.faixas.push({n,g});closeDlg();psoRe();toast('Faixa criada');};
}
/* ---------- certificado de graduação: o mesmo documento da Secretaria (como o do curso), para membro ou visitante ---------- */
const PSO_CERT='Certificado de graduação';
function psoCertTxt(nome,p,faixa,d,prof){return `Certificamos que ${nome} recebeu a faixa ${faixa.toLowerCase()} de ${p.n}, no projeto social do Ministério de ${p.min}, em ${dBR(d)}${prof?'. Professor: '+prof:''}.`;}
function psoCertDe(m){for(const p of PSO_PROJ){if(!p.cert)continue;const a=p.alunos.find(z=>z.ref===m.id&&z.faixa&&z.gradD);if(a)return {p,a};}return null;}
function psoCertDoc(p,a,d){
 const x=psoPes(a.ref),n=SX_DOCS.length+1,sg=sxSigners()[0];
 const doc={id:'dc'+n,num:'2026-'+String(n).padStart(4,'0'),t:PSO_CERT,mid:psoEhVis(a.ref)?'':a.ref,bb:'',pso:p.id,psoRef:a.ref,prof:a.prof,faixa:a.faixa,pessoa:x.n,d,by:sxMe,sig:sg?sg[0]:'Marcos Souza Ramos — Pastor presidente',dest:'',obs:'',st:'valido',code:sxCode(n),text:psoCertTxt(x.n,p,a.faixa,d,a.prof),mv:sxModOf(PSO_CERT)[0].v};
 SX_DOCS.push(doc);sxLog('Emitiu','Documento',PSO_CERT+' nº '+doc.num,x.n);return doc;
}
document.addEventListener('change',e=>{const i=e.target&&e.target.closest&&e.target.closest('[data-psocert]');if(!i)return;const p=psoBy(S.pso);if(p)p.cert=i.checked;});
function psoGradDlg(){
 const p=psoAtual(),a=p.alunos.find(z=>z.ref===S.psoAl),x=psoPes(a.ref),fx=a.faixa||p.faixas[0].n,tu=psoTurmaBy(p,a.turma),m=psoMinist(p),profs=[...new Set([...((tu&&tu.profs)||[]),...(m.id?mnPpl(m).map(z=>z.n):[])])];
 sxDlg('Atualizar graduação',esc(x.n),sxF('Faixa',sxSel('faixa',p.faixas.map(z=>z.n),fx))+sxF('Grau',sxSel('grau',psoGraus(p,fx),String(a.grau)))+sxF('Professor',sxSel('prof',profs,profs[0]))+sxF('Data',`<input name="d" type="date" value="${NOWD}" max="${NOWD}">`),sxOk('Salvar'));
 const f=$('#sxF');f.faixa.onchange=()=>{f.grau.innerHTML=psoGraus(p,f.faixa.value).map(z=>`<option value="${z[0]}">${z[1]}</option>`).join('');};
 f.onsubmit=e=>{e.preventDefault();sxClr(f);if(!f.d.value)return sxErr(f,'d','Informe a data');if(f.faixa.value===a.faixa&&+f.grau.value===a.grau)return sxErr(f,'grau','Nada mudou');
  const troca=!!a.faixa&&a.faixa!==f.faixa.value;a.faixa=f.faixa.value;a.grau=+f.grau.value;a.hist.push([f.d.value,psoGrauTxt(a)+(f.prof.value?' · professor: '+f.prof.value:'')]);
  const cert=troca&&p.cert;if(troca){a.prof=f.prof.value;a.gradD=f.d.value;}if(cert)psoCertDoc(p,a,f.d.value);closeDlg();psoRe();toast(cert?'Graduação atualizada · certificado de graduação emitido':'Graduação atualizada');};
}
Object.assign(A,{
 psoNew:()=>psoProjDlg(),
 psoOpen:v=>{S.psoTurma=null;S.pso=v;S.psoTab='geral';S.psoAl=null;S.psoCh=null;S.psoTur='';S.psoPlTab='';S.psoPlT=null;S.psoPlM=null;psoRe(true);},
 psoGo:v=>{S.psoTurma=null;S.active='pso-proj';S.evt=null;S.pso=v;S.psoTab='plan';S.psoPlTab='';S.psoPlT=null;S.psoAl=null;S.psoCh=null;S.psoTur='';psoRe(true);},
 psoBack:()=>{S.psoTurma=null;S.pso=null;S.psoAl=null;S.psoCh=null;psoRe(true);},
 psoTab:v=>{S.psoTab=v;S.psoCh=null;S.psoTur='';psoRe();},
 psoTur:v=>{S.psoTur=v;psoRe();},
 psoTurmaAdd:()=>psoTurmaDlg(),
 psoTurmaEdit:v=>psoTurmaDlg(v),
 psoTurmaGo:v=>{S.psoTurma=v;S.psoTTab='det';S.psoCh=null;psoRe(true);},
 psoTurmaBack:()=>{S.psoTurma=null;S.psoAl=null;S.psoCh=null;S.psoTab='turmas';psoRe(true);},
 psoTTab:v=>{S.psoTTab=v;S.psoCh=null;psoRe();},
 psoPlanTurma:v=>{S.psoTurma=null;S.psoCh=null;S.psoTab='plan';S.psoPlTab='';S.psoPlT=v;psoRe(true);},
 psoCertVer:v=>sxDocView(v),
 psoLider:()=>psoLiderDlg(),
 psoAlAdd:()=>{const p=psoAtual();if(!p.turmas.length){toast('Crie uma turma primeiro');return;}
  psoPessoaDlg({title:'Adicionar aluno',sub:esc(p.n),comMembro:true,fora:p.alunos.map(a=>a.ref),foraMsg:'Já é aluno deste projeto',projeto:p,origem:'Projeto',
   onSave:r=>{const a={ref:r.ref,turma:r.turma,faixa:r.faixa,grau:r.grau,desde:NOWD,resp:r.resp,aut:r.aut,alg:r.alg,hist:[]};a.hist.push([NOWD,'Entrou no projeto'+(p.grad&&a.faixa?' · '+psoGrauTxt(a):'')]);p.alunos.push(a);psoRe();toast(`${psoPri(psoPes(r.ref))} entrou no projeto`);}});},
 psoAlOpen:v=>{S.psoAl=v;psoRe(true);},
 psoAlBack:()=>{S.psoAl=null;S.psoTab='alunos';psoRe(true);},
 psoPlTab:v=>{S.psoPlTab=v;psoRe();},
 psoPlT:v=>{S.psoPlT=v;psoRe();},
 psoPlM:v=>{const cur=S.psoPlM||NOWD.slice(0,7);if(+v===0)S.psoPlM=null;else{const [y,m]=cur.split('-').map(Number),d=new Date(y,m-1+(+v),1);S.psoPlM=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}psoRe();},
 psoPlMais:v=>{S.psoPlMore[v]=!S.psoPlMore[v];psoRe();},
 psoNovoTreino:()=>psoPlanejar(null),
 /* caixa vazia do Calendário (ou linha de "A resolver"): planejar o dia da turma */
 psoVazia:v=>{const [tid,d]=v.split('|');psoPlanejar(null,{tid,d});},
 /* como no Ensino: o encontro que já passou abre a chamada; os demais abrem o diálogo */
 psoCel:v=>{const p=psoAtual(),x=p.treinos.find(z=>z.id===v);if(!x){const o=PSO_PROJ.find(z=>z.treinos.some(t=>t.id===v));if(o)A.psoGo(o.id);return;}if(!psoFuturo(x)){S.psoTurma=x.turma;S.psoTTab='pre';S.psoCh=x.id;psoRe(true);return;}psoPlanejar(v);},
 psoPreencher:v=>{const p=psoAtual(),t=psoTurmaBy(p,v),n=psoVazias(p,t).filter(d=>!psoSalaOcupada(t.room,d,t.hora,t.dur)).map(d=>psoTreinoNovo(p,t,d));psoSync();psoRe();toast(`${n.length} ${n.length===1?'encontro agendado':'encontros agendados'} em ${t.n}`,()=>{p.treinos=p.treinos.filter(x=>!n.includes(x));psoSync();psoRe();});},
 psoPular:v=>{const [tid,d]=v.split('|'),t=psoTurmaBy(psoAtual(),tid);t.skip=[...(t.skip||[]),d];closeDlg();psoRe();toast(`${dBR(d).slice(0,5)} pulada em ${t.n}`,()=>{t.skip=t.skip.filter(x=>x!==d);psoRe();});},
 psoTreinoRm:v=>{const p=psoAtual(),i=p.treinos.findIndex(z=>z.id===v),x=p.treinos[i];if(!x||x.done)return;p.treinos.splice(i,1);psoSync();closeDlg();psoRe();toast(`Encontro de ${dBR(x.d).slice(0,5)} removido`,()=>{p.treinos.push(x);psoSync();psoRe();});},
 psoMover:v=>{const [id,d]=v.split('|'),p=psoAtual(),x=p.treinos.find(z=>z.id===id);if(!x||x.d===d)return;if(p.treinos.some(z=>z!==x&&z.turma===x.turma&&z.d===d)){toast('Essa turma já tem encontro nessa data');return;}if(psoSalaOcupada(x.room,d,x.hora,psoTurmaBy(p,x.turma).dur,x)){toast(`${x.loc} está ocupada nesse dia`);return;}const antes=x.d;x.d=d;psoSync();psoRe();toast(`Encontro movido para ${dBR(d).slice(0,5)}`,()=>{x.d=antes;psoSync();psoRe();});},
 /* a resposta do professor à convocação muda a escala, e o Planejamento mostra */
 psoConvSet:v=>{const [id,i,st]=v.split('|'),p=psoAtual(),x=p.treinos.find(z=>z.id===id),m=x&&psoConv(p,x)[+i];if(!m)return;m.st=st;if(st==='recusado')m.why='Indisponível na data';else delete m.why;psoSync();closeDlg();psoRe();toast(`${m.n.split(' ')[0]} ${st==='confirmado'?'aceitou o encontro de':st==='recusado'?'recusou o encontro de':'voltou a pendente em'} ${dBR(x.d).slice(0,5)}`);},
 psoCall:v=>{S.psoCh=v;psoRe();},
 psoFxAdd:()=>psoFaixaDlg(),
 psoFxG:v=>{const [i,d]=v.split('|').map(Number),x=psoAtual().faixas[i];x.g=Math.max(0,Math.min(10,x.g+d));psoRe();},
 psoFxUp:v=>{const l=psoAtual().faixas,i=+v;if(i>0)[l[i-1],l[i]]=[l[i],l[i-1]];psoRe();},
 psoFxDel:v=>{const l=psoAtual().faixas;l.splice(+v,1);psoRe();},
 psoGradAl:()=>psoGradDlg(),
 /* Agenda › Projetos sociais: abre a escala do projeto na data do encontro (a mesma tela de escala de sempre) */
 psoEscAbrir:v=>{const x=ESCALAS.find(z=>z.pso&&z.dates.some(d=>d.ev===v));if(!x)return;const d=x.dates.find(z=>z.ev===v);S.esCol[d.id]=false;A.mnEscGo(x.id);A.esGoBlocks(d.id);}
});

/* ---------- exemplos: Jiu-Jitsu (com graduação) e Futebol (sem), só turma de 7 a 15 anos ---------- */
(()=>{
 const time=n=>{const m=MINIS.find(x=>x.n===n);return m?mnPpl(m).map(x=>x.n).slice(0,2):[];};
 const jj=psoProjNovo('Jiu-Jitsu','Diaconia',true,{tone:'ceu',cert:true,lead:(MINIS.find(m=>m.n==='Diaconia')||{}).lead||'',faixas:['Branca','Cinza','Amarela','Laranja','Verde','Azul','Roxa','Marrom','Preta'].map(n=>({n,g:4}))});
 const fu=psoProjNovo('Futebol','Jovens e Adolescentes',false,{tone:'lima',lead:(MINIS.find(m=>m.n==='Jovens e Adolescentes')||{}).lead||''});
 const tj=psoTurmaNova(jj,{n:'Kids',min:7,max:15,days:[2,4],hora:'18:30',dur:60,room:'s10',local:'Tatame',profs:time('Diaconia')});
 const tf=psoTurmaNova(fu,{n:'Kids',min:7,max:15,days:[6],hora:'09:00',dur:90,local:'Quadra da igreja',profs:time('Jovens e Adolescentes')});
 const vis=(n,nasc,rn,rel,ph)=>{const g=psoVisBy((PSO_VIS.find(v=>v.n===rn)||psoVisNovo({n:rn,ph,em:norm(rn).replace(/ /g,'.')+'@exemplo.com',orig:'Projeto'})).id),v=PSO_VIS.find(x=>x.n===n)||psoVisNovo({n,nasc,orig:'Projeto'});v.resp=v.resp||{ref:g.id,rel};psoLigar(v.id,g.id,'Pai/Mãe');return v.id;};
 const mem=n=>MEMBERS.find(m=>m.n===n).id,resp=(ref,rel)=>({ref,rel});
 const al=(p,t,ref,faixa,grau,o={})=>{const x=psoPes(ref),a={ref,turma:t.id,faixa,grau,desde:o.desde||'2026-08-04',resp:o.resp||x.resp||null,aut:true,alg:o.alg||'',hist:[]};a.hist.push([a.desde,'Entrou no projeto'+(faixa?' · faixa branca':'')]);if(faixa&&(faixa!=='Branca'||grau))a.hist.push(['2026-09-22',psoGrauTxt(a)]);p.alunos.push(a);};
 const davi=vis('Davi Matos','2018-03-05','Joana Matos','Mãe'),lucas=vis('Lucas Ferraz','2016-05-14','Aline Ferraz','Mãe','(11) 99317-4420'),duda=vis('Maria Eduarda Santos','2014-08-30','Bianca Santos','Mãe'),enzo=vis('Enzo Ribeiro','2017-01-19','Paulo Ribeiro','Pai','(11) 98450-9012');
 const pedro=mem('Pedro Costa Ferreira'),sofia=mem('Sofia Barros'),jul=resp(mem('Juliana Costa Ferreira'),'Mãe'),thi=resp(mem('Thiago Barros'),'Pai');
 al(jj,tj,davi,'Branca',1);al(jj,tj,lucas,'Cinza',2,{alg:'Amendoim'});al(jj,tj,duda,'Amarela',0);al(jj,tj,enzo,'Branca',0);al(jj,tj,pedro,'Branca',3,{resp:jul});al(jj,tj,sofia,'Cinza',1,{resp:thi});
 jj.alunos.filter(a=>a.faixa!=='Branca').forEach(a=>{a.prof=tj.profs[0]||'';a.gradD='2026-09-22';psoCertDoc(jj,a,a.gradD);});
 al(fu,tf,lucas,'',0,{alg:'Amendoim'});al(fu,tf,enzo,'',0);al(fu,tf,pedro,'',0,{resp:jul});
 [[jj,tj],[fu,tf]].forEach(([p,t])=>{psoProjetar(p,t,ensAddD(NOWD,-28),ensAddD(NOWD,20));p.treinos.filter(x=>x.d<NOWD).forEach((x,k)=>{psoAlunosDe(p,t.id).forEach((a,i)=>{x.pres[a.ref]=(i*3+k*5)%9>1;});x.done=true;});});
 const semProf=jj.treinos.filter(x=>x.d>=NOWD).sort(ensCmp).pop();semProf.profs=[];
 psoSync();
 ESCALAS.filter(e=>e.pso).forEach(e=>e.dates.forEach(d=>{const v=EVTS.find(z=>z.id===d.ev);if(v&&v.d<=ensAddD(NOWD,7))d.blocks.forEach(b=>b.members.forEach(m=>{m.st='confirmado';}));}));
 const vol=mnPpl(psoMinist(jj)).map(x=>x.n).filter(n=>!tj.profs.includes(n)).slice(0,2),esJj=ESCALAS.find(e=>e.pso===jj.id);
 jj.treinos.filter(x=>x.d>=NOWD).sort(ensCmp).slice(0,3).forEach((x,i)=>{const d=esJj.dates.find(z=>z.ev===psoEvId(x));if(d&&vol.length)d.blocks.push(BK('Voluntários',vol.map((n,k)=>[n,'Voluntário',i&&k?'aguardando':'confirmado'])));});
})();
