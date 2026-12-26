/* ===== Alva async buttons — mesmo padrão do app mobile ===== */
const AWORK={Entrar:'Entrando',Enviar:'Enviando',Salvar:'Salvando',Criar:'Criando',Confirmar:'Confirmando',Adicionar:'Adicionando',Publicar:'Publicando',Aprovar:'Aprovando',Aprovado:'Aprovando',Importar:'Importando',Emitir:'Emitindo',Excluir:'Excluindo',Remover:'Removendo',Desativar:'Desativando',Cancelar:'Cancelando',Rejeitar:'Rejeitando',Registrar:'Registrando',Transferir:'Transferindo',Agendar:'Agendando',Gerar:'Gerando',Reenviar:'Enviando',Lembrar:'Enviando',Marcar:'Salvando',Encerrar:'Encerrando',Continuar:'Carregando',Convidar:'Convidando',Vincular:'Vinculando',Iniciar:'Iniciando',Entrar_:'Entrando',Descartar:'Descartando',Reativar:'Reativando',Duplicar:'Duplicando'};
const ackSvg=`<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="ckp" d="M5 12.5l4.5 4.5L19 7"/></svg>`;
function aStart(b,ms){if(b.dataset.ahtml!=null)return;const txt=b.textContent.trim(),first=txt.split(/\s+/)[0];b.dataset.ahtml=b.innerHTML;b.style.width=b.getBoundingClientRect().width+'px';b.style.setProperty('--dur',(ms||1100)+'ms');b.classList.add('is-busy');
 b.innerHTML=`<span class="bprog"></span><span class="bl"><i class="bspin"></i>${AWORK[first]||'Um instante'}</span>`;requestAnimationFrame(()=>requestAnimationFrame(()=>b.classList.add('run')));}
