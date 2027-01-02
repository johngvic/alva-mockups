/* =========================================================
   PESSOAS › Visitantes (01/01/2027): todos os visitantes da igreja (app, Casa, Kids e projeto social), como no web.
   Origem e acesso em etiqueta. Cadastro: a partir de 12 anos telefone e e-mail são obrigatórios; abaixo disso o contato
   e a conta são os do responsável. Menor de 18 só entra com responsável. Todos os nomes começam com "ppl".
   ========================================================= */
const PPL_ORIG={App:'App',Casa:'Casa',Kids:'Kids',Projeto:'Projeto social'};
const PPL_ACC={at:['ok','Tem acesso'],cv:['warning','Ainda não entrou'],rv:['danger','Revogado']};
const PPL_REL=['Mãe','Pai','Avó ou avô','Tio ou tia','Outro responsável'];
const pplV=(id,n,orig,st,o)=>Object.assign({id,n,orig,st,em:'',ph:'',nasc:'',resp:null,onde:[],since:'set/2026'},o||{});
const PPL_VIS=[
 pplV('vs1','Larissa Campos','App','at',{em:'larissa.campos@email.com',ph:'(11) 98111-2040'}),
 pplV('vs2','Murilo Santos','App','at',{em:'murilo.santos@email.com',ph:'(11) 97322-5518'}),
 pplV('vs3','Otávio Lins','App','rv',{em:'otavio.lins@email.com',ph:'(11) 99605-7781'}),
 pplV('vs4','Sérgio Matos','Casa','cv',{em:'sergio.matos@exemplo.com',ph:'(11) 98705-1122',nasc:'1986-02-10',onde:['Casa Norte'],since:'ago/2026'}),
 pplV('vs5','Joana Matos','Casa','at',{em:'joana.matos@exemplo.com',ph:'(11) 98705-3344',nasc:'1988-07-22',onde:['Casa Norte'],since:'ago/2026'}),
 pplV('vs6','Davi Matos','Casa','',{nasc:'2018-03-05',resp:{n:'Joana Matos',rel:'Mãe'},onde:['Casa Norte'],since:'ago/2026'}),
 pplV('vs7','Bianca Santos','Kids','cv',{em:'bianca.santos@exemplo.com',ph:'(11) 98240-3306',nasc:'1991-01-27'}),
 pplV('vs8','Theo Santos','Kids','',{nasc:'2020-06-14',resp:{n:'Bianca Santos',rel:'Mãe'},onde:['Kids · Maternal']}),
 pplV('vs9','Rosa Ribeiro','Projeto','',{ph:'(11) 99120-4417',onde:['Projeto social'],since:'mar/2026'})];
const pplAcc=v=>PPL_ACC[v.st]||(v.resp?['info','Pelo responsável']:['off','Sem acesso']);
const pplAge=d=>{if(!d)return null;const n=new Date(),b=new Date(d+'T12:00:00');let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;return a;};
const pplSub=v=>v.em||(v.resp?'Contato pelo responsável: '+v.resp.n:v.ph||'Sem contato');
const pplVis=id=>PPL_VIS.find(v=>v.id===id);
S.pplV={q:'',f:'all',o:'all',rel:'Mãe',orig:'Casa'};
function pplVisRows(){const F=S.pplV,q=norm2(F.q),l=PPL_VIS.filter(v=>(F.f==='all'||v.st===F.f)&&(F.o==='all'||v.orig===F.o)&&(!q||norm2(v.n+' '+v.em+' '+v.ph).includes(q)));
 return l.length?`<div class="vl">${l.map(v=>{const a=pplAcc(v);return `<button class="vr tap" data-a="pplVisOpen" data-v="${v.id}">${pavM(v.n,lsAv[v.n.length%6])}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(v.n)}</span><span class="vs">${esc(pplSub(v))}</span></span><span class="stack" style="gap:4px;align-items:flex-end;flex:none">${vsTag('',PPL_ORIG[v.orig])}${vsTag(a[0],a[1])}</span></button>`;}).join('')}</div>`:vsEmpty('Nenhum visitante encontrado','Mude a busca ou os filtros.');}
function pplVisBody(){const F=S.pplV,n=PPL_VIS.length,by=PPL_VIS.filter(v=>F.o==='all'||v.orig===F.o),c=st=>by.filter(v=>v.st===st).length;
 return pgHead(n+' visitantes',can('pessoas','criar')?`<button class="btn primary sm" data-a="pplVisNew">${ic('plus',16,2.2)}Cadastrar</button>`:'')
  +vsSearch('pplVisQ','Buscar nome, e-mail ou telefone',F.q)
  +vsChips('pplVisF',F.f,[['all','Todos',by.length],['cv','Ainda não entrou',c('cv')],['at','Com acesso',c('at')],['rv','Revogados',c('rv')]])
  +vsChips('pplVisO',F.o,[['all','Todas as origens'],...Object.entries(PPL_ORIG)])
  +`<div id="pplVisList">${pplVisRows()}</div>`;}
