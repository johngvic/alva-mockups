/* ---- Ajustes de 09/10/2026: Vídeos e Séries abrem pela lista, marcador de visibilidade e Cursos em cartões ---- */
const nxBaseNav=A.nav;A.nav=v=>{S.nxVideo=null;S.nxSeries=null;S.nxSeriesTab='items';S.song=null;S.aula=null;S.cttK=null;nxBaseNav(v);};
const NX_VIS_ICON={'Público':'globe','Interno':'users','Restrito':'lock'};
const nxVisKey=v=>({'Público':'pub','Interno':'int','Restrito':'res'}[v]);
const nxVisMark=(o,cls='')=>{const v=nxVis(o);return '<span class="nx-vis-c nx-v-'+nxVisKey(v)+' '+cls+'" title="Visibilidade: '+v+'" aria-label="Visibilidade: '+v+'">'+ic(NX_VIS_ICON[v],12,2)+v+'</span>';};
const NX_MARK={pgOpen:id=>PREGS.find(x=>x.id===id),mtOpen:id=>MATS.find(x=>x.id===id),nxVideoOpen:id=>NX_VIDEOS.find(x=>x.id===id),nxSeriesOpen:id=>NX_SERIES.find(x=>x.id===id),joOpen:id=>JORNS.find(x=>x.id===id),csOpen:v=>{const [j,c]=v.split('|');return [...JORNS,...CSOLO].find(x=>x.id===j)?.courses.find(x=>x.id===c);},sgEdit:id=>SONGS.find(x=>x.id===id)};
function nxDecorateMarks(){
 if(!['pregacoes','musicas','material','jornadas','cursos','videos','series'].includes(S.active))return;
 Object.entries(NX_MARK).forEach(([a,find])=>$$('[data-a="'+a+'"][data-v]').forEach(el=>{
  const row=el.classList.contains('ct-sr');if(!row&&!el.classList.contains('card'))return;
  if(el.querySelector('.nx-vis-c'))return;const o=find(el.dataset.v);if(!o)return;
  el.insertAdjacentHTML('beforeend',nxVisMark(o,row?'row':''));}));
}
let nxMarkQueued=false;new MutationObserver(()=>{if(nxMarkQueued)return;nxMarkQueued=true;queueMicrotask(()=>{nxMarkQueued=false;nxDecorateMarks();});}).observe(document.getElementById('main'),{childList:true,subtree:true});
/* Cursos: lista em cartões com progresso, no mesmo padrão de Jornadas e Séries */
csPage=function(){
 if(S.jor&&S.cur)return cuDetail();
 const all=csAll(),q=norm(S.csq),n=k=>all.filter(r=>csKind(r)===k).length;
 const l=all.filter(r=>(S.csf==='todos'||csKind(r)===S.csf)&&(!q||norm(r.c.n+' '+r.c.desc+' '+(r.j.n||'')+' '+(r.j.min||'')).includes(q)));
 const card=r=>{const k=csKind(r),ci=r.j.courses.indexOf(r.c),pr=pAvg(r.j.people.map(p=>p.prog[ci]||0)),mn=MINIS.find(m=>m.n===r.j.min),hue=k==='jor'?(r.j.h||0):(k==='min'?2:4),ico=k==='jor'?r.j.icon:k==='min'?(mn?.icon||'users'):'book',au=r.c.aulas.length;
  const link=k==='jor'?'Curso '+(ci+1)+'/'+r.j.courses.length+' · '+esc(r.j.n)+(JORNS.filter(o=>o.courses.includes(r.c)).length>1?' +'+(JORNS.filter(o=>o.courses.includes(r.c)).length-1):''):k==='min'?'Ministério de '+esc(r.j.min):'Avulso';
  const st=r.c.on?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Ativo</span>':'<span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>Inativo</span>';
  return '<article class="card ct-jc '+(r.c.on?'':'off')+'" tabindex="0" data-a="csOpen" data-v="'+r.j.id+'|'+r.c.id+'"><div class="ct-jh" style="background:'+thumbBg(hue)+'"><span class="ct-ji">'+ic(ico,22)+'</span>'+st+'</div>'
   +'<div class="ct-jb"><b>'+esc(r.c.n)+'</b><span class="ct-jm">'+au+' aula'+(au===1?'':'s')+' · '+link+'</span><p class="ct-jd">'+esc(r.c.desc)+'</p>'
   +'<footer>'+(r.j.people.length?'<span class="avs">'+r.j.people.slice(0,4).map(p=>avN(p.n)).join('')+'</span><span class="ct-jn"><b>'+(r.j.people.length+(r.j.more||0))+'</b> inscritos</span>':'<span class="soft">Sem inscritos</span>')+ring(pr,52,r.c.on?'var(--brand)':'var(--ink-muted)')+'</footer></div></article>';};
 return '<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Cursos</h1><p class="lede">Conteúdo estruturado em aulas — avulso, em jornada ou de um ministério</p></div><div class="pact">'+rpBtn('conteudo','cursos')+'<button class="btn pri" data-a="csNew">'+ic('plus',15,2.2)+'Novo curso</button></div></header>'
 +'<section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Cursos</span><span class="kv">'+all.length+'</span><span class="kd">'+all.filter(r=>r.c.on).length+' ativos</span></div><div class="k4"><span class="kl">Em jornadas</span><span class="kv">'+n('jor')+'</span><span class="kd">dentro de '+JORNS.filter(j=>j.courses.length).length+' trilhas</span></div><div class="k4"><span class="kl">De ministérios</span><span class="kv">'+n('min')+'</span><span class="kd">'+n('av')+' avulso'+(n('av')===1?'':'s')+'</span></div><div class="k4"><span class="kl">Aulas no total</span><span class="kv">'+all.reduce((a,r)=>a+r.c.aulas.length,0)+'</span><span class="kd">somando todos os cursos</span></div></section>'
 +'<div class="ct-bar rise" style="--d:2"><label class="sbox">'+ic('search',16)+'<input id="csq" placeholder="Buscar curso, jornada ou ministério" value="'+esc(S.csq)+'" autocomplete="off"></label><div class="chips ct-scope">'+[['todos','Todos',all.length],['av','Avulsos',n('av')],['jor','Em jornada',n('jor')],['min','De ministério',n('min')]].map(c=>'<button class="chipf '+(S.csf===c[0]?'on':'')+'" data-a="csF" data-v="'+c[0]+'">'+c[1]+'<small>'+c[2]+'</small></button>').join('')+visChips('csV',S.csv,v=>all.filter(r=>ctVis(r.j)===v).length)+'</div></div>'
 +(l.length?'<div class="ct-jg rise" style="--d:3">'+l.map(card).join('')+'<button class="cm-badd" data-a="csNew" style="min-height:300px"><span>'+ic('plus',20,2)+'</span><b>Novo curso</b><small>Avulso, em jornada ou de um ministério</small></button></div>':'<section class="card mempty rise"><p>Nenhum curso aqui.</p><span>Nada corresponde a esse filtro.</span></section>');
};
/* ---- Encontros de Casas e de Acompanhamento no padrão do Discipulado: Agendados e Realizados, data à esquerda, ações à direita ---- */
const nxEncWhen=d=>{const n=inDays(d);return n===0?'hoje':n>0?'em '+n+' dia'+(n===1?'':'s'):'há '+(-n)+' dia'+(n===-1?'':'s');};
const nxEncTime=(a,b)=>a?String(a).replace(':00','h')+(b?'–'+String(b).replace(':00','h'):''):'';
const nxEncDate=d=>'<span class="ed"><b>'+fmtD(d).split(' ')[0]+'</b><span>'+fmtD(d).split(' ')[1]+'</span></span>';
const nxEncEmpty=(btns)=>'<section class="card pc"><div class="eempty"><span class="eei">'+ic('calendar',22)+'</span><p>Nenhum encontro ainda.</p><span class="who">Agende o próximo ou registre um encontro que já aconteceu.</span><div class="row2" style="justify-content:center">'+btns+'</div></div></section>';
const nxEncList=(label,items)=>items.length?'<p class="eh">'+label+'</p><ol class="elist">'+items.join('')+'</ol>':'';
function nxHouseEncounters(c){
 const all=c.meets.slice(),sched=all.filter(m=>!m.done&&!m.cancelled).sort((a,b)=>(a.d+(a.start||'')).localeCompare(b.d+(b.start||''))),done=all.filter(m=>m.done&&!m.cancelled).sort((a,b)=>a.d<b.d?1:-1),canc=all.filter(m=>m.cancelled).sort((a,b)=>a.d<b.d?1:-1);
 const btns='<button class="btn sec" data-a="nxHouseRegNew">Registrar encontro</button><button class="btn pri" data-a="nxHouseSchedule">Agendar encontro</button>';
 if(!all.length)return nxEncEmpty(btns);
 const item=(m,kind)=>{const pend=!m.scheduled&&!m.done,n=c.ppl.filter(p=>m.pres&&m.pres[p.id]).length;
  const title=kind==='done'?'<button class="lnk record-title" data-a="hViewMeet" data-v="'+m.id+'">'+esc(m.desc||'Encontro realizado')+'</button>':kind==='canc'?esc(m.desc||'Encontro cancelado'):(m.desc?esc(m.desc):(m.mode==='Remoto'?'Encontro remoto':'Encontro presencial'));
  const meta=[wd(m.d),nxEncTime(m.start,m.end),m.mode,(m.mode==='Presencial'&&m.where?esc(m.where):''),kind==='sched'?(pend?'chamada pendente':nxEncWhen(m.d)):kind==='done'?'presença '+n+'/'+c.ppl.length:'cancelado',kind==='done'?psoVisNoEnc(m):'',m.series&&kind==='sched'?'repete':'',m.mat?esc(m.mat):''].filter(Boolean).join(' · ');
  let act='';
  if(kind==='sched'){ if(pend)act='<button class="btn pri sm" data-a="hCall" data-v="'+m.id+'">Chamada</button><button class="ibtn sm" data-a="nxHouseCancel" data-v="'+m.id+'" aria-label="Cancelar encontro" title="Cancelar encontro">'+ic('x',14)+'</button>';
   else act=(m.mode==='Remoto'&&m.url?'<button class="btn sec sm" data-a="copy" data-v="'+esc(m.url)+'">Copiar link</button>':'')+'<button class="ibtn sm" data-a="nxHouseSchedule" data-v="'+m.id+'" aria-label="Editar encontro" title="Editar encontro">'+ic('pen',14)+'</button><button class="btn pri sm" data-a="nxHouseRegister" data-v="'+m.id+'">Registrar</button><button class="ibtn sm" data-a="nxHouseCancel" data-v="'+m.id+'" aria-label="Cancelar encontro" title="Cancelar encontro">'+ic('x',14)+'</button>'; }
  else if(kind==='done')act='';
  return '<li class="'+(kind==='canc'?'cancel':kind)+'">'+nxEncDate(m.d)+'<div class="eb2"><div class="et"><div><b>'+title+'</b><span class="who">'+meta+'</span></div><div class="ea">'+act+'</div></div></div></li>';};
 return '<section class="card pc"><div class="sh"><h2>Encontros</h2><div class="row2"><button class="btn sec sm" data-a="nxHouseRegNew">Registrar</button><button class="btn pri sm" data-a="nxHouseSchedule">Agendar</button></div></div>'
  +nxEncList('Agendados',sched.map(m=>item(m,'sched')))+nxEncList('Realizados',done.map(m=>item(m,'done')))+nxEncList('Cancelados',canc.map(m=>item(m,'canc')))+'</section>';
}
hEnc=nxHouseEncounters;hGeral=nxOldHGeral;
Object.assign(A,{nxHouseRegNew:()=>{S.ctab='enc';S.chamada='new';S.chNew=null;render();window.scrollTo({top:0});}});
/* Acompanhamento pastoral: mesmo padrão */
careMeetings=function(c){
 careInit(c);
 const sched=c.sched.map((m,i)=>({m,i})).sort((a,b)=>(a.m.d+(a.m.t||'')).localeCompare(b.m.d+(b.m.t||''))),done=c.meets.slice().sort((a,b)=>a.d<b.d?1:-1),canc=c.cancelled.slice().sort((a,b)=>a.d<b.d?1:-1);
 const btns='<button class="btn sec" data-a="cReg" data-v="'+c.id+'">Registrar encontro</button><button class="btn pri" data-a="cSched" data-v="'+c.id+'">Agendar encontro</button>';
 if(!sched.length&&!done.length&&!canc.length)return nxEncEmpty(btns);
 const li=(kind,m,title,meta,act,extra)=>'<li class="'+kind+'">'+nxEncDate(m.d)+'<div class="eb2"><div class="et"><div><b>'+title+'</b><span class="who">'+meta+'</span></div><div class="ea">'+(act||'')+'</div></div>'+(extra||'')+'</div></li>';
 const sItems=sched.map(({m,i})=>li('sched',m,m.mode==='Remoto'?'Encontro remoto':'Encontro '+esc((m.mode||'pastoral').toLowerCase()),[wd(m.d),nxEncTime(m.t),m.mode,m.where?esc(m.where):'',nxEncWhen(m.d)].filter(Boolean).join(' · '),(m.link?'<button class="btn sec sm" data-a="copy" data-v="'+esc(m.link)+'">Copiar link</button>':'')+'<button class="ibtn sm" data-a="cEdit" data-v="'+c.id+'|'+i+'" aria-label="Editar encontro" title="Editar encontro">'+ic('pen',14)+'</button><button class="btn pri sm" data-a="cDone" data-v="'+c.id+'|'+i+'">Concluir</button><button class="ibtn sm" data-a="cUnsched" data-v="'+c.id+'|'+i+'" aria-label="Cancelar encontro" title="Cancelar encontro">'+ic('x',14)+'</button>'));
 const dItems=done.map(m=>li('done',m,'<button class="lnk record-title" data-a="careMeet" data-v="'+m.rid+'">'+esc(m.t||'Encontro realizado')+'</button>',[wd(m.d),nxEncTime(m.time),m.mode||'Pastoral'].filter(Boolean).join(' · '),'',m.result?'<p class="who" style="margin:6px 0 0">Resultado: '+esc(m.result)+'</p>':''));
 const cItems=canc.map(m=>li('cancel',m,'<button class="lnk record-title" data-a="careMeet" data-v="'+m.rid+'">Encontro cancelado</button>',[wd(m.d),nxEncTime(m.t),m.mode].filter(Boolean).join(' · '),'',m.reason?'<p class="who" style="margin:6px 0 0">Motivo: '+esc(m.reason)+'</p>':''));
 return '<section class="card pc"><div class="sh"><h2>Encontros</h2><div class="row2"><button class="btn sec sm" data-a="cReg" data-v="'+c.id+'">Registrar</button><button class="btn pri sm" data-a="cSched" data-v="'+c.id+'">Agendar</button></div></div>'+nxEncList('Agendados',sItems)+nxEncList('Realizados',dItems)+nxEncList('Cancelados',cItems)+'</section>';
};

