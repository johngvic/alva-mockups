/* ================= Conteúdo › Pregações, Músicas, Jornadas ================= */
Object.assign(I,{
 anchor:'<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
 file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
 upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
 route:'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
 metro:'<path d="M12 11.4V9.1"/><path d="m12 17 6.6-6.6"/><path d="M8.3 6.9 4 20h16L15.7 6.9a4 4 0 0 0-7.4 0Z"/>',
});
const HUES=[['#26476e','#5f8fc4'],['#3d5a3a','#8fb27c'],['#6b3a2a','#d0875c'],['#4a2d5c','#9a74b8'],['#1f4d4f','#5fa7a2'],['#5c4a1e','#c9a24f']];
const thumbBg=i=>`linear-gradient(135deg,${HUES[i%6][0]},${HUES[i%6][1]})`;
/* ---------- Pregações ---------- */
const PSERIES=[{id:'sr1',n:'Fé que Transforma',h:0},{id:'sr2',n:'Graça & Verdade',h:2},{id:'sr3',n:'Quem Sou Eu?',h:3},{id:'sr4',n:'Vida no Espírito',h:4}];
const PREACHERS=['Pr. Rafael Pereira','Pr. Marcos Lima','Pra. Ana Costa','Pr. Otávio Lins'];
let _pgid=0;const PG=(t,who,sr,d,dur,ref,views,desc='',yt='',files=[],min='',vis='Interno')=>({id:'pg'+(++_pgid),t,who,sr,d,dur,ref,views,desc,yt,files,link:'',min,visibility:vis});
const PREGS=[
 PG('O Chamado de Abraão','Pr. Rafael Pereira','sr1','2026-09-15',52,'Gênesis 12:1-9',2140,'Deus chama, Abraão vai. O que isso diz sobre os nossos próprios chamados?','https://youtube.com/watch?v=aBr4a0',['Esboço-O-Chamado.pdf']),
 PG('Graça Suficiente','Pr. Marcos Lima','sr2','2026-09-08',44,'2 Coríntios 12:9',1876,'Quando a fraqueza vira lugar de encontro.','https://youtube.com/watch?v=Gr4c4'),
 PG('Identidade em Cristo','Pr. Rafael Pereira','sr3','2026-09-01',48,'Efésios 1:3-14',1420,'Quem Deus diz que você é — e por que isso muda a forma como você vive.','https://www.youtube.com/watch?v=M7lc1UVf-VE',['Slides-Identidade-em-Cristo.pdf']),
 PG('O Espírito Santo no Cotidiano','Pra. Ana Costa','sr4','2026-08-25',39,'Gálatas 5:16-25',908,'','',[],'Jovens e Adolescentes'),
 PG('Um coração grato','Pr. Otávio Lins','','2026-08-18',36,'Salmos 103',612,'Mensagem avulsa de Ação de Graças.','',[],'','Público'),
];
Object.assign(S,{pgq:'',pgf:'todas',pgv:null,preg:null});
const srById=id=>PSERIES.find(s=>s.id===id);
const pgThumb=(p,big)=>{const s=srById(p.sr),h=s?s.h:5;return `<div class="ct-th ${big?'big':''}" style="background:${thumbBg(h)}"><span class="ct-q">“</span><b>${esc(p.ref||p.t)}</b>${s?`<small>${esc(s.n)}</small>`:''}<em>${p.dur} min</em>${p.yt?`<i class="ct-play">${ic('play',big?22:16)}</i>`:''}</div>`;};
const nfmt=n=>n>=1000?(n/1000).toFixed(1).replace('.0','').replace('.',',')+' mil':String(n);
/* visibilidade padrão de Conteúdo:{min -> Restrito; senão a explícita; senão Interno */
const ctVis=o=>o.min?'Restrito':(o.visibility||'Interno');
/* chips de visibilidade (Público · Interno · Restrito) com contagem — padrão de Conteúdo */
const VIS_ALL=['Público','Interno','Restrito'];
const visChips=(act,cur,count)=>`<span class="ct-sep"></span>${VIS_ALL.map(v=>`<button class="chipf ${cur===v?'on':''}" data-a="${act}" data-v="${v}">${v}<small>${count(v)}</small></button>`).join('')}`;
function pgPage(){
 if(S.preg)return pgEdit();
  const q=norm(S.pgq),l=PREGS.filter(p=>(S.pgf==='todas'||(S.pgf==='serie'?p.sr:!p.sr))&&(!S.pgv||ctVis(p)===S.pgv)&&(!q||norm(p.t+' '+p.who+' '+p.ref+' '+(srById(p.sr)?.n||'')).includes(q))).sort((a,b)=>a.d<b.d?1:-1);
 const top=PREGS.slice().sort((a,b)=>b.views-a.views)[0];
 return `<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Pregações</h1><p class="lede">Vídeos e áudios das mensagens</p></div><div class="pact">${rpBtn('conteudo','pregacoes')}<button class="btn pri" data-a="pgNew">${ic('plus',15,2.2)}Nova pregação</button></div></header>
 <section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Pregações</span><span class="kv">${PREGS.length}</span><span class="kd">${PREGS.filter(p=>p.d>=addD(NOWD,-30)).length} no último mês</span></div><div class="k4"><span class="kl">Visualizações</span><span class="kv">${nfmt(PREGS.reduce((a,p)=>a+p.views,0))}</span><span class="kd">somando todas</span></div><div class="k4"><span class="kl">Séries</span><span class="kv">${PSERIES.length}</span><span class="kd">${PREGS.filter(p=>!p.sr).length} avulsa${PREGS.filter(p=>!p.sr).length===1?'':'s'}</span></div><div class="k4"><span class="kl">Mais assistida</span><span class="kv sp-kvt">${esc(top.t)}</span><span class="kd">${nfmt(top.views)} visualizações</span></div></section>
  <div class="ct-bar rise" style="--d:2"><label class="sbox">${ic('search',16)}<input id="pgq" placeholder="Buscar título, pregador ou passagem" value="${esc(S.pgq)}" autocomplete="off"></label>
   <div class="chips ct-scope">${[['todas','Todas'],['serie','Em série'],['avulsa','Avulsas']].map(c=>`<button class="chipf ${S.pgf===c[0]?'on':''}" data-a="pgF" data-v="${c[0]}">${c[1]}</button>`).join('')}${visChips('pgV',S.pgv,v=>PREGS.filter(p=>ctVis(p)===v).length)}</div></div>
 ${l.length?`<div class="ct-grid rise" style="--d:3">${l.map(p=>`<article class="card ct-pc" tabindex="0" data-a="pgOpen" data-v="${p.id}">${pgThumb(p)}<div class="ct-pb"><b>${esc(p.t)}</b><span class="ct-who">${avN(p.who.replace(/^Pra?\. /,''))}${esc(p.who)}</span><div class="ct-pm"><span>${fmtD(p.d)}</span><span>${ic('eye',13)}${nfmt(p.views)}</span>${p.min?`<span class="ct-min">${esc(p.min)}</span>`:''}${p.files.length?`<span>${ic('file',13)}${p.files.length}</span>`:''}</div></div></article>`).join('')}</div>`
 :'<section class="card mempty rise"><p>Nenhuma pregação aqui.</p><span>Nada corresponde a esse filtro.</span></section>'}`;
}
function pgEdit(){const p=PREGS.find(x=>x.id===S.preg);if(!p){S.preg=null;return pgPage();}
 return ctPage('sermon',p.id,{crumbs:`<span class="soft">Conteúdo</span>${ic('chevR',13,2)}<button class="lnk back" data-a="pgBack">Pregações</button>${ic('chevR',13,2)}<span>${esc(p.t)}</span>`,title:`<span id="pgH">${esc(p.t)}</span>`,sub:`${esc(p.who)} · ${fmtDate(p.d)}`,act:'<span class="who" id="pgSv">As alterações salvam sozinhas</span>',files:p.files.length},`<div class="ct-ed rise" style="--d:2"><section class="card ct-ef"><h2>Sobre a mensagem</h2><form id="pgF" class="fgrid" novalidate>
   <label class="fld wide"><span class="fl">Título</span><input name="t" value="${esc(p.t)}"></label>
   <label class="fld"><span class="fl">Pregador(a)</span><input name="who" value="${esc(p.who)}" list="pgWho" autocomplete="off"><datalist id="pgWho">${PREACHERS.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label>
   <label class="fld"><span class="fl">Data</span><input type="date" name="d" value="${p.d}"></label>
   <label class="fld"><span class="fl">Duração</span><span class="sp-unit"><input type="number" name="dur" min="1" value="${p.dur}"><em>min</em></span></label>
   <label class="fld"><span class="fl">Referência bíblica</span><span class="cm-pre">${ic('book',14)}<input name="ref" value="${esc(p.ref)}" placeholder="Ex.: Efésios 1:3-14"></span></label>
   <label class="fld wide"><span class="fl">Descrição</span><textarea class="ta" name="desc" rows="3" placeholder="Um resumo curto que aparece no app">${esc(p.desc)}</textarea></label>
   <div class="fld wide"><span class="fl">Vínculo <small>opcional</small></span><div class="ct-vin"><div class="cm-q"><button type="button" data-vin="0" class="${p.min?'':'on'}">Avulsa</button><button type="button" data-vin="1" class="${p.min?'on':''}">Ministério</button></div><span class="selw ${p.min?'':'ct-hide'}" id="pgMinW"><select name="min">${MINIS.filter(m=>m.active).map(m=>`<option ${m.n===p.min?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></div></div>
   ${nxSerField('Pregação',p.id)}
  </form><div class="ct-danger"><button class="btn ghostd" data-a="pgDel" data-v="${p.id}">Excluir pregação</button></div></section>
  <aside class="ct-side"><section class="card ct-media"><h2>${ic('play',15)} Vídeo</h2>${pgThumb(p,true)}<label class="fld"><span class="fl">Link do YouTube</span><span class="cm-pre">${ic('link',14)}<input id="pgYt" value="${esc(p.yt)}" placeholder="https://youtube.com/watch?v=…"></span><span class="hint" id="pgYtH">${p.yt?'Miniatura e duração vêm do YouTube.':'Sem vídeo? Tudo bem — dá para publicar só o áudio ou o esboço.'}</span></label></section>
   <section class="card ct-files"><div class="sh"><h2>${ic('file',15)} Arquivos</h2><button class="btn ghost sm" data-a="pgFile">${ic('upload',13)}Enviar</button></div>
    <div id="pgFl">${pgFiles(p)}</div>
    <label class="fld" style="margin-top:12px"><span class="fl">Link adicional <small>podcast, Spotify…</small></span><span class="cm-pre">${ic('link',14)}<input id="pgLk" value="${esc(p.link)}" placeholder="https://"></span></label></section></aside></div>`);
}
const pgFiles=p=>p.files.length?p.files.map((f,i)=>`<div class="ct-file"><span class="ct-fi">${f.split('.').pop().toUpperCase()}</span><span class="dkt"><b>${esc(f)}</b><span>${(1.2+i*.8).toFixed(1).replace('.',',')} MB</span></span><button class="ibtn sm" data-a="pgFileDel" data-v="${i}" aria-label="Remover">${ic('x',13)}</button></div>`).join(''):'<div class="ct-drop" data-a="pgFile">'+ic('upload',18)+'<span><b>Slides, esboço ou áudio</b><small>Arraste aqui ou clique para enviar</small></span></div>';
function pgForm(){openDlg(`${dlgHead('Nova pregação','Depois você adiciona vídeo, passagem e arquivos.')}<form id="pgNF" class="fgrid" novalidate>
  <label class="fld wide"><span class="fl">Título</span><input name="t" placeholder="Ex.: O Chamado de Abraão" autocomplete="off"></label>
  <label class="fld"><span class="fl">Pregador(a)</span><input name="who" list="pgWho2" placeholder="Nome" autocomplete="off"><datalist id="pgWho2">${PREACHERS.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label>
  <div class="fld wide"><span class="fl">Vínculo <small>opcional</small></span><div class="ct-vin"><div class="cm-q"><button type="button" data-vin="0" class="on">Avulsa</button><button type="button" data-vin="1">Ministério</button></div><span class="selw ct-hide" id="pgNMin"><select name="min">${MINIS.filter(m=>m.active).map(m=>`<option>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></div><span class="hint">Uma pregação não precisa pertencer a nenhum ministério.</span></div>
  ${nxSerField('Pregação','')}
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" disabled>Criar e continuar</button></div></form>`);
 const f=$('#pgNF'),ok=f.querySelector('[type=submit]');let vin=0;f.addEventListener('input',()=>ok.disabled=!f.t.value.trim()||!f.who.value.trim());setTimeout(()=>f.t.focus(),80);
 $$('[data-vin]',f).forEach(b=>b.onclick=()=>{vin=+b.dataset.vin;$$('[data-vin]',f).forEach(x=>x.classList.toggle('on',x===b));$('#pgNMin').classList.toggle('ct-hide',!vin);});
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{const p=PG(f.t.value.trim(),f.who.value.trim(),'',NOWD,45,'',0,'','',[],vin?f.min.value:'');PREGS.push(p);closeDlg();S.preg=p.id;render();window.scrollTo({top:0});toast('Pregação criada — complete os detalhes');},600);});}
function pgAfter(){const p=S.preg&&PREGS.find(x=>x.id===S.preg);
 const q=$('#pgq');if(q)q.addEventListener('input',e=>{S.pgq=e.target.value;const c=e.target.selectionStart;ctRe();const n=$('#pgq');n.focus();n.setSelectionRange(c,c);});
 const f=$('#pgF');if(!p||!f)return;let t;
 const sv=()=>{clearTimeout(t);$('#pgSv').textContent='Salvando…';t=setTimeout(()=>{const o={t:f.t.value.trim()||p.t,who:f.who.value.trim()||p.who,sr:p.sr,d:f.d.value||p.d,dur:+f.dur.value||p.dur,ref:f.ref.value.trim(),desc:f.desc.value.trim(),min:$('#pgMinW').classList.contains('ct-hide')?'':f.min.value,yt:$('#pgYt').value.trim(),link:$('#pgLk').value.trim()};const thumbCh=o.sr!==p.sr||o.ref!==p.ref||o.dur!==p.dur||!!o.yt!==!!p.yt;Object.assign(p,o);$('#pgH').textContent=p.t;$('.crumb>span:last-child').textContent=p.t;$('#pgSv').innerHTML=`${ic('check',13,2.4)} Salvo`;if(thumbCh){$('.ct-media .ct-th').outerHTML=pgThumb(p,true);}$('#pgYtH').textContent=p.yt?'Miniatura e duração vêm do YouTube.':'Sem vídeo? Tudo bem — dá para publicar só o áudio ou o esboço.';},500);};
 f.addEventListener('input',sv);f.addEventListener('change',sv);$('#pgYt').addEventListener('input',sv);$('#pgLk').addEventListener('input',sv);
 $$('[data-vin]',f).forEach(b=>b.onclick=()=>{$$('[data-vin]',f).forEach(x=>x.classList.toggle('on',x===b));$('#pgMinW').classList.toggle('ct-hide',b.dataset.vin==='0');sv();});
}
/* ---------- Músicas ---------- */
const SCATS=['Adoração','Louvor','Hino','Infantil'];
const KEYS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
let _sgid=0;const SG=(n,art,key,bpm,cat,yt=true,res={},min='',vis='Interno')=>({id:'sg'+(++_sgid),n,art,key,bpm,cat,yt:yt?'https://youtube.com/watch?v=x'+_sgid:'',res,min,visibility:vis});
const SONGS=[SG('Majestade','Fernandinho','G',68,'Adoração',true,{cifra:1,vs:1},'','Público'),SG('Oceanos','Hillsong','D',72,'Adoração',true,{cifra:1,mp3:1,kit:1},'','Público'),SG('Deus Cuida de Mim','Ministério Zoe','A',124,'Infantil',false,{cifra:1},'Kids'),SG('Quão Grande és Tu','Tradicional','E',80,'Hino',true,{cifra:1,mapa:1},'','Público'),SG('Aclame ao Senhor','Diante do Trono','A',132,'Louvor',true,{cifra:1,vs:1,kit:1},'Louvor'),SG('Grande é o Senhor','Adhemar de Campos','G',96,'Louvor',true,{})];
const SRES=[['cifra','Cifra','file'],['mp3','MP3','music'],['vs','VS','layers'],['kit','Kit de voz','mic'],['mapa','Mapa vocal','route']];
/* apoio ao cantor: tom com relativo, andamento com o clima, recursos legíveis */
const SG_KEY_REL={C:'Am',D:'Bm',E:'Cm',F:'Dm',G:'Em',A:'Bm',B:'C#m','C#':'D#m','D#':'F#m','F#':'A#m',Am:'C',Bm:'D',Cm:'Eb',Dm:'F',Em:'G',Fm:'Ab',Gm:'Bb'};
const sgKeyRel=k=>SG_KEY_REL[k]||'';
const BPM_FEEL=[[80,'Lento'],[100,'Moderado'],[120,'Animado'],[1e4,'Rápido']];
const bpmFeel=b=>(BPM_FEEL.find(f=>b<f[0])||[0,'Rápido'])[1];
Object.assign(S,{sgq:'',sgf:'todas',sgv:null});
const sgRes=s=>{const r=SRES.filter(x=>s.res[x[0]]);return r.length?r.map(x=>`<span class="sg-rp ${x[0]==='cifra'?'':'x'}" title="${x[1]}">${x[1]}</span>`).join(''):'<span class="sg-no">sem material</span>';};
const sgRow=s=>`<div class="sg-row" tabindex="0" data-a="sgEdit" data-v="${s.id}">
    <span class="ct-sv" style="${s.yt?`background:${thumbBg(SONGS.indexOf(s))}`:''}">${s.yt?ic('play',14):`<small>sem<br>vídeo</small>`}</span>
    <span class="ct-sn"><b>${esc(s.n)}</b><span class="sg-ar">${esc(s.art)}<i class="sg-vis nx-v-${ctVis(s)==='Público'?'pub':ctVis(s)==='Interno'?'int':'res'}">${ctVis(s)}</i>${s.min?`<i class="sg-min">${esc(s.min)}</i>`:''}</span></span>
    <span class="ct-key" title="Tom ${esc(s.key)}${sgKeyRel(s.key)?' · relativo '+esc(sgKeyRel(s.key)):''}"><b>${esc(s.key)}</b>${sgKeyRel(s.key)?`<small>${esc(sgKeyRel(s.key))}</small>`:''}</span>
    <span class="ct-bpm" style="--bt:${(60/s.bpm).toFixed(3)}s"><i></i><b>${s.bpm}</b><small>bpm · ${bpmFeel(s.bpm)}</small></span>
    <span class="ct-res">${sgRes(s)}</span></div>`;
function sgPage(){
 if(S.song&&SONGS.some(x=>x.id===S.song))return sgDetail();
  const q=norm(S.sgq),l=SONGS.filter(s=>(S.sgf==='todas'||(S.sgf==='novideo'?!s.yt:s.cat===S.sgf))&&(!S.sgv||ctVis(s)===S.sgv)&&(!q||norm(s.n+' '+s.art).includes(q)));const nov=SONGS.filter(s=>!s.yt).length;
  const cats=[...SCATS,...new Set(l.map(s=>s.cat).filter(c=>!SCATS.includes(c)))].filter(c=>l.some(s=>s.cat===c));
  const groups=cats.map(c=>({c,items:l.filter(s=>s.cat===c)}));
  return `<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Músicas</h1><p class="lede">O repertório do louvor, com tom, andamento e materiais de ensaio</p></div><div class="pact">${rpBtn('conteudo','musicas')}<button class="btn pri" data-a="sgNew">${ic('plus',15,2.2)}Nova música</button></div></header>
  <section class="card kpis4 k3 rise" style="--d:1"><div class="k4"><span class="kl">Músicas</span><span class="kv">${SONGS.length}</span><span class="kd">em ${new Set(SONGS.map(s=>s.cat)).size} categorias</span></div><div class="k4"><span class="kl">Com material de ensaio</span><span class="kv">${SONGS.filter(s=>Object.keys(s.res).length>1).length}</span><span class="kd">cifra e mais algum recurso</span></div><div class="k4"><span class="kl">Sem vídeo</span><span class="kv" style="${nov?'color:var(--st-sol)':''}">${nov}</span><span class="kd">${nov?'vale adicionar uma referência':'todas com vídeo'}</span></div></section>
  <section class="card mtab rise" style="--d:2"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="sgq" placeholder="Buscar música ou artista" value="${esc(S.sgq)}" autocomplete="off"></label><div class="chips ct-scope">${[['todas','Todas'],...SCATS.map(c=>[c,c]),['novideo','Sem vídeo']].map(c=>`<button class="chipf ${S.sgf===c[0]?'on':''}" data-a="sgF" data-v="${c[0]}">${c[1]}</button>`).join('')}${visChips('sgV',S.sgv,v=>SONGS.filter(s=>ctVis(s)===v).length)}</div></div>
   ${l.length?`<div class="sg-rep">${groups.map(g=>`<div class="sg-grp"><div class="sg-gh"><span class="sg-gt">${esc(g.c)}</span><span class="sg-gn">${g.items.length} música${g.items.length===1?'':'s'}</span></div>${g.items.map(sgRow).join('')}</div>`).join('')}</div>`:'<div class="mempty"><p>Nenhuma música aqui.</p><span>Nada corresponde a esse filtro.</span></div>'}
   <div class="tfoot"><span>${l.length} música${l.length===1?'':'s'}</span><span class="soft">O ponto pulsa no andamento da música</span></div></section>`;
}
function sgForm(id){const s=id?SONGS.find(x=>x.id===id):null,v=s?{...s,res:{...s.res}}:{n:'',art:'',key:'G',bpm:'',cat:'Louvor',yt:'',res:{},min:''};let minor=v.key.endsWith('m');let k=v.key.replace(/m$/,'');
 openDlg(`${dlgHead(s?esc(s.n):'Nova música',s?esc(s.art):'Tom e andamento ajudam a banda a ensaiar.')}<form id="sgF" class="fgrid" novalidate>
  <label class="fld"><span class="fl">Nome da música</span><input name="n" value="${esc(v.n)}" autocomplete="off"></label>
  <label class="fld"><span class="fl">Artista</span><input name="art" value="${esc(v.art)}" autocomplete="off"></label>
  <div class="fld wide"><span class="fl">Tom <b class="ct-kv" id="sgKv">${esc(k+(minor?'m':''))}</b></span><div class="ct-keys">${KEYS.map(x=>`<button type="button" class="${x===k?'on':''} ${x.includes('#')?'sh':''}" data-k="${x}">${x}</button>`).join('')}<label class="ct-min2"><input type="checkbox" id="sgMin" ${minor?'checked':''}><span>menor</span></label></div></div>
  <div class="fld"><span class="fl">Andamento</span><div class="ct-tap"><span class="sp-unit"><input type="number" name="bpm" min="30" max="240" value="${v.bpm}" placeholder="0"><em>bpm</em></span><button type="button" class="btn sec" id="sgTap">${ic('metro',15)}Tap</button></div><span class="hint" id="sgTapH">Toque no ritmo da música para medir</span></div>
  <label class="fld"><span class="fl">Categoria</span><span class="selw"><select name="cat">${SCATS.map(c=>`<option ${c===v.cat?'selected':''}>${c}</option>`).join('')}</select>${ic('updown',14)}</span></label>
  <label class="fld wide"><span class="fl">Vídeo de referência <small>opcional</small></span><span class="cm-pre">${ic('link',14)}<input name="yt" value="${esc(v.yt)}" placeholder="https://youtube.com/watch?v=…"></span></label>
  <div class="fld wide"><span class="fl">Materiais de ensaio <small>opcional</small></span><div class="ct-rpick">${SRES.map(r=>`<label><input type="checkbox" name="res" value="${r[0]}" ${v.res[r[0]]?'checked':''}><span>${ic(r[2],14)}${r[1]}</span></label>`).join('')}</div><span class="hint">Marque o que já está disponível. O envio dos arquivos fica na pasta da música.</span></div>
  <div class="fld wide"><span class="fl">Vínculo <small>opcional</small></span><div class="ct-vin"><div class="cm-q"><button type="button" data-vin="0" class="${v.min?'':'on'}">Avulsa</button><button type="button" data-vin="1" class="${v.min?'on':''}">Ministério</button></div><span class="selw ${v.min?'':'ct-hide'}" id="sgMinW"><select name="min">${MINIS.filter(m=>m.active).map(m=>`<option ${m.n===v.min?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></div></div>
  <div class="dfoot" style="justify-content:space-between">${s?`<button type="button" class="btn ghostd" data-a="sgDel" data-v="${s.id}">Excluir</button>`:'<span></span>'}<span class="row2"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" id="sgOk">${s?'Salvar':'Adicionar música'}</button></span></div></form>`,'lg');
 const f=$('#sgF'),ok=$('#sgOk');let vin=v.min?1:0;
 const chk=()=>{ok.disabled=!f.n.value.trim()||!f.art.value.trim()||!(+f.bpm.value>0);$('#sgKv').textContent=k+($('#sgMin').checked?'m':'');};
 f.addEventListener('input',chk);$('#sgMin').addEventListener('change',chk);
 $$('[data-k]',f).forEach(b=>b.onclick=()=>{k=b.dataset.k;$$('[data-k]',f).forEach(x=>x.classList.toggle('on',x===b));chk();});
 $$('[data-vin]',f).forEach(b=>b.onclick=()=>{vin=+b.dataset.vin;$$('[data-vin]',f).forEach(x=>x.classList.toggle('on',x===b));$('#sgMinW').classList.toggle('ct-hide',!vin);});
 let taps=[];$('#sgTap').onclick=e=>{const n=performance.now();taps=taps.filter(x=>n-x<2500);taps.push(n);const b=e.currentTarget;b.animate([{transform:'scale(.94)'},{transform:'none'}],{duration:120});if(taps.length>1){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);f.bpm.value=Math.round(60000/d);$('#sgTapH').textContent=`${taps.length} toques · continue para refinar`;chk();}else $('#sgTapH').textContent='Continue tocando no ritmo…';};
 chk();setTimeout(()=>f.n.focus(),80);
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{const res={};$$('[name=res]:checked',f).forEach(x=>res[x.value]=1);const o={n:f.n.value.trim(),art:f.art.value.trim(),key:k+($('#sgMin').checked?'m':''),bpm:+f.bpm.value,cat:f.cat.value,yt:f.yt.value.trim(),res,min:vin?f.min.value:''};if(s)Object.assign(s,o);else{const x=SG(o.n,o.art,o.key,o.bpm,o.cat,false,o.res,o.min);x.yt=o.yt;SONGS.push(x);}closeDlg();ctRe();toast(s?'Música atualizada':`${o.n} adicionada ao repertório`);},600);});

}
/* ---------- Jornadas ---------- */
let _jcid=0,_alid=0;const AL=(t,on=true)=>({id:'al'+(++_alid),t,on,desc:'',yt:'',ref:'',vt:'',tips:'',files:[]});
const CU=(n,desc,aulas,on=true)=>({id:'cu'+(++_jcid),n,desc,on,aulas:aulas.map(a=>AL(a))});
const PP=(n,prog,cert=false,certC=[])=>({n,prog,cert,certC});
const JORNS=[
 {id:'j1',n:'Fundamentos da Fé',icon:'anchor',h:0,wk:12,st:'ativa',visibility:'Público',courses:[CU('O que é a Fé','Fundamentos racionais e existenciais da fé cristã.',['Por que acreditar em Deus?','A fé como resposta pessoal','Fé e obras']),CU('A Palavra de Deus','Como a Bíblia foi formada, interpretada e vivida no dia a dia.',['Como a Bíblia chegou até nós','Lendo com contexto','A Palavra que transforma','Hábitos de leitura']),CU('Oração e Comunhão','A oração como diálogo com Deus, sozinho e em comunidade.',['O que é orar','O Pai Nosso','Oração em comunidade','Jejum','Perseverança'])],
  people:[PP('Gabriel Souza',[100,100,100]),PP('Isabela Rocha',[100,100,25]),PP('Fernanda Lima',[100,100,100],true,[0,1,2]),PP('Lucas Teixeira',[100,50,0]),PP('Clara Nunes',[67,0,0])],more:79},
 {id:'j2',n:'Vida de Oração',icon:'hands',h:1,wk:6,st:'ativa',visibility:'Interno',courses:[CU('Primeiros passos','Criando o hábito diário.',['Um lugar e um horário','Diário de oração']),CU('Intercessão','Orando pelos outros.',['Quem é o intercessor','Orando pela cidade','Vigílias'])],people:[PP('Renata Campos',[100,50]),PP('Igor Santana',[50,0]),PP('Sofia Barros',[100,100])],more:54},
 {id:'j3',n:'Caráter Cristão',icon:'sparkle',h:2,wk:8,st:'concluida',visibility:'Público',courses:[CU('O fruto do Espírito','Gálatas 5 na prática.',['Amor','Alegria e paz','Paciência','Domínio próprio'])],people:[PP('Daniela Rocha',[100],true,[0]),PP('Bruno Reis',[100]),PP('Marina Costa',[75])],more:36},
 {id:'j4',n:'Liderança Servidora',icon:'users',h:4,wk:10,st:'rascunho',courses:[],people:[],more:0},
];
Object.assign(S,{jf:'todas',jq:'',jv:null,jor:null,jtab:'trilha',cur:null,ctab:'det'});
const CSOLO=[
 {id:'cs1',n:'',solo:true,min:'Louvor',visibility:'Restrito',courses:[CU('Fundamentos de Louvor','Treinamento básico para novos integrantes do ministério de louvor.',['O que é adoração','Postura no altar'])],people:[PP('Helena Duarte',[100]),PP('Bruno Reis',[50]),PP('Elisa Moura',[100],true,[0])],more:0},
 {id:'cs2',n:'',solo:true,min:'Louvor',visibility:'Restrito',courses:[CU('Teoria Musical Básica','Fundamentos de teoria musical para músicos do ministério.',['Notas, escalas e acordes'])],people:[PP('Bruno Reis',[100]),PP('Diego Faria',[0])],more:0},
 {id:'cs3',n:'',solo:true,min:'',visibility:'Público',courses:[CU('Primeiros passos na Bíblia','Para quem está começando a ler a Bíblia agora.',['Como ler a Bíblia','Antigo e Novo Testamento','Montando um plano de leitura'],false)],people:[],more:0},{id:'cs4',n:'',solo:true,min:'Ensino',visibility:'Interno',courses:[CU('Teologia Sistemática','Doze aulas de teologia sistemática, da revelação ao Reino de Deus.',['Revelação e Escrituras','Doutrina de Deus','Cristologia','Pneumatologia','Antropologia bíblica','Hamartiologia','Soteriologia','Eclesiologia','Escatologia','Ordenanças: batismo e ceia','Vida cristã e santificação','Missão e Reino de Deus'])],people:[],more:0},{id:'cs5',n:'',solo:true,min:'Ensino',visibility:'Interno',courses:[CU('Introdução ao Antigo Testamento','Visão geral do Antigo Testamento, do Pentateuco aos profetas.',['Pentateuco','Livros históricos','Poetas e profetas'])],people:[],more:0},
];
(()=>{const c=JORNS[0].courses[0].aulas,o=JORNS[1].courses[0].aulas,f=CSOLO[1].courses[0].aulas;c[0].yt='https://youtube.com/watch?v=fe01';c[0].files=[{n:'Slides-Por-que-acreditar.pdf',kb:1840}];c[1].yt='https://youtube.com/watch?v=fe02';o[1].files=[{n:'Modelo-Diario-de-Oracao.pdf',kb:420},{n:'Plano-30-dias.docx',kb:96}];f[0].files=[{n:'Apostila-Teoria-Musical.pdf',kb:3260},{n:'Exercicios-escalas.pdf',kb:880},{n:'Audio-intervalos.mp3',kb:5400}];})();
/* jornada do Ministério de Ensino: cada curso é um módulo da turma (Ensino › Turmas) */
JORNS.push({id:'j5',n:'Teologia Sistemática — Fundamentos da Fé',icon:'book',h:3,wk:40,st:'ativa',visibility:'Interno',min:'Ensino',courses:[
 CU('Deus e a Revelação','Quem é Deus e como Ele se revela.',['A Revelação de Deus','Inspiração e autoridade das Escrituras','Os atributos de Deus','A Trindade']),
 CU('Cristo e a Salvação','A pessoa e a obra de Cristo, do pecado à graça.',['A pessoa de Cristo','A obra da cruz','O ser humano e o pecado','Graça, fé e justificação']),
 CU('O Espírito e a Igreja','O Espírito Santo e a vida do corpo de Cristo.',['A pessoa do Espírito Santo','Dons e fruto do Espírito','A Igreja e sua missão','Batismo e Ceia']),
 CU('Prática e Consumação','A vida cristã hoje e a esperança que vem.',['Santificação','Vida cristã no dia a dia','O Reino de Deus','A volta de Cristo'])],
 people:[PP('Larissa Pinto Rocha',[100,100,0,0]),PP('Gabriel Souza',[100,0,0,0])],more:17});
