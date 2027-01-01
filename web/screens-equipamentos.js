/* ================= Administração › Equipamentos (17/12/2026, para o Tiago ver como fica) =================
   É o único lugar de cadastro dos aparelhos. PDV, Totem e Maquininha usam os dados de screens-financeiro.js; lá se escolhem à mão o centro de custo, a conta e onde a maquininha é usada.
   Print Agent: o computador de impressão, cadastrado como o PDV. A impressora não é cadastrada aqui: é ligada na hora, no programa. */
/* modelos: cada um só leva o que o papel aceita */
const PMODELS=[['label','Etiqueta','criança, responsável e etiqueta de evento'],['wrist','Pulseira','criança e pulseira de evento'],['badge','Crachá','crachá de evento']];
const paModel=k=>PMODELS.find(m=>m[0]===k)[1];
/* inst.on e inst.ready: informado pelo programa (conectado; modelos com impressora ligada e testada) */
const PAGENTS=[
 {id:'pa1',n:'Recepção do Kids e eventos',cod:'PA-SEDE-01',models:['label','wrist','badge'],qr:'K7M2QX',inst:{maq:'RECEPCAO-KIDS-01',ip:'192.168.0.37',ver:'1.0.0',visto:'2026-09-30 17:41',on:true,ready:['label','wrist','badge']}},
 {id:'pa2',n:'Credenciamento do auditório',cod:'PA-SEDE-02',models:['wrist','badge'],qr:'R4TN8B',inst:{maq:'CREDENCIAL-HALL',ip:'192.168.0.52',ver:'1.0.0',visto:'2026-09-30 17:39',on:true,ready:['badge']}},
 {id:'pa3',n:'Sala dos bebês',cod:'PA-SEDE-03',models:['label'],qr:'M9CD3H',inst:{maq:'SALA-BEBES-01',ip:'192.168.0.58',ver:'1.0.0',visto:'2026-09-27 11:20',on:false,ready:['label']}},
 {id:'pa4',n:'Secretaria (novo)',cod:'PA-SEDE-04',models:['label'],qr:'W2FP6Y',inst:null}];
let _pam=100;
Object.assign(S,{eqTab:'p'});
const paPill=p=>!p.inst?sxPill('Sem computador','var(--ink-muted)','var(--surface-2)'):p.inst.on?sxPill('Conectado','var(--st-int)','var(--st-int-bg)'):sxPill('Sem contato','var(--st-sol)','var(--st-sol-bg)');
function paRow(p){const i=p.inst,miss=i?p.models.filter(m=>!i.ready.includes(m)):[],ready=i?p.models.filter(m=>i.ready.includes(m)):[];
 return `<div class="fq-r"><span><b>${esc(p.n)}${eqPill(p)}</b><small>${esc(p.cod)}</small></span><span>${p.models.map(paModel).join(', ')}<small>modelos oferecidos</small></span><span>${i?`<b>${esc(i.maq)}</b><small>IP ${esc(i.ip)} · versão ${esc(i.ver)} · último contato ${dBR(i.visto.slice(0,10)).slice(0,5)} ${i.visto.slice(11)}</small>`:'<span class="soft">Sem computador</span><small>escolhido na instalação do programa</small>'}${(p.old||[]).map((o,k)=>`<small>${o.blk?'<span class="stp" style="--c:var(--st-rec);--b:var(--st-rec-bg)"><i></i>Bloqueado</span> ':'Anterior: '}${esc(o.maq)} <button class="btn sec sm" data-a="${o.blk?'paUnblock':'paBlock'}" data-v="${p.id}|${k}">${o.blk?'Desbloquear':'Bloquear'}</button></small>`).join('')}</span><span>${paPill(p)}${i?`<small>Prontos: ${ready.length?ready.map(paModel).join(', '):'nenhum'}</small>${miss.length?`<small style="color:var(--st-sol)">Falta impressora: ${miss.map(paModel).join(', ')}</small>`:''}<small>informado pelo programa</small>`:''}</span><span class="fq-a">${p.off?'':`<button class="btn sec sm" data-a="paQr" data-v="${p.id}">${ic('qr',14)}QR</button><button class="btn sec sm" data-a="paEdit" data-v="${p.id}">${ic('pen',14)}Editar</button>${i?`<button class="btn sec sm" data-a="paUnlink" data-v="${p.id}">Desvincular</button><button class="btn sec sm" data-a="paBlock" data-v="${p.id}|atual">${ic('lock',14)}Bloquear</button>`:''}`}<button class="btn sec sm" data-a="paOff" data-v="${p.id}">${p.off?'Reativar':'Inativar'}</button>${p.inst||p.used?'':`<button class="btn sec sm" data-a="paDel" data-v="${p.id}" aria-label="Excluir ${esc(p.n)}">${ic('x',14)}</button>`}</span></div>`;}