phone.addEventListener('input',e=>{if(e.target.id!=='pplVisQ')return;S.pplV.q=e.target.value;const l=$('#pplVisList');if(l)l.innerHTML=pplVisRows();});
function pplVisSheet(id){const v=pplVis(id),a=pplAcc(v),age=pplAge(v.nasc),ed=can('pessoas','excluir');
 const rows=[['Origem',PPL_ORIG[v.orig]],['Cadastrado em',v.since],...(age!=null?[['Idade',age+(age===1?' ano':' anos')]]:[]),['Telefone',v.ph||'—'],['E-mail',v.em||'—'],...(v.resp?[['Responsável',v.resp.n+' ('+v.resp.rel.toLowerCase()+')']]:[]),['Onde participa',v.onde.join(', ')||'—']];
 sheet(`<div class="stack g5"><div class="row g3" style="align-items:center">${pavM(v.n,lsAv[v.n.length%6],'lg')}<div class="grow stack" style="gap:4px;min-width:0;align-items:flex-start"><h3 class="t2">${esc(v.n)}</h3>${vsTag(a[0],a[1])}</div></div>
 <div class="vl">${rows.map(([k,x])=>`<div class="vr"><span class="vs" style="min-width:104px">${k}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(x)}</span></div>`).join('')}</div>
 <div class="stack g3">${ed&&(v.st==='at'||v.st==='cv')?`<button class="btn danger md block" data-a="pplVisRevoke" data-v="${id}">Revogar acesso</button>`:''}${ed&&v.st==='rv'?`<button class="btn outline md block" data-a="pplVisRestore" data-v="${id}">Restabelecer acesso</button>`:''}<button class="btn outline md block" data-a="closeSheet">Fechar</button></div></div>`);}
/* quem já tem cadastro com este e-mail ou telefone: visitante ou membro */
const pplFind=(em,ph)=>{const e=em.toLowerCase(),d=ph.replace(/\D/g,'');return PPL_VIS.find(v=>(e&&v.em.toLowerCase()===e)||(d.length>=10&&v.ph.replace(/\D/g,'')===d))
 ||LSD.pessoas['Membros'].rows.map(m=>({n:m.n,em:m.mail,ph:m.tel,member:true})).find(m=>(e&&m.em.toLowerCase()===e)||(d.length>=10&&m.ph.replace(/\D/g,'')===d))||null;};
function pplVisSave(o){const age=pplAge(o.nasc),kid=age!=null&&age<12,minor=age!=null&&age<18,err={};
 if(!o.n)err.pplN='Informe o nome.';
 if(!o.nasc||age<0)err.pplNasc='Informe o nascimento.';
 else{
  if(!kid){if(o.ph.replace(/\D/g,'').length<10)err.pplPh='Informe o telefone.';if(!EMAIL_RE.test(o.em))err.pplEm='Informe um e-mail válido.';else if(pplFind(o.em,''))err.pplEm='Já há cadastro com este e-mail.';}
  if(minor){if(!o.rn)err.pplRn='Informe o nome do responsável.';if(o.rph.replace(/\D/g,'').length<10)err.pplRph='Informe o telefone do responsável.';if(!EMAIL_RE.test(o.rem))err.pplRem='Informe o e-mail do responsável.';else if(!kid&&o.rem.toLowerCase()===o.em.toLowerCase())err.pplRem='O responsável precisa de um e-mail diferente.';}
 }
 if(Object.keys(err).length)return err;
 let resp=null;
 if(minor){let g=pplFind(o.rem,o.rph);if(!g){g=pplV('vs'+Date.now()+'r',o.rn,o.orig,'cv',{em:o.rem,ph:o.rph,since:'hoje'});PPL_VIS.unshift(g);}resp={n:g.n,rel:o.rel};}
 PPL_VIS.unshift(pplV('vs'+Date.now(),o.n,o.orig,kid?'':'cv',{nasc:o.nasc,ph:kid?'':o.ph,em:kid?'':o.em,resp,since:'hoje'}));return null;}
