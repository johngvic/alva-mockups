/* ---------- Conectores: tela própria no menu de Administração (bloco L, 26/12/2026) ----------
 * Saiu de Parâmetros do sistema. Só SuperAdmin e SuperOperator. Abas: Conexões (conexões da igreja aberta e os parâmetros do conector)
 * e Atividade (CNX-WEB-02: pedidos recebidos, vínculos com falha e chamadas, por ambiente).
 * Conexões: cada uma guarda a credencial de Produção e, se quiser, a de Homologação; o ambiente ativo decide qual vale. */
Object.assign(S,{cnTab:'conexoes',cnAmb:'prod',cnLst:'ped'});
const CN_PROV={Pagamento:['Asaas','Stripe'],Comércio:['Totify'],Mensagens:['WhatsApp Business']};
const CN_ICON={Pagamento:'wallet',Comércio:'bag',Mensagens:'message'};
const CN_ENV={prod:'Produção',hom:'Homologação'};
const CN_KINDS=[['key','Chave de API','enviada em um cabeçalho'],['bearer','Bearer token','Authorization: Bearer'],['cc','Client credentials','ID e segredo do cliente'],['basic','Usuário e senha','Basic, em base64'],['hdr','Cabeçalho personalizado','nome e valor']];
const CN_LIST=[{k:'pay',cap:'Pagamento',prov:'Asaas',on:true,env:'prod',cred:{prod:{kind:'key',hint:'7f3a'},hom:{kind:'key',hint:'91c0'}},hook:'https://api.alva.app/webhooks/payments/asaas/9c1e4b7a',tested:{prod:'Testada hoje, 09:12',hom:'Testada em 12/10'}},
  {k:'com',cap:'Comércio',prov:'Totify',on:false,env:'prod',cred:{prod:{kind:'cc',hint:'c21e'},hom:null},hook:'https://api.alva.app/webhooks/commerce/totify/5d20a8f3',tested:{prod:'Nunca testada',hom:null}},
  {k:'wa',cap:'Mensagens',prov:'WhatsApp Business',on:true,env:'prod',cred:{prod:{kind:'bearer',hint:'a4d2'},hom:null},hook:'https://api.alva.app/webhooks/messaging/whatsappbusiness/e17b30c9',tested:{prod:'Testada ontem, 18:40',hom:null},num:'(11) 90000-0000'}];