function paTab(){
 const note=`<p class="fi-note rise" style="--d:2">${ic('info',15)}<span><b>O Print Agent é o computador que imprime.</b> Cadastre aqui e marque os modelos que ele oferece. Na instalação do programa, escolhe-se qual Print Agent é aquele computador. As impressoras não são cadastradas: são ligadas lá, na hora, dizendo que modelo cada uma usa. Há um QR por Print Agent, para quem faz o check-in.</span></p>`;
 const models=`<p class="fi-note rise" style="--d:3">${ic('pen',15)}<span><b>Modelos da igreja.</b> ${PMODELS.map(m=>`${m[1]}: ${m[2]}`).join(' · ')}. O texto de cada um é personalizado como o comprovante do PDV. <button class="lnk" data-a="paModelos">Personalizar modelos</button></span></p>`;
 if(!PAGENTS.length)return note+`<section class="card cm-done rise" style="--d:3"><span class="cm-ok">${ic('monitor',30,2)}</span><h2>Nenhum Print Agent cadastrado</h2><p>Cadastre o computador que vai imprimir etiquetas, pulseiras e crachás.</p><button class="btn pri" data-a="paNew">${ic('plus',15,2.2)}Novo Print Agent</button></section>`+models;
 return note+`<section class="card mtab rise" style="--d:3"><div class="fq-r thead"><span>Print Agent</span><span>Modelos</span><span>Computador</span><span>Situação</span><span></span></div>${PAGENTS.map(paRow).join('')}</section>`+models;}
/* ---------- PDV, Totem e Maquininha: o cadastro dos aparelhos (mesmos dados que o Financeiro lista) ---------- */
const eqAct=k=>`<button class="btn pri" data-a="${k==='p'?'fqPdvNew':k==='t'?'fqTotNew':'fqMaqNew'}">${ic('plus',15,2.2)}${k==='p'?'Novo PDV':k==='t'?'Novo totem':'Nova maquininha'}</button>`;
const eqNote=t=>`<p class="fi-note rise" style="--d:2">${ic('info',15)}<span>${t} Os vínculos (centro de custo, conta e uso da maquininha) são feitos pelo Financeiro, que não vê esta lista: só o vínculo.</span></p>`;
const eqEmpty=(k,i,t,p)=>`<section class="card cm-done rise" style="--d:3"><span class="cm-ok">${ic(i,30,2)}</span><h2>${t}</h2><p>${p}</p>${eqAct(k)}</section>`;
const eqTable=(heads,rows)=>`<section class="card mtab rise" style="--d:3"><div class="fq-r thead">${heads.map(h=>`<span>${h}</span>`).join('')}<span></span></div>${rows}</section>`;
/* Excluir só aparece se o aparelho nunca foi usado; o que já foi usado só se inativa e reativa. Cadastrado agora (id novo) ainda não tem uso. */
const eqNovo=x=>+String(x.id).replace(/\D/g,'')>=100||x.id==='mq10';
const eqUsado=(k,x)=>k==='p'?!!(x.inst||(x.old&&x.old.length)):k==='t'?!eqNovo(x):(!eqNovo(x)||FQREC.some(r=>r.maq===x.id)||Object.values(FQST).some(s=>s.maq===x.id));
const eqPill=x=>x.off?' <span class="pill">Inativo</span>':'';
const eqBtns=(edit,del,id,n,extra,x,k)=>`<span class="fq-a"><button class="btn sec sm" data-a="${edit}" data-v="${id}">${ic('pen',14)}Editar</button>${extra||''}<button class="btn sec sm" data-a="eqOff" data-v="${k}|${id}">${x.off?'Reativar':'Inativar'}</button>${eqUsado(k,x)?'':`<button class="btn sec sm" data-a="${del}" data-v="${id}" aria-label="Excluir ${esc(n)}">${ic('x',14)}</button>`}</span>`;
/* mudou o módulo: a maquininha de outro módulo sai do aparelho */
const eqSolta=d=>{const m=fqMq(d.maq);if(m&&m.mod!==d.mod)d.maq='';};
function eqPdvTab(){
 const note=eqNote('<b>O PDV é o computador do caixa.</b> Cadastre aqui, já com o módulo. Cada PDV tem uma instalação só: registrar em outro computador desregistra o anterior. Aparelho furtado ou perdido: use Bloquear.');
 if(!FQPDV.length)return note+eqEmpty('p','monitor','Nenhum PDV cadastrado','Cadastre os computadores de caixa.');
 return note+eqTable(['PDV','Módulo e cardápio','Computador','Situação'],FQPDV.map(p=>`<div class="fq-r"><span><b>${esc(p.n)}${eqPill(p)}</b><small>${esc(p.cod)}</small></span><span>${FQMODM[p.mod]}<small>Cardápio: ${esc(cdpDevTxt('Caixa',p)||'nenhum')}</small></span><span>${p.inst?`<b>${esc(p.inst.maq)}</b><small>IP ${esc(p.inst.ip)}</small>`:'<span class="soft">Nenhum computador</span>'}${(p.old||[]).map((o,i)=>`<small>${o.blk?'<span class="stp" style="--c:var(--st-rec);--b:var(--st-rec-bg)"><i></i>Bloqueada</span> ':'Anterior: '}${esc(o.maq)} <button class="btn sec sm" data-a="${o.blk?'fqPdvUnblock':'fqPdvBlock'}" data-v="${p.id}|${i}">${o.blk?'Desbloquear':'Bloquear'}</button></small>`).join('')}</span><span>${paPill(p)}${p.inst?`<small>último contato ${dBR(p.inst.visto.slice(0,10)).slice(0,5)} ${p.inst.visto.slice(11)} · versão ${esc(p.inst.ver)}</small>`:''}</span>${eqBtns('fqPdvEdit','fqPdvDel',p.id,p.n,p.inst?`<button class="btn sec sm" data-a="fqPdvUnreg" data-v="${p.id}">Desregistrar</button><button class="btn sec sm" data-a="fqPdvBlock" data-v="${p.id}|atual">${ic('lock',14)}Bloquear</button>`:'',p,'p')}</div>`).join(''));}
