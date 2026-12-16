/* ================= Kids · Cursos e aulas (KID-UC-17; KID-API-33 a 36, 82 e 83; KID-P-43 e 44; LRN-P-41) ================= */
/* O Kids cria e mantém os próprios cursos, do Ministério Kids e restritos a ele, sem precisar do Conteúdo.
   Cada aula passa pela aprovação do Ensino antes de ir para as crianças e as famílias (KID-P-44).
   A API do Kids não reordena, não inativa nem exclui curso ou aula: isso fica no Conteúdo. Estado em memória em S.kc; nomes começam com "kc". */

/* ---------- menu e rota ---------- */
(()=>{const k=NAV.find(x=>x[0]==='Geral')[1].find(x=>x[0]==='kids')[3],i=k.findIndex(x=>x[0]==='kplano');k.splice(i+1,0,['kcursos','Cursos']);})();
Object.assign(S,{kcCur:null,kcKeep:false,kcF:'todos',kcQ:''});
{const _ph=placeholder;placeholder=id=>{if(id!=='kcursos')return _ph(id);if(!S.kcKeep)S.kcCur=null;S.kcKeep=false;return S.kcCur?kcCurso():kcLista();};}
const kcRe=top=>{S.kcKeep=true;const y=window.scrollY;render();window.scrollTo(0,top?0:y);};

/* ---------- dados de exemplo ---------- */
/* st da aula: ok (aprovada, no ar), rev (aprovada e alterada: segue em uso com a mudança, em análise), wait (nunca aprovada), back (inativada pelo Ensino, com o motivo) */
const kcInit=()=>{if(S.kc)return S.kc;let n=0;const id=p=>p+(++n);
 const L=(t,st,o={})=>Object.assign({id:id('kl'),t,st,desc:'',yt:'',ref:'',vt:'',tips:'',files:[],why:''},o);
 const F=(...x)=>x.map((nm,i)=>({n:nm,kb:[1820,640,2310][i%3]}));
 const C=(nm,cat,desc,on,ls,o={})=>Object.assign({id:id('kc'),n:nm,cat,desc,on,cert:false,cover:'',ls},o);
 S.kc={seq:0,cs:[
  C('Heróis da fé','Kids A · 7 a 9 anos','Personagens do Antigo Testamento que confiaram em Deus.',true,[
   L('Noé e a arca','ok',{yt:'https://youtube.com/watch?v=noe-kids',ref:'Gênesis 6:9',vt:'Noé era homem justo, íntegro entre o povo da sua época; ele andava com Deus.',desc:'Deus cuidou de Noé e da família dele.',tips:'Leve bichinhos de pelúcia e monte a arca com as crianças.',files:F('Atividade-arca.pdf','Desenho-para-colorir.pdf')}),
   L('Abraão, amigo de Deus','ok',{ref:'Gênesis 12:1',desc:'Abraão saiu da sua terra porque confiou em Deus.',files:F('Atividade-estrelas.pdf')}),
   L('Moisés e o mar aberto','rev',{yt:'https://youtube.com/watch?v=moises-kids',ref:'Êxodo 14:21',tips:'Use um pano azul para o mar.'}),
   L('Davi e o gigante','back',{yt:'https://youtube.com/watch?v=davi-kids',ref:'1 Samuel 17:45',why:'O vídeo está fora do ar. Troque o link e salve de novo.'})],{cover:'capa.jpg'}),
  C('Jesus, meu amigo','Maternal · 3 e 4 anos','Histórias curtas da vida de Jesus.',true,[
   L('Jesus nasceu','ok',{ref:'Lucas 2:11',files:F('Presepio-de-papel.pdf')}),
   L('Jesus acalma a tempestade','ok',{yt:'https://youtube.com/watch?v=tempestade-kids',ref:'Marcos 4:39'}),
   L('Jesus ama as crianças','wait',{ref:'Marcos 10:14',tips:'Momento de oração com cada criança.'})]),
  C('Deus fez tudo','Berçário · 0 a 2 anos','A criação em sete dias, com música e cores.',true,[
   L('A luz e o céu','wait',{files:F('Musica-da-criacao.mp3')}),L('Os bichos','wait')]),
  C('Natal em família','Todas as idades','Série especial de dezembro do ano passado.',false,[
   L('A estrela','ok'),L('Os pastores','ok'),L('Os magos','ok')],{cert:true})]};
 return S.kc;};
