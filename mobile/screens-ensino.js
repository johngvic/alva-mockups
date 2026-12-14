/* ================= Ministério de Ensino (membro): cursos abertos, turma, matrícula e meus cursos =================
   Protótipo só mostra que as peças existem: dados fixos, sem regra (vaga, fila e pagamento não são calculados).
   Sem link externo de pagamento: a forma de pagar é escolhida aqui dentro (À vista ou cartão em até 10x, pelo Asaas). */
const ensModsTeo=[{n:'Revelação e Escrituras',p:'Rafael Pereira',e:2},{n:'Doutrina de Deus',p:'Marcos Lima',e:2},{n:'Cristologia',p:'Rodrigo Alves',e:3},{n:'Pneumatologia',p:'Ana Costa',e:2}];
const ensModsAT=[{n:'Pentateuco',p:'Pr. Adriel',e:3},{n:'Livros históricos',p:'Paula Mendes',e:2},{n:'Poesia e sabedoria',p:'Davi Melo',e:2}];
const ensLocal='Templo, Sala 3 — Rua das Acácias, 120',ensLink='meet.google.com/abc-defg-hij';
/* encontro: d data, h hora, a aula, p professor, o true=online (mostra o link) / false=presencial (mostra o endereço) */
const ensEnc=(d,h,a,p,o)=>({d,h,a,p,o});
const ensOnde=e=>e.o?'Online · '+ensLink:'Presencial · '+ensLocal;
const ensTurmas=[
 {id:'noite',t:'Teologia 2027 — Noite',curso:'Teologia Sistemática',d:'Estudo organizado das grandes doutrinas da fé cristã, a partir das Escrituras: Deus, Cristo, salvação e igreja.',ini:'02/03/2027',fim:'14/12/2027',preco:1000,vagas:40,left:0,g:'mar',mods:ensModsTeo,ag:[ensEnc('02/03','19:30','Revelação e Escrituras','Rafael Pereira',false),ensEnc('09/03','19:30','Revelação e Escrituras','Rafael Pereira',false),ensEnc('16/03','19:30','Doutrina de Deus','Marcos Lima',true)]},
 {id:'manha',t:'Teologia 2027 — Manhã',curso:'Teologia Sistemática',d:'Estudo organizado das grandes doutrinas da fé cristã, a partir das Escrituras: Deus, Cristo, salvação e igreja.',ini:'02/03/2027',fim:'14/12/2027',preco:1000,vagas:30,left:12,g:'vinho',mods:ensModsTeo,ag:[ensEnc('02/03','09:00','Revelação e Escrituras','Rafael Pereira',false),ensEnc('09/03','09:00','Revelação e Escrituras','Rafael Pereira',true),ensEnc('16/03','09:00','Doutrina de Deus','Marcos Lima',false)]},
 {id:'at',t:'Introdução ao Antigo Testamento 2027',curso:'Introdução ao Antigo Testamento',d:'Visão geral dos livros do Antigo Testamento, o contexto de cada um e como apontam para Cristo.',ini:'09/03/2027',fim:'30/11/2027',preco:600,vagas:30,left:0,g:'brasa',mods:ensModsAT,ag:[ensEnc('09/03','19:30','Pentateuco','Pr. Adriel',false),ensEnc('16/03','19:30','Pentateuco','Pr. Adriel',true),ensEnc('23/03','19:30','Pentateuco','Pr. Adriel',false)]}
];
const ensMeus=[
 {id:'x1',t:'Doutrinas Bíblicas 2026 — Noite',per:'10/03/2026 a 15/12/2026',n:4,done:3,pago:true,pres:84,cert:false,provas:[
   {id:'p1',mod:'Módulo I',d:'27/04',nota:8.5,com:'Boa prova. Respostas claras e com base no texto.',lib:true},
   {id:'p2',mod:'Módulo II',online:true,de:'09/11',ate:'20/11',nota:5.5,com:'Revise a segunda parte antes da nova prova.',lib:true,
    rec:{sub:true,online:true,d:'07/12'}},
   {id:'p3',mod:'Módulo III',online:true,de:'30/11',ate:'11/12'},
   {id:'p4',mod:'Módulo IV',d:'01/12'}],prox:ensEnc('08/12','19:30','Eclesiologia','Renan Ferreira',false)},
 {id:'x3',t:'Introdução ao Novo Testamento 2027',per:'09/03/2027 a 30/11/2027',n:4,done:0,pago:false,pres:null,cert:false,prox:ensEnc('09/03','19:30','Os Evangelhos','Rodrigo Alves',true)},
 {id:'x2',t:'Panorama Bíblico 2025',per:'11/03/2025 a 02/12/2025',n:3,done:3,pago:true,pres:92,cert:true}
];
const ensMin=75,ensNotaMin=7;
S.ens={t:'manha',pay:'cartao',m:'x1'};
const ensTurmaOf=()=>ensTurmas.find(x=>x.id===S.ens.t)||ensTurmas[0];
const ensMeuOf=()=>ensMeus.find(x=>x.id===S.ens.m)||ensMeus[0];
const ensPer=t=>t.ini+' a '+t.fim;
const ensPagoSt=p=>p?ST2('ok','Pago'):ST2('warn','Não pago');

