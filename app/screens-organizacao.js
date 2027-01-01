/* =========================================================
   ORGANIZAÇÃO · Início, Igrejas e Usuários (da organização; os de uma igreja, entrando nela).
   Os dados das organizações (igrejas e usuários) também alimentam a Plataforma. Tudo de exemplo, em memória.
   ========================================================= */
APP.push('ogInicio','ogIgrejas','ogUsers','ogMais');
const OG_TABS=[['ogInicio','home','Início'],['ogIgrejas','church','Igrejas'],['ogUsers','users','Usuários'],['ogMais','dots','Mais']];
S.og={q:'',f:'at',scope:'org',cur:null};

/* ---------- dados ---------- */
let _ogN=0;
const ogU=(n,role,lv,st,last)=>({id:'og'+(++_ogN),n,role,lv,adj:{},extra:{},st:st||'at',last:last||(st==='cv'?'nunca':'hoje'),d:[]});
const ogC=(id,name,city,members,tone,main)=>({id,name,city,members,tone,main:!!main,off:false});
CHURCHES[0].main=true;
const OGS=[
 {id:'o1',n:'Igreja Alva',sub:'Ativa',on:true,churches:CHURCHES,users:[ogU('Daniel Nogueira',ADM_ALL,3),ADMU.find(u=>u.n==='Carlos Andrade'),ogU('Helena Duarte','Tesoureiro',2,'at','há 5 h'),ogU('Marcos Souza','Pastor',2,'cv')]},
 {id:'o2',n:'Comunidade Esperança',sub:'Em teste',on:true,churches:[ogC('o2a','Esperança Recife','Recife, PE','140','menta',1)],users:[ogU('Sara Melo',ADM_ALL,3),ogU('Paulo Nery','Apoio administrativo',2,'cv')]},
 {id:'o3',n:'Igreja Batista Vida Nova',sub:'Em atraso',on:true,churches:[ogC('o3a','Vida Nova Centro','Curitiba, PR','620','brasa',1),ogC('o3b','Vida Nova Portão','Curitiba, PR','240','menta'),ogC('o3c','Vida Nova Pinhais','Pinhais, PR','150','ceu'),ogC('o3d','Vida Nova Colombo','Colombo, PR','130','lima'),ogC('o3e','Vida Nova Araucária','Araucária, PR','95','damasco'),ogC('o3f','Vida Nova Paranaguá','Paranaguá, PR','70','vinho')],users:[ogU('João Batista',ADM_ALL,3),ogU('Rute Campos','Tesoureiro',2,'at','ontem')]},
 {id:'o4',n:'Ministério Águas Vivas',sub:'Ativa',on:true,churches:[ogC('o4a','Águas Vivas Sede','Belo Horizonte, MG','410','ceu',1),ogC('o4b','Águas Vivas Contagem','Contagem, MG','180','menta'),ogC('o4c','Águas Vivas Betim','Betim, MG','120','brasa'),ogC('o4d','Águas Vivas Nova Lima','Nova Lima, MG','85','lima')],users:[ogU('Lídia Ramos',ADM_ALL,3),ogU('Caio Ferraz','Comunicação',1,'at','há 2 dias')]},
 {id:'o5',n:'Comunidade Graça e Paz',sub:'Suspensa',on:false,churches:[ogC('o5a','Graça e Paz Sede','Goiânia, GO','160','damasco',1),ogC('o5b','Graça e Paz Anápolis','Anápolis, GO','60','ceu')],users:[]},
 {id:'o6',n:'Igreja Cristã Renovo',sub:'Cancelada',on:false,churches:[ogC('o6a','Renovo Sede','Natal, RN','90','menta',1)],users:[]}
];
OGS.filter(o=>!o.on).forEach(o=>o.churches.forEach(c=>{c.off=true;c.byOrg=true;c.wiped=true;}));
const OG_SEED={alpha:[['Juliana Reis','Recepção',2],['Paulo Costa','Pastor',2],['Larissa Martins','Apoio administrativo',1,'su']],camp:[['Heitor Alves',ADM_ALL,3],['Fernanda Lima','Tesoureiro',2,'cv']]};
const ogOrg=oid=>OGS.find(o=>o.id===oid);
const ogChurch=(oid,cid)=>ogOrg(oid).churches.find(c=>c.id===cid);
const ogLive=o=>o.churches.filter(c=>!c.off);
/* lista viva de usuários de um escopo: 'org' ou o id de uma igreja. A igreja principal da Igreja Alva usa a mesma lista da Gestão. */
function ogList(o,scope){if(scope==='org')return o.users;const c=o.churches.find(x=>x.id===scope);if(!c||c.wiped)return [];
 if(c.id==='sede')return ADMU.filter(u=>!u.org);
 return c.users||(c.users=(OG_SEED[c.id]||[['Pr. André Lopes',ADM_ALL,3],['Bruna Teixeira','Apoio administrativo',2]]).map(x=>ogU(...x)));}
