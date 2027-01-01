/* ================= Pessoas › Projetos sociais (01/01/2027) =================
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

function psoProjNovo(n,min,grad,o={}){const p=Object.assign({id:psoId('pp'),n,min,grad,tone:TONES[PSO_PROJ.length%6],faixas:[],turmas:[],alunos:[],treinos:[]},o);PSO_PROJ.push(p);return p;}
const psoTurmaNova=(p,d)=>{const t=Object.assign({id:psoId('pt')},d);p.turmas.push(t);return t;};
const psoTreinoNovo=(p,t,d,hora)=>{const x={id:psoId('ptr'),turma:t.id,d,hora:hora||t.hora,desc:'',pres:{},why:{},done:false};p.treinos.push(x);return x;};
/* treinos das próximas 4 semanas a partir dos dias da turma (como a turma do Ensino já nasce com os encontros) */
const psoProjetar=(p,t,de,ate)=>{for(let d=de;d<=ate;d=ensAddD(d,1))if(t.days.includes(ensDow(d))&&!p.treinos.some(x=>x.turma===t.id&&x.d===d))psoTreinoNovo(p,t,d);};

/* ---------- Agenda e Escala: tudo é derivado dos treinos (mesmo caminho do Ensino) ---------- */
const psoEvId=x=>'evP'+x.id;
const psoFim=(hora,dur)=>{const [h,m]=hora.split(':').map(Number),t=h*60+m+(+dur||60);return String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
function psoSync(){
 const L=PSO_PROJ.flatMap(p=>p.treinos.map(x=>({p,x,t:psoTurmaBy(p,x.turma)})));
 L.forEach(({p,x,t})=>{const f={t:`${p.n} · ${t.n}`,d:x.d,time:ensHoraEv(x.hora),end:psoFim(x.hora,t.dur),place:t.local||'Local a definir',min:p.min,pso:x.id};
  const ev=EVTS.find(e=>e.id===psoEvId(x));if(ev)Object.assign(ev,f);else EVTS.push(EV(Object.assign({id:psoEvId(x),kind:'evento',type:PSO_TIPO},f)));});
 PSO_PROJ.forEach(p=>{
  const recentes=L.filter(z=>z.p===p&&z.x.d>=ensAddD(NOWD,-14)).sort((a,b)=>(a.x.d+a.x.hora).localeCompare(b.x.d+b.x.hora));
  let e=ESCALAS.find(z=>z.pso===p.id);
  if(!recentes.length&&!e)return;
  if(!e){e={id:'esPso_'+p.id,pso:p.id,n:`Escala ${p.n} — treinos`,min:p.min,desc:'Gerada pelos treinos do projeto: quem dá cada treino.',st:'aguardando',dates:[]};ESCALAS.push(e);}
  const old=new Map(e.dates.map(d=>[d.ev,d])),manuais=e.dates.filter(d=>!String(d.ev).startsWith('evP'));
  e.dates=[...recentes.map(({x,t})=>old.get(psoEvId(x))||DT(psoEvId(x),[BK(t.n,(t.profs||[]).map(n=>[n,'Professor',x.d<=ensAddD(NOWD,7)?'confirmado':'aguardando']))])),...manuais];
  if(e.st==='aprovada'&&esMembers(e).some(m=>m.st!=='confirmado'))e.st='aguardando';
 });
}

/* ---------- menu, rota e estado ---------- */
(()=>{const g=NAV.find(x=>x[0]==='Geral')[1].find(i=>i[0]==='pessoas')[3];g.splice(g.findIndex(x=>x[0]==='devocional')+1,0,['pso-proj','Projetos sociais'],['pso-esc','Escalas dos projetos']);})();
Object.assign(S,{pso:null,psoTab:'geral',psoAl:null,psoCh:null,psoTur:''});
const psoPage=id=>{if(id==='pso-esc')return psoEscalas();const p=S.pso&&psoBy(S.pso);if(!p){S.pso=null;return psoLista();}return S.psoAl?psoAlunoFicha(p):psoFicha(p);};
{const _ph=placeholder;placeholder=id=>/^pso-/.test(id)?psoPage(id):_ph(id);}
{const _nav=A.nav;A.nav=v=>{S.pso=null;S.psoAl=null;S.psoCh=null;_nav(v);};}
{const _r=render;render=function(){_r.apply(this,arguments);if(S.active==='pso-proj'&&S.pso&&!S.psoAl)requestAnimationFrame(tabInd);};}

/* ---------- lista ---------- */
function psoLista(){
 const al=PSO_PROJ.flatMap(p=>p.alunos),vis=al.filter(a=>psoEhVis(a.ref)).length,tur=PSO_PROJ.reduce((s,p)=>s+p.turmas.length,0),com=PSO_PROJ.filter(p=>psoFeitos(p).some(t=>Object.keys(t.pres).length)),avg=com.length?Math.round(com.reduce((s,p)=>s+psoRate(p),0)/com.length):0;
 return sxHead('Pessoas','Projetos sociais','Turmas por idade, alunos, treinos e chamada',`<button class="btn pri" data-a="psoNew">${ic('plus',15,2.2)}Novo projeto</button>`)
 +sxKpis([['Projetos',PSO_PROJ.length,PSO_PROJ.filter(p=>p.grad).length+' com graduação'],['Alunos',al.length,`${al.length-vis} ${al.length-vis===1?'membro':'membros'} e ${vis} ${vis===1?'visitante':'visitantes'}`],['Turmas',tur,'por faixa de idade'],['Presença média',avg+'%','nos últimos treinos']])
 +`<section class="card mtab rise" style="--d:2"><div class="trow hs thead"><span>Projeto</span><span>Ministério</span><span>Alunos</span><span>Presença</span><span>Último treino</span><span></span></div>
 ${PSO_PROJ.map(p=>{const u=psoFeitos(p)[0];return `<div class="trow hs" tabindex="0" data-a="psoOpen" data-v="${p.id}">
  <span class="tn">${psoTile(p)}<span class="hn"><b>${esc(p.n)}</b><span>${p.grad?'Com graduação':'Sem graduação'} · ${p.turmas.length} ${p.turmas.length===1?'turma':'turmas'}</span></span></span>
  <span class="hl">${esc(p.min)}</span><span class="hp"><b>${p.alunos.length}</b></span><span class="hr"><b>${psoRate(p)}%</b></span>
  <span class="hlast">${u?`<span>${dmy(u.d)}</span>`:'<span class="soft">Nenhum ainda</span>'}</span><span class="tc">${ic('chevR',16)}</span></div>`;}).join('')}
 <div class="tfoot"><span>${PSO_PROJ.length} ${PSO_PROJ.length===1?'projeto':'projetos'}</span></div></section>`;
}

/* ---------- ficha (o desenho da ficha da Casa) ---------- */
function psoFicha(p){
 const tabs=[['geral','Visão geral'],['turmas','Turmas',p.turmas.length],['alunos','Alunos',p.alunos.length],['treinos','Treinos'],...(p.grad?[['grad','Graduação']]:[])];
 if(!tabs.some(t=>t[0]===S.psoTab))S.psoTab='geral';
 return `<nav class="crumb rise"><span class="soft">Pessoas</span>${ic('chevR',13,2)}<button class="lnk back" data-a="psoBack">Projetos sociais</button>${ic('chevR',13,2)}<span>${esc(p.n)}</span></nav>
 <header class="card prof rise" style="--d:1">
  <div class="pid">${psoTile(p,64)}<div class="pn"><h1>${esc(p.n)}</h1><p>Ministério de ${esc(p.min)} · ${p.grad?'com graduação':'sem graduação'}</p></div></div>
  <div class="pact"><button class="btn sec" data-a="nav" data-v="pso-esc">${ic('calendar',15)}Ver as escalas</button></div>
  <div class="ikpi hk"><div><b>${p.alunos.length}</b><span>Alunos</span></div><div><b>${p.turmas.length}</b><span>Turmas</span></div><div><b>${psoFeitos(p).length}</b><span>Treinos realizados</span></div><div><b>${psoRate(p)}%</b><span>Presença média</span></div></div>
  <div class="ptabs" role="tablist">${tabs.map(t=>`<button role="tab" class="${S.psoTab===t[0]?'on':''}" aria-selected="${S.psoTab===t[0]}" data-a="psoTab" data-v="${t[0]}">${t[1]}${t[2]?`<small>${t[2]}</small>`:''}</button>`).join('')}<span class="tind"></span></div>
 </header>
 <div class="rise" style="--d:2">${{geral:psoGeral,turmas:psoTurmas,alunos:psoAlunos,treinos:psoTreinos,grad:psoGrad}[S.psoTab](p)}</div>`;
}
function psoGeral(p){
 const ms=psoFeitos(p).slice(0,8).reverse(),profs=[...new Set(p.turmas.flatMap(t=>t.profs||[]))];
 return `<div class="pgrid"><div class="col">
  <section class="card pc"><div class="sh"><h2>Sobre o projeto</h2></div><dl class="kv grid2"><div><dt>Ministério responsável</dt><dd>Ministério de ${esc(p.min)}</dd></div><div><dt>Graduação</dt><dd>${p.grad?'Tem graduação':'Não tem'}</dd></div><div><dt>Quem dá os treinos</dt><dd>${profs.length?profs.map(esc).join(', '):'<span class="soft">Ninguém ainda</span>'}</dd></div></dl></section>
  <section class="card pc"><div class="sh"><h2>Turmas</h2><button class="lnk" data-a="psoTab" data-v="turmas">Ver turmas ${ic('arrowR',14,2)}</button></div>${p.turmas.length?`<dl class="kv grid2">${p.turmas.map(t=>`<div><dt>${esc(t.n)} · ${psoFaixaIdade(t)}</dt><dd>${psoDias(t)} · ${ensHoraEv(t.hora)}</dd></div>`).join('')}</dl>`:'<p class="who" style="margin:0">Nenhuma turma ainda.</p>'}</section></div>
  <div class="col"><section class="card pc"><div class="sh"><h2>Presença</h2><span class="who">últimos ${ms.length} treinos</span></div>${ms.length?`<div class="hbars">${ms.map(t=>{const r=psoTxRate(t);return `<div class="hb" title="${fmtD(t.d)}"><span class="hbv">${r}%</span><span class="hbt"><i style="height:${r}%"></i></span><span class="hbl">${fmtD(t.d)}</span></div>`;}).join('')}</div>`:'<p class="who" style="margin:0">Nenhum treino com chamada ainda.</p>'}</section></div></div>`;
}
function psoTurmas(p){
 return `<section class="card sx-list" aria-label="Turmas do projeto"><div class="sx-bar"><span class="who" style="margin:0">${p.turmas.length} ${p.turmas.length===1?'turma':'turmas'} · a turma é fixa, por faixa de idade</span><button class="btn pri sm" data-a="psoTurmaAdd">${ic('plus',14,2.2)}Nova turma</button></div>
  ${p.turmas.length?p.turmas.slice().sort((a,b)=>a.min-b.min).map(t=>{const n=psoAlunosDe(p,t.id).length;return `<div class="sx-r" tabindex="0" data-a="psoTurmaGo" data-v="${t.id}"><span class="sx-ti">${ic('users',18)}</span><span class="sx-m"><b>${esc(t.n)}</b><small>${psoFaixaIdade(t)} · ${psoDias(t)} · ${ensHoraEv(t.hora)}${t.local?' · '+esc(t.local):''}</small></span><span class="sx-c"></span><span class="sx-s"><small>${n} ${n===1?'aluno':'alunos'}${(t.profs||[]).length?' · '+t.profs.map(x=>esc(x.split(' ')[0])).join(', '):''}</small></span><span class="sx-ch">${ic('chevR',16)}</span></div>`;}).join(''):ensEmpty('Nenhuma turma ainda.','Crie a turma com a faixa de idade, os dias e o horário.')}</section>`;
}
const psoChips=p=>p.turmas.length>1?`<div class="chips">${[['','Todas'],...p.turmas.map(t=>[t.id,t.n])].map(c=>`<button class="chipf ${S.psoTur===c[0]?'on':''}" data-a="psoTur" data-v="${c[0]}">${esc(c[1])}</button>`).join('')}</div>`:'';
function psoAlunos(p){
 const l=psoAlunosDe(p,S.psoTur).slice().sort((a,b)=>psoPes(a.ref).n.localeCompare(psoPes(b.ref).n)),ult=psoFeitos(p).slice(0,6).reverse();
 return `<section class="card mtab"><div class="tbar">${psoChips(p)}<span class="who" style="margin-right:auto"><b style="color:var(--ink)">${l.length}</b> ${l.length===1?'aluno':'alunos'}</span><button class="btn pri sm" data-a="psoAlAdd">${ic('plus',14,2.2)}Adicionar aluno</button></div>
  ${l.length?`<div class="trow hpp thead"><span>Nome</span><span>Vínculo</span><span>Turma</span><span>Presença recente</span><span></span></div>${l.map(a=>{const x=psoPes(a.ref),t=psoTurmaBy(p,a.turma);return `<div class="trow hpp" tabindex="0" data-a="psoAlOpen" data-v="${a.ref}" style="cursor:pointer"><span class="tn">${psoPav(a.ref)}<span><b>${esc(x.n)}</b><span class="who" style="display:block">${psoIdade(x)} anos${p.grad?' · '+psoGrauTxt(a):''}${a.alg?' <em class="tag kd-al">Alergia</em>':''}</span></span></span>
   <span class="hrole"><span class="stp" style="--c:${psoEhVis(a.ref)?'var(--st-ace)':'var(--st-int)'};--b:${psoEhVis(a.ref)?'var(--st-ace-bg)':'var(--st-int-bg)'}"><i></i>${psoEhVis(a.ref)?'Visitante':'Membro'}</span></span>
   <span class="hsince">${esc(t?t.n:'—')}</span><span class="hdots">${ult.filter(m=>m.pres[a.ref]!==undefined).map(m=>`<i class="${m.pres[a.ref]?'on':''}" title="${fmtD(m.d)}: ${m.pres[a.ref]?'presente':'ausente'}"></i>`).join('')}</span><span class="hact">${ic('chevR',16)}</span></div>`;}).join('')}`:ensEmpty('Nenhum aluno ainda.','Adicione um membro ou cadastre um visitante.')}</section>`;
}
/* treinos: a mesma lista de Agendados e Realizados dos encontros da Casa; a chamada é a tela de todos os encontros */
function psoTreinos(p){
 if(S.psoCh){const x=p.treinos.find(z=>z.id===S.psoCh);if(x)return psoChamada(p,x);S.psoCh=null;}
 const l=p.treinos.filter(x=>!S.psoTur||x.turma===S.psoTur),ag=l.filter(x=>!x.done).sort((a,b)=>(a.d+a.hora).localeCompare(b.d+b.hora)),fe=l.filter(x=>x.done).sort((a,b)=>b.d.localeCompare(a.d));
 const li=x=>{const t=psoTurmaBy(p,x.turma),k=Object.keys(x.pres),n=k.filter(i=>x.pres[i]).length,pend=!x.done&&x.d<NOWD;
  const meta=[wd(x.d),ensHoraEv(x.hora),t.local?esc(t.local):'',x.done?(k.length?'presença '+n+'/'+k.length:'chamada sem alunos'):pend?'chamada pendente':nxEncWhen(x.d)].filter(Boolean).join(' · ');
  return `<li class="${x.done?'done':'sched'}">${nxEncDate(x.d)}<div class="eb2"><div class="et"><div><b>${esc(t.n)}${x.desc?' · '+esc(x.desc):''}</b><span class="who">${meta}</span></div><div class="ea"><button class="btn ${x.done?'sec':'pri'} sm" data-a="psoCall" data-v="${x.id}">${x.done?'Ver chamada':'Chamada'}</button></div></div></div></li>`;};
 return `<section class="card pc"><div class="sh"><h2>Treinos</h2><div class="row2"><button class="btn sec sm" data-a="nav" data-v="ag-pso">${ic('calendar',14)}Ver na Agenda</button><button class="btn pri sm" data-a="psoTreinoAdd" ${p.turmas.length?'':'disabled'}>${ic('plus',14,2.2)}Novo treino</button></div></div>${psoChips(p)}
  ${l.length?encPost(nxEncList('Agendados',ag.map(li))+nxEncList('Realizados',fe.map(li))):ensEmpty('Nenhum treino ainda.',p.turmas.length?'Use Novo treino.':'Crie uma turma primeiro.')}</section>`;
}
function psoChamada(p,x){
 const t=psoTurmaBy(p,x.turma),refs=[...new Set([...(x.done?Object.keys(x.pres):[]),...psoAlunosDe(p,t.id).map(a=>a.ref)])];mtStart(x);
 return mtPanel({title:`Chamada · ${wd(x.d)}, ${fmtD(x.d)}`,sub:`${esc(p.n)} · ${esc(t.n)} · ${ensHoraEv(x.hora)}`,date:x.d,dateEditable:false,
  fields:[{name:'desc',label:'Como foi o treino?',opt:true,ph:'O que foi trabalhado',value:x.desc}],
  people:refs.map(r=>({id:r,n:psoPes(r).n,role:psoEhVis(r)?'Visitante':'Membro',av:psoPav(r),on:!!x.pres[r],why:x.why[r]||''})),
  onBack:()=>{S.psoCh=null;psoRe();},
  onSave:data=>{x.desc=data.f.desc;x.pres={};x.why={};refs.forEach(r=>{x.pres[r]=data.pres[r];x.why[r]=data.why[r];});x.done=true;S.psoCh=null;psoRe();toast(`Chamada salva · ${refs.filter(r=>x.pres[r]).length} de ${refs.length} presentes`);}});
}
function psoGrad(p){
 const usa=n=>p.alunos.filter(a=>a.faixa===n).length;
 return `<section class="card pc"><div class="sh"><h2>Faixas e graus</h2><button class="btn pri sm" data-a="psoFxAdd">${ic('plus',14,2.2)}Nova faixa</button></div><p class="who" style="margin:-4px 0 12px">Na ordem em que o aluno avança. Cada faixa diz quantos graus tem.</p>
  ${p.faixas.length?`<div class="kz-list">${p.faixas.map((x,i)=>`<div class="kz-row"><span class="kz-tx2"><b>${i+1}. ${esc(x.n)}</b><small>${usa(x.n)} ${usa(x.n)===1?'aluno':'alunos'} nesta faixa</small></span>
    <span class="ax-step"><button type="button" data-a="psoFxG" data-v="${i}|-1" ${x.g<=0?'disabled':''} aria-label="Menos um grau">${ic('minus',14,2.4)}</button><input value="${x.g}" readonly aria-label="Graus da faixa ${esc(x.n)}"><button type="button" data-a="psoFxG" data-v="${i}|1" ${x.g>=10?'disabled':''} aria-label="Mais um grau">${ic('plus',14,2.4)}</button></span><span class="who">graus</span>
    <button class="btn sec sm" data-a="psoFxUp" data-v="${i}" ${i?'':'disabled'}>Subir</button>${usa(x.n)?'':`<button class="ibtn sm" data-a="psoFxDel" data-v="${i}" aria-label="Excluir faixa" title="Excluir faixa">${ic('x',14)}</button>`}</div>`).join('')}</div>`:ensEmpty('Nenhuma faixa ainda.','Cadastre as faixas na ordem.')}</section>`;
}

/* ---------- ficha do aluno ---------- */
function psoAlunoFicha(p){
 const a=p.alunos.find(z=>z.ref===S.psoAl);if(!a){S.psoAl=null;return psoFicha(p);}
 const x=psoPes(a.ref),t=psoTurmaBy(p,a.turma),pr=psoPresAl(p,a.ref),tr=psoFeitos(p).filter(m=>m.pres[a.ref]!==undefined),mn=psoMenor(x);
 const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 return `<nav class="crumb rise"><span class="soft">Pessoas</span>${ic('chevR',13,2)}<button class="lnk back" data-a="psoBack">Projetos sociais</button>${ic('chevR',13,2)}<button class="lnk back" data-a="psoAlBack">${esc(p.n)}</button>${ic('chevR',13,2)}<span>${esc(x.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid">${pav(x.n,x.tone,'xl')}<div class="pn"><h1>${esc(x.n)}</h1><p>${psoEhVis(a.ref)?'Visitante':'Membro'} · ${psoIdade(x)} anos · ${esc(t?t.n:'sem turma')}</p></div></div>
  <div class="pact">${p.grad&&p.faixas.length?`<button class="btn pri" data-a="psoGradAl">${ic('award',15)}Atualizar graduação</button>`:''}</div>
  <div class="ikpi hk">${p.grad?`<div><b>${esc(a.faixa||'—')}</b><span>Faixa</span></div><div><b>${a.grau}</b><span>Grau</span></div>`:''}<div><b>${pr==null?'—':pr+'%'}</b><span>Presença</span></div><div><b>${tr.length}</b><span>Treinos com chamada</span></div></div></header>
 <div class="pgrid rise" style="--d:2"><div class="col">
  <section class="card pc"><div class="sh"><h2>Dados</h2></div><dl class="kv grid2">${kv('Nascimento',x.nasc?dmy(x.nasc):'')}${kv('Telefone',esc(x.ph||''))}${kv('E-mail',esc((psoEhVis(a.ref)?x.em:x.e)||''))}${kv('Turma',t?esc(t.n)+' · '+psoDias(t)+' · '+ensHoraEv(t.hora):'')}${kv('No projeto desde',dmy(a.desde))}</dl></section>
  ${mn?`<section class="card pc"><div class="sh"><h2>Responsável</h2></div><dl class="kv grid2">${kv('Responsável',esc(psoRespTxt(a.resp)))}${kv('Vínculo com a igreja',a.resp?(psoEhVis(a.resp.ref)?'Visitante':'Membro'):'')}${kv('Autorização',a.aut?'Autorizou a participação':'')}${kv('Alergia',a.alg?esc(a.alg):'Nenhuma informada')}</dl></section>`:''}
  <section class="card pc"><div class="sh"><h2>Histórico</h2></div><ol class="mini-tl">${a.hist.slice().reverse().map(h=>`<li><b>${esc(h[1])}</b><span>${dmy(h[0])}</span></li>`).join('')}</ol></section></div>
  <div class="col"><section class="card pc"><div class="sh"><h2>Presenças</h2><span class="who">${tr.filter(m=>m.pres[a.ref]).length} de ${tr.length}</span></div>${tr.length?`<div class="record-attendance">${tr.map(m=>`<div><span>${wd(m.d)}, ${fmtD(m.d)}${!m.pres[a.ref]&&m.why[a.ref]?`<small>${esc(m.why[a.ref])}</small>`:''}</span><b>${m.pres[a.ref]?'Presente':'Ausente'}</b></div>`).join('')}</div>`:'<p class="who" style="margin:0">Nenhuma chamada ainda.</p>'}</section></div></div>`;
}

/* ---------- Escalas dos projetos (como Ensino › Escalas: as escalas são as do ministério) ---------- */
function psoEscalas(){
 const all=ESCALAS.filter(x=>x.pso),ab=all.filter(x=>!esDone(x)),re=all.filter(esDone),l=S.mnesf==='real'?re:ab,ms=all.flatMap(esMembers),n=s=>ms.filter(m=>m.st===s).length,mins=[...new Set(PSO_PROJ.map(p=>p.min))];
 return `${sxHead('Pessoas','Escalas dos projetos','Quem serve e quando, no ministério de cada projeto',mins.length===1?`<button class="btn sec" data-a="psoGoMin" data-v="${esc(mins[0])}">${ic('users',15)}Abrir no ministério</button>`:'')}
 <div class="sx-note rise" style="--d:1;--c:var(--brand-text);margin:0">${ic('swap',17,2)}<span><b>A escala nasce dos treinos de cada turma.</b> <small>${n('aguardando')} pendentes · ${n('confirmado')} aprovados · ${n('recusado')} recusados. São as mesmas escalas da aba Escalas do ministério do projeto.</small></span></div>
 <section class="card mtab rise" style="--d:2"><div class="tbar"><div class="chips">${[['abertas','Abertas',ab.length],['real','Realizadas',re.length]].map(c=>`<button class="chipf ${S.mnesf===c[0]?'on':''}" data-a="psoEscF" data-v="${c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  ${l.length?esHead+l.map(x=>esRow(x,'mnEscGo')).join(''):ensEmpty('Nenhuma escala aqui.','As escalas aparecem quando uma turma tem treino.')}
  <div class="tfoot"><span>${l.length} ${l.length===1?'escala':'escalas'}</span></div></section>`;
}

/* ---------- Agenda: a ficha do evento de um treino (somente leitura, como o encontro do Ensino) ---------- */
function psoEvDet(e){
 const p=PSO_PROJ.find(z=>z.treinos.some(x=>x.id===e.pso)),x=p&&p.treinos.find(z=>z.id===e.pso),t=x&&psoTurmaBy(p,x.turma);
 if(!t)return `<section class="card pc"><p class="who" style="margin:0">Este treino não está mais no projeto.</p></section>`;
 const kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 return `<div class="pgrid"><div class="col"><section class="card pc"><div class="sh"><h2>Treino</h2></div><dl class="kv grid2">${kv('Projeto',esc(p.n))}${kv('Turma',esc(t.n)+' · '+psoFaixaIdade(t))}${kv('Quando',`${wd(x.d)}, ${fmtD(x.d)} · ${ensHoraEv(x.hora)}`)}${kv('Local',esc(t.local||''))}${kv('Professor',(t.profs||[]).map(esc).join(', '))}</dl></section></div>
  <div class="col"><section class="card pc"><p class="who" style="margin:0 0 12px">Este evento nasce do treino da turma: data, horário, local e chamada ficam no projeto.</p><button class="btn pri" data-a="psoGo" data-v="${p.id}">${ic('users',15)}Abrir o projeto</button></section></div></div>`;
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
 sxDlg('Novo projeto','As turmas, os alunos e os treinos você monta depois.',sxF('Nome','<input name="n" placeholder="Ex.: Capoeira" autocomplete="off">')+sxF('Ministério',sxSel('min',[['','Escolha o ministério…'],...mins],''))+'<label class="tog"><input type="checkbox" name="grad"><span class="sw"></span><span><b>Tem graduação</b><small>Faixas e graus, como nas artes marciais.</small></span></label>',sxOk('Salvar'));
 const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.n.value.trim();if(!n)return sxErr(f,'n','Dê um nome ao projeto');if(PSO_PROJ.some(p=>norm(p.n)===norm(n)))return sxErr(f,'n','Já existe um projeto com esse nome');if(!f.min.value)return sxErr(f,'min','Escolha o ministério');
  const p=psoProjNovo(n,f.min.value,f.grad.checked);closeDlg();S.pso=p.id;S.psoTab='geral';S.psoAl=null;S.psoTur='';psoRe(true);toast(`${n} criado`);};
}
function psoTurmaDlg(){
 const p=psoAtual(),m=psoMinist(p),pool=m.id?mnPpl(m).map(x=>x.n):[],days=[];
 sxDlg('Nova turma',esc(p.n),sxF('Nome da turma','<input name="n" placeholder="Ex.: Menores" autocomplete="off">')
  +`<div class="fgrid" style="grid-template-columns:1fr 1fr">${sxF('Idade de','<input name="min" type="number" min="1" max="99" inputmode="numeric">')}${sxF('Idade até <small>opcional</small>','<input name="max" type="number" min="1" max="99" inputmode="numeric">','Em branco: sem limite.')}</div>`
  +`<div class="fld"><span class="fl">Dias da semana</span><div class="chips" id="psoDs">${[1,2,3,4,5,6,0].map(w=>`<button type="button" class="chipf" data-d="${w}" aria-pressed="false">${DOWS[w]}</button>`).join('')}</div><span class="err" id="psoDsE" style="color:var(--st-rec)"></span></div>`
  +`<div class="fgrid" style="grid-template-columns:1fr 1fr">${sxF('Início','<input name="hora" type="time" value="18:30">')}${sxF('Duração (min)','<input name="dur" type="number" min="15" step="15" value="60">')}</div>`
  +sxF('Local <small>opcional</small>','<input name="local" placeholder="Ex.: Salão social" autocomplete="off">')
  +`<div class="fld"><span class="fl">Quem dá o treino <small>do Ministério de ${esc(p.min)}</small></span><div class="cpick">${pool.map(n=>`<label><input type="checkbox" name="profs" value="${esc(n)}">${avN(n)}<span><b>${esc(n)}</b></span><i class="cb">${ic('check',12,2.8)}</i></label>`).join('')||'<p class="who">O ministério ainda não tem pessoas.</p>'}</div></div>`,sxOk('Salvar'));
 const f=$('#sxF');$('#psoDs').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const w=+b.dataset.d,i=days.indexOf(w);if(i<0)days.push(w);else days.splice(i,1);b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0);$('#psoDsE').textContent='';});
 f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.elements.n.value.trim(),min=+f.elements.min.value,max=f.elements.max.value?+f.elements.max.value:0;
  if(!n)return sxErr(f,'n','Dê um nome à turma');if(!min||min<1)return sxErr(f,'min','Informe a idade inicial');if(max&&max<min)return sxErr(f,'max','Menor que a idade inicial');
  if(!days.length){$('#psoDsE').textContent='Escolha ao menos um dia';return;}if(!f.hora.value)return sxErr(f,'hora','Informe o horário');
  const t=psoTurmaNova(p,{n,min,max,days:days.slice(),hora:f.hora.value,dur:+f.dur.value||60,local:f.local.value.trim(),profs:new FormData(f).getAll('profs')});
  psoProjetar(p,t,NOWD,ensAddD(NOWD,27));psoSync();closeDlg();psoRe();toast(`${n} criada · treinos das próximas 4 semanas na Agenda`);};
}
function psoTreinoDlg(){
 const p=psoAtual(),first=psoTurmaBy(p,S.psoTur)||p.turmas[0],prox=t=>{for(let i=0;i<120;i++){const d=ensAddD(NOWD,i);if(t.days.includes(ensDow(d))&&!p.treinos.some(x=>x.turma===t.id&&x.d===d))return d;}return NOWD;};
 sxDlg('Novo treino',esc(p.n),sxF('Turma',sxSel('turma',p.turmas.map(t=>[t.id,t.n+' · '+psoFaixaIdade(t)]),first.id))+sxF('Data',`<input name="d" type="date" value="${prox(first)}">`)+sxF('Início',`<input name="hora" type="time" value="${first.hora}">`),sxOk('Salvar'));
 const f=$('#sxF');f.turma.onchange=()=>{const t=psoTurmaBy(p,f.turma.value);f.d.value=prox(t);f.hora.value=t.hora;};
 f.onsubmit=e=>{e.preventDefault();sxClr(f);const t=psoTurmaBy(p,f.turma.value),d=f.d.value;if(!d)return sxErr(f,'d','Escolha a data');if(!f.hora.value)return sxErr(f,'hora','Informe o horário');if(p.treinos.some(x=>x.turma===t.id&&x.d===d))return sxErr(f,'d','Essa turma já tem treino nessa data');
  psoTreinoNovo(p,t,d,f.hora.value);psoSync();closeDlg();psoRe();toast('Treino criado · já está na Agenda');};
}
function psoFaixaDlg(){
 const p=psoAtual();
 sxDlg('Nova faixa',esc(p.n),sxF('Nome da faixa','<input name="n" placeholder="Ex.: Azul" autocomplete="off">')+sxF('Quantos graus','<input name="g" type="number" min="0" max="10" value="4">'),sxOk('Salvar'));
 const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);const n=f.n.value.trim(),g=+f.g.value;if(!n)return sxErr(f,'n','Informe o nome');if(p.faixas.some(x=>norm(x.n)===norm(n)))return sxErr(f,'n','Essa faixa já existe');if(!(g>=0&&g<=10))return sxErr(f,'g','De 0 a 10');p.faixas.push({n,g});closeDlg();psoRe();toast('Faixa criada');};
}
function psoGradDlg(){
 const p=psoAtual(),a=p.alunos.find(z=>z.ref===S.psoAl),x=psoPes(a.ref),fx=a.faixa||p.faixas[0].n;
 sxDlg('Atualizar graduação',esc(x.n),sxF('Faixa',sxSel('faixa',p.faixas.map(z=>z.n),fx))+sxF('Grau',sxSel('grau',psoGraus(p,fx),String(a.grau)))+sxF('Data',`<input name="d" type="date" value="${NOWD}" max="${NOWD}">`),sxOk('Salvar'));
 const f=$('#sxF');f.faixa.onchange=()=>{f.grau.innerHTML=psoGraus(p,f.faixa.value).map(z=>`<option value="${z[0]}">${z[1]}</option>`).join('');};
 f.onsubmit=e=>{e.preventDefault();sxClr(f);if(!f.d.value)return sxErr(f,'d','Informe a data');if(f.faixa.value===a.faixa&&+f.grau.value===a.grau)return sxErr(f,'grau','Nada mudou');
  a.faixa=f.faixa.value;a.grau=+f.grau.value;a.hist.push([f.d.value,psoGrauTxt(a)]);closeDlg();psoRe();toast('Graduação atualizada');};
}
Object.assign(A,{
 psoNew:()=>psoProjDlg(),
 psoOpen:v=>{S.pso=v;S.psoTab='geral';S.psoAl=null;S.psoCh=null;S.psoTur='';psoRe(true);},
 psoGo:v=>{S.active='pso-proj';S.evt=null;S.pso=v;S.psoTab='treinos';S.psoAl=null;S.psoCh=null;S.psoTur='';psoRe(true);},
 psoBack:()=>{S.pso=null;S.psoAl=null;S.psoCh=null;psoRe(true);},
 psoTab:v=>{S.psoTab=v;S.psoCh=null;S.psoTur='';psoRe();},
 psoTur:v=>{S.psoTur=v;psoRe();},
 psoTurmaAdd:()=>psoTurmaDlg(),
 psoTurmaGo:v=>{S.psoTab='treinos';S.psoTur=v;S.psoCh=null;psoRe();},
 psoAlAdd:()=>{const p=psoAtual();if(!p.turmas.length){toast('Crie uma turma primeiro');return;}
  psoPessoaDlg({title:'Adicionar aluno',sub:esc(p.n),comMembro:true,fora:p.alunos.map(a=>a.ref),foraMsg:'Já é aluno deste projeto',projeto:p,
   onSave:r=>{const a={ref:r.ref,turma:r.turma,faixa:r.faixa,grau:r.grau,desde:NOWD,resp:r.resp,aut:r.aut,alg:r.alg,hist:[]};a.hist.push([NOWD,'Entrou no projeto'+(p.grad&&a.faixa?' · '+psoGrauTxt(a):'')]);p.alunos.push(a);psoRe();toast(`${psoPri(psoPes(r.ref))} entrou no projeto`);}});},
 psoAlOpen:v=>{S.psoAl=v;psoRe(true);},
 psoAlBack:()=>{S.psoAl=null;S.psoTab='alunos';psoRe(true);},
 psoTreinoAdd:()=>psoTreinoDlg(),
 psoCall:v=>{S.psoCh=v;psoRe();},
 psoFxAdd:()=>psoFaixaDlg(),
 psoFxG:v=>{const [i,d]=v.split('|').map(Number),x=psoAtual().faixas[i];x.g=Math.max(0,Math.min(10,x.g+d));psoRe();},
 psoFxUp:v=>{const l=psoAtual().faixas,i=+v;if(i>0)[l[i-1],l[i]]=[l[i],l[i-1]];psoRe();},
 psoFxDel:v=>{const l=psoAtual().faixas;l.splice(+v,1);psoRe();},
 psoGradAl:()=>psoGradDlg(),
 psoEscF:v=>{S.mnesf=v;render();},
 psoGoMin:v=>{const m=MINIS.find(x=>x.n===v);A.nav('ministerios');S.mini=m?m.id:null;S.mtab='esc';render();}
});

/* ---------- exemplos: Jiu-Jitsu (com graduação) e Futebol (sem), só turma de 7 a 15 anos ---------- */
(()=>{
 const time=n=>{const m=MINIS.find(x=>x.n===n);return m?mnPpl(m).map(x=>x.n).slice(0,2):[];};
 const jj=psoProjNovo('Jiu-Jitsu','Diaconia',true,{tone:'ceu',faixas:['Branca','Cinza','Amarela','Laranja','Verde','Azul','Roxa','Marrom','Preta'].map(n=>({n,g:4}))});
 const fu=psoProjNovo('Futebol','Jovens e Adolescentes',false,{tone:'lima'});
 const tj=psoTurmaNova(jj,{n:'Kids',min:7,max:15,days:[2,4],hora:'18:30',dur:60,local:'Salão social',profs:time('Diaconia')});
 const tf=psoTurmaNova(fu,{n:'Kids',min:7,max:15,days:[6],hora:'09:00',dur:90,local:'Quadra da igreja',profs:time('Jovens e Adolescentes')});
 const vis=(n,nasc,rn,rel,ph)=>{const g=psoVisBy((PSO_VIS.find(v=>v.n===rn)||psoVisNovo({n:rn,ph})).id),v=PSO_VIS.find(x=>x.n===n)||psoVisNovo({n,nasc});v.resp=v.resp||{ref:g.id,rel};psoLigar(v.id,g.id,'Pai/Mãe');return v.id;};
 const mem=n=>MEMBERS.find(m=>m.n===n).id,resp=(ref,rel)=>({ref,rel});
 const al=(p,t,ref,faixa,grau,o={})=>{const x=psoPes(ref),a={ref,turma:t.id,faixa,grau,desde:o.desde||'2026-08-04',resp:o.resp||x.resp||null,aut:true,alg:o.alg||'',hist:[]};a.hist.push([a.desde,'Entrou no projeto'+(faixa?' · faixa branca':'')]);if(faixa&&(faixa!=='Branca'||grau))a.hist.push(['2026-09-22',psoGrauTxt(a)]);p.alunos.push(a);};
 const davi=vis('Davi Matos','2018-03-05','Joana Matos','Mãe'),lucas=vis('Lucas Ferraz','2016-05-14','Aline Ferraz','Mãe','(11) 99317-4420'),duda=vis('Maria Eduarda Santos','2014-08-30','Bianca Santos','Mãe'),enzo=vis('Enzo Ribeiro','2017-01-19','Paulo Ribeiro','Pai','(11) 98450-9012');
 const pedro=mem('Pedro Costa Ferreira'),sofia=mem('Sofia Barros'),jul=resp(mem('Juliana Costa Ferreira'),'Mãe'),thi=resp(mem('Thiago Barros'),'Pai');
 al(jj,tj,davi,'Branca',1);al(jj,tj,lucas,'Cinza',2,{alg:'Amendoim'});al(jj,tj,duda,'Amarela',0);al(jj,tj,enzo,'Branca',0);al(jj,tj,pedro,'Branca',3,{resp:jul});al(jj,tj,sofia,'Cinza',1,{resp:thi});
 al(fu,tf,lucas,'',0,{alg:'Amendoim'});al(fu,tf,enzo,'',0);al(fu,tf,pedro,'',0,{resp:jul});
 [[jj,tj],[fu,tf]].forEach(([p,t])=>{psoProjetar(p,t,ensAddD(NOWD,-28),ensAddD(NOWD,20));p.treinos.filter(x=>x.d<NOWD).forEach((x,k)=>{psoAlunosDe(p,t.id).forEach((a,i)=>{x.pres[a.ref]=(i*3+k*5)%9>1;});x.done=true;});});
 psoSync();
})();