/* material de exemplo das aulas dos cursos do Ensino (Teologia Sistemática e Introdução ao Antigo Testamento) */
(()=>{const t=CSOLO[3].courses[0].aulas,a=CSOLO[4].courses[0].aulas;t[0].yt='https://youtube.com/watch?v=te01';t[0].files=[{n:'Apostila-Revelacao-e-Escrituras.pdf',kb:2140}];t[1].yt='https://youtube.com/watch?v=te02';t[2].files=[{n:'Slides-Cristologia.pdf',kb:1620},{n:'Leituras-complementares.docx',kb:210}];t[3].ref='Atos 2';t[4].yt='https://youtube.com/watch?v=te05';a[0].yt='https://youtube.com/watch?v=at01';a[0].files=[{n:'Mapa-do-Pentateuco.pdf',kb:980}];})();
const alSum=a=>{const p=[];if(a.yt)p.push(`${ic('play',11)}Vídeo`);if(a.files.length)p.push(`${ic('file',11)}${a.files.length} arquivo${a.files.length===1?'':'s'}`);if(a.ref)p.push(esc(a.ref));return p.length?p.join(' · '):`<span class="al-none">${ic('alert',11,2.4)}Sem vídeo nem arquivos</span>`;};
const alFiles=fs=>fs.length?fs.map((f,i)=>`<div class="ct-file">${fTile(f.n,38)}<span class="dkt"><b>${esc(f.n)}</b><span>${fSize(f.kb)}</span></span><button type="button" class="ibtn sm" data-a="alFDel" data-v="${i}" aria-label="Remover ${esc(f.n)}">${ic('x',13)}</button></div>`).join('')+`<button type="button" class="btn ghost sm" data-a="alFUp" style="margin-top:8px">${ic('upload',13)}Enviar mais</button>`:`<div class="ct-drop" data-a="alFUp">${ic('upload',18)}<span><b>Apostila, slides, áudio ou exercícios</b><small>Arraste aqui ou clique para enviar · PDF, DOCX, PPTX, MP3 até 50 MB</small></span></div>`;
const jById=id=>JORNS.find(j=>j.id===id)||CSOLO.find(j=>j.id===id);
Object.assign(S,{csq:'',csf:'todos',csv:null});
const csAll=()=>{const seen=new Set(),out=[];[...JORNS.flatMap(j=>j.courses.map(c=>({c,j}))),...CSOLO.map(j=>({c:j.courses[0],j}))].forEach(r=>{if(seen.has(r.c.id))return;seen.add(r.c.id);out.push(r);});return out;};
const csKind=r=>r.j.solo?(r.j.min?'min':'av'):'jor';
function csPage(){
 if(S.jor&&S.cur)return cuDetail();
 const all=csAll(),q=norm(S.csq),n=k=>all.filter(r=>csKind(r)===k).length;
 const l=all.filter(r=>(S.csf==='todos'||csKind(r)===S.csf)&&(!q||norm(r.c.n+' '+r.c.desc+' '+(r.j.n||'')+' '+(r.j.min||'')).includes(q)));
 return `<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Cursos</h1><p class="lede">Conteúdo estruturado em aulas — avulso, em jornada ou de um ministério</p></div><div class="pact">${rpBtn('conteudo','cursos')}<button class="btn pri" data-a="csNew">${ic('plus',15,2.2)}Novo curso</button></div></header>
 <section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Cursos</span><span class="kv">${all.length}</span><span class="kd">${all.filter(r=>r.c.on).length} ativos</span></div><div class="k4"><span class="kl">Em jornadas</span><span class="kv">${n('jor')}</span><span class="kd">dentro de ${JORNS.filter(j=>j.courses.length).length} trilhas</span></div><div class="k4"><span class="kl">De ministérios</span><span class="kv">${n('min')}</span><span class="kd">${n('av')} avulso${n('av')===1?'':'s'}</span></div><div class="k4"><span class="kl">Aulas no total</span><span class="kv">${all.reduce((a,r)=>a+r.c.aulas.length,0)}</span><span class="kd">somando todos os cursos</span></div></section>
 <section class="card mtab rise" style="--d:2"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="csq" placeholder="Buscar curso, jornada ou ministério" value="${esc(S.csq)}" autocomplete="off"></label><div class="chips">${[['todos','Todos',all.length],['av','Avulsos',n('av')],['jor','Em jornada',n('jor')],['min','De ministério',n('min')]].map(c=>`<button class="chipf ${S.csf===c[0]?'on':''}" data-a="csF" data-v="${c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  ${l.length?`<div class="trow cs thead"><span>Curso</span><span>Vínculo</span><span>Aulas</span><span>Progresso</span><span>Status</span><span></span></div>${l.map(r=>{const ci=r.j.courses.indexOf(r.c),pr=pAvg(r.j.people.map(p=>p.prog[ci]||0)),k=csKind(r),mn=MINIS.find(m=>m.n===r.j.min);return `<div class="trow cs ${r.c.on?'':'off'}" tabindex="0" data-a="csOpen" data-v="${r.j.id}|${r.c.id}">
   <span class="tn"><span class="htile" style="--s:38px;background:${k==='jor'?thumbBg(r.j.h):k==='min'?`var(--tone-${mn?.tone||'ceu'})`:'var(--surface-2)'};color:${k==='jor'?'#fff':k==='min'?`var(--tone-${mn?.tone||'ceu'}-ink)`:'var(--ink-muted)'}">${ic(k==='jor'?r.j.icon:k==='min'?(mn?.icon||'users'):'book',17)}</span><span class="hn"><b>${esc(r.c.n)}</b><span>${esc(r.c.desc)}</span></span></span>
   <span class="cs-v">${k==='jor'?`<span class="cs-vb">${ic('route',12)}${esc(r.j.n)}<small>curso ${ci+1}/${r.j.courses.length}</small></span>`:k==='min'?`<span class="cs-vb">${ic('users',12)}Ministério de ${esc(r.j.min)}</span>`:'<span class="soft">Avulso</span>'}</span>
   <span class="cs-a"><b>${r.c.aulas.length}</b> aulas</span>
   <span class="cs-p">${r.j.people.length?`<span class="tr"><i style="width:${pr}%"></i></span><small>${pr}% · ${r.j.people.length+(r.j.more||0)} inscritos</small>`:'<small class="soft">Sem inscritos</small>'}</span>
   <span class="ts">${r.c.on?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Ativo</span>':'<span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>Inativo</span>'}</span><span class="tc">${ic('chevR',16)}</span></div>`;}).join('')}`:'<div class="mempty"><p>Nenhum curso aqui.</p><span>Nada corresponde a esse filtro.</span></div>'}
  <div class="tfoot"><span>${l.length} curso${l.length===1?'':'s'}</span><span class="soft">Jornada é só um agrupamento de cursos que já existem</span></div></section>`;
}
function csForm(){const jo=JORNS.filter(j=>j.st!=='concluida');openDlg(`${dlgHead('Novo curso','Depois você monta as aulas.')}<form id="csF" class="fgrid one" novalidate>
  <label class="fld"><span class="fl">Nome</span><input name="n" autocomplete="off" placeholder="Ex.: Teoria Musical Básica"></label>
  <label class="fld"><span class="fl cm-cnt">Descrição <small id="csDc">0/500</small></span><textarea class="ta" name="desc" rows="3" maxlength="500"></textarea></label>
  <div class="fld"><span class="fl">Vínculo <small>opcional</small></span><div class="ct-vin"><div class="cm-q">${[['av','Avulso'],['jor','Jornada'],['min','Ministério']].map((x,i)=>`<button type="button" data-cv="${x[0]}" class="${i?'':'on'}">${x[1]}</button>`).join('')}</div></div>
   <span class="selw ct-hide" id="csJ" style="margin-top:8px"><select name="j">${jo.map(j=>`<option value="${j.id}">${esc(j.n)} · entra como curso ${j.courses.length+1}</option>`).join('')}</select>${ic('updown',14)}</span>
   <span class="selw ct-hide" id="csM" style="margin-top:8px"><select name="min">${MINIS.filter(m=>m.active).map(m=>`<option>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span>
   <span class="hint">Um curso não precisa pertencer a nenhuma jornada ou ministério.</span></div>
  <label class="tog wide"><input type="checkbox" name="cert" checked><span class="sw"></span><span><b>Gera certificado</b><small>Quem concluir o curso recebe um certificado, emitido sozinho pela Secretaria.</small></span></label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" disabled>Criar e montar aulas</button></div></form>`);
 const f=$('#csF'),ok=f.querySelector('[type=submit]');let cv='av';f.addEventListener('input',()=>{ok.disabled=!f.n.value.trim();$('#csDc').textContent=`${f.desc.value.length}/500`;});setTimeout(()=>f.n.focus(),80);
 $$('[data-cv]',f).forEach(b=>b.onclick=()=>{cv=b.dataset.cv;$$('[data-cv]',f).forEach(x=>x.classList.toggle('on',x===b));$('#csJ').classList.toggle('ct-hide',cv!=='jor');$('#csM').classList.toggle('ct-hide',cv!=='min');});
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{const c=CU(f.n.value.trim(),f.desc.value.trim(),[]);c.cert=f.cert.checked;let j;
  if(cv==='jor'){j=jById(f.j.value);j.courses.push(c);j.people.forEach(p=>p.prog.push(0));}else{j={id:'cs'+Date.now(),n:'',solo:true,min:cv==='min'?f.min.value:'',courses:[c],people:[],more:0};CSOLO.push(j);}
  closeDlg();S.jor=j.id;S.cur=c.id;S.ctab='aulas';ctGo();toast('Curso criado — adicione as aulas');},600);});}
