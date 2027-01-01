/* ===== Secretaria no app administrativo (Tiago, 08/11/2026) =====
 * Spec `secretariat`: o ato é Realizado (Done) ou Informado (Reported); o informado de outra igreja nasce Pendente e a Secretaria Aceita ou Recusa
 * (recusa com motivo em texto livre; aceitar Consagração pede o cargo). O documento é Válido ou Revogado (com motivo); o pedido de declaração é
 * Pendente, Emitida ou Recusada. A situação do membro (afastamento, desligamento, volta) é confirmada em "Precisam de atenção", sem recusa.
 * Registrar ato, modelos, arquivo, cargos e mandatos, análises e a página Mensagens ficam na web ou no módulo Comunicação. */
const SEC_TYPES=['Batismo','Casamento','Consagração','Apresentação','Curso concluído'];
const SEC_AST={pe:['warning','Pendente'],re:['ok','Realizado'],in:['info','Informado'],rc:['danger','Recusado']};
const SEC_SIGN='Thiago Barros · Secretário(a)';
const secAtos=[
 ['Felipe Andrade','Batismo','18/10/2026','Chácara Alva','pe',''],['Renata Campos','Consagração','a definir','Templo principal','pe',''],
 ['Patrícia Oliveira Nunes','Casamento','26/07/2026','Outra igreja','in',''],['Thiago Barros','Curso concluído','26/10/2026','Curso Liderança Servidora','re','Emitido'],
 ['Juliana Costa Ferreira','Curso concluído','18/10/2026','Jornada Fundamentos da Fé','re','Aguardando emissão'],['Maria Clara Prado','Apresentação','27/09/2026','Templo principal','re',''],
 ['Benjamin Lins Campos','Apresentação','27/09/2026','Templo principal','re',''],['Helena Duarte','Batismo','20/06/2026','Chácara Alva','re',''],['Larissa Pires','Casamento','03/05/2026','Outra igreja','rc','']
].map(([n,t,d,l,st,cert],i)=>({id:'sa'+i,n,t,d,l,st,cert,why:st==='rc'?'Faltou a certidão do casamento.':'',cargo:''}));
const secPed=[['Ana Clara Lima','29/09/2026'],['Juliana Costa Ferreira','30/09/2026']].map(([n,d],i)=>({id:'sp'+i,n,d,st:'pe',num:'',why:''}));
const secDocs=[['Larissa Pires','Declaração de membro','20/10/2026','2026-0009'],['Juliana Costa Ferreira','Certificado de curso','18/10/2026','2026-0008'],['Thiago Barros','Certificado de curso','26/10/2026','2026-0007'],['Helena Duarte','Certidão de batismo','21/06/2026','2026-0004']].map(([n,t,d,num],i)=>({id:'sd'+i,n,t,d,num,st:'va',signer:SEC_SIGN,why:''}));
const secSit=[
 {id:'ss0',n:'Juliana Prado',k:'af',d:'01/11/2026',fx:[['Acesso ao app','mantido'],['Discipulado','pausado'],['Acompanhamento','1 caso aberto'],['Encontros agendados','2 serão cancelados'],['Mandatos','nenhum'],['Documentos','nenhum']]},
 {id:'ss1',n:'Marcos Alves',k:'vo',d:'05/11/2026',fx:[['Situação','volta a Ativo'],['Nada volta sozinho','acesso, discipulado e mandatos ficam como estão']]}];