function eqTotTab(){
 const note=eqNote('<b>Opcional.</b> Cadastre aqui o totem, já com o módulo. No Alva Totem, o cardápio é escolhido na tela Cardápios do módulo; no de outro provedor, o código do terminal e o do cardápio vêm em cada venda. O Mercado Social não usa totem.');
 if(!FQTOT.length)return note+eqEmpty('t','building','Nenhum totem cadastrado','Cadastre os totens da cafeteria e do restaurante para saber de onde veio cada venda.');
 return note+eqTable(['Totem','Provedor','Cardápio','Módulo'],FQTOT.map(t=>`<div class="fq-r"><span><b>${esc(t.n)}${eqPill(t)}</b><small>Terminal ${esc(t.term)}</small></span><span>${esc(t.prov||'')}</span><span>${esc(cdpDevTxt('Totem',t))}${t.prov==='Alva Totem'?`<small>${cdpDevPill('Totem',t)}</small>`:''}</span><span>${FQMODM[t.mod]}</span>${eqBtns('fqTotEdit','fqTotDel',t.id,t.n,'',t,'t')}</div>`).join(''));}
function eqMaqTab(){
 const note=eqNote('<b>Opcional.</b> As maquininhas servem para saber de onde veio cada venda no cartão e conferir o que a adquirente repassa. A cobrança pela nuvem e a leitura automática existem hoje só para o Mercado Pago.');
 if(!FQMAQ.length)return note+eqEmpty('m','wallet','Nenhuma maquininha cadastrada','Cadastre as máquinas para conciliar as vendas no cartão.');
 return note+eqTable(['Maquininha','Adquirente','Tipo','Módulo'],FQMAQ.map(m=>`<div class="fq-r"><span><b>${esc(m.n)}${eqPill(m)}</b><small>Estabelecimento ${esc(m.est)}</small></span><span>${esc(m.adq)}</span><span>${FQTIPO[m.tipo]||'Solta'}</span><span>${FQMODM[m.mod]}</span>${eqBtns('fqMaqEdit','fqMaqDel',m.id,m.n,'',m,'m')}</div>`).join(''));}