const cuById=(j,id)=>j.courses.find(c=>c.id===id);
const pAvg=pr=>pr.length?Math.round(pr.reduce((a,b)=>a+b,0)/pr.length):0;
const jProg=j=>j.people.length?Math.round(j.people.reduce((a,p)=>a+pAvg(p.prog),0)/j.people.length):0;
const jCount=j=>j.people.length+j.more;
const JST={ativa:['Ativa','var(--st-int)','var(--st-int-bg)'],rascunho:['Rascunho','var(--ink-muted)','var(--surface-2)'],concluida:['Concluída','var(--brand-text)','var(--brand-soft)']};
const jPill=s=>`<span class="stp" style="--c:${JST[s][1]};--b:${JST[s][2]}"><i></i>${JST[s][0]}</span>`;
const ring=(pct,sz=56,col)=>{const r=(sz-8)/2,c=2*Math.PI*r;return `<svg class="ct-ring" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${col||'var(--brand)'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-pct/100)}" transform="rotate(-90 ${sz/2} ${sz/2})" style="--c:${c}"/><text x="50%" y="50%" dy=".35em" text-anchor="middle">${pct}%</text></svg>`;};
function joPage(){
 if(S.jor&&S.cur)return cuDetail();if(S.jor)return joDetail();
  const q=norm(S.jq),l=JORNS.filter(j=>(S.jf==='todas'||j.st===S.jf)&&(!S.jv||ctVis(j)===S.jv)&&(!q||norm(j.n).includes(q)));const act=JORNS.filter(j=>j.st==='ativa');
 return `<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Jornadas</h1><p class="lede">Trilhas de discipulado em várias semanas, curso a curso</p></div><div class="pact">${rpBtn('conteudo','jornadas')}<button class="btn pri" data-a="joNew">${ic('plus',15,2.2)}Nova jornada</button></div></header>
 <section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Jornadas ativas</span><span class="kv">${act.length}</span><span class="kd">${JORNS.length-act.length} entre rascunho e concluídas</span></div><div class="k4"><span class="kl">Pessoas inscritas</span><span class="kv">${JORNS.reduce((a,j)=>a+jCount(j),0)}</span><span class="kd">somando todas</span></div><div class="k4"><span class="kl">Progresso médio</span><span class="kv">${Math.round(act.reduce((a,j)=>a+jProg(j),0)/Math.max(1,act.length))}<small style="font-size:.55em">%</small></span><span class="kd">nas jornadas ativas</span></div><div class="k4"><span class="kl">Aguardando emissão</span><span class="kv" style="color:var(--st-int)">${JORNS.reduce((a,j)=>a+j.people.filter(p=>pAvg(p.prog)===100&&!p.cert).length,0)}</span><span class="kd">concluíram e a Secretaria ainda não emitiu</span></div></section>
 <div class="ct-bar rise" style="--d:2"><label class="sbox">${ic('search',16)}<input id="jq" placeholder="Buscar jornada" value="${esc(S.jq)}" autocomplete="off"></label><div class="chips ct-scope">${[['todas','Todas'],['ativa','Ativas'],['concluida','Concluídas'],['rascunho','Rascunho']].map(c=>`<button class="chipf ${S.jf===c[0]?'on':''}" data-a="joF" data-v="${c[0]}">${c[1]}<small>${c[0]==='todas'?JORNS.length:JORNS.filter(j=>j.st===c[0]).length}</small></button>`).join('')}${visChips('joV',S.jv,v=>JORNS.filter(j=>ctVis(j)===v).length)}</div></div>
 <div class="ct-jg rise" style="--d:3">${l.map(j=>{const pr=jProg(j),au=j.courses.reduce((a,c)=>a+c.aulas.length,0);return `<article class="card ct-jc" tabindex="0" data-a="joOpen" data-v="${j.id}"><div class="ct-jh" style="background:${thumbBg(j.h)}"><span class="ct-ji">${ic(j.icon,22)}</span>${jPill(j.st)}</div>
  <div class="ct-jb"><b>${esc(j.n)}</b><span class="ct-jm">${j.wk} semanas · ${j.courses.length} curso${j.courses.length===1?'':'s'} · ${au} aulas</span>
   <div class="ct-path">${j.courses.length?j.courses.map((c,i)=>`<i title="${esc(c.n)}" class="${pAvg(j.people.map(p=>p.prog[i]||0))>=60?'hi':''}"></i>`).join('<em></em>'):'<span class="soft">Nenhum curso ainda</span>'}</div>
   <footer>${j.people.length?`<span class="avs">${j.people.slice(0,4).map(p=>avN(p.n)).join('')}</span><span class="ct-jn"><b>${jCount(j)}</b> inscritos</span>`:'<span class="soft">Sem inscritos</span>'}${ring(pr,52,j.st==='concluida'?'var(--st-int)':'var(--brand)')}</footer></div></article>`;}).join('')}
  <button class="cm-badd" data-a="joNew" style="min-height:300px"><span>${ic('plus',20,2)}</span><b>Nova jornada</b><small>Uma trilha com vários cursos</small></button></div>`;
}
function joHead(j,crumbs,title,sub,kpis,tabs,tab,act,pact){
 return `<nav class="crumb rise">${crumbs}</nav><header class="card prof rise" style="--d:1"><div class="pid"><div class="pn"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1>${title}</h1>${act||''}</div><p>${sub}</p></div></div>${pact?`<div class="pact">${pact}</div>`:''}
  <div class="ikpi hk">${kpis.map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
  <div class="ptabs" role="tablist">${tabs.map(t=>`<button role="tab" class="${tab===t[0]?'on':''}" data-a="${t[2]}" data-v="${t[0]}">${t[1]}${t[3]!=null?`<small>${t[3]}</small>`:''}</button>`).join('')}<span class="tind"></span></div></header>`;
}
function joDetail(){const j=jById(S.jor);if(!j){S.jor=null;return joPage();}const apt=j.people.filter(p=>pAvg(p.prog)===100&&!p.cert).length;
 return joHead(j,`<span class="soft">Conteúdo</span>${ic('chevR',13,2)}<button class="lnk back" data-a="joBack">Jornadas</button>${ic('chevR',13,2)}<span>${esc(j.n)}</span>`,
  `<input class="ct-tin" id="joT" size="${j.n.length+1}" value="${esc(j.n)}" aria-label="Nome da jornada">`,`${j.courses.length} cursos na trilha · <span class="ct-wk"><input id="joW" type="number" min="1" value="${j.wk}"> semanas</span>`,
  [[j.courses.length,'Cursos'],[j.courses.reduce((a,c)=>a+c.aulas.length,0),'Aulas'],[jCount(j),'Inscritos'],[jProg(j)+'<small class="kof">%</small>','Progresso médio']],
  [['trilha','Trilha','joTab',j.courses.length],['insc','Progresso','joTab',null],['cert','Certificados','joTab',apt||null],['cmt','Comentários','joTab',cmtList('learning.journey:'+j.id).length||null],['uso','Usos','joTab',null]],S.jtab,
  `<span class="ct-stsel">${jPill(j.st)}<select id="joSt" aria-label="Status">${Object.entries(JST).map(([k,v])=>`<option value="${k}" ${k===j.st?'selected':''}>${v[0]}</option>`).join('')}</select></span>`)
 +`<div class="rise" style="--d:2">${S.jtab==='trilha'?joTrail(j):S.jtab==='insc'?peopleTab(j.people,j.courses,null,j.more):S.jtab==='uso'?ctUsesCard('journey',j.id):S.jtab==='cmt'?cmtCard('learning.journey',j.id):certTab(j,null)}</div>`;
}
function joTrail(j){const ens=j.min==='Ensino';return `<section class="card ct-trail"><div class="sh"><p class="who" style="margin:0">${ic('grip',13,2)} Arraste para mudar a ordem. Quem se inscreve faz os cursos nessa sequência.</p><button class="btn pri sm" data-a="cuLink">${ic('plus',14,2.2)}Vincular curso</button></div>
 <label class="tog" style="margin:4px 0 14px"><input type="checkbox" data-cert="journey|${j.id}" ${j.cert===false?'':'checked'}><span class="sw"></span><span><b>Gera certificado</b><small>Ao concluir todos os cursos da jornada</small></span></label>
 <label class="fld" style="max-width:420px;margin-bottom:14px"><span class="fl">Ministério <small>opcional</small></span><span class="selw"><select id="joMin"><option value="">Nenhum</option>${MINIS.filter(m=>m.active).map(m=>`<option ${m.n===j.min?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span><span class="hint">Jornada do Ministério de Ensino pode virar turma: cada curso é um módulo.</span></label>
 <ol class="ct-tl" id="cuList">${j.courses.map((c,i)=>{const pr=pAvg(j.people.map(p=>p.prog[i]||0));return `<li data-id="${c.id}" class="${c.on?'':'off'}"><span class="ct-node">${i+1}</span><div class="ct-cc${ens?' ens':''}" tabindex="0" data-a="cuOpen" data-v="${c.id}"><span class="cm-grip" title="Arraste para reordenar">${ic('grip',14,2)}</span>
  <div class="ct-ccb"><b>${esc(c.n)}${c.on?'':' <span class="stp" style="--c:var(--ink-muted);--b:var(--surface-2)"><i></i>Inativo</span>'}</b><span>${esc(c.desc)}</span>${ens?`<small class="ens-res">${ensModResumo(ensCursoKey(c))}</small>`:''}</div>
  <span class="ct-ccm"><b>${c.aulas.length}</b> aulas</span><span class="ct-ccp"><span class="tr"><i style="width:${pr}%"></i></span><small>${pr}% concluído</small></span>${ens?`<button type="button" class="btn sec sm" data-a="ensCfgMod" data-v="${ensCursoKey(c)}^mod^j^${j.id}" title="Regras e prova do módulo">${ic('pen',13)}Configurar</button>`:''}<button type="button" class="ibtn sm" data-a="cuUnlink" data-v="${c.id}" aria-label="Desvincular curso" title="Desvincular da jornada">${ic('x',14)}</button>${ic('chevR',16)}</div></li>`;}).join('')}
  <li class="ct-addn"><span class="ct-node add">${ic('plus',14,2.2)}</span><button class="ct-cc add" data-a="cuLink"><b>Vincular curso</b><span>Escolha um curso que já existe — as aulas continuam no próprio curso</span></button></li></ol></section>`;}
function peopleTab(people,courses,ci,more){
 return `<section class="card mtab"><div class="trow pp thead"><span>Pessoa</span><span>Progresso</span><span>${ci==null?'Onde está':'Aulas'}</span><span>Certificado</span></div>${people.map(p=>{const pr=ci==null?pAvg(p.prog):p.prog[ci]||0,cur=ci==null?p.prog.findIndex(x=>x<100):-1,cert=ci==null?p.cert:p.certC.includes(ci);return `<div class="trow pp"><span class="tn">${avN(p.n)}<b>${esc(p.n)}</b></span>
  <span class="ct-pg"><span class="tr ${pr===100?'done':''}"><i style="width:${pr}%"></i></span><b>${pr}%</b></span>
  <span class="ct-where">${ci==null?(cur<0?`<span class="sp-ok">${ic('check',13,2.4)}Concluiu a trilha</span>`:`Curso ${cur+1} de ${courses.length} · <span class="soft">${esc(courses[cur]?.n||'')}</span>`):`${Math.round(pr/100*courses[ci].aulas.length)} de ${courses[ci].aulas.length}`}</span>
  <span class="ts">${cert?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Emitido</span>':pr===100?'<span class="stp" style="--c:var(--brand-text);--b:var(--brand-soft)"><i></i>Aguardando emissão</span>':`<span class="soft">Falta ${100-pr}%</span>`}</span></div>`;}).join('')}
  ${more?`<div class="tfoot"><span>Mostrando ${people.length} de ${people.length+more} inscritos</span><button class="lnk" data-a="soon" data-v="Lista completa">Ver todos</button></div>`:''}</section>`;
}
function certTab(j,ci){const pc=p=>ci==null?pAvg(p.prog):p.prog[ci]||0,has=p=>ci==null?p.cert:p.certC.includes(ci);const apt=j.people.filter(p=>pc(p)===100&&!has(p)),em=j.people.filter(has);
 return `<div class="sx-note" style="--c:var(--brand-text)">${ic('info',17,2)}<span><b>Os certificados saem sozinhos pela Secretaria.</b> <small>Quem aparece aguardando ficou sem modelo ou teve algum problema; a Secretaria emite à mão.</small></span></div><section class="card ct-certs"><div class="ct-chd"><div class="ct-cst"><div><b>${em.length}</b><span>emitidos</span></div><div><b style="color:var(--brand-text)">${apt.length}</b><span>aguardando emissão</span></div><div><b>${j.people.length-em.length-apt.length}</b><span>ainda cursando</span></div></div></div>
  <div class="ct-cl">${j.people.map((p,i)=>{const pr=pc(p),h=has(p);return `<div class="ct-cr ${h?'em':pr===100?'apt':''}"><span class="ct-cert">${ic('award',18)}</span><span class="dkt"><b>${esc(p.n)}</b><span>${pr}% ${ci==null?'da trilha':'do curso'}</span></span>
  ${h?`<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Emitido</span><button class="btn ghost sm" data-a="soon" data-v="Certificado em PDF">${ic('file',13)}PDF</button>`:pr===100?`<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Aguardando emissão</span>`:`<span class="ct-lock" title="Libera quando chegar a 100%">${ic('lock',12)}Falta ${100-pr}%</span>`}</div>`;}).join('')}</div></section>`;}
function cuDetail(){const j=jById(S.jor),c=j&&cuById(j,S.cur);if(!c){S.cur=null;if(S.active==='cursos'){S.jor=null;return csPage();}return joDetail();}const ci=j.courses.indexOf(c),inC=S.active==='cursos';
 if(S.aula){const au=c.aulas.find(x=>x.id===S.aula);if(au)return alPage(j,c,au);S.aula=null;}
 return joHead(j,inC?`<span class="soft">Conteúdo</span>${ic('chevR',13,2)}<button class="lnk back" data-a="cuBack">Cursos</button>${ic('chevR',13,2)}<span>${esc(c.n)}</span>`:`<span class="soft">Conteúdo</span>${ic('chevR',13,2)}<button class="lnk back" data-a="joBack">Jornadas</button>${ic('chevR',13,2)}<button class="lnk back" data-a="cuBack">${esc(j.n)}</button>${ic('chevR',13,2)}<span>${esc(c.n)}</span>`,
  esc(c.n),j.solo?(j.min?`Curso do Ministério de ${esc(j.min)}`:'Curso avulso'):`Curso ${ci+1} de ${j.courses.length} na trilha ${esc(j.n)}`,[[c.aulas.length,'Aulas'],[c.aulas.filter(a=>a.on).length,'Ativas'],[j.people.length,'Cursando'],[pAvg(j.people.map(p=>p.prog[ci]||0))+'<small class="kof">%</small>','Progresso médio']],
  [['det','Detalhes','cuTab',null],['aulas','Aulas','cuTab',c.aulas.length],['insc','Progresso','cuTab',null],['cert','Certificados','cuTab',null],['cmt','Comentários','cuTab',cmtList('learning.course:'+c.id).length||null],['uso','Usos','cuTab',null]],S.ctab,
  `<span class="ct-stsel" title="Mudar o status"><span class="stp" style="--c:${c.on?'var(--st-int)':'var(--ink-muted)'};--b:${c.on?'var(--st-int-bg)':'var(--surface-2)'}"><i></i>${c.on?'Ativo':'Inativo'}</span><select id="cuOn" aria-label="Status do curso"><option value="1" ${c.on?'selected':''}>Ativo</option><option value="0" ${c.on?'':'selected'}>Inativo</option></select></span>`)
 +`<div class="rise" style="--d:2">${S.ctab==='det'?`<section class="card ct-cdet"><form id="cuF" class="fgrid one" novalidate><label class="fld"><span class="fl">Nome do curso</span><input name="n" value="${esc(c.n)}"></label><label class="fld"><span class="fl cm-cnt">Descrição <small id="cuDc">${c.desc.length}/500</small></span><textarea class="ta" name="desc" rows="5" maxlength="500">${esc(c.desc)}</textarea></label><p class="hint ct-autosv">${ic('check',13,2.4)}As alterações salvam sozinhas. <span id="cuSv"></span></p></form>
   <aside class="ct-cpos">${j.solo?`<p class="fl">Vínculo</p><div class="ct-vin"><div class="cm-q"><button type="button" data-sv="0" class="${j.min?'':'on'}">Avulso</button><button type="button" data-sv="1" class="${j.min?'on':''}">Ministério</button></div></div><span class="selw ${j.min?'':'ct-hide'}" id="cuMinW" style="margin-top:8px"><select id="cuMin">${MINIS.filter(m=>m.active).map(m=>`<option ${m.n===j.min?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span><p class="hint" style="margin:8px 0 0">Para colocar este curso numa trilha, adicione-o a uma jornada.</p>`:`<p class="fl">Posição na trilha</p><ol>${j.courses.map((x,i)=>`<li class="${x===c?'on':''}"><i>${i+1}</i>${esc(x.n)}</li>`).join('')}</ol><button class="lnk" data-a="cuTrail">Mudar a ordem na trilha ${ic('arrowR',13,2)}</button>`}<label class="tog ct-ctog"><input type="checkbox" data-cert="course|${c.id}" ${c.cert===false?'':'checked'}><span class="sw"></span><span><b>Gera certificado</b><small>Ao concluir o curso</small></span></label><div class="ct-cdz"><button class="btn ghostd sm" data-a="cuDel" data-v="${c.id}">${ic('x',13,2.2)}Excluir curso</button></div></aside></section>`
  :S.ctab==='aulas'?`<section class="card ct-trail"><div class="sh"><p class="who" style="margin:0">${ic('grip',13,2)} Arraste para reordenar. Clique numa aula para editar vídeo, arquivos, versículo e texto.</p><button class="btn pri sm" data-a="alNew">${ic('plus',14,2.2)}Adicionar aula</button></div>
   <ol class="ct-al" id="alList">${c.aulas.map((a,i)=>`<li data-id="${a.id}" class="${a.on?'':'off'}"><span class="cm-grip">${ic('grip',14,2)}</span><span class="ct-an">${i+1}</span><button class="ct-at" data-a="alEdit" data-v="${a.id}"><b>${esc(a.t)}</b><span>${alSum(a)}</span></button><label class="tog cm-bt"><input type="checkbox" data-al="${a.id}" ${a.on?'checked':''}><span class="sw"></span><span>${a.on?'Ativa':'Oculta'}</span></label><button class="ibtn sm" data-a="alDel" data-v="${a.id}" aria-label="Excluir aula">${ic('x',13)}</button></li>`).join('')}</ol>
   ${c.aulas.length?'':'<div class="mempty"><p>Nenhuma aula ainda.</p><span>Comece pela primeira — o título basta.</span></div>'}</section>`
  :S.ctab==='insc'?peopleTab(j.people,j.courses,ci,0):S.ctab==='uso'?ctUsesCard('course',c.id):S.ctab==='cmt'?cmtCard('learning.course',c.id):certTab(j,ci)}</div>`;
}
function ctAfter(){
 requestAnimationFrame(()=>{if($('.tind'))tabInd();});
 if(S.active==='pregacoes')pgAfter();
 if(S.active==='material')mtAfter();
 const sq=$('#sgq');if(sq)sq.addEventListener('input',e=>{S.sgq=e.target.value;const c=e.target.selectionStart;ctRe();const n=$('#sgq');n.focus();n.setSelectionRange(c,c);});
 const cq=$('#csq');if(cq)cq.addEventListener('input',e=>{S.csq=e.target.value;const c=e.target.selectionStart;ctRe();const n=$('#csq');n.focus();n.setSelectionRange(c,c);});
 const jq=$('#jq');if(jq)jq.addEventListener('input',e=>{S.jq=e.target.value;const c=e.target.selectionStart;ctRe();const n=$('#jq');n.focus();n.setSelectionRange(c,c);});
 const j=S.jor&&jById(S.jor);if(!j)return;
 const T=$('#joT');if(T){const fit=()=>{const m=document.createElement('span');m.style.cssText=`position:absolute;visibility:hidden;white-space:pre;font:${getComputedStyle(T).font};letter-spacing:${getComputedStyle(T).letterSpacing}`;m.textContent=T.value||'x';document.body.appendChild(m);T.style.width=(m.offsetWidth+16)+'px';m.remove();};fit();T.addEventListener('input',fit);T.addEventListener('change',()=>{const v=T.value.trim();if(!v){T.value=j.n;return;}j.n=v;$('.crumb>span:last-child').textContent=v;toast('Nome salvo');});$('#joW').addEventListener('change',e=>{j.wk=Math.max(1,+e.target.value||j.wk);toast('Duração salva');});
  const jm=$('#joMin');if(jm)jm.addEventListener('change',e=>{j.min=e.target.value;ctRe();toast(j.min?`Jornada do Ministério de ${j.min}`:'Jornada sem ministério');});
  $('#joSt').addEventListener('change',e=>{j.st=e.target.value;ctRe();toast(`Jornada marcada como ${JST[j.st][0].toLowerCase()}`);});}
 sortable($('#cuList'),'li[data-id]','.cm-grip',ids=>{const old=j.courses.slice(),oldP=j.people.map(p=>[p.prog.slice(),p.certC.slice()]);const idx=ids.map(id=>j.courses.findIndex(c=>c.id===id));if(idx.every((x,i)=>x===i))return;j.courses=idx.map(i=>old[i]);j.people.forEach(p=>{p.prog=idx.map(i=>p.prog[i]||0);p.certC=p.certC.map(c=>idx.indexOf(c));});ctRe();toast('Ordem da trilha atualizada',()=>{j.courses=old;j.people.forEach((p,k)=>{p.prog=oldP[k][0];p.certC=oldP[k][1];});ctRe();});});
 const c=S.cur&&cuById(j,S.cur);if(!c)return;
 $$('[data-sv]').forEach(b=>b.onclick=()=>{const on=b.dataset.sv==='1';j.min=on?$('#cuMin').value:'';ctRe();toast(on?`Vinculado ao Ministério de ${j.min}`:'Agora é um curso avulso');});const cm=$('#cuMin');if(cm)cm.addEventListener('change',()=>{j.min=cm.value;ctRe();toast(`Vinculado ao Ministério de ${j.min}`);});
 $('#cuOn').addEventListener('change',e=>{if(e.target.value!=='1'){e.target.value='1';afcCurso(j,c);return;}c.on=true;ctRe();toast('Curso ativo na trilha');});
 const f=$('#cuF');if(f){let t;f.addEventListener('input',()=>{$('#cuDc').textContent=`${f.desc.value.length}/500`;clearTimeout(t);$('#cuSv').textContent='Salvando…';t=setTimeout(()=>{c.n=f.n.value.trim()||c.n;c.desc=f.desc.value.trim();$('.prof h1').textContent=c.n;$('.crumb>span:last-child').textContent=c.n;$('.ct-cpos li.on').lastChild.textContent=c.n;$('#cuSv').innerHTML=`${ic('check',12,2.4)} Salvo`;},500);});}
 sortable($('#alList'),'li[data-id]','.cm-grip',ids=>{const old=c.aulas.slice();const n=ids.map(id=>c.aulas.find(a=>a.id===id));if(n.every((a,i)=>a===old[i]))return;c.aulas=n;ctRe();toast('Ordem das aulas atualizada',()=>{c.aulas=old;ctRe();});});
 $$('[data-al]').forEach(i=>i.addEventListener('change',()=>{const a=c.aulas.find(x=>x.id===i.dataset.al);a.on=i.checked;ctRe();}));
}
const ctRe=()=>{const y=window.scrollY;render();window.scrollTo(0,y);};
const ctGo=()=>{S.cttK=null;render();window.scrollTo({top:0});};
function simpleForm(title,sub,fields,label,onOk){openDlg(`${dlgHead(title,sub)}<form id="smF" class="fgrid one" novalidate>${fields}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" disabled>${label}</button></div></form>`,'sm');
 const f=$('#smF'),ok=f.querySelector('[type=submit]'),req=$$('[data-req]',f);const chk=()=>ok.disabled=req.some(x=>!x.value.trim());f.addEventListener('input',chk);chk();setTimeout(()=>f.querySelector('input,textarea')?.focus(),80);
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{closeDlg();onOk(f);},500);});}
const CTA={
 pgNew:()=>pgForm(),pgOpen:v=>{S.preg=v;ctGo();},pgBack:()=>{S.preg=null;ctGo();},
  pgF:v=>{S.pgf=v;S.pgv=null;ctRe();},pgV:v=>{S.pgv=S.pgv===v?null:v;S.pgf='todas';ctRe();},
 pgFile:()=>{const p=PREGS.find(x=>x.id===S.preg);p.files.push(['Esboço','Slides','Áudio'][p.files.length%3]+'-'+p.t.split(' ').slice(0,2).join('-')+(p.files.length%3===2?'.mp3':'.pdf'));$('#pgFl').innerHTML=pgFiles(p);toast('Arquivo enviado');},
 pgFileDel:v=>{const p=PREGS.find(x=>x.id===S.preg),f=p.files.splice(+v,1)[0];$('#pgFl').innerHTML=pgFiles(p);toast(`${f} removido`,()=>{p.files.splice(+v,0,f);$('#pgFl').innerHTML=pgFiles(p);});},
 pgDel:v=>{const p=PREGS.find(x=>x.id===v);confirmDel({title:'Excluir esta pregação?',body:`“${esc(p.t)}” sai do app, junto com os arquivos anexados.`,onConfirm:()=>{const i=PREGS.indexOf(p);PREGS.splice(i,1);S.preg=null;ctGo();toast('Pregação excluída',()=>{PREGS.splice(i,0,p);ctRe();});}});},
 sgNew:()=>sgForm(),sgEdit:v=>sgForm(v),sgF:v=>{S.sgf=v;S.sgv=null;ctRe();},sgV:v=>{S.sgv=S.sgv===v?null:v;S.sgf='todas';ctRe();},
 sgDel:v=>{const s=SONGS.find(x=>x.id===v);confirmDel({title:`Excluir ${esc(s.n)}?`,body:'Ela sai do repertório e das escalas futuras de louvor.',onConfirm:()=>{const i=SONGS.indexOf(s);SONGS.splice(i,1);S.song=null;ctRe();toast('Música excluída',()=>{SONGS.splice(i,0,s);ctRe();});}});},
 joF:v=>{S.jf=v;S.jv=null;ctRe();},joV:v=>{S.jv=S.jv===v?null:v;S.jf='todas';ctRe();},joOpen:v=>{S.jor=v;S.jtab='trilha';S.cur=null;ctGo();},joBack:()=>{S.jor=null;S.cur=null;ctGo();},joTab:v=>{S.jtab=v;ctRe();},
 joNew:()=>simpleForm('Nova jornada','Uma trilha de discipulado com vários cursos.',`<label class="fld"><span class="fl">Título</span><input name="n" data-req placeholder="Ex.: Liderança Servidora" autocomplete="off"></label><div class="fld"><span class="fl">Ícone</span><div class="cm-sw ct-icp">${['anchor','hands','sparkle','book','flame','heart'].map((x,i)=>`<label><input type="radio" name="icon" value="${x}" ${i?'':'checked'}><span>${ic(x,16)}</span></label>`).join('')}</div></div><label class="fld"><span class="fl">Duração</span><span class="sp-unit"><input type="number" name="wk" value="8" min="1"><em>semanas</em></span></label><label class="fld"><span class="fl">Ministério <small>opcional</small></span><span class="selw"><select name="min"><option value="">Nenhum</option>${MINIS.filter(m=>m.active).map(m=>`<option>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></label><label class="tog wide"><input type="checkbox" name="cert" checked><span class="sw"></span><span><b>Gera certificado</b><small>Quem concluir todos os cursos recebe um certificado, emitido por quem tem Conteúdo.</small></span></label>`,'Criar jornada',f=>{const j={id:'j'+Date.now(),n:f.n.value.trim(),icon:f.icon.value,h:JORNS.length%6,wk:+f.wk.value||8,min:f.min.value,st:'rascunho',cert:f.cert.checked,courses:[],people:[],more:0};JORNS.push(j);S.jor=j.id;S.jtab='trilha';ctGo();toast('Jornada criada como rascunho — adicione os cursos');}),
 cuOpen:(v,b,e)=>{if(e&&e.target.closest('.cm-grip'))return;S.aula=null;S.cur=v;S.ctab='det';ctGo();},cuBack:()=>{S.aula=null;S.cur=null;S.jtab='trilha';if(S.active==='cursos')S.jor=null;ctGo();},cuTrail:()=>{S.active='jornadas';S.cur=null;S.jtab='trilha';ctGo();},csF:v=>{S.csf=v;S.csv=null;ctRe();},csV:v=>{S.csv=S.csv===v?null:v;S.csf='todos';ctRe();},csNew:()=>csForm(),csOpen:v=>{const [j,c]=v.split('|');S.aula=null;S.jor=j;S.cur=c;S.ctab='det';ctGo();},cuTab:v=>{S.ctab=v;ctRe();},
 cuNew:()=>{const j=jById(S.jor);simpleForm('Novo curso',`Entra como curso ${j.courses.length+1} da trilha.`,`<label class="fld"><span class="fl">Nome do curso</span><input name="n" data-req autocomplete="off"></label><label class="fld"><span class="fl cm-cnt">Descrição <small>opcional</small></span><textarea class="ta" name="desc" rows="3" maxlength="500"></textarea></label>`,'Adicionar curso',f=>{const c=CU(f.n.value.trim(),f.desc.value.trim(),[]);j.courses.push(c);j.people.forEach(p=>p.prog.push(0));ctRe();toast(`${c.n} adicionado à trilha`);});},
 cuDel:v=>{const j=jById(S.jor),c=cuById(j,v);confirmDel({title:`Excluir ${esc(c.n)}?`,body:`As ${c.aulas.length} aulas e o progresso dos inscritos neste curso serão apagados.`,typed:c.n,onConfirm:()=>{if(j.solo){CSOLO.splice(CSOLO.indexOf(j),1);}else{const i=j.courses.indexOf(c);j.courses.splice(i,1);j.people.forEach(p=>p.prog.splice(i,1));}S.cur=null;S.jtab='trilha';if(S.active==='cursos'||j.solo)S.jor=null;ctGo();toast('Curso excluído');}});},
 alNew:()=>{const c=cuById(jById(S.jor),S.cur);simpleForm('Nova aula',`Aula ${c.aulas.length+1} do curso. Vídeo, arquivos e versículo você adiciona clicando nela.`,`<label class="fld"><span class="fl">Título</span><input name="t" data-req autocomplete="off"></label>`,'Adicionar aula',f=>{c.aulas.push(AL(f.t.value.trim()));ctRe();toast('Aula adicionada');});},
 cmtDel:v=>{const i=v.lastIndexOf('|'),k=v.slice(0,i),id=v.slice(i+1),l=cmtList(k),n=l.findIndex(c=>c.id===id),c=l[n];if(!c)return;l.splice(n,1);ctRe();toast('Comentário apagado',()=>{l.splice(n,0,c);ctRe();});},
 alForm:v=>{const c=cuById(jById(S.jor),S.cur),a=c.aulas.find(x=>x.id===v);window._alD={a,files:a.files.map(f=>({...f}))};
  openDlg(`${dlgHead(`Aula ${c.aulas.indexOf(a)+1}`,esc(c.n))}<form id="alF" class="al-f" novalidate>
   <div class="al-c1"><label class="fld"><span class="fl">Título</span><input name="t" value="${esc(a.t)}" autocomplete="off"><span class="err"></span></label>
    <div class="fld"><span class="fl">Formato</span><div class="segc al-fmt" role="group">${[['video','Vídeo'],['arq','Só arquivos'],['ambos','Vídeo + arquivos']].map(z=>`<button type="button" data-fmt="${z[0]}" aria-pressed="${(a.yt&&a.files.length?'ambos':!a.yt&&a.files.length?'arq':'video')===z[0]}">${z[1]}</button>`).join('')}</div></div>
    <label class="fld al-yt"><span class="fl">Vídeo</span><span class="cm-pre">${ic('link',14)}<input name="yt" value="${esc(a.yt)}" placeholder="https://youtube.com/…" autocomplete="off"></span><span class="err"></span></label>
    <label class="fld"><span class="fl">Versículo-base <small>opcional</small></span><span class="cm-pre">${ic('book',14)}<input name="ref" value="${esc(a.ref)}" placeholder="Ex.: Hebreus 11:1" autocomplete="off"></span></label>
    <label class="fld"><span class="fl">Texto do versículo <small>opcional</small></span><textarea class="ta" name="vt" rows="2" maxlength="2000" placeholder="O versículo por extenso, como aparece no app">${esc(a.vt||'')}</textarea></label>
    <label class="fld"><span class="fl">Texto da aula <small>opcional</small></span><textarea class="ta" name="desc" rows="5" placeholder="O conteúdo que a pessoa lê no app">${esc(a.desc)}</textarea></label>
    <label class="fld"><span class="fl">Dicas para quem ensina <small>opcional</small></span><textarea class="ta" name="tips" rows="3" maxlength="4000" placeholder="Ex.: comece com uma pergunta para a turma">${esc(a.tips||'')}</textarea><span class="hint">Só quem ensina vê. Nunca aparece para o aluno.</span></label></div>
   <section class="al-c2"><div class="sh" style="margin-bottom:10px"><p class="fl" style="margin:0">${ic('file',13)} Arquivos <small id="alFc">${a.files.length||''}</small></p></div><div id="alFl">${alFiles(window._alD.files)}</div><p class="hint al-fh">A pessoa baixa ou abre no app, na própria aula.</p><span class="err" id="alFe"></span></section>
   <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar aula</button></div></form>`,'lg');
  const f=$('#alF'),D=window._alD;let fmt=(a.yt&&a.files.length)?'ambos':(!a.yt&&a.files.length)?'arq':'video';
  const paint=()=>{f.classList.toggle('nov',fmt==='arq');$$('[data-fmt]',f).forEach(b=>b.setAttribute('aria-pressed',b.dataset.fmt===fmt));};paint();
  f.querySelector('.al-fmt').addEventListener('click',e=>{const b=e.target.closest('[data-fmt]');if(!b)return;fmt=b.dataset.fmt;paint();if(fmt!=='arq')setTimeout(()=>f.yt.focus(),30);});
  f.addEventListener('input',e=>{const l=e.target.closest('.fld');l&&l.classList.remove('bad');});
  f.addEventListener('submit',e=>{e.preventDefault();const t=f.t.value.trim(),yt=fmt==='arq'?'':f.yt.value.trim();let ok=true;const bad=(el,m)=>{const l=el.closest('.fld')||el.parentNode;l.classList.add('bad');(l.querySelector('.err')||$('#alFe')).textContent=m;ok=false;};
   if(!t)bad(f.t,'Dê um título');
   if(fmt!=='arq'&&!yt)bad(f.yt,fmt==='ambos'?'Cole o link do vídeo ou escolha “Só arquivos”':'Cole o link do vídeo');
   else if(yt&&!/^https?:\/\/\S+\.\S+/.test(yt))bad(f.yt,'Link inválido. Comece com https://');
   if(fmt!=='video'&&!D.files.length){$('#alFe').textContent='Envie pelo menos um arquivo';$('.al-c2').classList.add('bad');ok=false;}
   if(!ok)return;
   const sb=f.querySelector('[type=submit]');sb.classList.add('busy');setTimeout(()=>{Object.assign(a,{t,yt,ref:f.ref.value.trim(),vt:f.vt.value.trim(),tips:f.tips.value.trim(),desc:f.desc.value.trim(),files:fmt==='video'?[]:D.files});closeDlg();ctRe();toast(fmt==='video'&&D.files.length?'Aula salva. Os arquivos foram removidos (formato só vídeo)':'Aula salva');},500);});
  },
 alFUp:()=>{const D=window._alD;if(!D)return;const k=D.files.length%4,nm=['Apostila','Slides','Exercicios','Audio'][k],ex=['pdf','pptx','pdf','mp3'][k];
  if(D.files.length>=10){toast('Limite de 10 arquivos por aula');return;}
  const fl=$('#alFl');fl.insertAdjacentHTML('beforeend',`<div class="al-up"><span>${ic('upload',13)}Enviando ${nm}-${D.a.t.split(' ')[0]}.${ex}…</span><i></i></div>`);
  setTimeout(()=>{D.files.push({n:`${nm}-${norm(D.a.t).split(' ').slice(0,2).join('-')}.${ex}`,kb:[1820,2640,540,4800][k]});fl.innerHTML=alFiles(D.files);$('#alFc').textContent=D.files.length;$('.al-c2').classList.remove('bad');$('#alFe').textContent='';},700);},
 alFDel:v=>{const D=window._alD,f=D.files.splice(+v,1)[0];$('#alFl').innerHTML=alFiles(D.files);$('#alFc').textContent=D.files.length||'';toast(`${f.n} removido`,()=>{D.files.splice(+v,0,f);const l=$('#alFl');if(l){l.innerHTML=alFiles(D.files);$('#alFc').textContent=D.files.length;}});},
 alDel:v=>{const c=cuById(jById(S.jor),S.cur),a=c.aulas.find(x=>x.id===v);confirmDel({title:'Excluir esta aula?',body:`“${esc(a.t)}” sai do curso.`,onConfirm:()=>{const i=c.aulas.indexOf(a);c.aulas.splice(i,1);if(S.aula===v)S.aula=null;ctRe();toast('Aula excluída',()=>{c.aulas.splice(i,0,a);ctRe();});}});},
};

/* ---------- Material de apoio ---------- */
let _mtid=0;const MTR=(t,desc,d,files,min='',url='',vis='Interno')=>({id:'mt'+(++_mtid),t,desc,d,files:files.map((f,i)=>({n:f,kb:[820,1430,2310,640][i%4]})),min,url,visibility:vis,dl:Math.round(20+Math.random()*120)});
const MATS=[
 MTR('Apostila — Fundamentos da Fé','Apostila de apoio para as 3 primeiras semanas da jornada.','2026-09-02',['Apostila-Fundamentos-da-Fe.pdf']),
 MTR('Roteiro de Encontro — Discipulado Inicial','Roteiro passo a passo para o primeiro encontro de discipulado.','2026-08-18',['Roteiro-Discipulado-Inicial.pdf']),
 MTR('Guia do Líder de Casa','Boas práticas para condução de encontros nas Casas de Apascentamento.','2026-03-03',['Casas-de-Apascentamento_03MAR1.pdf','Dinamicas-quebra-gelo.docx','Lista-de-presenca.xlsx'],'','https://drive.google.com/casas-guia'),
 MTR('Escala de ensaio — Louvor','Planilha com o cronograma de ensaios do semestre.','2026-07-10',['Ensaios-2026-2.xlsx'],'Louvor','https://drive.google.com/…'),
];
/* visibilidade dos materiais de exemplo */
[['Apostila — Fundamentos da Fé','Público'],['Roteiro de Encontro — Discipulado Inicial','Público'],['Guia do Líder de Casa','Público']].forEach(([t,v])=>{const m=MATS.find(x=>x.t===t);if(m)m.visibility=v;});
Object.assign(S,{mtq:'',mtf:'todos',mtv:null,mat:null});
const fExt=n=>n.split('.').pop().toLowerCase();
const fCol=e=>({pdf:['var(--st-rec-bg)','var(--st-rec)'],doc:['var(--brand-soft)','var(--brand-text)'],docx:['var(--brand-soft)','var(--brand-text)'],xlsx:['var(--st-int-bg)','var(--st-int)'],pptx:['var(--st-sol-bg)','var(--st-sol)']})[e]||['var(--surface-2)','var(--ink-muted)'];
const fSize=kb=>kb>=1000?(kb/1000).toFixed(1).replace('.',',')+' MB':kb+' KB';
const fTile=(n,sz=34)=>{const e=fExt(n),c=fCol(e);return `<span class="mt-ft" style="--s:${sz}px;background:${c[0]};color:${c[1]}">${e.toUpperCase().slice(0,4)}</span>`;};
function mtPage(){
 if(S.mat)return mtEdit();
 const q=norm(S.mtq),l=MATS.filter(m=>(S.mtf==='todos'||(S.mtf==='min'&&m.min))&&(!S.mtv||ctVis(m)===S.mtv)&&(!q||norm(m.t+' '+m.desc+' '+m.files.map(f=>f.n).join(' ')).includes(q))).sort((a,b)=>a.d<b.d?1:-1);
 const nf=MATS.reduce((a,m)=>a+m.files.length,0),kb=MATS.reduce((a,m)=>a+m.files.reduce((x,f)=>x+f.kb,0),0);
 return `<header class="ph rise"><div><p class="eb">Conteúdo</p><h1>Material de apoio</h1><p class="lede">Apostilas, roteiros e arquivos para jornadas, discipulado e Casas</p></div><div class="pact">${rpBtn('conteudo','materiais')}<button class="btn pri" data-a="mtNew">${ic('plus',15,2.2)}Novo material</button></div></header>
 <section class="card kpis4 rise" style="--d:1"><div class="k4"><span class="kl">Materiais</span><span class="kv">${MATS.length}</span><span class="kd">${MATS.filter(m=>m.min).length} de ministérios</span></div><div class="k4"><span class="kl">Arquivos anexados</span><span class="kv">${nf}</span><span class="kd">${fSize(kb)} no total</span></div><div class="k4"><span class="kl">Downloads no mês</span><span class="kv">${MATS.reduce((a,m)=>a+m.dl,0)}</span><span class="kd">pelos líderes no app</span></div><div class="k4"><span class="kl">Mais baixado</span><span class="kv sp-kvt">${esc(MATS.slice().sort((a,b)=>b.dl-a.dl)[0].t.split(' — ')[0])}</span><span class="kd">${MATS.slice().sort((a,b)=>b.dl-a.dl)[0].dl} downloads</span></div></section>
 <div class="ct-bar rise" style="--d:2"><label class="sbox">${ic('search',16)}<input id="mtq" placeholder="Buscar material ou arquivo" value="${esc(S.mtq)}" autocomplete="off"></label><div class="chips ct-scope">${[['todos','Todos'],['min','De ministério']].map(c=>`<button class="chipf ${S.mtf===c[0]?'on':''}" data-a="mtF" data-v="${c[0]}">${c[1]}</button>`).join('')}${visChips('mtV',S.mtv,v=>MATS.filter(m=>ctVis(m)===v).length)}</div></div>
 ${l.length?`<div class="mt-grid rise" style="--d:3">${l.map(m=>{return `<article class="card mt-c" tabindex="0" data-a="mtOpen" data-v="${m.id}">
  <div class="mt-stack">${m.files.slice(0,3).map((f,i)=>`<span class="mt-pg" style="--i:${i}">${fTile(f.n,30)}</span>`).join('')||`<span class="mt-pg empty">${ic('file',20)}</span>`}</div>
  <div class="mt-b"><b>${esc(m.t)}</b><p>${esc(m.desc)}</p></div>
  <footer><span>${m.files.length} arquivo${m.files.length===1?'':'s'}${m.url?` · ${ic('link',11)} link`:''}</span><span>${fmtD(m.d)}</span>${m.min?`<span class="ct-min">${esc(m.min)}</span>`:''}<button class="ibtn sm mt-dl" data-a="mtDl" data-v="${m.id}" aria-label="Baixar" title="Baixar tudo">${ic('arrowDn',14,2)}</button></footer></article>`;}).join('')}
  <button class="cm-badd" data-a="mtNew" style="min-height:250px"><span>${ic('upload',20,2)}</span><b>Novo material</b><small>Título e arquivos</small></button></div>`:'<section class="card mempty rise"><p>Nenhum material aqui.</p><span>Nada corresponde a esse filtro.</span></section>'}`;
}
function mtLinkFields(v){return `<div class="fld wide"><span class="fl">Ministério <small>opcional</small></span><div class="ct-vin"><div class="cm-q"><button type="button" data-mv="0" class="${v.min?'':'on'}">Avulso</button><button type="button" data-mv="1" class="${v.min?'on':''}">Ministério</button></div><span class="selw ${v.min?'':'ct-hide'}" id="mtMinW"><select name="min">${MINIS.filter(m=>m.active).map(m=>`<option ${m.n===v.min?'selected':''}>${esc(m.n)}</option>`).join('')}</select>${ic('updown',14)}</span></div><span class="hint">Aparece também na aba Conteúdo do ministério.</span></div>`;}
function mtBind(f,v,onCh){
 let mv=v.min?1:0;$$('[data-mv]',f).forEach(b=>b.onclick=()=>{mv=+b.dataset.mv;$$('[data-mv]',f).forEach(x=>x.classList.toggle('on',x===b));$('#mtMinW').classList.toggle('ct-hide',!mv);onCh&&onCh();});
 return ()=>({min:mv?f.min.value:''});}
function mtForm(){openDlg(`${dlgHead('Novo material','Depois você envia os arquivos — sem limite de quantidade.')}<form id="mtF" class="fgrid" novalidate>
  <label class="fld wide"><span class="fl">Título</span><input name="t" autocomplete="off" placeholder="Ex.: Guia do Líder de Casa"></label>
  <label class="fld wide"><span class="fl">Descrição <small>opcional</small></span><textarea class="ta" name="desc" rows="2"></textarea></label>
  ${mtLinkFields({min:''})}
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" disabled>Criar e enviar arquivos</button></div></form>`,'lg');
 const f=$('#mtF'),ok=f.querySelector('[type=submit]'),get=mtBind(f,{});f.addEventListener('input',()=>ok.disabled=!f.t.value.trim());setTimeout(()=>f.t.focus(),80);
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{const g=get(),m=MTR(f.t.value.trim(),f.desc.value.trim(),NOWD,[],g.min);m.dl=0;MATS.push(m);closeDlg();S.mat=m.id;ctGo();toast('Material criado — envie os arquivos');},600);});}
function mtEdit(){const m=MATS.find(x=>x.id===S.mat);if(!m){S.mat=null;return mtPage();}
 return ctPage('material',m.id,{crumbs:`<span class="soft">Conteúdo</span>${ic('chevR',13,2)}<button class="lnk back" data-a="mtBack">Material de apoio</button>${ic('chevR',13,2)}<span>${esc(m.t)}</span>`,title:`<span id="mtH">${esc(m.t)}</span>`,sub:`${m.files.length} arquivo${m.files.length===1?'':'s'} · ${m.dl} downloads no mês`,act:'<span class="who" id="mtSv">As alterações salvam sozinhas</span>',files:m.files.length},`<div class="ct-ed rise" style="--d:2"><section class="card ct-ef"><h2>Sobre o material</h2><form id="mtE" class="fgrid" novalidate>
  <label class="fld wide"><span class="fl">Título</span><input name="t" value="${esc(m.t)}"></label>
  <label class="fld wide"><span class="fl">Descrição</span><textarea class="ta" name="desc" rows="3">${esc(m.desc)}</textarea></label>
  <label class="fld"><span class="fl">Data</span><input type="date" name="d" value="${m.d}"></label>
  <label class="fld wide"><span class="fl">Link <small>opcional</small></span><span class="mt-url"><span class="cm-pre">${ic('link',14)}<input name="url" value="${esc(m.url)}" placeholder="https://"></span><button type="button" class="btn sec sm" data-a="mtLinkOpen" title="Abrir link">${ic('arrowR',13,2)}Abrir</button></span></label>
  ${mtLinkFields(m)}</form><div class="ct-danger"><button class="btn ghostd" data-a="mtDel" data-v="${m.id}">Excluir material</button></div></section>
  <aside class="ct-side"><section class="card ct-files"><div class="sh"><h2>${ic('file',15)} Arquivos</h2>${m.files.length?`<button class="btn ghost sm" data-a="mtDl" data-v="${m.id}">${ic('arrowDn',13,2)}Baixar tudo</button>`:''}</div>
   <div id="mtFl">${mtFiles(m)}</div></section></aside></div>`);
}
const mtFiles=m=>`${m.files.map((f,i)=>`<div class="ct-file">${fTile(f.n,38)}<span class="dkt"><b>${esc(f.n)}</b><span>${fSize(f.kb)}</span></span><button class="ibtn sm" data-a="mtFDl" data-v="${i}" aria-label="Baixar">${ic('arrowDn',13,2)}</button><button class="ibtn sm" data-a="mtFDel" data-v="${i}" aria-label="Remover">${ic('x',13)}</button></div>`).join('')}<div class="ct-drop" data-a="mtUp" style="margin-top:${m.files.length?8:0}px">${ic('upload',18)}<span><b>${m.files.length?'Adicionar mais arquivos':'Envie os arquivos'}</b><small>PDF, Word, Excel, PowerPoint — sem limite de quantidade</small></span></div>`;
function mtAfter(){const q=$('#mtq');if(q)q.addEventListener('input',e=>{S.mtq=e.target.value;const c=e.target.selectionStart;ctRe();const n=$('#mtq');n.focus();n.setSelectionRange(c,c);});
 const m=S.mat&&MATS.find(x=>x.id===S.mat),f=$('#mtE');if(!m||!f)return;let t;
 const sv=()=>{clearTimeout(t);$('#mtSv').textContent='Salvando…';t=setTimeout(()=>{const g=get();Object.assign(m,{t:f.t.value.trim()||m.t,desc:f.desc.value.trim(),d:f.d.value||m.d,url:f.url.value.trim(),min:g.min});$('#mtH').textContent=m.t;$('.crumb>span:last-child').textContent=m.t;$('#mtSv').innerHTML=`${ic('check',13,2.4)} Salvo`;},500);};
 const get=mtBind(f,m,sv);f.addEventListener('input',sv);}
