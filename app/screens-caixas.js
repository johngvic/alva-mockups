/* ===== Caixas: UM componente para Ministério, Evento/Culto, Obra da Zeladoria e Financeiro › Caixas e vendas (Tiago, 08/11/2026) =====
 * Kernel `cash-boxes`: o caixa é de um dono (ministério, evento, obra, campanha), com verba aprovada, receitas e despesas. O lançamento nasce
 * "Aguardando conferência" e o Financeiro Aceita, Devolve (o dono corrige e reenvia) ou Recusa; despesa paga com dinheiro da pessoa vira reembolso.
 * No app: ver o caixa, Lançar despesa (com a foto do comprovante e "Paguei com"), Lançar entrada (com "Como entrou"), Pedir verba e, para o Financeiro,
 * Decidir a verba, Conferir e Registrar o reembolso pago. Criar, renomear, encerrar, estornar, transferir e excluir caixa ficam na web. */
const CX_IT={ag:['warning','Aguardando conferência'],ac:['ok','Aceito'],dv:['danger','Devolvido'],rc:['off','Recusado'],pg:['ok','Reembolso pago']};
const CX_TYPE={min:'Ministério',ev:'Evento',obra:'Obra',camp:'Campanha',cul:'Culto'};
let _cxN=0;
S.cx={f:'ab',tab:'cx',cur:null,back:'',pw:'caixa',how:'Dinheiro'};
const cxMk=o=>Object.assign({id:'cx'+(++_cxN),own:'',type:'min',n:'Caixa',st:'ab',verba:0,vreq:null,items:[]},o);
const cxIt=(k,v,d,o)=>Object.assign({id:'ci'+(++_cxN),k,v,d,who:'Você',pw:'caixa',st:'ac',rc:true,off:-3,why:''},o);
const CXS=[
 cxMk({own:'Louvor',type:'min',n:'Caixa do Louvor',verba:3000,items:[cxIt('out',1200,'Cordas e palhetas',{who:'Davi Melo',off:-12}),cxIt('out',480,'Cabos de áudio',{who:'Davi Melo',off:-5,st:'ag'}),cxIt('in',300,'Oferta do ensaio aberto',{who:'Bia Melo',off:-8,rc:false}),cxIt('out',150,'Lanche do ensaio',{who:'Bia Melo',pw:'pessoa',off:-2,st:'ag'})]}),
 cxMk({own:'Infantil',type:'min',n:'Caixa do Infantil',verba:800,vreq:{v:1500,why:'Material do Natal Kids',off:-1},items:[cxIt('out',320,'Papel e tinta',{who:'Cláudia Ferraz',off:-9})]}),
 cxMk({own:'ev1',type:'ev',n:'Caixa da Conferência Anual',verba:12000,items:[cxIt('in',4200,'Inscrições no balcão',{who:'Elisa Moura',rc:false,off:-6,st:'ag'}),cxIt('out',2800,'Som e iluminação',{who:'Patrícia Oliveira',off:-10}),cxIt('out',230,'Crachás',{who:'Patrícia Oliveira',off:-4,st:'dv',why:'Falta o comprovante legível.'})]}),
 cxMk({own:'ev2',type:'ev',n:'Caixa da Conferência de Missões',st:'en',verba:0,items:[cxIt('in',900,'Oferta missionária',{rc:false,off:-30})]}),
 cxMk({own:'evx',type:'ev',n:'Caixa do Acampamento de Verão',wait:'Evento cancelado',items:[cxIt('in',650,'Cantina de apoio',{who:'Elisa Moura',rc:false,off:-15}),cxIt('out',200,'Sinal do sítio (devolvido em parte)',{who:'Patrícia Oliveira',off:-12})]}),
 cxMk({own:'Homens',type:'min',n:'Caixa dos Homens',verba:0,creq:{by:'Carlos Mendes',why:'O projeto do café da manhã terminou'},items:[cxIt('in',420,'Contribuições do café',{who:'Carlos Mendes',rc:false,off:-20})]})];