function fqPdvForm(id){const ed=id?FQPDV.find(p=>p.id===id):null,m0=ed?ed.mod:'shop';
 openDlg(`${dlgHead(ed?'Editar PDV':'Novo PDV','O PDV vende pelo módulo escolhido. A instalação no computador do caixa é feita pelo operador, na máquina.')}<form id="fqF" class="fgrid fq-f" novalidate>
  <label class="fld wide"><span class="fl">Apelido</span><input name="n" value="${esc(ed?ed.n:'')}" placeholder="Ex.: PDV 5 · Loja" maxlength="40" autocomplete="off"></label>
  <label class="fld"><span class="fl">Código do PDV</span><input name="cod" value="${esc(ed?ed.cod:'')}" placeholder="Ex.: PDV-SEDE-05" maxlength="20" autocomplete="off" style="text-transform:uppercase"></label>
  <label class="fld"><span class="fl">Módulo</span>${selw('mod',Object.entries(FQMODN).map(([k,n])=>`<option value="${k}" ${k===m0?'selected':''}>${n}</option>`).join(''))}</label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit" disabled>${ed?'Salvar':'Cadastrar PDV'}</button></div></form>`,'sm');
 const f=$('#fqF'),ok=f.querySelector('[type=submit]'),chk=()=>{ok.disabled=!(f.n.value.trim()&&f.cod.value.trim());};
 f.addEventListener('input',chk);f.addEventListener('change',chk);chk();
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;const cod=f.cod.value.trim().toUpperCase();
  if(FQPDV.some(p=>p.id!==id&&p.cod===cod))return toast('Já existe um PDV com esse código');
  const o={n:f.n.value.trim(),cod,mod:f.mod.value};
  if(ed){Object.assign(ed,o);eqSolta(ed);}else FQPDV.push({id:'pd'+(++_fqm),...o,cc:'',maq:'',inst:null});
  closeDlg();fRe();toast(ed?'PDV atualizado':'PDV cadastrado');});}
function fqPdvUnreg(id){const p=FQPDV.find(x=>x.id===id);if(!p||!p.inst)return;
 confirmDel({title:`Desregistrar ${p.cod}?`,body:`O computador ${p.inst.maq} deixa de vender. As vendas que ele ainda guarda continuam sendo aceitas quando a internet voltar.`,label:'Desregistrar',onConfirm:()=>{(p.old||(p.old=[])).unshift(p.inst);p.inst=null;fRe();toast('PDV desregistrado');}});}
/* aparelho furtado ou perdido (FIN-UC-63): bloqueia a instalação atual ou uma anterior; "atual" diz se o bloqueio encerrou a instalação em uso */
function fqPdvBlock(v){const [id,k]=v.split('|'),p=FQPDV.find(x=>x.id===id),o=p&&(k==='atual'?p.inst:(p.old||[])[+k]);if(!o)return;
 openDlg(`${dlgHead(`Bloquear ${esc(o.maq)}?`,'Esta máquina não poderá usar o sistema nem enviar vendas guardadas até ser desbloqueada.')}<form id="pbF" class="fgrid one" novalidate><label class="fld"><span class="fl">Motivo</span><textarea class="ta" name="why" rows="2" maxlength="200" placeholder="Ex.: notebook do caixa furtado no domingo"></textarea><span class="hint"><span id="pbN">0</span>/200</span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn dang" disabled>Bloquear</button></div></form>`,'sm del');
 const f=$('#pbF'),ok=f.querySelector('[type=submit]');f.addEventListener('input',()=>{ok.disabled=!f.why.value.trim();$('#pbN').textContent=f.why.value.length;});
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;p.old=p.old||[];const atual=k==='atual';if(atual){p.inst=null;p.old.unshift(o);}Object.assign(o,{blk:true,cur:atual,why:f.why.value.trim()});closeDlg();fRe();toast(`${o.maq} bloqueada`);});}
function fqPdvUnblock(v){const [id,k]=v.split('|'),p=FQPDV.find(x=>x.id===id),o=p&&(p.old||[])[+k];if(!o)return;
 openDlg(`${dlgHead(`Desbloquear ${esc(o.maq)}?`,'A máquina volta a falar com o sistema e envia as vendas que ficaram guardadas.')}<form id="pbF" class="fgrid one" novalidate><label class="fld"><span class="fl">Motivo <small>opcional</small></span><textarea class="ta" name="why" rows="2" maxlength="200" placeholder="Ex.: o aparelho foi recuperado"></textarea></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Desbloquear</button></div></form>`,'sm');
 $('#pbF').addEventListener('submit',e=>{e.preventDefault();o.blk=false;if(o.cur&&!p.inst){p.old.splice(+k,1);p.inst=o;}o.cur=false;closeDlg();fRe();toast(`${o.maq} desbloqueada`);});}