const kcCur=()=>kcInit().cs.find(c=>c.id===S.kcCur);
const KC_LS={ok:['No ar','var(--st-int)','var(--st-int-bg)'],rev:['Em análise','var(--st-sol)','var(--st-sol-bg)'],wait:['Aguardando o Ensino','var(--st-ace)','var(--st-ace-bg)'],back:['Inativada pelo Ensino','var(--st-rec)','var(--st-rec-bg)']};
const KC_LH={rev:'Segue em uso já com a mudança',wait:'Ainda não vai para as crianças nem para as famílias',back:'Fora de uso até ser corrigida e aprovada'};
/* o que KID-API-82 traz por curso: onAir (alguma aula aprovada em uso) e underReview (alguma aula esperando o Ensino) */
const kcOnAir=c=>c.on&&c.ls.some(l=>l.st==='ok'||l.st==='rev');
const kcReview=c=>c.ls.some(l=>l.st==='rev'||l.st==='wait');
const kcPill=c=>!c.on?sxPill('Inativo','var(--ink-muted)','var(--surface-2)'):kcOnAir(c)?sxPill('No ar','var(--st-int)','var(--st-int-bg)'):sxPill('Aguardando o Ensino','var(--st-ace)','var(--st-ace-bg)');
const kcSum=l=>{const p=[];if(l.yt)p.push(`${ic('play',11)}Vídeo`);if(l.files.length)p.push(`${ic('file',11)}${l.files.length} arquivo${l.files.length===1?'':'s'}`);if(l.ref)p.push(esc(l.ref));if(l.tips)p.push('Dicas para a equipe');return p.length?p.join(' · '):'<span class="soft">Só o título</span>';};
/* a capa vem como endereço temporário (coverUrl) na lista e no curso; sem capa, o ícone do livro */
const kcCover=(c,s)=>c.cover?`<span class="htile kc-cv" style="--s:${s}px;background:linear-gradient(135deg,var(--tone-ceu),var(--tone-salvia))" role="img" aria-label="Capa"></span>`:`<span class="htile kc-cv" style="--s:${s}px">${ic('book',Math.round(s/2.3))}</span>`;

/* ---------- lista ---------- */
function kcLista(){
 const D=kcInit(),f=S.kcF,q=norm(S.kcQ||''),n=k=>D.cs.filter(c=>k==='air'?kcOnAir(c):k==='rev'?c.on&&kcReview(c):k==='off'?!c.on:true).length;
 const R=D.cs.filter(c=>(f==='todos'||(f==='air'&&kcOnAir(c))||(f==='rev'&&c.on&&kcReview(c))||(f==='off'&&!c.on))&&(!q||norm(c.n).includes(q)));
 return kHead('Cursos','Os cursos e as aulas do Ministério Kids. Cada aula passa pelo Ensino antes de ir para as crianças.',`<button class="btn pri" data-a="kcNovo">${ic('plus',15,2.2)}Novo curso</button>`)
 +`<section class="card mtab rise" style="--d:1"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="kcQ" placeholder="Buscar curso" value="${esc(S.kcQ||'')}" autocomplete="off"></label>
  <div class="chips" role="tablist">${[['todos','Todos'],['air','No ar'],['rev','Em análise'],['off','Inativos']].map(([v,l])=>`<button role="tab" class="chipf ${f===v?'on':''}" data-a="kcF" data-v="${v}" aria-selected="${f===v}">${l}<small>${n(v)}</small></button>`).join('')}</div></div>
  ${R.length?R.map(c=>`<div class="kz-row kc-r" tabindex="0" data-a="kcOpen" data-v="${c.id}">${kcCover(c,40)}<span class="kz-tx2"><b>${esc(c.n)}</b><small>${esc(c.cat||'Sem categoria')} · ${c.ls.length} ${c.ls.length===1?'aula':'aulas'}</small></span>${kcPill(c)}${ic('chevR',16)}</div>`).join('')
  :q||f!=='todos'?ensEmpty('Nenhum curso aqui.','Nada corresponde a essa busca ou filtro.'):ensEmpty('Nenhum curso ainda.','Crie o primeiro; as aulas você acrescenta dentro dele.')}
  <div class="tfoot"><span>Para usar uma aula, escolha-a na célula da turma no <button class="lnk inl" data-a="nav" data-v="kplano">planejamento</button>.</span></div></section>`;
}