function aEnd(b){if(b.dataset.ahtml==null)return;b.innerHTML=b.dataset.ahtml;delete b.dataset.ahtml;b.classList.remove('is-busy','run','is-done');b.style.width='';}
function aDone(b,label){b.classList.add('is-done');b.innerHTML=`<span class="bl bdone">${ackSvg}${esc(label)}</span>`;}
new MutationObserver(ms=>ms.forEach(m=>{const b=m.target;if(!b.classList||!b.classList.contains('btn'))return;const on=b.classList.contains('busy');if(on&&b.dataset.ahtml==null)aStart(b);else if(!on&&b.dataset.ahtml!=null&&!b.classList.contains('is-done')&&!b.dataset.alock)aEnd(b);})).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
function busy(b,ms,label,fn){b.dataset.alock=1;b.style.setProperty('--dur',ms+'ms');b.classList.add('busy');aStart(b,ms);setTimeout(()=>{b.classList.remove('busy');if(b.isConnected){aDone(b,label);}fn&&fn();setTimeout(()=>{if(b.isConnected){delete b.dataset.alock;aEnd(b);}},900);},ms);}
/* botão voltar junto aos breadcrumbs */
function addCrumbBack(){$$('nav.crumb').forEach(n=>{if(n.querySelector('.crumb-bk'))return;const backs=n.querySelectorAll('.lnk.back');if(!backs.length)return;const t=backs[backs.length-1];n.insertAdjacentHTML('afterbegin',`<button class="crumb-bk" data-a="crumbBack" aria-label="Voltar para ${esc(t.textContent.trim())}" title="Voltar para ${esc(t.textContent.trim())}">${ic('chevL',16,2.2)}<span>Voltar</span></button><i class="crumb-sep"></i>`);});}
new MutationObserver(()=>addCrumbBack()).observe(document.getElementById('main')||document.body,{childList:true,subtree:true});
const BKA={};BKA.crumbBack=(v,b)=>{const n=b.closest('nav.crumb'),bs=n.querySelectorAll('.lnk.back');bs[bs.length-1].click();};
document.addEventListener('keydown',e=>{if(e.altKey&&e.key==='ArrowLeft'){const b=$('.crumb-bk');if(b){e.preventDefault();b.click();}}});
/* ===== Padrão de lista: busca + filtros sempre no topo do container da lista ===== */
const LSTD={
 oracao:{list:'.flist',move:'.wrap>.chips',item:'.flist>.frow:not(.fh)',ph:'Buscar pedido ou pessoa'},
 ksalas:{list:'section.card.mtab',item:'.trow:not(.thead)',ph:'Buscar sala ou monitor'},
 ktimes:{list:'.rgrid2',item:'.rgrid2>.card',ph:'Buscar time ou voluntário'},
 kturmas:{list:'section.card.pc',item:'.ages>*',ph:'Buscar turma'},
 redes:{list:'.rgrid2',move:'.wrap>.sbox',item:null},
 'org-redes':{list:'.rgrid2',item:'.rgrid2>.card',ph:'Buscar rede ou igreja'},
 salas:{list:'.sp-grid',item:'.sp-c',ph:'Buscar sala, local ou recurso'},
 acat:{list:'.ax-kg',item:'.ax-kc',ph:'Buscar categoria ou item'},
 aemp:{list:'.ax-lg',item:'.ax-lc',ph:'Buscar item ou pessoa'},
 adev:{list:'section.ax-feed',item:'.ax-fr',ph:'Buscar item ou pessoa'},
 adist:{list:'.ax-dg',item:'.ax-dc',ph:'Buscar destino ou item'},
 amov:{list:'section.ax-tline',item:'.ax-mv',group:'.ax-day',ph:'Buscar item, pessoa ou destino'},
 pregacoes:{list:'.ct-grid',move:'.ct-bar',item:null},
 videos:{list:'.ct-grid,.mempty',move:'.ct-bar',item:null},
 series:{list:'.ct-jg',move:'.ct-bar',item:null},
 jornadas:{list:'.ct-jg',move:'.ct-bar',item:null},
  material:{list:'.mt-grid',move:'.ct-bar',item:null},
  cursos:{list:'.ct-jg,.mempty',move:'.ct-bar',item:null},
 push:{list:'section.card.mtab',item:'.cm-pr',ph:'Buscar envio'},
 banners:{list:'.cm-bgrid',item:'.cm-bc',ph:'Buscar banner'},
 transmissoes:{list:'.cm-chs2',item:'.cm-ch',ph:'Buscar canal'},
 fpag:{list:'section.fi-bills',item:'.fi-bill',group:'.fi-grp',ph:'Buscar conta ou categoria'},
 frec:{list:'section.fi-bills',item:'.fi-bill',group:'.fi-grp',ph:'Buscar previsão'},
 fapr:{list:'.fi-aps',item:'.fi-ap',ph:'Buscar aprovação ou pessoa'},
 fdoa:{list:'.fi-camps',item:'.fi-cm',ph:'Buscar campanha'},
};
S.lqs=S.lqs||{};
function lstdApply(id){const c=LSTD[id],box=$('#main .lstd');if(!c||!c.item||!box)return;const q=norm(S.lqs[id]||''),its=$$(c.item,box);let n=0;its.forEach(el=>{const ok=!q||norm(el.textContent).includes(q);el.hidden=!ok;if(ok)n++;});if(c.group)$$(c.group,box).forEach(g=>g.hidden=!!q&&!$$(c.item,g).some(x=>!x.hidden));
 let e=box.querySelector('.lstd-empty');if(q&&!n){if(!e){box.insertAdjacentHTML('beforeend',`<div class="mempty lstd-empty"><p>Nada encontrado.</p><span>Nenhum resultado para “<b></b>”.</span></div>`);e=box.querySelector('.lstd-empty');}e.querySelector('b').textContent=S.lqs[id];}else if(e)e.remove();
 const cnt=box.querySelector('.lstd-n');if(cnt)cnt.textContent=q?`${n} de ${its.length}`:`${its.length}`;}