const ogDrop=(o,scope,u)=>{const out=l=>{const i=l.indexOf(u);if(i>=0)l.splice(i,1);};if(scope==='sede')out(ADMU);else out(ogList(o,scope));if(scope==='org'&&o.id==='o1')out(ADMU);};
const ogSubBad=o=>o.sub==='Em atraso'||o.sub==='Suspensa';
const ogPl=(n,s,p)=>n+' '+(n===1?s:p);
const ogHead=(eb,title,lede)=>`${appHead(`<div class="stack g2"><p class="eyebrow">${eb}</p><h1 class="t1">${title}</h1>${lede?`<p class="callout">${lede}</p>`:''}</div>`)}`;

/* ---------- Início ---------- */
V.ogInicio=()=>{const o=ogOrg(S.ctx.oid),on=ogLive(o),off=o.churches.length-on.length,cv=o.users.filter(u=>u.st==='cv').length;
 return{sb:'var(--ink)',tabs:'ogInicio',amb:'home',html:`${ogHead(esc(o.n)+' · Organização',`${gGreet()}, ${esc(S.user.first)}!`)}
 <div class="pad stack g8">${pgK([[on.length,on.length===1?'Igreja ativa':'Igrejas ativas'],[off,off===1?'Inativa':'Inativas'],[o.users.length,'Usuários da organização']])}
 ${pgAtt([cv?rsAtt('warn',ogPl(cv,'convite pendente','convites pendentes'),'Usuários da organização','tab','ogUsers'):'',
   ogSubBad(o)?rsAtt('bad','Assinatura '+o.sub.toLowerCase(),'Toque para ver','ogSub',o.id):'',
   ...o.churches.filter(c=>c.off).map(c=>rsAtt('info',esc(c.name)+' está inativa','Toque para ver a ficha','ogFicha',o.id+'|'+c.id))])}</div>`};};