/* ---- Tenant: Organização → Redes → Igrejas, e encontros do supervisor (rede de casa e rede de igrejas) ---- */
const NX_PL={Rede:'Redes',Regional:'Regionais','Região':'Regiões',Bloco:'Blocos',Campo:'Campos'};
const NX_LABELS=Object.keys(NX_PL);
const NL=()=>{const l=ORG.label,m=l==='Bloco'||l==='Campo',p=NX_PL[l]||l+'s';return {s:l,p,lo:l.toLowerCase(),plo:p.toLowerCase(),nova:m?'Novo':'Nova',da:m?'do':'da',art:m?'o':'a',um:m?'um':'uma',outra:m?'outro':'outra'};};
const NX_COUNTRIES={
 BR:{n:'Brasil',cur:'real (BRL)',div:'Estado',subs:[['AC','Acre'],['AL','Alagoas'],['AP','Amapá'],['AM','Amazonas'],['BA','Bahia'],['CE','Ceará'],['DF','Distrito Federal'],['ES','Espírito Santo'],['GO','Goiás'],['MA','Maranhão'],['MT','Mato Grosso'],['MS','Mato Grosso do Sul'],['MG','Minas Gerais'],['PA','Pará'],['PB','Paraíba'],['PR','Paraná'],['PE','Pernambuco'],['PI','Piauí'],['RJ','Rio de Janeiro'],['RN','Rio Grande do Norte'],['RS','Rio Grande do Sul'],['RO','Rondônia'],['RR','Roraima'],['SC','Santa Catarina'],['SP','São Paulo'],['SE','Sergipe'],['TO','Tocantins']]},
 AR:{n:'Argentina',cur:'peso argentino (ARS)',div:'Província',subs:[['C','Ciudad Autónoma de Buenos Aires'],['B','Buenos Aires'],['K','Catamarca'],['H','Chaco'],['U','Chubut'],['X','Córdoba'],['W','Corrientes'],['E','Entre Ríos'],['P','Formosa'],['Y','Jujuy'],['L','La Pampa'],['F','La Rioja'],['M','Mendoza'],['N','Misiones'],['Q','Neuquén'],['R','Río Negro'],['A','Salta'],['J','San Juan'],['D','San Luis'],['Z','Santa Cruz'],['S','Santa Fe'],['G','Santiago del Estero'],['V','Tierra del Fuego'],['T','Tucumán']]},
 CL:{n:'Chile',cur:'peso chileno (CLP)',div:'Região',subs:[['AP','Arica y Parinacota'],['TA','Tarapacá'],['AN','Antofagasta'],['AT','Atacama'],['CO','Coquimbo'],['VS','Valparaíso'],['RM','Metropolitana de Santiago'],['LI','O’Higgins'],['ML','Maule'],['NB','Ñuble'],['BI','Biobío'],['AR','La Araucanía'],['LR','Los Ríos'],['LL','Los Lagos'],['AI','Aysén'],['MA','Magallanes']]}
};
const nxSubOpts=(country,cur)=>'<option value="">Selecione</option>'+NX_COUNTRIES[country].subs.map(([c,n])=>'<option value="'+c+'"'+(c===cur?' selected':'')+'>'+esc(n)+'</option>').join('');
/* Configuração regional que o país sugere ao criar a igreja (B3, 11/11/2026): moeda, idioma e fuso, editáveis na criação. Vem do domínio catalogs. */
const NX_CFG={BR:{cur:'BRL',lang:'pt-BR',tz:[['America/Sao_Paulo','São Paulo (Brasília)'],['America/Manaus','Manaus'],['America/Belem','Belém'],['America/Fortaleza','Fortaleza'],['America/Cuiaba','Cuiabá'],['America/Rio_Branco','Rio Branco']]},AR:{cur:'ARS',lang:'es',tz:[['America/Argentina/Buenos_Aires','Buenos Aires'],['America/Argentina/Cordoba','Córdoba'],['America/Argentina/Mendoza','Mendoza']]},CL:{cur:'CLP',lang:'es',tz:[['America/Santiago','Santiago'],['America/Punta_Arenas','Punta Arenas'],['Pacific/Easter','Ilha de Páscoa']]}};
const NX_CURS=[['BRL','Real (BRL)'],['ARS','Peso argentino (ARS)'],['CLP','Peso chileno (CLP)'],['USD','Dólar americano (USD)'],['EUR','Euro (EUR)']];
const NX_LANGS=[['pt-BR','Português (Brasil)'],['es','Español'],['en','English']];
const nxOpts=(list,cur)=>list.map(([v,t])=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+esc(t)+'</option>').join('');
/* Moeda (12/11/2026): vem do cadastro do país, nunca se escolhe no formulário. Mostra só o texto (nome, código e casas decimais); o valor segue num campo oculto. */
const nxCurTxt=code=>{const m=(typeof CTL_CUR!=='undefined'&&CTL_CUR.find(x=>x.c===code))||null,n=m?m.n:(NX_CURS.find(x=>x[0]===code)||[0,code])[1];return n+' ('+code+')'+(m?', '+m.d+(m.d===1?' casa decimal':' casas decimais'):'');};
const nxCurFld=(name,code)=>'<div class="fld wide"><span class="fl">Moeda <small>vem do país</small></span><span data-curtxt style="font:500 14px/1.4 var(--font-text);color:var(--ink)">'+esc(nxCurTxt(code))+'</span><input type="hidden" name="'+name+'" value="'+code+'"></div>';
const nxRegion=(co,v)=>{const c=NX_CFG[co];v=v||{};return nxCurFld('cur',c.cur)+'<label class="fld"><span class="fl">Idioma</span><span class="selw"><select name="lang">'+nxOpts(NX_LANGS,v.lang||c.lang)+'</select>'+ic('updown',14)+'</span></label><label class="fld wide"><span class="fl">Fuso horário</span><span class="selw"><select name="tz">'+nxOpts(c.tz,v.tz||c.tz[0][0])+'</select>'+ic('updown',14)+'</span></label>';};
const nxRegionSync=(f,co)=>{const c=NX_CFG[co];f.elements.cur.value=c.cur;f.elements.lang.value=c.lang;f.elements.tz.innerHTML=nxOpts(c.tz,c.tz[0][0]);};
/* ---- Referência regional da organização (12/11/2026): país, moeda, idioma e fuso definidos na criação da organização; as igrejas novas
 * nascem com esses dados e podem mudar. Moeda e país da igreja não mudam depois de criada. ---- */
const nxCountrySel=(name,cur)=>'<label class="fld"><span class="fl">País</span><span class="selw"><select name="'+name+'">'+Object.entries(NX_COUNTRIES).map(([k,c])=>'<option value="'+k+'"'+(k===cur?' selected':'')+'>'+c.n+'</option>').join('')+'</select>'+ic('updown',14)+'</span></label>';
const nxRegionP=(p,co,v)=>{const c=NX_CFG[co];v=v||{};return nxCurFld(p+'cur',c.cur)+'<label class="fld"><span class="fl">Idioma</span><span class="selw"><select name="'+p+'lang">'+nxOpts(NX_LANGS,v.lang||c.lang)+'</select>'+ic('updown',14)+'</span></label><label class="fld wide"><span class="fl">Fuso horário</span><span class="selw"><select name="'+p+'tz">'+nxOpts(c.tz,v.tz||c.tz[0][0])+'</select>'+ic('updown',14)+'</span></label>';};
const nxOrgRegional=()=>'Referência regional: '+NX_COUNTRIES[ORG.co].n+' · '+(NX_CURS.find(x=>x[0]===ORG.cur)||[0,ORG.cur])[1]+' · '+(NX_LANGS.find(x=>x[0]===ORG.lang)||[0,ORG.lang])[1]+' · '+ORG.tz+'. As igrejas novas nascem com esses dados e podem mudar.';

/* ---- Nova igreja em três passos (12/11/2026): 1 Igreja (nome e rede opcional) · 2 Endereço · 3 Configurações regionais (pré-preenchidas
 * pela organização e editáveis; moeda e país não mudam depois de criada a igreja). ---- */
const GNW_STEPS=['Igreja','Endereço','Configurações regionais'];
const GNW_ASK=['Nome e rede','Onde a igreja fica','Moeda, idioma e fuso'];
function gnwStart(v){S.gnw={step:0,d:{n:'',r:NETS.some(n=>n.id===v)?v:'',co:ORG.co,sub:'',city:'',district:'',cep:'',street:'',num:'',comp:'',cur:ORG.cur,lang:ORG.lang,tz:ORG.tz}};gnwShow();}
function gnwBody(){const w=S.gnw,d=w.d,L=NL();
 if(w.step===0)return fIn('n','Nome da igreja',d.n,{wide:1,ph:'Ex.: Alva Santos'})
  +(NETS.length?'<label class="fld wide"><span class="fl">'+L.s+' <small>opcional</small></span><span class="selw"><select name="r"><option value="">Sem '+L.lo+'</option>'+NETS.map(n=>'<option value="'+n.id+'"'+(n.id===d.r?' selected':'')+'>'+esc(n.n)+'</option>').join('')+'</select>'+ic('updown',14)+'</span></label>':'');
 if(w.step===1)return nxCountrySel('co',d.co)
  +'<label class="fld"><span class="fl">'+NX_COUNTRIES[d.co].div+'</span><span class="selw"><select name="sub">'+nxSubOpts(d.co,d.sub)+'</select>'+ic('updown',14)+'</span><span class="err"></span></label>'
  +fIn('city','Cidade',d.city,{wide:1})+fIn('district','Bairro ou distrito',d.district,{opt:1})+fIn('cep','Código postal',d.cep,{opt:1,hint:'Texto livre.'})
  +fIn('street','Rua',d.street,{wide:1,opt:1})+fIn('num','Número',d.num,{opt:1})+fIn('comp','Complemento',d.comp,{opt:1});
 return '<p class="hint wide" style="margin:0">Estes dados vêm da organização ('+NX_COUNTRIES[ORG.co].n+', '+ORG.cur+'). A moeda vem do país; ela e o país não mudam depois de criada a igreja. Idioma e fuso podem mudar.</p>'+nxRegionP('',d.co,d);}
function gnwSave(f){const d=S.gnw.d;[...f.elements].forEach(el=>{if(el.name&&el.name in d)d[el.name]=String(el.value).trim();});}
function gnwCheck(f){const d=S.gnw.d,st=S.gnw.step;let first=null;const bad=(n,m)=>{const el=fBad(f,n,m);first=first||el;};
 if(st===0){if(!d.n)bad('n','Dê um nome à igreja');else if(IGREJAS.some(g=>norm(g.n)===norm(d.n)))bad('n','Já existe uma igreja com esse nome');}
 if(st===1){if(!d.sub)bad('sub','Escolha '+NX_COUNTRIES[d.co].div.toLowerCase());if(!d.city)bad('city','Informe a cidade');}
 return first;}