const cnList=()=>CN_LIST;
const cnGet=k=>cnList().find(x=>x.k===k);
const cnKind=k=>CN_KINDS.find(x=>x[0]===k)[1];
const cnPill=(t,on)=>`<span class="stp" style="--c:var(${on?'--st-int':'--ink-muted'});--b:var(${on?'--st-int-bg':'--surface-2'})"><i></i>${t}</span>`;
const cnCredTxt=(c,e)=>{const x=c.cred[e];return x?`${cnKind(x.kind)} · ••••${x.hint}`:'<span class="soft">Não cadastrada</span>';};
/* parâmetros connectors.* (mostrados só aqui, com o mesmo desenho e "Restaurar padrão" de Parâmetros do sistema) */
const cnP=(k,n,d,u,min,max,def)=>({a:'conectores',k:'connectors.'+k,n,d,u,min,max,def,val:def});
const CN_PAR=[
 cnP('httpTimeoutSeconds','Tempo limite da chamada ao provedor','Quanto esperar cada chamada a um provedor externo antes de tratá-lo como indisponível.','segundos',5,120,20),
 cnP('paymentDefaultValidityDays','Validade padrão do link de pagamento','Vale o link ou o Pix quando quem cobra não informa a validade.','dias',1,30,3),
 cnP('paymentStalePendingMinutes','Espera antes de reenviar um pagamento solicitado','Pagamento sem resposta do provedor é reenviado depois desse tempo, sem cobrar duas vezes.','minutos',1,240,15),
 cnP('paymentCheckHours','Espera antes de consultar um pagamento pendente','Pagamento sem aviso do provedor é consultado depois desse tempo.','horas',1,72,6),
 cnP('paymentExpiryWindowMinutes','Janela antes do vencimento para consultar o pagamento','Antes e depois do vencimento, para saber se foi pago ou venceu.','minutos',1,1440,60),
 cnP('syncRetryMinutes','Intervalo inicial da nova tentativa de envio','Item que falhou ao ir para o provedor; a espera dobra a cada falha, até o teto.','minutos',1,240,5),
 cnP('syncRetryCapMultiplier','Teto da espera entre tentativas de envio','Em múltiplos do intervalo inicial.','vezes',1,100,12),
 cnP('syncMaxAttempts','Tentativas antes de marcar o vínculo como falho','Depois disso o vínculo aparece em Vínculos com falha.','tentativas',3,100,20),
 cnP('syncBatchSize','Vínculos por lote na sincronização','Um item com falha não interrompe os demais.','vínculos',10,500,50),
 cnP('voucherResendMinutes','Reenvio dos cupons ao totem','De quanto em quanto tempo os cupons são mandados de novo ao totem.','minutos',5,1440,30),
 cnP('salesHistoryRereadDays','Dias relidos no histórico de vendas','Relidos uma vez por dia.','dias',1,31,3),
 cnP('salesLiveRereadDays','Dias relidos na busca ao vivo','Para pegar o pedido pago depois.','dias',1,14,2),
 cnP('salesDetailPerRun','Detalhes de venda por rodada','O que sobra fica para a próxima rodada.','vendas',1,1000,100),
 cnP('salesSourceStaleHours','Busca de vendas parada','Depois desse tempo sem busca bem-sucedida, o responsável é avisado.','horas',1,72,6),
 cnP('orderRetryMinutes','Espera antes de reprocessar um pedido com falha técnica','Quanto esperar antes de tentar de novo.','minutos',1,240,5),
 cnP('orderMaxAttempts','Tentativas automáticas de um pedido','Depois disso o pedido fica com falha, para reprocessar na Atividade.','tentativas',1,100,20),
 cnP('eventReprocessMinutes','Espera antes de reprocessar um aviso gravado','Aviso do provedor guardado que não foi processado.','minutos',1,240,5),
 cnP('webhookMaxBodyKb','Tamanho máximo do corpo do webhook','Acima disso o aviso é recusado.','KB',16,2048,256),
 cnP('postalLookupCacheDays','Cache da consulta de endereço','Quanto tempo o resultado de um código postal fica guardado.','dias',1,365,30),
 cnP('postalLookupPerMinute','Consultas de endereço por minuto','Limite por pessoa.','consultas',1,600,30),
 cnP('purgeBatchSize','Linhas por lote na limpeza','Limpeza de chamadas, credenciais aposentadas e rastreio de mensagens.','linhas',50,5000,500),
 cnP('fullSyncHour','Hora da sincronização completa do catálogo','No fuso da igreja; 3 é três da manhã.','hora',0,23,3),
 cnP('batchReadMax','Itens por leitura em lote','Listas maiores são lidas em blocos desse tamanho.','itens',50,1000,200),
 cnP('salesHistoryTimeoutSeconds','Tempo limite do histórico de vendas','Dias de muito movimento demoram mais que as outras chamadas.','segundos',20,90,60),
 cnP('salesHistoryAttempts','Tentativas do histórico de vendas','Antes de deixar o dia para a próxima rodada.','tentativas',1,6,3),
 cnP('subscriptionCancel.retryMinutes','Espera entre as tentativas de cancelar a assinatura','Organização inativada ou excluída, quando o provedor não respondeu.','minutos',5,1440,60),
 cnP('churchClosure.settleMinutes','Espera mínima antes de desligar as conexões de uma igreja encerrada','Dá tempo de os avisos dos estornos chegarem.','minutos',5,1440,60),
 cnP('churchClosure.giveUpDays','Teto de espera do fechamento dos pagamentos de uma igreja encerrada','Passando disso, a Plataforma decide à mão.','dias',1,60,7)];
/* vínculos com falha (CNX-WEB-02): o envio ao provedor esgotou as tentativas; Reprocessar devolve o vínculo à fila (CNX-API-31) */
const CN_FAIL=[{id:'f1',d:'2026-10-01',mod:'Cafeteria',item:'Cappuccino 300 ml',n:5,err:'O provedor não respondeu no prazo',next:'Hoje, 10:40'},
  {id:'f2',d:'2026-10-01',mod:'Loja',item:'Camiseta Alva · M',n:3,err:'Categoria do produto não existe no provedor',next:'Hoje, 11:05'},
  {id:'f3',d:'2026-09-30',mod:'Restaurante',item:'Prato do dia',n:4,err:'Credencial recusada pelo provedor',next:'Hoje, 11:20'}];
