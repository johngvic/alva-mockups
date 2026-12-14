/* ================= Ministério de Ensino (membro): cursos abertos, turma, matrícula, meus cursos e prova online =================
   Protótipo com dados mocados: fila e pagamento não são calculados.
   Matrícula: para a própria pessoa e/ou familiares já vinculados no perfil, cada um no próprio nome (não há compra para amigo).
   Desconto por quantidade entra sozinho e não soma com voucher: vale o maior. Entrar com o curso já começado paga o valor cheio.
   Prova só online, por módulo, com data de abrir e fechar e uma tentativa só.
   Sem link externo de pagamento: a forma de pagar é escolhida aqui dentro (À vista ou cartão em até 10x, pelo Asaas). */
const ensModsTeo=[{n:'Revelação e Escrituras',p:'Rafael Pereira',e:2},{n:'Doutrina de Deus',p:'Marcos Lima',e:2},{n:'Cristologia',p:'Rodrigo Alves',e:3},{n:'Pneumatologia',p:'Ana Costa',e:2}];
const ensModsAT=[{n:'Pentateuco',p:'Pr. Adriel',e:3},{n:'Livros históricos',p:'Paula Mendes',e:2},{n:'Poesia e sabedoria',p:'Davi Melo',e:2}];
const ensLocal='Templo, Sala 3 — Rua das Acácias, 120',ensLink='meet.google.com/abc-defg-hij';
/* encontro: d data, h hora, a aula, p professor, o true=online (mostra o link) / false=presencial (mostra o endereço) */
const ensEnc=(d,h,a,p,o)=>({d,h,a,p,o});
/* encontro de um curso meu: q 'p' já passou · 'h' é hoje · 'f' ainda vai ser */
const ensEncQ=(q,d,h,a,p,o)=>({d,h,a,p,o,q});
const ensOnde=e=>e.o?'Online':'Presencial · '+ensLocal;
/* matr: quem da minha família já está matriculado nesta turma ('me' = eu) */
const ensTurmas=[
 {id:'noite',t:'Teologia 2027 — Noite',curso:'Teologia Sistemática',d:'Estudo organizado das grandes doutrinas da fé cristã, a partir das Escrituras: Deus, Cristo, salvação e igreja.',ini:'02/03/2027',fim:'14/12/2027',preco:1000,vagas:40,left:0,matr:[],g:'mar',mods:ensModsTeo,ag:[ensEnc('02/03','19:30','Revelação e Escrituras','Rafael Pereira',false),ensEnc('09/03','19:30','Revelação e Escrituras','Rafael Pereira',false),ensEnc('16/03','19:30','Doutrina de Deus','Marcos Lima',true)]},
 {id:'manha',t:'Teologia 2027 — Manhã',curso:'Teologia Sistemática',d:'Estudo organizado das grandes doutrinas da fé cristã, a partir das Escrituras: Deus, Cristo, salvação e igreja.',ini:'02/03/2027',fim:'14/12/2027',preco:1000,vagas:30,left:12,matr:['f5'],g:'vinho',mods:ensModsTeo,ag:[ensEnc('02/03','09:00','Revelação e Escrituras','Rafael Pereira',false),ensEnc('09/03','09:00','Revelação e Escrituras','Rafael Pereira',true),ensEnc('16/03','09:00','Doutrina de Deus','Marcos Lima',false)]},
 {id:'at',t:'Introdução ao Antigo Testamento 2027',curso:'Introdução ao Antigo Testamento',d:'Visão geral dos livros do Antigo Testamento, o contexto de cada um e como apontam para Cristo.',ini:'09/03/2027',fim:'30/11/2027',preco:600,vagas:30,left:0,matr:[],g:'brasa',mods:ensModsAT,ag:[ensEnc('09/03','19:30','Pentateuco','Pr. Adriel',false),ensEnc('16/03','19:30','Pentateuco','Pr. Adriel',true),ensEnc('23/03','19:30','Pentateuco','Pr. Adriel',false)]}
];
/* provas: st 'futura' | 'aberta' | 'fechada'; env = dia em que foi enviada; lib = professor liberou a nota */
const ensMeus=[
 {id:'x1',t:'Doutrinas Bíblicas 2026 — Noite',per:'10/03/2026 a 15/12/2026',n:4,done:3,pago:true,pres:84,cert:false,provas:[
   {id:'p1',mod:'Módulo I',de:'20/04',ate:'30/04',env:'27/04',nota:8.5,com:'Boa prova. Respostas claras e com base no texto.',lib:true},
   {id:'p2',mod:'Módulo II',de:'09/11',ate:'20/11',env:'18/11',nota:5.5,com:'Revise a segunda parte antes da substitutiva.',lib:true,
    rec:{sub:true,de:'07/12',ate:'11/12',st:'aberta'}},
   {id:'p3',mod:'Módulo III',de:'30/11',ate:'11/12',st:'aberta'},
   {id:'p4',mod:'Módulo IV',de:'14/12',ate:'20/12',st:'futura'}],
  prox:ensEnc('07/12','19:30','Eclesiologia','Renan Ferreira',true),
  enc:[ensEncQ('p','24/11','19:30','Eclesiologia','Renan Ferreira',false),ensEncQ('p','01/12','19:30','Eclesiologia','Renan Ferreira',true),ensEncQ('h','07/12','19:30','Eclesiologia','Renan Ferreira',true),ensEncQ('f','14/12','19:30','Escatologia','Renan Ferreira',false)]},
 {id:'x3',t:'Introdução ao Novo Testamento 2027',per:'09/03/2027 a 30/11/2027',n:4,done:0,pago:false,pres:null,cert:false,prox:ensEnc('09/03','19:30','Os Evangelhos','Rodrigo Alves',true),
  enc:[ensEncQ('f','09/03','19:30','Os Evangelhos','Rodrigo Alves',true),ensEncQ('f','16/03','19:30','Os Evangelhos','Rodrigo Alves',true)]},
 {id:'x2',t:'Panorama Bíblico 2025',per:'11/03/2025 a 02/12/2025',n:3,done:3,pago:true,pres:92,cert:true,
  enc:[ensEncQ('p','18/11','19:30','As cartas','Ana Costa',false),ensEncQ('p','25/11','19:30','Apocalipse','Ana Costa',true),ensEncQ('p','02/12','19:30','Revisão geral','Ana Costa',false)]}
];
const ensMin=75,ensNotaMin=7,ensHoje='07/12';
/* desconto por quantidade: [a partir de N pessoas, %], do maior para o menor */
const ensFaixas=[[4,15],[2,10]];
const ensVouchers=[{code:'ENSINO12',type:'pct',disc:12}];
S.ens={t:'manha',pay:'cartao',m:'x1',who:['me'],vc:'',vcTxt:'',ult:null,prova:'p3',resp:{}};
const ensTurmaOf=()=>ensTurmas.find(x=>x.id===S.ens.t)||ensTurmas[0];
const ensMeuOf=()=>ensMeus.find(x=>x.id===S.ens.m)||ensMeus[0];
const ensPer=t=>t.ini+' a '+t.fim;
const ensPagoSt=p=>p?ST2('ok','Pago'):ST2('warn','Não pago');
const ensFaixaTxt='A partir de 2 pessoas, 10% de desconto. A partir de 4, 15%.';

