/* =========================================================
   PESSOAS › Visitantes (01/01/2027): todos os visitantes da igreja (app, Casa, Kids, projeto social e balcão), como no web.
   Origem e acesso em etiqueta. Cadastro: a partir de 12 anos telefone e e-mail são obrigatórios; abaixo disso o contato
   e a conta são os do responsável. Menor de 18 só entra com responsável. O cadastro feito aqui tem origem Balcão.
   Todos os nomes começam com "ppl"; os de KIDS › Visitantes, no fim do arquivo, com "bkv".
   ========================================================= */
const PPL_ORIG={App:'App',Casa:'Casa',Kids:'Kids',Projeto:'Projeto social',Balcao:'Balcão'};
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
 pplV('vs8','Theo Santos','Kids','',{nasc:'2020-06-14',resp:{n:'Bianca Santos',rel:'Mãe'},onde:['Kids · Jardim']}),
 pplV('vs9','Rosa Ribeiro','Projeto','',{ph:'(11) 99120-4417',onde:['Projeto social'],since:'mar/2026'})];
const pplAcc=v=>PPL_ACC[v.st]||(v.resp?['info','Pelo responsável']:['off','Sem acesso']);
const pplAge=d=>{if(!d)return null;const n=new Date(),b=new Date(d+'T12:00:00');let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;return a;};
const pplSub=v=>v.em||(v.resp?'Contato pelo responsável: '+v.resp.n:v.ph||'Sem contato');
const pplVis=id=>PPL_VIS.find(v=>v.id===id);
S.pplV={q:'',f:'all',o:'all',rel:'Mãe'};
function pplVisRows(){const F=S.pplV,q=norm2(F.q),l=PPL_VIS.filter(v=>(F.f==='all'||v.st===F.f)&&(F.o==='all'||v.orig===F.o)&&(!q||norm2(v.n+' '+v.em+' '+v.ph).includes(q)));
 return l.length?`<div class="vl">${l.map(v=>{const a=pplAcc(v);return `<button class="vr tap" data-a="pplVisOpen" data-v="${v.id}">${pavM(v.n,lsAv[v.n.length%6])}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(v.n)}</span><span class="vs">${esc(pplSub(v))}</span></span><span class="stack" style="gap:4px;align-items:flex-end;flex:none">${vsTag('',PPL_ORIG[v.orig])}${vsTag(a[0],a[1])}</span></button>`;}).join('')}</div>`:vsEmpty('Nenhum visitante encontrado','Mude a busca ou os filtros.');}
function pplVisBody(){const F=S.pplV,n=PPL_VIS.length,by=PPL_VIS.filter(v=>F.o==='all'||v.orig===F.o),c=st=>by.filter(v=>v.st===st).length;
 return pgHead(n+' visitantes',vsAdd('pessoas','pplVisNew','Cadastrar visitante'))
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
 /* no Kids a idade tem de caber numa turma, e a criança que já é visitante (da Casa, por exemplo) só passa a frequentar o Kids */
 const tu=o.kids&&o.nasc?bkvTurma(o.nasc):null,ja=o.kids?PPL_VIS.find(v=>v.nasc===o.nasc&&norm2(v.n)===norm2(o.n)):null;
 if(o.kids&&!err.pplNasc&&!tu)err.pplNasc='Não há turma do Kids para '+age+' anos.';
 if(ja&&bkvNoKids(ja))err.pplN='Já está cadastrada no Kids.';
 if(Object.keys(err).length)return err;
 if(ja){ja.onde.push('Kids · '+tu.n);return null;}
 let resp=null;
 if(minor){let g=pplFind(o.rem,o.rph);if(!g){g=pplV('vs'+Date.now()+'r',o.rn,o.orig,'cv',{em:o.rem,ph:o.rph,since:'hoje'});PPL_VIS.unshift(g);}resp={n:g.n,rel:o.rel};}
 PPL_VIS.unshift(pplV('vs'+Date.now(),o.n,o.orig,kid?'':'cv',{nasc:o.nasc,ph:kid?'':o.ph,em:kid?'':o.em,resp,onde:tu?['Kids · '+tu.n]:[],since:'hoje'}));return null;}
