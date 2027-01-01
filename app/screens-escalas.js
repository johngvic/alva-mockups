/* ===== Escalas: UM componente para Agenda › Escalas, Kids › Escalas e a ficha do Ministério (Tiago, 08/11/2026) =====
 * "A experiência é a mesma em todo lugar": a lista (chips Todas / Aprovadas / Aguardando aceite / Em criação, busca, check-in de hoje)
 * e a ficha (respostas, datas, blocos, pessoas) são as mesmas nos três pontos de entrada. O app decide e acompanha:
 * Enviar, Aprovar, Marcar como aceito, Substituir e o check-in do dia. Na Gestão também monta a escala (datas, blocos, time,
 * pessoas e conteúdo) e mostra o que está A preencher (Tiago, 25/12/2026). */
const SCL_PS={ns:['off','Não enviado'],pe:['warning','Pendente'],re:['danger','Recusou'],ac:['ok','Aceitou'],pr:['ok','Presente'],au:['danger','Ausente']};
const SCL_ST={dr:['info','Em criação'],aw:['warning','Aguardando aceite'],ap:['ok','Aprovada'],ca:['off','Cancelada']};
let _sclN=0;
S.scl={f:'todos',back:'',pick:'',unfAll:false,ct:'Música'};
const sclWd=['dom','seg','ter','qua','qui','sex','sáb'];
const sclDate=iso=>sclWd[new Date(iso+'T12:00:00').getDay()]+', '+cuFmt(iso);
const sclMod=()=>S.gmod||'agenda';
const sclTel=n=>cuTel([...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%40);
const sclPsT=p=>vsTag(SCL_PS[p.ps][0],SCL_PS[p.ps][1]);
function sclMk(o){const s=Object.assign({desc:''},o);s.dates=o.dates.map(([off,title,time,blocks])=>({id:'sd'+(++_sclN),date:cuISO(off),title,time,blocks:blocks.map(([lbl,team,ppl])=>({id:'sb'+(++_sclN),lbl,team,ppl:ppl.map(([n,role,ps,x])=>Object.assign({n,role,ps},x||{}))}))}));return s;}
const sclAll=s=>s.dates.flatMap(d=>d.blocks.flatMap(b=>b.ppl.map(p=>({p,d,b}))));
function sclCount(s){const a=sclAll(s).map(x=>x.p.ps);return {tot:a.length,ac:a.filter(x=>x==='ac'||x==='pr'||x==='au').length,pe:a.filter(x=>x==='pe').length,re:a.filter(x=>x==='re').length,ns:a.filter(x=>x==='ns').length};}
function sclSit(d){const l=d.blocks.flatMap(b=>b.ppl);if(!l.length)return ['off','Sem ninguém'];if(d.date<cuToday())return ['off','Já aconteceu'];if(l.some(p=>p.ps==='re'))return ['danger','Precisa de ação'];if(l.some(p=>p.ps==='pe'||p.ps==='ns'))return ['warning','Aguardando respostas'];return ['ok','Tudo aceito'];}
const sclStarted=d=>d.date<cuToday()||(d.date===cuToday()&&d.time<=new Date().toTimeString().slice(0,5));
/* escalas de demonstração (as datas andam junto com o dia de hoje) */
const SCL=[
 sclMk({id:'sc1',n:'Escala Kids — Novembro',min:'Infantil',st:'aw',dates:[
  [7,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','ac'],['Patrícia Lima','Apoio','pe']]],['Manhã','Maternal — Domingo manhã',[['Mônica Souza','Monitora','ac'],['Giovanna Martins','Monitora','pe'],['Larissa Pires','Apoio','ns']]]]],
  [14,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','ac'],['Patrícia Lima','Apoio','pe']]],['Manhã','Kids A — Domingo manhã',[['Henrique Costa','Líder da sala','ac']]]]],
  [21,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','pe']]],['Manhã','Kids A — Domingo manhã',[['Giovanna Martins','Monitora','pe']]]]]]}),
 sclMk({id:'sc2',n:'Escala Kids — Início de novembro',min:'Infantil',st:'ap',dates:[
  [-7,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','pr',{self:{map:true}}],['Patrícia Lima','Apoio','au']]],['Manhã','Maternal — Domingo manhã',[['Mônica Souza','Monitora','pr',{self:{map:false}}]]]]],
  [0,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','ac'],['Patrícia Lima','Apoio','ac']]],['Manhã','Maternal — Domingo manhã',[['Mônica Souza','Monitora','ac'],['Giovanna Martins','Monitora','ac']]]]]]}),
 sclMk({id:'sc3',n:'Escala Louvor — Novembro',min:'Louvor',st:'aw',dates:[
  [7,'Culto de Celebração','18:30',[['Noite','Banda',[['Davi Melo','Violão e voz','ac'],['Diego Faria','Bateria','re']]],['Noite','Vocal',[['Ana Costa','Vocal','ac'],['Bia Melo','Vocal','ac']]],['Noite','Técnica',[['Rafael Pereira','Som','pe']]]]],
  [14,'Culto de Celebração','18:30',[['Noite','Banda',[['Davi Melo','Violão e voz','ac'],['Diego Faria','Bateria','pe']]],['Noite','Vocal',[['Ana Costa','Vocal','ac']]]]]]}),
 sclMk({id:'sc4',n:'Escala Cafeteria — Novembro',min:'Cafeteria',st:'dr',dates:[
  [7,'Culto de Celebração','10:00',[['Manhã','Balcão',[['Juliana Reis','Barista','ns'],['Célia Nunes','Atendimento','ns']]]]],
  [14,'Culto de Celebração','10:00',[['Manhã','Balcão',[['Juliana Reis','Barista','ns'],['Célia Nunes','Atendimento','ns']]]]]]}),
 sclMk({id:'sc5',n:'Escala Kids — Dezembro',min:'Infantil',st:'dr',dates:[
  [28,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[['Cláudia Ferraz','Líder da sala','ns'],['Patrícia Lima','Apoio','ns']]]]],
  [35,'Culto Kids','09:00',[['Manhã','Berçário — Domingo manhã',[]]]]]})
];
/* conteúdo dos blocos com a marca de aprovação (SCH-P-59): fora do ar trava o "Aprovar escala" */
const SCL_CT={an:['warning','Em análise'],aj:['info','Ajuste pedido'],in:['off','Inativado'],no:['off','Ainda não aprovado'],ap:['ok','Aprovado']};
SCL.find(s=>s.id==='sc3').dates[0].blocks[0].content=[['Grande é o Senhor','an'],['Tua graça me basta','ap']];
const sclOut=s=>s.dates.some(d=>d.blocks.some(b=>(b.content||[]).some(c=>c[1]!=='ap')));
const sclDecor=s=>Object.defineProperties(s,{
 s:{get(){const c=sclCount(s);return 'Ministério de '+s.min+' · '+(c.tot?c.ac+' de '+c.tot+' aceitaram':'Ninguém escalado');},enumerable:true},
 d:{get(){return [];},enumerable:true}});
SCL.forEach(sclDecor);
const sclRows=min=>SCL.filter(s=>!min||s.min===min);
function sclRow(s){const c=sclCount(s),ds=s.dates.map(d=>d.date).sort(),nx=ds.find(x=>x>=cuToday()),ref=nx||ds[ds.length-1];
 return `<button class="vr tap" data-q="${esc(s.n+' '+s.min)}" data-a="sclOpen" data-v="${s.id}|"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(s.n)}</span><span class="vs">Ministério de ${esc(s.min)} · ${s.dates.length} ${s.dates.length===1?'data':'datas'}${ref?' · '+(nx?'próxima ':'última ')+cuFmt(ref):''} · ${c.tot?c.ac+' de '+c.tot+' aceitaram':'Ninguém escalado'}</span></span>${vsTag(SCL_ST[s.st][0],SCL_ST[s.st][1])}</button>`;}
/* A preencher: bloco de data de hoje em diante sem ninguém que não tenha recusado */
const sclNobody=b=>!b.ppl.some(p=>p.ps!=='re');
const sclUnf=l=>l.filter(s=>s.st!=='ca').flatMap(s=>s.dates.filter(d=>d.date>=cuToday()).flatMap(d=>d.blocks.filter(sclNobody).map(b=>({s,d,b})))).sort((a,b)=>a.d.date.localeCompare(b.d.date));
function sclUnfList(l){const u=sclUnf(l);return u.length?`<div class="stack g2"><p class="eb2">A preencher · ${u.length}</p><div class="vl">${u.slice(0,S.scl.unfAll?100:5).map(({s,d,b})=>`<button class="vr tap" data-a="sclOpen" data-v="${s.id}|"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(b.lbl)} · ${esc(s.min)}</span><span class="vs">${esc(d.title)} · ${sclDate(d.date)} · ${d.time}</span></span>${vsTag('warning','Sem ninguém')}</button>`).join('')}</div>${u.length>5?`<button class="link" data-a="sclUnfAll">${S.scl.unfAll?'Ver menos':'Ver todos'}</button>`:''}</div>`:'';}
/* lista (a mesma em Agenda, Kids e ficha do ministério) */
function sclBody(min){const all=sclRows(min),f=S.scl.f,l=all.filter(s=>f==='todos'||s.st===f),n=k=>all.filter(s=>k==='todos'||s.st===k).length;
 const hoje=all.filter(s=>s.st==='ap').flatMap(s=>s.dates.filter(d=>d.date===cuToday()).map(d=>({s,d})));
 return (hoje.length?`<div class="stack g2"><p class="eb2">Check-in de hoje</p><div class="vl">${hoje.map(({s,d})=>{const l2=d.blocks.flatMap(b=>b.ppl),pr=l2.filter(p=>p.ps==='pr').length,au=l2.filter(p=>p.ps==='au').length;return `<button class="vr tap" data-a="sclOpen" data-v="${s.id}|"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(s.n)}</span><span class="vs">${esc(d.title)} · ${pr} ${pr===1?'presente':'presentes'} · ${au} ${au===1?'ausente':'ausentes'} · ${l2.length-pr-au} sem registro</span></span></button>`;}).join('')}</div></div>`:'')
  +sclUnfList(all)
  +(can(sclMod(),'editar')?`<button class="btn primary md block" data-a="sclNew" data-v="${min||''}">Nova escala</button>`:'')
  +vsChips('sclF',f,[['todos','Todas',n('todos')],['ap','Aprovadas',n('ap')],['aw','Aguardando aceite',n('aw')],['dr','Em criação',n('dr')],...(n('ca')?[['ca','Canceladas',n('ca')]]:[])])
  +(all.length?fndBox('sclL','Buscar escala')+`<div class="vl" id="sclL">${l.map(sclRow).join('')||vsEmpty('Nenhuma escala aqui','Troque o filtro para ver outras.')}</div>`:vsEmpty('Nenhuma escala',can(sclMod(),'editar')?'Toque em Nova escala para começar.':'Ainda não há escala montada.'));}
/* ficha da escala */
function sclSheet(id,back){const s=SCL.find(x=>x.id===id);if(!s)return;if(back!=null)S.scl.back=back;
 const c=sclCount(s),mod=sclMod(),ed=can(mod,'editar'),ad=can(mod,'aprovar'),mt=ed&&s.st!=='ca';
 const why=s.st==='aw'?(sclOut(s)?'Há conteúdo fora do ar.':c.re?'Há '+c.re+(c.re===1?' recusa':' recusas')+' para resolver (substitua a pessoa).':c.pe?'Faltam '+c.pe+(c.pe===1?' resposta':' respostas')+'.':''):'';
 const prim=s.st==='dr'?(ed?(c.tot?`<button class="btn primary md block" data-a="sclSend" data-v="${id}">Enviar para os escalados</button>`:'<p class="callout">Ninguém foi escalado ainda. Adicione uma data e as pessoas.</p>'):''):s.st==='aw'?(ad?`<button class="btn primary md block" data-a="sclApprove" data-v="${id}"${why?' disabled':''}>Aprovar escala</button>${why?`<p class="vs">${why}</p>`:''}`:''):'';
 const bar=c.tot?`<div class="row g2" style="flex-wrap:wrap">${vsTag('ok',c.ac+' aceitaram')}${c.pe?vsTag('warning',c.pe+(c.pe===1?' pendente':' pendentes')):''}${c.re?vsTag('danger',c.re+(c.re===1?' recusou':' recusaram')):''}${c.ns?vsTag('off',c.ns+' não enviados'):''}</div>`:'';
 const dates=s.dates.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(d=>{const sit=sclSit(d);
  return `<div class="stack g2"><div class="row between" style="align-items:center;gap:8px"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${sclDate(d.date)} · ${d.time}</span><span class="vs">${esc(d.title)}</span></span>${vsTag(sit[0],sit[1])}</div>${d.blocks.map(b=>`<div class="stack g2"><div class="row between" style="align-items:center;gap:8px"><p class="vs" style="font-weight:600">${esc(b.lbl)}${b.time?' · '+b.time:''}${b.team?' · '+esc(b.team):''}</p>${s.st!=='ca'&&d.date>=cuToday()&&sclNobody(b)?vsTag('warning','A preencher'):''}${mt&&d.date>=cuToday()?`<button class="link" data-a="sclBlk" data-v="${id}|${d.id}|${b.id}">Montar</button>`:''}${ed&&(s.st==='aw'||s.st==='ap')&&d.date>=cuToday()&&b.ppl.some(p=>p.ps==='ns')?`<button class="link" data-a="sclNotify" data-v="${id}|${d.id}|${b.id}">Notificar</button>`:''}</div>${(b.content||[]).map(x=>`<div class="row between" style="align-items:center;gap:8px"><span class="vs">${esc(x[0])}</span>${vsTag(SCL_CT[x[1]][0],SCL_CT[x[1]][1])}</div>`).join('')}<div class="vl">${b.ppl.map(p=>`<button class="vr tap" data-q="${esc(p.n)}" data-a="sclPerson" data-v="${id}|${d.id}|${b.id}|${esc(p.n)}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(p.n)}</span><span class="vs">${esc(p.role)}${p.sub?' · no lugar de '+esc(p.sub):''}</span></span>${sclPsT(p)}</button>`).join('')||'<p class="vs">Ninguém neste bloco.</p>'}</div></div>`).join('')}${mt&&d.date>=cuToday()?`<div class="row g3"><button class="btn outline md grow" data-a="sclAddBlock" data-v="${id}|${d.id}">Adicionar bloco</button><button class="btn outline md grow" data-a="sclDelDate" data-v="${id}|${d.id}">Remover data</button></div>`:''}</div>`;}).join('');
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(s.n)}</h3><span class="vs">Ministério de ${esc(s.min)}${s.desc?' · '+esc(s.desc):''}</span>${vsTag(SCL_ST[s.st][0],SCL_ST[s.st][1])}${mt?`<button class="link" data-a="sclEdit" data-v="${id}">Editar nome e recado</button>`:''}</div>
  ${bar}${prim}
  ${c.tot?fndBox('sclPl','Buscar pessoa'):''}<div class="stack g4" id="sclPl">${dates||vsEmpty('Nenhuma data ainda',mt?'Escolha um culto ou evento do calendário.':'Ainda não há datas.')}</div>
  ${mt?`<button class="btn outline md block" data-a="sclAddDate" data-v="${id}">Adicionar data</button>`:''}
  ${s.st!=='ca'&&can(sclMod(),'excluir')?`<button class="btn danger md block" data-a="sclCancel" data-v="${id}">Cancelar a escala</button>`:''}<button class="tlink" data-a="sclBack">${S.scl.back?'Voltar':'Fechar'}</button></div>`);}
const sclAsk=(title,msg,yes,fn)=>sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${title}</h3><p class="callout">${msg}</p></div><div class="stack g3"><button class="btn ${/^Cancelar/.test(yes)?'dangerfill':'primary'} md block" id="scY">${/^Cancelar/.test(yes)?'Confirmar':yes}</button><button class="tlink" id="scN">Cancelar</button></div></div>`,sh=>{$('#scY',sh).addEventListener('click',fn);$('#scN',sh).addEventListener('click',()=>{sclSheet(S.scl.cur);});});
/* ficha da pessoa dentro da escala */
function sclPerson(sid,did,bid,name){const s=SCL.find(x=>x.id===sid),d=s.dates.find(x=>x.id===did),b=d.blocks.find(x=>x.id===bid),p=b.ppl.find(x=>x.n===name);if(!p)return;S.scl.cur=sid;
 const ed=can(sclMod(),'editar')&&s.st!=='ca',tel=sclTel(p.n).replace(/\D/g,''),fut=d.date>=cuToday(),started=sclStarted(d);
 const btns=[];
 if(ed&&s.st==='aw'&&p.ps==='pe')btns.push(`<button class="btn primary md block" data-a="sclAccept" data-v="${sid}|${did}|${bid}|${esc(name)}">Marcar como aceito</button>`);
 if(ed&&s.st==='ap'&&d.date<=cuToday()&&['ac','pr','au'].includes(p.ps)){
  if(p.ps!=='pr')btns.push(`<button class="btn primary md block" data-a="sclMark" data-v="${sid}|${did}|${bid}|${esc(name)}|pr">Marcar presente</button>`);
  if(p.ps!=='au')btns.push(started?`<button class="btn outline md block" data-a="sclMark" data-v="${sid}|${did}|${bid}|${esc(name)}|au">Marcar ausente</button>`:'<p class="vs">A ausência só pode ser marcada depois do início.</p>');
  if(p.ps!=='ac')btns.push(`<button class="btn outline md block" data-a="sclMark" data-v="${sid}|${did}|${bid}|${esc(name)}|ac">Desfazer</button>`);}
 if(ed&&fut&&['pe','re','ac','ns'].includes(p.ps))btns.push(`<button class="btn outline md block" data-a="sclSwap" data-v="${sid}|${did}|${bid}|${esc(name)}">Substituir</button>`);
 if(ed&&fut)btns.push(`<button class="btn outline md block" data-a="sclDelP" data-v="${sid}|${did}|${bid}|${esc(name)}">Tirar deste bloco</button>`);
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(p.n)}</h3><span class="vs">${esc(p.role)} · ${esc(b.lbl)}${b.team?' · '+esc(b.team):''} · ${sclDate(d.date)} · ${d.time}</span>${sclPsT(p)}</div>
  ${p.ps==='pr'&&p.self&&ed?(p.self.map?'<a class="btn outline md block" href="https://maps.google.com/?q=-23.5613,-46.6565" target="_blank" rel="noopener">Check-in feito pela pessoa · ver no mapa</a>':'<p class="vs">Check-in feito pela pessoa · sem localização</p>'):''}
  ${p.ps==='re'?'<p class="callout">Recusou o convite. Substitua a pessoa para a escala poder ser aprovada.</p>':''}
  <div class="row g3"><a class="btn outline md grow" href="tel:+55${tel}">Ligar</a><a class="btn outline md grow" href="https://wa.me/55${tel}" target="_blank" rel="noopener">WhatsApp</a></div>
  <div class="stack g3">${btns.join('')}<button class="tlink" data-a="sclRe" data-v="${sid}">Voltar à escala</button></div></div>`);}
/* substituir: quem sai, quem entra, motivo opcional em texto livre */
function sclSwapSheet(sid,did,bid,name){const s=SCL.find(x=>x.id===sid),d=s.dates.find(x=>x.id===did),b=d.blocks.find(x=>x.id===bid),p=b.ppl.find(x=>x.n===name);if(!p)return;S.scl.pick='';
 const pool=dvgInt().filter(n=>n!==name&&!b.ppl.some(x=>x.n===n));
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Substituir ${esc(name.split(' ')[0])}</h3><p class="callout">${esc(p.role)} · ${esc(b.lbl)} · ${sclDate(d.date)}. ${s.st==='dr'?'Quem entra ainda não recebeu o pedido.':esc(name.split(' ')[0])+' é avisado(a) de que não precisa mais servir, e quem entra recebe o convite.'}</p></div>
  ${fndBox('sclSw','Buscar pelo nome')}<div class="vl" id="sclSw">${pool.map(n=>`<button class="vr tap" data-q="${esc(n)}" data-pick="${esc(n)}" aria-pressed="false"><span class="grow vn">${esc(n)}</span></button>`).join('')||vsEmpty('Ninguém disponível','Todos os membros integrados já estão neste bloco.')}</div>
  ${field({id:'scWy',label:'Motivo (opcional)',area:true,ph:'Ex.: imprevisto de saúde',max:200})}
  <div class="otpmsg" id="scEr" role="alert" style="min-height:0"></div>
  <div class="stack g3"><button type="button" class="btn primary block" id="scGo">Substituir</button><button type="button" class="tlink" id="scBk">Voltar</button></div></div>`,sh=>{
  sh.querySelectorAll('[data-pick]').forEach(bt=>bt.addEventListener('click',()=>{S.scl.pick=bt.getAttribute('data-pick');sh.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',String(x===bt)));$('#scEr',sh).textContent='';}));
  $('#scBk',sh).addEventListener('click',()=>sclPerson(sid,did,bid,name));
  $('#scGo',sh).addEventListener('click',()=>{if(!S.scl.pick){$('#scEr',sh).textContent='Escolha quem entra no lugar.';return;}sclSwapDo(sid,did,bid,name,S.scl.pick,cuVal(sh,'scWy'));});});}
function sclSwapDo(sid,did,bid,name,nw,why){const s=SCL.find(x=>x.id===sid),b=s.dates.find(x=>x.id===did).blocks.find(x=>x.id===bid),i=b.ppl.findIndex(x=>x.n===name);if(i<0||b.ppl.some(x=>x.n===nw))return 'Essa pessoa já está no bloco.';
 const old=b.ppl[i];b.ppl[i]={n:nw,role:old.role,ps:s.st==='dr'?'ns':'pe',sub:name,why:why||''};
 closeSheet().then(()=>{softRender();toast('success','Substituição feita',s.st==='dr'?nw.split(' ')[0]+' entra no lugar de '+name.split(' ')[0]:nw.split(' ')[0]+' recebeu o convite');sclSheet(sid);});return null;}
function sclSendDo(s){sclAll(s).forEach(x=>{if(x.p.ps==='ns')x.p.ps='pe';});s.st='aw';}
const sclApprovable=s=>{const c=sclCount(s);return !sclOut(s)&&c.tot>0&&!c.pe&&!c.re&&!c.ns;};
/* montagem na Gestão: escala, datas, blocos, time, pessoas e conteúdo (SCH-P-64) */
const sclFind=v=>{const [sid,did,bid]=v.split('|'),s=SCL.find(x=>x.id===sid),d=s&&s.dates.find(x=>x.id===did),b=d&&d.blocks.find(x=>x.id===bid);return {s,d,b};};
/* mudar quem serve ou quando devolve a escala aprovada para Aguardando aceite */
const sclTouch=s=>{if(s.st==='ap')s.st='aw';};
const sclBlock0=lbl=>({id:'sb'+(++_sclN),lbl,team:'',ppl:[],content:[]});
const sclTeams=min=>{const m={};SCL.filter(s=>s.min===min).forEach(s=>s.dates.forEach(d=>d.blocks.forEach(b=>{if(b.team){m[b.team]=m[b.team]||{};b.ppl.forEach(p=>{m[b.team][p.n]=p.role;});}})));return m;};
function sclForm(s,min){const mins=[...new Set(SCL.map(x=>x.min))];
 sheet(`<div class="stack g5"><h3 class="t2">${s?'Editar escala':'Nova escala'}</h3>
  ${field({id:'scNm',label:'Nome da escala',ph:'Ex.: Escala Louvor — Dezembro',val:s?s.n:'',max:120})}
  ${(s?s.st==='dr'&&!sclCount(s).tot&&!s.dates.some(d=>d.blocks.some(b=>b.team)):!min)?`<div class="stack g2"><p class="eb2">Ministério</p>${cuPickHTML('scMin',mins,s?s.min:'')}</div>`:''}
  ${field({id:'scDs',label:'Recado (opcional)',area:true,val:s?s.desc:'',max:500})}
  <div class="otpmsg" id="scEr" role="alert" style="min-height:0"></div>
  <div class="stack g3"><button type="button" class="btn primary block" id="scGo">${s?'Salvar':'Criar escala'}</button><button type="button" class="tlink" id="scBk">Voltar</button></div></div>`,sh=>{
  cuPickWire(sh);
  $('#scBk',sh).addEventListener('click',()=>s?sclSheet(s.id):closeSheet());
  $('#scGo',sh).addEventListener('click',()=>{const n=cuVal(sh,'scNm'),ds=cuVal(sh,'scDs'),mn=cuPicked(sh,'scMin')||(s?s.min:min);
   if(!n){setErr('scNm','Dê um nome para a escala.');return;}
   if(!mn){$('#scEr',sh).textContent='Escolha o ministério.';return;}
   let x=s;if(s){s.n=n;s.desc=ds;s.min=mn;}else{x=sclDecor(sclMk({id:'sc'+Date.now(),n,min:mn,st:'dr',desc:ds,dates:[]}));SCL.push(x);S.scl.back='';}
   closeSheet().then(()=>{softRender();toast('success',s?'Escala salva':'Escala criada',n);sclSheet(x.id);});});});}
/* escolher o culto ou evento confirmado (os cultos repetem toda semana) */
function sclAddDate(id){const s=SCL.find(x=>x.id===id),used=new Set(s.dates.map(d=>d.date+d.title));
 const opts=AGE.filter(e=>e.st==='cf'&&e.d0!=null).flatMap(e=>(e.t==='cul'?[0,7,14,21]:[0]).map(k=>({title:e.n,date:cuISO(e.d0+k),time:String(e.time).slice(0,5)}))).filter(o=>o.date>=cuToday()&&!used.has(o.date+o.title)).sort((a,b)=>a.date.localeCompare(b.date));
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Adicionar data</h3><p class="callout">Escolha um culto ou evento confirmado do calendário.</p></div>
  ${fndBox('sclAd','Buscar culto ou evento')}<div class="vl" id="sclAd">${opts.map((o,i)=>`<button class="vr tap" data-q="${esc(o.title)}" data-i="${i}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(o.title)}</span><span class="vs">${sclDate(o.date)} · ${o.time}</span></span></button>`).join('')||vsEmpty('Nada no calendário','Não há culto ou evento livre para esta escala.')}</div>
  <button type="button" class="tlink" id="scBk">Voltar</button></div>`,sh=>{
  $('#scBk',sh).addEventListener('click',()=>sclSheet(id));
  sh.querySelectorAll('[data-i]').forEach(bt=>bt.addEventListener('click',()=>{const o=opts[+bt.getAttribute('data-i')];s.dates.push({id:'sd'+(++_sclN),date:o.date,title:o.title,time:o.time,blocks:[sclBlock0('Evento inteiro')]});sclTouch(s);closeSheet().then(()=>{softRender();toast('success','Data adicionada',o.title);sclSheet(id);});}));});}
/* o bloco: nome, time, pessoas e conteúdo */
const SCL_LIB={'Música':['Grande é o Senhor','Tua graça me basta','Rendido estou'],'Material':['Guia da sala','Atividade para colorir'],'Pregação':['A casa sobre a rocha','Frutos do Espírito'],'Vídeo':['Abertura do culto','Davi e Golias']};
function sclBlockSheet(v){const {s,d,b}=sclFind(v);if(!b)return;b.content=b.content||[];
 const re=()=>{softRender();sclBlockSheet(v);};
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${esc(b.lbl)}</h3><span class="vs">${esc(s.n)} · ${sclDate(d.date)} · ${d.time}</span></div>
  ${field({id:'scBn',label:'Nome do bloco',val:b.lbl,max:80})}${field({id:'scBh',label:'Horário (opcional)',type:'time',val:b.time||''})}<button type="button" class="btn outline md block" id="scSv">Salvar</button>
  <div class="stack g2"><p class="eb2">Time</p>${b.team?`<div class="row between" style="align-items:center;gap:8px"><span class="vn">${esc(b.team)}</span><button type="button" class="link" id="scTc">Tirar time</button></div>`:(Object.keys(sclTeams(s.min)).length?cuPickHTML('scTm',Object.keys(sclTeams(s.min)),''):'<p class="vs">Este ministério ainda não tem time.</p>')}</div>
  <div class="stack g2"><p class="eb2">Pessoas</p><div class="vl">${b.ppl.map(p=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(p.n)}</span><span class="vs">${esc(p.role)}</span></span>${sclPsT(p)}</div>`).join('')||'<p class="vs">Ninguém neste bloco.</p>'}</div><button type="button" class="btn primary md block" data-a="sclAddP" data-v="${v}">Adicionar pessoa</button></div>
  <div class="stack g2"><p class="eb2">Conteúdo</p>${b.content.map((c,i)=>`<div class="row between" style="align-items:center;gap:8px"><span class="vs">${esc(c[0])}${c[2]?' · tom '+esc(c[2]):''}</span><button type="button" class="link" data-ct="${i}">Retirar</button></div>`).join('')||'<p class="vs">Nada ainda.</p>'}
   <p class="vs">Incluir</p>${cuPickHTML('scCtT',[...Object.keys(SCL_LIB),'Outro'],S.scl.ct)}
   ${S.scl.ct==='Outro'?`${field({id:'scCt',label:'Título',max:150})}${field({id:'scCd',label:'Detalhe (opcional)',max:200})}<button type="button" class="btn outline md block" id="scCa">Incluir</button>`:`${S.scl.ct==='Música'?field({id:'scKy',label:'Tom (opcional)',max:10}):''}${fndBox('sclLib','Buscar na biblioteca')}<div class="vl" id="sclLib">${SCL_LIB[S.scl.ct].map(t=>`<button type="button" class="vr tap" data-q="${esc(t)}" data-lib="${esc(t)}"><span class="grow vn">${esc(t)}</span></button>`).join('')}</div>`}
   ${s.dates.some(z=>z.blocks.some(k=>k!==b&&(k.content||[]).length))?'<button type="button" class="tlink" id="scCr">Reaproveitar de outro bloco</button>':''}</div>
  <div class="stack g3">${d.blocks.length>1?'<button type="button" class="btn danger md block" id="scRm">Remover bloco</button>':''}<button type="button" class="tlink" id="scBk">Voltar à escala</button></div></div>`,sh=>{
  cuPickWire(sh);const on=(q,f)=>{const e=$(q,sh);if(e)e.addEventListener('click',f);};
  on('#scSv',()=>{const n=cuVal(sh,'scBn');if(!n){setErr('scBn','Dê um nome para o bloco.');return;}const h=cuVal(sh,'scBh');if(h!==(b.time||''))sclTouch(s);b.lbl=n;b.time=h;toast('success','Bloco salvo',n);re();});
  on('#scTc',()=>{b.team='';re();});
  const tm=$('[data-pick="scTm"]',sh);if(tm)tm.addEventListener('click',()=>{const t=cuPicked(sh,'scTm');if(!t)return;const ppl=sclTeams(s.min)[t];b.team=t;const nw=Object.keys(ppl).filter(n=>!b.ppl.some(p=>p.n===n));nw.forEach(n=>b.ppl.push({n,role:ppl[n]||'Equipe',ps:'ns'}));if(nw.length)sclTouch(s);toast('success','Time selecionado',t);re();});
  on('#scCa',()=>{const t=cuVal(sh,'scCt');if(!t){setErr('scCt','Escreva o que entra no bloco.');return;}b.content.push([t,'ap']);re();});
  const ty=$('[data-pick="scCtT"]',sh);ty.addEventListener('click',()=>{const t=cuPicked(sh,'scCtT');if(t&&t!==S.scl.ct){S.scl.ct=t;re();}});
  sh.querySelectorAll('[data-lib]').forEach(bt=>bt.addEventListener('click',()=>{const t=bt.getAttribute('data-lib');if(!b.content.some(y=>y[0]===t))b.content.push([t,'ap',cuVal(sh,'scKy')]);re();}));
  on('#scCr',()=>{s.dates.forEach(z=>z.blocks.forEach(k=>{if(k!==b)(k.content||[]).forEach(c=>{if(!b.content.some(y=>y[0]===c[0]))b.content.push(c.slice());});}));toast('success','Conteúdo copiado',b.lbl);re();});
  sh.querySelectorAll('[data-ct]').forEach(bt=>bt.addEventListener('click',()=>{b.content.splice(+bt.getAttribute('data-ct'),1);re();}));
  on('#scRm',()=>sclAsk('Remover o bloco?',b.ppl.length&&s.st!=='dr'?'Quem estava convidado é avisado de que não precisa mais servir.':'O bloco sai desta data.','Remover',()=>{d.blocks.splice(d.blocks.indexOf(b),1);sclTouch(s);closeSheet().then(()=>{softRender();toast('info','Bloco removido',b.lbl);sclSheet(s.id);});}));
  on('#scBk',()=>sclSheet(s.id));});}
function sclAddPerson(v){const {s,d,b}=sclFind(v);if(!b)return;let pick='';
 const mes=n=>SCL.flatMap(x=>x.st==='ca'?[]:sclAll(x)).filter(x=>x.p.n===n&&x.d.date.slice(0,7)===d.date.slice(0,7)).length;
 const pool=dvgInt().filter(n=>!b.ppl.some(x=>x.n===n));
 sheet(`<div class="stack g5"><h3 class="t2">Adicionar pessoa</h3>
  ${fndBox('sclAp','Buscar pelo nome')}<div class="vl" id="sclAp">${pool.map(n=>`<button class="vr tap" data-q="${esc(n)}" data-pn="${esc(n)}" aria-pressed="false"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(n)}</span><span class="vs">${mes(n)?mes(n)+(mes(n)===1?' escala':' escalas')+' no mês':'Livre no mês'}</span></span></button>`).join('')||vsEmpty('Ninguém disponível','Todos os membros integrados já estão neste bloco.')}</div>
  ${field({id:'scRl',label:'Responsabilidade',ph:'Ex.: Apoio',max:80})}
  <div class="otpmsg" id="scEr" role="alert" style="min-height:0"></div>
  <div class="stack g3"><button type="button" class="btn primary block" id="scGo">Adicionar</button><button type="button" class="tlink" id="scBk">Voltar</button></div></div>`,sh=>{
  sh.querySelectorAll('[data-pn]').forEach(bt=>bt.addEventListener('click',()=>{pick=bt.getAttribute('data-pn');sh.querySelectorAll('[data-pn]').forEach(x=>x.setAttribute('aria-pressed',String(x===bt)));$('#scEr',sh).textContent='';}));
  $('#scBk',sh).addEventListener('click',()=>sclBlockSheet(v));
  $('#scGo',sh).addEventListener('click',()=>{if(!pick){$('#scEr',sh).textContent='Escolha a pessoa.';return;}b.ppl.push({n:pick,role:cuVal(sh,'scRl')||'Equipe',ps:'ns'});sclTouch(s);softRender();toast('success','Pessoa adicionada',pick.split(' ')[0]);sclBlockSheet(v);});});}
Object.assign(A,{
 sclNew:min=>sclForm(null,min||''),
 sclEdit:id=>sclForm(SCL.find(x=>x.id===id)),
 sclAddDate:id=>sclAddDate(id),
 sclBlk:v=>sclBlockSheet(v),
 sclAddP:v=>sclAddPerson(v),
 sclAddBlock:v=>{const {s,d}=sclFind(v);if(d.blocks.length===1&&d.blocks[0].lbl==='Evento inteiro')d.blocks[0].lbl='Bloco 1';const b=sclBlock0('Bloco '+(d.blocks.length+1));d.blocks.push(b);softRender();sclBlockSheet(s.id+'|'+d.id+'|'+b.id);},
 sclDelDate:v=>{const {s,d}=sclFind(v);sclAsk('Remover a data?',s.st!=='dr'?'Quem estava convidado é avisado de que não precisa mais servir.':'A data e os blocos dela saem da escala.','Remover data',()=>{s.dates.splice(s.dates.indexOf(d),1);sclTouch(s);closeSheet().then(()=>{softRender();toast('info','Data removida',d.title);sclSheet(s.id);});});},
 sclDelP:v=>{const {s,b}=sclFind(v),n=v.split('|')[3],i=b.ppl.findIndex(x=>x.n===n);if(i<0)return;sclAsk('Tirar do bloco?',s.st!=='dr'&&['pe','ac'].includes(b.ppl[i].ps)?esc(n.split(' ')[0])+' é avisado(a) de que não precisa mais servir.':esc(n.split(' ')[0])+' sai deste bloco.','Tirar',()=>{b.ppl.splice(i,1);sclTouch(s);closeSheet().then(()=>{softRender();toast('info','Pessoa retirada',n.split(' ')[0]);sclSheet(s.id);});});},
 sclF:v=>{S.scl.f=v;softRender();},
 sclUnfAll:()=>{S.scl.unfAll=!S.scl.unfAll;softRender();},
 sclOpen:v=>{const [id,back]=v.split('|');S.scl.cur=id;sclSheet(id,back||'');},
 sclRe:id=>sclSheet(id),
 sclBack:()=>{const b=S.scl.back;if(b&&b.startsWith('min:'))A.lsOpen(b.slice(4));else closeSheet();},
 sclPerson:v=>{const [sid,did,bid,n]=v.split('|');sclPerson(sid,did,bid,n);},
 sclSend:id=>{const s=SCL.find(x=>x.id===id),c=sclCount(s),vz=s.dates.reduce((a,d)=>a+d.blocks.filter(b=>!b.ppl.length).length,0);
  sclAsk('Enviar para os escalados?',c.tot+(c.tot===1?' pessoa recebe':' pessoas recebem')+' o pedido de aceite no app.'+(vz?' '+vz+(vz===1?' bloco está':' blocos estão')+' sem ninguém.':''),'Enviar',()=>{sclSendDo(s);closeSheet().then(()=>{softRender();toast('success','Pedidos enviados',c.tot+(c.tot===1?' pessoa convidada':' pessoas convidadas'));sclSheet(id);});});},
 sclNotify:v=>{const [id,did,bid]=v.split('|'),b=SCL.find(x=>x.id===id).dates.find(x=>x.id===did).blocks.find(x=>x.id===bid),l=b.ppl.filter(p=>p.ps==='ns');l.forEach(p=>{p.ps='pe';});softRender();toast('success','Convite enviado',l.map(p=>p.n.split(' ')[0]).join(', '));sclSheet(id);},
 sclApprove:id=>{const s=SCL.find(x=>x.id===id);if(!sclApprovable(s))return;sclAsk('Aprovar a escala?','Todos aceitaram. A escala de '+esc(s.min)+' fica aprovada e entra no check-in do dia.','Aprovar',()=>{s.st='ap';closeSheet().then(()=>{softRender();toast('success','Escala aprovada',s.n);sclSheet(id);});});},
 sclAccept:v=>{const [sid,did,bid,n]=v.split('|'),s=SCL.find(x=>x.id===sid),p=s.dates.find(x=>x.id===did).blocks.find(x=>x.id===bid).ppl.find(x=>x.n===n);if(!p||p.ps!=='pe')return;p.ps='ac';softRender();toast('success','Marcado como aceito',n.split(' ')[0]);sclSheet(sid);},
 sclMark:v=>{const [sid,did,bid,n,ps]=v.split('|'),s=SCL.find(x=>x.id===sid),p=s.dates.find(x=>x.id===did).blocks.find(x=>x.id===bid).ppl.find(x=>x.n===n);if(!p)return;p.ps=ps;softRender();toast('success',ps==='pr'?'Presença marcada':ps==='au'?'Ausência marcada':'Registro desfeito',n.split(' ')[0]);sclSheet(sid);},
 sclSwap:v=>{const [sid,did,bid,n]=v.split('|');sclSwapSheet(sid,did,bid,n);},
 sclCancel:id=>{const s=SCL.find(x=>x.id===id),n=sclAll(s).filter(x=>x.p.ps==='pe'||x.p.ps==='ac').length;
  sclAsk('Cancelar a escala?','Todas as datas e blocos são cancelados e o evento continua no calendário. '+(s.st==='dr'?'Ninguém foi convidado ainda.':n+(n===1?' pessoa convidada é avisada.':' pessoas convidadas são avisadas.'))+' Não dá para reativar.','Cancelar a escala',()=>{s.st='ca';closeSheet().then(()=>{softRender();toast('info','Escala cancelada',s.n);sclSheet(id);});});}
});
/* a ficha do ministério lista as escalas dele, com a mesma linha da lista */
function sclMinBlock(r){const l=SCL.filter(s=>s.min===r.n);if(!l.length)return '';
 return `<div class="stack g2"><p class="eb2">Escalas</p><div class="vl">${l.map(s=>sclRow(s).replace('data-v="'+s.id+'|"','data-v="'+s.id+'|min:'+r.id+'"')).join('')}</div></div>`;}
/* as seções */
Object.assign(LSD.agenda['Escalas'],{noun:'escalas',ST:{ap:['ok','Aprovada'],aw:['warning','Aguardando aceite'],dr:['info','Em criação']},acts:[],rows:SCL,custom:()=>sclBody(null)});
delete LSD.agenda['Escalas'].add;delete LSD.agenda['Escalas'].fields;
LSD.kids['Escalas']={noun:'escalas',ST:LSD.agenda['Escalas'].ST,acts:[],rows:SCL,custom:()=>sclBody('Infantil')};
