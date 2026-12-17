/* ================= Financeiro: eventos pagos ================= */
Object.assign(A,{evFinRep:v=>{rpState('agenda','financeiro').f.ev=v;A.rptGo('agenda|financeiro');}});


/* ---------- Integração › fila de espera (ações) ---------- */
Object.assign(A,{
 igTop:v=>{S.igTop=v;render();},
 igCall:v=>{const p=IGFILA.find(x=>x.id===v),cur=INTEGS.find(g=>g.current);if(!cur){toast('Não há integração atual. Crie uma nova integração.');return;}
  const go=()=>{igCallIds([v]);render();toast(`${p.n.split(' ')[0]} chamado(a) para ${cur.n}. A pessoa recebe o aviso no app.`);};
  if(igFree()>0)go();else igOverDlg({title:`Chamar ${p.n.split(' ')[0]} acima do limite?`,body:igOverMsg(cur,1),label:'Chamar',onConfirm:go});},
 igCallN:()=>{const cur=INTEGS.find(g=>g.current);if(!cur){toast('Não há integração atual.');return;}if(!IGFILA.length){toast('Ninguém na fila.');return;}
  const free=igFree(),d=Math.min(IGFILA.length,Math.max(1,free===Infinity?IGFILA.length:free));
  openDlg(`${dlgHead('Chamar os próximos',`Por ordem de chegada, para ${esc(cur.n)}.`)}<label class="fld"><span class="fl">Quantas pessoas</span><input id="cnN" type="number" min="1" max="${IGFILA.length}" value="${d}" inputmode="numeric"><span class="hint" id="cnH"></span></label><div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" id="cnOk">Chamar</button></div>`,'sm');
  igCnHint();$('#cnN').addEventListener('input',igCnHint);
  $('#cnOk').addEventListener('click',()=>{const k=Math.max(1,Math.min(IGFILA.length,+$('#cnN').value||1)),go=()=>{const q=igCallIds(IGFILA.slice(0,k).map(x=>x.id));render();toast(`${q} ${q===1?'pessoa chamada':'pessoas chamadas'} para ${cur.n}.`);};
   if(free===Infinity||k<=free){closeDlg();go();}else{closeDlg(true);igOverDlg({title:'Chamar acima do limite?',body:igOverMsg(cur,k),label:'Chamar',onConfirm:go});}});},
 igRm:v=>{const p=IGFILA.find(x=>x.id===v);confirmDel({title:`Remover ${p.n.split(' ')[0]} da fila?`,body:'A pessoa é avisada no app e pode entrar na fila de novo.',label:'Remover',onConfirm:()=>{IGFILA.splice(IGFILA.indexOf(p),1);render();toast('Removido(a) da fila');}});}
});
/* ---------- Integração › Regras ---------- */
Object.assign(A,{
 igRules:()=>{const v={lim:INTR.max?'lim':'inf',n:INTR.max||30,aceite:INTR.aceite,cert:INTR.cert?'sim':'nao'};const limSub=l=>l==='lim'?'Padrão ao criar uma integração':'Sem teto de pessoas por integração';window._igR=v;
  const step=(id,val)=>`<div class="igr-fold ${v.lim==='lim'?'open':''}" id="igRfold"${v.lim==='lim'?'':' inert'}><div><div class="igr-step"><span>Pessoas por integração</span><div class="lm2-step"><button type="button" data-s="${id}|-1" aria-label="Diminuir">${ic('minus',15,2.4)}</button><output><b id="igR${id}">${val}</b></output><button type="button" data-s="${id}|1" aria-label="Aumentar">${ic('plus',15,2.4)}</button></div></div></div></div>`;
  const ch=(id,lab,sub,opts)=>`<div class="bb-rr"><div class="dkt"><b>${lab}</b><span>${sub}</span></div><div class="chips" data-ch="${id}">${opts.map(o=>`<button type="button" class="chipf ${v[id]===o[0]?'on':''}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`;
  const fx=(lab,sub)=>`<div class="igr-fr"><b>${lab}</b><span>${sub}</span></div>`;
  openDlg(`${dlgHead('Regras da integração','Valem para os pedidos feitos pelo app.')}<div class="evs-steps">${['Regras','Etapas'].map((l,n)=>`<button type="button" class="evs-st ${n?'':'on'}" data-igs="${n}"><span>${n+1}</span><em>${l}</em></button>`).join('<i class="evs-ln"></i>')}</div><div data-igp="0"><div class="bb-rules"><div class="igr-card">${ch('lim','Limite de pessoas',limSub(v.lim),[['lim','Limitado'],['inf','Sem limite']]).replace('<span>','<span id="igRlimS">')}${step('n',v.n)}${ch('aceite','Aceite dos pedidos','Automático aceita enquanto houver vaga',[['manual','Manual'],['auto','Automático']])}${ch('cert','Certificado de conclusão','Secretaria pode emitir ao concluir',[['nao','Não'],['sim','Sim']])}</div><div class="igr-h"><span>Regras fixas</span><span class="bb-lock">${ic('lock',13,2)}Sempre valem</span></div><div class="igr-fx">${fx('Membro só após concluir a integração','Convite de acesso não torna ninguém membro')}${fx('Uma integração atual por igreja','Ao lotar, os pedidos vão para a fila de espera')}${fx('Fila de espera','Integração lotada, fora da janela ou inexistente · por ordem de chegada')}${fx('Quem recebe os pedidos','O responsável aceita ou recusa (no aceite manual)')}</div></div>
   <div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" data-a="igRulesSave">Salvar e continuar</button></div></div>
   <div data-igp="1" hidden><p class="who" style="margin:0 0 10px">Catálogo de etapas da igreja, na ordem de criação.</p><div class="clist" id="igCat"></div>
    <form class="fgrid one" id="igCatAdd" novalidate style="margin-top:12px"><label class="fld"><span class="fl">Nova etapa</span><input name="t" maxlength="100" placeholder="Ex.: Entrevista pastoral" autocomplete="off"><span class="err"></span></label><div><button class="btn sec sm" type="submit">${ic('plus',14,2.2)}Adicionar etapa</button></div></form>
    <div class="dfoot"><button type="button" class="btn sec" data-igs="0">Voltar</button><button type="button" class="btn pri" data-a="closeDlg">Concluir</button></div></div>`,'sm');
  igCatBind();
  $$('[data-igs]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.igs==='0')igRStep(0);else A.igRulesSave();}));
  const lim={n:[5,200,5]};
  $('.bb-rules').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){const [k,d]=b.dataset.s.split('|');v[k]=Math.max(lim[k][0],Math.min(lim[k][1],v[k]+ +d*lim[k][2]));$('#igR'+k).textContent=v[k];return;}
   const c=e.target.closest('[data-ch] .chipf');if(c){const g=c.parentElement;v[g.dataset.ch]=c.dataset.v;g.querySelectorAll('.chipf').forEach(z=>z.classList.toggle('on',z===c));if(g.dataset.ch==='lim'){const f=$('#igRfold');f.classList.toggle('open',c.dataset.v==='lim');f.toggleAttribute('inert',c.dataset.v!=='lim');const t=$('#igRlimS');t.classList.add('sw');setTimeout(()=>{t.textContent=limSub(c.dataset.v);t.classList.remove('sw');},120);}}});},
 igRulesSave:()=>{const v=window._igR;Object.assign(INTR,{max:v.lim==='inf'?0:v.n,aceite:v.aceite,cert:v.cert==='sim'});render();igRStep(1);toast('Regras da integração salvas');}
});
/* Regras em dois passos: 1. regras da igreja; 2. catálogo de etapas (vale para as integrações novas) */
function igRStep(n){$$('[data-igp]').forEach(p=>p.hidden=+p.dataset.igp!==n);$$('.evs-st[data-igs]').forEach((b,i)=>{b.classList.toggle('on',i===n);b.classList.toggle('done',i<n);b.firstElementChild.innerHTML=i<n?ic('check',11,3):i+1;});}
function igCatBind(){const box=$('#igCat'),add=$('#igCatAdd');
 const sn=i=>`<span class="sn">${i+1}</span>`;
 const bad=(f,m)=>{const el=f.querySelector('[name=t]');el.closest('.fld').classList.add('bad');el.parentNode.querySelector('.err').textContent=m;el.focus();};
 const taken=(t,i)=>STEPS_DEF.some((s,n)=>n!==i&&norm(s[0])===norm(t));
 const draw=(ed,del)=>{box.innerHTML=STEPS_DEF.length?STEPS_DEF.map((s,i)=>i===ed?`<form class="dk" data-ren="${i}" style="cursor:default" novalidate>${sn(i)}<span class="fld" style="flex:1"><input name="t" value="${esc(s[0])}" maxlength="100" aria-label="Nome da etapa" autocomplete="off"><span class="err"></span></span><button type="button" class="btn sec sm" data-cx>Cancelar</button><button type="submit" class="btn pri sm">Salvar</button></form>`
  :i===del?`<div class="dk" style="cursor:default">${sn(i)}<span class="dkt"><b>Apagar “${esc(s[0])}”?</b><span>Quem já concluiu continua com ela no histórico.</span></span><button type="button" class="btn sec sm" data-cx>Cancelar</button><button type="button" class="btn dang sm" data-rm="${i}">Apagar</button></div>`
  :`<div class="dk" style="cursor:default">${sn(i)}<span class="dkt"><b>${esc(s[0])}</b></span><button type="button" class="ibtn sm" data-ed="${i}" aria-label="Renomear ${esc(s[0])}" title="Renomear">${ic('pen',14)}</button><button type="button" class="ibtn sm" data-dl="${i}" aria-label="Apagar ${esc(s[0])}" title="Apagar">${ic('x',14)}</button></div>`).join(''):'<div class="mempty"><p>Nenhuma etapa no catálogo.</p></div>';};
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ed!=null){draw(+d.ed);box.querySelector('[name=t]').focus();}else if(d.dl!=null)draw(null,+d.dl);else if(d.cx!=null)draw();
  else if(d.rm!=null){const s=STEPS_DEF.splice(+d.rm,1)[0];draw();toast(`Etapa “${s[0]}” apagada`);}});
 box.addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=+f.dataset.ren,t=f.querySelector('[name=t]').value.trim();if(!t)return bad(f,'Dê um nome à etapa');if(taken(t,i))return bad(f,'Já existe uma etapa com esse nome');STEPS_DEF[i][0]=t;draw();toast('Etapa renomeada');});
 add.addEventListener('submit',e=>{e.preventDefault();const el=add.querySelector('[name=t]'),t=el.value.trim();if(!t)return bad(add,'Dê um nome à etapa');if(taken(t))return bad(add,'Já existe uma etapa com esse nome');STEPS_DEF.push([t,'—','check']);el.value='';el.closest('.fld').classList.remove('bad');draw();toast(`Etapa “${t}” adicionada`);});
 add.addEventListener('input',e=>e.target.closest('.fld')?.classList.remove('bad'));
 draw();}