function fqPdvDel(id){const p=FQPDV.find(x=>x.id===id);if(!p)return;
 if(p.inst)return toast('Desregistre o PDV antes de excluir');
 confirmDel({title:`Excluir ${p.n}?`,body:'As vendas já feitas continuam no histórico do módulo.',label:'Excluir',onConfirm:()=>{FQPDV.splice(FQPDV.indexOf(p),1);fRe();toast('PDV excluído');}});}
function fqMaqForm(id){const ed=id?fqMq(id):null,m0=ed?ed.mod:'cafe';
 openDlg(`${dlgHead(ed?'Editar maquininha':'Nova maquininha','Cada maquininha é de um só módulo. A da igreja, de dízimos e ofertas, é do módulo Financeiro. O código do estabelecimento é o que vem no extrato do adquirente.')}<form id="fqF" class="fgrid fq-f" novalidate>
  <label class="fld wide"><span class="fl">Apelido</span><input name="n" value="${esc(ed?ed.n:'')}" placeholder="Ex.: Cafeteria · máquina 4" maxlength="40" autocomplete="off"></label>
  <label class="fld wide"><span class="fl">Adquirente</span>${selw('adq',FQADQ.map(a=>`<option ${ed&&ed.adq===a?'selected':''}>${a}</option>`).join(''))}</label>
  <label class="fld wide"><span class="fl">Tipo</span>${selw('tipo',Object.entries(FQTIPO).map(([k,n])=>`<option value="${k}" ${(ed?ed.tipo:'nuvem')===k?'selected':''}>${n}</option>`).join(''))}<span class="hint">Solta: o operador registra no PDV. Nuvem: o Alva manda o valor para a maquininha (hoje só no Mercado Pago; nas outras, a venda segue como solta). TEF conectado: pinpad ligado ao PDV.</span></label>
  <label class="fld wide"><span class="fl">Código do estabelecimento</span><input name="est" value="${esc(ed?ed.est:'')}" placeholder="Ex.: MP-770124" maxlength="20" autocomplete="off"></label>
  <label class="fld wide"><span class="fl">Módulo</span>${selw('mod',Object.entries(FQMODM).map(([k,n])=>`<option value="${k}" ${k===m0?'selected':''}>${n}</option>`).join(''))}</label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit" disabled>${ed?'Salvar':'Cadastrar maquininha'}</button></div></form>`,'sm');
 const f=$('#fqF'),ok=f.querySelector('[type=submit]'),chk=()=>{ok.disabled=!(f.n.value.trim()&&f.est.value.trim());};
 f.addEventListener('input',chk);f.addEventListener('change',chk);chk();
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;const est=f.est.value.trim();
  if(FQMAQ.some(m=>m.id!==id&&norm(m.est)===norm(est)))return toast('Já existe uma maquininha com esse código de estabelecimento');
  const o={n:f.n.value.trim(),adq:f.adq.value,tipo:f.tipo.value,est,mod:f.mod.value};
  if(ed){Object.assign(ed,o);[...FQPDV,...FQTOT].forEach(eqSolta);}else FQMAQ.push({id:'mq'+(++_fqm),...o,cc:'',conta:''});
  closeDlg();fRe();toast(ed?'Maquininha atualizada':'Maquininha cadastrada');});}
