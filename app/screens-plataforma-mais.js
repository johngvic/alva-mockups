/* =========================================================
   PLATAFORMA · Mais (01/01/2027): Automações, Superusuários, Recursos habilitados, Termos do Alva e Países e moedas.
   Automações, Termos e Países e moedas são só consulta no app (mudar é no web). Conectores e Relatórios não entram.
   Reaproveita os dados que o app já tinha de jobs, superusuários e recursos. Todos os nomes começam com "ppl".
   ========================================================= */
APP.push('pplAuto','pplSupers','pplFlags','pplTerms','pplGeo');
S.ppl={auto:'all',geo:'pais',flag:null,tipo:'SuperOperator',term:null,acc:'all'};
const PPL_MENU=[['pplAuto','Automações'],['pplSupers','Superusuários'],['pplFlags','Recursos habilitados'],['pplTerms','Termos do Alva'],['pplGeo','Países e moedas']];
const pplMenu=()=>`<section class="mgrp"><p class="eb2" style="margin-bottom:4px">Plataforma</p>${PPL_MENU.map(([s,t])=>`<button class="mrow" data-a="go" data-v="${s}"><span class="mt">${t}</span><span class="ma" aria-hidden="true">${ic('arrowR',16,2)}</span></button>`).join('')}</section>`;
const pplPage=(title,lede,body)=>({sb:'var(--ink)',tabs:'pltMais',amb:'mais',html:`${gSub(title,lede,'Plataforma')}<div class="pad stack g5" style="padding-top:12px">${body}</div>`});
const pplVl=l=>`<div class="vl">${l.map(([k,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${k}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>`;
const pplRow=(act,val,title,sub,right,q,left)=>`<button class="vr tap" data-a="${act}" data-v="${val}"${q?` data-q="${esc(q)}"`:''}>${left||''}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${title}</span><span class="vs">${sub}</span></span>${right||''}</button>`;
const pplHead=(title,tag,sub)=>`<div class="stack g2" style="align-items:flex-start"><h3 class="t2">${title}</h3>${tag}${sub?`<p class="vs" style="white-space:normal">${sub}</p>`:''}</div>`;

/* ---------- Automações: o que rodou por último, o que falhou e o erro ---------- */
const PPL_RUN={ok:['ok','Concluída'],pf:['warning','Com falhas'],fa:['danger','Falhou']};
const pplWhen=(rec,k)=>{const p=n=>String(n).padStart(2,'0'),min=/minuto/.test(rec)?(/10/.test(rec)?10:/5/.test(rec)?5:1):/hora/.test(rec)?60:0;
 if(!min)return (k===0?'hoje':k===1?'ontem':'há '+k+' dias')+', 03:00';
 const t=14*60+(min===60?0:40-min)-k*min;return 'hoje, '+p(Math.floor(t/60))+':'+p(t%60);};
const PPL_BAD={
 'Pedidos do provedor de comércio':{st:'pf',fails:[['Falha ao registrar o pedido #a1f3c2 no módulo','MODULE_TECHNICAL_ERROR','Igreja Alva · Alva Sede'],['Pedido #77b0d9 sem módulo: aguardando atribuição','ORDER_UNASSIGNED','Igreja Batista Vida Nova · Vida Nova Centro']]},
 'Sincronização de itens com o provedor':{st:'fa',err:'DB_TIMEOUT',fails:[]}};
const PPL_JOBS=LSD.admin['Automações'].rows.map((r,i)=>{const n=r.n,rec=r.d[1][1],off=r.st==='ds',bad=PPL_BAD[n];
 const runs=[0,1,2,3,4].map(k=>{const b=k===0&&bad?bad:null,st=b?b.st:'ok',acts=st==='fa'?0:2+(i*3+k*5)%9+(b?b.fails.length:0);
  return {when:off?'há '+(k+2)+' dias':pplWhen(rec,k),st,trig:'Relógio',dur:st==='fa'?'48 s':(3+(i+k*7)%30)+' s',acts,fails:b?b.fails:[],err:b&&b.err||''};});
 return {n,desc:r.d[0][1],rec,off,by:off?'André Rocha, há 2 dias':'',runs};});