V.ensino=()=>sub('Cursos e turmas','Ensino da igreja',`
 <section class="stack g3"><p class="eb2">Cursos abertos</p>${ensTurmas.map(t=>{const full=t.left===0;return `<article class="card" style="overflow:hidden"><div class="gr-${t.g}" style="height:10px"></div><div class="stack g3" style="padding:16px 18px 18px"><div class="row between g3" style="align-items:flex-start"><div class="stack" style="gap:2px"><span class="t3">${esc(t.t)}</span><span class="it-sub">${esc(t.curso)}</span><span class="it-sub">${ensPer(t)} · ${brl(t.preco)}</span></div>${full?status('warning','Lotada'):t.left<20?status('warning',t.left+(t.left===1?' vaga':' vagas')):''}</div><p class="it-sub" style="margin:0">À vista ou cartão em até 10x${full?'':' · '+t.left+(t.left===1?' vaga restante':' vagas restantes')+' de '+t.vagas}</p>${full?`<button class="btn outline md block" data-a="ensFila" data-v="${t.id}">Entrar na fila de espera</button><button type="button" class="tlink" data-a="ensAbrir" data-v="${t.id}">Ver turma</button>`:`<button class="btn primary md block split" data-a="ensAbrir" data-v="${t.id}"><span>Ver turma</span><span class="meta">${brl(t.preco)}</span></button>`}</div></article>`;}).join('')}
  <p class="foot" style="margin:0">A matrícula é confirmada quando o pagamento é confirmado.</p></section>
 <section class="stack g3"><p class="eb2">Meus cursos</p><div class="list">${ensMeus.map(m=>`<button class="item" data-a="ensMeu" data-v="${m.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${esc(m.t)}</span><span class="it-sub">${m.per}</span><span class="it-sub">${ensFeitosTxt(m)}${m.cert?' · Certificado disponível':''}</span>${m.prox?`<span class="it-sub">Próximo encontro: ${m.prox.d} · ${m.prox.h} · ${esc(m.prox.a)}</span><span class="it-sub">${esc(m.prox.p)} · ${ensOnde(m.prox)}</span>`:'<span class="it-sub">Curso concluído · sem próximos encontros</span>'}</span>${ensPagoSt(m.pago)}${ic('chevR',16,2.25)}</button>`).join('')}</div></section>`);

V.ensTurma=()=>{const t=ensTurmaOf(),full=t.left===0;
 return sub(t.t,t.curso,`
  <div class="row g3" style="align-items:center">${full?status('warning','Lotada'):status('success',t.left+(t.left===1?' vaga restante':' vagas restantes')+' de '+t.vagas)}</div>
  <section class="stack g3"><p class="eb2">Sobre o curso</p><p class="callout" style="margin:0">${esc(t.d)}</p></section>
  <div class="kv"><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div><div class="kr"><span>Valor</span><span>${brl(t.preco)}</span></div><div class="kr"><span>Pagamento</span><span>À vista ou cartão em até 10x</span></div><div class="kr"><span>Presença mínima</span><span>${ensMin}%</span></div><div class="kr"><span>Certificado</span><span>Emitido ao concluir</span></div></div>
  <section class="stack g3"><p class="eb2">Módulos e professores</p><div class="list">${t.mods.map((m,i)=>`<div class="item" style="cursor:default"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${i+1}. ${esc(m.n)}</span><span class="it-sub">${esc(m.p)} · ${m.e} ${m.e===1?'encontro':'encontros'}</span></span></div>`).join('')}</div></section>
  <section class="stack g3"><p class="eb2">Agenda</p><div class="list">${t.ag.map(e=>`<div class="item" style="cursor:default"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${e.d} · ${e.h} · ${esc(e.a)}</span><span class="it-sub">${esc(e.p)}</span><span class="it-sub">${ensOnde(e)}</span></span></div>`).join('')}</div></section>
  ${full?`<div class="stack g2"><button class="btn primary block" data-a="ensFila" data-v="${t.id}">Entrar na fila de espera</button><p class="foot" style="margin:0">Se abrir uma vaga, você é avisado.</p></div>`
   :`<div class="stack g2"><button class="btn primary block split" data-a="ensMatr" data-v="${t.id}"><span>Matricular-me</span><span class="meta">${brl(t.preco)}</span></button><p class="foot" style="margin:0">A matrícula é confirmada quando o pagamento é confirmado.</p></div>`}`);};

V.ensMatr=()=>{const t=ensTurmaOf(),g=S.ens,par=t.preco/10;
 return sub('Matricular-me',t.t,`
  <div class="kv"><div class="kr"><span>Curso</span><span>${esc(t.curso)}</span></div><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div><div class="kr"><span>Valor</span><span>${brl(t.preco)}</span></div></div>
  <section class="stack g3"><p class="eb2">Forma de pagamento</p><div class="lj-pay" role="radiogroup">${[['vista','À vista','card',brl(t.preco)+' no cartão'],['cartao','Cartão em até 10x','card','10x de '+brl(par)+' no cartão']].map(([k,l,i,sub])=>`<button type="button" role="radio" aria-checked="${g.pay===k}" data-a="ensPay" data-v="${k}">${ic(i,20,1.9)}<span class="grow stack" style="gap:1px;align-items:flex-start"><b>${l}</b><small>${sub}</small></span><i class="lj-rd"></i></button>`).join('')}</div></section>
  <div class="kv"><div class="kr"><span>${g.pay==='vista'?'À vista':'10x de '+brl(par)}</span><span>${brl(t.preco)}</span></div><div class="kr"><span style="color:var(--ink);font-weight:600">Total</span><span>${brl(t.preco)}</span></div></div>
  <button class="btn primary block" data-a="ensConfirmar">Confirmar matrícula</button>
  <p class="foot" style="margin:0">O pagamento é no cartão, dentro do app. A matrícula é confirmada quando o pagamento é confirmado.</p>`);};

V.ensConfirma=()=>{const t=ensTurmaOf(),g=S.ens;
 return sub('Matrícula confirmada',t.t,`
  <div class="svc-note ok"><span>${ic('check',16,2.25)}</span><div><b>Matrícula confirmada</b><span>Você está matriculado em ${esc(t.t)}. O curso começa em ${t.ini}.</span></div></div>
  <div class="kv"><div class="kr"><span>Curso</span><span>${esc(t.curso)}</span></div><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div><div class="kr"><span>Pagamento</span><span>${g.pay==='vista'?'À vista · '+brl(t.preco):'Cartão em 10x de '+brl(t.preco/10)}</span></div><div class="kr"><span>Situação</span><span>Pago</span></div></div>
  <div class="stack g3"><button class="btn primary block" data-a="ensIrMeus">Ver meus cursos</button></div>`);};

/* provas: online = baixar o PDF e devolver foto ou arquivo; presencial = sem PDF. Nota e comentário só aparecem depois que o professor libera (lib).
   Recuperação só para quem ficou abaixo da nota (nunca por falta): é a prova substituta, num dia só (o PDF é liberado e respondido nesse dia); vale a maior nota. */
const ensHoje='07/12';
const ensVirg=v=>String(v).replace('.',',');
/* o módulo só conta como aprovado com a nota LIBERADA; curso sem prova segue o número de módulos feitos */
const ensModAprov=p=>p.lib&&(p.nota>=ensNotaMin||!!(p.rec&&p.rec.lib&&p.rec.nota>=ensNotaMin));
const ensFeitosTxt=m=>m.provas?m.provas.filter(ensModAprov).length+' de '+m.n+' módulos aprovados':m.done+' de '+m.n+' módulos';
function ensProvaBox(k,p,tit){
 const corpo=p.lib?`<div class="kv"><div class="kr"><span>Nota</span><span>${ensVirg(p.nota)}</span></div></div>${p.com?`<p class="callout" style="margin:0">${esc(p.com)}</p>`:''}`
  :p.sub&&p.online&&p.d!==ensHoje?(p.env?`<span class="it-sub">Enviado: ${esc(p.env)}</span>`:`<span class="it-sub">O PDF é liberado no dia ${p.d}. Você responde nesse mesmo dia.</span>`)
  :p.online?`${p.env?`<span class="it-sub">Enviado: ${esc(p.env)} · aguardando o professor</span>`:''}<button class="btn secondary block" data-a="ensBaixar" data-v="${esc(tit)}">Baixar a prova (PDF)</button><label class="btn primary block">${p.env?'Enviar outro':'Enviar foto ou arquivo'}<input type="file" hidden accept="image/*,.pdf,.doc,.docx" data-ensenv="${k}"></label>`
  :'';
 const espera=!p.lib&&(!p.online||p.env)?`<div class="row g3" style="align-items:center">${status('warning','Aguardando liberação')}</div><span class="it-sub">A nota aparece quando o professor liberar.</span>`:'';
 return `<article class="card"><div class="stack g3" style="padding:16px"><div class="stack" style="gap:2px"><span class="it-title">${esc(tit)}</span><span class="it-sub">${p.sub?(p.online?'Online':'Presencial')+' · dia '+p.d:p.online?'Online · de '+p.de+' até '+p.ate:'Presencial · '+p.d}</span></div>${espera}${corpo}</div></article>`;
}
const ensProvas=m=>(m.provas||[]).length?`<section class="stack g3"><p class="eb2">Provas</p>${m.provas.map(p=>ensProvaBox(p.id,p,'Prova · '+p.mod)+(p.lib&&p.nota<ensNotaMin&&p.rec?`<div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>Recuperação · ${p.mod}</b><span>Sua nota ficou abaixo de ${ensNotaMin}. A prova substituta é no dia ${p.rec.d}. Vale a maior das duas notas.${p.rec.lib?' Nota final: '+ensVirg(Math.max(p.nota,p.rec.nota))+'.':''}</span></div></div>${ensProvaBox(p.id+'|rec',p.rec,'Prova substituta · '+p.mod)}`:'')).join('')}</section>`:'';
phone.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ensenv,f=k&&e.target.files&&e.target.files[0];if(!f)return;const [id,r]=k.split('|'),p=(ensMeuOf().provas||[]).find(x=>x.id===id);if(!p)return;(r?p.rec:p).env=f.name;softRender();toast('success','Prova enviada',f.name);});