A.cnReproc=v=>{const i=CN_FAIL.findIndex(x=>x.id===v),x=CN_FAIL[i];if(!x)return;CN_FAIL.splice(i,1);cmRe();toast(`${x.item} voltou para a fila de envio`);};
/* formulário de credencial: ambiente, tipo e os campos do tipo */
const cnFields=kind=>{const I=(n,l,t,ph)=>`<label class="fld ${['cc','basic','hdr'].includes(kind)?'half':''}"><span class="fl">${l}</span><input name="${n}" type="${t||'text'}" placeholder="${ph||''}" autocomplete="off"><span class="err"></span></label>`;
 return ({key:I('sec','Chave de API','password','Cole a chave'),bearer:I('sec','Token','password','Cole o token'),cc:I('id','Client ID')+I('sec','Client secret','password'),basic:I('usr','Usuário')+I('sec','Senha','password'),hdr:I('hn','Nome do cabeçalho','text','Ex.: X-API-Key')+I('sec','Valor','password')})[kind]
  +`<div class="cn-xw"><button type="button" class="lnk cn-xt">${ic('plus',13,2.2)}Cabeçalhos extras <small>opcional</small></button><div class="igr-fold" inert><div><label class="fld"><textarea class="ta" name="extra" rows="2" placeholder="Nome: valor, um por linha" aria-label="Cabeçalhos extras"></textarea><span class="hint">Só para provedores que pedem algo além da credencial.</span></label></div></div></div>`;};
const cnCredBlock=(env,fixed)=>`${fixed?`<input type="hidden" name="env" value="${env}">`:`<div class="fld"><span class="fl">Ambiente</span><div class="yn" role="radiogroup">${['prod','hom'].map(e=>`<label><input type="radio" name="env" value="${e}" ${e===env?'checked':''}><span>${CN_ENV[e]}</span></label>`).join('')}</div><span class="hint">Cada ambiente tem a sua credencial.</span></div>`}
 <label class="fld"><span class="fl">Tipo de credencial</span><span class="selw"><select name="kind">${CN_KINDS.map(k=>`<option value="${k[0]}">${k[1]} · ${k[2]}</option>`).join('')}</select>${ic('updown',14)}</span></label>
 <div id="cnFlds" class="cn-flds">${cnFields('key')}</div>`;
const cnBindCred=f=>{f.elements.namedItem('kind').addEventListener('change',e=>{$('#cnFlds').innerHTML=cnFields(e.target.value);});
 f.addEventListener('click',e=>{const t=e.target.closest('.cn-xt');if(!t)return;const w=t.closest('.cn-xw'),fd=w.querySelector('.igr-fold'),on=!fd.classList.contains('open');fd.classList.toggle('open',on);fd.toggleAttribute('inert',!on);w.classList.toggle('on',on);if(on)setTimeout(()=>fd.querySelector('textarea').focus(),200);});f.addEventListener('input',e=>e.target.closest('.fld')?.classList.remove('bad'));};
const cnReadCred=f=>{const fd=new FormData(f),sec=(fd.get('sec')||'').trim();if(!sec){const i=f.elements.namedItem('sec'),fl=i.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent='Informe este campo';i.focus();return null;}return {env:fd.get('env'),cred:{kind:fd.get('kind'),hint:sec.slice(-4).padStart(4,'•')}};};
A.cnView=v=>{const [k,env]=v.split('|');cnGet(k).view=env;cmRe();};
A.cnTest=v=>{const [k,e]=v.split('|'),c=cnGet(k)||cnList()[0],env=e||c.env;c.tested[env]='Testada agora';cmRe();toast('Conexão testada em '+CN_ENV[env].toLowerCase()+': respondeu normalmente (simulado)');};
A.cnToggle=v=>{const c=cnGet(v);if(!c.on)cnList().filter(x=>x!==c&&x.cap===c.cap).forEach(x=>{x.on=false;});c.on=!c.on;cmRe();toast(c.on?c.prov+' ativada para '+c.cap.toLowerCase():c.prov+' desativada');};
A.cnCopy=v=>{const c=cnGet(v);try{navigator.clipboard&&navigator.clipboard.writeText(c.hook);}catch(e){}toast('URL do webhook copiada');};
A.cnEnv=v=>{const [k,env]=v.split('|'),c=cnGet(k);if(c.env===env)return;
 if(!c.cred[env])return;
 confirmDel({title:env==='hom'?`Ativar a homologação de ${c.prov}?`:`Voltar para a produção de ${c.prov}?`,
  body:env==='hom'?'A conexão é testada antes. Daqui em diante, pagamentos e vendas passam pelo ambiente de testes do provedor e entram nos números da igreja como qualquer outro. Pagamentos de produção ainda pendentes não migram.':`A conexão é testada antes.${c.cap==='Comércio'?' Os itens vendidos no totem são republicados no provedor de produção e os códigos dos produtos mudam.':''} Pagamentos de homologação ainda pendentes não migram.`,
  label:env==='hom'?'Ativar homologação':'Voltar para produção',onConfirm:()=>{c.env=env;c.tested[env]='Testada agora';cmRe();toast(env==='hom'?'Homologação ativa para '+c.cap.toLowerCase():'Produção ativa para '+c.cap.toLowerCase());}});};