function lstd(){const id=S.active,c=LSTD[id];if(!c||S.auth)return;const w=$('#main .wrap'),list=w&&w.querySelector(c.list);if(!list||list.closest('.lstd'))return;
 let box,bar;const isCard=list.matches('section.card');
 if(isCard){box=list;bar=box.querySelector(':scope>.tbar');}else{box=document.createElement('section');box.className='card mtab lstd-wrap rise';box.style.setProperty('--d','2');list.before(box);box.appendChild(list);list.classList.add('lbody');}
 box.classList.add('lstd');
 if(!bar){bar=document.createElement('div');bar.className='tbar';box.prepend(bar);}
 if(c.move){const mv=w.querySelector(c.move);if(mv&&mv!==list){if(mv.classList.contains('sbox')||mv.classList.contains('chips'))bar.appendChild(mv);else{[...mv.children].forEach(ch=>bar.appendChild(ch));mv.remove();}}}
 if(c.item&&!bar.querySelector('.sbox')){bar.insertAdjacentHTML('afterbegin',`<label class="sbox">${ic('search',16)}<input class="lstd-q" placeholder="${c.ph}" value="${esc(S.lqs[id]||'')}" autocomplete="off" aria-label="${c.ph}"></label>`);
  if(!bar.querySelector('.chips'))bar.insertAdjacentHTML('beforeend',`<span class="lstd-c"><b class="lstd-n"></b> ${c.item.includes('trow')||c.item.includes('fr')||c.item.includes('mv')||c.item.includes('bill')||c.item.includes('pr')?'itens':'cards'}</span>`);
  bar.querySelector('.lstd-q').addEventListener('input',e=>{S.lqs[id]=e.target.value;lstdApply(id);});}
 const sb=bar.querySelector('.sbox');if(sb&&bar.firstElementChild!==sb)bar.prepend(sb);
 if(isCard&&!box.classList.contains('mtab')){const cs=getComputedStyle(box);bar.style.margin=`-${cs.paddingTop} -${cs.paddingRight} 12px -${cs.paddingLeft}`;bar.style.borderRadius='inherit';bar.style.borderBottomLeftRadius=bar.style.borderBottomRightRadius='0';}
 lstdApply(id);}
{const _render=render;render=function(){_render.apply(this,arguments);try{lstd();}catch(e){console.error(e);}};}
/* ---------- toast ---------- */
function toast(msg,undo){$$('#toasts .toast').forEach(t=>{t.classList.add('out');setTimeout(()=>t.remove(),260);});const el=document.createElement('div');el.className='toast';el.innerHTML=`${ic('check',17,2.25)}<span>${esc(msg)}</span>`;$('#toasts').appendChild(el);
 /* Sem "Desfazer" em tela nenhuma (17/12/2026): o segundo argumento das chamadas antigas é ignorado. */
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),260);},2800);}

/* ---------- command palette ---------- */
let sel=0,items=[];
function cmdOpen(){$('#scrim').classList.add('open');const i=$('#q');i.value='';cmdList('');setTimeout(()=>i.focus(),30);}
function cmdClose(){$('#scrim').classList.remove('open');}
function cmdList(q){q=q.trim().toLowerCase();
 const areas=AREAS().filter(n=>!q||norm(n[2]+' '+(n[3]||'')).includes(norm(q))).map(n=>({k:'area',id:n[0],icon:n[1],label:n[2],sub:n[3]}));
 const ppl=MEMBERS.filter(p=>q&&norm(p.n).includes(norm(q))).slice(0,6).map(p=>({k:'p',id:p.id,label:p.n,sub:ST[p.st].l+(p.min.length?' · '+p.min.join(', '):'')}));
 const acts=[{k:'act',icon:'userplus',label:'Cadastrar pessoa',sub:'Ação'},{k:'act',icon:'calendar',label:'Criar evento',sub:'Ação'}].filter(a=>!q||a.label.toLowerCase().includes(q));
 items=[...ppl,...areas,...acts];sel=0;
 const sec=(t,arr)=>arr.length?`<div class="pl">${t}</div>${arr.map(it=>{const j=items.indexOf(it);return `<button class="ri ${j===sel?'sel':''}" data-i="${j}">${it.k==='p'?`<span class="av">${it.label.split(' ').map(w=>w[0]).slice(0,2).join('')}</span>`:ic(it.icon,18)}${esc(it.label)}${it.sub?`<small>${esc(it.sub)}</small>`:''}</button>`}).join('')}`:'';
 $('#res').innerHTML=items.length?sec('Pessoas',ppl)+sec('Ir para',areas)+sec('Ações',acts):`<div class="nores">Nada encontrado para “${esc(q)}”.</div>`;}