/* ---------- curso ---------- */
function kcCurso(){
 const c=kcCur();if(!c){S.kcCur=null;return kcLista();}
 const back=c.ls.filter(l=>l.st==='back');
 return `<nav class="crumb rise"><span class="soft">Kids</span>${ic('chevR',13,2)}<button class="lnk back" data-a="kcBack">Cursos</button>${ic('chevR',13,2)}<span>${esc(c.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid">${kcCover(c,64)}<div class="pn"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1>${esc(c.n)}</h1>${kcPill(c)}</div><p>${esc(c.cat||'Sem categoria')} · ${c.ls.length} ${c.ls.length===1?'aula':'aulas'}${c.cert?' · gera certificado':''}</p>${c.desc?`<p class="soft" style="margin-top:4px">${esc(c.desc)}</p>`:''}</div></div>
  <div class="pact"><button class="btn sec" data-a="kcEditar">${ic('pen',15)}Editar curso</button></div></header>`
 +(!c.on?`<div class="sx-note rise" style="--d:2;--c:var(--ink-muted)">${ic('info',17,2)}<span><b>Curso inativo.</b> <small>As aulas não aparecem no planejamento. Quem reativa é quem tem Editar em Conteúdo.</small></span></div>`
  :back.length?`<div class="sx-note rise" style="--d:2;--c:var(--st-rec)">${ic('alert',17,2)}<span><b>${back.length===1?'Uma aula foi inativada':back.length+' aulas foram inativadas'} pelo Ensino.</b> <small>Veja o motivo na aula, corrija e salve: ela volta para a análise.</small></span></div>`:'')
 +`<section class="card kz-card rise" style="--d:3"><div class="kz-h"><h2>Aulas</h2><button class="btn pri sm" data-a="kcAula">${ic('plus',14,2.2)}Nova aula</button></div>
  ${c.ls.length?`<ol class="ct-al">${c.ls.map((l,i)=>`<li class="kc-l"><span class="ct-an">${i+1}</span><button class="ct-at" data-a="kcAula" data-v="${l.id}"><b>${esc(l.t)}</b><span>${kcSum(l)}</span>${l.st==='back'&&l.why?`<em class="kc-why">${ic('alert',11,2.4)}${esc(l.why)}</em>`:''}</button><span title="${KC_LH[l.st]||''}">${sxPill(...KC_LS[l.st])}</span></li>`).join('')}</ol>`
  :ensEmpty('Nenhuma aula ainda.','Comece pela primeira: o título basta.')}
  <p class="hint" style="margin:0">As novas aulas entram no fim. Mudar a ordem, ocultar ou excluir é no Conteúdo.</p></section>`;
}

/* ---------- curso: criar e editar ---------- */
function kcCursoDlg(c){
 const novo=!c,o=c||{n:'',cat:'',desc:'',cert:false,cover:''};let cover=o.cover;
 const cv=()=>cover?`<div class="ct-file">${fTile(cover,38)}<span class="dkt"><b>Capa atual</b></span><button type="button" class="ibtn sm" id="kcCvX" aria-label="Tirar a capa">${ic('x',13)}</button></div>`:`<div class="ct-drop" id="kcCvUp">${ic('upload',18)}<span><b>Capa do curso</b><small>Clique para enviar · JPG ou PNG</small></span></div>`;
 const d=openDlg(dlgHead(novo?'Novo curso':'Editar curso',novo?'Do Ministério Kids e só para ele. Vai para a análise do Ensino junto com as aulas.':esc(o.n))
 +`<form class="fgrid one" novalidate>${sxF('Nome',`<input id="kcN" value="${esc(o.n)}" maxlength="150" autocomplete="off">`)}
  ${sxF('Categoria <small>opcional</small>',`<input id="kcC" value="${esc(o.cat)}" maxlength="60" placeholder="Ex.: Histórias bíblicas" autocomplete="off">`)}
  ${sxF('Descrição <small>opcional</small>',`<textarea class="ta" id="kcD" rows="3" maxlength="500">${esc(o.desc)}</textarea>`)}
  <div class="fld"><span class="fl">Capa <small>opcional</small></span><div id="kcCv">${cv()}</div></div>
  <label class="tog"><input type="checkbox" id="kcCert" ${o.cert?'checked':''}><span class="sw"></span><span><b>Gera certificado</b><small>Ao concluir o curso</small></span></label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn pri" id="kcOk">${novo?'Criar curso':'Salvar'}</button></div></form>`,'sm');
 const box=d.querySelector('#kcCv'),wire=()=>{const u=box.querySelector('#kcCvUp'),x=box.querySelector('#kcCvX');if(u)u.onclick=()=>{cover='capa-'+norm(d.querySelector('#kcN').value||'curso').split(' ').slice(0,2).join('-')+'.jpg';box.innerHTML=cv();wire();};if(x)x.onclick=()=>{cover='';box.innerHTML=cv();wire();};};wire();
 setTimeout(()=>d.querySelector('#kcN').focus(),80);
 d.querySelector('#kcOk').onclick=()=>{const nm=d.querySelector('#kcN'),v=nm.value.trim();if(!v){const l=nm.closest('.fld');l.classList.add('bad');l.querySelector('.err').textContent='Dê um nome ao curso';nm.focus();return;}
  const val={n:v,cat:d.querySelector('#kcC').value.trim(),desc:d.querySelector('#kcD').value.trim(),cert:d.querySelector('#kcCert').checked,cover};
  if(novo){const D=kcInit(),x=Object.assign({id:'kc'+Date.now(),on:true,ls:[]},val);D.cs.unshift(x);closeDlg();S.kcCur=x.id;kcRe(true);toast('Curso criado · acrescente as aulas');return;}
  Object.assign(c,val);closeDlg();kcRe();toast('Curso salvo');};
}