A.cnCred=v=>{const [k,env]=v.split('|'),c=cnGet(k);
 openDlg(`${dlgHead(c.cred[env||c.view||c.env]?'Trocar credenciais':'Cadastrar credencial',c.cap+' · '+c.prov+' · '+CN_ENV[env||c.view||c.env])}<form id="cnF" class="fgrid one" novalidate>${cnCredBlock(env||c.view||c.env,true)}<p class="hint" style="margin:0">Os campos começam vazios: a credencial atual nunca aparece. A anterior fica guardada enquanto houver pagamentos ou pedidos nela.</p><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div></form>`,'sm');
 const f=$('#cnF');cnBindCred(f);
 f.addEventListener('submit',e=>{e.preventDefault();const r=cnReadCred(f);if(!r)return;c.cred[r.env]=r.cred;c.tested[r.env]='Nunca testada';closeDlg();cmRe();toast('Credencial de '+CN_ENV[r.env].toLowerCase()+' atualizada');});};
A.cnNew=()=>{
 openDlg(`${dlgHead('Nova conexão','Capacidade, provedor e a primeira credencial.')}<form id="cnF" class="fgrid cn-f" novalidate>
  <label class="fld half"><span class="fl">Capacidade</span><span class="selw"><select name="cap">${Object.keys(CN_PROV).map(x=>`<option>${x}</option>`).join('')}</select>${ic('updown',14)}</span></label>
  <label class="fld half"><span class="fl">Provedor</span><span class="selw"><select name="prov">${CN_PROV.Pagamento.map(x=>`<option>${x}</option>`).join('')}</select>${ic('updown',14)}</span></label>
  ${cnCredBlock('prod')}
  <label class="tog"><input type="checkbox" name="on" checked><span class="sw"></span><span><b>Ativar agora</b><small>Só uma conexão fica ativa por capacidade; a que estiver ativa é desativada</small></span></label>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Criar conexão</button></div></form>`,'sm');
 const f=$('#cnF');cnBindCred(f);
 f.elements.namedItem('cap').addEventListener('change',e=>{f.elements.namedItem('prov').innerHTML=CN_PROV[e.target.value].map(x=>`<option>${x}</option>`).join('');});
 f.addEventListener('submit',e=>{e.preventDefault();const r=cnReadCred(f);if(!r)return;const fd=new FormData(f),cap=fd.get('cap'),prov=fd.get('prov'),on=!!fd.get('on'),L=cnList();
  if(on)L.filter(x=>x.cap===cap).forEach(x=>{x.on=false;});
  L.push({k:'n'+Date.now(),cap,prov,on,env:r.env,cred:{prod:r.env==='prod'?r.cred:null,hom:r.env==='hom'?r.cred:null},hook:'https://api.alva.app/webhooks/'+(cap==='Pagamento'?'payments':cap==='Mensagens'?'messaging':'commerce')+'/'+norm(prov).replace(/\W/g,'')+'/'+Math.random().toString(16).slice(2,10),tested:{prod:null,hom:null}});
  closeDlg();cmRe();toast('Conexão criada'+(cap==='Comércio'?'. Copie a URL do webhook para o painel do provedor':''));});};