V.ensMeu=()=>{const m=ensMeuOf(),p=Math.round((m.provas?m.provas.filter(ensModAprov).length:m.done)/m.n*100),ok=m.pres!=null&&m.pres>=ensMin;
 return sub(m.t,m.per,`
  <div class="kv"><div class="kr"><span>Pagamento</span>${ensPagoSt(m.pago)}</div></div>
  ${m.pago?'':`<div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>Pagamento não confirmado</b><span>A matrícula é confirmada quando o pagamento é confirmado.</span></div></div>`}
  <article class="card"><div class="stack g3" style="padding:16px"><div class="row between"><span class="callout">${ensFeitosTxt(m)}</span><b style="font-variant-numeric:tabular-nums">${p}%</b></div><div class="bar"><i style="width:${p}%"></i></div></div></article>
  <div class="kv"><div class="kr"><span>Presença</span><span>${m.pres==null?'—':m.pres+'%'}</span></div><div class="kr"><span>Mínimo para o certificado</span><span>${ensMin}%</span></div>${m.pres==null?'':`<div class="kr"><span>Situação</span>${ok?ST2('ok','Mínimo atingido'):ST2('warn','Abaixo do mínimo')}</div>`}</div>
  ${m.cert?`<div class="svc-note ok"><span>${ic('award',16,2)}</span><div><b>Certificado disponível</b><span>Seu certificado de conclusão já foi emitido.</span></div></div><button class="btn secondary block" data-a="sub" data-v="documentos">Ver em Meus documentos</button>`
   :`<div class="svc-note"><span>${ic('award',16,2)}</span><div><b>Certificado em andamento</b><span>Fica disponível ao concluir os módulos, com presença mínima de ${ensMin}%${m.provas?' e as notas liberadas pelo professor':''}.</span></div></div>`}
  ${ensProvas(m)}
  <button class="btn outline block" data-a="ensConteudo">Ver conteúdo do curso</button>`);};