/* ---------- Igrejas ---------- */
function ogChRows(){const o=ogOrg(S.ctx.oid),q=norm2(S.og.q),l=o.churches.filter(c=>(S.og.f==='all'||(S.og.f==='at')===!c.off)&&(!q||norm2(c.name+' '+c.city).includes(q)));
 return l.length?`<div class="vl">${l.map(c=>`<button class="vr tap" data-a="ogFicha" data-v="${o.id}|${c.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(c.name)}</span><span class="vs">${esc(c.city)}${c.main?' · principal':''}</span></span>${vsTag(c.off?'off':'ok',c.off?'Inativa':'Ativa')}</button>`).join('')}</div>`:vsEmpty('Nenhuma igreja encontrada','Tente outra busca ou filtro.');}
V.ogIgrejas=()=>{const o=ogOrg(S.ctx.oid),n=ogLive(o).length;
 return{sb:'var(--ink)',tabs:'ogIgrejas',amb:'grupos',html:`${ogHead(esc(o.n),'Igrejas',ogPl(o.churches.length,'igreja','igrejas'))}
 <div class="pad stack g5">${vsSearch('ogQ','Buscar igreja',S.og.q)}${vsChips('ogF',S.og.f,[['at','Ativas',n],['in','Inativas',o.churches.length-n],['all','Todas',o.churches.length]])}<div id="ogChs">${ogChRows()}</div></div>`};};
phone.addEventListener('input',e=>{if(e.target.id!=='ogQ')return;S.og.q=e.target.value;const l=$('#ogChs');if(l)l.innerHTML=ogChRows();});
function ogFicha(oid,cid){const o=ogOrg(oid),c=ogChurch(oid,cid);
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(c.name)}</h3><span class="row g2">${vsTag(c.off?'off':'ok',c.off?'Inativa':'Ativa')}${c.main?vsTag('info','Principal'):''}</span></div>
 <div class="vl">${[['Cidade',c.city],['Membros',c.off?'Inativados':c.members],['Organização',o.n]].map(([l,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${l}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
 <div class="stack g3">${c.off?`<button class="btn primary md block" data-a="ogChOn" data-v="${oid}|${cid}">Reativar igreja</button>`
  :`${ogAll()?`<button class="btn outline md block" data-a="ogChUsers" data-v="${cid}">Usuários da igreja</button>`:''}${c.main?'<p class="callout">A igreja principal não se inativa.</p>':`<button class="btn danger md block" data-a="ogChOff" data-v="${oid}|${cid}">Inativar igreja</button>`}`}
 <button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
/* mesma confirmação forte do web para inativar uma igreja */
function ogChOffAfc(o,c){const m=+String(c.members).replace(/\D/g,''),ev=2+m%3,dev=Math.round(m*0.57)*10,tur=m>150?1:0,us=ogList(o,c.id).length;
 afcTela({title:`Inativar a igreja ${c.name}?`,sub:'Tudo é cancelado, sem opção. Depois ela passa a ser somente leitura.',
  blocks:[
   {tone:'info',t:'Antes de confirmar, resolva o que for seu',txt:'Depois não se altera mais nada. Quer transferir membros? Faça antes, com a igreja ativa'},
   {tone:'cancel',t:'Eventos futuros e cultos cancelados',txt:'Inscrições canceladas, inscritos avisados e o pago devolvido',n:ev},
   {tone:'off',t:'Membros inativados',txt:'Todos os membros desta igreja. Reativar a igreja não os reativa',n:m},
   {tone:'cancel',t:'Turmas de Ensino canceladas',txt:'Devolução integral a quem pagou; fila de espera encerrada',n:tur},
   {tone:'money',t:'Dinheiro a devolver',txt:'Pelo meio de pagamento; o que foi pago no balcão fica pendente no Financeiro',n:brl(dev)},
   {tone:'access',t:'Perdem o acesso',txt:'Usuários desta igreja. Quem tem acesso de organização mantém a conta',n:us},
   {tone:'keep',t:'Fica guardado',txt:'Nada é apagado; dá para consultar tudo em somente leitura, pelo web'}],
  lost:['Membros, ministérios, casas, redes e mandatos continuam inativos ao reativar','Eventos, cultos, turmas e pedidos cancelados não voltam','Dinheiro devolvido não é cobrado de novo','Cada acesso precisa ser dado de novo'],
  ok:'Inativar e devolver '+brl(dev),
  onOk:()=>{c.off=true;c.wiped=true;c.users=[];softRender();toast('success','Igreja inativada',c.name);ogFicha(o.id,c.id);}});}
function ogSubSheet(oid){const o=ogOrg(oid);
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Assinatura ${o.sub.toLowerCase()}</h3><p class="callout">${esc(o.n)}</p></div><div class="vl"><div class="vr"><span class="vs" style="min-width:104px">Situação</span><span class="grow" style="text-align:right">${o.sub}</span></div><div class="vr"><span class="vs" style="min-width:104px">Igrejas ativas</span><span class="grow" style="text-align:right">${ogLive(o).length}</span></div></div><button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}

/* ---------- Usuários (lista e ficha; a Plataforma usa a mesma ficha, sem entrar na organização) ---------- */
const ogLvl=u=>u.role===ADM_ALL?'':' · '+ALV[u.lv];
const ogRows=(o,scope,from,tag)=>{const l=ogList(o,scope);
 return l.length?`<div class="vl">${l.map(u=>`<button class="vr tap" data-a="ogUser" data-v="${o.id}|${scope}|${u.id}|${from}" data-q="${esc(u.n+' '+u.role)}">${pavM(u.n,'ceu')}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(u.n)}</span><span class="vs">${u.role}${ogLvl(u)}${tag?' · '+esc(tag):''}${u.n===S.user.name?' · você':''}</span></span>${u.st==='at'?'':vsTag(admStT[u.st][0],admStT[u.st][1])}</button>`).join('')}</div>`:vsEmpty('Nenhum usuário','Dar acesso é no web.');};
/* a organização cuida dos usuários dela; os de uma igreja, só entrando na igreja. A Plataforma que entrou na organização continua vendo todos */
const ogAll=()=>!!S.ctx&&S.ctx.via==='plat';
V.ogUsers=()=>{const o=ogOrg(S.ctx.oid),all=ogAll(),sc=all?ogLive(o):[];if(S.og.scope!=='org'&&!sc.some(c=>c.id===S.og.scope))S.og.scope='org';
 return{sb:'var(--ink)',tabs:'ogUsers',amb:'mais',html:`${ogHead(esc(o.n),'Usuários',all?'Da organização e de cada igreja':'Da organização')}
 <div class="pad stack g5">${all?vsChips('ogScope',S.og.scope,[['org','Organização'],...sc.map(c=>[c.id,esc(c.name)])]):''}<p class="vs" style="white-space:normal">${S.og.scope!=='org'?'Vale só nesta igreja.':all?'Vale em todas as igrejas.':'Vale em todas as igrejas. Para os usuários de uma igreja, entre nela: Mais › Trocar entrada.'}</p>${fndBox('ogUsr','Buscar nome ou papel')}<div id="ogUsr">${ogRows(o,S.og.scope,'org')}</div></div>`};};
function ogUserSheet(oid,scope,uid,from){const o=ogOrg(oid),u=ogList(o,scope).find(x=>x.id===uid);if(!u)return;
 S.og.cur={oid,scope,uid,from};
 const me=u.n===S.user.name,last=scope==='org'&&u.role===ADM_ALL&&u.st==='at'&&o.users.filter(x=>x.role===ADM_ALL&&x.st==='at').length<2,lock=me||last,
  where=scope==='org'?'Organização · vale em todas as igrejas':'Só na igreja '+ogChurch(oid,scope).name,
  mods=u.role===ADM_ALL?'Todos os módulos':(AROLE_MODS[u.role]||[]).map(id=>gMod(id)[1]).join(', ');
 sheet(`<div class="stack g5"><div class="row g3" style="align-items:center">${pavM(u.n,'ceu','lg')}<div class="grow stack" style="gap:4px;align-items:flex-start;min-width:0"><h3 class="t2">${esc(u.n)}</h3>${vsTag(admStT[u.st][0],admStT[u.st][1])}</div></div>
 <p class="vs" style="white-space:normal">${esc(where)} · último acesso ${u.last}</p>
 ${lock?`<div class="vl"><div class="vr"><span class="vs" style="min-width:104px">Permissão</span><span class="grow" style="text-align:right">${u.role}${ogLvl(u)}</span></div></div><p class="callout">${me?'Este é o seu acesso. Ninguém muda o próprio.':'É o único administrador ativo da organização. Adicione outro no web antes de mexer neste.'}</p>`
  :`<div class="field"><label>Papel</label>${vsChips('ogRole',u.role,AROLES.map(x=>[x,x]))}</div>${u.role===ADM_ALL?'':`<div class="field"><label>Nível</label>${vsChips('ogLv',String(u.lv),[['1','Ver'],['2','Editar'],['3','Admin']])}</div>`}<p class="vs" style="white-space:normal">${mods}</p>`}
 <div class="stack g3">${lock?'':`${u.st==='at'?'<button class="btn outline md block" data-a="ogSusp">Suspender acesso</button>':''}${u.st==='su'?'<button class="btn primary md block" data-a="ogReat">Reativar acesso</button>':''}${u.st==='cv'?'<button class="btn outline md block" data-a="ogInvite">Reenviar convite</button>':''}<button class="btn danger md block" data-a="ogRevoke">Revogar acesso</button>`}
 <button class="tlink" data-a="${from==='plt'?'pltUsers':'closeSheet'}" data-v="${oid}">${from==='plt'?'Voltar':'Fechar'}</button></div></div>`);}
const ogCur=()=>{const c=S.og.cur,o=ogOrg(c.oid);return{...c,o,u:ogList(o,c.scope).find(x=>x.id===c.uid)};};
const ogBack=()=>{const c=S.og.cur;admSync();softRender();ogUserSheet(c.oid,c.scope,c.uid,c.from);};

Object.assign(A,{
 ogF:v=>{S.og.f=v;softRender();},
 ogScope:v=>{S.og.scope=v;softRender();},
 ogFicha:v=>{const [o,c]=v.split('|');ogFicha(o,c);},
 ogSub:v=>ogSubSheet(v),
 ogChUsers:cid=>{closeSheet().then(()=>{S.og.scope=cid;A.tab('ogUsers');});},
 ogChOff:v=>{const [o,c]=v.split('|');closeSheet().then(()=>ogChOffAfc(ogOrg(o),ogChurch(o,c)));},
 ogChOn:v=>{const [oid,cid]=v.split('|'),c=ogChurch(oid,cid);closeSheet().then(()=>entConfirm('Reativar '+esc(c.name)+'?','Nada volta junto: os membros continuam inativos, eventos, turmas e pedidos cancelados não voltam e cada acesso precisa ser dado de novo.','Reativar',()=>{c.off=false;c.byOrg=false;softRender();toast('success','Igreja reativada','Os membros continuam inativos.');ogFicha(oid,cid);}));},
 ogUser:v=>ogUserSheet(...v.split('|')),
 ogRole:r=>{const {u}=ogCur();u.role=r;u.adj={};u.extra={};u.off={};if(r===ADM_ALL)u.lv=3;ogBack();toast('success','Permissão alterada',u.n+' · '+r);},
 ogLv:v=>{const {u}=ogCur();u.lv=+v;u.adj={};ogBack();toast('success','Permissão alterada',u.n+' · '+ALV[u.lv]);},
 ogSusp:()=>{const {u}=ogCur();vsConfirm('Suspender o acesso de '+esc(u.n.split(' ')[0])+'?',esc(u.n)+' deixa de entrar no sistema agora. Dá para reativar depois.','Suspender',()=>{u.st='su';closeSheet().then(()=>{ogBack();toast('info','Acesso suspenso',u.n);});});},
 ogReat:()=>{const {u}=ogCur();u.st='at';ogBack();toast('success','Acesso reativado',u.n);},
 ogInvite:()=>{const {u}=ogCur();toast('success','Convite reenviado',u.n);},
 ogRevoke:()=>{const c=ogCur(),u=c.u;reasonSheet({title:'Revogar o acesso de '+esc(u.n.split(' ')[0])+'?',callout:c.scope==='org'?'Sai o acesso de organização. A pessoa continua como membro.':'Sai o acesso nesta igreja. A pessoa continua como membro.',ph:'Ex.: a pessoa deixou a função',btn:'Revogar acesso',who:'a equipe',done:'Revogado',
  run:async why=>{u.why=why;ogDrop(c.o,c.scope,u);admSync();await closeSheet();softRender();toast('success','Acesso revogado',u.n);if(c.from==='plt')pltUsersSheet(c.oid);}});}
});

V.ogMais=()=>({sb:'var(--ink)',tabs:'ogMais',amb:'mais',html:entMais(ogOrg(S.ctx.oid).n+' · Organização')});