Object.assign(CTA,{
 mtLinkOpen:()=>{const u=$('#mtE [name=url]').value.trim();if(!u){toast('Cole um link primeiro');return;}window.open(/^https?:/.test(u)?u:'https://'+u,'_blank','noopener');},
 mtNew:()=>mtForm(),mtOpen:(v,b,e)=>{if(e&&e.target.closest('.mt-dl'))return;S.mat=v;ctGo();},mtBack:()=>{S.mat=null;ctGo();},mtF:v=>{S.mtf=v;S.mtv=null;ctRe();},mtV:v=>{S.mtv=S.mtv===v?null:v;S.mtf='todos';ctRe();},
 mtDl:(v,b)=>{const m=MATS.find(x=>x.id===v);if(!m.files.length){toast('Este material ainda não tem arquivos');return;}m.dl++;toast(m.files.length>1?`Baixando ${m.files.length} arquivos (.zip)`:`Baixando ${m.files[0].n}`);},
 mtFDl:v=>{const m=MATS.find(x=>x.id===S.mat);toast(`Baixando ${m.files[+v].n}`);},
 mtUp:()=>{const m=MATS.find(x=>x.id===S.mat),nm=['Slides','Roteiro','Planilha','Apostila'][m.files.length%4],ex=['pptx','pdf','xlsx','pdf'][m.files.length%4];m.files.push({n:`${nm}-${m.t.split(' ')[0]}.${ex}`,kb:300+m.files.length*410});$('#mtFl').innerHTML=mtFiles(m);toast('Arquivo enviado');},
 mtFDel:v=>{const m=MATS.find(x=>x.id===S.mat),f=m.files.splice(+v,1)[0];$('#mtFl').innerHTML=mtFiles(m);toast(`${f.n} removido`,()=>{m.files.splice(+v,0,f);$('#mtFl').innerHTML=mtFiles(m);});},
 mtDel:v=>{const m=MATS.find(x=>x.id===v);confirmDel({title:'Excluir este material?',body:`“${esc(m.t)}” e ${m.files.length} arquivo${m.files.length===1?'':'s'} saem do app.`,onConfirm:()=>{const i=MATS.indexOf(m);MATS.splice(i,1);S.mat=null;ctGo();toast('Material excluído',()=>{MATS.splice(i,0,m);ctRe();});}});},
});