const cxOf=(own)=>CXS.filter(c=>c.own===own);
const cxEff=i=>i.st==='ac'||i.st==='pg';
function cxTot(c){const e=c.items.filter(cxEff),i=e.filter(x=>x.k==='in').reduce((a,x)=>a+x.v,0),o=e.filter(x=>x.k==='out').reduce((a,x)=>a+x.v,0),ag=c.items.filter(x=>x.st==='ag').reduce((a,x)=>a+(x.k==='out'?x.v:0),0);return {in:i,out:o,ag,avail:c.verba+i-o-ag};}
const cxR=n=>'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const cxPend=c=>c.items.filter(x=>x.st==='ag').length+(c.vreq?1:0);
function cxRow(c,back){const t=cxTot(c);return `<button class="vr tap" data-q="${esc(c.n)}" data-a="cxOpen" data-v="${c.id}|${back||''}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(c.n)}</span><span class="vs">Disponível ${cxR(t.avail)} · verba ${cxR(c.verba)}${cxPend(c)?' · '+cxPend(c)+' a conferir':''}</span></span>${vsTag(c.st==='ab'?'ok':'off',c.st==='ab'?'Aberto':'Encerrado')}</button>`;}
/* bloco "Caixas" das fichas (a mesma linha em todo lugar) */
function cxBlock(own,back){const l=cxOf(own);return `<div class="stack g2"><p class="eb2">Caixas</p>${l.length?`<div class="vl">${l.map(c=>cxRow(c,back)).join('')}</div>`:'<p class="vs">Nenhum caixa. O caixa é criado na web.</p>'}</div>`;}
/* ficha do caixa */
function cxSheet(id,back){const c=CXS.find(x=>x.id===id);if(!c)return;if(back!=null)S.cx.back=back;S.cx.cur=id;const mod=S.gmod,ed=can(mod,'editar'),fin=can('financeiro','editar'),adm=can('financeiro','aprovar'),t=cxTot(c),open=c.st==='ab';
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(c.n)}</h3><div class="row g2" style="flex-wrap:wrap">${vsTag(c.st==='ab'?'ok':'off',c.st==='ab'?'Aberto':'Encerrado')}${vsTag('info',CX_TYPE[c.type])}${c.vreq?vsTag('warning','Verba pedida'):''}</div></div>
  <div class="vk"><div><b>${cxR(t.avail)}</b><span>Disponível</span></div><div><b>${cxR(t.in)}</b><span>Receitas</span></div><div><b>${cxR(t.out)}</b><span>Despesas</span></div></div>
  <div class="vl"><div class="vr"><span class="vs" style="min-width:140px">Verba aprovada</span><span class="grow" style="text-align:right">${cxR(c.verba)}</span></div>${t.ag?`<div class="vr"><span class="vs" style="min-width:140px">A conferir</span><span class="grow" style="text-align:right">${cxR(t.ag)}</span></div>`:''}${c.vreq?`<div class="vr"><span class="vs" style="min-width:140px">Pedido de verba</span><span class="grow" style="text-align:right">${cxR(c.vreq.v)} · ${esc(c.vreq.why)}</span></div>`:''}</div>
  <div class="stack g3">${open&&ed?`<button class="btn primary md block" data-a="cxExp" data-v="${id}">${ic('camera',18,1.8)}Lançar despesa</button><button class="btn outline md block" data-a="cxIn" data-v="${id}">Lançar entrada</button>${!c.vreq?`<button class="btn outline md block" data-a="cxVerba" data-v="${id}">Pedir verba</button>`:''}`:''}${c.vreq&&adm?`<button class="btn primary md block" data-a="cxVerbaOk" data-v="${id}">Aprovar a verba de ${cxR(c.vreq.v)}</button><button class="btn outline md block" data-a="cxVerbaNo" data-v="${id}">Recusar a verba</button>`:''}${c.verba>0&&adm&&open?`<button class="btn outline md block" data-a="cxVerbaCan" data-v="${id}">Cancelar a verba aprovada</button>`:''}${cxEnd(c,adm)}</div>
  ${c.items.length?`<div class="stack g2"><p class="eb2">Lançamentos</p>${fndBox('cxL','Buscar lançamento')}<div class="vl" id="cxL">${c.items.slice().sort((a,b)=>b.off-a.off).map(i=>`<button class="vr tap" data-q="${esc(i.d+' '+i.who)}" data-a="cxItem" data-v="${id}|${i.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(i.d)}</span><span class="vs">${i.k==='in'?'Entrada':'Saída'} ${cxR(i.v)} · ${esc(i.who)}${i.pw==='pessoa'?' · paga com o próprio dinheiro':''}</span></span>${vsTag(CX_IT[i.st][0],CX_IT[i.st][1])}</button>`).join('')}</div></div>`:'<p class="vs">Nenhum lançamento ainda.</p>'}
  <button class="tlink" data-a="cxBack">${S.cx.back?'Voltar':'Fechar'}</button></div>`);}
function cxItemSheet(cid,iid){const c=CXS.find(x=>x.id===cid),i=c.items.find(x=>x.id===iid),fin=can('financeiro','editar'),ed=can(S.gmod,'editar'),b=[];
 const rec=c.type==='ev'&&i.k==='in';
 if(fin&&i.st==='ag')b.push(rec?`<button class="btn primary md block" data-a="cxConc" data-v="${cid}|${iid}">Conciliar</button>`:`<button class="btn primary md block" data-a="cxConf" data-v="${cid}|${iid}|ac">Aceitar</button>`,`<button class="btn outline md block" data-a="cxConf" data-v="${cid}|${iid}|dv">Devolver para corrigir</button>`,`<button class="btn outline md block" data-a="cxConf" data-v="${cid}|${iid}|rc">Recusar</button>`);
 if(fin&&i.st==='ac'&&i.pw==='pessoa'&&i.k==='out')b.push(`<button class="btn primary md block" data-a="cxConf" data-v="${cid}|${iid}|pg">Registrar o reembolso pago</button>`);
 if(ed&&i.st==='dv')b.push(`<button class="btn primary md block" data-a="cxResend" data-v="${cid}|${iid}">Corrigir e reenviar</button>`);
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(i.d)}</h3>${vsTag(CX_IT[i.st][0],CX_IT[i.st][1])}</div>
  <div class="vl">${[['Tipo',i.k==='in'?'Entrada':'Saída'],['Valor',cxR(i.v)],['Quem lançou',i.who],['Quando',cuFmt(cuISO(i.off))],...(i.k==='out'?[['Paguei com',i.pw==='pessoa'?'Dinheiro da própria pessoa (reembolso)':'Dinheiro do caixa'],['Comprovante',i.rc?'Anexado':'Sem comprovante']]:[['Como entrou',i.how||'Dinheiro']]),...(i.why?[['Observação do Financeiro',i.why]]:[])].map(([a,v])=>`<div class="vr"><span class="vs" style="min-width:120px">${a}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
  <div class="stack g3">${b.join('')}<button class="tlink" data-a="cxRe" data-v="${cid}">Voltar ao caixa</button></div></div>`);}
function cxLaunch(kind,cid){const c=CXS.find(x=>x.id===cid),out=kind==='out';delete PF.cxF;S.cx.pw='caixa';S.cx.how='Dinheiro';
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${out?'Lançar despesa':'Lançar entrada'}</h3><p class="callout">${esc(c.n)}. O Financeiro confere depois${out?': sem comprovante, a despesa pode ser devolvida':''}.</p></div>
  ${field({id:'cxV',label:'Valor',ph:'0,00',im:'decimal'})}${field({id:'cxD',label:out?'O que foi comprado':'De onde veio',ph:out?'Ex.: Material elétrico':'Ex.: Oferta do ensaio',max:150})}
  <div class="stack g2"><span class="eb2">${out?'Paguei com':'Como entrou'}</span><div class="row g2" style="flex-wrap:wrap" id="cxW">${(out?[['caixa','Dinheiro do caixa'],['pessoa','Meu dinheiro (peço reembolso)']]:[['Dinheiro','Dinheiro'],['Pix','Pix'],['Cartão','Cartão']]).map(([k,l],i)=>`<button type="button" class="chip" data-w="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div></div>
  ${out?photoField({id:'cxF',label:'Foto do comprovante',hint:'Sem comprovante, a despesa pode ser devolvida. JPG, PNG ou WEBP, até 5 MB.'}):''}
  <div class="otpmsg" id="cxEr" role="alert" style="min-height:0"></div>
  <div class="stack g3"><button type="button" class="btn primary block" id="cxGo">${out?'Lançar despesa':'Lançar entrada'}</button><button type="button" class="tlink" data-a="cxRe" data-v="${cid}">Voltar</button></div></div>`,sh=>{photoWire(sh);
  sh.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{const k=b.getAttribute('data-w');if(out)S.cx.pw=k;else S.cx.how=k;sh.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
  $('#cxGo',sh).addEventListener('click',()=>{const e=cxAdd(cid,kind,parseFloat(cuVal(sh,'cxV').replace(/\./g,'').replace(',','.')),cuVal(sh,'cxD'),!!PF.cxF);if(e){$('#cxEr',sh).textContent=e;return;}closeSheet().then(()=>{softRender();toast('success',out?'Despesa lançada':'Entrada lançada','Aguardando conferência do Financeiro.');cxSheet(cid);});});});}
function cxAdd(cid,kind,v,d,hasFile){const c=CXS.find(x=>x.id===cid);if(c.st!=='ab')return 'Caixa encerrado: só consulta.';if(!(v>0))return 'Informe o valor.';if(!(d||'').trim())return kind==='out'?'Diga o que foi comprado.':'Diga de onde veio.';
 c.items.push(cxIt(kind,v,d.trim(),{off:0,st:'ag',pw:kind==='out'?S.cx.pw:'caixa',how:kind==='in'?S.cx.how:undefined,rc:kind==='out'?hasFile:false}));return null;}
function cxConfDo(cid,iid,act,why){const c=CXS.find(x=>x.id===cid),i=c.items.find(x=>x.id===iid);if((act==='dv'||act==='rc')&&!(why||'').trim())return 'Escreva o motivo.';i.st=act;if(why)i.why=why;return null;}
Object.assign(A,{
 cxOpen:v=>{const [id,back]=v.split('|');cxSheet(id,back||'');},cxRe:id=>cxSheet(id),
 cxBack:()=>{const b=S.cx.back;if(b&&b.startsWith('min:'))A.lsOpen(b.slice(4));else closeSheet();},
 cxItem:v=>{const [c,i]=v.split('|');cxItemSheet(c,i);},
 cxExp:id=>cxLaunch('out',id),cxIn:id=>cxLaunch('in',id),
 cxConf:v=>{const [cid,iid,act]=v.split('|');
  if(act==='dv'||act==='rc'){reasonSheet({title:act==='dv'?'Devolver para corrigir':'Recusar o lançamento',callout:act==='dv'?'O dono do caixa corrige e reenvia.':'O lançamento deixa de contar no caixa.',ph:'Ex.: comprovante ilegível',btn:act==='dv'?'Devolver':'Recusar',who:'quem lançou',done:act==='dv'?'Devolvido':'Recusado',run:async why=>{cxConfDo(cid,iid,act,why);await closeSheet();softRender();toast('info',act==='dv'?'Devolvido para corrigir':'Lançamento recusado');cxSheet(cid);}});return;}
  cxConfDo(cid,iid,act);closeSheet().then(()=>{softRender();toast('success',act==='pg'?'Reembolso registrado':'Lançamento aceito');cxSheet(cid);});},
 cxResend:v=>{const [cid,iid]=v.split('|'),i=CXS.find(x=>x.id===cid).items.find(x=>x.id===iid);i.st='ag';i.why='';i.rc=true;closeSheet().then(()=>{softRender();toast('success','Reenviado para conferência');cxSheet(cid);});},
 cxVerba:id=>{const c=CXS.find(x=>x.id===id);sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Pedir verba</h3><p class="callout">${esc(c.n)}. O Admin do Financeiro aprova ou recusa em Aprovações.</p></div>${field({id:'cvV',label:'Valor',ph:'0,00',im:'decimal'})}${field({id:'cvW',label:'Para quê',area:true,ph:'Ex.: material do Natal',max:200})}<div class="otpmsg" id="cvEr" role="alert" style="min-height:0"></div><div class="stack g3"><button class="btn primary block" id="cvGo">Pedir verba</button><button class="tlink" data-a="cxRe" data-v="${id}">Voltar</button></div></div>`,sh=>$('#cvGo',sh).addEventListener('click',()=>{const v=parseFloat(cuVal(sh,'cvV').replace(/\./g,'').replace(',','.'));if(!(v>0)){$('#cvEr',sh).textContent='Informe o valor.';return;}if(!cuVal(sh,'cvW')){$('#cvEr',sh).textContent='Diga para quê é a verba.';return;}c.vreq={v,why:cuVal(sh,'cvW'),off:0};closeSheet().then(()=>{softRender();toast('success','Verba pedida',cxR(v));cxSheet(id);});}));},
 cxVerbaOk:id=>{const c=CXS.find(x=>x.id===id);c.verba+=c.vreq.v;c.vreq=null;closeSheet().then(()=>{softRender();toast('success','Verba aprovada',c.n);cxSheet(id);});},
 cxVerbaNo:id=>{const c=CXS.find(x=>x.id===id);reasonSheet({title:'Recusar a verba',callout:cxR(c.vreq.v)+' · '+esc(c.vreq.why),ph:'Ex.: fora do orçamento do mês',btn:'Recusar',who:'quem pediu',done:'Recusada',run:async why=>{c.vreq=null;await closeSheet();softRender();toast('info','Verba recusada',c.n);cxSheet(id);}});}
});
/* Prestações (FIN-P-234): adiantamentos de obra e de evento, só consulta; a baixa é dada no caixa, na web */
const CX_PR=[{n:'Obra · Trocar o ar-condicionado da sala 3',who:'Bruno Carvalho',v:3000,used:1850,off:-4},{n:'Caixa da Conferência Anual',who:'Patrícia Oliveira',v:5000,used:3030,off:9},{n:'Obra · Reforma do telhado do anexo',who:'Bruno Carvalho',v:12000,used:7400,off:16},{n:'Caixa da Conferência de Missões',who:'Elisa Moura',v:600,used:600,off:-25,ok:1}];
const cxPrSit=x=>x.ok?'b':x.off<0?'v':'a',cxPrVenc=()=>CX_PR.filter(x=>cxPrSit(x)==='v').length;
function cxPrBody(){const f=S.cx.pf||'p',l=CX_PR.filter(x=>f==='b'?x.ok:f==='v'?cxPrSit(x)==='v':!x.ok).sort((a,b)=>a.off-b.off);
 return vsChips('cxPf',f,[['p','Em aberto e vencidas'],['v','Vencidas',cxPrVenc()],['b','Baixadas']])
  +(l.length?`<div class="vl">${l.map(x=>{const s=cxPrSit(x);return `<div class="vr" style="align-items:flex-start"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(x.n)}</span><span class="vs" style="white-space:normal">${esc(x.who)} · adiantado ${cxR(x.v)} · comprovado ${cxR(x.used)}</span><span class="vs">${x.ok?'Prestado':(x.off<0?'Venceu em ':'Vence em ')+agDay(cuISO(x.off))}</span></span>${vsTag(s==='v'?'danger':s==='a'?'warning':'ok',s==='v'?'Vencida':s==='a'?'Em aberto':'Baixada')}</div>`;}).join('')}</div>`:vsEmpty('Nada aqui','Nenhuma prestação nesta situação.'))
  +'<p class="vs">Só leitura. A baixa é dada no caixa, na web.</p>';}