function pplVisForm(){Object.assign(S.pplV,{rel:'Mãe',orig:'Casa'});
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Cadastrar visitante</h3><p class="callout">A partir de 12 anos, telefone e e-mail são obrigatórios.</p></div>
 ${field({id:'pplN',label:'Nome completo',ph:'Nome e sobrenome'})}${field({id:'pplNasc',label:'Nascimento',type:'date'})}
 <div class="stack g5" id="pplCt">${field({id:'pplPh',label:'Telefone',ph:'(11) 90000-0000',im:'tel'})}${field({id:'pplEm',label:'E-mail',type:'email',ph:'nome@email.com',hint:'Com ele a pessoa entra pelo Primeiro acesso'})}</div>
 <p class="callout" id="pplKid" style="display:none">Abaixo de 12 anos não há telefone nem e-mail próprios: a conta é a do responsável.</p>
 <div class="stack g5" id="pplResp" style="display:none"><p class="eb2">Responsável (obrigatório para menor)</p>
  ${field({id:'pplRn',label:'Nome do responsável',ph:'Nome e sobrenome'})}${field({id:'pplRph',label:'Telefone do responsável',ph:'(11) 90000-0000',im:'tel'})}${field({id:'pplRem',label:'E-mail do responsável',type:'email',ph:'nome@email.com',hint:'Quem já tem cadastro é ligado pelo e-mail ou telefone'})}
  <div class="field"><label>Parentesco</label>${vsChips('pplRel',S.pplV.rel,PPL_REL.map(x=>[x,x]))}</div></div>
 <div class="field"><label>Origem</label>${vsChips('pplOrig',S.pplV.orig,['Casa','Kids','Projeto'].map(k=>[k,PPL_ORIG[k]]))}</div>
 <div class="row g3"><button class="btn outline md grow" data-a="closeSheet">Cancelar</button><button class="btn primary md grow" id="pplVisOk">Salvar</button></div></div>`,sh=>{
  const sync=()=>{const age=pplAge(val('pplNasc')),kid=age!=null&&age<12;$('#pplCt',sh).style.display=kid?'none':'';$('#pplKid',sh).style.display=kid?'':'none';$('#pplResp',sh).style.display=age!=null&&age<18?'':'none';};
  $('#pplNasc',sh).addEventListener('change',sync);
  ['pplPh','pplRph'].forEach(id=>$('#'+id,sh).addEventListener('input',e=>{e.target.value=maskPhone(e.target.value);}));
  sh.addEventListener('input',e=>{if(e.target.id)clearErr(e.target.id);});
  $('#pplVisOk',sh).addEventListener('click',()=>{const o={n:val('pplN'),nasc:val('pplNasc'),ph:val('pplPh'),em:val('pplEm'),rn:val('pplRn'),rph:val('pplRph'),rem:val('pplRem'),rel:S.pplV.rel,orig:S.pplV.orig};
   const err=pplVisSave(o);if(err){sync();Object.entries(err).forEach(([k,m])=>setErr(k,m));return;}
   closeSheet().then(()=>{softRender();toast('success','Visitante cadastrado',o.n);});});});}
const pplPick=(act,v)=>$$('.sheet [data-a='+act+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
Object.assign(A,{
 pplVisF:v=>{S.pplV.f=v;softRender();},
 pplVisO:v=>{S.pplV.o=v;softRender();},
 pplVisOpen:id=>pplVisSheet(id),
 pplVisNew:()=>pplVisForm(),
 pplRel:v=>{S.pplV.rel=v;pplPick('pplRel',v);},
 pplOrig:v=>{S.pplV.orig=v;pplPick('pplOrig',v);},
 pplVisRevoke:id=>{const v=pplVis(id);reasonSheet({title:'Revogar o acesso?',callout:esc(v.n)+'. A conta e o e-mail são mantidos; enquanto revogado, a pessoa não entra nem cria outra conta com esse e-mail.',ph:'Ex.: uso indevido do cadastro',btn:'Revogar acesso',who:'a equipe',done:'Revogado',
  run:async why=>{v.prev=v.st;v.st='rv';v.why=why;await closeSheet();softRender();toast('success','Acesso revogado',v.n);pplVisSheet(id);}});},
 pplVisRestore:id=>{const v=pplVis(id);v.st=v.prev||'at';softRender();toast('success','Acesso restabelecido',v.n);pplVisSheet(id);}
});
LSD.pessoas['Visitantes']={noun:'visitantes',ST:{},rows:[],custom:()=>pplVisBody()};
gMod('pessoas')[5]=[...gMod('pessoas')[5],'Visitantes'];
GMENU.find(e=>e[1]==='Pessoas')[3].push(['Visitantes','pessoas',['Visitantes']]);