const pplBad=j=>!j.off&&j.runs[0].st!=='ok';
const pplRunSub=r=>r.st==='fa'?'falhou: '+r.err:r.acts+(r.acts===1?' ato':' atos')+(r.fails.length?' · '+r.fails.length+(r.fails.length===1?' falha':' falhas'):'');
const pplJobTag=j=>j.off?vsTag('off','Desativado'):vsTag(PPL_RUN[j.runs[0].st][0],PPL_RUN[j.runs[0].st][1]);
V.pplAuto=()=>{const f=S.ppl.auto,bad=PPL_JOBS.filter(pplBad).length,off=PPL_JOBS.filter(j=>j.off).length,ord=j=>pplBad(j)?0:j.off?2:1;
 const l=PPL_JOBS.map((j,i)=>({j,i})).filter(x=>f==='all'||(f==='bad'?pplBad(x.j):x.j.off)).sort((a,b)=>ord(a.j)-ord(b.j));
 return pplPage('Automações',PPL_JOBS.length+' jobs · '+(PPL_JOBS.length-off)+' ativos · '+bad+' com falha na última execução',
 `${vsChips('pplAutoF',f,[['all','Todos',PPL_JOBS.length],['bad','Com falha',bad],['off','Desativados',off]])}
 ${l.length?`<div class="vl">${l.map(({j,i})=>pplRow('pplJob',i,esc(j.n),(j.off?'não roda · última: ':'')+j.runs[0].when+' · '+pplRunSub(j.runs[0]),pplJobTag(j))).join('')}</div>`:vsEmpty('Nenhum job aqui','')}`);};
function pplJobSheet(i){const j=PPL_JOBS[i];
 sheet(`<div class="stack g5">${pplHead(esc(j.n),pplJobTag(j),esc(j.desc))}
 ${pplVl([['Recorrência',j.rec],['Última execução',j.runs[0].when],...(j.off?[['Desativado por',j.by]]:[])])}
 <div class="stack g2"><p class="eb2">Execuções</p><div class="vl">${j.runs.map((r,k)=>pplRow('pplRun',i+'|'+k,r.when,pplRunSub(r),vsTag(PPL_RUN[r.st][0],PPL_RUN[r.st][1]))).join('')}</div></div>
 <p class="vs" style="white-space:normal">Ativar, rodar agora, retentar e mudar a recorrência são no web.</p>
 <button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}
function pplRunSheet(v){const [i,k]=v.split('|'),j=PPL_JOBS[+i],r=j.runs[+k];
 sheet(`<div class="stack g5">${pplHead('Execução de '+r.when,vsTag(PPL_RUN[r.st][0],PPL_RUN[r.st][1]),esc(j.n))}
 ${pplVl([['Origem',r.trig],['Duração',r.dur],['Atos',String(r.acts)],['Feitos',String(r.acts-r.fails.length)],['Falhas',r.st==='fa'?'—':String(r.fails.length)],...(r.err?[['Erro',r.err]]:[])])}
 ${r.fails.length?`<div class="stack g2"><p class="eb2">O que não deu certo</p><div class="vl">${r.fails.map(([m,c,w])=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(m)}</span><span class="vs" style="white-space:normal;overflow-wrap:anywhere">${c} · ${esc(w)}</span></span></div>`).join('')}</div></div>`:r.st==='fa'?'<p class="callout">A execução falhou antes de registrar algum ato.</p>':''}
 <button class="tlink" data-a="pplJob" data-v="${i}">Voltar</button></div>`);}