function gnwShow(){const w=S.gnw,last=w.step===2;
 const stepper='<div class="evs-steps">'+GNW_STEPS.map((t,i)=>'<button type="button" class="evs-st '+(i<w.step?'done':'')+' '+(i===w.step?'on':'')+'" '+(i<w.step?'data-gs="'+i+'"':i>w.step?'disabled':'')+'><span>'+(i<w.step?ic('check',11,3):i+1)+'</span><em>'+t+'</em></button>').join('<i class="evs-ln"></i>')+'</div>';
 openDlg(dlgHead('Nova igreja',GNW_ASK[w.step])+stepper+'<form id="gnwF" class="fgrid" novalidate>'+gnwBody()+'<div class="dfoot evs-foot wide">'+(w.step>0?'<button type="button" class="btn sec" id="gnwBack">'+ic('chevL',14,2)+'Voltar</button>':'<button type="button" class="btn sec" data-a="closeDlg">Cancelar</button>')+'<button type="submit" class="btn pri">'+(last?'Criar igreja':'Continuar'+ic('arrowR',14,2))+'</button></div></form>','evs');
 const f=$('#gnwF');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
 document.querySelectorAll('[data-gs]').forEach(b=>b.addEventListener('click',()=>{gnwSave(f);S.gnw.step=+b.dataset.gs;gnwShow();}));
 if(w.step===1)f.elements.co.addEventListener('change',()=>{gnwSave(f);const d=S.gnw.d,c=NX_CFG[d.co],org=d.co===ORG.co;d.sub='';d.cur=c.cur;d.lang=org?ORG.lang:c.lang;d.tz=org?ORG.tz:c.tz[0][0];gnwShow();});
 const bk=$('#gnwBack');if(bk)bk.addEventListener('click',()=>{gnwSave(f);S.gnw.step--;gnwShow();});
 f.addEventListener('submit',e=>{e.preventDefault();gnwSave(f);const bad=gnwCheck(f);if(bad){bad.focus();return;}if(!last){S.gnw.step++;gnwShow();return;}gnwDone();});
 setTimeout(()=>{const i=f.querySelector('input');if(i)i.focus();},80);}
function gnwDone(){const d=S.gnw.d,id='g'+Date.now();S.gnw=null;{const nn=NETS.find(x=>x.id===d.r);if(nn){netLogOf(nn);netLog(nn,'Igreja vinculada',d.n,'church','brand','Igreja');}}IGREJAS.push({id,n:d.n,rede:d.r,lead:''});
 CHP[id]={tagline:'',story:'',founded:'',stats:false,values:[],social:[],live:'',hours:'',wa:'',phone:'',email:'',street:d.street,num:d.num,comp:d.comp,district:d.district,city:d.city,sub:d.sub,country:d.co,cep:d.cep,requests:[],services:[],cur:d.cur,lang:d.lang,tz:d.tz};
 CHP_MEM[id]=0;CHP_CASAS[id]=0;closeDlg();admRe();toast(d.n+' criada');}
function chpPlace(c){const co=c.country||'BR',s=NX_COUNTRIES[co].subs.find(x=>x[0]===c.sub),sub=c.sub?(co==='BR'?c.sub:(s?s[1]:c.sub)):'';return [c.city,sub].filter(Boolean).join(', ');}
const netMain=()=>NETS.find(n=>n.main)||NETS[0];
const netChurches=n=>IGREJAS.filter(g=>g.rede===n.id);
const NX_MODES=['Presencial','Remoto'];
const nxLeadersPool=()=>MEMBERS.filter(m=>m.tit).map(m=>m.n);

/* ---- Encontros do supervisor com os líderes (mesmo padrão dos encontros de uma casa) ---- */
let _seId=0;
const seM=(dd,start,mode,o={})=>({id:'se'+(++_seId),d:addDays(dd),start,mode,where:o.where||'',url:o.url||'',topic:o.topic||'',pres:o.pres||{},notes:o.notes||'',done:!!o.done,cancelled:!!o.cancelled});
const SE_O=(k,id)=>k==='min'?MINIS.find(m=>m.id===id):k==='net'?NETS.find(n=>n.id===id):REDES.find(r=>r.id===id);
const seLeaders=(k,o)=>k==='min'?mnLeaders(o):k==='net'?netChurches(o).map(g=>g.lead).filter(Boolean):o.casas.map(hById).filter(Boolean).map(c=>c.leader);
const seKey=(k,o,m)=>k+'|'+o.id+(m?'|'+m.id:'');
function seEncounters(k,o,leaders){
 const all=o.meets,by=(a,b)=>(a.d+(a.start||'')).localeCompare(b.d+(b.start||'')),sched=all.filter(m=>!m.done&&!m.cancelled).sort(by),done=all.filter(m=>m.done&&!m.cancelled).sort((a,b)=>by(b,a)),canc=all.filter(m=>m.cancelled).sort((a,b)=>by(b,a));
 const btns='<button class="btn sec" data-a="seReg" data-v="'+seKey(k,o)+'">Registrar encontro</button><button class="btn pri" data-a="seSched" data-v="'+seKey(k,o)+'">Agendar encontro</button>';
 if(!all.length)return nxEncEmpty(btns);
 const item=(m,kind)=>{const key=seKey(k,o,m),n=leaders.filter(x=>m.pres&&m.pres[x]).length;
  const title=kind==='done'?'<button class="lnk record-title" data-a="seView" data-v="'+key+'">'+esc(m.topic||'Encontro realizado')+'</button>':esc(m.topic||(kind==='canc'?'Encontro cancelado':'Encontro com os líderes'));
  const meta=[wd(m.d),nxEncTime(m.start),m.mode,m.mode==='Presencial'&&m.where?esc(m.where):'',kind==='sched'?nxEncWhen(m.d):kind==='done'?'presença '+n+'/'+leaders.length:'cancelado'].filter(Boolean).join(' · ');
  let act='';
  if(kind==='sched')act=(m.mode==='Remoto'&&m.url?'<button class="btn sec sm" data-a="copy" data-v="'+esc(m.url)+'">Copiar link</button>':'')+'<button class="ibtn sm" data-a="seSched" data-v="'+key+'" aria-label="Editar encontro" title="Editar encontro">'+ic('pen',14)+'</button><button class="btn pri sm" data-a="seCall" data-v="'+key+'">Registrar</button><button class="ibtn sm" data-a="seCancel" data-v="'+key+'" aria-label="Cancelar encontro" title="Cancelar encontro">'+ic('x',14)+'</button>';
  else act='';
  return '<li class="'+(kind==='canc'?'cancel':kind)+'">'+nxEncDate(m.d)+'<div class="eb2"><div class="et"><div><b>'+title+'</b><span class="who">'+meta+'</span></div><div class="ea">'+act+'</div></div></div></li>';};
 return '<section class="card pc"><div class="sh"><h2>Encontros</h2><div class="row2"><button class="btn sec sm" data-a="seReg" data-v="'+seKey(k,o)+'">Registrar</button><button class="btn pri sm" data-a="seSched" data-v="'+seKey(k,o)+'">Agendar</button></div></div>'
  +nxEncList('Agendados',sched.map(m=>item(m,'sched')))+nxEncList('Realizados',done.map(m=>item(m,'done')))+nxEncList('Cancelados',canc.map(m=>item(m,'canc')))+'</section>';
}
function seDetail(){
 const k=S.seK,o=SE_O(k,S.seId);if(!o){S.seK=null;S.seId=null;return k==='net'?multiList():redesList();}
 const isNet=k==='net',leaders=seLeaders(k,o),done=o.meets.filter(m=>m.done&&!m.cancelled),sched=o.meets.filter(m=>!m.done&&!m.cancelled);
 const avg=done.length&&leaders.length?Math.round(done.reduce((a,m)=>a+leaders.filter(n=>m.pres&&m.pres[n]).length,0)/(done.length*leaders.length)*100):0;
 const who=isNet?(leaders.length===1?'líder de igreja':'líderes de igreja'):(leaders.length===1?'líder de casa':'líderes de casa');
 return '<nav class="crumb rise" aria-label="Você está em"><span class="soft">'+(isNet?'Organização':'Comunidade')+'</span>'+ic('chevR',13,2)+'<button class="lnk back" data-a="seBack">'+(isNet?NL().p:'Redes de casa')+'</button>'+ic('chevR',13,2)+'<span>'+esc(o.n)+'</span></nav>'
  +'<header class="ph rise"><div><p class="eb">Encontros do supervisor</p><h1>'+esc(o.n)+'</h1><p class="lede">'+(o.sup?'Supervisor: '+esc(o.sup):'Sem supervisor definido')+' · '+leaders.length+' '+who+'</p></div></header>'
  +'<section class="card kpis4 k3 rise" style="--d:1"><div class="k4"><span class="kl">Realizados</span><span class="kv">'+done.length+'</span><span class="kd">encontros com os líderes</span></div><div class="k4"><span class="kl">Agendados</span><span class="kv">'+sched.length+'</span><span class="kd">'+(sched.length?'próximo em '+fmtD(sched.slice().sort((a,b)=>a.d.localeCompare(b.d))[0].d):'nenhum marcado')+'</span></div><div class="k4"><span class="kl">Presença média</span><span class="kv">'+(done.length?avg+'%':'—')+'</span><span class="kd">dos líderes nos encontros</span></div></section>'
  +'<section class="card pc rise" style="--d:2"><div class="sh"><h2>Líderes convocados</h2></div>'+(leaders.length?'<div class="kmem">'+leaders.map((n,i)=>'<span class="kmc">'+pav(n,TONES[i%6])+''+esc(n)+'</span>').join('')+'</div>':'<p class="who">'+(isNet?'Nenhuma igreja nesta rede ainda.':'Nenhuma casa vinculada a esta rede ainda.')+'</p>')+'</section>'
  +'<div class="rise" style="--d:3">'+seEncounters(k,o,leaders)+'</div>';
}
function seForm(k,oid,mid){
 const o=SE_O(k,oid),m=mid&&o.meets.find(x=>x.id===mid);
 nxSchedDlg({id:'seF',title:m?'Editar encontro':'Agendar encontro',sub:esc(o.n)+'. Reunião do supervisor com os líderes.',vals:m?{d:m.d,start:m.start,mode:m.mode,where:m.where,url:m.url}:null,linkReq:true,noPast:!m,submit:m?'Salvar':'Agendar',wherePh:'Ex.: Sala 3 da igreja sede',
  onSubmit:q=>{if(m)Object.assign(m,q);else{const x=seM(0,'','',{});Object.assign(x,q);o.meets.push(x);}closeDlg();admRe();toast(m?'Encontro atualizado':'Encontro agendado para '+fmtD(q.d));}});
}
function seCallDlg(k,oid,mid){
 const o=SE_O(k,oid),m=mid&&o.meets.find(x=>x.id===mid),leaders=seLeaders(k,o),t=TODAY.toISOString().slice(0,10);
 openDlg(dlgHead('Registrar encontro',esc(o.n)+(m?' · '+fmtD(m.d):'. Para um encontro que já aconteceu e não foi agendado.'))+'<form id="seC" class="fgrid one" novalidate>'
  +(m?'':'<label class="fld"><span class="fl">Data</span><input type="date" name="d" value="'+t+'" max="'+t+'"><span class="err"></span></label>')
  +'<div class="fld"><span class="fl">Quem participou</span><div class="cpick">'+(leaders.length?leaders.map((n,i)=>'<label><input type="checkbox" name="p" value="'+esc(n)+'"'+(m&&m.pres&&m.pres[n]?' checked':'')+'>'+pav(n,TONES[i%6])+'<span><b>'+esc(n)+'</b></span><i class="cb">'+ic('check',12,2.8)+'</i></label>').join(''):'<p class="who">Ainda não há líderes vinculados.</p>')+'</div></div>'
  +'<label class="fld"><span class="fl">O que foi tratado <small>opcional</small></span><textarea class="ta" name="notes" rows="3" maxlength="500" placeholder="Resumo do encontro">'+esc(m?m.notes:'')+'</textarea></label>'
  +'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Salvar encontro</button></div></form>');
 const f=$('#seC');f.onsubmit=e=>{e.preventDefault();const pres={};leaders.forEach(n=>{pres[n]=false;});$$('[name=p]:checked',f).forEach(i=>{pres[i.value]=true;});const notes=f.elements.notes.value.trim();
  if(m){m.done=true;m.pres=pres;m.notes=notes;}else{const d=f.elements.d.value;if(!d){const fl=f.elements.d.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent='Escolha a data';return;}const x=seM(0,'','',{});x.d=d;x.done=true;x.pres=pres;x.notes=notes;o.meets.push(x);}
  closeDlg();admRe();toast('Encontro registrado');};
}
const SE_PARSE=v=>{const [k,oid,mid]=v.split('|');return {k,oid,mid,o:SE_O(k,oid),m:mid?SE_O(k,oid).meets.find(x=>x.id===mid):null};};
const SEA={
 seOpen:v=>{const [k,id]=v.split('|');S.seK=k;S.seId=id;S.chp=null;render();window.scrollTo({top:0});},
 seBack:()=>{S.seK=null;S.seId=null;render();window.scrollTo({top:0});},
 seSched:v=>{const {k,oid,mid}=SE_PARSE(v);seForm(k,oid,mid);},
 seReg:v=>{const {k,oid}=SE_PARSE(v);seCallDlg(k,oid,null);},
 seCall:v=>{const {k,oid,mid}=SE_PARSE(v);seCallDlg(k,oid,mid);},
 seRenew:v=>{const i=v.lastIndexOf('|'),{k,oid}=SE_PARSE(v.slice(0,i));seForm(k,oid,null,v.slice(i+1));},
 seCancel:v=>{const {o,m}=SE_PARSE(v);
  if(m.ser){const fl=o.meets.filter(x=>x.ser===m.ser&&!x.done&&!x.cancelled&&x.d>m.d);if(fl.length)return qdScope({title:'Cancelar encontro?',sub:esc(o.n)+' · '+wd(m.d)+', '+fmtD(m.d),body:'Os encontros cancelados vão para a lista de cancelados. Os convocados não são avisados automaticamente neste protótipo.',label:'Cancelar encontro',danger:1,n:fl.length,run:nx=>{(nx?[m,...fl]:[m]).forEach(x=>{x.cancelled=true;});admRe();toast(nx?(fl.length+1)+' encontros cancelados':'Encontro cancelado');}});}
  confirmDel({title:'Cancelar este encontro?',body:'O encontro de '+fmtD(m.d)+' vai para a lista de cancelados. Os líderes não são avisados automaticamente neste protótipo.',label:'Cancelar encontro',onConfirm:()=>{m.cancelled=true;admRe();toast('Encontro cancelado');}});},
 seDel:v=>{const {o,m}=SE_PARSE(v);confirmDel({title:'Excluir este encontro?',body:'O registro de '+fmtD(m.d)+'. Só se exclui encontro que ainda não foi usado.',onConfirm:()=>{o.meets.splice(o.meets.indexOf(m),1);admRe();toast('Encontro excluído');}});},
 seView:v=>{const {k,o,m}=SE_PARSE(v),leaders=seLeaders(k,o),yes=leaders.filter(n=>m.pres&&m.pres[n]),no=leaders.filter(n=>!(m.pres&&m.pres[n]));recordDialog('Encontro realizado',esc(o.n)+' · '+fmtD(m.d)+(m.start?' · '+nxEncTime(m.start):''),recordField('O que foi tratado',m.notes)+recordField('Presentes ('+yes.length+')',yes.join(', '))+recordField('Ausentes ('+no.length+')',no.join(', ')||'Ninguém faltou'));}
};
Object.assign(A,SEA);
{const base=A.nav;A.nav=v=>{S.seK=null;S.seId=null;S.rede=null;S.netId=null;base(v);};}
/* ---- Itens do menu da organização (Organização, Igrejas, Redes, Assinatura; S.active org-*): organização no topo, redes dentro, igrejas dentro das redes ---- */
/* ---- Ficha da rede de igrejas (espelha a ficha da rede de casas, screens-redes.js); encontros da rede seguem na tela própria, pelo botão do cartão ---- */
Object.assign(S,{netId:null,netTab:'geral'});
const nxChurchRow=g=>{const L=NL(),netOf=h=>NETS.find(n=>n.id===h.rede),us=USERS.filter(u=>u.igs.includes(g.id)),n=netOf(g);return '<div class="gi g2'+(g.off?' off':'')+'"><button class="gi-open" data-a="chpOpen" data-v="'+g.id+'"><span class="dot" style="width:34px;height:34px;border-radius:10px;background:var(--brand-soft);color:var(--brand-text);display:grid;place-items:center;flex:none">'+ic('church',16)+'</span><span class="dkt"><b>'+esc(g.n)+(g.main?' <span class="pill" title="Igreja principal: criada com a organização; não se inativa nem se exclui.">Principal</span>':'')+(g.off?' <span class="pill">Inativa · somente leitura</span>':'')+'</b><span>'+(n?esc(n.n):'Sem '+L.lo)+' · '+us.length+' usuários · perfil no app '+chpPct(g.id)+'%</span></span><span class="stack sm">'+us.slice(0,4).map(u=>uAv(u)).join('')+'</span><span class="gi-go">'+ic('chevR',16)+'</span></button>'
  +(NETS.length?'<button class="ibtn sm" data-a="gMove" data-v="'+g.id+'" aria-label="Agrupar ou mover" title="Agrupar ou mover para '+L.um+' '+L.lo+'">'+ic('arrowR',14)+'</button>':'')
  +(g.off?'<button class="btn sec sm" data-a="roEnter" data-v="'+g.id+'">Entrar</button>':'')
  +(g.main?'':'<button class="ibtn sm" data-a="'+(g.off?'gOn':'gOff')+'" data-v="'+g.id+'" aria-label="'+(g.off?'Reativar':'Inativar')+' igreja" title="'+(g.off?'Reativar':'Inativar')+' igreja">'+ic(g.off?'check':'x',14)+'</button>')+'</div>';};