A.cnRev=v=>{const c=cnGet(v);openDlg(`${dlgHead('URL do webhook',c.cap+' · '+c.prov)}<p class="hint" style="margin:0 0 10px">O segredo vale para esta igreja; quem o tiver pode enviar avisos. Cole esta URL no painel do provedor.</p><div style="display:flex;gap:8px;align-items:center"><code style="flex:1;word-break:break-all">${c.hook}</code><button class="btn sec sm" data-a="cnCopy" data-v="${c.k}">${ic('copy',14)}Copiar</button></div><div class="dfoot"><button class="btn sec" data-a="closeDlg">Fechar</button></div>`,'sm');};
A.cnRegen=v=>{const c=cnGet(v);confirmDel({title:`Regenerar a URL de ${c.prov}?`,body:'A URL atual deixa de funcionar. Atualize o painel do provedor com a nova.',label:'Regenerar',onConfirm:()=>{c.hook=c.hook.replace(/[^/]+$/,Math.random().toString(16).slice(2,10));cmRe();toast('Nova URL gerada. Revele para copiar');}});};
/* Atividade (CNX-WEB-02): três listas de "idas e vindas" por ambiente (pedidos recebidos, avisos do provedor e chamadas) e os vínculos com falha,
 * com filtros de busca, período e status (dados de exemplo) */
Object.assign(S,{cnQ:'',cnDe:'',cnAte:'',cnSt:''});
const CN_ORD={prod:[
  {id:'o1',n:'TTF-48213',d:'2026-10-01',h:'10:12',st:'Processado',total:34.5,mod:'Cafeteria',sale:'2 vendas geradas'},
  {id:'o2',n:'TTF-48207',d:'2026-10-01',h:'09:48',st:'Com falha',total:89,mod:'Loja',sale:'Nenhuma venda',err:'O módulo recusou: produto sem vínculo'},
  {id:'o3',n:'TTF-48199',d:'2026-10-01',h:'09:30',st:'Não atribuído',total:18,mod:'Sem módulo',sale:'Nenhuma venda',err:'Item sem categoria ligada a um módulo'},
  {id:'o4',n:'TTF-48120',d:'2026-09-30',h:'19:55',st:'Recebido',total:52,mod:'Restaurante',sale:'Aguardando processamento'},
  {id:'o5',n:'TTF-48077',d:'2026-09-30',h:'18:20',st:'Cancelado',total:27,mod:'Cafeteria',sale:'Venda estornada'},
  {id:'o6',n:'TTF-47902',d:'2026-09-20',h:'11:05',st:'Processado',total:63,mod:'Loja',sale:'1 venda gerada'}],
 hom:[{id:'h1',n:'TTF-TESTE-014',d:'2026-09-22',h:'15:03',st:'Processado',total:1,mod:'Cafeteria',sale:'1 venda gerada'}]};
const CN_EVT={prod:[
  {ref:'TTF-48213',d:'2026-10-01',h:'10:12',t:'Pedido pago',st:'Processado'},
  {ref:'TTF-48207',d:'2026-10-01',h:'09:48',t:'Pedido pago',st:'Com falha',err:'O módulo recusou: produto sem vínculo'},
  {ref:'PIX-9031',d:'2026-10-01',h:'09:15',t:'Pagamento confirmado',st:'Sem destino',err:'Nenhum pagamento com esse código'},
  {ref:'TTF-48120',d:'2026-09-30',h:'19:55',t:'Pedido criado',st:'Pendente'},
  {ref:'TTF-48077',d:'2026-09-30',h:'18:20',t:'Pedido cancelado',st:'Processado'}],
 hom:[{ref:'TTF-TESTE-014',d:'2026-09-22',h:'15:03',t:'Pedido pago',st:'Processado'}]};
const CN_CALL={prod:[
  {op:'Enviar item ao catálogo',dir:'Saída',d:'2026-10-01',h:'10:20',ok:0,ms:'20,0 s',cor:'b7e1-4c09',err:'O provedor não respondeu no prazo'},
  {op:'Receber aviso de pedido',dir:'Entrada',d:'2026-10-01',h:'10:12',ref:'TTF-48213',ok:1,ms:'120 ms',cor:'9a04-77fd'},
  {op:'Criar cobrança Pix',dir:'Saída',d:'2026-09-30',h:'20:41',ref:'PIX-9030',ok:1,ms:'640 ms',cor:'31cc-0b52'},
  {op:'Consultar histórico de vendas',dir:'Saída',d:'2026-09-20',h:'03:00',ok:1,ms:'2,3 s',cor:'e58a-12d6'}],
 hom:[{op:'Testar conexão',dir:'Saída',d:'2026-09-22',h:'15:00',ok:1,ms:'410 ms',cor:'0f3d-a981'}]};