/* k: só no Kids ({resp} vem preenchido ao adicionar um irmão) */
function pplVisForm(k){const r=k&&k.resp,g=r?bkvResp(r.n):null;S.pplV.rel=r?r.rel:'Mãe';
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${r?'Adicionar criança':'Cadastrar visitante'}</h3><p class="callout">${r?'Família de '+esc(g.n.split(' ')[0])+'.':k?'A criança e o responsável. Os irmãos entram depois, em "Adicionar criança".':'A partir de 12 anos, telefone e e-mail são obrigatórios.'}</p></div>
 ${field({id:'pplN',label:'Nome completo',ph:'Nome e sobrenome'})}${field({id:'pplNasc',label:'Nascimento',type:'date'})}
 <div class="stack g5" id="pplCt">${field({id:'pplPh',label:'Telefone',ph:'(11) 90000-0000',im:'tel'})}${field({id:'pplEm',label:'E-mail',type:'email',ph:'nome@email.com',hint:'Com ele a pessoa entra pelo Primeiro acesso'})}</div>
 <p class="callout" id="pplKid" style="display:none">Abaixo de 12 anos não há telefone nem e-mail próprios: a conta é a do responsável.</p>
 <div class="stack g5" id="pplResp" style="display:none"><p class="eb2">Responsável (obrigatório para menor)</p>
  ${field({id:'pplRn',label:'Nome do responsável',ph:'Nome e sobrenome'})}${field({id:'pplRph',label:'Telefone do responsável',ph:'(11) 90000-0000',im:'tel'})}${field({id:'pplRem',label:'E-mail do responsável',type:'email',ph:'nome@email.com',hint:'Quem já tem cadastro é ligado pelo e-mail ou telefone'})}
  <div class="field"><label>Parentesco</label>${vsChips('pplRel',S.pplV.rel,PPL_REL.map(x=>[x,x]))}</div></div>
 <div class="row g3"><button class="btn outline md grow" data-a="closeSheet">Cancelar</button><button class="btn primary md grow" id="pplVisOk">Salvar</button></div></div>`,sh=>{
  if(g){$('#pplRn',sh).value=g.n;$('#pplRph',sh).value=g.ph;$('#pplRem',sh).value=g.em;}
  const sync=()=>{const age=pplAge(val('pplNasc')),kid=age!=null&&age<12;$('#pplCt',sh).style.display=kid?'none':'';$('#pplKid',sh).style.display=kid?'':'none';$('#pplResp',sh).style.display=age!=null&&age<18?'':'none';};
  $('#pplNasc',sh).addEventListener('change',sync);
  ['pplPh','pplRph'].forEach(id=>$('#'+id,sh).addEventListener('input',e=>{e.target.value=maskPhone(e.target.value);}));
  sh.addEventListener('input',e=>{if(e.target.id)clearErr(e.target.id);});
  $('#pplVisOk',sh).addEventListener('click',()=>{const o={n:val('pplN'),nasc:val('pplNasc'),ph:val('pplPh'),em:val('pplEm'),rn:val('pplRn'),rph:val('pplRph'),rem:val('pplRem'),rel:S.pplV.rel,orig:k?'Kids':'Balcao',kids:!!k};
   const err=pplVisSave(o);if(err){sync();Object.entries(err).forEach(([k,m])=>setErr(k,m));return;}
   closeSheet().then(()=>{softRender();toast('success','Visitante cadastrado',k?o.n.split(' ')[0]+' entrou na turma '+bkvTurma(o.nasc).n:o.n);});});});}
const pplPick=(act,v)=>$$('.sheet [data-a='+act+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
Object.assign(A,{
 pplVisF:v=>{S.pplV.f=v;softRender();},
 pplVisO:v=>{S.pplV.o=v;softRender();},
 pplVisOpen:id=>pplVisSheet(id),
 pplVisNew:()=>pplVisForm(),
 pplRel:v=>{S.pplV.rel=v;pplPick('pplRel',v);},
 pplVisRevoke:id=>{const v=pplVis(id);reasonSheet({title:'Revogar o acesso?',callout:esc(v.n)+'. A conta e o e-mail são mantidos; enquanto revogado, a pessoa não entra nem cria outra conta com esse e-mail.',ph:'Ex.: uso indevido do cadastro',btn:'Revogar acesso',who:'a equipe',done:'Revogado',
  run:async why=>{v.prev=v.st;v.st='rv';v.why=why;await closeSheet();softRender();toast('success','Acesso revogado',v.n);pplVisSheet(id);}});},
 pplVisRestore:id=>{const v=pplVis(id);v.st=v.prev||'at';softRender();toast('success','Acesso restabelecido',v.n);pplVisSheet(id);}
});
LSD.pessoas['Visitantes']={noun:'visitantes',ST:{},rows:[],custom:()=>pplVisBody()};
gMod('pessoas')[5]=[...gMod('pessoas')[5],'Visitantes'];
GMENU.find(e=>e[1]==='Pessoas')[3].push(['Visitantes','pessoas',['Visitantes']]);

/* ---------- KIDS › Visitantes: as famílias que visitam o Kids, como no web. Mesmos cadastros e mesma folha de cima ---------- */
const bkvNoKids=v=>v.onde.some(x=>x.startsWith('Kids'));
const bkvTurma=d=>{const a=pplAge(d);return KID_TURMAS.find(t=>a>=t.min&&a<=t.max);};
const bkvResp=n=>PPL_VIS.find(p=>p.n===n)||LSD.pessoas['Membros'].rows.filter(m=>m.n===n).map(m=>({n:m.n,em:m.mail,ph:m.tel,member:true}))[0]||{n,em:'',ph:''};
const bkvFamilias=()=>{const f=new Map();PPL_VIS.filter(v=>v.resp&&bkvNoKids(v)).forEach(v=>{if(!f.has(v.resp.n))f.set(v.resp.n,[]);f.get(v.resp.n).push(v);});return [...f];};
S.bkvQ='';
function bkvRows(){const q=norm2(S.bkvQ),l=bkvFamilias().map(([n,kids])=>({p:bkvResp(n),kids})).filter(f=>!q||norm2([f.p.n,f.p.ph,f.p.em,...f.kids.map(k=>k.n)].join(' ')).includes(q));
 return l.length?l.map(({p,kids})=>`<section class="stack g2"><div class="vl"><div class="vr">${pavM(p.n,lsAv[p.n.length%6])}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(p.n)} <small class="vs">${esc(kids[0].resp.rel.toLowerCase())}${p.member?' · membro':''}</small></span><span class="vs" style="overflow-wrap:anywhere">${esc([p.ph,p.em].filter(Boolean).join(' · '))}</span></span></div>${kids.map(k=>{const t=bkvTurma(k.nasc),a=pplAge(k.nasc);return `<button class="vr tap" data-a="pplVisOpen" data-v="${k.id}" style="padding-left:24px">${pavM(k.n,lsAv[k.n.length%6])}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(k.n)}</span><span class="vs">${t?esc(t.n):'Sem turma'} · ${a} ${a===1?'ano':'anos'}</span></span>${ic('chevR',18)}</button>`;}).join('')}</div>${can('kids','criar')?`<button class="btn outline md block" data-a="bkvIrmao" data-v="${kids[0].id}">${ic('plus',16,2.2)}Adicionar criança</button>`:''}</section>`).join(''):vsEmpty('Nenhum visitante',q?'Nada corresponde à busca.':'Cadastre a primeira família visitante.');}
function bkvBody(){const n=bkvFamilias().length;
 return pgHead(n+(n===1?' família':' famílias'),vsAdd('kids','bkvNovo','Cadastrar visitante'))
  +vsSearch('bkvQ','Buscar responsável, criança, telefone ou e-mail',S.bkvQ)
  +`<div class="stack g5" id="bkvList">${bkvRows()}</div>`;}
phone.addEventListener('input',e=>{if(e.target.id!=='bkvQ')return;S.bkvQ=e.target.value;const l=$('#bkvList');if(l)l.innerHTML=bkvRows();});
Object.assign(A,{bkvNovo:()=>pplVisForm({}),bkvIrmao:id=>pplVisForm({resp:pplVis(id).resp})});
LSD.kids['Visitantes']={noun:'visitantes',ST:{},rows:[],custom:()=>bkvBody()};
{const m=gMod('kids');m[5]=[m[5][0],'Visitantes',...m[5].slice(1)];}
LEDE_DYN['kids|Visitantes']=()=>'Famílias que visitam o Kids e não são membros. A criança entra na turma pela idade.';