V.ensino=()=>sub('Cursos e turmas','Ensino da igreja',`
 <section class="stack g3"><p class="eb2">Cursos abertos</p>${ensTurmas.map(t=>{const full=t.left===0;return `<article class="card" style="overflow:hidden"><div class="gr-${t.g}" style="height:10px"></div><div class="stack g3" style="padding:16px 18px 18px"><div class="row between g3" style="align-items:flex-start"><div class="stack" style="gap:2px"><span class="t3">${esc(t.t)}</span><span class="it-sub">${esc(t.curso)}</span><span class="it-sub">${ensPer(t)} · ${brl(t.preco)}</span></div>${full?status('warning','Lotada'):t.left<20?status('warning',t.left+(t.left===1?' vaga':' vagas')):''}</div><p class="it-sub" style="margin:0">À vista ou cartão em até 10x${full?'':' · '+t.left+(t.left===1?' vaga restante':' vagas restantes')+' de '+t.vagas}</p>${full?`<button class="btn outline md block" data-a="ensFila" data-v="${t.id}">Entrar na fila de espera</button><button type="button" class="tlink" data-a="ensAbrir" data-v="${t.id}">Ver turma</button>`:`<button class="btn primary md block split" data-a="ensAbrir" data-v="${t.id}"><span>Ver turma</span><span class="meta">${brl(t.preco)}</span></button>`}</div></article>`;}).join('')}
  <p class="foot" style="margin:0">A matrícula é confirmada quando o pagamento é confirmado.</p></section>
 <section class="stack g3"><p class="eb2">Meus cursos</p><div class="list">${ensMeus.map(m=>`<button class="item" data-a="ensMeu" data-v="${m.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${esc(m.t)}</span><span class="it-sub">${m.per}</span><span class="it-sub">${ensFeitosTxt(m)}${m.cert?' · Certificado disponível':''}</span>${m.prox?`<span class="it-sub">Próximo encontro: ${m.prox.d} · ${m.prox.h} · ${esc(m.prox.a)}</span><span class="it-sub">${esc(m.prox.p)} · ${ensOnde(m.prox)}</span>`:'<span class="it-sub">Curso concluído · sem próximos encontros</span>'}</span>${ensPagoSt(m.pago)}${ic('chevR',16,2.25)}</button>`).join('')}</div></section>`);

/* ---------- pessoas que podem ser matriculadas: eu e os familiares vinculados ---------- */
const ensPessoas=()=>[{id:'me',n:S.me.nome,rel:'Você'},...S.me.fam.map(p=>({id:p.id,n:p.n,rel:p.rel,pend:p.pend}))];
const ensNome=id=>(ensPessoas().find(p=>p.id===id)||{n:''}).n;

V.ensTurma=()=>{const t=ensTurmaOf(),full=t.left===0,eu=t.matr.includes('me'),ja=ensPessoas().filter(p=>t.matr.includes(p.id));
 return sub(t.t,t.curso,`
  <div class="row g3" style="align-items:center">${full?status('warning','Lotada'):status('success',t.left+(t.left===1?' vaga restante':' vagas restantes')+' de '+t.vagas)}</div>
  <section class="stack g3"><p class="eb2">Sobre o curso</p><p class="callout" style="margin:0">${esc(t.d)}</p></section>
  <div class="kv"><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div><div class="kr"><span>Valor por pessoa</span><span>${brl(t.preco)}</span></div><div class="kr"><span>Pagamento</span><span>À vista ou cartão em até 10x</span></div><div class="kr kr-st"><span>Entrando com o curso já começado</span><span>Valor cheio, mesmo no módulo 3</span></div><div class="kr"><span>Presença mínima</span><span>${ensMin}%</span></div><div class="kr"><span>Certificado</span><span>Emitido ao concluir</span></div></div>
  <section class="stack g3"><p class="eb2">Módulos e professores</p><div class="list">${t.mods.map((m,i)=>`<div class="item" style="cursor:default"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${i+1}. ${esc(m.n)}</span><span class="it-sub">${esc(m.p)} · ${m.e} ${m.e===1?'encontro':'encontros'}</span></span></div>`).join('')}</div></section>
  <section class="stack g3"><p class="eb2">Agenda</p><div class="list">${t.ag.map(e=>`<div class="item" style="cursor:default"><span class="grow stack" style="gap:2px;min-width:0"><span class="it-title">${e.d} · ${e.h} · ${esc(e.a)}</span><span class="it-sub">${esc(e.p)}</span><span class="it-sub">${ensOnde(e)}</span></span></div>`).join('')}</div></section>
  ${ja.length?`<section class="stack g3"><p class="eb2">Já matriculados</p><div class="kv">${ja.map(p=>`<div class="kr"><span>${esc(p.n)}</span><span>${esc(p.rel)}</span></div>`).join('')}</div></section>`:''}
  ${full?`<div class="stack g2"><button class="btn primary block" data-a="ensFila" data-v="${t.id}">Entrar na fila de espera</button><p class="foot" style="margin:0">Se abrir uma vaga, você é avisado.</p></div>`
   :`<div class="stack g2"><button class="btn primary block split" data-a="ensMatr" data-v="${t.id}"><span>${eu?'Matricular familiares':'Matricular'}</span><span class="meta">${brl(t.preco)}</span></button><p class="foot" style="margin:0">Para você e para sua família. ${ensFaixaTxt}</p></div>`}`);};

/* ---------- matrícula: para quem, desconto (quantidade ou voucher, o maior) e pagamento ---------- */
function ensCalc(){
 const g=S.ens,t=ensTurmaOf(),livres=ensPessoas().filter(p=>!p.pend&&!t.matr.includes(p.id)),who=livres.filter(p=>g.who.includes(p.id)).slice(0,t.left),n=who.length,bruto=t.preco*n;
 const fx=ensFaixas.find(f=>n>=f[0]),qt=fx?Math.round(bruto*fx[1])/100:0,vc=ensVouchers.find(v=>v.code===g.vc),vd=vc&&n?vDiscM(vc,bruto):0;
 const usaVc=vd>qt,disc=usaVc?vd:qt,rotulo=!disc?'':usaVc?'Voucher '+vc.code+' ('+vc.disc+'%)':'Desconto por quantidade ('+fx[1]+'%)';
 return {t,who,n,bruto,qt,vc,vd,usaVc,disc,rotulo,total:bruto-disc};
}
const ensPagTxt=(pay,total)=>pay==='vista'?'À vista · '+brl(total):'Cartão em 10x de '+brl(total/10);
function ensQuem(p,t,on){
 const ja=t.matr.includes(p.id),off=ja||p.pend||(!on&&S.ens.who.length>=t.left);
 return `<button type="button" role="checkbox" aria-checked="${on}" data-a="ensQuemSel" data-v="${p.id}" ${off?'disabled':''}><span class="grow stack" style="gap:1px;align-items:flex-start"><b>${esc(p.n)}</b><small>${esc(p.rel)}${ja?' · Já matriculado(a)':p.pend?' · Vínculo em análise':''}</small></span><i class="rg-ck">${ic('check',14,2.6)}</i></button>`;
}

V.ensMatr=()=>{const g=S.ens,c=ensCalc(),{t}=c,ids=c.who.map(p=>p.id);
 return sub('Matrícula',t.t,`
  <div class="kv"><div class="kr"><span>Curso</span><span>${esc(t.curso)}</span></div><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div><div class="kr"><span>Valor por pessoa</span><span>${brl(t.preco)}</span></div></div>
  <section class="stack g3"><p class="eb2">Para quem</p><div class="lj-pay rg-pay">${ensPessoas().map(p=>ensQuem(p,t,ids.includes(p.id))).join('')}</div>
   <p class="foot" style="margin:0">Cada pessoa é matriculada no próprio nome. ${ensFaixaTxt}</p></section>
  <div class="svc-note"><span>${ic('users',16,2)}</span><div><b>Falta alguém da família?</b><span>Só dá para matricular familiares vinculados ao seu perfil. Peça o vínculo em Mais › Meus dados › Família e matricule depois que for aprovado.</span></div></div>
  <button type="button" class="btn outline md block" data-a="famAdd">${ic('userplus',18,2)}Pedir vínculo de familiar</button>
  ${c.n?`<section class="stack g3"><p class="eb2">Voucher <span class="rg-opt">opcional</span></p>${c.vc?`<div class="card row g3 rg-vcok" style="padding:12px 16px;border-radius:var(--r-md);align-items:center"><span class="iconbox" style="${tone('menta')}">${ic('ticket',18)}</span><span class="grow stack" style="gap:1px"><b class="mask">${esc(c.vc.code)}</b><span class="it-sub">${c.usaVc?'− '+brl(c.disc)+' na compra':'Não usado: o desconto por quantidade é maior'}</span></span><button type="button" class="tlink" data-a="ensVcClear">Remover</button></div>`:`<div class="rg-vcf"><input id="ensVc" placeholder="Código do voucher" value="${esc(g.vcTxt)}" autocomplete="off" autocapitalize="characters"><button type="button" class="btn secondary md" data-a="ensVcApply">Aplicar</button></div>`}</section>
  <section class="stack g3"><p class="eb2">Forma de pagamento</p><div class="lj-pay" role="radiogroup">${[['vista','À vista',brl(c.total)+' no cartão'],['cartao','Cartão em até 10x','10x de '+brl(c.total/10)+' no cartão']].map(([k,l,s])=>`<button type="button" role="radio" aria-checked="${g.pay===k}" data-a="ensPay" data-v="${k}">${ic('card',20,1.9)}<span class="grow stack" style="gap:1px;align-items:flex-start"><b>${l}</b><small>${s}</small></span><i class="lj-rd"></i></button>`).join('')}</div></section>
  <div class="kv"><div class="kr"><span>${c.n} × ${brl(t.preco)}</span><span>${brl(c.bruto)}</span></div>${c.disc?`<div class="kr"><span style="flex:1">${esc(c.rotulo)}</span><span style="white-space:nowrap">− ${brl(c.disc)}</span></div>`:''}<div class="kr"><span style="color:var(--ink);font-weight:600">Total</span><span>${brl(c.total)}</span></div></div>
  ${c.vc&&c.qt?`<p class="foot" style="margin:0">Voucher e desconto por quantidade não somam. Valeu o maior: ${esc(c.rotulo)}.</p>`:''}`:''}
  <button class="btn primary block" data-a="ensConfirmar" ${c.n?'':'disabled'}>${c.n?'Confirmar '+(c.n===1?'matrícula':c.n+' matrículas')+' · '+brl(c.total):'Escolha para quem'}</button>
  <p class="foot" style="margin:0">O pagamento é no cartão, dentro do app. A matrícula é confirmada quando o pagamento é confirmado.</p>`);};

V.ensConfirma=()=>{const t=ensTurmaOf(),u=S.ens.ult||{ids:['me'],total:t.preco,rotulo:'',disc:0,pay:'cartao'},n=u.ids.length;
 return sub(n===1?'Matrícula confirmada':'Matrículas confirmadas',t.t,`
  <div class="svc-note ok"><span>${ic('check',16,2.25)}</span><div><b>${n===1?'1 matrícula confirmada':n+' matrículas confirmadas'}</b><span>O curso começa em ${t.ini}.</span></div></div>
  <section class="stack g3"><p class="eb2">Matriculados</p><div class="kv">${ensPessoas().filter(p=>u.ids.includes(p.id)).map(p=>`<div class="kr"><span>${esc(p.n)}</span><span>${esc(p.rel)}</span></div>`).join('')}</div><p class="foot" style="margin:0">Cada pessoa está matriculada no próprio nome, com presença e certificado próprios.</p></section>
  <div class="kv"><div class="kr"><span>Curso</span><span>${esc(t.curso)}</span></div><div class="kr"><span>Período</span><span>${ensPer(t)}</span></div>${u.disc?`<div class="kr"><span style="flex:1">${esc(u.rotulo)}</span><span style="white-space:nowrap">− ${brl(u.disc)}</span></div>`:''}<div class="kr"><span>Pagamento</span><span>${ensPagTxt(u.pay,u.total)}</span></div><div class="kr"><span>Situação</span><span>Pago</span></div></div>
  <div class="stack g3"><button class="btn primary block" data-a="ensIrMeus">Ver meus cursos</button></div>`);};

/* ---------- provas: só online, uma tentativa. Nota e comentário só depois que o professor libera (lib).
   Substitutiva (outras perguntas) só para quem ficou abaixo da nota, na data dela; vale a maior nota. */
const ensPerguntas={
 normal:[
  {t:'diss',q:'Explique com suas palavras por que a igreja é chamada de corpo de Cristo.',max:600},
  {t:'vf',q:'A igreja é o prédio onde os cristãos se reúnem.'},
  {t:'uma',q:'Qual destas é uma ordenança deixada por Jesus?',o:['Ceia do Senhor','Jejum semanal','Peregrinação']},
  {t:'varias',q:'Quais destas são marcas da igreja em Atos 2?',o:['Ensino dos apóstolos','Comunhão','Partir do pão','Cobrança de entrada']},
  {t:'assoc',q:'Ligue cada imagem da igreja ao que ela ensina.',e:['Corpo','Família','Edifício'],d:['Cristo é a base que sustenta','Cada membro tem uma função','Somos irmãos com o mesmo Pai']}],
 sub:[
  {t:'diss',q:'Como o batismo aponta para a morte e a ressurreição de Cristo?',max:600},
  {t:'vf',q:'Jesus é plenamente Deus e plenamente homem.'},
  {t:'uma',q:'Quem é o cabeça da igreja?',o:['O pastor','Cristo','O conselho']},
  {t:'varias',q:'Quais destes são frutos do Espírito em Gálatas 5?',o:['Amor','Paz','Riqueza','Domínio próprio']},
  {t:'assoc',q:'Ligue cada doutrina ao que ela estuda.',e:['Cristologia','Pneumatologia','Soteriologia'],d:['A salvação','A pessoa de Cristo','O Espírito Santo']}]
};
const ensTipo={diss:q=>'Dissertativa · até '+q.max+' caracteres',vf:()=>'Verdadeiro ou falso',uma:()=>'Múltipla escolha · só uma está certa',varias:()=>'Múltipla escolha · mais de uma pode estar certa',assoc:()=>'Associação · escolha o par de cada item'};
const ensVirg=v=>String(v).replace('.',',');
/* o módulo só conta como aprovado com a nota LIBERADA; curso sem prova segue o número de módulos feitos */
const ensModAprov=p=>p.lib&&(p.nota>=ensNotaMin||!!(p.rec&&p.rec.lib&&p.rec.nota>=ensNotaMin));
const ensFeitosTxt=m=>m.provas?m.provas.filter(ensModAprov).length+' de '+m.n+' módulos aprovados':m.done+' de '+m.n+' módulos';
/* chave da prova: 'p3' ou 'p2|rec' (substitutiva) */
function ensProvaOf(k){const [id,r]=String(k).split('|'),p=(ensMeuOf().provas||[]).find(x=>x.id===id);return p&&(r?p.rec:p);}
const ensRespKey=()=>S.ens.m+'|'+S.ens.prova;
function ensProvaBox(k,p,tit){
 const corpo=p.lib?`<div class="kv"><div class="kr"><span>Nota</span><span>${ensVirg(p.nota)}</span></div></div>${p.com?`<p class="callout" style="margin:0">${esc(p.com)}</p>`:''}`
  :p.env?`<div class="row g3" style="align-items:center">${status('warning','Aguardando correção')}</div><span class="it-sub">Enviada em ${p.env}. A nota aparece quando o professor liberar.</span><button type="button" class="tlink" data-a="ensLiberar" data-v="${k}">Demonstração: professor liberar a nota</button>`
  :p.st==='aberta'?`<span class="it-sub">Uma tentativa só · fecha em ${p.ate}</span><button class="btn primary block" data-a="ensProvaAbrir" data-v="${k}">${S.ens.resp[S.ens.m+'|'+k]?'Continuar a prova':'Fazer a prova'}</button>`
  :p.st==='futura'?`<span class="it-sub">Abre em ${p.de}. Uma tentativa só.</span>`
  :`<span class="it-sub">Prazo encerrado.</span>`;
 return `<article class="card"><div class="stack g3" style="padding:16px"><div class="stack" style="gap:2px"><span class="it-title">${esc(tit)}</span><span class="it-sub">Online · de ${p.de} até ${p.ate}</span></div>${corpo}</div></article>`;
}
const ensProvas=m=>(m.provas||[]).length?`<section class="stack g3"><p class="eb2">Provas</p>${m.provas.map(p=>ensProvaBox(p.id,p,'Prova · '+p.mod)+(p.lib&&p.nota<ensNotaMin&&p.rec?`<div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>Substitutiva · ${p.mod}</b><span>Sua nota ficou abaixo de ${ensNotaMin}. A substitutiva tem outras perguntas e vale a maior das duas notas.${p.rec.lib?' Nota final: '+ensVirg(Math.max(p.nota,p.rec.nota))+'.':''}</span></div></div>${ensProvaBox(p.id+'|rec',p.rec,'Prova substitutiva · '+p.mod)}`:'')).join('')}</section>`:'';

function ensQuestao(q,i,r){
 const opt=(lista,role)=>`<div class="lj-pay rg-pay" ${role==='radio'?'role="radiogroup"':''}>${lista.map((o,k)=>{const on=role==='radio'?r===k:(r||[]).includes(k);return `<button type="button" role="${role}" aria-checked="${on}" data-a="ensResp" data-v="${i}|${k}"><span class="grow stack" style="align-items:flex-start"><b>${esc(o)}</b></span>${role==='radio'?'<i class="lj-rd"></i>':`<i class="rg-ck">${ic('check',14,2.6)}</i>`}</button>`;}).join('')}</div>`;
 const corpo=q.t==='diss'?`<div class="field" id="f-ensq${i}"><div class="fbox"><textarea data-ensq="${i}" maxlength="${q.max}" placeholder="Escreva sua resposta" aria-label="Resposta da pergunta ${i+1}">${esc(r||'')}</textarea></div><span class="hint">${(r||'').length}/${q.max}</span></div>`
  :q.t==='vf'?opt(['Verdadeiro','Falso'],'radio'):q.t==='uma'?opt(q.o,'radio'):q.t==='varias'?opt(q.o,'checkbox')
  :q.e.map((x,k)=>`<div class="field"><label for="ensa${i}_${k}">${esc(x)}</label><div class="fbox"><select id="ensa${i}_${k}" data-enss="${i}|${k}"><option value="">Escolha o par</option>${q.d.map((d,j)=>`<option value="${j}" ${r&&r[k]===j?'selected':''}>${esc(d)}</option>`).join('')}</select></div></div>`).join('');
 return `<section class="stack g3"><p class="eb2">Pergunta ${i+1}</p><div class="stack" style="gap:2px"><span class="it-title">${esc(q.q)}</span><span class="it-sub">${ensTipo[q.t](q)}</span></div>${corpo}</section>`;
}
const ensQsOf=()=>S.ens.prova.endsWith('|rec')?ensPerguntas.sub:ensPerguntas.normal;
const ensRespondida=(q,r)=>q.t==='diss'?!!(r&&r.trim()):q.t==='varias'?!!(r&&r.length):q.t==='assoc'?!!r&&q.e.every((x,k)=>r[k]!=null):r!=null;

V.ensProva=()=>{const m=ensMeuOf(),p=ensProvaOf(S.ens.prova);
 if(!p||p.env||p.st!=='aberta')return sub('Prova',m.t,'<p class="callout" style="margin:0">Esta prova não está disponível para responder.</p>');
 const resp=S.ens.resp[ensRespKey()]||(S.ens.resp[ensRespKey()]={}),sb=S.ens.prova.endsWith('|rec'),mod=m.provas.find(x=>x.id===S.ens.prova.split('|')[0]).mod;
 return sub((sb?'Substitutiva · ':'Prova · ')+mod,m.t,`
  <div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>Uma tentativa só</b><span>Aberta até ${p.ate}. Depois de enviar, não dá para alterar.</span></div></div>
  ${ensQsOf().map((q,i)=>ensQuestao(q,i,resp[i])).join('')}
  <button class="btn primary block" data-a="ensEnviar">Enviar prova</button>`);};

phone.addEventListener('input',e=>{const t=e.target;if(t.id==='ensVc')S.ens.vcTxt=t.value;
 const i=t.dataset&&t.dataset.ensq;if(i==null)return;const r=S.ens.resp[ensRespKey()];if(r)r[i]=t.value;const h=$('#f-ensq'+i+' .hint');if(h)h.textContent=t.value.length+'/'+t.maxLength;});
phone.addEventListener('change',e=>{const v=e.target.dataset&&e.target.dataset.enss;if(!v)return;const [i,k]=v.split('|'),r=S.ens.resp[ensRespKey()];if(!r)return;r[i]=r[i]||{};if(e.target.value==='')delete r[i][k];else r[i][k]=+e.target.value;});

/* ---------- encontros do meu curso: ao vivo; material no dia; gravação depois (só matriculados, também com o curso encerrado) ---------- */
function ensEncBox(m,e,i){
 const v=m.id+'|'+i,mat=`<button type="button" class="btn secondary md block" data-a="ensMat" data-v="${v}">Material de apoio</button>`;
 const corpo=!m.pago?''
  :e.q==='p'?`<button type="button" class="btn primary md block" data-a="ensGrav" data-v="${v}">Assistir à gravação</button>${mat}`
  :e.q==='h'?`${e.o?`<button type="button" class="btn primary md block" data-a="ensEntrar">Entrar na aula</button>`:''}${mat}<span class="it-sub">A gravação aparece aqui depois da aula.</span>`
  :`<span class="it-sub">Material liberado no dia ${e.d}.</span>`;
 return `<article class="card"><div class="stack g3" style="padding:16px"><div class="row between g3" style="align-items:flex-start"><div class="stack" style="gap:2px;min-width:0"><span class="it-title">${e.d} · ${e.h} · ${esc(e.a)}</span><span class="it-sub">${esc(e.p)}</span><span class="it-sub">${e.q==='p'?(e.o?'Aula online':'Aula presencial'):e.o&&m.pago?ensOnde(e):e.o?'Online':ensOnde(e)}</span></div>${e.q==='h'?status('info','Hoje'):''}</div>${corpo}</div></article>`;
}
const ensEncontros=m=>(m.enc||[]).length?`<section class="stack g3"><p class="eb2">Encontros</p>${m.pago?'':'<p class="foot" style="margin:0">O link da aula, o material e as gravações aparecem quando a matrícula for confirmada.</p>'}${m.enc.map((e,i)=>ensEncBox(m,e,i)).join('')}${m.pago?'<p class="foot" style="margin:0">Assistir à gravação não conta presença.</p>':''}</section>`:'';
const ensEncOf=v=>{const [id,i]=v.split('|');return ensMeus.find(x=>x.id===id).enc[+i];};

V.ensMeu=()=>{const m=ensMeuOf(),p=Math.round((m.provas?m.provas.filter(ensModAprov).length:m.done)/m.n*100),ok=m.pres!=null&&m.pres>=ensMin;
 return sub(m.t,m.per,`
  <div class="kv"><div class="kr"><span>Pagamento</span>${ensPagoSt(m.pago)}</div></div>
  ${m.pago?'':`<div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>Pagamento não confirmado</b><span>A matrícula é confirmada quando o pagamento é confirmado.</span></div></div>`}
  <article class="card"><div class="stack g3" style="padding:16px"><div class="row between"><span class="callout">${ensFeitosTxt(m)}</span><b style="font-variant-numeric:tabular-nums">${p}%</b></div><div class="bar"><i style="width:${p}%"></i></div></div></article>
  <div class="kv"><div class="kr"><span>Presença</span><span>${m.pres==null?'—':m.pres+'%'}</span></div><div class="kr"><span>Mínimo para o certificado</span><span>${ensMin}%</span></div>${m.pres==null?'':`<div class="kr"><span>Situação</span>${ok?ST2('ok','Mínimo atingido'):ST2('warn','Abaixo do mínimo')}</div>`}</div>
  ${m.cert?`<div class="svc-note ok"><span>${ic('award',16,2)}</span><div><b>Certificado disponível</b><span>Seu certificado de conclusão já foi emitido.</span></div></div><button class="btn secondary block" data-a="sub" data-v="documentos">Ver em Meus documentos</button>`
   :`<div class="svc-note"><span>${ic('award',16,2)}</span><div><b>Certificado em andamento</b><span>Fica disponível ao concluir os módulos, com presença mínima de ${ensMin}%${m.provas?' e as notas liberadas pelo professor':''}.</span></div></div>`}
  ${ensEncontros(m)}
  ${ensProvas(m)}
  <button class="btn outline block" data-a="ensConteudo">Ver conteúdo do curso</button>`);};

Object.assign(A,{
 ensAbrir:v=>{S.ens.t=v;go('ensTurma');},
 ensMatr:v=>{S.ens.t=v;Object.assign(S.ens,{pay:'cartao',vc:'',vcTxt:'',who:ensTurmaOf().matr.includes('me')?[]:['me']});go('ensMatr');},
 ensQuemSel:v=>{const w=S.ens.who,i=w.indexOf(v);if(i<0)w.push(v);else w.splice(i,1);softRender();},
 ensVcApply:()=>{const code=(($('#ensVc')||{}).value||'').trim().toUpperCase();if(!code){toast('error','Digite o código','Informe o voucher que você recebeu.');return;}
  if(!ensVouchers.some(v=>v.code===code)){S.ens.vcTxt=code;toast('error','Voucher não encontrado','Confira o código e tente de novo.');return;}
  S.ens.vc=code;S.ens.vcTxt='';softRender();const c=ensCalc();if(c.usaVc)toast('success','Voucher aplicado','O desconto já está no total.');else toast('info','Voucher não usado','O desconto por quantidade é maior.');},
 ensVcClear:()=>{S.ens.vc='';softRender();},
 ensPay:v=>{S.ens.pay=v;softRender();},
 ensConfirmar:()=>{const c=ensCalc(),{t}=c,ids=c.who.map(p=>p.id);if(!c.n)return;
  S.ens.ult={ids,total:c.total,disc:c.disc,rotulo:c.rotulo,pay:S.ens.pay};t.matr.push(...ids);t.left=Math.max(0,t.left-c.n);
  if(ids.includes('me'))ensMeus.unshift({id:'m-'+t.id,t:t.t,per:ensPer(t),n:t.mods.length,done:0,pago:true,pres:null,cert:false,prox:t.ag[0],enc:t.ag.map(e=>({...e,q:'f'}))});
  S.screen='ensConfirma';$('#overlay').innerHTML='';render();},
 ensIrMeus:()=>{go('ensino');},
 ensFila:v=>{S.ens.t=v;toast('info','Fila de espera','Você será avisado se abrir uma vaga na turma.');},
 ensMeu:v=>{S.ens.m=v;go('ensMeu');},
 ensConteudo:()=>{A.openCourse('fund');},
 ensEntrar:()=>{toast('info','Abrindo a aula',ensLink);},
 ensMat:v=>{const e=ensEncOf(v);toast('success','Material de apoio',e.a+' · '+e.d);},
 ensGrav:v=>{const e=ensEncOf(v);toast('info','Abrindo a gravação',e.a+' · '+e.d);},
 ensProvaAbrir:v=>{S.ens.prova=v;const k=ensRespKey();if(S.ens.resp[k]){go('ensProva');return;}
  const p=ensProvaOf(v);
  sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Começar a prova?</h3><p class="callout">Você tem uma tentativa só. Depois de enviar, não dá para alterar nem refazer. A prova fecha em ${p.ate}.</p></div><div class="stack g3"><button type="button" class="btn primary block" id="ensIni">Começar</button><button type="button" class="tlink" data-a="closeSheet">Voltar</button></div></div>`,sh=>$('#ensIni',sh).addEventListener('click',async()=>{await closeSheet();S.ens.resp[k]={};go('ensProva');}));},
 ensResp:v=>{const [i,k]=v.split('|').map(Number),r=S.ens.resp[ensRespKey()];if(!r)return;
  if(ensQsOf()[i].t==='varias'){const a=r[i]||(r[i]=[]),j=a.indexOf(k);if(j<0)a.push(k);else a.splice(j,1);}else r[i]=k;softRender();},
 ensEnviar:()=>{const r=S.ens.resp[ensRespKey()]||{},falta=ensQsOf().filter((q,i)=>!ensRespondida(q,r[i])).length;
  sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Enviar a prova?</h3><p class="callout">É uma tentativa só: depois de enviar, não dá para alterar nem refazer.</p></div>${falta?`<div class="svc-note warn"><span>${ic('alert',16,2)}</span><div><b>${falta===1?'1 pergunta incompleta':falta+' perguntas incompletas'}</b><span>Se enviar agora, ela${falta===1?'':'s'} vai${falta===1?'':'o'} assim.</span></div></div>`:''}<div class="stack g3"><button type="button" class="btn primary block" id="ensEnv">Enviar prova</button><button type="button" class="tlink" data-a="closeSheet">Voltar para a prova</button></div></div>`,sh=>$('#ensEnv',sh).addEventListener('click',async ev=>{await busy(ev.currentTarget,800,null,'Enviada');ensProvaOf(S.ens.prova).env=ensHoje;delete S.ens.resp[ensRespKey()];await closeSheet();back();toast('success','Prova enviada','Aguardando correção.');}));},
 ensLiberar:v=>{const p=ensProvaOf(v);Object.assign(p,{lib:true,nota:v.endsWith('|rec')?7.5:8,com:'Bom trabalho. Suas respostas mostram que você entendeu o módulo.'});softRender();toast('success','Nota liberada','O professor liberou a nota e o comentário.');}
});
APP.push('ensino','ensTurma','ensMatr','ensConfirma','ensMeu','ensProva');SUBS.push('ensino','ensTurma','ensMatr','ensConfirma','ensMeu','ensProva');
[['ensino','Mais › Cursos e turmas'],['ensTurma','Mais › Cursos e turmas › Turma'],['ensMatr','Mais › Cursos e turmas › Matrícula'],['ensConfirma','Mais › Cursos e turmas › Matrícula confirmada'],['ensMeu','Mais › Cursos e turmas › Meu curso'],['ensProva','Mais › Cursos e turmas › Prova']].forEach(r=>{if(!RAIL.some(x=>x[0]===r[0]))RAIL.push(r);});
$('#railNav').innerHTML=RAIL.map(r=>`<button type="button" data-s="${r[0]}">${r[1]}</button>`).join('');