const CN_OST={'Recebido':'--brand-text','Pendente':'--brand-text','Processado':'--st-int','Sucesso':'--st-int','Não atribuído':'--st-sol','Sem destino':'--st-sol','Com falha':'--bad','Erro':'--bad','Cancelado':'--ink-muted'};
const cnOPill=t=>`<span class="stp" style="--c:var(${CN_OST[t]});--b:var(--surface-2)"><i></i>${t}</span>`;
const cnWhen=x=>(x.d===NOWD?'Hoje':x.d===SX_TODAY?'Ontem':dBR(x.d))+', '+x.h;
/* cada lista: título, registros do ambiente, status que filtra, onde a busca procura e a linha */
const CN_LST={
 ped:{t:'Pedidos recebidos',ph:'Buscar pelo número do pedido',src:e=>CN_ORD[e],sts:['Recebido','Processado','Não atribuído','Com falha','Cancelado'],st:x=>x.st,q:x=>x.n,
  row:x=>`<span class="kz-tx2"><b>${x.n} <span class="soft" style="font-weight:400">· ${cnWhen(x)} · ${R$(x.total)}</span></b><small style="white-space:normal">${x.mod} · ${x.sale}${x.err?' · Erro: '+esc(x.err):''}</small></span>${cnOPill(x.st)}<button class="btn sec sm" data-a="cnOrd" data-v="${x.id}">Ver</button>`},
 avi:{t:'Avisos do provedor',ph:'Buscar pelo número do pedido ou pagamento',src:e=>CN_EVT[e],sts:['Pendente','Processado','Sem destino','Com falha'],st:x=>x.st,q:x=>x.ref,
  row:x=>`<span class="kz-tx2"><b>${x.t} <span class="soft" style="font-weight:400">· ${x.ref}</span></b><small style="white-space:normal">${cnWhen(x)}${x.err?' · Erro: '+esc(x.err):''}</small></span>${cnOPill(x.st)}`},
 vin:{t:'Vínculos com falha',ph:'Buscar pelo item',src:e=>e==='prod'?CN_FAIL:[],sts:[],st:()=>'',q:x=>x.item,
  row:x=>`<span class="kz-tx2"><b>${esc(x.item)} <span class="soft" style="font-weight:400">· ${x.mod}</span></b><small style="white-space:normal">${x.n} tentativas · Último erro: ${esc(x.err)} · Próxima tentativa: ${x.next}</small></span><button class="btn sec sm" data-a="cnReproc" data-v="${x.id}">${ic('swap',14)}Reprocessar</button>`},
 cha:{t:'Chamadas',ph:'Buscar pelo pedido, operação ou correlação',src:e=>CN_CALL[e],sts:['Sucesso','Erro'],st:x=>x.ok?'Sucesso':'Erro',q:x=>[x.ref,x.op,x.cor].filter(Boolean).join(' '),
  row:x=>`<span class="kz-tx2"><b>${x.op}${x.ref?` <span class="soft" style="font-weight:400">· ${x.ref}</span>`:''}</b><small style="white-space:normal">${cnWhen(x)} · ${x.dir} · ${x.ms} · correlação ${x.cor}${x.err?' · Erro: '+esc(x.err):''}</small></span>${cnOPill(x.ok?'Sucesso':'Erro')}`}};
function cnLista(){const l=CN_LST[S.cnLst],q=norm(S.cnQ.trim());
 if(S.cnDe&&S.cnAte&&S.cnAte<S.cnDe)return '<p class="who" style="margin:0">A data final é anterior à inicial.</p>';
 const B=l.src(S.cnAmb).filter(x=>(!q||norm(l.q(x)).includes(q))&&(!S.cnDe||x.d>=S.cnDe)&&(!S.cnAte||x.d<=S.cnAte)),L=B.filter(x=>!S.cnSt||l.st(x)===S.cnSt);
 return `${l.sts.length?`<div style="margin-bottom:12px">${admChips('cnSt',S.cnSt,[['','Todos',B.length],...l.sts.map(s=>[s,s,B.filter(x=>l.st(x)===s).length])])}</div>`:''}<div class="sh"><h2>${l.t}</h2><span class="who">${L.length} ${L.length===1?'item':'itens'}</span></div>${L.map(x=>`<div class="kz-row">${l.row(x)}</div>`).join('')||'<p class="who" style="margin:0">Nenhuma atividade no período.</p>'}`;}
