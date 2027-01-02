/* =========================================================
   PLATAFORMA · Início e Organizações (ficha, inativar e reativar, usuários). O que fica em Mais: screens-plataforma-mais.js.
   Não monta cadastro, não mostra chave nem segredo e não gera relatório.
   ========================================================= */
APP.push('pltInicio','pltOrgs','pltMais');
const PLT_TABS=[['pltInicio','home','Início'],['pltOrgs','building','Organizações'],['pltMais','dots','Mais']];
S.plt={q:'',f:'at'};
const pltRole=()=>(entAcct()||{}).plat||'SuperAdmin';

V.pltInicio=()=>{const on=OGS.filter(o=>o.on).length,bad=OGS.filter(ogSubBad);
 return{sb:'var(--ink)',tabs:'pltInicio',amb:'home',html:`${ogHead('Plataforma · '+pltRole(),`${gGreet()}, ${esc(S.user.first)}!`)}
 <div class="pad stack g8">${pgK([[on,on===1?'Organização ativa':'Organizações ativas'],[OGS.length-on,'Inativas'],[bad.length,'Assinaturas com problema']])}
 ${pgAtt([...bad.map(o=>rsAtt('bad',esc(o.n),'Assinatura '+o.sub.toLowerCase(),'pltFicha',o.id)),
   ...OGS.filter(o=>o.on).flatMap(o=>{const n=o.users.filter(u=>u.st==='cv').length;return n?[rsAtt('warn',esc(o.n),ogPl(n,'convite pendente','convites pendentes'),'pltFicha',o.id)]:[];})])}</div>`};};

