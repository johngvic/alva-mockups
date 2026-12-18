/* ================= Administração › Equipamentos (17/12/2026, para o Tiago ver como fica) =================
   PDV, Totem e Maquininha: as mesmas telas e os mesmos dados de Financeiro › Contas financeiras (screens-financeiro.js).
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
 return `<div class="fq-r"><span><b>${esc(p.n)}</b><small>${esc(p.cod)}</small></span><span>${p.models.map(paModel).join(', ')}<small>modelos oferecidos</small></span><span>${i?`<b>${esc(i.maq)}</b><small>IP ${esc(i.ip)} · versão ${esc(i.ver)} · último contato ${dBR(i.visto.slice(0,10)).slice(0,5)} ${i.visto.slice(11)}</small>`:'<span class="soft">Sem computador</span><small>escolhido na instalação do programa</small>'}</span><span>${paPill(p)}${i?`<small>Prontos: ${ready.length?ready.map(paModel).join(', '):'nenhum'}</small>${miss.length?`<small style="color:var(--st-sol)">Falta impressora: ${miss.map(paModel).join(', ')}</small>`:''}<small>informado pelo programa</small>`:''}</span><span class="fq-a"><button class="btn sec sm" data-a="paQr" data-v="${p.id}">${ic('qr',14)}QR</button><button class="btn sec sm" data-a="paEdit" data-v="${p.id}">${ic('pen',14)}Editar</button>${i?`<button class="btn sec sm" data-a="paUnlink" data-v="${p.id}">Desvincular</button>`:''}<button class="btn sec sm" data-a="paDel" data-v="${p.id}" aria-label="Excluir ${esc(p.n)}">${ic('x',14)}</button></span></div>`;}
function paTab(){
 const note=`<p class="fi-note rise" style="--d:2">${ic('info',15)}<span><b>O Print Agent é o computador que imprime.</b> Cadastre aqui e marque os modelos que ele oferece. Na instalação do programa, escolhe-se qual Print Agent é aquele computador. As impressoras não são cadastradas: são ligadas lá, na hora, dizendo que modelo cada uma usa. Há um QR por Print Agent, para quem faz o check-in.</span></p>`;
 const models=`<p class="fi-note rise" style="--d:3">${ic('pen',15)}<span><b>Modelos da igreja.</b> ${PMODELS.map(m=>`${m[1]}: ${m[2]}`).join(' · ')}. O texto de cada um é personalizado como o comprovante do PDV. <button class="lnk" data-a="paModelos">Personalizar modelos</button></span></p>`;
 if(!PAGENTS.length)return note+`<section class="card cm-done rise" style="--d:3"><span class="cm-ok">${ic('monitor',30,2)}</span><h2>Nenhum Print Agent cadastrado</h2><p>Cadastre o computador que vai imprimir etiquetas, pulseiras e crachás.</p><button class="btn pri" data-a="paNew">${ic('plus',15,2.2)}Novo Print Agent</button></section>`+models;
 return note+`<section class="card mtab rise" style="--d:3"><div class="fq-r thead"><span>Print Agent</span><span>Modelos</span><span>Computador</span><span>Situação</span><span></span></div>${PAGENTS.map(paRow).join('')}</section>`+models;}
/* a tabela é a do Financeiro; só a nota do PDV muda, porque lá ela fala do Financeiro */
const eqPdvTab=()=>fqPdvTab().replace(/<p class="fi-note[\s\S]*?<\/p>/,`<p class="fi-note rise" style="--d:2">${ic('info',15)}<span><b>O PDV é o computador do caixa.</b> Cada PDV tem uma instalação só: registrar em outro computador desregistra o anterior. O vínculo com o centro de custo é o mesmo do Financeiro. Aparelho furtado ou perdido: use Bloquear.</span></p>`);
function eqPage(){
 const k=S.eqTab,off=FQPDV.filter(p=>!p.inst).length,noCc=FQMAQ.filter(m=>!m.cc).length,on=PAGENTS.filter(p=>p.inst&&p.inst.on).length;
 return admHead('Equipamentos','Os aparelhos da igreja: caixa, totem, maquininha e impressão',k==='a'?`<button class="btn pri" data-a="paNew">${ic('plus',15,2.2)}Novo Print Agent</button>`:fqAct(k))
 +sxKpis([['PDVs',FQPDV.length,off?`${off} sem computador`:'todos com computador'],['Totens',FQTOT.length,'cafeteria e restaurante'],['Maquininhas',FQMAQ.length,noCc?`${noCc} sem vínculo financeiro`:'todas vinculadas'],['Print Agents',PAGENTS.length,`${on} ${on===1?'conectado':'conectados'}`]])
 +sxSeg('eqT',[['p','PDV',FQPDV.length],['t','Totem',FQTOT.length],['m','Maquininha',FQMAQ.length],['a','Print Agent',PAGENTS.length]],k)
 +(k==='t'?fqTotTab():k==='m'?fqMaqTab():k==='a'?paTab():eqPdvTab());}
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
Object.assign(A,{
 eqT:v=>{S.eqTab=v;fRe();},
 paNew:()=>paForm(),paEdit:v=>paForm(v),paQr:v=>paQrDlg(v),
 paNewQr:v=>{const p=PAGENTS.find(x=>x.id===v);p.qr=paCode();paQrDlg(v);toast('Código novo. O QR anterior deixou de valer.');},
 paPrintQr:()=>{closeDlg();toast('QR enviado para impressão');},
 paUnlink:v=>{const p=PAGENTS.find(x=>x.id===v);if(!p||!p.inst)return;
  confirmDel({title:`Desvincular ${p.inst.maq}?`,body:`O computador deixa de receber as impressões de ${p.n}. Para voltar, escolha o Print Agent de novo no programa.`,label:'Desvincular',onConfirm:()=>{p.inst=null;fRe();toast('Computador desvinculado');}});},
 paDel:v=>{const p=PAGENTS.find(x=>x.id===v);if(!p)return;
  if(p.inst)return toast('Desvincule o computador antes de excluir');
  confirmDel({title:`Excluir ${p.n}?`,body:'O QR dele deixa de valer.',label:'Excluir',onConfirm:()=>{PAGENTS.splice(PAGENTS.indexOf(p),1);fRe();toast('Print Agent excluído');}});},
 paModelos:()=>{S.active='parametros';S.spTab='impressao';render();window.scrollTo({top:0});}
});