const nxNetMenu=(n,big)=>{const L=NL();return '<div style="position:relative"><button class="ibtn'+(big?'':' sm')+'" data-a="nMenu" data-v="'+n.id+'" aria-label="'+(big?'Mais ações':'Ações')+'">'+ic('dots',big?17:15)+'</button><div class="pop" id="nPop-'+n.id+'" style="right:0;top:calc(100% + '+(big?6:4)+'px)"><button class="pi" data-a="netRen" data-v="'+n.id+'">'+ic('pen',16)+'Renomear '+L.lo+'</button><button class="pi" data-a="netSup" data-v="'+n.id+'">'+ic('users',16)+'Trocar supervisor</button><button class="pi" data-a="gAdd" data-v="'+n.id+'">'+ic('plus',16)+'Adicionar igreja</button><hr><button class="pi danger" data-a="nDel" data-v="'+n.id+'">'+ic('x',16)+'Excluir '+L.lo+'</button></div></div>';};
const nxNetTile=(n,s)=>'<span class="htile" style="--s:'+s+'px;background:var(--tone-'+n.tone+');color:var(--tone-'+n.tone+'-ink)">'+ic('church',Math.round(s*.47),1.9)+'</span>';
const nxNetUsers=n=>{const ids=netChurches(n).map(g=>g.id);return USERS.filter(u=>u.igs.some(i=>ids.includes(i))).length;};
/* histórico da rede (TEN-WEB-05): a base nasce do cadastro na primeira consulta; renomear, trocar supervisor, vincular e remover igreja somam registros, sem apagar os antigos */
function netLogOf(n){
 if(!n.log){const isNew=/^n\d{10,}$/.test(n.id),cr=isNew?NOWD:'2025-02-20';
  n.log=[[cr,NL().nova+' '+NL().lo+' criad'+NL().art,n.n,'por Administração','users','mute',NL().s]];
  if(n.sup)n.log.push([cr,'Supervisor definido',n.sup,'por Administração','userplus','seq','Supervisor']);
  netChurches(n).forEach((g,i)=>n.log.push([isNew?cr:['2025-03-10','2025-06-02','2025-09-15'][i%3],'Igreja vinculada',g.n,'por Administração','church','brand','Igreja']));}
 return n.log;}