/* Financeiro › Caixas e vendas: só leitura (Caixas com as pessoas, Vendas por estabelecimento, Prestações) */
function fnCaixas(){const t=S.cx.tab,f=S.cx.f;
 const tabs=vsChips('cxTab',t,[['cx','Caixas'],['vd','Vendas'],['pr','Prestações',cxPrVenc()||null]]);
 if(t==='pr')return tabs+cxPrBody();
 if(t==='vd')return tabs+`<div class="vl">${[['cafe','Cafeteria'],['rest','Restaurante'],['shop','Loja'],['social','Mercado Social']].map(([k,n])=>{const hoje=vsSum(VS[k].sales.filter(s=>s.day===VS_DAY)),mes=vsSum(VS[k].sales);return `<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${n}</span><span class="vs">Hoje ${vsMoney(hoje.sold)} · ${mes.count} vendas no mês</span></span><b class="vamt">${vsMoney(mes.sold)}</b></div>`;}).join('')}</div><p class="vs">Só leitura. O reconhecimento das vendas é feito na web.</p>`;
 const l=CXS.filter(c=>f==='ag'?c.wait&&c.st==='ab':f==='ab'?c.st==='ab'&&!c.wait:c.st==='en'&&(f==='ec'||cxTot(c).avail>0)),creq=CXS.filter(c=>c.creq&&c.st==='ab'),pend=CXS.flatMap(c=>c.items.filter(x=>x.st==='ag').map(x=>({c,x}))),vr=CXS.filter(c=>c.vreq);
 const grp=[['ev','Eventos'],['min','Ministérios'],['cul','Cultos'],['camp','Campanhas'],['obra','Obras']].map(([k,n])=>[n,l.filter(c=>c.type===k)]).filter(g=>g[1].length);
 const tot=l.reduce((a,c)=>a+cxTot(c).avail,0);
 return tabs+`<div class="vk"><div><b>${cxR(tot)}</b><span>Com as pessoas</span></div><div><b>${pend.length}</b><span>A conferir</span></div><div><b>${vr.length}</b><span>Verbas pedidas</span></div></div>`
  +vsChips('cxF',f,[['ab','Abertos'],['en','Encerrados com saldo'],['ec','Encerrados'],['ag','Aguardando fechamento']])
  +(creq.length?`<section class="stack g2"><p class="eb2">Pedidos de encerramento</p><div class="vl">${creq.map(c=>`<button class="vr tap" data-a="cxOpen" data-v="${c.id}|"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(c.n)}</span><span class="vs">${esc(c.creq.by)} · ${esc(c.creq.why)}</span></span></button>`).join('')}</div></section>`:'')
  +(pend.length&&can('financeiro','editar')?`<section class="stack g2"><p class="eb2">Para conferir</p><div class="vl">${pend.map(({c,x})=>`<button class="vr tap" data-a="cxItem" data-v="${c.id}|${x.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(x.d)}</span><span class="vs">${esc(c.n)} · ${x.k==='in'?'Entrada':'Saída'} ${cxR(x.v)}</span></span></button>`).join('')}</div></section>`:'')
  +(vr.length&&can('financeiro','aprovar')?`<section class="stack g2"><p class="eb2">Verbas pedidas</p><div class="vl">${vr.map(c=>`<button class="vr tap" data-a="cxOpen" data-v="${c.id}|"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(c.n)}</span><span class="vs">${cxR(c.vreq.v)} · ${esc(c.vreq.why)}</span></span></button>`).join('')}</div></section>`:'')
  +(grp.length?grp.map(([n,cs])=>`<section class="stack g2"><p class="eb2">${n} · ${cxR(cs.reduce((a,c)=>a+cxTot(c).avail,0))}</p><div class="vl">${cs.map(c=>cxRow(c,'')).join('')}</div></section>`).join(''):vsEmpty('Nenhum dinheiro com as pessoas agora',''));}