Object.assign(A,{
 ensAbrir:v=>{S.ens.t=v;go('ensTurma');},
 ensMatr:v=>{S.ens.t=v;S.ens.pay='cartao';go('ensMatr');},
 ensPay:v=>{S.ens.pay=v;softRender();},
 ensConfirmar:()=>{S.screen='ensConfirma';$('#overlay').innerHTML='';render();},
 ensIrMeus:()=>{go('ensino');},
 ensFila:v=>{S.ens.t=v;toast('info','Fila de espera','Você será avisado se abrir uma vaga na turma.');},
 ensMeu:v=>{S.ens.m=v;go('ensMeu');},
 ensConteudo:()=>{A.openCourse('fund');},
 ensBaixar:v=>{toast('success','PDF baixado',v);}
});
APP.push('ensino','ensTurma','ensMatr','ensConfirma','ensMeu');SUBS.push('ensino','ensTurma','ensMatr','ensConfirma','ensMeu');
[['ensino','Mais › Cursos e turmas'],['ensTurma','Mais › Cursos e turmas › Turma'],['ensMatr','Mais › Cursos e turmas › Matricular-me'],['ensConfirma','Mais › Cursos e turmas › Matrícula confirmada'],['ensMeu','Mais › Cursos e turmas › Meu curso']].forEach(r=>{if(!RAIL.some(x=>x[0]===r[0]))RAIL.push(r);});
$('#railNav').innerHTML=RAIL.map(r=>`<button type="button" data-s="${r[0]}">${r[1]}</button>`).join('');