const SEC_KIND={af:'Confirmar afastamento',de:'Confirmar desligamento',vo:'Confirmar a volta a Ativo'};
const secMands=[['Thiago Barros','Secretário(a)','01/10/2024 → 31/10/2026','vc'],['Larissa Pires','Diácono(a)','01/01/2025 → 31/12/2026','vg'],['Clara Nunes','Conselho fiscal','01/01/2026 → 31/12/2026','vg'],['Helena Duarte','Tesoureiro(a)','01/03/2025 → 28/02/2027','vg'],['Davi Melo','Presbítero(a)','01/01/2023 → 31/12/2025','en']].map(([n,c,p,st],i)=>({id:'sm'+i,n,s:c+' · '+p,st,d:[['Cargo',c],['Período',p]]}));
S.sec={f:'todos',dt:'ped'};
const secAto=id=>secAtos.find(x=>x.id===id);
/* Atos */
function secAtosBody(){const f=S.sec.f,ed=can('secretaria','editar'),l=secAtos.filter(a=>f==='todos'||(f==='pend'&&a.st==='pe')||a.t===f).sort((a,b)=>(a.st==='pe'?0:1)-(b.st==='pe'?0:1));
 return vsChips('secF',f,[['todos','Todos',secAtos.length],['pend','Pendentes',secAtos.filter(a=>a.st==='pe').length],...SEC_TYPES.map(t=>[t,t,secAtos.filter(a=>a.t===t).length])])
  +fndBox('secAl','Buscar pessoa')+`<div class="vl" id="secAl">${l.map(a=>`<button class="vr tap" data-q="${esc(a.n+' '+a.t)}" data-a="secAto" data-v="${a.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(a.n)}</span><span class="vs">${a.t} · ${a.d} · ${esc(a.l)}</span></span>${vsTag(SEC_AST[a.st][0],SEC_AST[a.st][1])}</button>`).join('')||vsEmpty('Nenhum ato por aqui','')}</div>`;}
function secAtoSheet(id){const a=secAto(id),ed=can('secretaria','editar'),b=[];
 if(ed&&a.st==='pe')b.push(`<button class="btn primary md block" data-a="secAceitar" data-v="${id}">Aceitar</button>`,`<button class="btn outline md block" data-a="secRecusar" data-v="${id}">Recusar</button>`);
 if(ed&&a.t==='Curso concluído'&&a.cert==='Aguardando emissão')b.push(`<button class="btn primary md block" data-a="secCert" data-v="${id}">Emitir certificado</button>`);
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(a.n)}</h3>${vsTag(SEC_AST[a.st][0],SEC_AST[a.st][1])}</div>
  <div class="vl">${[['Ato',a.t],['Data',a.d],['Onde',a.l],...(a.t==='Curso concluído'?[['Certificado',a.cert||'—']]:[]),...(a.cargo?[['Cargo',a.cargo]]:[]),...(a.st==='rc'?[['Motivo da recusa',a.why]]:[])].map(([x,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${x}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
  ${a.st==='pe'?'<p class="callout">Ato informado em outra igreja. Ao aceitar, o cadastro da pessoa é atualizado.</p>':''}
  <div class="stack g3">${b.join('')}<button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
/* Documentos */
function secDocsBody(){const t=S.sec.dt,ed=can('secretaria','editar'),pn=secPed.filter(p=>p.st==='pe').length;
 const tabs=vsChips('secDt',t,[['ped','Pedidos',pn],['emi','Emitidos',secDocs.length]]);
 if(t==='ped')return tabs+(secPed.length?`<div class="vl">${secPed.map(p=>`<button class="vr tap" data-a="secPed" data-v="${p.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(p.n)}</span><span class="vs">Declaração de membro · pedido de ${p.d}${p.num?' · nº '+p.num:''}</span></span>${vsTag(p.st==='pe'?'warning':p.st==='is'?'ok':'danger',p.st==='pe'?'Pendente':p.st==='is'?'Emitida':'Recusada')}</button>`).join('')}</div>`:vsEmpty('Nenhum pedido',''));
 return tabs+fndBox('secDl','Buscar pessoa ou número')+`<div class="vl" id="secDl">${secDocs.map(d=>`<button class="vr tap" data-q="${esc(d.n+' '+d.num+' '+d.t)}" data-a="secDoc" data-v="${d.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(d.n)}</span><span class="vs">${d.t} · ${d.d} · nº ${d.num}</span></span>${vsTag(d.st==='va'?'ok':'off',d.st==='va'?'Válido':'Revogado')}</button>`).join('')}</div>`;}
function secPedSheet(id){const p=secPed.find(x=>x.id===id),ed=can('secretaria','editar');
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(p.n)}</h3>${vsTag(p.st==='pe'?'warning':p.st==='is'?'ok':'danger',p.st==='pe'?'Pendente':p.st==='is'?'Emitida':'Recusada')}</div><div class="vl">${[['Documento','Declaração de membro'],['Pedido em',p.d],...(p.num?[['Número',p.num]]:[]),...(p.st==='de'?[['Motivo da recusa',p.why]]:[])].map(([a,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${a}</span><span class="grow" style="text-align:right">${esc(v)}</span></div>`).join('')}</div>
  <div class="stack g3">${ed&&p.st==='pe'?`<button class="btn primary md block" data-a="secEmitir" data-v="${id}">Emitir</button><button class="btn outline md block" data-a="secPedNo" data-v="${id}">Recusar</button>`:''}<button class="tlink" data-a="closeSheet">${ed&&p.st==='pe'?'Cancelar':'Fechar'}</button></div></div>`);}
function secDocSheet(id){const d=secDocs.find(x=>x.id===id),ed=can('secretaria','editar');
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(d.n)}</h3>${vsTag(d.st==='va'?'ok':'off',d.st==='va'?'Válido':'Revogado')}</div><div class="vl">${[['Documento',d.t],['Emitido em',d.d],['Assinado por',d.signer],['Número',d.num],['Código de validação','ALVA-'+d.num.replace('-','')],...(d.st==='rv'?[['Motivo da revogação',d.why]]:[])].map(([a,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${a}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
  <div class="stack g3">${ed&&d.st==='va'?`<button class="btn danger md block" data-a="secRevogar" data-v="${id}">Revogar</button>`:''}<button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
/* Visão geral */
function secVis(){const ed=can('secretaria','editar'),pa=secAtos.filter(a=>a.st==='pe').length,pd=secPed.filter(p=>p.st==='pe').length,mv=secMands.filter(m=>m.st==='vc').length;
 const items=[...secSit.map(s=>ed?rsAtt('warn',SEC_KIND[s.k]+' de '+esc(s.n),s.d,'secRev',s.id):rsAttV('warn',SEC_KIND[s.k]+' de '+esc(s.n),s.d)),
  pa?rsAtt('warn',pa+' '+(pa===1?'ato aguarda':'atos aguardam')+' decisão','Informados em outra igreja','ovGo','Atos'):'',
  pd?rsAtt('warn',pd+' '+(pd===1?'pedido':'pedidos')+' de declaração','Que não saíram sozinhos','secGoDoc',''):'',
  mv?rsAtt('info',mv+' '+(mv===1?'mandato vencendo':'mandatos vencendo'),'Thiago Barros · Secretário(a) · vence em 31 dias','ovGo','Cargos e mandatos'):''].filter(Boolean);
 return `<div class="vk"><div><b>142</b><span>Membros ativos</span></div><div><b>2</b><span>Afastados</span></div><div><b>${secDocs.length}</b><span>Documentos em 30 dias</span></div></div>`
  +`<section class="stack g3"><p class="eb2">Precisam de atenção</p>${items.join('')||rsOk('Tudo em dia','Nada esperando você agora.')}</section>`
  +`<section class="stack g3"><div class="row between" style="align-items:baseline"><p class="eb2">Documentos recentes</p><button class="tlink" data-a="ovGo" data-v="Documentos">Ver todos</button></div><div class="vl">${secDocs.slice(0,5).map(d=>`<button class="vr tap" data-a="secDoc" data-v="${d.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(d.t)}</span><span class="vs">${esc(d.n)} · ${d.d} · nº ${d.num}</span></span>${vsTag(d.st==='va'?'ok':'off',d.st==='va'?'Válido':'Revogado')}</button>`).join('')}</div></section>`;}
function secRevSheet(id){const s=secSit.find(x=>x.id===id);
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${SEC_KIND[s.k]} de ${esc(s.n)}</h3><p class="callout">O que muda ao confirmar. Em ${s.d}.</p></div><div class="vl">${s.fx.map(([a,v])=>`<div class="vr"><span class="vs" style="min-width:140px">${a}</span><span class="grow" style="text-align:right">${esc(v)}</span></div>`).join('')}</div>
  <div class="stack g3"><button class="btn primary md block" data-a="secConf" data-v="${id}">Confirmar</button><button class="btn outline md block" data-a="closeSheet">Cancelar</button></div></div>`);}
Object.assign(A,{
 secF:v=>{S.sec.f=v;softRender();},secDt:v=>{S.sec.dt=v;softRender();},
 secAto:id=>secAtoSheet(id),secPed:id=>secPedSheet(id),secDoc:id=>secDocSheet(id),secRev:id=>secRevSheet(id),
 secGoDoc:()=>{S.sec.dt='ped';S.gmod='secretaria';A.ovGo('Documentos');},
 secConf:id=>{const i=secSit.findIndex(x=>x.id===id),s=secSit[i];secSit.splice(i,1);closeSheet().then(()=>{softRender();toast('success',s.k==='vo'?'Voltou a Ativo':s.k==='af'?'Afastamento confirmado':'Desligamento confirmado',s.n);});},
 secAceitar:id=>{const a=secAto(id);
  if(a.t==='Consagração'){sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Aceitar a consagração</h3><p class="callout">${esc(a.n)}. Diga o cargo que passa a constar no cadastro.</p></div>${field({id:'seCg',label:'Cargo',ph:'Ex.: Diácono(a)',max:80})}<div class="otpmsg" id="seEr" role="alert" style="min-height:0"></div><div class="stack g3"><button class="btn primary block" id="seGo">Aceitar</button><button class="tlink" data-a="secAto" data-v="${id}">Voltar</button></div></div>`,sh=>$('#seGo',sh).addEventListener('click',()=>{const c=cuVal(sh,'seCg');if(!c){$('#seEr',sh).textContent='Informe o cargo.';return;}a.st='in';a.cargo=c;closeSheet().then(()=>{softRender();toast('success','Ato aceito',a.n+' · '+c);});}));return;}
  a.st='in';closeSheet().then(()=>{softRender();toast('success','Ato aceito',a.n);});},
 secRecusar:id=>{const a=secAto(id);reasonSheet({title:'Recusar o ato',callout:esc(a.n)+' · '+a.t+' · '+a.d,ph:'Ex.: falta a certidão do casamento',btn:'Recusar',who:a.n.split(' ')[0],done:'Recusado',run:async why=>{a.st='rc';a.why=why;await closeSheet();softRender();toast('info','Ato recusado',a.n);}});},
 secCert:id=>{const a=secAto(id);a.cert='Emitido';closeSheet().then(()=>{softRender();toast('success','Certificado emitido',a.n);});},
 secEmitir:id=>{const p=secPed.find(x=>x.id===id);sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Emitir a declaração</h3><p class="callout">${esc(p.n)}. Declaração de membro, assinada por ${esc(SEC_SIGN)}.</p></div>${field({id:'seOb',label:'Observação (opcional)',area:true,ph:'Aparece na declaração',max:200})}<div class="stack g3"><button class="btn primary block" id="seGo">Emitir</button><button class="tlink" data-a="secPed" data-v="${id}">Voltar</button></div></div>`,sh=>$('#seGo',sh).addEventListener('click',()=>{const num='2026-00'+String(10+secDocs.length);p.st='is';p.num=num;secDocs.unshift({id:'sd'+Date.now(),n:p.n,t:'Declaração de membro',d:cuFmt(cuToday())+'/2026',num,st:'va',signer:SEC_SIGN,why:''});closeSheet().then(()=>{softRender();toast('success','Declaração emitida',p.n+' · nº '+num);});}));},
 secPedNo:id=>{const p=secPed.find(x=>x.id===id);reasonSheet({title:'Recusar o pedido',callout:esc(p.n)+' · Declaração de membro',ph:'Ex.: cadastro incompleto',btn:'Recusar',who:p.n.split(' ')[0],done:'Recusado',run:async why=>{p.st='de';p.why=why;await closeSheet();softRender();toast('info','Pedido recusado',p.n);}});},
 secRevogar:id=>{const d=secDocs.find(x=>x.id===id);reasonSheet({title:'Revogar o documento',callout:esc(d.t)+' nº '+d.num+' · '+esc(d.n)+'. O documento fica no arquivo como revogado.',ph:'Ex.: emitido com dado errado',btn:'Revogar',who:'a Secretaria',done:'Revogado',run:async why=>{d.st='rv';d.why=why;await closeSheet();softRender();toast('info','Documento revogado',d.num);}});}
});
/* as seções */
LSD.secretaria={'Visão geral':{custom:secVis},'Atos':{custom:secAtosBody},'Documentos':{custom:secDocsBody},'Cargos e mandatos':{noun:'mandatos',ST:{vg:['ok','Vigente'],vc:['warning','Vence em 31 dias'],en:['off','Encerrado']},acts:[],rows:secMands},'Mensagens':{custom:()=>msgBody('Secretaria','secretaria')}};
Object.defineProperty(GPEND,'secretaria',{configurable:true,enumerable:true,get:()=>[['Situações para confirmar',secSit.length],['Atos para decidir',secAtos.filter(a=>a.st==='pe').length],['Pedidos de declaração',secPed.filter(p=>p.st==='pe').length]].filter(x=>x[1]>0)});