Object.assign(A,{cxPf:v=>{S.cx.pf=v;softRender();},cxPrest:()=>{S.cx.tab='pr';S.cx.pf='v';pgGoSec('financeiro','Caixas e vendas');},cxTab:v=>{S.cx.tab=v;softRender();},cxF:v=>{S.cx.f=v;softRender();},
 finRej:id=>{const r=LSD.financeiro['Aprovações'].rows.find(x=>x.id===id);reasonSheet({title:'Rejeitar',callout:esc(r.n),ph:'Ex.: falta o comprovante',btn:'Rejeitar',who:'quem enviou',done:'Rejeitado',run:async why=>{r.st='re';r.why=why;await closeSheet();softRender();toast('info','Rejeitado',r.n);}});}});
LSD.financeiro['Caixas e vendas']={custom:fnCaixas};
/* fechar o caixa que aguarda fechamento (FIN-UC-73) e decidir o pedido de encerramento (FIN-UC-57): Admin do Financeiro; precisam estar sem nada em aberto */
function cxEnd(c,adm){if(!adm||c.st!=='ab'||!(c.wait||c.creq))return '';const ag=c.items.some(x=>x.st==='ag'||x.st==='dv')||!!c.vreq,v=cxTot(c).avail;
 const head=`<p class="callout">${c.creq?'Pedido de encerramento de '+esc(c.creq.by)+': '+esc(c.creq.why)+'.':'Aguardando fechamento: '+esc(c.wait)+'.'} Sobra ${cxR(v)}.${ag?' Antes, confira e baixe o que está em aberto.':''}</p>`;
 return head+(c.creq?`<button class="btn primary md block" data-a="cxEndOk" data-v="${c.id}"${ag?' disabled':''}>Aprovar o encerramento</button><button class="btn outline md block" data-a="cxEndNo" data-v="${c.id}">Recusar o encerramento</button>`
  :`<button class="btn primary md block" data-a="cxClose" data-v="${c.id}"${ag?' disabled':''}>Fechar o caixa</button>`);}