function fqTotForm(id){const ed=id?FQTOT.find(t=>t.id===id):null,m0=ed?ed.mod:'cafe';
 openDlg(`${dlgHead(ed?'Editar totem':'Novo totem','Liga o terminal ao módulo. No Alva Totem, o cardápio é escolhido em Cardápios.')}<form id="fqF" class="fgrid fq-f" novalidate>
  <label class="fld wide"><span class="fl">Apelido</span><input name="n" value="${esc(ed?ed.n:'')}" placeholder="Ex.: Totem 4 · Cafeteria" maxlength="40" autocomplete="off"></label>
  <label class="fld wide"><span class="fl">Provedor do totem</span>${selw('prov',['Alva Totem',...(CN_PROV.Comércio||[])].map(p=>`<option ${ed&&ed.prov===p?'selected':''}>${esc(p)}</option>`).join(''))}</label>
  <label class="fld"><span class="fl">Código do terminal</span><input name="term" value="${esc(ed?ed.term:'')}" placeholder="Ex.: T-CAF-04" maxlength="20" autocomplete="off"></label>
  <label class="fld"><span class="fl">Código do cardápio</span><input name="card" value="${esc(ed?ed.card:'')}" placeholder="Ex.: CARD-CAF" maxlength="20" autocomplete="off"></label>
  <label class="fld wide"><span class="fl">Módulo</span>${selw('mod',Object.entries(FQMODN).filter(([k])=>k!=='social').map(([k,n])=>`<option value="${k}" ${k===m0?'selected':''}>${n}</option>`).join(''))}</label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit" disabled>${ed?'Salvar':'Cadastrar totem'}</button></div></form>`,'sm');
 const f=$('#fqF'),ok=f.querySelector('[type=submit]'),chk=()=>{const own=f.prov.value==='Alva Totem';f.card.disabled=own;f.card.placeholder=own?'Escolhido em Cardápios':'Ex.: CARD-CAF';if(own)f.card.value='';ok.disabled=!(f.n.value.trim()&&f.term.value.trim()&&(own||f.card.value.trim()));};
 f.addEventListener('input',chk);f.addEventListener('change',chk);chk();
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;const term=f.term.value.trim();
  if(FQTOT.some(t=>t.id!==id&&norm(t.term)===norm(term)))return toast('Já existe um totem com esse código de terminal');
  const o={n:f.n.value.trim(),term,prov:f.prov.value,card:f.card.value.trim(),mod:f.mod.value};
  if(ed){Object.assign(ed,o);eqSolta(ed);}else FQTOT.push({id:'tt'+(++_fqm),...o,cc:'',maq:'',...(o.prov==='Alva Totem'?{inst:{on:false}}:{})});
  closeDlg();fRe();toast(ed?'Totem atualizado':'Totem cadastrado');});}
function fqMaqDel(id){const m=fqMq(id);if(!m)return;
 if(FQREC.some(x=>x.maq===id)||Object.values(FQST).some(s=>s.maq===id))return toast('Esta maquininha já tem vendas conciliadas: não dá para excluir.');
 confirmDel({title:`Excluir ${m.n}?`,body:'Os PDVs e totens que a usam ficam sem maquininha.',label:'Excluir',onConfirm:()=>{FQMAQ.splice(FQMAQ.indexOf(m),1);[...FQPDV,...FQTOT].forEach(d=>{if(d.maq===id)d.maq='';});fRe();toast('Maquininha excluída');}});}
function fqTotDel(id){const t=FQTOT.find(x=>x.id===id);if(!t)return;
 confirmDel({title:`Excluir ${t.n}?`,body:'As vendas já feitas não mudam. Novas vendas desse terminal ficam sem origem até o totem ser cadastrado de novo.',label:'Excluir',onConfirm:()=>{FQTOT.splice(FQTOT.indexOf(t),1);fRe();toast('Totem excluído');}});}

function eqPage(){
 const k=S.eqTab,off=FQPDV.filter(p=>!p.inst).length,cloud=FQMAQ.filter(m=>m.tipo==='nuvem').length,on=PAGENTS.filter(p=>p.inst&&p.inst.on).length;
 return admHead('Equipamentos','Os aparelhos da igreja: caixa, totem, maquininha e impressão',k==='a'?`<button class="btn pri" data-a="paNew">${ic('plus',15,2.2)}Novo Print Agent</button>`:eqAct(k))
 +sxKpis([['PDVs',FQPDV.length,off?`${off} sem computador`:'todos com computador'],['Totens',FQTOT.length,`${FQTOT.filter(t=>t.prov==='Alva Totem').length} Alva Totem`],['Maquininhas',FQMAQ.length,`${cloud} em nuvem`],['Print Agents',PAGENTS.length,`${on} ${on===1?'conectado':'conectados'}`]])
 +sxSeg('eqT',[['p','PDV',FQPDV.length],['t','Totem',FQTOT.length],['m','Maquininha',FQMAQ.length],['a','Print Agent',PAGENTS.length]],k)
 +(k==='t'?eqTotTab():k==='m'?eqMaqTab():k==='a'?paTab():eqPdvTab());}