const cnPaint=()=>{const e=document.getElementById('cnList');if(e)e.innerHTML=cnLista();};
function cnAtiv(){const e=S.cnAmb,dt=(k,n)=>`<label style="display:flex;align-items:center;gap:6px"><span class="soft">${n}</span><input type="date" data-cnf="${k}" value="${S[k]}" max="${NOWD}" style="border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:var(--surface);color:var(--ink);font:400 14px/1 var(--font-text)" aria-label="Período: ${n.toLowerCase()}"></label>`;
 return `<div class="rise" style="--d:2;display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between"><div class="segc" role="group" aria-label="Lista">${Object.entries(CN_LST).map(t=>`<button type="button" aria-pressed="${S.cnLst===t[0]}" data-a="cnLst" data-v="${t[0]}">${t[1].t}</button>`).join('')}</div><div class="segc" role="group" aria-label="Ambiente">${['prod','hom'].map(a=>`<button type="button" aria-pressed="${e===a}" data-a="cnAmb" data-v="${a}">${CN_ENV[a]}</button>`).join('')}</div></div>
 <section class="card mtab rise" style="--d:3"><div class="tbar"><label class="sbox">${ic('search',16)}<input data-cnf="cnQ" placeholder="${CN_LST[S.cnLst].ph}" value="${esc(S.cnQ)}" autocomplete="off" aria-label="Buscar"></label>${dt('cnDe','De')}${dt('cnAte','Até')}</div><div id="cnList" style="padding:14px 20px 18px">${cnLista()}</div></section>`;}
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{const i=e.target.closest&&e.target.closest('[data-cnf]');if(!i)return;S[i.dataset.cnf]=i.value;cnPaint();}));
A.cnSt=v=>{S.cnSt=v;cnPaint();};
function cnConex(){const L=cnList();
 return `<div class="sx-note rise" style="--d:2;--c:var(--brand-text);margin:0">${ic('link',13,2)}<span><b>Uma conexão ativa por capacidade.</b> <small>Cada conexão guarda a credencial de Produção e, se quiser, a de Homologação; o ambiente ativo decide qual vale. As credenciais ficam mascaradas e nunca aparecem em log nem em auditoria.</small></span></div>
 <div class="rise" style="--d:2;display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px;align-items:stretch">${L.map(c=>{const v=c.view||c.env,x=c.cred[v],isAct=c.env===v;return `<section class="card fd-card cn-card" style="display:flex;flex-direction:column"><div class="sh"><div style="display:flex;align-items:center;gap:10px"><span class="ax-mi" style="--c:var(--brand-text);--b:var(--brand-soft)">${ic(CN_ICON[c.cap],16,2)}</span><div><h2 style="margin:0">${c.cap}</h2><p class="fd-sub" style="margin:0">${c.prov}</p></div></div><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${c.env==='hom'?`<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Homologação ativa</span>`:''}${cnPill(c.on?'Ativa':'Inativa',c.on)}</span></div>
  <div class="segc" role="group" style="align-self:flex-start;margin-bottom:12px">${['prod','hom'].map(e=>`<button type="button" aria-pressed="${v===e}" data-a="cnView" data-v="${c.k}|${e}">${CN_ENV[e]}${c.env===e?' · ativo':''}</button>`).join('')}</div>
  ${x?`<div class="fd-lines">${c.num?`<div class="fd-ln"><span>Número de recebimento</span><b>${esc(c.num)}</b></div>`:''}<div class="fd-ln"><span>Credencial</span><b>${cnCredTxt(c,v)}</b></div><div class="fd-ln"><span>Último teste</span><b>${c.tested[v]||'Nunca testada'}</b></div><div class="fd-ln"><span>Situação</span>${isAct?`<span>${cnPill('Ambiente ativo',true)}</span>`:`<span style="display:flex;align-items:center;gap:8px"><span class="soft">Não é o ativo</span><button class="btn sec sm" data-a="cnEnv" data-v="${c.k}|${v}">Ativar este ambiente</button></span>`}</div></div>`:`<div class="fd-lines"><div class="fd-ln"><span>Credencial</span><span class="soft">${CN_ENV[v]} ainda não cadastrada</span></div></div>`}
  <div class="cn-hk"><span class="fl">URL do webhook</span><div class="cn-hkb"><code>${c.hook.replace(/[^/]+$/,'••••••••')}</code><button class="ibtn sm" data-a="cnRev" data-v="${c.k}" title="Revelar" aria-label="Revelar">${ic('eye',15)}</button><button class="ibtn sm" data-a="cnRegen" data-v="${c.k}" title="Regenerar" aria-label="Regenerar">${ic('swap',15)}</button></div></div>
  <div class="dfoot" style="margin-top:auto;padding-top:14px">${x?`<button class="btn sec" data-a="cnTest" data-v="${c.k}|${v}">Testar</button>`:''}<button class="btn sec" data-a="cnCred" data-v="${c.k}|${v}">${x?'Trocar credenciais':'Cadastrar credencial'}</button><button class="btn ${c.on?'sec':'pri'}" data-a="cnToggle" data-v="${c.k}">${c.on?'Desativar':'Ativar'}</button></div></section>`;}).join('')}</div>
 <div class="sh rise" style="--d:3;margin-top:8px"><h2>Assinatura</h2><span class="who">da plataforma, uma só</span></div>
 <section class="card fd-card cn-card rise" style="--d:3"><div class="sh"><div><h2 style="margin:0">Assinatura</h2><p class="fd-sub" style="margin:0">Kalamos</p></div>${cnPill('Aguardando conector',false)}</div><div class="fd-lines">${['URL base','Código do produto','Chave','Segredo do webhook','Endereço do portal','URL do webhook','Último aviso recebido','Falhas'].map(l=>`<div class="fd-ln"><span>${l}</span><span class="soft">Não informado</span></div>`).join('')}</div><p class="hint" style="margin:10px 0 0">A integração com o Kalamos está em espera: a configuração e o Testar ficam desligados até lá.</p><div class="dfoot" style="padding-top:14px"><button class="btn sec" disabled>Testar</button></div></section>
 <div class="sh rise" style="--d:3;margin-top:8px"><h2>Parâmetros do conector</h2><span class="who">${CN_PAR.length} parâmetros</span></div>
 <section class="card sp-card rise" style="--d:3">${CN_PAR.map(spRow).join('')}</section>`;}