const cxShut=(c,id)=>{c.st='en';c.creq=null;c.wait='';const v=cxTot(c).avail;if(v>0)c.items.push(cxIt('out',v,'Sobra enviada à igreja',{off:0,rc:false}));closeSheet().then(()=>{softRender();toast('success','Caixa encerrado',c.n);cxSheet(id);});};
Object.assign(A,{
 cxClose:id=>{const c=CXS.find(x=>x.id===id);vsConfirm('Fechar o caixa?',esc(c.n)+'. As subcaixas vão para o principal e a sobra de '+cxR(cxTot(c).avail)+' é enviada à igreja.','Fechar o caixa',()=>cxShut(c,id));},
 cxEndOk:id=>{const c=CXS.find(x=>x.id===id);vsConfirm('Aprovar o encerramento?',esc(c.n)+'. O caixa é encerrado e a sobra de '+cxR(cxTot(c).avail)+' vai para o destino pedido.','Aprovar',()=>cxShut(c,id));},
 cxEndNo:id=>{const c=CXS.find(x=>x.id===id);reasonSheet({title:'Recusar o encerramento',callout:esc(c.n),ph:'Ex.: ainda há despesa para lançar',btn:'Recusar',who:'quem pediu',done:'Recusado',run:async why=>{c.creq=null;await closeSheet();softRender();toast('info','Pedido recusado',c.n);cxSheet(id);}});},
 cxConc:v=>{const [cid,iid]=v.split('|'),c=CXS.find(x=>x.id===cid),i=c.items.find(x=>x.id===iid);i.st='ac';i.why='';closeSheet().then(()=>{softRender();toast('success','Receita conciliada',i.how==='Dinheiro'||!i.how?'Marcada como recebida.':'Marcada como conciliada.');cxSheet(cid);});}
});
/* cancelar conta sem baixa e verba aprovada (Tiago, 25/12/2026): também no app */
Object.assign(A,{
 finCtCan:id=>{const r=LSD.financeiro['Contas a pagar e a receber'].rows.find(x=>x.id===id);vsConfirm('Cancelar a conta?',esc(r.n)+'. Ela continua na lista como Cancelada e sai dos totais. Não dá para desfazer.','Cancelar a conta',()=>{r.st='ca';closeSheet().then(()=>{softRender();toast('info','Conta cancelada',r.n);});});},
 cxVerbaCan:id=>{const c=CXS.find(x=>x.id===id),v=c.verba;vsConfirm('Cancelar a verba aprovada?',cxR(v)+' · '+esc(c.n)+'. O disponível cai pelo valor e pode ficar negativo. Para aumentar de novo é preciso uma nova verba.','Cancelar a verba',()=>{c.verba=0;closeSheet().then(()=>{softRender();toast('info','Verba cancelada',c.n);cxSheet(id);});});}
});
/* equipamentos (PDV, totem, maquininha, Print Agent) e visitantes: o mínimo, lista e ficha, sem criar nem editar */
const eqSt={at:['ok','Ativo'],bq:['danger','Bloqueado'],of:['off','Inativo']};
const eqRow=(id,n,tipo,det,o)=>Object.assign({id,n,tipo,st:'at',reg:false,link:false,why:'',get s(){return this.tipo+' · '+det;},get d(){return [['Tipo',this.tipo],['Detalhe',det],...(this.why?[['Motivo do bloqueio',this.why]]:[])];}},o||{});
const eqBlock=r=>(r.tipo==='PDV'||r.tipo==='Print Agent')&&r.reg;
function eqExtra(r){if(!can('admin','excluir'))return '';const b=[];
 if(r.st==='bq')b.push(`<button class="btn primary md block" data-a="eqUn" data-v="${r.id}">Desbloquear</button>`);
 else if(r.st==='at'&&eqBlock(r))b.push(`<button class="btn outline md block" data-a="eqBq" data-v="${r.id}">Bloquear (perdido ou furtado)</button>`);
 if(r.st==='of')b.push(`<button class="btn primary md block" data-a="eqTg" data-v="${r.id}">Reativar</button>`);
 else if(r.tipo==='PDV'&&r.reg)b.push('<p class="callout">Desregistre o PDV (na web) antes de inativar.</p>');
 else if(r.tipo==='Maquininha'&&r.link)b.push('<p class="callout">Há PDV ou totem usando esta maquininha. Desvincule na web antes de inativar.</p>');
 else b.push(`<button class="btn danger md block" data-a="eqTg" data-v="${r.id}">Inativar</button>`);
 return `<div class="stack g3">${b.join('')}</div>`;}