function paForm(id){const ed=id?PAGENTS.find(p=>p.id===id):null;
 openDlg(`${dlgHead(ed?'Editar Print Agent':'Novo Print Agent','O computador que imprime. Ele é ligado a este cadastro na instalação do programa.')}<form id="paF" class="fgrid fq-f" novalidate>
  <label class="fld wide"><span class="fl">Apelido</span><input name="n" value="${esc(ed?ed.n:'')}" placeholder="Ex.: Recepção do 1º andar" maxlength="40" autocomplete="off"></label>
  <label class="fld wide"><span class="fl">Código</span><input name="cod" value="${esc(ed?ed.cod:'')}" placeholder="Ex.: PA-SEDE-05" maxlength="20" autocomplete="off" style="text-transform:uppercase"></label>
  <div class="fld wide"><span class="fl">Modelos que ele oferece</span>${PMODELS.map(m=>`<label class="tog"><input type="checkbox" name="m" value="${m[0]}" ${(ed?ed.models.includes(m[0]):m[0]==='label')?'checked':''}><span class="sw"></span><span><b>${m[1]}</b><small>${m[2]}</small></span></label>`).join('')}</div>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit" disabled>${ed?'Salvar':'Cadastrar Print Agent'}</button></div></form>`,'sm');
 const f=$('#paF'),ok=f.querySelector('[type=submit]'),sel=()=>[...f.querySelectorAll('[name=m]:checked')].map(x=>x.value),chk=()=>{ok.disabled=!(f.n.value.trim()&&f.cod.value.trim()&&sel().length);};
 f.addEventListener('input',chk);f.addEventListener('change',chk);chk();
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;const cod=f.cod.value.trim().toUpperCase();
  if(PAGENTS.some(p=>p.id!==id&&p.cod===cod))return toast('Já existe um Print Agent com esse código');
  const o={n:f.n.value.trim(),cod,models:sel()};
  if(ed){Object.assign(ed,o);if(ed.inst)ed.inst.ready=ed.inst.ready.filter(m=>ed.models.includes(m));}else PAGENTS.push({id:'pa'+(++_pam),...o,qr:paCode(),inst:null});
  closeDlg();fRe();toast(ed?'Print Agent atualizado':'Print Agent cadastrado');});}
const paCode=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
function paQrDlg(id){const p=PAGENTS.find(x=>x.id===id);if(!p)return;
 openDlg(`${dlgHead('QR do Print Agent',`${esc(p.n)} · ${esc(p.cod)}`)}<div class="fi-qrw">${qrSvg(parseInt(p.qr,36)%9973)}</div><p class="who" style="text-align:center;margin:10px 0 0"><b>${p.qr}</b></p><p class="hint" style="margin:10px 0 0">Um só QR para o computador. Quem faz o check-in, na web ou no app, lê este código (ou escolhe o Print Agent na lista) e cada etiqueta sai na impressora do modelo certo.</p>
 <div class="dfoot"><button type="button" class="btn sec" data-a="paNewQr" data-v="${p.id}">Gerar outro código</button><button type="button" class="btn pri" data-a="paPrintQr">${ic('printer',15)}Imprimir o QR</button></div>`,'sm');}
/* Print Agent: o mesmo bloqueio do PDV. Bloquear o atual desvincula; o computador fica na linha para desbloquear. */
function paBlock(v){const [id,k]=v.split('|'),p=PAGENTS.find(x=>x.id===id),o=p&&(k==='atual'?p.inst:(p.old||[])[+k]);if(!o)return;
 openDlg(`${dlgHead(`Bloquear ${esc(o.maq)}?`,'O computador não imprime nem envia o que guardou até ser desbloqueado.')}<form id="pbF" class="fgrid one" novalidate><label class="fld"><span class="fl">Motivo</span><textarea class="ta" name="why" rows="2" maxlength="200" placeholder="Ex.: computador da recepção furtado"></textarea><span class="hint"><span id="pbN">0</span>/200</span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn dang" disabled>Bloquear</button></div></form>`,'sm del');
 const f=$('#pbF'),ok=f.querySelector('[type=submit]');f.addEventListener('input',()=>{ok.disabled=!f.why.value.trim();$('#pbN').textContent=f.why.value.length;});
 f.addEventListener('submit',e=>{e.preventDefault();if(ok.disabled)return;p.used=true;p.old=p.old||[];const atual=k==='atual';if(atual){p.inst=null;p.old.unshift(o);}Object.assign(o,{blk:true,cur:atual});closeDlg();fRe();toast(`${o.maq} bloqueado`);});}