/* ---------- Superusuários: convidar, suspender, revogar ---------- */
const PPL_SU=LSD.admin['Superusuários'];
PPL_SU.rows.unshift({id:'su9',n:'Daniel Nogueira',s:'SuperAdmin · daniel.nogueira@email.com',st:'at',v:{n:'Daniel Nogueira',tipo:'SuperAdmin',email:'daniel.nogueira@email.com'},d:[['Tipo','SuperAdmin'],['E-mail','daniel.nogueira@email.com'],['Último acesso','hoje']]});
const pplSu=id=>PPL_SU.rows.find(x=>x.id===id);
const pplSuTag=r=>vsTag(PPL_SU.ST[r.st][0],PPL_SU.ST[r.st][1]);
V.pplSupers=()=>pplPage('Superusuários','Acesso administrativo à plataforma',
 `<button class="btn primary md block" data-a="pplSuNew">Convidar superusuário</button>
 <div class="vl">${PPL_SU.rows.map(r=>pplRow('pplSuOpen',r.id,esc(r.n)+(r.n===S.user.name?' · você':''),esc(r.s),pplSuTag(r),'',pavM(r.n,'ceu'))).join('')}</div>`);
function pplSuSheet(id){const r=pplSu(id),me=r.n===S.user.name;
 sheet(`<div class="stack g5"><div class="row g3" style="align-items:center">${pavM(r.n,'ceu','lg')}<div class="grow stack" style="gap:4px;align-items:flex-start;min-width:0"><h3 class="t2">${esc(r.n)}</h3>${pplSuTag(r)}</div></div>
 ${pplVl(r.d)}${me?'<p class="callout">Este é o seu acesso. Ninguém muda o próprio.</p>':''}
 <div class="stack g3">${me||r.st==='rv'?'':`${r.st==='at'?`<button class="btn outline md block" data-a="pplSuSusp" data-v="${id}">Suspender acesso</button>`:''}${r.st==='su'?`<button class="btn primary md block" data-a="pplSuReat" data-v="${id}">Reativar acesso</button>`:''}${r.st==='cv'?`<button class="btn outline md block" data-a="pplSuSend" data-v="${id}">Reenviar convite</button>`:''}<button class="btn danger md block" data-a="pplSuRevoke" data-v="${id}">Revogar acesso</button>`}
 <button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
const pplSuDone=(r,type,title)=>{softRender();toast(type,title,r.n);pplSuSheet(r.id);};
function pplSuForm(){S.ppl.tipo='SuperOperator';
 sheet(`<div class="stack g5"><h3 class="t2">Convidar superusuário</h3>
 ${field({id:'pplSuN',label:'Nome completo',ph:'Nome e sobrenome'})}${field({id:'pplSuE',label:'E-mail',type:'email',ph:'nome@email.com'})}
 <div class="field"><label>Tipo</label>${vsChips('pplSuTipo',S.ppl.tipo,[['SuperOperator','SuperOperator'],['SuperAdmin','SuperAdmin']])}</div>
 <div class="row g3"><button class="btn outline md grow" data-a="closeSheet">Cancelar</button><button class="btn primary md grow" id="pplSuOk">Enviar convite</button></div></div>`,sh=>$('#pplSuOk',sh).addEventListener('click',()=>{
  const n=val('pplSuN'),e=val('pplSuE').toLowerCase(),t=S.ppl.tipo;clearErr('pplSuN');clearErr('pplSuE');
  if(!n){setErr('pplSuN','Informe o nome.');return;}
  if(!EMAIL_RE.test(e)){setErr('pplSuE','Informe um e-mail válido.');return;}
  if(PPL_SU.rows.some(x=>x.v.email===e)){setErr('pplSuE','Este e-mail já é de um superusuário.');return;}
  PPL_SU.rows.push({id:'su'+Date.now(),n,s:t+' · '+e,st:'cv',v:{n,tipo:t,email:e},d:[['Tipo',t],['E-mail',e],['Último acesso','Nunca acessou']]});
  closeSheet().then(()=>{softRender();toast('success','Convite enviado',n);});}));}

/* ---------- Recursos habilitados: estágio, sempre com confirmação ---------- */
const PPL_FL=LSD.admin['Recursos habilitados'];
const PPL_FLN={cafeteria:['Cafeteria','Vendas, caixa e itens da cafeteria'],restaurante:['Restaurante','Refeições, caixa e itens do restaurante'],loja:['Loja','Produtos, pedidos do app e caixa da loja']};
const pplFlN=r=>PPL_FLN[r.n]||[r.n,'Recurso cadastrado'];
const PPL_STAGE={off:'Ninguém fica com o recurso, em nenhuma organização.',rs:'Só a equipe da plataforma fica com o recurso.',se:'A equipe da plataforma e as organizações-piloto ficam com o recurso. As piloto são escolhidas abaixo.',al:'Todas as organizações ficam com o recurso, inclusive as criadas depois.'};
/* organizações-piloto, só no estágio Selecionado: como no web, incluir e remover valem na hora */
const pplFlOrg=id=>OGS.find(o=>o.id===id);
const pplFlPilots=r=>{const l=r.pilots||[],cands=OGS.filter(o=>!l.some(p=>p.id===o.id));
 return `<div class="stack g3"><p class="eb2">Organizações-piloto</p>${l.length?`<div class="vl">${l.map(p=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(pplFlOrg(p.id).n)}</span><span class="vs">incluída ${p.added}</span></span><button class="link" data-a="pplFlDel" data-v="${p.id}">Remover</button></div>`).join('')}</div>`:'<p class="vs">Nenhuma organização-piloto ainda.</p>'}
 ${fndBox('pplFlOrgs','Buscar organização')}<div class="vl" id="pplFlOrgs">${cands.map(o=>pplRow('pplFlAdd',o.id,esc(o.n),o.sub,ic('plus',18,2),o.n)).join('')||vsEmpty('Todas já são piloto','')}</div></div>`;};