function cnPage(){
 const L=cnList(),conex=S.cnTab!=='ativ';
 return `${admHead('Conectores','Ligações da igreja com os provedores de pagamento, comércio e mensagens',conex?`<button class="btn pri" data-a="cnNew">${ic('plus',15,2.2)}Nova conexão</button>`:'')}
 <section class="card kpis4 k3 rise" style="--d:1"><div class="k4"><span class="kl">Conexões ativas</span><span class="kv">${L.filter(c=>c.on).length}</span><span class="kd">de ${L.length} cadastradas</span></div><div class="k4"><span class="kl">Em homologação</span><span class="kv">${L.filter(c=>c.env==='hom').length}</span><span class="kd">ambiente de testes ativo</span></div><div class="k4"><span class="kl">Vínculos com falha</span><span class="kv">${CN_FAIL.length}</span><span class="kd">em Atividade</span></div></section>
 <div class="sx-note rise" style="--d:2;--c:var(--brand-text);margin:0">${ic('shield',13,2)}<span><b>Só SuperAdmin e SuperOperator alteram.</b></span></div>
 ${sxSeg('cnTab',[['conexoes','Conexões'],['ativ','Atividade']],S.cnTab)}
 ${conex?cnConex():cnAtiv()}`;}
A.cnTab=v=>{S.cnTab=v;render();window.scrollTo({top:0});};
A.cnAmb=v=>{S.cnAmb=v;cmRe();};
A.cnLst=v=>{S.cnLst=v;S.cnSt='';S.cnQ='';cmRe();};
A.cnOrd=v=>{const x=CN_ORD[S.cnAmb].find(y=>y.id===v),re=x.st==='Com falha'||x.st==='Não atribuído';
 openDlg(`${dlgHead('Pedido '+x.n,cnWhen(x)+' · '+CN_ENV[S.cnAmb])}<dl class="kv grid2">${[['Status',x.st],['Total',R$(x.total)],['Módulos',x.mod],['Vendas geradas',x.sale]].concat(x.err?[['Erro',x.err]]:[]).map(r=>`<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl><div class="dfoot"><button class="btn sec" data-a="closeDlg">Fechar</button>${re?`<button class="btn pri" data-a="cnOrdRe" data-v="${x.id}">Reprocessar</button>`:''}</div>`,'sm');};
A.cnOrdRe=v=>{const x=CN_ORD[S.cnAmb].find(y=>y.id===v);x.st='Recebido';x.sale='Aguardando processamento';delete x.err;closeDlg();cmRe();toast(`Pedido ${x.n} voltou para a fila`);};