function paUnblock(v){const [id,k]=v.split('|'),p=PAGENTS.find(x=>x.id===id),o=p&&(p.old||[])[+k];if(!o)return;
 openDlg(`${dlgHead(`Desbloquear ${esc(o.maq)}?`,'O computador volta a falar com o sistema e envia o que ficou guardado.')}<form id="pbF" class="fgrid one" novalidate><label class="fld"><span class="fl">Motivo <small>opcional</small></span><textarea class="ta" name="why" rows="2" maxlength="200"></textarea></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Desbloquear</button></div></form>`,'sm');
 $('#pbF').addEventListener('submit',e=>{e.preventDefault();o.blk=false;if(o.cur&&!p.inst&&!p.off){p.old.splice(+k,1);p.inst=o;}o.cur=false;closeDlg();fRe();toast(`${o.maq} desbloqueado`);});}
Object.assign(A,{
 paBlock:v=>paBlock(v),paUnblock:v=>paUnblock(v),
 paOff:v=>{const p=PAGENTS.find(x=>x.id===v);if(!p)return;if(p.inst)return toast('Desvincule o computador antes de inativar');p.off=!p.off;fRe();toast('Print Agent '+(p.off?'inativado':'reativado'));},
 eqT:v=>{S.eqTab=v;fRe();},
 eqOff:v=>{const [k,id]=v.split('|'),x=(k==='p'?FQPDV:k==='t'?FQTOT:FQMAQ).find(y=>y.id===id);if(!x)return;x.off=!x.off;fRe();toast((k==='p'?'PDV ':k==='t'?'Totem ':'Maquininha ')+(x.off?'inativ':'reativ')+(k==='m'?'ada':'ado'));},
 eqGo:v=>{S.eqTab=v;A.nav('equipamentos');window.scrollTo({top:0});},
 eqCc:()=>{S.fck=S.eqTab==='a'?'p':S.eqTab;S.fqSem=false;S.fcx=null;A.nav('fcon');window.scrollTo({top:0});},
 fqPdvNew:()=>fqPdvForm(),fqPdvEdit:v=>fqPdvForm(v),fqPdvUnreg:v=>fqPdvUnreg(v),fqPdvBlock:v=>fqPdvBlock(v),fqPdvUnblock:v=>fqPdvUnblock(v),fqPdvDel:v=>fqPdvDel(v),
 fqMaqNew:()=>fqMaqForm(),fqMaqEdit:v=>fqMaqForm(v),fqMaqDel:v=>fqMaqDel(v),fqTotNew:()=>fqTotForm(),fqTotEdit:v=>fqTotForm(v),fqTotDel:v=>fqTotDel(v),
 paNew:()=>paForm(),paEdit:v=>paForm(v),paQr:v=>paQrDlg(v),
 paNewQr:v=>{const p=PAGENTS.find(x=>x.id===v);p.qr=paCode();paQrDlg(v);toast('Código novo. O QR anterior deixou de valer.');},
 paPrintQr:()=>{closeDlg();toast('QR enviado para impressão');},
 paUnlink:v=>{const p=PAGENTS.find(x=>x.id===v);if(!p||!p.inst)return;
  confirmDel({title:`Desvincular ${p.inst.maq}?`,body:`O computador deixa de receber as impressões de ${p.n}. Para voltar, escolha o Print Agent de novo no programa.`,label:'Desvincular',onConfirm:()=>{p.used=true;p.inst=null;fRe();toast('Computador desvinculado');}});},
 paDel:v=>{const p=PAGENTS.find(x=>x.id===v);if(!p)return;
  confirmDel({title:`Excluir ${p.n}?`,body:'O QR dele deixa de valer.',label:'Excluir',onConfirm:()=>{PAGENTS.splice(PAGENTS.indexOf(p),1);fRe();toast('Print Agent excluído');}});},
 paModelos:()=>{S.active='parametros';S.spTab='impressao';render();window.scrollTo({top:0});}
});