/* ---------- aula: criar e editar ---------- */
const kcCnt=(el,max)=>{const s=el.closest('.fld').querySelector('.kc-n');if(s)s.textContent=`${el.value.length}/${max}`;};
function kcAulaDlg(lid){
 const c=kcCur(),l=lid&&c.ls.find(x=>x.id===lid),novo=!l,o=l||{t:'',desc:'',yt:'',ref:'',vt:'',tips:'',files:[],st:'wait'},files=o.files.map(f=>({...f}));
 const fl=()=>files.length?files.map((f,i)=>`<div class="ct-file">${fTile(f.n,38)}<span class="dkt"><b>${esc(f.n)}</b></span><button type="button" class="ibtn sm" data-kf="${i}" aria-label="Remover ${esc(f.n)}">${ic('x',13)}</button></div>`).join('')+(files.length<20?`<button type="button" class="btn ghost sm" data-kup style="margin-top:8px">${ic('upload',13)}Enviar mais</button>`:'<p class="hint" style="margin:8px 0 0">Limite de 20 arquivos por aula.</p>')
  :`<div class="ct-drop" data-kup>${ic('upload',18)}<span><b>Atividade, desenho ou música</b><small>Clique para enviar · PDF, imagem ou MP3</small></span></div>`;
 const note=o.st==='ok'?['var(--st-sol)','Esta aula está no ar.','Ao salvar, ela volta para a análise do Ensino e segue em uso já com a mudança.']
  :o.st==='back'?['var(--st-rec)','Inativada pelo Ensino.',o.why||'Corrija e salve: ela volta para a análise.']
  :o.st==='rev'?['var(--st-sol)','Em análise no Ensino.','Segue em uso já com a mudança anterior.']
  :novo?['var(--brand-text)','A aula vai para a análise do Ensino.','Até ser aprovada, a equipe vê no planejamento com a marca, mas ela não vai para as crianças nem para as famílias.']:null;
 const d=openDlg(dlgHead(novo?'Nova aula':esc(o.t),novo?`Aula ${c.ls.length+1} de ${esc(c.n)}`:`Aula ${c.ls.indexOf(l)+1} de ${esc(c.n)}`)
 +(note?`<div class="sx-note sm" style="--c:${note[0]}">${ic(o.st==='back'?'alert':'info',15,2)}<span><b>${note[1]}</b> <small>${esc(note[2])}</small></span></div>`:'')
 +`<form class="al-f" novalidate><div class="al-c1">
  ${sxF('Título',`<input name="t" value="${esc(o.t)}" maxlength="150" autocomplete="off">`)}
  ${sxF('Texto da aula <small>opcional</small>',`<textarea class="ta" name="desc" rows="3" placeholder="O que a criança e a família leem no app">${esc(o.desc)}</textarea>`)}
  ${sxF('Vídeo <small>opcional</small>',`<span class="cm-pre">${ic('link',14)}<input name="yt" value="${esc(o.yt)}" placeholder="https://youtube.com/…" maxlength="500" autocomplete="off"></span>`)}
  ${sxF('Versículo <small>opcional</small>',`<span class="cm-pre">${ic('book',14)}<input name="ref" value="${esc(o.ref)}" placeholder="Ex.: Marcos 10:14" maxlength="100" autocomplete="off"></span>`)}
  <label class="fld"><span class="fl cm-cnt">Texto do versículo <small class="kc-n">${o.vt.length}/2000</small></span><textarea class="ta" name="vt" rows="2" maxlength="2000" placeholder="Ex.: Deixem vir a mim as crianças…">${esc(o.vt)}</textarea></label>
  <label class="fld kc-tips"><span class="fl cm-cnt">Dicas para quem ensina <small class="kc-n">${o.tips.length}/4000</small></span><textarea class="ta" name="tips" rows="3" maxlength="4000" placeholder="Ex.: leve um pano azul para o mar">${esc(o.tips)}</textarea><span class="hint">Só a equipe vê. Nunca vai para as crianças nem para as famílias.</span></label></div>
  <section class="al-c2"><div class="sh" style="margin-bottom:10px"><p class="fl" style="margin:0">${ic('file',13)} Arquivos</p></div><div id="kcFl">${fl()}</div><p class="hint al-fh">A família recebe os que forem marcados no "Para casa".</p></section>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${novo?'Criar aula':'Salvar aula'}</button></div></form>`,'lg');
 const f=d.querySelector('form'),box=d.querySelector('#kcFl');
 box.onclick=e=>{const x=e.target.closest('[data-kf]');if(x){const r=files.splice(+x.dataset.kf,1)[0];box.innerHTML=fl();toast(`${r.n} removido`);return;}
  if(e.target.closest('[data-kup]')){const k=files.length%3;files.push({n:['Atividade','Desenho-para-colorir','Musica'][k]+'-'+norm(f.t.value||'aula').split(' ').slice(0,2).join('-')+['.pdf','.pdf','.mp3'][k],kb:[1820,640,4800][k]});box.innerHTML=fl();}};
 f.addEventListener('input',e=>{const l=e.target.closest('.fld');if(l)l.classList.remove('bad');if(e.target.name==='vt')kcCnt(e.target,2000);if(e.target.name==='tips')kcCnt(e.target,4000);});
 setTimeout(()=>f.t.focus(),80);
 f.addEventListener('submit',e=>{e.preventDefault();const t=f.t.value.trim(),yt=f.yt.value.trim();let ok=true;const bad=(el,m)=>{const x=el.closest('.fld');x.classList.add('bad');x.querySelector('.err').textContent=m;ok=false;};
  if(!t)bad(f.t,'Dê um título');
  if(yt&&!/^https:\/\/\S+\.\S+/.test(yt))bad(f.yt,'O link precisa começar com https://');
  if(!ok)return;
  const val={t,yt,desc:f.desc.value.trim(),ref:f.ref.value.trim(),vt:f.vt.value.trim(),tips:f.tips.value.trim(),files};
  const sb=f.querySelector('[type=submit]');sb.classList.add('busy');
  setTimeout(()=>{closeDlg();
   if(novo){c.ls.push(Object.assign({id:'kl'+Date.now(),st:'wait',why:''},val));kcRe();toast('Aula criada · o Ensino foi avisado');return;}
   const was=l.st;Object.assign(l,val);if(was==='ok')l.st='rev';if(was==='back'){l.st='wait';l.why='';}
   kcRe();toast(was==='ok'?'Aula salva · segue em uso e volta para a análise do Ensino':was==='back'?'Aula salva · voltou para a análise do Ensino':'Aula salva');},450);});
}

/* ---------- ações ---------- */
Object.assign(A,{
 kcF:v=>{S.kcF=v;kcRe();},
 kcOpen:v=>{S.kcCur=v;kcRe(true);},
 kcBack:()=>{S.kcCur=null;kcRe(true);},
 kcNovo:()=>kcCursoDlg(null),
 kcEditar:()=>kcCursoDlg(kcCur()),
 kcAula:v=>kcAulaDlg(v||null)
});
document.addEventListener('input',e=>{if(e.target.id==='kcQ'){S.kcQ=e.target.value;const p=e.target.selectionStart;kcRe();const i=$('#kcQ');if(i){i.focus();i.setSelectionRange(p,p);}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest&&e.target.closest('.kc-r')&&!e.target.closest('button'))e.target.click();});