function netLog(n,title,text,icon,cls,tag){const x=[NOWD,title,text,'por '+(ME.n||'Rafael Pereira'),icon,cls,tag];netLogOf(n).push(x);return ()=>{n.log.splice(n.log.indexOf(x),1);};}
function netHist(n){
 const MO=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],ev=netLogOf(n).slice().reverse();
 n.meets.filter(m=>m.done&&!m.cancelled).forEach(m=>ev.push([m.d,'Encontro do supervisor realizado',m.topic||'Encontro com os líderes','por '+n.sup,'calendar','int','Encontro']));
 ev.sort((a,b)=>b[0].localeCompare(a[0]));
 return '<section class="card pc mh"><div class="sh"><h2>Histórico</h2><span class="who">'+ev.length+' registros · mais recentes primeiro</span></div><ol class="mh-l">'+ev.map((x,i)=>{const iso=x[0];return '<li class="mh-i '+(i===0?'first':'')+'"><span class="mh-d"><b>'+(+iso.slice(8))+'</b><small>'+MO[+iso.slice(5,7)-1]+' '+iso.slice(0,4)+'</small></span><span class="mh-ic k-'+x[5]+'">'+ic(x[4],15,2)+'</span><div class="mh-b"><div class="mh-h"><b>'+esc(x[1])+'</b><span class="mh-k">'+esc(x[6])+'</span></div><span class="mh-m">'+esc(x[2])+' · '+avN(x[3].replace(/^por /,''))+'<span>'+esc(x[3])+'</span></span></div></li>';}).join('')+'</ol></section>';
}
function netDetail(n){
 const L=NL(),gs=netChurches(n),us=nxNetUsers(n),tab=['geral','igrejas','msg','hist'].includes(S.netTab)?S.netTab:'geral',none='<span class="soft">Não informado</span>',ct=rSupCt(n.sup),nu=us+' '+(us===1?'usuário':'usuários');
 let body;
 if(tab==='igrejas')body='<section class="card pc"><div class="sh"><h2>Igrejas</h2><button class="btn sec sm" data-a="gAdd" data-v="'+n.id+'">'+ic('plus',14,2.2)+'Adicionar igreja</button></div>'+(gs.length?'<div class="glist">'+gs.map(nxChurchRow).join('')+'</div>':'<div class="mempty"><p>Nenhuma igreja n'+(L.art==='a'?'esta':'este')+' '+L.lo+'.</p><span>Use "Adicionar igreja" para ligar igrejas a '+(L.art==='a'?'esta':'este')+' '+L.lo+'.</span></div>')+'</section>';
 else if(tab==='msg')body=msgTabHtml('rede');
 else if(tab==='hist')body=netHist(n);
 else body='<div class="pgrid"><div class="col"><section class="card pc"><div class="sh"><h2>Supervisor</h2></div>'+(n.sup?'<div class="rsup" style="margin-bottom:14px">'+pav(n.sup,n.tone,'')+'<span><b>'+esc(n.sup)+'</b><small>Supervisor '+L.da+' '+L.lo+'</small></span></div>':'<p class="who" style="margin:0 0 14px">Sem supervisor definido.</p>')
  +'<dl class="kv grid2"><div><dt>Telefone</dt><dd>'+(ct[0]?esc(ct[0]):none)+'</dd></div><div><dt>E-mail</dt><dd>'+(ct[1]?esc(ct[1]):none)+'</dd></div></dl></section></div>'
  +'<div class="col"><section class="card pc"><div class="sh"><h2>Dados '+L.da+' '+L.lo+'</h2></div><dl class="kv grid2"><div><dt>Nome</dt><dd>'+esc(n.n)+'</dd></div><div><dt>Igrejas vinculadas</dt><dd>'+gs.length+'</dd></div><div><dt>Usuários nas igrejas</dt><dd>'+us+'</dd></div></dl></section></div></div>';
 return '<nav class="crumb rise" aria-label="Você está em"><span class="soft">Organização</span>'+ic('chevR',13,2)+'<button class="lnk back" data-a="netBack">'+L.p+'</button>'+ic('chevR',13,2)+'<span>'+esc(n.n)+'</span></nav>'
  +'<header class="card prof rise" style="--d:1"><div class="pid">'+nxNetTile(n,64)+'<div class="pn"><h1>'+esc(n.n)+'</h1><p>'+(n.sup?'Supervisor: '+esc(n.sup):'Sem supervisor')+' · '+gs.length+' '+(gs.length===1?'igreja':'igrejas')+' · '+nu+'</p></div></div>'
  +'<div class="pact">'+msgBtn('rede|'+n.n+'|'+us)+nxNetMenu(n,1)+'</div>'
  +'<div class="ikpi hk"><div><b>'+gs.length+'</b><span>Igrejas</span></div><div><b>'+us+'</b><span>Usuários</span></div><div><b style="font:700 16px/26px var(--font-display)">'+(n.sup?esc(n.sup):'—')+'</b><span>Supervisor</span></div></div>'
  +'<div class="ptabs" role="tablist">'+[['geral','Visão geral'],['igrejas','Igrejas'],['msg','Mensagens'],['hist','Histórico']].map(x=>'<button role="tab" class="'+(tab===x[0]?'on':'')+'" data-a="netTab" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'<span class="tind"></span></div></header>'
  +'<div class="rise" style="--d:2">'+body+'</div>';
}
multiList=function(){
 if(S.seK==='net')return seDetail();
 if(S.netId&&S.active==='org-redes'){const nn=NETS.find(x=>x.id===S.netId);if(nn)return netDetail(nn);S.netId=null;}
 const L=NL(),admins=acxOrgAdmins(),tab=S.active==='org-igrejas'?'igr':S.active==='org-redes'?'red':S.active==='org-assin'?'ass':'org',sem=IGREJAS.filter(g=>!g.rede).length;
 const churchRow=nxChurchRow,menu=n=>nxNetMenu(n);
 const netCard=n=>{const gs=netChurches(n);return '<article class="card rc"><div class="rc1"><div><button class="lnk" data-a="netOpen" data-v="'+n.id+'"><b>'+esc(n.n)+'</b></button><span>'+gs.length+' '+(gs.length===1?'igreja':'igrejas')+'</span></div>'+menu(n)+'</div>'
  +'<div class="rsupbar"><div class="rsup">'+(n.sup?''+pav(n.sup,n.tone)+'<span><b>'+esc(n.sup)+'</b><small>Supervisor</small></span>':'<span><b class="soft">Sem supervisor</b><small>Define quem acompanha os líderes</small></span>')+'</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sec sm" data-a="netOpen" data-v="'+n.id+'">'+ic('chevR',14,2)+'Abrir '+L.lo+'</button><button class="btn sec sm" data-a="seOpen" data-v="net|'+n.id+'">'+ic('calendar',14)+'Encontros'+(n.meets.some(m=>!m.done&&!m.cancelled)?' <small>('+n.meets.filter(m=>!m.done&&!m.cancelled).length+')</small>':'')+'</button></div></div>'
  +'<div class="glist">'+(gs.map(churchRow).join('')||'<p class="who" style="margin:0">Nenhuma igreja n'+(L.art==='a'?'esta':'este')+' '+L.lo+'.</p>')+'</div></article>';};
 let body='';
 if(tab==='ass')body=orgAssinatura();
 else if(tab==='red')body=NETS.length?'<div class="rgrid2 rise" style="--d:3">'+NETS.map(netCard).join('')+'</div>':'<section class="card pc rise" style="--d:3"><p class="who" style="margin:0">Nenhuma '+L.lo+' ainda. '+(L.art==='a'?'A ':'O ')+L.lo+' é opcional: serve só para agrupar igrejas e dar a um supervisor o acompanhamento dos líderes. Sem ela, tudo funciona igual.</p></section>';
 else if(tab==='igr')body='<section class="card pc rise" style="--d:3"><div class="sh"><div><h2>Igrejas</h2><p class="who" style="margin:4px 0 0">'+IGREJAS.length+' '+(IGREJAS.length===1?'igreja':'igrejas')+' na organização'+(sem?' · '+sem+' sem '+L.lo:'')+'. A igreja principal nasce com a organização e não se inativa nem se exclui. Inativar uma igreja inativa tudo o que está embaixo dela.</p></div></div><div class="glist">'+IGREJAS.map(churchRow).join('')+'</div></section>';
 return (tab==='ass'?admHead('Assinatura',esc(ORG.n)+' · plano, uso e pagamento','')
  :tab==='red'?admHead(L.p,esc(ORG.n)+' · agrupamento opcional de igrejas','<button class="btn pri" data-a="nAdd">'+ic('plus',15,2.2)+L.nova+' '+L.lo+'</button>')
  :tab==='igr'?admHead('Igrejas',esc(ORG.n)+' · igrejas da organização',rpBtn('multi','igrejas')+'<button class="btn pri" data-a="gAdd" data-v="">'+ic('plus',15,2.2)+'Nova igreja</button>')
  :admHead('Organização',esc(ORG.n)+' · dados e administradores',''))
  +(tab==='org'?(''
  +'<section class="card kpis4 k3 rise" style="--d:1"><div class="k4"><span class="kl">Igrejas</span><span class="kv">'+IGREJAS.length+'</span><span class="kd">'+(sem?sem+' sem '+L.lo:'todas agrupadas')+'</span></div><div class="k4"><span class="kl">'+L.p+'</span><span class="kv">'+NETS.length+'</span><span class="kd">opcionais · agrupam as igrejas</span></div><div class="k4"><span class="kl">Administradores da organização</span><span class="kv">'+admins.length+'</span><span class="kd">veem todas as igrejas</span></div></section>'
  +'<section class="card pc rise" style="--d:2"><div class="sh"><div><h2>'+esc(ORG.n)+'</h2><p class="who" style="margin:4px 0 0">Organização · tudo o que está abaixo pertence a ela. O agrupamento opcional de igrejas se chama “'+ORG.label+'”.</p><p class="who" style="margin:4px 0 0">'+nxOrgRegional()+'</p></div><button class="btn sec sm" data-a="orgEdit">'+ic('pen',14)+'Configurar</button></div>'
  +'<div class="gglob" style="border-top:0;padding-top:0"><span class="fl">Administradores da organização</span><div class="kmem">'+admins.map(u=>'<span class="kmc">'+uAv(u)+esc(u.n)+'</span>').join('')+'<button class="kmc add" data-a="orgUsers">Gerenciar em Usuários e papéis</button></div></div></section>'
  ):'')+body;
};
/* ---- Assinatura da organização: item do menu da organização e da plataforma, nunca da igreja (TEN-P-27; o Kalamos gerencia, o Alva só mostra e obedece). Dados de exemplo; os valores dos planos ainda não foram definidos. ---- */
const OSUB={st:'Active',plan:'Plano Comunidade',ciclo:'Mensal',num:'ASS-0042',fim:'2026-11-23',pagarAte:'2026-11-23'};
const OSUB_ST={Trial:['Em teste','var(--st-sol)','var(--st-sol-bg)'],Active:['Ativa','var(--st-int)','var(--st-int-bg)'],PastDue:['Em atraso','var(--st-sol)','var(--st-sol-bg)'],Suspended:['Suspensa','var(--st-rec)','var(--st-rec-bg)'],Canceled:['Cancelada','var(--ink-muted)','var(--surface-2)']};
const osubNotice=()=>({Active:'',Trial:'Teste até 23/11.',PastDue:'Pagamento pendente. Regularize até 23/11 para não perder o acesso.',Suspended:'Acesso limitado por falta de pagamento: o Alva está só em leitura. Regularize para liberar tudo de novo.',Canceled:'Assinatura cancelada. Os dados seguem disponíveis para consulta e exportação.'})[OSUB.st];
const osubLimits=()=>[['Igrejas',IGREJAS.length,5,''],['Membros ativos',typeof MEMBERS!=='undefined'?MEMBERS.length:0,300,''],['Usuários com acesso',USERS.length,40,''],['Armazenamento',12,50,' GB']];
function orgAssinatura(){const s=OSUB_ST[OSUB.st],n=osubNotice(),ro=OSUB.st==='Suspended'||OSUB.st==='Canceled';
 return '<section class="card pc rise" style="--d:3"><div class="sh"><div><h2>Assinatura</h2><p class="who" style="margin:4px 0 0">'+esc(OSUB.plan)+' · ciclo '+OSUB.ciclo.toLowerCase()+' · assinatura '+OSUB.num+'</p></div><span class="stp" style="--c:'+s[1]+';--b:'+s[2]+'"><i></i>'+s[0]+'</span></div>'
  +(n?'<p class="'+(ro?'cxv-w':'cxv-p')+'" style="margin:0 0 14px">'+ic(ro?'alert':'clock',14,2)+'<span>'+n+'</span></p>':'')
  +'<dl class="kv grid2" style="margin:0 0 14px"><div><dt>'+(OSUB.st==='Trial'?'Fim do teste':'Período atual até')+'</dt><dd>'+fmtD(OSUB.fim)+'</dd></div><div><dt>Próxima cobrança</dt><dd>'+(OSUB.st==='Canceled'?'—':fmtD(OSUB.pagarAte))+'</dd></div></dl>'
  +'<p class="fl" style="margin:0 0 8px">Uso do plano</p><div class="osub-l">'+osubLimits().map(l=>{const p=Math.min(100,Math.round(l[1]/l[2]*100));return '<div class="osub-r"><span>'+l[0]+'</span><div class="osub-b"><i style="width:'+p+'%"></i></div><b>'+l[1]+l[3]+' de '+l[2]+l[3]+'</b></div>';}).join('')+'</div>'
  +'<p class="who" style="margin:12px 0 0">Os limites acima são exemplo: os planos ainda não foram definidos. Chegou ao limite, o Alva recusa criar mais e mostra a frase; nada é apagado.</p>'
  +'<div class="dfoot" style="margin-top:14px"><span class="who" style="margin-right:auto">Só neste protótipo: <button type="button" class="lnk" data-a="osubSt" data-v="Active">Ativa</button> · <button type="button" class="lnk" data-a="osubSt" data-v="PastDue">Em atraso</button> · <button type="button" class="lnk" data-a="osubSt" data-v="Suspended">Suspensa</button></span><button class="btn pri" data-a="osubPay">'+ic('wallet',15,2.2)+'Abrir pagamento</button></div></section>';}
A.osubSt=v=>{OSUB.st=v;admRe();toast('Situação de exemplo: '+OSUB_ST[v][0].toLowerCase());};
A.osubPay=()=>toast('Abre o portal de pagamento do provedor, com a marca da organização (simulado)');
const nxTone=n=>TONES[NETS.indexOf(n)%6];
NETS.forEach(n=>{n.tone=nxTone(n);});
const nxNameDlg=(title,sub,val,ph,onOk)=>{openDlg(dlgHead(title,sub)+'<form class="fgrid one" id="nnF" novalidate><label class="fld"><span class="fl">Nome</span><input name="v" value="'+esc(val)+'" placeholder="'+ph+'" maxlength="40" autocomplete="off"><span class="err"></span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>','sm');const f=$('#nnF'),i=f.elements.v;setTimeout(()=>i.select(),80);i.addEventListener('input',()=>i.closest('.fld').classList.remove('bad'));f.onsubmit=e=>{e.preventDefault();const x=i.value.trim(),r=onOk(x);if(r){i.closest('.fld').classList.add('bad');i.nextElementSibling.textContent=r;i.focus();}};};
const nxSupSelect=cur=>'<label class="fld"><span class="fl">Supervisor</span><span class="selw"><select name="sup">'+(cur?'':'<option value="">Escolha o supervisor</option>')+[...new Set([...(cur?[cur]:[]),...nxLeadersPool()])].map(n=>'<option'+(n===cur?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+ic('updown',14)+'</span><span class="hint">A rede só existe com um supervisor. Ele acompanha os líderes e, por função, cria, edita e inativa as igrejas da rede dele; não entra por dentro das igrejas.</span><span class="err"></span></label>';
Object.assign(A,{
 netOpen:v=>{S.netId=v;S.netTab='geral';S.seK=null;S.seId=null;S.chp=null;render();window.scrollTo({top:0});},
 netBack:()=>{S.netId=null;render();window.scrollTo({top:0});},
 netTab:v=>{S.netTab=v;admRe();},
 orgUsers:()=>{S.acxTab='usuarios';A.nav('usuarios');},
 orgEdit:()=>{const L=NL();openDlg(dlgHead('Configurar organização','Nome, o jeito de chamar o agrupamento de igrejas e a referência regional das igrejas novas.')+'<form class="fgrid one" id="orgF" novalidate><label class="fld"><span class="fl">Nome da organização</span><input name="n" value="'+esc(ORG.n)+'" maxlength="50" autocomplete="off"><span class="err"></span></label><label class="fld"><span class="fl">Como vocês chamam o agrupamento de igrejas?</span><span class="selw"><select name="label">'+NX_LABELS.map(x=>'<option'+(x===ORG.label?' selected':'')+'>'+x+'</option>').join('')+'</select>'+ic('updown',14)+'</span><span class="hint">Só muda o nome que aparece nas telas. A estrutura é a mesma.</span></label>'+nxCountrySel('oco',ORG.co)+nxRegionP('o',ORG.co,ORG)+'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>','sm');
  const f=$('#orgF');f.elements.oco.addEventListener('change',()=>{const c=NX_CFG[f.elements.oco.value];f.elements.ocur.value=c.cur;f.querySelector('[data-curtxt]').textContent=nxCurTxt(c.cur);f.elements.olang.value=c.lang;f.elements.otz.innerHTML=nxOpts(c.tz,c.tz[0][0]);});f.onsubmit=e=>{e.preventDefault();const n=f.elements.n.value.trim();if(!n){const fl=f.elements.n.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent='Dê um nome à organização';return;}ORG.n=n;ORG.label=f.elements.label.value;ORG.co=f.elements.oco.value;ORG.cur=f.elements.ocur.value;ORG.lang=f.elements.olang.value;ORG.tz=f.elements.otz.value;closeDlg();admRe();toast('Organização atualizada');};},
 netRen:v=>{closePops();const n=NETS.find(x=>x.id===v),L=NL();nxNameDlg('Renomear '+L.lo,'O nome aparece no seletor de igrejas e no painel.',n.n,'Ex.: Rede Litoral',x=>{if(!x)return 'Dê um nome';if(NETS.some(o=>o!==n&&norm(o.n)===norm(x)))return 'Já existe com esse nome';const old=n.n;netLogOf(n);n.n=x;const undo=old===x?()=>{}:netLog(n,L.s+' renomead'+L.art,old+' → '+x,'pen','mute',L.s);closeDlg();admRe();toast('Renomead'+(L.art==='a'?'a':'o')+' para '+x,()=>{n.n=old;undo();admRe();});});},
 netSup:v=>{closePops();const n=NETS.find(x=>x.id===v);openDlg(dlgHead('Supervisor',esc(n.n))+'<form class="fgrid one" id="nsF" novalidate>'+nxSupSelect(n.sup)+'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>','sm');$('#nsF').onsubmit=e=>{e.preventDefault();const old=n.sup,sup=e.target.elements.sup.value;netLogOf(n);n.sup=sup;if(sup!==old)netLog(n,old?'Supervisor trocado':'Supervisor definido',old?old+' → '+sup:sup,'userplus','seq','Supervisor');closeDlg();admRe();toast('Supervisor atualizado');};},
 nAdd:()=>{const L=NL();openDlg(dlgHead(L.nova+' '+L.lo,'Agrupa igrejas, de forma opcional. O supervisor acompanha os líderes delas.')+'<form class="fgrid one" id="nnF" novalidate><label class="fld"><span class="fl">Nome</span><input name="v" placeholder="Ex.: Rede Litoral" maxlength="40" autocomplete="off"><span class="err"></span></label>'+nxSupSelect('')+'<div class="fld"><span class="fl">Igrejas <small>opcional</small></span><div class="cpick">'+IGREJAS.map(g=>'<label><input type="checkbox" name="g" value="'+g.id+'"><span class="htile" style="--s:26px;background:var(--brand-soft);color:var(--brand-text)">'+ic('church',13)+'</span><span><b>'+esc(g.n)+'</b><small>Hoje '+((NETS.find(n=>n.id===g.rede)||{}).n?'em '+esc((NETS.find(n=>n.id===g.rede)||{}).n):'sem rede')+' · será agrupada</small></span><i class="cb">'+ic('check',12,2.8)+'</i></label>').join('')+'</div></div><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Criar '+L.lo+'</button></div></form>');
  const f=$('#nnF'),i=f.elements.v;f.addEventListener('input',()=>i.closest('.fld').classList.remove('bad'));f.onsubmit=e=>{e.preventDefault();const x=i.value.trim(),bad=t=>{i.closest('.fld').classList.add('bad');i.nextElementSibling.textContent=t;i.focus();};if(!x){bad('Dê um nome');return;}if(NETS.some(n=>norm(n.n)===norm(x))){bad('Já existe com esse nome');return;}if(!f.elements.sup.value){fBad(f,'sup','Escolha o supervisor').focus();return;}
   const was=NETS.length>1,n={id:'n'+Date.now(),n:x,sup:f.elements.sup.value,tone:TONES[NETS.length%6],main:false,meets:[]};NETS.push(n);$$('[name=g]:checked',f).forEach(c=>{const g=IGREJAS.find(g=>g.id===c.value),from=NETS.find(o=>o.id===g.rede);if(from){netLogOf(from);netLog(from,'Igreja removida',g.n,'church','sol','Igreja');}g.rede=n.id;});netLogOf(n);closeDlg();admRe();toast(was?x+' criad'+(L.art==='a'?'a':'o'):x+' criad'+(L.art==='a'?'a':'o')+'. Agora as igrejas aparecem agrupadas por '+L.plo);};},
 nDel:v=>{closePops();const n=NETS.find(x=>x.id===v),L=NL(),gs=netChurches(n),art=L.art==='a'?'A ':'O ';
  confirmDel({title:'Excluir '+n.n+'?',body:(gs.length?gs.map(g=>g.n).join(', ')+' continua'+(gs.length>1?'m':'')+' ativa'+(gs.length>1?'s':'')+', só que sem '+L.lo+'. ':'')+(n.meets.length?'Os '+n.meets.length+' encontros do supervisor são apagados. ':'')+art+L.lo+' é só um agrupamento: as igrejas e os dados delas não são apagados.',label:'Excluir '+L.lo,typed:gs.length?n.n:null,onConfirm:()=>{gs.forEach(g=>{g.rede='';});NETS.splice(NETS.indexOf(n),1);if(S.seId===n.id){S.seK=null;S.seId=null;}if(S.netId===n.id)S.netId=null;admRe();toast(n.n+' excluíd'+(L.art==='a'?'a':'o'));}});},
 gMove:v=>{closePops();const g=IGREJAS.find(x=>x.id===v),L=NL(),opts=[...(g.rede?[['','Sem '+L.lo]]:[]),...NETS.filter(n=>n.id!==g.rede).map(n=>[n.id,n.n])];if(!opts.length){toast('Não há outra opção');return;}
  openDlg(dlgHead('Agrupar ou mover igreja',esc(g.n))+'<form class="fgrid one" id="gmF" novalidate><label class="fld"><span class="fl">'+L.s+'</span><span class="selw"><select name="r">'+opts.map(o=>'<option value="'+o[0]+'">'+esc(o[1])+'</option>').join('')+'</select>'+ic('updown',14)+'</span><span class="hint">Só muda o agrupamento. Membros, usuários e dados da igreja continuam os mesmos.</span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>','sm');
  $('#gmF').onsubmit=e=>{e.preventDefault();const to=e.target.elements.r.value,old=g.rede,a=NETS.find(n=>n.id===old),b=NETS.find(n=>n.id===to);if(a)netLogOf(a);if(b)netLogOf(b);g.rede=to;const undo=[a&&netLog(a,'Igreja removida',g.n,'church','sol','Igreja'),b&&netLog(b,'Igreja vinculada',g.n,'church','brand','Igreja')];closeDlg();admRe();toast(to?g.n+' agora está em '+b.n:g.n+' ficou sem '+L.lo,()=>{g.rede=old;undo.forEach(u=>u&&u());admRe();});};},
 gOff:v=>{closePops();afcIgreja(IGREJAS.find(x=>x.id===v));},
 gOn:v=>{closePops();const g=IGREJAS.find(x=>x.id===v);g.off=false;g.refunds=g.canc=null;admRe();toast(g.n+' reativada · os membros continuam inativos');},
 gAdd:v=>{closePops();gnwStart(v);}
});
/* dados de demonstração dos encontros do supervisor */
(()=>{const l0=seLeaders('rede',REDES[0]);REDES[0].meets.push(seM(-14,'19:30','Presencial',{done:1,where:'Sala 2 da igreja sede',topic:'Alinhamento do trimestre',pres:Object.fromEntries(l0.map((n,i)=>[n,i!==1])),notes:'Revisamos as metas de multiplicação e combinamos a visita às casas novas.'}),seM(6,'19:30','Remoto',{url:'https://meet.google.com/abc-defg-hij',topic:'Multiplicação de casas'}));
 REDES[1].meets.push(seM(3,'20:00','Presencial',{where:'Casa da Camila'}));
 const ln=seLeaders('net',NETS[0]);NETS[0].meets.push(seM(-21,'19:00','Presencial',{done:1,where:'Auditório da sede',topic:'Visão do ano',pres:Object.fromEntries(ln.map(n=>[n,true])),notes:'Apresentação do calendário e das metas das igrejas.'}),seM(9,'19:00','Remoto',{url:'https://meet.google.com/xyz-uvwx-rst',topic:'Encontro de líderes'}));})();

/* ---- Jornada: vincular curso que já existe; Série: mesma trilha da Jornada, com ícone, duração e progresso por item ---- */
NX_VIDEOS.forEach((v,i)=>{if(!v.dur)v.dur=[9,14,18][i]||0;});
const NX_TYPE_IC={'Pregação':'book','Vídeo':'play','Música':'music','Material':'file','Misto':'layers'};
const NX_TYPE_PL={'Pregação':'pregações','Vídeo':'vídeos','Música':'músicas','Material':'materiais','Misto':'conteúdos'};
const NX_TYPE_LO={'Pregação':'pregação','Vídeo':'vídeo','Música':'música','Material':'material','Misto':'conteúdo'};
const nxMin=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''):m+' min';
/* série mista: cada item é de um tipo; o tipo vem do próprio item */
const nxKind=o=>!o?'':PREGS.includes(o)?'Pregação':NX_VIDEOS.includes(o)?'Vídeo':SONGS.includes(o)?'Música':'Material';
const nxItemObj=(type,id)=>[PREGS,NX_VIDEOS,SONGS,MATS].map(l=>l.find(x=>x.id===id)).find(Boolean);
const nxItemInfo=(type,o)=>{const k=nxKind(o);return !o?{t:'Conteúdo indisponível',sub:'Foi removido da biblioteca',dur:0}:k==='Vídeo'?{t:o.t,sub:[k,o.tag||o.desc||''].filter(Boolean).join(' · '),dur:o.dur||0}:k==='Música'?{t:o.n,sub:[k,o.art,o.key?'Tom '+o.key:''].filter(Boolean).join(' · '),dur:0}:k==='Material'?{t:o.t,sub:k+' · '+o.files.length+' arquivo'+(o.files.length===1?'':'s'),dur:0}:{t:o.t,sub:[k,o.who,o.ref].filter(Boolean).join(' · '),dur:o.dur||0};};
function nxSerTotal(s){return s.items.reduce((a,id)=>a+nxItemInfo(s.type,nxItemObj(s.type,id)).dur,0);}
function nxSerDur(s){const t=nxSerTotal(s);return t?' · '+nxMin(t):'';}
const nxSerCur=()=>NX_SERIES.find(x=>x.id===S.nxSeries);
nxSeriesPage=function(){
 nxSyncSr();
 const s=nxSerCur();if(!s)return nxSeriesList();
 const idx=NX_SERIES.indexOf(s),ti=NX_TYPE_IC[s.type],track=s.type!=='Música',n=s.items.length,total=nxSerTotal(s),one=NX_TYPE_LO[s.type],many=NX_TYPE_PL[s.type];
 const pct=i=>s.people.length?Math.round(s.people.filter(p=>p.done>i).length/s.people.length*100):0;
 const avg=n&&s.people.length?Math.round(s.people.reduce((a,p)=>a+Math.min(n,p.done)/n,0)/s.people.length*100):0;
 const tab=S.nxSeriesTab==='uso'?'uso':track&&S.nxSeriesTab==='progress'?'progress':'items';
 const kp=[[n,'Itens'],[total?nxMin(total):'—','Duração']].concat(track?[[s.people.length,'Inscritos'],[avg+'<small class="kof">%</small>','Progresso médio']]:[]);
 const tabs=[['items','Itens','nxSeriesTab',n]].concat(track?[['progress','Progresso','nxSeriesTab',null]]:[],[['uso','Usos','nxSeriesTab',null]]);
 const head=joHead(s,'<span class="soft">Conteúdo</span>'+ic('chevR',13,2)+'<button class="lnk back" data-a="nxSeriesBack">Séries</button>'+ic('chevR',13,2)+'<span>'+esc(s.n)+'</span>',
  '<span class="nx-sh"><span class="nx-si" style="background:'+thumbBg(idx%6)+(s.cover?";background-image:url('"+s.cover+"');background-size:cover;background-position:center":'')+'">'+ic(ti,22)+'</span>'+esc(s.n)+'</span>',
  'Série de '+many+(s.desc?' · '+esc(s.desc):''),kp,tabs,tab,nxBadge(s)+'<button class="btn sec sm" data-a="nxSeriesEdit" data-v="'+s.id+'">'+ic('pen',14)+'Editar série</button>');
 let body;
 if(tab==='uso'){body=ctUsesCard('series',s.id);}else if(tab==='progress'){
  body='<section class="card mtab"><div class="trow pp thead"><span>Pessoa</span><span>Progresso</span><span>Onde está</span><span>Situação</span></div>'+(s.people.length?s.people.map(p=>{const pr=n?Math.min(100,Math.round(Math.min(n,p.done)/n*100)):0,cur=Math.min(p.done,n-1),ci=nxItemInfo(s.type,nxItemObj(s.type,s.items[cur]));
   return '<div class="trow pp"><span class="tn">'+avN(p.n)+'<b>'+esc(p.n)+'</b></span><span class="ct-pg"><span class="tr '+(pr===100?'done':'')+'"><i style="width:'+pr+'%"></i></span><b>'+pr+'%</b></span><span class="ct-where">'+(pr===100?'<span class="sp-ok">'+ic('check',13,2.4)+'Concluiu a série</span>':'Item '+(cur+1)+' de '+n+' · <span class="soft">'+esc(ci.t)+'</span>')+'</span><span class="ts">'+(pr===100?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Concluída</span>':'<span class="soft">Falta '+(100-pr)+'%</span>')+'</span></div>';}).join(''):'<div class="tfoot"><span>Ninguém começou ainda.</span></div>')+'</section>';
 }else{
  body='<section class="card ct-trail"><div class="sh"><p class="who" style="margin:0">'+ic('grip',13,2)+' Arraste para mudar a ordem. '+(track?'Quem acompanha a série segue os itens nessa sequência.':'As músicas aparecem nessa sequência no app.')+'</p><button class="btn pri sm" data-a="nxSeriesAdd">'+ic('plus',14,2.2)+'Adicionar '+one+'</button></div>'
   +'<ol class="ct-tl" id="nxSerList">'+s.items.map((id,i)=>{const f=nxItemInfo(s.type,nxItemObj(s.type,id));
    return '<li data-id="'+id+'"><span class="ct-node">'+(i+1)+'</span><div class="ct-cc" tabindex="0" data-a="nxSeriesItem" data-v="'+id+'"><span class="cm-grip" title="Arraste para reordenar">'+ic('grip',14,2)+'</span><div class="ct-ccb"><b>'+esc(f.t)+'</b><span>'+esc(f.sub)+'</span></div><span class="ct-ccm">'+(f.dur?'<b>'+nxMin(f.dur)+'</b>':'')+'</span>'
     +(track?'<span class="ct-ccp"><span class="tr"><i style="width:'+pct(i)+'%"></i></span><small>'+pct(i)+'% concluído</small></span>':'<span class="ct-ccp"></span>')
     +'<button type="button" class="ibtn sm" data-a="nxSeriesRemove" data-v="'+i+'" aria-label="Remover da série" title="Remover da série">'+ic('x',14)+'</button>'+ic('chevR',16)+'</div></li>';}).join('')
   +'<li class="ct-addn"><span class="ct-node add">'+ic('plus',14,2.2)+'</span><button class="ct-cc add" data-a="nxSeriesAdd"><b>Adicionar '+one+'</b><span>Escolha na biblioteca de '+many+'</span></button></li></ol></section>';
 }
 return head+'<div class="rise" style="--d:2">'+body+'</div>';
};
function nxSeriesAddDlg(){
 const s=nxSerCur();if(!s)return;
 const TY=[['Pregação',PREGS,'pregacoes'],['Vídeo',NX_VIDEOS,'videos'],['Música',SONGS,'musicas'],['Material',MATS,'material']],lib=k=>TY.find(t=>t[0]===k)[1].filter(o=>!s.items.includes(o.id));
 let type=TY[0][0],sel=[],q='';
 openDlg(dlgHead('Adicionar à série','Escolha o tipo e selecione os itens. Dá para misturar tipos na mesma série.')+'<div class="mcp"><div class="mcp-ty">'+TY.map(t=>'<button type="button" data-ty="'+t[0]+'" class="'+(t[0]===type?'on':'')+'"><span class="mc-i t-'+t[2]+'">'+ic(NX_TYPE_IC[t[0]],15,1.8)+'</span>'+t[0]+'<small id="saN-'+t[0]+'"></small></button>').join('')+'</div>'
  +'<div class="mcp-r"><label class="sbox">'+ic('search',16)+'<input id="saQ" placeholder="Buscar na biblioteca" autocomplete="off"></label><div class="mtf-list" id="saL" style="max-height:300px"></div></div></div>'
  +'<div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" id="saOk" disabled>Adicionar</button></div>','lg');
 const cls=TY.reduce((m,t)=>{m[t[0]]=t[2];return m;},{});
 const paint=()=>{const ql=norm(q),l=lib(type).filter(o=>{const f=nxItemInfo(type,o);return !ql||norm(f.t+' '+f.sub).includes(ql);});
  $('#saL').innerHTML=l.map(o=>{const f=nxItemInfo(type,o),on=sel.includes(o.id);return '<button type="button" class="mtf-p '+(on?'on':'')+'" data-k="'+o.id+'"><span class="mc-i t-'+cls[type]+'">'+ic(NX_TYPE_IC[type],14,1.8)+'</span><span class="dkt"><b>'+esc(f.t)+'</b><span>'+esc([f.sub.replace(/^[^·]+(· )?/,''),f.dur?nxMin(f.dur):''].filter(Boolean).join(' · ')||type)+'</span></span><i class="mtf-ck">'+ic('check',12,2.6)+'</i></button>';}).join('')||'<p class="who" style="padding:10px">'+(lib(type).length?'Nada encontrado.':'Tudo desta biblioteca já está na série.')+'</p>';
  TY.forEach(t=>{const n=sel.filter(id=>t[1].some(o=>o.id===id)).length;$('#saN-'+t[0]).textContent=n||'';});
  const ok=$('#saOk');ok.disabled=!sel.length;ok.textContent=sel.length?'Adicionar '+sel.length+(sel.length===1?' item':' itens'):'Adicionar';};
 const D=$('.mcp');D.addEventListener('click',e=>{const t=e.target.closest('[data-ty],[data-k]');if(!t)return;
  if(t.dataset.ty){type=t.dataset.ty;D.querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===t));paint();}
  if(t.dataset.k){const k=t.dataset.k,i=sel.indexOf(k);if(i>-1)sel.splice(i,1);else sel.push(k);paint();}});
 $('#saQ').addEventListener('input',e=>{q=e.target.value;paint();});paint();
 $('#saOk').onclick=()=>{if(!sel.length)return;const ids=sel.slice();ids.forEach(id=>{s.items.push(id);const p=PREGS.find(p=>p.id===id);if(p)p.sr=s.id;});nxSyncSr();closeDlg();render();toast(ids.length>1?ids.length+' itens adicionados à série':'Item adicionado à série');};
}
function nxLinkCourseDlg(){
 const j=jById(S.jor);if(!j)return;
 const inJ=c=>JORNS.filter(o=>o.courses.includes(c)).map(o=>o.n),seen=new Set(j.courses.map(c=>c.id)),cand=[];
 [...CSOLO.filter(x=>!x.min).map(x=>x.courses[0]),...JORNS.flatMap(o=>o.courses)].forEach(c=>{if(seen.has(c.id))return;seen.add(c.id);cand.push(c);});
 openDlg(dlgHead('Vincular curso','Escolha cursos que já existem. As aulas continuam no próprio curso, e o mesmo curso pode estar em mais de uma jornada.')+'<form id="cuLF" class="fgrid one" novalidate>'
  +(cand.length?'<div class="cpick" style="max-height:340px;overflow:auto">'+cand.map((c,i)=>{const w=inJ(c);return '<label><input type="checkbox" name="c" value="'+c.id+'"><span class="htile" style="--s:30px;background:'+thumbBg(4+i)+';color:#fff">'+ic('book',14)+'</span><span><b>'+esc(c.n)+'</b><small>'+c.aulas.length+' aula'+(c.aulas.length===1?'':'s')+(c.on?'':' · inativo')+' · '+(w.length?'Em '+esc(w.join(', ')):'Avulso')+'</small></span><i class="cb">'+ic('check',12,2.8)+'</i></label>';}).join('')+'</div><p class="hint" style="margin:0">Cursos de ministério e séries não entram em jornadas.</p>'
   :'<p class="who">Não há outros cursos para vincular. Crie o curso em Conteúdo › Cursos e volte aqui. Cursos de ministério e séries não entram em jornadas.</p>')
  +'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" disabled>Vincular</button></div></form>');
 const f=$('#cuLF'),b=f.querySelector('[type=submit]');f.addEventListener('change',()=>{const k=$$('[name=c]:checked',f).length;b.disabled=!k;b.textContent=k>1?'Vincular '+k:'Vincular';});
 f.onsubmit=e=>{e.preventDefault();const ids=$$('[name=c]:checked',f).map(i=>i.value),moved=ids.map(id=>cand.find(c=>c.id===id)).filter(Boolean);if(!moved.length)return;
  moved.forEach(c=>{j.courses.push(c);j.people.forEach(p=>p.prog.push(0));});closeDlg();ctRe();
  toast(moved.length>1?moved.length+' cursos vinculados à trilha':moved[0].n+' vinculado à trilha',()=>{moved.forEach(c=>{const i=j.courses.indexOf(c);if(i<0)return;j.courses.splice(i,1);j.people.forEach(p=>p.prog.splice(i,1));});ctRe();});};
}
Object.assign(A,{
 cuLink:nxLinkCourseDlg,
 cuUnlink:v=>{const j=jById(S.jor),c=cuById(j,v);if(!c)return;const n=JORNS.filter(o=>o!==j&&o.courses.includes(c)).length;confirmDel({title:'Desvincular '+esc(c.n)+'?',body:'O curso sai desta trilha'+(n?' e continua nas outras '+n+' jornada'+(n>1?'s':''):' e volta a ser um curso avulso, com as suas aulas')+'. O progresso dos inscritos desta jornada neste curso deixa de aparecer aqui.',label:'Desvincular',onConfirm:()=>{const i=j.courses.indexOf(c);j.courses.splice(i,1);j.people.forEach(p=>{p.prog.splice(i,1);p.certC=p.certC.filter(x=>x!==i).map(x=>x>i?x-1:x);});if(!n&&!CSOLO.some(x=>x.courses.includes(c)))CSOLO.push({id:'cs'+Date.now(),n:'',solo:true,min:'',courses:[c],people:[],more:0});ctRe();toast(c.n+' desvinculado da trilha');}});},
 cuDel:v=>{const j=jById(S.jor),c=cuById(j,v);if(!c)return;const n=JORNS.filter(o=>o.courses.includes(c)).length;confirmDel({title:'Excluir '+esc(c.n)+'?',body:'As '+c.aulas.length+' aulas e o progresso dos inscritos neste curso serão apagados'+(n>1?', e ele sai das '+n+' jornadas em que está':'')+'.',typed:c.n,onConfirm:()=>{JORNS.forEach(o=>{const i=o.courses.indexOf(c);if(i<0)return;o.courses.splice(i,1);o.people.forEach(p=>{p.prog.splice(i,1);p.certC=p.certC.filter(x=>x!==i).map(x=>x>i?x-1:x);});});CSOLO.filter(x=>x.courses.includes(c)).forEach(x=>CSOLO.splice(CSOLO.indexOf(x),1));S.cur=null;S.jtab='trilha';if(S.active==='cursos'||j.solo)S.jor=null;ctGo();toast('Curso excluído');}});},
 nxSeriesAdd:nxSeriesAddDlg,
 nxSeriesItem:(id,b,e)=>{if(e&&e.target.closest('.cm-grip'))return;const s=nxSerCur();if(!s)return;if(s.type==='Música'){A.nav('musicas');A.sgEdit(id);return;}A.nav(s.type==='Vídeo'?'videos':'pregacoes');if(s.type==='Vídeo')S.nxVideo=id;else S.preg=id;render();window.scrollTo({top:0});}
});
{const main=document.getElementById('main');new MutationObserver(()=>{const b=document.getElementById('nxSerList');if(!b||b.dataset.sort)return;b.dataset.sort='1';
 sortable(b,'li[data-id]','.cm-grip',ids=>{const s=nxSerCur();if(!s)return;const old=s.items.slice(),next=ids.filter(id=>old.includes(id));if(next.join()===old.join())return;s.items=next;render();toast('Ordem da série atualizada',()=>{s.items=old;render();});});}).observe(main,{childList:true,subtree:true});}

/* ---- Item em várias séries; curso em várias jornadas; visibilidade própria (a série e a jornada filtram, não herdam) ---- */
function nxSyncSr(){PREGS.forEach(p=>{p.sr=(NX_SERIES.find(s=>s.items.includes(p.id))||{}).id||'';});}
function nxApplySeries(type,id,ids){NX_SERIES.forEach(s=>{const has=s.items.includes(id),want=ids.includes(s.id);if(want&&!has)s.items.push(id);if(!want&&has)s.items.splice(s.items.indexOf(id),1);});nxSyncSr();}
function nxSerField(type,id){const list=NX_SERIES.slice();
 return '<div class="fld wide nx-sr"><span class="fl">Séries <small>opcional</small></span>'+(list.length?'<div class="nx-serchips">'+list.map(s=>'<label class="nx-sc"><input type="checkbox" name="sr" value="'+s.id+'"'+(id&&s.items.includes(id)?' checked':'')+'>'+ic(NX_TYPE_IC[type],13)+'<span>'+esc(s.n)+'</span><i class="cb">'+ic('check',12,2.8)+'</i></label>').join('')+'</div><span class="hint">Escolha quantas quiser. Também dá para adicionar pela página da série.</span>':'<span class="hint">Ainda não há séries de '+NX_TYPE_PL[type]+'. Crie em Conteúdo › Séries.</span>')+'</div>';}
{const ids=['sr1','sr2'];if(!NX_SERIES.some(s=>s.id==='sr5')){PSERIES.push({id:'sr5',n:'Abraão e a fé',h:1});NX_SERIES.push({id:'sr5',n:'Abraão e a fé',type:'Pregação',desc:'A caminhada de Abraão, mensagem por mensagem.',min:'',visibility:'Interno',items:[PREGS[0].id,PREGS[1].id],people:[{n:'Ana Lima',done:1}]});}nxSyncSr();}
NX_SERIES.forEach(s=>{s.type='Misto';});
if(!NX_SERIES.some(s=>s.id==='sx1')){PSERIES.push({id:'sx1',n:'Primeiros passos na fé',h:2});NX_SERIES.push({id:'sx1',n:'Primeiros passos na fé',type:'Misto',desc:'Uma pregação, um vídeo, uma música e um material para quem está começando.',min:'',visibility:'Interno',cert:true,items:[PREGS[0].id,NX_VIDEOS[0].id,SONGS[0].id,MATS[0].id],people:[]});nxSyncSr();}



/* ===== Antes de confirmar: inativar igreja (os efeitos são os da spec, TEN-UC-12 e FND-M-09) ===== */
function afcIgDados(){
 ensSeed();
 const fut=EVTS.filter(e=>e.st!=='cancelado'&&e.type!==ENS_TIPO&&e.type!==PSO_TIPO&&e.d&&inDays(e.d)>=0),ev=fut.filter(e=>e.kind!=='culto').sort((a,b)=>a.d<b.d?-1:1);
 const tur=S.ens.turmas.filter(t=>ensSit(t)!=='enc').map(t=>{const al=ensAlunosDe(t.id).filter(a=>a.sit!=='ca');return {t,al:al.length,v:al.filter(a=>a.pago).length*(t.valor||0)};});
 const cx=CAIXAS.filter(x=>x.main&&x.status!=='encerrado').map(x=>({n:cxOwnerName(x),c:cxUnitBal(x)})).filter(x=>x.c>0);
 const evPago=ev.reduce((a,e)=>a+fesSum(fesPagos(e)),0),tuPago=tur.reduce((a,x)=>a+x.v,0),loja=312;
 return {ev,cultos:fut.length-ev.length,tur,cx,cxTot:cx.reduce((a,x)=>a+x.c,0),evPago,tuPago,loja,devolver:evPago+tuPago+loja,membros:212,usuarios:14};
}
function afcEvItem(e){const pg=fesPagos(e),n=e.regs.filter(r=>r.st!=='cancelada').length;
 return {t:e.t,s:dBR(e.d)+(n?' · '+afcPl(n,'inscrição','inscrições'):''),v:pg.length?R$(fesSum(pg)):e.regs.length?'Gratuito':'',go:()=>{A.nav('calendario');A.evOpen(e.id);}};}
/* O que a igreja inativada encerra ou desliga em cada módulo (reações a church.deactivated): nada fica ativo. A organização usa a mesma lista, sem contagem (n=false) */
function afcIgDom(n){
 const q=x=>n?String(x):'',obras=[['pedido','Obras em pedido'],['orcamento','Obras em orçamento'],['aprovacao','Obras em aprovação'],['execucao','Obras em execução']];
 const min=MINIS.filter(m=>m.active),casas=CASAS.filter(c=>!c.off),redes=REDES.filter(r=>!r.off);
 return [
  {tone:'cancel',t:'Vendas, doações e pagamentos',txt:'Cafeteria, Restaurante, Loja, Mercado Social, Doações e Conectores',n:'',items:[
   {t:'Cafeteria, Restaurante e Mercado Social',s:'Cobranças abertas no PDV são desligadas e os blocos de venda e de cupom, inativados. Venda de balcão pendente fica no Financeiro'},
   {t:'Loja',s:'O mesmo no PDV. Pedido do app não retirado é cancelado: o pago é devolvido e o cupom volta',v:q(APP_ORDERS.filter(o=>['aguardando','separando','pronto'].includes(o.st)).length)},
   {t:'Doações',s:'As que aguardam pagamento e as recorrentes são canceladas e as campanhas abertas, encerradas. Doação paga não é devolvida'},
   {t:'Pagamentos e conectores',s:'Links, cobranças e recorrências em aberto são cancelados; as conexões são desligadas depois das devoluções'},
   {t:'PDVs, totens e maquininhas',s:'Inativados'}]},
  {tone:'cancel',t:'Financeiro',txt:'Contas, lançamentos, verba e caixas',n:'',items:[
   {t:'Contas a pagar e a receber',s:'Só as manuais sem baixa e a vencer; as recorrências terminam'},
   {t:'Lançamentos futuros pendentes',s:'Inativados'},
   {t:'Pedidos de verba pendentes',s:'Recusados e retirados das Aprovações; adiantamento já entregue continua'},
   {t:'Caixas abertos',s:'Ficam aguardando fechamento; nenhum é apagado'}]},
  {tone:'cancel',t:'Zeladoria: obras canceladas',txt:'Em qualquer etapa antes da conclusão; quem pediu é avisado',n:n?ZJ.filter(w=>obras.some(o=>o[0]===w.st)).length||'':'',
   items:[...obras.map(([st,t])=>({t,v:q(ZJ.filter(w=>w.st===st).length)})),{t:'Quadro da Zeladoria e caixas de obra',s:'Inativados. Adiantamento em aberto continua a prestar contas'}],note:'Obra já concluída não muda.'},
  {tone:'cancel',t:'Agenda e operação',txt:'Escalas, Espaços, Discipulado, Acompanhamento, Almoxarifado, Kids e Impressão',n:'',items:[
   {t:'Escalas futuras e convites',v:q(6)},
   {t:'Reservas de sala e usos fixos',s:'Reservas futuras canceladas; os usos fixos terminam hoje',v:q(9)},
   {t:'Encontros de discipulado e acompanhamento',v:q(4)},
   {t:'Empréstimos do almoxarifado',s:'Agendados e abertos são cancelados; o estoque não muda sozinho',v:q(4)},
   {t:'Kids',s:'Salas abertas são fechadas; recados aos responsáveis e envios de aula agendados não saem'},
   {t:'Programa de impressão',s:'Fila cancelada, computadores desvinculados e Print Agents inativados'}]},
  {tone:'cancel',t:'Comunicação e devocional',txt:'O que ainda ia sair ou estava no ar',n:'',items:[
   {t:'Mensagens e envios agendados',s:'Avisos sobre dinheiro (cancelamento e devolução) continuam saindo',v:q(3)},
   {t:'Banners e transmissões',s:'Banners desativados e canais ocultos'},
   {t:'Pendências abertas da equipe',s:'Fechadas'},
   {t:'Devocionais em andamento e agendados',s:'Encerrados e sem lembrete diário; as leituras ficam guardadas'}]},
  {tone:'cancel',t:'Pedidos em aberto',txt:'Cancelados ou recusados',n:'',items:[
   {t:'Integração',s:'As integrações em andamento são canceladas e a fila é esvaziada, sem aviso. Quem está em integração faz o cadastro de novo'},
   {t:'Vínculo e remoção de familiar'},
   {t:'Entrada em casas'},
   {t:'Servir em ministérios'},
   {t:'Declarações da Secretaria'}]},
  {tone:'off',t:'Inativados e encerrados',txt:'Ministérios, casas, redes, mandatos, trilhas e equipamentos',n:'',items:[
   {t:'Ministérios',s:'Times, vínculos, quadros e caixas junto',v:q(min.length)},
   {t:'Casas',v:q(casas.length)},
   {t:'Redes de casa',v:q(redes.length)},
   {t:'Mandatos',s:'Encerrados; documentos já emitidos continuam válidos',v:q(6)},
   {t:'Cursos, séries e jornadas',s:'As trilhas são inativadas: ninguém conclui mais. O progresso e os certificados ficam'}]}];
}
function afcIgreja(g){
 const d=afcIgDados();
 afcTela({title:`Inativar a igreja ${g.n}?`,sub:'Tudo é cancelado, sem opção. Depois ela passa a ser somente leitura.',
  blocks:[
   {tone:'info',t:'Antes de confirmar, resolva o que for seu',txt:'Depois não se altera mais nada. Quer transferir membros? Faça antes, com a igreja ativa'},
   {tone:'cancel',t:'Eventos ativos e cultos: serão cancelados',txt:'Inscrições canceladas, inscritos avisados e o pago devolvido',n:d.ev.length+d.cultos,items:d.ev.map(afcEvItem),note:(d.cultos?afcPl(d.cultos,'data de culto futura é cancelada','datas de culto futuras são canceladas')+'. ':'')+'Pedidos de cerimônia são encerrados, salas liberadas e certificados desses eventos, revogados.'},
   {tone:'off',t:'Membros inativados',txt:'Todos os membros desta igreja. Reativar a igreja não os reativa',n:d.membros},
   {tone:'cancel',t:'Turmas de Ensino canceladas',txt:'Devolução integral a quem pagou; fila de espera encerrada',n:d.tur.length,items:d.tur.map(x=>({t:x.t.n,s:afcPl(x.al,'aluno','alunos'),v:x.v?R$(x.v):'',go:()=>A.ensGoTurma(x.t.id)}))},
   {tone:'money',t:'Dinheiro a devolver',txt:'Pelo meio de pagamento; o que foi pago no balcão fica pendente no Financeiro',n:R$(d.devolver),items:[{t:'Inscrições em eventos',v:R$(d.evPago)},{t:'Matrículas do Ensino',v:R$(d.tuPago)},{t:'Pedidos pagos da Loja não retirados',s:'5 pedidos · Ana Prado, Caio Nunes e mais 3',v:R$(d.loja)}]},
   ...(d.cxTot>0?[{tone:'info',t:'Caixas com dinheiro: você precisa resolver',txt:'O sistema não move dinheiro entre igrejas',n:cxMoney(d.cxTot),items:d.cx.map(x=>({t:x.n,s:`Há ${cxMoney(x.c)} neste caixa`})),note:'Os caixas abertos ficam aguardando fechamento no Financeiro.'}]:[]),
   ...afcIgDom(true),
   {tone:'access',t:'Perdem o acesso',txt:'Usuários desta igreja: sessões, aparelhos, convites, papéis e acessos. Quem tem acesso de organização mantém a conta',n:d.usuarios},
   {tone:'keep',t:'Fica guardado',txt:'Nada é apagado; o administrador da organização consulta tudo em somente leitura',n:'',items:[{t:'Cadastros, relatórios, caixas e lançamentos já feitos'},{t:'Turmas encerradas, certificados e documentos emitidos'},{t:'Casos pastorais e disciplina, só o registro'},{t:'Doações já pagas',s:'Não são devolvidas'}]}],
  lost:['Membros, ministérios, casas, redes e mandatos continuam inativos ao reativar','Quem está em integração fica fora e faz o cadastro de novo','Eventos, cultos, turmas, obras e pedidos cancelados não voltam','Dinheiro devolvido não é recobrado','Os participantes das casas são desvinculados e não voltam','Cada acesso precisa ser dado de novo'],
  ok:()=>d.devolver?`Inativar e devolver ${R$(d.devolver)}`:'Inativar igreja',
  onOk:()=>{const pg=d.ev.flatMap(e=>fesPagos(e).map(p=>({...p,o:e.t}))),falhou=pg.find(p=>p.prov);
   g.off=true;g.cx=d.cx;g.cxTot=d.cxTot;g.canc=d.ev.length+d.cultos;
   g.refunds=[...(falhou?[{n:falhou.n,o:falhou.o,v:falhou.v,st:'Falhou'}]:[]),...pg.filter(p=>!p.prov).slice(0,5).map(p=>({n:p.n,o:p.o,v:p.v,st:'Pendente'})),{n:'Ana Prado',o:'Loja · pedido não retirado, pago no balcão',v:62,st:'Pendente'}];
   admRe();toast(`${g.n} inativada: agora é somente leitura`);}});
}

/* ===== Igreja inativada em somente leitura (TEN-WEB-02.07): o administrador da organização entra, vê tudo e não escreve nada ===== */
const roChurch=()=>IGREJAS.find(x=>x.id===S.ro.id);
const roBar=()=>`<div class="platbar" role="status">${ic('lock',15)}<span><b>Igreja inativa: somente leitura</b> · ${esc(S.ro.n)}</span><button class="btn sec sm" data-a="roExit">${ic('chevL',14,2)}Sair da igreja</button></div>`;
const roRow=(t,s)=>`<div class="afc-pk ro-row"><span class="afc-it"><b>${esc(t)}</b><small>${esc(s)}</small></span></div>`;
const roCard=(t,sub,body)=>`<section class="card pc rise"><div class="sh"><div><h2>${t}</h2><p class="who" style="margin:4px 0 0">${sub}</p></div></div><div class="ro-list">${body}</div></section>`;
function roHome(){
 const g=roChurch(),ref=g.refunds||[],cx=g.cx||[],left=MEMBERS.filter(m=>m.st==='integrado').length;
 return `<header class="ph rise"><div><p class="eb">Igreja inativa</p><h1>${esc(g.n)}</h1><p class="lede">Tudo pode ser consultado pelo menu. Nada se cria, edita, exclui ou transfere.</p></div></header>
 <section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Membros inativos</span><span class="kv">${left}</span><span class="kd">só consulta</span></div><div class="k4"><span class="kl">Eventos e cultos cancelados</span><span class="kv">${g.canc||0}</span><span class="kd">na inativação</span></div><div class="k4"><span class="kl">Devoluções em aberto</span><span class="kv">${ref.length}</span><span class="kd">pendentes ou que falharam</span></div><div class="k4"><span class="kl">Em caixa</span><span class="kv">${cxMoney(g.cxTot||0)}</span><span class="kd">não muda de igreja</span></div></section>`
  +roCard('Membros inativos','Para transferir quem ficou, reative a igreja.',`<button class="btn sec" data-a="nav" data-v="membros">Ver membros</button>`)
  +roCard('Devoluções pendentes ou que falharam','Para marcar como devolvido, reative a igreja.',ref.map(r=>roRow(r.n,r.o+' · '+R$(r.v)+' · '+r.st)).join('')||'<p class="who" style="margin:0">Nada em aberto.</p>')
  +roCard('Caixas com saldo','Só consulta: o sistema não move dinheiro entre igrejas.',cx.map(x=>roRow(x.n,cxMoney(x.c))).join('')||'<p class="who" style="margin:0">Nenhum caixa com saldo.</p>');
}
Object.assign(A,{
 roEnter:v=>{closePops();const g=IGREJAS.find(x=>x.id===v);S.ro={id:g.id,n:g.n,back:{plat:S.plat,scope:S.scope,platFrom:S.platFrom,active:S.active}};S.plat=false;S.platFrom=false;S.chp=null;S.netId=null;S.seK=null;S.member=null;S.active='hoje';S.animated=false;render();window.scrollTo({top:0});},
 roExit:()=>{const b=S.ro.back;closeDlg(true);S.ro=null;S.plat=b.plat;S.scope=b.scope;S.platFrom=b.platFrom;S.active=b.active;S.member=null;S.animated=false;render();window.scrollTo({top:0});}
});