/* ---------- "Gera certificado" (curso, jornada e série) ---------- */
document.addEventListener('change',e=>{const t=e.target.closest&&e.target.closest('[data-cert]');if(!t)return;const [k,id]=t.dataset.cert.split('|'),o=k==='course'?[...JORNS.flatMap(j=>j.courses),...CSOLO.flatMap(j=>j.courses)].find(c=>c.id===id):k==='series'?NX_SERIES.find(s=>s.id===id):JORNS.find(j=>j.id===id);if(!o)return;o.cert=t.checked;toast(t.checked?'Certificado ligado':'Certificado desligado');});

/* ---------- comentários: no painel só aparecem os feitos no app; quem tem Conteúdo apaga ---------- */
let _cmid=0;
const CMTS={};
const cmtList=k=>CMTS[k]||(CMTS[k]=[]);
const cmtSeed=(k,l)=>{CMTS[k]=l.map(c=>({id:'cm'+(++_cmid),...c}));};
cmtSeed('content.sermon:'+PREGS[0].id,[{n:'Ana Lima',t:'Que palavra! Obrigada por compartilhar.',at:'há 2 dias'},{n:'Bruno Reis',t:'Fortaleceu a minha semana.',at:'há 1 dia'}]);
cmtSeed('content.video:vd1',[{n:'Helena Duarte',t:'Compartilhei com a minha casa.',at:'há 3 dias'}]);
cmtSeed('learning.series:sr1',[{n:'Daniela Rocha',t:'Estou no terceiro item, muito bom.',at:'ontem'}]);
function cmtCard(kind,id){const k=kind+':'+id,l=cmtList(k);
 return `<section class="card pc cmt" data-k="${k}" style="margin-top:16px"><div class="sh"><h2>Comentários<span class="hcnt">${l.length}</span></h2></div>
  ${l.length?`<div class="esms">${l.map(c=>`<div class="esm">${pav(c.n,TONES[c.n.length%6],'')}<span class="dkt"><b>${esc(c.n)} <small class="soft">· ${c.at}</small></b><span style="white-space:normal">${esc(c.t)}</span></span><button class="ibtn sm" data-a="cmtDel" data-v="${k}|${c.id}" aria-label="Apagar comentário" title="Apagar">${ic('x',13)}</button></div>`).join('')}</div>`:'<p class="who" style="margin:0 0 4px">Ninguém comentou ainda.</p>'}
  <p class="hint" style="margin:10px 0 0">Os comentários são feitos pelos membros, no app. Quem tem Conteúdo pode apagar.</p></section>`;}
