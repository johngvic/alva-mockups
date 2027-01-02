/* ================= Meu: Minha agenda, Meus ministérios, Minhas tarefas e Meus empréstimos (S-TIME, IDN-P-200)
 * e Início por função (S-INI, dashboard CATALOGO-CARTOES §2.2).
 * No uso normal o menu é o completo. S.tim só é ligado pelas contas de exemplo da tela de entrada:
 * 'time' = integrante de time (só Início, Meu e Conteúdo); 'funcao' = menu completo com o Início por função. ================= */
Object.assign(S,{tim:null});
NAV.find(x=>x[0]==='Geral')[1].push(['meu','user','Meu',[['tim-agenda','Minha agenda'],['tim-min','Meus ministérios'],['tim-tarefas','Minhas tarefas'],['tim-emp','Meus empréstimos']]]);

const timNav=()=>S.tim==='time'?NAV.map(g=>[g[0],g[1].filter(n=>['hoje','meu','conteudo'].includes(n[0]))]).filter(g=>g[1].length):NAV;
const timRole=()=>S.tim==='time'?'Integrante de time':'Acesso por função';

const TIM_MEET=[{t:'Alinhamento do time de Recepção',d:'2026-10-07',time:'20h',min:'Recepção',st:''}];
const TIM_MINS=[{n:'Recepção',team:'Domingo manhã',role:'Porta principal',since:'mar 2025'},{n:'Louvor',team:'Vocal',role:'Vocal',since:'ago 2024'}];
const TIM_LOANS=[{t:'Violão Yamaha F310',q:1,due:'2026-09-28'},{t:'Microfone Shure SM58',q:2,due:'2026-10-06'}];
const timLate=d=>inDays(d)<0;

/* ---------- Início por função: só itens de atenção; sem destino no acesso da pessoa, o cartão não tem botão ---------- */
function timCards(){
 const inv=esInv().length+TIM_MEET.filter(m=>!m.st).length,late=myTasks().filter(x=>x.late),
  minLate=late.filter(x=>x.b.ownerType==='min').length||1,evUrg=myUrgent().filter(x=>x.b.ownerType!=='min').length,loans=TIM_LOANS.filter(l=>timLate(l.due)).length;
 const mine=[['Convites',inv,'convites esperando a sua resposta','tim-agenda'],
  ['Ministérios',minLate,'suas tarefas de ministério atrasadas','tim-tarefas'],
  ['Eventos',evUrg,'suas tarefas de evento urgentes','tim-tarefas'],
  ['Espaços',1,'item recusado em reserva sua',''],
  ['Almoxarifado',loans,'empréstimos seus atrasados','tim-emp']];
 const lead=S.tim==='funcao'?[['Escalas',2,'recusas sem substituto','escalas'],
  ['Escalas',3,'blocos a preencher','escalas'],
  ['Ministérios',2,'pedidos para servir','ministerios'],
  ['Caixa do ministério',1,'lançamentos devolvidos no caixa','ministerios'],
  ['Inscrições',4,'pagamentos de inscrição pendentes','ag-insc'],
  ['Ensino',5,'provas a corrigir','ens-turmas'],
  ['Discipulado',2,'discipulados atrasados','discipulado'],
  ['Integração',3,'pedidos de integração','integracao']]:[];
 return [...lead,...mine].filter(c=>c[1]);
}
const TIM_ONE={'convites esperando a sua resposta':'convite esperando a sua resposta','suas tarefas de ministério atrasadas':'tarefa sua de ministério atrasada','suas tarefas de evento urgentes':'tarefa sua de evento urgente','empréstimos seus atrasados':'empréstimo seu atrasado','lançamentos devolvidos no caixa':'lançamento devolvido no caixa'};
function timHome(){
 const l=timCards();
 return `<header class="hd rise"><div><p class="eb">${today()}</p><h1>${greet()}, <em>Rafael</em>.</h1><p class="lede">${lede(l.length)}</p></div></header>
 <section class="att rise" style="--d:1" aria-labelledby="h-att"><div class="sh"><h2 id="h-att">Precisa da sua atenção <span class="pill">${l.length}</span></h2></div>
  <div class="acts">${l.map(([area,n,t,to])=>`<article class="card act"><div class="top"><span class="tg" style="background:var(--brand)"></span>${area}</div><div class="hero"><span class="n">${n}</span><span class="u">${n===1?TIM_ONE[t]||t:t}</span></div><div class="viz"></div><div class="foot">${to?`<button class="btn pri" data-a="nav" data-v="${to}">Abrir</button>`:''}</div></article>`).join('')}</div></section>`;
}