function cmdPick(i){const it=items[i];if(!it)return;cmdClose();
 if(it.k==='area'){S.active=it.id;render();}
 else if(it.k==='p'){S.active='membros';S.member=it.id;S.tab='geral';render();window.scrollTo({top:0});}
 else toast(`${it.label}: em breve no protótipo`);}
function cmdMove(d){if(!items.length)return;sel=(sel+d+items.length)%items.length;$$('.ri').forEach(b=>b.classList.toggle('sel',+b.dataset.i===sel));$(`.ri[data-i="${sel}"]`)?.scrollIntoView({block:'nearest'});}

/* ---------- actions ---------- */
function closePops(except){$$('.pop.open').forEach(p=>{if(p!==except)p.classList.remove('open');});}

function setDone(id,v){const t=TASKS.find(x=>x.id===id);t.done=v;const el=$('#'+id);el.classList.toggle('gone',v);
 if(v)setTimeout(()=>{if(t.done)el.style.display='none';},380);else el.style.display='';
 $('#allDone').style.display=openCount()?'none':'';
 const n=openCount(),c=$('#cnt');c.textContent=n;c.style.visibility=n?'':'hidden';c.animate([{transform:'scale(1.3)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
 $('#undoAll').style.display=n<3&&n>0?'':'none';$('#lede').innerHTML=lede(n);softSide();}

/* ---------- Paginação padrão das listas ----------
   Toda lista em cartão (.mtab / .sx-list) com mais linhas do que cabem na tela ganha páginas, sem cada tela precisar implementar.
   Telas que já têm o próprio paginador (.mpg) ou o das Lojas (.fd-pf) ficam como estão. */
const LP={busy:false,st:{},mo:null,rows:'.trow:not(.thead),.sx-r,.igq-r:not(.igq-h)'};
function lpBox(box,key){
 const mine=box.querySelector(':scope > .lp-f');
 const own=[...box.querySelectorAll('.mpg')].some(m=>!m.closest('.lp-f'))||!!box.querySelector('.fd-pf')||box.classList.contains('lp-no');
 const rows=own?[]:[...box.querySelectorAll(LP.rows)];
 rows.forEach(r=>{r.style.display='';});
 const olds=[...box.querySelectorAll('.tfoot:not(.lp-f)')];
 const rest=()=>{olds.forEach(o=>{o.style.display='';});if(mine)mine.remove();};
 if(!rows.length)return rest();
 const rh=rows[0].offsetHeight||60,top=rows[0].getBoundingClientRect().top+window.scrollY;
 const pp=Math.max(4,Math.min(30,Math.floor((window.innerHeight-Math.min(top,window.innerHeight*.55)-52-28)/rh))),P=Math.ceil(rows.length/pp);
 if(P<=1)return rest();
 const sig=rows.length+'|'+rows[0].textContent.slice(0,60)+'|'+rows[rows.length-1].textContent.slice(0,40);
 const st=LP.st[key]=LP.st[key]&&LP.st[key].sig===sig?LP.st[key]:{sig,pg:1};
 const c=st.pg=Math.min(Math.max(1,st.pg),P);
 rows.forEach((r,i)=>{r.style.display=i>=(c-1)*pp&&i<c*pp?'':'none';});
 olds.forEach(o=>{o.style.display='none';});
 const n=[];for(let i=1;i<=P;i++){if(i===1||i===P||Math.abs(i-c)<=1)n.push(i);else if(n[n.length-1]!=='…')n.push('…');}
 let f=mine;if(!f){f=document.createElement('div');f.className='tfoot lp-f';box.appendChild(f);}
 f.innerHTML=`<span>${(c-1)*pp+1}–${Math.min(rows.length,c*pp)} de ${rows.length}</span><div class="mpg" role="navigation" aria-label="Páginas"><button type="button" class="ibtn sm" data-lp="${key}|${c-1}" ${c===1?'disabled':''} aria-label="Página anterior">${ic('chevL',14,2)}</button>${n.map(i=>i==='…'?'<span class="mpg-e">…</span>':`<button type="button" class="mpg-n ${i===c?'on':''}" data-lp="${key}|${i}">${i}</button>`).join('')}<button type="button" class="ibtn sm" data-lp="${key}|${c+1}" ${c===P?'disabled':''} aria-label="Próxima página">${ic('chevR',14,2)}</button></div>`;
}
function lpPaginate(){
 const main=document.getElementById('main');if(!main||LP.busy)return;
 try{if(fdPagedPage())return;}catch(e){}/* Lojas (Itens e Vendas) têm o próprio paginador */
 LP.busy=true;
 try{[...main.querySelectorAll('.mtab,.sx-list')].forEach((box,bi)=>{try{lpBox(box,(S.active||'')+'|'+bi);}catch(e){console.error('paginação',e);}});}
 finally{if(LP.mo)LP.mo.takeRecords();LP.busy=false;}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lp]');if(!b||b.disabled)return;
 const v=b.dataset.lp,i=v.lastIndexOf('|'),key=v.slice(0,i);if(LP.st[key])LP.st[key].pg=+v.slice(i+1);
 const box=b.closest('.mtab,.sx-list');lpPaginate();if(box)box.scrollIntoView({block:'nearest',behavior:'smooth'});});
LP.mo=new MutationObserver(ms=>{if(LP.busy)return;if(ms.some(m=>{const t=m.target;return t&&t.nodeType===1&&t.closest&&t.closest('#main');}))requestAnimationFrame(lpPaginate);});
LP.mo.observe(document.body,{childList:true,subtree:true});
window.addEventListener('resize',()=>{clearTimeout(window._lpT);window._lpT=setTimeout(lpPaginate,150);});
requestAnimationFrame(lpPaginate);

/* ===== Antes de confirmar: tela única para inativar, cancelar ou excluir o que arrasta outras coisas (proposta, 25/12/2026) =====
   afcTela({title,sub,blocks:[{tone,t,txt,n,items:[{t,s,v,go}],note}],cash:{total,boxes:[{n,v}],opts:[{k,t,s,to:[nomes],prop}]},
   pick:[{id,t,s,v,canCancel,why}],choice:{legend,miss,opts:[{k,t,s}]},lost:[],lostT,why,blocked:{t,txt},ok:(st)=>texto,onOk(st)}) ; "Abrir" fecha a tela e chama item.go */
const AFC_ICO={cancel:'x',money:'wallet',off:'pause',access:'lock',keep:'check',info:'info'};
function afcTela(o){
 const st={why:'',cash:'',to:'',choice:'',pick:{}};(o.pick||[]).forEach(p=>{st.pick[p.id]=p.canCancel?'':'keep';});
 const gos=[];
 const item=it=>{let b='';if(it.go){gos.push(it.go);b=`<button type="button" class="lnk" data-afc-go="${gos.length-1}">Abrir</button>`;}
  return `<li><span class="afc-it"><b>${esc(it.t)}</b>${it.s?`<small>${esc(it.s)}</small>`:''}</span>${it.v?`<em>${esc(it.v)}</em>`:''}${b}</li>`;};
 const block=b=>{const head=`<span class="afc-ic">${ic(AFC_ICO[b.tone]||'info',16,2)}</span><span class="afc-t"><b>${esc(b.t)}</b>${b.txt?`<small>${esc(b.txt)}</small>`:''}</span>${b.n!=null&&b.n!==''?`<span class="afc-n">${esc(String(b.n))}</span>`:''}`;
  if(!(b.items&&b.items.length))return `<div class="afc-b ${b.tone}"><div class="afc-h">${head}<span class="afc-chev"></span></div></div>`;
  return `<details class="afc-b ${b.tone}"><summary class="afc-h">${head}<span class="afc-chev">${ic('chevD',15,2.2)}</span></summary><ul>${b.items.map(item).join('')}</ul>${b.note?`<p class="afc-note">${esc(b.note)}</p>`:''}</details>`;};
 const cash=o.cash?`<fieldset class="afc-cash"><legend>Caixa com saldo</legend><p class="afc-sum"><b>${esc(o.cash.total)}</b><span>O que fazer com esse dinheiro?</span></p>
   <ul>${o.cash.boxes.map(x=>`<li><span>${esc(x.n)}</span><b>${esc(x.v)}</b></li>`).join('')}</ul>
   ${o.cash.opts.map(p=>`<label class="afc-op"><input type="radio" name="afcCash" value="${p.k}"><span><b>${esc(p.t)}${p.prop?' <i class="afc-prop">proposta nova</i>':''}</b><small>${esc(p.s)}</small></span></label>${p.to?`<label class="fld afc-to" data-afc-to="${p.k}" hidden><span class="fl">Para qual caixa</span><select>${p.to.map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>`:''}`).join('')}</fieldset>`:'';
 const pick=o.pick&&o.pick.length?`<div class="afc-picks"><p class="afc-lab">Escolha item por item</p>${o.pick.map(p=>`<div class="afc-pk"><span class="afc-it"><b>${esc(p.t)}</b><small>${esc(p.s)}</small></span>${p.v?`<em>${esc(p.v)}</em>`:''}
   <div class="afc-seg" role="group" aria-label="${esc(p.t)}"><button type="button" data-afc-pk="${p.id}|keep" aria-pressed="${!p.canCancel}">Manter</button><button type="button" data-afc-pk="${p.id}|cancel" aria-pressed="false" ${p.canCancel?'':'disabled'}>Cancelar</button></div>
   ${p.why?`<p class="afc-note">${esc(p.why)}</p>`:''}</div>`).join('')}<p class="afc-mail" hidden>${ic('mail',15,2)}<span>Quem mantém recebe o ingresso <b>por e-mail</b>: sem conta, ele não abre no app.</span></p></div>`:'';
 const choice=o.choice?`<fieldset class="afc-cash"><legend>${esc(o.choice.legend)}</legend>${o.choice.opts.map(p=>`<label class="afc-op"><input type="radio" name="afcChoice" value="${p.k}"><span><b>${esc(p.t)}</b><small>${esc(p.s)}</small></span></label>`).join('')}</fieldset>`:'';
 openDlg(`<div class="afc"><p class="afc-eb">${ic('alert',14,2.4)}Antes de confirmar</p>${dlgHead(esc(o.title),o.sub?esc(o.sub):'')}
  ${o.blocked?`<div class="afc-block">${ic('lock',17,2)}<span><b>${esc(o.blocked.t)}</b><small>${esc(o.blocked.txt)}</small></span></div>`:''}
  ${pick}${(o.blocks||[]).filter(b=>b.n!==0&&!b.when).map(block).join('')}${cash}${choice}${(o.blocks||[]).filter(b=>b.n!==0&&b.when).map(b=>`<div data-afc-when="${b.when}" hidden>${block(b)}</div>`).join('')}
  ${o.lost&&o.lost.length?`<div class="afc-lost"><p>${ic('alert',15,2.2)}<b>${esc(o.lostT||'Não volta se reativar')}</b></p><ul>${o.lost.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
  ${o.why&&!o.blocked?`<label class="fld"><span class="fl">Motivo</span><textarea class="ta" id="afcWhy" rows="2" maxlength="200" placeholder="${esc(o.why)}"></textarea></label>`:''}
  <div class="afc-foot"><p class="afc-miss" aria-live="polite"></p><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="button" class="btn dang" id="afcOk"></button></div></div>`,'afc-dlg');
 const root=$$('.dlg.afc-dlg').pop(),ok=$('#afcOk',root)||root.querySelector('#afcOk'),miss=root.querySelector('.afc-miss');
 const paint=()=>{let m='';
  if(o.blocked)m=o.blocked.t;
  else if((o.pick||[]).some(p=>!st.pick[p.id]))m='Escolha manter ou cancelar em cada item';
  else if(o.cash&&!st.cash)m='Diga o que fazer com o dinheiro do caixa';
  else if(o.choice&&!st.choice)m=o.choice.miss;
  else if(o.why&&!st.why.trim())m='Escreva o motivo para liberar';
  ok.disabled=!!m;miss.textContent=m;const okT=typeof o.ok==='function'?o.ok(st):o.ok;ok.textContent=/^(Cancelar|Desistir)/.test(okT)?'Confirmar':okT;
  root.querySelectorAll('[data-afc-to]').forEach(f=>{f.hidden=f.dataset.afcTo!==st.cash;if(!f.hidden)st.to=f.querySelector('select').value;});
  root.querySelectorAll('[data-afc-when]').forEach(d=>{d.hidden=d.dataset.afcWhen!==st.choice;});
  const mail=root.querySelector('.afc-mail');if(mail)mail.hidden=!(o.pick||[]).some(p=>p.mail&&st.pick[p.id]==='keep');};
 root.addEventListener('change',e=>{if(e.target.name==='afcCash')st.cash=e.target.value;else if(e.target.name==='afcChoice')st.choice=e.target.value;else if(e.target.tagName==='SELECT')st.to=e.target.value;paint();});
 root.addEventListener('input',e=>{if(e.target.id==='afcWhy'){st.why=e.target.value;paint();}});
 root.addEventListener('click',e=>{const g=e.target.closest('[data-afc-go]'),p=e.target.closest('[data-afc-pk]');
  if(g){closeDlg();gos[+g.dataset.afcGo]();render();return;}
  if(p){const [id,k]=p.dataset.afcPk.split('|');st.pick[id]=k;p.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===p));paint();}});
 ok.addEventListener('click',()=>{if(ok.disabled)return;ok.classList.add('busy');setTimeout(()=>{closeDlg();o.onOk(st);},650);});
 paint();
}
const afcPl=(n,um,varios)=>`${n} ${n===1?um:varios}`;

/* ===== Igreja inativada: somente leitura (TEN-WEB-02.07). Some com os botões que escrevem e barra clique e envio ===== */
const RO_WRITE=/^(\+\s*)?(novo|nova|adicionar|criar|editar|excluir|inativar|reativar|salvar|cancelar|lançar|registrar|aprovar|recusar|enviar|publicar|gerar(?! (pdf|csv|relatório))|agendar|importar|convidar|remover|vincular|desvincular|alterar|trocar|marcar|pagar|receber|encerrar|transferir|confirmar|duplicar|renovar|reenviar|revogar|suspender|devolver|definir|configurar|gerenciar|mover|agrupar|ocultar|ativar|liberar|atribuir|escalar|inscrever|matricular|estornar|conferir|conciliar|emprestar|reservar|solicitar|resolver|ignorar|mesclar|iniciar|concluir|fechar caixa|abrir caixa|dar baixa|ajustar|distribuir|vender|retirar|anexar|felicitar|lembrar|ações|mais ações|entregar|pausar|desativar|habilitar|desabilitar|emitir|assinar|restaurar)(?![\wÀ-ú])/i;
const RO_ACT=/^(del|add|edit|new)[A-Z]|(Del|Add|Edit|New|Save|Off|On)$/;
const RO_SEL='button,.btn,[role="switch"],input[type="submit"]';
function roBlocked(el){const a=el.dataset.a||'';if(/^(closeDlg|closeTop|roExit)$/.test(a))return false;if(RO_ACT.test(a))return true;
 return el.matches(RO_SEL)&&[el.textContent,el.getAttribute('aria-label'),el.getAttribute('title')].some(t=>!!t&&RO_WRITE.test(t.trim()));}
function roApply(){if(!S.ro)return;$$('#main,.dlgw').forEach(r=>{$$(RO_SEL,r).forEach(b=>{if(roBlocked(b))b.classList.add('ro-hide');});$$('input[type="checkbox"],input[type="radio"]',r).forEach(i=>{i.disabled=true;});$$('[draggable="true"]',r).forEach(x=>{x.draggable=false;});});}
const roStop=e=>{e.preventDefault();e.stopPropagation();toast('Igreja inativa: somente leitura');};
document.addEventListener('click',e=>{if(!S.ro||!e.target.closest)return;const b=e.target.closest(RO_SEL+',[data-a]');if(b&&!b.closest('#side,#topbar')&&roBlocked(b))roStop(e);},true);
document.addEventListener('submit',e=>{if(S.ro)roStop(e);},true);
new MutationObserver(()=>{if(S.ro)requestAnimationFrame(roApply);}).observe(document.body,{childList:true,subtree:true});