function pltRows(){const q=norm2(S.plt.q),l=OGS.filter(o=>(S.plt.f==='all'||(S.plt.f==='at')===o.on)&&(!q||norm2(o.n).includes(q)));
 return l.length?`<div class="vl">${l.map(o=>`<button class="vr tap" data-a="pltFicha" data-v="${o.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(o.n)}</span><span class="vs">${ogPl(o.churches.length,'igreja','igrejas')} · assinatura ${o.sub.toLowerCase()}</span></span>${vsTag(o.on?'ok':'off',o.on?'Ativa':'Inativa')}</button>`).join('')}</div>`:vsEmpty('Nenhuma organização encontrada','Tente outra busca ou filtro.');}
V.pltOrgs=()=>{const on=OGS.filter(o=>o.on).length;
 return{sb:'var(--ink)',tabs:'pltOrgs',amb:'grupos',html:`${ogHead('Plataforma','Organizações')}
 <div class="pad stack g5">${vsSearch('pltQ','Buscar organização',S.plt.q)}${vsChips('pltF',S.plt.f,[['at','Ativas',on],['in','Inativas',OGS.length-on],['all','Todas',OGS.length]])}<div id="pltOrgList">${pltRows()}</div></div>`};};
phone.addEventListener('input',e=>{if(e.target.id!=='pltQ')return;S.plt.q=e.target.value;const l=$('#pltOrgList');if(l)l.innerHTML=pltRows();});

function pltFicha(oid){const o=ogOrg(oid),adm=o.users.filter(u=>u.role===ADM_ALL);
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(o.n)}</h3>${vsTag(o.on?'ok':'off',o.on?'Ativa':'Inativa')}</div>
 <div class="vl">${[['Igrejas',String(o.churches.length)],['Ativas',String(ogLive(o).length)],['Assinatura',o.sub],['Administradores',adm.length?adm.map(u=>u.n).join(', '):'Nenhum']].map(([l,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${l}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
 <div class="stack g3">${o.on?'':`<button class="btn primary md block" data-a="pltOn" data-v="${oid}">Reativar organização</button>`}
 <button class="btn outline md block" data-a="pltUsers" data-v="${oid}">Usuários da organização</button>
 ${o.on?`<button class="btn danger md block" data-a="pltOff" data-v="${oid}">Inativar organização</button>`:''}
 <button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
/* todos os usuários: os da organização e os das igrejas, cada um com de onde é o acesso */
function pltUsersSheet(oid){const o=ogOrg(oid),l=[['org','Organização'],...ogLive(o).map(c=>[c.id,c.name])].filter(([s])=>ogList(o,s).length);
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Usuários da organização</h3><p class="callout">${esc(o.n)} · da organização e das igrejas. Toque para ver a permissão, suspender ou revogar.</p></div>${l.length?l.map(([s,n])=>ogRows(o,s,'plt',n)).join(''):ogRows(o,'org','plt')}<button class="tlink" data-a="pltFicha" data-v="${oid}">Voltar</button></div>`);}
/* mesma confirmação forte do web para inativar uma organização */
function pltOffAfc(o){const L=ogLive(o).map(c=>{const m=+String(c.members).replace(/\D/g,'');return{c,m,ev:2+m%3,v:Math.round(m*0.57)*10};}),tot=k=>L.reduce((a,x)=>a+x[k],0);
 afcTela({title:`Inativar a organização ${o.n}?`,sub:ogPl(L.length,'igreja será inativada','igrejas serão inativadas')+'. Tudo é cancelado, sem opção. Ninguém da organização consegue entrar depois.',
  blocks:[
   {tone:'info',t:'Antes de confirmar, resolva o que for seu',txt:'Depois não se altera mais nada. Membro que vai para outra igreja: transfira antes, com a igreja ativa'},
   {tone:'off',t:'Igrejas inativadas',txt:'Cada uma com os mesmos efeitos de inativar uma igreja',n:L.length,items:L.map(x=>({t:x.c.name,s:ogPl(x.ev,'evento futuro','eventos futuros')+' · '+x.m+' membros',v:brl(x.v)}))},
   {tone:'off',t:'Membros inativados',txt:'Em todas as igrejas. Reativar a organização não os reativa',n:tot('m')},
   {tone:'cancel',t:'Eventos, cultos e turmas futuros cancelados',txt:'Em cada igreja, todos; inscritos, alunos e compradores avisados',n:tot('ev')},
   {tone:'money',t:'Dinheiro a devolver aos compradores',txt:'Inscrições, matrículas e pedidos pagos',n:brl(tot('v'))},
   {tone:'off',t:'Assinatura do Alva',txt:'O cancelamento é registrado para o fim do período já pago'},
   {tone:'access',t:'Perdem o acesso',txt:'Todos os usuários das igrejas e os acessos de organização'},
   {tone:'keep',t:'Fica guardado',txt:'Só como histórico; nada é apagado'}],
  lost:['Reativar não traz nada de volta: membros, eventos, turmas, pedidos, ministérios, casas e acessos','Só voltam ativas as igrejas que esta inativação desligou','Dinheiro devolvido não é cobrado de novo'],
  ok:'Inativar e devolver '+brl(tot('v')),
  onOk:()=>{o.on=false;o.churches.forEach(c=>{if(!c.off){c.off=true;c.byOrg=true;}c.wiped=true;c.users=[];});o.users=[];softRender();toast('success','Organização inativada',o.n);pltFicha(o.id);}});}

Object.assign(A,{
 pltF:v=>{S.plt.f=v;softRender();},
 pltFicha:v=>pltFicha(v),
 pltUsers:v=>pltUsersSheet(v),
 pltOff:v=>{closeSheet().then(()=>pltOffAfc(ogOrg(v)));},
 pltOn:v=>{const o=ogOrg(v);closeSheet().then(()=>entConfirm('Reativar '+esc(o.n)+'?','Nada volta junto: membros, eventos, turmas, pedidos, ministérios, casas e acessos continuam como ficaram.','Reativar',()=>{o.on=true;o.churches.forEach(c=>{if(c.byOrg){c.off=false;c.byOrg=false;}});softRender();toast('success','Organização reativada','Os membros continuam inativos.');pltFicha(o.id);}));}
});

V.pltMais=()=>({sb:'var(--ink)',tabs:'pltMais',amb:'mais',html:entMais('Plataforma · '+pltRole(),pplMenu())});