LSD.admin['Equipamentos']={noun:'equipamentos',noAdd:1,ro:1,ST:eqSt,acts:[],extra:eqExtra,rows:[
 eqRow('eq1','Caixa do balcão','PDV','Cafeteria',{reg:true}),eqRow('eq2','Caixa reserva','PDV','Loja'),
 eqRow('eq3','Totem da entrada','Totem','Cafeteria'),
 eqRow('eq4','Maquininha do balcão','Maquininha','usada no PDV Caixa do balcão',{link:true}),eqRow('eq5','Maquininha avulsa','Maquininha','Secretaria'),
 eqRow('eq6','Impressão do Kids','Print Agent','Recepção do Kids',{reg:true})]};
const vstRow=(id,n,mail,st)=>({id,n,s:mail,st:st||'at',d:[['E-mail',mail],['Tipo','Visitante']]});
LSD.admin['Visitantes']={noun:'visitantes',av:1,noAdd:1,ro:1,ST:{at:['ok','Com acesso'],rv:['off','Acesso revogado']},acts:[['Revogar acesso','rv',['at'],'excluir'],['Restabelecer acesso','at',['rv'],'excluir']],
 rows:[vstRow('vs1','Larissa Campos','larissa.campos@email.com'),vstRow('vs2','Murilo Santos','murilo.santos@email.com'),vstRow('vs3','Otávio Lins','otavio.lins@email.com','rv')]};
{const a=gMod('admin');a[5]=[...a[5],'Visitantes','Equipamentos'].filter((s,i,l)=>l.indexOf(s)===i);}
const eqGet=id=>LSD.admin['Equipamentos'].rows.find(x=>x.id===id),eqDone=(r,t)=>{softRender();toast('success',t,r.n);A.lsOpen(r.id);};
Object.assign(A,{
 eqTg:id=>{const r=eqGet(id);if(r.st==='of'){r.st='at';closeSheet().then(()=>eqDone(r,'Reativado'));return;}
  vsConfirm('Inativar '+esc(r.n)+'?','O equipamento deixa de operar. O histórico continua e dá para reativar.','Inativar',()=>{r.st='of';closeSheet().then(()=>eqDone(r,'Inativado'));});},
 eqBq:id=>{const r=eqGet(id);reasonSheet({title:'Bloquear o equipamento?',callout:esc(r.n)+(r.tipo==='PDV'?'. Com internet ele deixa de vender, e a venda guardada fica retida na máquina até o desbloqueio.':'. Ele deixa de enviar etiquetas.'),ph:'Ex.: o aparelho foi furtado',btn:'Bloquear',who:'a equipe',done:'Bloqueado',run:async why=>{r.st='bq';r.why=why;await closeSheet();eqDone(r,'Bloqueado');}});},
 eqUn:id=>{const r=eqGet(id);r.st='at';r.why='';closeSheet().then(()=>eqDone(r,'Desbloqueado'));}
});
/* plano e centros de custo, e contas financeiras: o app só inativa e reativa */
{const f=gMod('financeiro'),add=['Contas financeiras','Plano e centros de custo'].filter(s=>!f[5].includes(s));f[5]=[...f[5],...add];add.forEach(s=>{APPSEC['financeiro|'+s]={noAdd:1,ro:1};});
 if(!f[5].includes('Estornos'))f[5].splice(f[5].indexOf('Aprovações')+1,0,'Estornos');}