/* ---------- as quatro telas ---------- */
const timHead=(h,lede,act='')=>`<header class="ph rise"><div><p class="eb">Meu</p><h1>${h}</h1><p class="lede">${lede}</p></div>${act?`<div class="pact">${act}</div>`:''}</header>`;
function timPage(){return S.active==='tim-min'?timMins():S.active==='tim-tarefas'?timTasks():S.active==='tim-emp'?timLoans():timAgenda();}
function timAgenda(){
 let body=myAgenda();
 if(S.tim==='time')body=body.replace(/ data-a="nxHouseOpen"/g,'');
 const meet=`<section class="card pc inv-card" style="grid-column:1/-1"><div class="sh"><h2>Convites de encontro</h2><span class="who">${TIM_MEET.filter(m=>!m.st).length} aguardando sua resposta</span></div><div class="clist">${TIM_MEET.map((m,i)=>`<div class="inv"><span class="edt"><small>${wd(m.d)}</small><b>${+m.d.slice(8)}</b><small>${MONTHS[+m.d.slice(5,7)-1].slice(0,3)}</small></span><span class="dkt"><b>${esc(m.t)}</b><span>${esc(m.min)} · ${m.time}</span></span><span class="inv-a">${m.st?`<span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>${m.st}</span>`:`<button class="btn sec sm" data-a="timMeet" data-v="${i}|Recusado">Recusar</button><button class="btn pri sm" data-a="timMeet" data-v="${i}|Aceito">Aceitar</button>`}</span></div>`).join('')}</div></section>`;
 return timHead('Minha agenda','Suas escalas, convites e os períodos em que você não pode servir',`<button class="btn pri" data-a="blkAdd">${ic('plus',15,2.2)}Bloquear período</button>`)
  +`<div class="rise" style="--d:1">${body.replace('<div class="pgrid">','<div class="pgrid">'+meet)}</div>`;
}
function timMins(){
 return timHead('Meus ministérios','Onde você serve, seu time e a próxima escala')
  +`<div class="pgrid rise" style="--d:1">${TIM_MINS.map(x=>{const m=MINIS.find(z=>z.n===x.n),next=MYESC.find(e=>!e.off&&e.min===x.n);
   return `<section class="card pc"><div class="sh"><h2>${mTile(m,34)} ${esc(m.n)}</h2></div><dl class="kv grid2"><div><dt>Meu time</dt><dd>${esc(x.team)}</dd></div><div><dt>Meu papel</dt><dd>${esc(x.role)}</dd></div><div><dt>Próxima escala</dt><dd>${next?`${wd(next.d)}, ${fmtD(next.d)}`:'Nenhuma'}</dd></div><div><dt>Liderança</dt><dd>${mnLeaders(m).map(esc).join(' e ')}</dd></div><div><dt>Servindo desde</dt><dd>${x.since}</dd></div></dl></section>`;}).join('')}</div>`;
}
function timTasks(){
 const open=myTasks(),done=BOARDS.flatMap(b=>b.tasks.filter(t=>t.who===ME_NAME&&!t.canceled&&bdDone(b,t)).map(t=>({b,t})));
 const row=({b,t},end)=>{const dd=!end&&myDue(t);return `<div class="dk" style="cursor:default"><span class="kfi" style="flex:none">${ic(end?'check':'clipboard',15)}</span><span class="dkt"><b>${esc(t.t)}</b><span>${esc(b.name)}${dd?` · ${dd[1]}`:''}</span></span>${end?'':`<button class="btn sec sm" data-a="timDone" data-v="${b.id}|${t.id}">Concluir</button>`}</div>`;};
 return timHead('Minhas tarefas','O que foi atribuído a você nos quadros dos ministérios e eventos')
  +`<section class="card pc rise" style="--d:1"><div class="sh"><h2>Em aberto<span class="hcnt">${open.length}</span></h2></div>${open.length?`<div class="clist">${open.map(x=>row(x)).join('')}</div>`:'<p class="who" style="margin:0">Nenhuma tarefa em aberto.</p>'}${done.length?`<p class="fl" style="margin:16px 0 8px">Concluídas</p><div class="clist">${done.map(x=>row(x,true)).join('')}</div>`:''}</section>`;
}
function timLoans(){
 return timHead('Meus empréstimos','O que do almoxarifado está com você. Para devolver, fale com quem cuida do almoxarifado')
  +`<section class="card pc rise" style="--d:1"><div class="clist">${TIM_LOANS.map(l=>`<div class="dk" style="cursor:default"><span class="kfi" style="flex:none">${ic('box',15)}</span><span class="dkt"><b>${esc(l.t)}</b><span>${l.q} ${l.q>1?'unidades':'unidade'} · devolver até ${fmtD(l.due)}</span></span>${timLate(l.due)?'<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Em atraso</span>':'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>No prazo</span>'}</div>`).join('')}</div></section>`;
}

Object.assign(A,{
 timDemo:v=>{S.authPreview='normal';S.authErr=0;S.ent=null;S.platformRole=null;S.plat=false;S.platFrom=false;S.scope='';S.tim=v;S.church=0;S.auth=null;S.active='hoje';S.animated=false;render();window.scrollTo({top:0});},
 timMeet:v=>{const [i,st]=v.split('|');TIM_MEET[+i].st=st;render();toast(st==='Aceito'?'Presença confirmada':'Recusa enviada');},
 timDone:v=>{const [bid,tid]=v.split('|'),b=BOARDS.find(x=>x.id===bid),t=b.tasks.find(x=>x.id===tid),was=t.col;t.col=b.cols[b.cols.length-1].id;render();toast('Tarefa concluída',()=>{t.col=was;render();});},
});