V.pplFlags=()=>pplPage('Recursos habilitados','Vale para toda a plataforma',
 `<div class="vl">${PPL_FL.rows.map(r=>pplRow('pplFlOpen',r.id,esc(pplFlN(r)[0]),esc(pplFlN(r)[1]),vsTag(PPL_FL.ST[r.st][0],PPL_FL.ST[r.st][1]))).join('')}</div>
 <p class="vs" style="white-space:normal">Cadastrar recurso é no web.</p>`);
function pplFlSheet(id){const r=PPL_FL.rows.find(x=>x.id===id);S.ppl.flag=id;
 sheet(`<div class="stack g5">${pplHead(esc(pplFlN(r)[0]),vsTag(PPL_FL.ST[r.st][0],PPL_FL.ST[r.st][1]),esc(pplFlN(r)[1]))}
 ${pplVl([['Chave',r.n],['Atualizado em',r.d[1][1]]])}
 <div class="field"><label>Estágio</label>${vsChips('pplFlStage',r.st,Object.keys(PPL_STAGE).map(k=>[k,PPL_FL.ST[k][1]]))}</div>
 <p class="vs" style="white-space:normal">${PPL_STAGE[r.st]}</p>
 ${r.st==='se'?pplFlPilots(r):''}
 <button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}
function pplFlAsk(to){const r=PPL_FL.rows.find(x=>x.id===S.ppl.flag);if(!r||r.st===to)return;
 const nome=pplFlN(r)[0],ok=()=>{r.st=to;r.d=[['Estado',PPL_FL.ST[to][1]],['Atualizada em','hoje']];softRender();toast('success','Recurso atualizado',nome+' · '+PPL_FL.ST[to][1]);pplFlSheet(r.id);};
 if(to==='off')vsConfirm('Desligar '+esc(nome)+'?',PPL_STAGE[to],'Desligar',ok);
 else entConfirm('Mudar '+esc(nome)+' para '+PPL_FL.ST[to][1]+'?',PPL_STAGE[to],'Confirmar',ok);}

/* ---------- Termos do Alva: versão atual e quem aceitou; publicar é no web ---------- */
const PPL_TERMS=[
 {n:'Termos de uso',req:true,v:2,d:'01/06/2026',by:'Tiago Borges',file:'termos-de-uso-v2.pdf'},
 {n:'Política de privacidade',req:true,v:2,d:'01/06/2026',by:'Tiago Borges',file:'politica-de-privacidade-v2.pdf'},
 {n:'Receber novidades do produto',req:false,v:1,d:'15/01/2026',by:'Tiago Borges',file:'receber-novidades-do-produto-v1.pdf'}];
const PPL_PEOPLE=[...new Set(OGS.filter(o=>o.on).flatMap(o=>o.users.filter(u=>u.st!=='cv').map(u=>u.n+'|'+o.n)))].map(x=>x.split('|'));
PPL_TERMS.forEach((T,t)=>{T.acc=PPL_PEOPLE.map(([n,org],i)=>{const ok=T.req?(i+t)%4!==3:(i+t)%2===0,old=!ok&&T.v>1&&i%2===0;
 return {n,org,ok,sub:ok?'versão '+T.v+' · '+String(2+i%25).padStart(2,'0')+T.d.slice(2)+' · pelo '+(i%3?'app':'painel'):old?'aceitou a versão '+(T.v-1):'nunca aceitou'};});});
const pplTermOk=T=>T.acc.filter(a=>a.ok).length;
V.pplTerms=()=>pplPage('Termos do Alva','Versão atual e quem aceitou. Publicar é no web.',
 `<div class="vl">${PPL_TERMS.map((T,i)=>pplRow('pplTerm',i,esc(T.n),'Versão '+T.v+' · '+pplTermOk(T)+' de '+T.acc.length+' aceitaram',vsTag(T.req?'info':'off',T.req?'Obrigatório':'Opcional'))).join('')}</div>`);
function pplTermRows(T){const f=S.ppl.acc,l=T.acc.filter(a=>f==='all'||(f==='ok')===a.ok);
 return l.length?`<div class="vl" id="pplAccL">${l.map(a=>`<div class="vr" data-q="${esc(a.n+' '+a.org)}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(a.n)}</span><span class="vs" style="white-space:normal">${esc(a.org)} · ${a.sub}</span></span>${vsTag(a.ok?'ok':'warning',a.ok?'Aceitou':'Pendente')}</div>`).join('')}</div>`:vsEmpty('Ninguém nesse filtro','');}
function pplTermSheet(i){const T=PPL_TERMS[i],n=T.acc.length,ok=pplTermOk(T);S.ppl.term=i;
 sheet(`<div class="stack g5">${pplHead(esc(T.n),vsTag(T.req?'info':'off',T.req?'Obrigatório':'Opcional'))}
 ${pplVl([['Versão atual',String(T.v)],['Enviada em',T.d],['Por',T.by],['Arquivo',T.file]])}
 <div class="stack g3"><p class="eb2">Quem aceitou</p>${vsChips('pplAccF',S.ppl.acc,[['all','Todos',n],['ok','Aceitou',ok],['pe','Pendente',n-ok]])}${fndBox('pplAccL','Buscar pessoa')}${pplTermRows(T)}</div>
 <button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}

/* ---------- Países e moedas: só consulta ---------- */
const PPL_CUR=[['BRL','Real brasileiro','R$',2],['ARS','Peso argentino','$',2],['CLP','Peso chileno','$',0],['USD','Dólar americano','US$',2],['EUR','Euro','€',2]];
const PPL_CTRY=[
 {c:'BR',n:'Brasil',cur:'BRL',lang:'Português (Brasil)',tz:'America/Sao_Paulo',date:'dd/MM/yyyy',tel:'+55',kind:'Estado',subs:27},
 {c:'AR',n:'Argentina',cur:'ARS',lang:'Español',tz:'America/Argentina/Buenos_Aires',date:'dd/MM/yyyy',tel:'+54',kind:'Província',subs:24},
 {c:'CL',n:'Chile',cur:'CLP',lang:'Español',tz:'America/Santiago',date:'dd-MM-yyyy',tel:'+56',kind:'Região',subs:16}];
const pplCurTxt=c=>PPL_CUR.find(m=>m[0]===c)[1]+' ('+c+')';
V.pplGeo=()=>{const t=S.ppl.geo;return pplPage('Países e moedas','Catálogo da plataforma. Criar e editar é no web.',
 `${vsChips('pplGeoF',t,[['pais','Países',PPL_CTRY.length],['moeda','Moedas',PPL_CUR.length]])}
 <div class="vl">${t==='pais'?PPL_CTRY.map((c,i)=>pplRow('pplCtry',i,esc(c.n),pplCurTxt(c.cur)+' · '+c.tel,vsTag('ok','Ativo'))).join('')
  :PPL_CUR.map(([c,n,s,d])=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(n)}</span><span class="vs">${c} · ${s} · ${d} ${d===1?'casa decimal':'casas decimais'}</span></span>${vsTag('ok','Ativo')}</div>`).join('')}</div>`);};
function pplCtrySheet(i){const c=PPL_CTRY[i];
 sheet(`<div class="stack g5">${pplHead(esc(c.n),vsTag('ok','Ativo'))}
 ${pplVl([['Código',c.c],['Moeda',pplCurTxt(c.cur)],['Idioma',c.lang],['Fuso padrão',c.tz],['Formato de data',c.date],['Telefone',c.tel],['Regiões',c.subs+' · '+c.kind]])}
 <button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}