/* estornos (FIN-ADM-08 e 09) e contas a receber de cartão e online (agrupadas por operadora e data) */
LSD.financeiro['Contas a pagar e a receber'].head=()=>'<button class="btn outline md block" data-a="finBal">Balcão em dinheiro e Pix</button><button class="btn outline md block" data-a="finCard">Cartão e cobrança online</button>';
/* o caixa da obra da Zeladoria é o mesmo caixa: gasto = despesas do caixa */
function cxWorkBox(r){if(!r._cx){const base=r.gasto||0,c=cxMk({own:r.id,type:'obra',n:'Caixa da obra',verba:r.verba,st:r.st==='co'?'en':'ab',items:base?[cxIt('out',base,'Gastos até agora',{who:r.resp||'Equipe',off:-6})]:[]});CXS.push(c);Object.defineProperty(r,'gasto',{get:()=>{const x=cxTot(c);return x.out+x.ag;},configurable:true});r._cx=c.id;}return CXS.find(x=>x.id===r._cx);}
ZW.filter(r=>r.st==='ex'||r.st==='co').forEach(cxWorkBox);
Object.defineProperty(GPEND,'financeiro',{configurable:true,enumerable:true,get:()=>[['Aprovações pendentes',LSD.financeiro['Aprovações'].rows.filter(r=>r.st==='pe').length,3],['Contas atrasadas',LSD.financeiro['Contas a pagar e a receber'].rows.filter(r=>r.st==='at').length],['Lançamentos de caixa a conferir',CXS.reduce((a,c)=>a+c.items.filter(x=>x.st==='ag').length,0)],['Verbas pedidas',CXS.filter(c=>c.vreq).length,3],['Equipamentos sem centro de custo',2],['Vendas sem centro de custo',3]].filter(x=>x[1]>0)});