const cmtPaint=k=>{const el=document.querySelector(`.cmt[data-k="${k}"]`);if(el){const i=k.indexOf(':');el.outerHTML=cmtCard(k.slice(0,i),k.slice(i+1));}};
[...JORNS,...CSOLO].forEach(j=>{const au=j.courses[0]&&j.courses[0].aulas[0];if(au)cmtSeed('learning.lesson:'+au.id,[{n:'Helena Duarte',t:'A aula sobre a graça me ajudou muito.',at:'há 4 dias'},{n:'Bruno Reis',t:'Gostei do versículo-base.',at:'há 2 dias'}]);});

/* ---------- ficha do conteúdo com abas: Detalhes | Progresso | Comentários | Usos (igual em pregação, vídeo, música, material e aula) ---------- */
Object.assign(S,{ctt:'det',cttK:null,song:null,aula:null});
const CT_KIND={sermon:'content.sermon',video:'content.video',song:'content.song',material:'content.material',lesson:'learning.lesson'};
const ctHash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const ctTab=id=>{if(S.cttK!==id){S.cttK=id;S.ctt='det';}return S.ctt;};
function ctPage(kind,id,o,det){const t=ctTab(id),{ini,con}=ctProgRows(kind,id),nc=cmtList(CT_KIND[kind]+':'+id).length;
 const tabs=[['det','Detalhes','ctTab',null],['prog','Progresso','ctTab',null],['cmt','Comentários','ctTab',nc||null],['uso','Usos','ctTab',null],['hist','Histórico','ctTab',null]];
 return joHead(null,o.crumbs,o.title,o.sub,[[nfmt(ini),'Iniciaram'],[nfmt(con),'Concluíram'],[nc,'Comentários'],[o.files,o.filesLabel||'Arquivos']],tabs,t,'',(o.act||'').replace(/ sm"/g,'"'))
  +(t==='det'?det:`<div class="rise" style="--d:2">${t==='prog'?ctProgTab(kind,id):t==='cmt'?cmtCard(CT_KIND[kind],id):t==='hist'?ctHistTab(kind,id):ctUsesCard(kind,id)}</div>`);}
/* Histórico do conteúdo: o mesmo desenho da aba Histórico da ficha do membro (exemplo gerado, sem edição) */
function ctHistTab(kind,id){const h=ctHash(kind+id),N=ctNames(),who=i=>N[(h>>>i)%N.length]||'Equipe de conteúdo',d=n=>fmtD(addDays(-n));
 const L=[['Conteúdo criado',who(1),'pes',d(30+h%20)],['Arquivos enviados',who(1),'pes',d(29+h%20)],['Publicado para a igreja',who(2),'pes',d(26+h%20)],['Texto editado',who(3),'pes',d(8+h%9)],['Visibilidade conferida','Sistema','sys',d(2+h%5)]].reverse();
 return `<section class="card pc"><div class="sh"><h2>Histórico</h2><span class="who">${L.length} registros</span></div><ol class="htl">${L.map(x=>`<li><span class="hd2">${x[3]}</span><span class="hdot ${x[2]}"></span><span class="hb"><b>${x[0]}</b><span>${x[2]==='sys'?'Automático · '+x[1]:'por '+esc(x[1])}</span></span></li>`).join('')}</ol></section>`;}
const ctRow=(l,v,w)=>`<div${w?' class="wide"':''}><dt>${l}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;

/* Progresso: entrar marca Iniciado (automático); Concluído é a pessoa quem marca */
const ctNames=()=>typeof MN_POOL!=='undefined'?MN_POOL:HPOOL;
function ctProgRows(kind,id){
 const h=ctHash(kind+id),rows=[];let ini,con;
 const stamp=i=>{const f=-(4+(h>>>i)%24+i),l=Math.min(0,f+1+(h>>>(i+3))%9);return {first:addDays(f),last:addDays(l)};};
 if(kind==='lesson'){const j=jById(S.jor),c=cuById(j,S.cur),ci=j.courses.indexOf(c),ai=c.aulas.findIndex(a=>a.id===id),n=c.aulas.length;
  j.people.forEach((p,i)=>{const pr=p.prog[ci]||0,cd=Math.round(pr/100*n);if(pr>0&&cd>=ai)rows.push({n:p.n,...stamp(i),done:cd>ai});});
  ini=rows.length;con=rows.filter(r=>r.done).length;}
 else{const pv=kind==='sermon'?PREGS.find(x=>x.id===id):null;ini=pv?pv.views:30+h%170;con=Math.round(ini*(.38+(h%30)/100));
  const pool=ctNames();for(let i=0;rows.length<Math.min(9,ini)&&i<60;i++){const nm=pool[(h+i*7)%pool.length];if(rows.some(r=>r.n===nm))continue;rows.push({n:nm,...stamp(rows.length),done:(h>>>rows.length)%5<3});}}
 rows.sort((a,b)=>a.last<b.last?1:-1);
 return {rows,ini,con};}
function ctProgTab(kind,id){const {rows,ini,con}=ctProgRows(kind,id),pct=ini?Math.round(con/ini*100):0,pill=(c,b,t)=>`<span class="stp" style="--c:var(${c});--b:var(${b})"><i></i>${t}</span>`;
 return `<section class="card kpis4 k3"><div class="k4"><span class="kl">Iniciaram</span><span class="kv">${nfmt(ini)}</span><span class="kd">abriram o conteúdo</span></div><div class="k4"><span class="kl">Concluíram</span><span class="kv" style="color:var(--st-int)">${nfmt(con)}</span><span class="kd">marcaram como concluído</span></div><div class="k4"><span class="kl">Conclusão</span><span class="kv">${pct}<small style="font-size:.55em">%</small></span><span class="kd">de quem iniciou</span></div></section>
 <section class="card mtab" style="margin-top:16px"><div class="trow pp thead"><span>Pessoa</span><span>Primeiro acesso</span><span>Último acesso</span><span>Situação</span></div>${rows.length?rows.map(r=>`<div class="trow pp"><span class="tn">${avN(r.n)}<b>${esc(r.n)}</b></span><span>${fmtD(r.first)}</span><span>${fmtD(r.last)}</span><span class="ts">${r.done?pill('--st-int','--st-int-bg','Concluído'):pill('--st-sol','--st-sol-bg','Iniciado')}</span></div>`).join(''):'<div class="mempty"><p>Ninguém abriu ainda.</p><span>Quem abrir aparece aqui como Iniciado.</span></div>'}<div class="tfoot"><span>${rows.length<ini?`Mostrando ${rows.length} de ${nfmt(ini)}`:`${rows.length} pessoa${rows.length===1?'':'s'}`}</span><span class="soft">Só quem edita Conteúdo vê os nomes</span></div></section>`;}

/* Usos: onde este conteúdo é usado (séries, blocos de escala, trilhas, ministério) */
const ctUseRow=r=>`<div class="ct-file ct-us"><span class="ct-cert">${ic(r.i,16)}</span><span class="dkt"><b>${esc(r.t)}</b><span>${esc(r.sub)}</span></span>${r.go?`<button class="btn sec sm" data-a="ctUse" data-v="${r.go}">Abrir${ic('arrowR',13,2)}</button>`:''}</div>`;
/* escolha atômica nos encontros de Casa, discipulado e acompanhamento: pregação, vídeo, música ou material (série, jornada e curso não; CNT-P-24) */
const ATOMS=()=>[['Pregações','sermon',PREGS],['Vídeos','video',NX_VIDEOS],['Músicas','song',SONGS],['Materiais de apoio','material',MATS]];
const atomTitle=x=>x.t||x.n;
const atomSel=cur=>`<span class="selw"><select name="mat"><option value="">Nenhum</option>${ATOMS().map(g=>`<optgroup label="${g[0]}">${g[2].filter(x=>x.active!==false).map(x=>`<option value="${g[1]}|${x.id}" ${cur===g[1]+'|'+x.id?'selected':''}>${esc(atomTitle(x))}</option>`).join('')}</optgroup>`).join('')}</select>${ic('updown',14)}</span>`;
const atomPick=v=>{const [k,id]=(v||'').split('|'),g=ATOMS().find(z=>z[0]&&z[1]===k),x=g&&g[2].find(z=>z.id===id);return x?{mat:atomTitle(x),mref:v}:{mat:'',mref:''};};
/* onde um item é usado em encontros: a Casa aparece pelo nome; discipulado e acompanhamento só pelo tipo e a data, sem a pessoa (quem cadastra conteúdo pode não ver a rede nem o caso) */
const ctMeetUses=ref=>{const r=[],dt=m=>fmtD(m.d);
 CASAS.forEach(c=>c.meets.forEach(m=>{if(meetItHas(m,ref))r.push({d:m.d,i:'home',t:c.n,sub:dt(m)+' · encontro da Casa',go:'cas|'+c.id});}));
 DISC.forEach(d=>d.meets.forEach(m=>{if(meetItHas(m,ref))r.push({d:m.d,i:'heart',t:'Encontro de discipulado',sub:dt(m)});}));
 CASES.forEach(c=>(c.meets||[]).forEach(m=>{if(meetItHas(m,ref))r.push({d:m.d,i:'hand',t:'Encontro de acompanhamento',sub:dt(m)});}));
 return r.sort((a,b)=>a.d<b.d?1:-1);};
function ctUses(kind,id){
 const G=[],add=(h,rows)=>{if(rows.length)G.push({h,rows});},ml=m=>{const x=MINIS.find(z=>z.n===m);return {i:'users',t:m,sub:'Restrito aos integrantes do ministério',go:x?'min|'+x.id:''};};
 if(kind==='lesson'){const j=jById(S.jor),c=cuById(j,S.cur);
  add('Curso',[{i:'book',t:c.n,sub:j.solo?(j.min?'Curso do Ministério de '+j.min:'Curso avulso'):'Curso '+(j.courses.indexOf(c)+1)+' de '+j.courses.length+' na trilha',go:'cur|'+j.id+'|'+c.id}]);
  if(!j.solo)add('Jornada',[{i:'route',t:j.n,sub:j.courses.length+' cursos · '+j.wk+' semanas',go:'jor|'+j.id}]);return G;}
 if(kind==='course'){const sj=CSOLO.find(j=>j.courses.some(c=>c.id===id));
  add('Jornadas',JORNS.filter(j=>j.courses.some(c=>c.id===id)).map(j=>({i:'route',t:j.n,sub:'Curso '+(j.courses.findIndex(c=>c.id===id)+1)+' de '+j.courses.length+' na trilha',go:'jor|'+j.id})));
  if(sj&&sj.min)add('Ministério',[ml(sj.min)]);return G;}
 if(kind==='journey'){add('Discipulado',DISC.filter(d=>d.stage&&(dTrail(d),d.trail.some(t=>t.k==='Jornada'&&t.id===id))).map(d=>({i:'heart',t:d.n,sub:'Trilha de discipulado',go:'dsc|'+d.id})));return G;}
 if(kind==='series'){const s=NX_SERIES.find(x=>x.id===id);if(s&&s.min)add('Ministério',[ml(s.min)]);return G;}
 const o=({sermon:()=>PREGS.find(x=>x.id===id),video:()=>NX_VIDEOS.find(x=>x.id===id),song:()=>SONGS.find(x=>x.id===id),material:()=>MATS.find(x=>x.id===id)})[kind]();if(!o)return G;
 const title=o.t||o.n,rows=[];
 add('Séries',NX_SERIES.filter(s=>s.items.includes(id)).map(s=>({i:'layers',t:s.n,sub:s.type+' · item '+(s.items.indexOf(id)+1)+' de '+s.items.length,go:'ser|'+s.id})));
 ESCALAS.forEach(x=>x.dates.forEach(d=>d.blocks.forEach(b=>{if(b.content.some(c=>c.ref===id||c.t===title)){const e=EVTS.find(z=>z.id===d.ev);rows.push({i:'calendar',t:x.n,sub:(e?e.t+' · '+fmtD(e.d):'Data da escala')+' · '+b.label,go:'esc|'+x.id});}})));
 add('Blocos de escala',rows);
 add('Encontros',ctMeetUses(kind+'|'+id));
 if(o.min)add('Ministério',[ml(o.min)]);
 return G;}
function ctUsesCard(kind,id){const G=ctUses(kind,id);
 return G.length?`<p class="who" style="margin:0 0 12px">Veja o que muda antes de inativar ou excluir.</p>`+G.map(g=>`<section class="card pc" style="margin-bottom:16px"><div class="sh"><h2>${g.h}<span class="hcnt">${g.rows.length}</span></h2></div>${g.rows.map(ctUseRow).join('')}</section>`).join(''):`<section class="card mempty"><p>Ainda não é usado em nenhum lugar.</p><span>Quando entrar numa série, numa escala ou numa trilha, aparece aqui com atalho para abrir.</span></section>`;}

/* Música: abre numa página (a edição continua na janela "Editar") */
function sgDetail(){const s=SONGS.find(x=>x.id===S.song);if(!s){S.song=null;return sgPage();}
 const ch=ic('chevR',13,2);
 const det=`<div class="ct-ed rise" style="--d:2"><section class="card ct-ef"><h2>Sobre a música</h2><dl class="ct-dl">${ctRow('Tom',`<span class="ct-key">${esc(s.key)}</span>`)}${ctRow('Andamento',`<span class="ct-bpm" style="--bt:${(60/s.bpm).toFixed(3)}s"><i></i><b>${s.bpm}</b><small>bpm</small></span>`)}${ctRow('Categoria',esc(s.cat))}${ctRow('Vínculo',s.min?'Ministério de '+esc(s.min):'Avulsa')}${ctRow('Vídeo de referência',s.yt?`<a class="lnk" href="${esc(s.yt)}" target="_blank" rel="noopener">${ic('link',14)}${esc(s.yt)}</a>`:'',1)}</dl></section><aside class="ct-side"><section class="card ct-files"><div class="sh"><h2>${ic('music',15)} Materiais de ensaio</h2></div>${SRES.map(r=>`<div class="ct-file"><span class="ct-cert">${ic(r[2],16)}</span><span class="dkt"><b>${r[1]}</b><span>${s.res[r[0]]?'Disponível':'Não tem'}</span></span></div>`).join('')}</section></aside></div>`;
 return ctPage('song',s.id,{crumbs:`<span class="soft">Conteúdo</span>${ch}<button class="lnk back" data-a="sgBack">Músicas</button>${ch}<span>${esc(s.n)}</span>`,title:esc(s.n),sub:`${esc(s.art)} · ${esc(s.cat)}`,act:`<button class="btn sec sm" data-a="sgEditForm" data-v="${s.id}">${ic('pen',14)}Editar</button><button class="btn ghostd sm" data-a="sgDel" data-v="${s.id}">Excluir</button>`,files:SRES.filter(r=>s.res[r[0]]).length,filesLabel:'Materiais de ensaio'},det);}

/* Aula: abre numa página dentro do curso (a edição continua na janela "Editar aula") */
function alPage(j,c,a){const ai=c.aulas.indexOf(a),inC=S.active==='cursos',ch=ic('chevR',13,2),fmt=a.yt&&a.files.length?'Vídeo + arquivos':a.files.length?'Só arquivos':'Vídeo';
 const crumbs=`<span class="soft">Conteúdo</span>${ch}`+(inC?`<button class="lnk back" data-a="cuBack">Cursos</button>`:`<button class="lnk back" data-a="joBack">Jornadas</button>${ch}<button class="lnk back" data-a="cuBack">${esc(j.n)}</button>`)+`${ch}<button class="lnk back" data-a="alBack">${esc(c.n)}</button>${ch}<span>Aula ${ai+1}</span>`;
 const det=`<div class="ct-ed rise" style="--d:2"><section class="card ct-ef"><h2>Sobre a aula</h2><dl class="ct-dl">${ctRow('Formato',fmt)}${ctRow('Versículo-base',esc(a.ref))}${ctRow('Vídeo',a.yt?`<a class="lnk" href="${esc(a.yt)}" target="_blank" rel="noopener">${ic('link',14)}${esc(a.yt)}</a>`:'',1)}${ctRow('Texto do versículo',esc(a.vt||''),1)}${ctRow('Texto da aula',esc(a.desc),1)}${ctRow('Dicas para quem ensina',esc(a.tips||''),1)}</dl></section><aside class="ct-side"><section class="card ct-files"><div class="sh"><h2>${ic('file',15)} Arquivos</h2></div>${a.files.length?a.files.map(f=>`<div class="ct-file">${fTile(f.n,38)}<span class="dkt"><b>${esc(f.n)}</b><span>${fSize(f.kb)}</span></span></div>`).join(''):'<p class="who" style="margin:0">Nenhum arquivo nesta aula.</p>'}</section></aside></div>`;
 return ctPage('lesson',a.id,{crumbs,title:esc(a.t),sub:`Aula ${ai+1} de ${c.aulas.length} · ${esc(c.n)} · ${a.on?'Ativa':'Oculta'}`,act:`<button class="btn sec sm" data-a="alForm" data-v="${a.id}">${ic('pen',14)}Editar aula</button><button class="btn ghostd sm" data-a="alDel" data-v="${a.id}">Excluir</button>`,files:a.files.length},det);}

Object.assign(CTA,{
 ctTab:v=>{S.ctt=v;ctRe();},
 ctUse:v=>{const [k,a,b]=v.split('|');
  if(k==='ser'){S.active='series';S.nxSeries=a;S.nxSeriesTab='items';S.nxVideo=null;}
  else if(k==='esc'){S.active='escalas';S.esc=a;S.estab='datas';S.esview='blocos';S.esM=null;S.esSel=null;}
  else if(k==='jor'){S.active='jornadas';S.jor=a;S.cur=null;S.aula=null;S.jtab='trilha';}
  else if(k==='cur'){const j=jById(a);S.active=j.solo?'cursos':'jornadas';S.jor=a;S.cur=b;S.aula=null;S.ctab='det';}
  else if(k==='min'){S.active='ministerios';S.mini=a;}
  else if(k==='mat'){S.active='material';S.mat=a;}
  else if(k==='dsc'){S.active='discipulado';S.disc=a;}
  else if(k==='cas'){S.active='casas';S.casa=a;S.ctab='geral';S.chamada=null;S.hedit=null;}
  ctGo();},
 sgEdit:v=>{S.song=v;ctGo();},sgBack:()=>{S.song=null;ctGo();},sgEditForm:v=>sgForm(v),
 alEdit:v=>{S.aula=v;ctGo();},alBack:()=>{S.aula=null;ctGo();}
});

/* comentários também na música, no material e em mais pregações e vídeos */
cmtSeed('content.sermon:'+PREGS[1].id,[{n:'Carla Mendes',t:'A parte sobre a fraqueza me tocou demais.',at:'há 5 dias'}]);
cmtSeed('content.song:'+SONGS[1].id,[{n:'Bruno Reis',t:'Na cifra o tom D fica ótimo para o culto de domingo.',at:'há 2 dias'}]);
cmtSeed('content.material:'+MATS[2].id,[{n:'Ana Lima',t:'O guia ajudou muito a preparar o primeiro encontro da nossa casa.',at:'há 1 semana'},{n:'Rafael Pereira',t:'Boa a lista de dinâmicas.',at:'há 3 dias'}]);
cmtSeed('content.video:vd2',[{n:'Helena Duarte',t:'Mandei para quem acabou de chegar na igreja.',at:'há 4 dias'}]);

/* encontros que já usam item da biblioteca (aba Usos) */
{const pick=(o,x,k)=>{o.mat=atomTitle(x);o.mref=k+'|'+x.id;};
 const dm=DISC.flatMap(d=>d.meets).find(m=>m.mat==='Trilha · Fundamentos');if(dm)pick(dm,MATS[1],'material');
 if(CASAS[0]&&CASAS[0].meets[0])pick(CASAS[0].meets[0],MATS[2],'material');
 if(CASAS[1]&&CASAS[1].meets[0])pick(CASAS[1].meets[0],MATS[2],'material');
 if(CASES[0]&&CASES[0].meets[0])pick(CASES[0].meets[0],PREGS[1],'sermon');}

/* ===== Antes de confirmar: inativar curso (LRN-UC-03). Quantidades de alunos são de exemplo ===== */
function afcCurso(j,c){
 const trilha=!j.solo&&j.courses.length>1;
 afcTela({title:`Inativar o curso ${c.n}?`,sub:'Ele some do catálogo e dos seletores; ninguém novo começa.',
  blocks:[
   ...(trilha?[{tone:'off',t:'Sai da trilha de quem não concluiu',txt:'Trilha '+j.n,n:14},{tone:'access',t:'Passam a ter a trilha concluída',txt:'Só faltava este curso para estas pessoas; se a jornada gera Ato, ele é registrado na Secretaria',n:3,items:[{t:'Camila Sousa'},{t:'Gabriel Souza'},{t:'Helena Duarte'}]}]:[]),
   {tone:'keep',t:'Quem já começou continua',txt:'Pode assistir e concluir o curso',n:8},
   {tone:'keep',t:'Continua',txt:'Aulas, progresso, certificados emitidos e os blocos que usam o curso',n:''}],
  lost:trilha?['Quem passou a concluído sem este curso continua concluído ao reativar']:[],lostT:'O que não se desfaz',
  ok:()=>'Inativar curso',
  onOk:()=>{c.on=false;ctRe();toast('Curso inativado');}});
}