Object.assign(A,{
 pplAutoF:v=>{S.ppl.auto=v;softRender();},
 pplJob:i=>pplJobSheet(+i),
 pplRun:v=>pplRunSheet(v),
 pplSuNew:()=>pplSuForm(),
 pplSuTipo:v=>{S.ppl.tipo=v;$$('.sheet [data-a=pplSuTipo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));},
 pplSuOpen:id=>pplSuSheet(id),
 pplSuSusp:id=>{const r=pplSu(id);vsConfirm('Suspender o acesso de '+esc(r.n.split(' ')[0])+'?',esc(r.n)+' deixa de entrar na plataforma agora. Dá para reativar depois.','Suspender',()=>{r.st='su';closeSheet().then(()=>pplSuDone(r,'info','Acesso suspenso'));});},
 pplSuReat:id=>{const r=pplSu(id);r.st='at';pplSuDone(r,'success','Acesso reativado');},
 pplSuSend:id=>toast('success','Convite reenviado',pplSu(id).n),
 pplSuRevoke:id=>{const r=pplSu(id);reasonSheet({title:'Revogar o acesso?',callout:esc(r.n)+'. A pessoa perde o acesso à plataforma; o nome continua nas fichas.',ph:'Ex.: a pessoa deixou a equipe da plataforma',btn:'Revogar acesso',who:'a equipe',done:'Revogado',
  run:async why=>{r.st='rv';r.why=why;await closeSheet();pplSuDone(r,'success','Acesso revogado');}});},
 pplFlOpen:id=>pplFlSheet(id),
 pplFlStage:v=>pplFlAsk(v),
 pplFlAdd:id=>{const r=PPL_FL.rows.find(x=>x.id===S.ppl.flag);(r.pilots=r.pilots||[]).push({id,added:'hoje'});pplFlSheet(r.id);toast('success','Organização incluída',pplFlOrg(id).n);},
 pplFlDel:id=>{const r=PPL_FL.rows.find(x=>x.id===S.ppl.flag);r.pilots=r.pilots.filter(p=>p.id!==id);pplFlSheet(r.id);toast('success','Organização removida',pplFlOrg(id).n);},
 pplTerm:i=>{S.ppl.acc='all';pplTermSheet(+i);},
 pplAccF:v=>{S.ppl.acc=v;pplTermSheet(S.ppl.term);},
 pplGeoF:v=>{S.ppl.geo=v;softRender();},
 pplCtry:i=>pplCtrySheet(+i)
});
