/* ================= Administração ================= */
/* Cuidado deixou de ser um módulo: cada parte tem o seu (17/10/2026) */
const CUI=['Discipulado','Acompanhamento','Pedidos de oração'];
const AREAS_P=['Membros','Integração',...CUI,'Casas e redes','Ministérios','Kids','Ensino','Eventos','Conteúdo','Financeiro','Administração'];
/* lista acumulada de níveis, usada pelos domínios e pelo perfil (Nenhum=[], Ver, Editar, Administrar) */
const ACTS=['Ver','Editar','Administrar'];
const MX_LVLS=['Nenhum',...ACTS];
const mxLvlOf=p=>MX_LVLS[Math.min(p.length,ACTS.length)];
const ROLES={Administrador:['st-rec'],Pastor:['st-ace'],Tesoureiro:['st-int'],'Recepção':['st-sol'],'Comunicação':['st-ace'],'Apoio administrativo':['st-int'],'Cantina e loja':['st-sol']};
const IGREJAS=[{id:'g1',n:'Alva Sede — Centro',rede:'n1',main:true,lead:'Pr. Eduardo Nunes'},{id:'g2',n:'Alva Zona Norte',rede:'n1',lead:'Pr. Marcelo Reis'},{id:'g3',n:'Alva Campinas',rede:'n2',lead:'Pra. Helena Prado'}];
const ORG={id:'o1',n:'Igreja Alva',label:'Rede',co:'BR',cur:'BRL',lang:'pt-BR',tz:'America/Sao_Paulo'};
const ORGS=[{id:'o1',n:'Igreja Alva'},{id:'o2',n:'Comunidade Esperança'}];
const NETS=[{id:'n1',n:'Rede São Paulo',sup:'Rodrigo Alves',main:false,meets:[]},{id:'n2',n:'Rede Interior',sup:'Camila Duarte',main:false,meets:[]}];
/* Log de acessos: toda entrada numa organização/igreja fica registrada; SuperAdmin e SuperOperator precisam justificar (motivo e protocolo); o administrador da organização não. */
const ACCESS_LOG=[
 {actor:'Rafael Pereira',role:null,target:'Alva Sede — Centro',reason:'',protocol:'',at:'08/10/2026 · 09:03'},
 {actor:'Ana Lima',role:null,target:'Alva Sede — Centro',reason:'',protocol:'',at:'07/10/2026 · 14:40'},
 {actor:'Marcos Souza',role:null,target:'Alva Zona Norte',reason:'',protocol:'',at:'07/10/2026 · 10:12'},
 {actor:'Patrícia Oliveira',role:null,target:'Alva Sede — Centro',reason:'',protocol:'',at:'06/10/2026 · 16:28'},
 {actor:'Tiago Borges',role:'SuperAdmin',target:'Igreja Alva',reason:'',protocol:'',at:'08/10/2026 · 09:16'},
 {actor:'André Rocha',role:'SuperOperator',target:'Alva Sede — Centro',reason:'Chamado de suporte: igreja reportou erro no caixa da cafeteria',protocol:'SUP-4821',at:'06/10/2026 · 11:05'},
];
function logAccess(target,reason,protocol){const role=S.platformRole||null,actor=S.ent?S.ent.n:role==='SuperOperator'?'André Rocha':role==='SuperAdmin'?'Tiago Borges':ME.n;
 ACCESS_LOG.unshift({actor,role,target,reason:reason||'',protocol:protocol||'',at:new Date().toLocaleDateString('pt-BR')+' · '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})});}
/* ---------- Usuários e acesso ----------
 * Proposta em validação (25/12/2026). Os PAPÉIS são criados só na organização e valem em todas as igrejas: papel = nome + módulos (sem nível).
 * O NÍVEL (Ver, Editar, Admin) é da pessoa, um para tudo, com ajuste linha a linha e módulo avulso. O ALCANCE vem de onde se adiciona:
 * na igreja, só ela; na organização, todas, onde o módulo estiver habilitado. "Administrador" é pronto: tudo, sem nível, não se edita. */
const MODS=['Membros','Integração',...CUI,'Casas e redes','Ministérios','Kids','Ensino','Agenda e eventos','Espaços','Almoxarifado','Cafeteria','Restaurante','Loja','Mercado Social','Conteúdo','Comunicação','Financeiro'];
/* RPERM guarda os módulos do papel (lista cheia = o papel tem o módulo); os arquivos de domínio acrescentam os módulos deles (MODS.push). */
const RPERM={};const rp=o=>Object.fromEntries(MODS.map(m=>[m,o[m]||[]]));
const acxRp=l=>rp(Object.fromEntries(l.map(m=>[m,ACTS.slice()])));
RPERM.Administrador=acxRp(MODS);
RPERM.Pastor=acxRp(['Membros','Integração',...CUI,'Casas e redes','Ministérios','Agenda e eventos','Conteúdo']);
RPERM.Tesoureiro=acxRp(['Financeiro']);
RPERM['Recepção']=acxRp(['Membros','Integração','Agenda e eventos','Espaços']);
RPERM['Comunicação']=acxRp(['Agenda e eventos','Conteúdo','Comunicação']);
RPERM['Apoio administrativo']=acxRp(['Membros','Agenda e eventos','Espaços']);
RPERM['Cantina e loja']=acxRp(['Almoxarifado','Cafeteria','Restaurante','Loja','Mercado Social']);
const ACX_ADM='Administrador';
const ACX_LV=['Ver','Editar','Admin'];
const ACX_LVT={Ver:'Só consulta.',Editar:'Dia a dia: cria e altera.',Admin:'Tudo no módulo, inclusive excluir, aprovar e dar acesso.'};
const ACX_IDS=['g1','g2','gj','g3'];/* na ordem de CHURCHES */
const ACX_OFF={g1:['Mercado Social'],g2:['Restaurante','Loja','Mercado Social'],gj:['Cafeteria','Restaurante','Loja','Mercado Social','Almoxarifado'],g3:['Restaurante','Mercado Social']};
const acxGid=()=>ACX_IDS[S.church||0]||'g1';
const acxIsOrg=()=>!!S.plat&&S.scope==='org';
const acxChName=id=>(IGREJAS.find(g=>g.id===id)||{}).n||(CHURCHES[ACX_IDS.indexOf(id)]||{}).n||id;
const acxG=(role,lv='Editar',adj={},extra={})=>({role,lv,adj,extra});
const ACX_GRP=[['Pessoas e cuidado',['Membros','Integração',...CUI,'Disciplina','Devocional']],['Comunidade',['Casas e redes','Ministérios','Kids','Ensino']],['Operação',['Agenda e eventos','Espaços','Zeladoria','Almoxarifado','Cafeteria','Restaurante','Loja','Mercado Social']],['Comunicação',['Conteúdo','Comunicação']],['Gestão',['Financeiro','Secretaria']]];
const acxGroups=()=>{const l=ACX_GRP.map(([t,ms])=>[t,ms.filter(m=>MODS.includes(m))]),rest=MODS.filter(m=>!ACX_GRP.some(g=>g[1].includes(m)));return rest.length?[...l,['Outros',rest]]:l;};
const acxSorted=()=>acxGroups().flatMap(g=>g[1]);
const acxRoleMods=r=>acxSorted().filter(m=>r===ACX_ADM||((RPERM[r]||{})[m]||[]).length);
/* nome do módulo no cadastro Módulos e ministérios */
const acxKey=m=>m==='Agenda e eventos'?'Agenda':CUI.includes(m)?'Cuidado':m;
const acxOn=(m,gid)=>!(MODMAP.some(x=>x[0]===acxKey(m))&&!MODMIN[acxKey(m)])&&!(ACX_OFF[gid]||[]).includes(m);
/* linhas módulo → nível de um acesso: do papel, ajustada ou avulsa */
function acxLines(g){if(g.role===ACX_ADM)return acxSorted().map(m=>({m,lv:'Admin',src:'papel'}));
 const rm=acxRoleMods(g.role);
 return acxSorted().filter(m=>(rm.includes(m)&&!(g.off||{})[m])||g.extra[m]).map(m=>{if(!rm.includes(m))return {m,lv:g.extra[m],src:'avulso'};const own=g.adj[m]||g.extra[m];return {m,lv:own||g.lv,src:own&&own!==g.lv?'aj':'papel'};});}
function acxSetLv(g,m,v){if(!acxRoleMods(g.role).includes(m)){g.extra[m]=v;return;}if(g.off){const o={...g.off};delete o[m];g.off=o;}delete g.extra[m];if(v===g.lv)delete g.adj[m];else g.adj[m]=v;}
/* o que a pessoa enxerga numa igreja: organização + igreja, vale o maior nível */
function acxEff(u,gid){const out={};[u.org,u.ch[gid]].forEach(g=>g&&acxLines(g).forEach(l=>{if(!out[l.m]||ACX_LV.indexOf(l.lv)>ACX_LV.indexOf(out[l.m]))out[l.m]=l.lv;}));return out;}
const acxPerm=u=>{const e=acxEff(u,acxGid());return Object.fromEntries(MODS.map(m=>[m,e[m]?ACTS.slice(0,ACX_LV.indexOf(e[m])+1):[]]));};
const acxMainGrant=u=>{const local=u.ch[acxGid()];if(!acxIsOrg()&&local&&!(u.org&&u.org.role===ACX_ADM))return local;return u.org||Object.values(u.ch)[0]||null;};
let _uid=0;
const U=(n,e,org,ch,last,tone)=>{const u={id:'u'+(++_uid),n,e,org:org||null,ch:ch||{},last,tone,active:true};
 Object.defineProperties(u,{
  role:{get:()=>(acxMainGrant(u)||{}).role||'Sem papel',set:()=>{}},
  igs:{get:()=>u.org?IGREJAS.map(g=>g.id):Object.keys(u.ch)},
  cur:{get:()=>u.org?'g1':Object.keys(u.ch)[0]||'g1'},
  perm:{get:()=>acxPerm(u)}});
 return u;};
const USERS=[
 U('Rafael Pereira','rafael@alvaigreja.com.br',acxG(ACX_ADM,'Admin'),{},'agora','ceu'),
 U('Patrícia Oliveira','patricia@alvaigreja.com.br',acxG(ACX_ADM,'Admin'),{},'hoje','damasco'),
 U('Marcos Souza','marcos@alvaigreja.com.br',acxG('Pastor','Editar'),{},'ontem','salvia'),
 U('Juliana Prado','juliana@alvaigreja.com.br',null,{g1:acxG('Recepção','Ver')},'há 3 dias','lima'),
 U('Helena Duarte','helena@alvaigreja.com.br',acxG('Tesoureiro','Admin'),{},'há 5 h','menta'),
 U('Ana Lima','ana.lima@alvaigreja.com.br',null,{g1:acxG('Pastor','Editar',{Membros:'Admin'},{Financeiro:'Ver'})},'há 2 h','rosado'),
 U('Lucas Teixeira','lucas@alvaigreja.com.br',null,{g1:acxG('Cantina e loja','Editar',{Almoxarifado:'Admin'})},'há 1 dia','ceu'),
 U('Diego Martins','diego@alvaigreja.com.br',null,{g1:acxG('Comunicação','Editar')},'há 2 dias','menta'),
 U('Bruno Carvalho','bruno@alvaigreja.com.br',null,{g1:acxG('Apoio administrativo','Editar')},'convite enviado','salvia'),
];
const acxLive=()=>USERS.filter(u=>!u.revoked);
const acxPeople=scope=>acxLive().filter(u=>scope==='org'?u.org:u.ch[scope]||u.org).sort((a,b)=>scope==='org'?0:(a.ch[scope]?0:1)-(b.ch[scope]?0:1));
const acxRolePeople=r=>acxLive().filter(u=>[u.org,...Object.values(u.ch)].some(g=>g&&g.role===r));
const acxOrgAdmins=()=>acxLive().filter(u=>u.org&&u.org.role===ACX_ADM);
const acxLastAdmin=u=>!!u.org&&u.org.role===ACX_ADM&&acxOrgAdmins().length<2;
const idProtected=r=>r===ACX_ADM;
const LOG=[
 {u:'Rafael Pereira',a:'Excluiu',e:'Membro',x:'Bruno Carvalho',d:'2026-09-18',t:'09:12'},
 {u:'Ana Lima',a:'Editou',e:'Ministério',x:'Louvor',d:'2026-09-18',t:'08:40'},
 {u:'Marcos Souza',a:'Adicionou',e:'Item de almoxarifado',x:'Violão Yamaha',d:'2026-09-17',t:'17:02'},
 {u:'Sistema',a:'Aprovou',e:'Integração',x:'Bruno Carvalho',det:'Aceita → Integrado',d:'2026-09-17',t:'12:15'},
 {u:'Rafael Pereira',a:'Transferiu',e:'Cuidado pastoral',x:'Maria Santos',det:'para Pr. Marcos Lima',d:'2026-09-16',t:'15:30'},
];
/* campos crus de uma entrada do log (AUD-UC-11): sem tradução; os valores aqui são só para mostrar que existe */
const AUD_RAW={'Membro':['membership','Member'],'Ministério':['ministry','Ministry'],'Item de almoxarifado':['warehouse','Item'],'Integração':['membership','Integration'],'Cuidado pastoral':['pastoral','Case'],'Escala':['scheduling','Scale'],'Exceção de escala':['scheduling','MonthlyException'],'Regras de escala':['scheduling','MonthlyLimit'],'Pedido LGPD':['audit','DataSubjectRequest']};
const AUD_VB={Excluiu:'deleted',Editou:'changed',Adicionou:'created',Aprovou:'approved',Transferiu:'transferred',Alterou:'changed'};
const audHash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');};
const ACOL={Excluiu:'var(--st-rec)',Editou:'var(--st-ace)',Adicionou:'var(--st-int)',Aprovou:'var(--st-int)',Transferiu:'var(--st-sol)',Alterou:'var(--st-ace)'};
const LGPD=[{id:'l1',n:'Ricardo Santos',type:'Exportação de dados',st:'concluido',d:'2026-09-10',done:'2026-09-11'},{id:'l2',n:'Fernanda Lima',type:'Exclusão de conta',st:'pendente',d:'2026-09-15'}];
Object.assign(S,{user:null,uq:'',atab:'log',aq:'',af:'todas',acxTab:'',acxSub:null,pltOrgId:null});
const uById=id=>USERS.find(u=>u.id===id),gById=id=>IGREJAS.find(g=>g.id===id);
const uAv=(u,c='')=>`${pav(u.n,u.tone,`${c}`)}`;
const rPill=r=>{const c=(ROLES[r]||['st-sol'])[0];return `<span class="stp" style="--c:var(--${c});--b:var(--${c}-bg)"><i></i>${esc(r)}</span>`;};
const dBRs=d=>{const [y,m,dd]=d.split('-');return `${dd}/${m}/${y}`;};
const admHead=(t,sub,act)=>`<header class="ph rise"><div><p class="eb">${S.plat&&S.scope==='org'?'Organização':'Administração'}</p><h1>${t}</h1><p class="lede">${sub}</p></div><div class="pact">${act||''}</div></header>`;

/* Módulos e ministérios: cada módulo pertence a um ministério. Módulo sem ministério não é usado (some do menu) e não recebe acesso. Escolher o ministério não dá acesso a ninguém. */
const MODMAP=[['Integração','userplus','integracao'],['Cuidado','heart','cuidado'],['Kids','baby','kids'],['Ensino','book','ensino'],['Agenda','calendar','agenda'],['Espaços','building','espacos'],['Loja','bag','shop'],['Mercado Social','cart','social'],['Almoxarifado','box','almox'],['Cafeteria','coffee','cafe'],['Restaurante','chef','rest'],['Conteúdo','layers','conteudo'],['Comunicação','megaphone','comunicacao'],['Financeiro','wallet','financeiro'],['Secretaria','file','secretaria']];
const MODAREAS=MODMAP.map(m=>m[0]);
const MODMIN={'Integração':'Integração','Cuidado':'Pastoral','Kids':'Kids','Ensino':'Ensino','Agenda':'Eventos','Espaços':'Zeladoria','Loja':'Eventos','Mercado Social':'Mercado Social','Almoxarifado':'Almoxarifado','Cafeteria':'Cafeteria','Restaurante':'Cozinha','Conteúdo':'Mídia','Comunicação':'Comunicação','Secretaria':'Secretaria','Financeiro':'Financeiro'};
const modOn=nav=>{const m=MODMAP.find(x=>x[2]===nav);return !m||!!MODMIN[m[0]];};
/* ---------- peças ---------- */
const acxTag=(t,c='')=>`<span class="acx-tag ${c}">${t}</span>`;
const acxRoleTag=g=>`${rPill(g.role)}${g.role===ACX_ADM?'':`<span class="acx-lv">${g.lv}</span>`}`;
const acxTabs=(list,cur)=>`<div class="utabs rise" style="--d:2" role="tablist">${list.map(t=>`<button role="tab" class="${cur===t[0]?'on':''}" aria-selected="${cur===t[0]}" data-a="acxTab" data-v="${t[0]}">${t[1]}${t[2]!==undefined?`<small class="cnt">${t[2]}</small>`:''}</button>`).join('')}</div>`;
const ACX_SRC={papel:'do papel',aj:'ajustado',avulso:'avulso, fora do papel',org:'da organização'};
/* uma linha módulo → nível; attr liga o seletor (edição), sem attr é só leitura */
function acxLine(l,scope,attr,rm){const off=scope!=='org'&&!acxOn(l.m,scope),n=IGREJAS.filter(g=>acxOn(l.m,g.id)).length;
 const extra=off?' · não habilitado nesta igreja':scope==='org'&&n<IGREJAS.length?` · habilitado em ${n} de ${IGREJAS.length} igrejas`:'';
 return `<div class="acx-line ${off?'off':''}"><span class="acx-mod"><b>${esc(l.m)}</b><small><span class="acx-src ${l.src}">${ACX_SRC[l.src]}</span>${extra}</small></span>
  ${attr?`<select class="acx-sel" aria-label="Nível em ${esc(l.m)}" ${attr} ${off?'disabled':''}>${ACX_LV.map(v=>`<option ${v===l.lv?'selected':''}>${v}</option>`).join('')}</select>`:`<span class="acx-lv">${l.lv}</span>`}
  ${rm&&l.src==='avulso'?`<button type="button" class="ibtn sm" ${rm} aria-label="Tirar ${esc(l.m)}">${ic('x',13,2.2)}</button>`:''}</div>`;}
/* "+ Adicionar módulo" com o que está fora do papel */
function acxAddSel(g,attr){const has=acxLines(g).map(l=>l.m),rest=acxSorted().filter(m=>!has.includes(m));
 return rest.length?`<select class="acx-sel acx-add" aria-label="Adicionar módulo fora do papel" ${attr}><option value="">+ Adicionar módulo fora do papel</option>${rest.map(m=>`<option>${esc(m)}</option>`).join('')}</select>`:'';}

/* ---------- Usuários: lista ---------- */
function acxRow(u,scope){const g=scope==='org'?u.org:u.ch[scope]||u.org,st=idStatus(u);
 const from=scope==='org'?'':!u.ch[scope]?acxTag(ic('building',11,2)+'da organização','org'):u.org?acxTag('+ organização','org'):'';
 const rv=!!(scope==='org'?u.org:u.ch[scope])&&u.n!==ME_NAME&&!(scope==='org'&&acxLastAdmin(u));
 return `<div class="acx-prow"><button class="acx-row" data-a="uOpen" data-v="${u.id}">${uAv(u)}<span class="acx-who"><b>${esc(u.n)}</b><small>${esc(u.e)}</small><span class="acx-tags">${acxRoleTag(g)}${from}${st!=='Ativo'?idStatusPill(u):''}</span></span><span class="acx-go">${ic('chevR',16)}</span></button>${rv?`<button class="btn sec sm acx-rv" data-a="acxRevoke" data-v="${u.id}">Revogar acesso</button>`:''}</div>`;}
function acxList(scope){const q=norm(S.uq||''),base=acxPeople(scope).filter(u=>!q||norm(u.n+' '+u.e+' '+acxRoleTagText(u,scope)).includes(q)),list=base.filter(u=>!S.idStatusFilter||idStatus(u)===S.idStatusFilter),cnt=t=>t?base.filter(u=>idStatus(u)===t).length:base.length;
 return `<section class="card mtab acx-list"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="uq" placeholder="Buscar nome, e-mail ou papel" value="${esc(S.uq||'')}" autocomplete="off"></label>${admChips('idStatusFilter',S.idStatusFilter||'',[['','Todos',cnt('')],['Ativo','Ativos',cnt('Ativo')],['Convidado','Convidados',cnt('Convidado')],['Suspenso','Suspensos',cnt('Suspenso')]])}</div>
 ${list.map(u=>acxRow(u,scope)).join('')||'<div class="mempty"><p>Ninguém por aqui.</p><span>Mude a busca ou o filtro.</span></div>'}
 <div class="tfoot"><span>${list.length} ${list.length===1?'pessoa':'pessoas'}</span></div></section>`;}
const acxRoleTagText=(u,scope)=>((scope==='org'?u.org:u.ch[scope]||u.org)||{}).role||'';
/* por módulo: quem tem acesso nesta igreja (administradores têm tudo e aparecem uma vez só, no alto) */
function acxByModule(){const gid=acxGid(),ppl=acxPeople(gid),isAdm=u=>[u.org,u.ch[gid]].some(g=>g&&g.role===ACX_ADM),adm=ppl.filter(isAdm),rest=ppl.filter(u=>!isAdm(u)),fn=funcRows();
 const chip=(u,lv)=>`<button class="acx-pchip" data-a="uOpen" data-v="${u.id}">${pav(u.n,u.tone,'')}<span>${esc(u.n.split(' ')[0])}</span><em>${lv}</em></button>`;
 const has=(g,m)=>!!g&&acxLines(g).some(l=>l.m===m);
 const who=(u,m,lv)=>{const loc=has(u.ch[gid],m),org=has(u.org,m),note=org&&loc?' · também pela organização':org?' · vem da organização':!loc?' · para tirar, remova a função':'';
  return `<div class="acx-frow acx-mwho"><button class="acx-nm acx-mod" data-a="uOpen" data-v="${u.id}"><b>${esc(u.n)}</b><small>${lv}${note}</small></button>${loc&&u.n!==ME_NAME?`<span class="acx-fa"><button class="btn sec sm" data-a="acxRvMod" data-v="${u.id}|${esc(m)}">Revogar</button></span>`:''}</div>`;};
 return `<section class="card pc acx-adms"><p class="who">Administradores têm todos os módulos:</p><div class="acx-chips">${adm.map(u=>chip(u,u.ch[gid]?'Admin':'organização')).join('')||'<span class="who">Ninguém.</span>'}</div></section>
 ${acxGroups().map(([t,ms])=>`<p class="acx-grp">${t}</p><section class="card acx-list">${ms.map(m=>{const on=acxOn(m,gid),l=on?rest.map(u=>[u,acxEff(u,gid)[m]]).filter(x=>x[1]):[];
  if(on)fn.filter(x=>x.f==='Admin de '+m).forEach(x=>{const u=rest.find(y=>y.n===x.n)||acxLive().find(y=>y.n===x.n&&!isAdm(y));if(!u)return;const i=l.findIndex(y=>y[0]===u);if(i<0)l.push([u,'Admin · por função']);else l[i][1]='Admin · por função';});
  return `<div class="acx-mrow ${on?'':'off'}"><div class="acx-mh"><b>${esc(m)}</b><small>${!on?'não habilitado nesta igreja':l.length?`${l.length} ${l.length===1?'pessoa':'pessoas'} além dos administradores`:'só os administradores'}</small></div>${l.length?`<div>${l.map(x=>who(x[0],m,x[1])).join('')}</div>`:''}</div>`;}).join('')}</section>`).join('')}`;}
function usersList(){
 if(acxIsOrg())return acxOrgPage();
 const gid=acxGid(),tab=['modulos','func','mods'].includes(S.acxTab)?S.acxTab:'pessoas';
 const lead={func:'O que a pessoa faz porque lidera uma casa, um ministério ou uma turma.',mods:'Qual ministério responde por cada módulo nesta igreja.'}[tab];
 return `${admHead('Usuários',`Quem usa o painel em ${esc(CHURCHES[S.church].n)}. Os papéis são criados pela organização.`,`<button class="btn pri" data-a="uInvite">${ic('plus',15,2.2)}Adicionar usuário</button>`)}
 ${acxTabs([['pessoas','Pessoas',acxPeople(gid).length],['modulos','Acesso por módulo'],['func','Acesso por função'],['mods','Módulos e ministérios']],tab)}
 <div class="rise acx-body" style="--d:3">${lead?`<p class="who">${lead}</p>`:''}${tab==='modulos'?acxByModule():tab==='func'?funcTab():tab==='mods'?modsTab():acxList(gid)}</div>`;}

/* ---------- Organização: Usuários e papéis ---------- */
function acxOrgPage(){const tab=S.acxTab==='papeis'?'papeis':'usuarios',only=acxLive().filter(u=>!u.org).length;
 return `${admHead('Usuários e papéis',tab==='papeis'?'Os papéis criados aqui valem em todas as igrejas.':'Quem é adicionado aqui vale em todas as igrejas, onde o módulo estiver habilitado.',tab==='papeis'?`<button class="btn pri" data-a="acxRoleNew">${ic('plus',15,2.2)}Novo papel</button>`:`<button class="btn pri" data-a="uInvite">${ic('plus',15,2.2)}Adicionar usuário</button>`)}
 ${acxTabs([['usuarios','Usuários',acxPeople('org').length],['papeis','Papéis',Object.keys(ROLES).length]],tab)}
 <div class="rise acx-body" style="--d:3">${tab==='papeis'?acxRolesTab():acxList('org')+(only?`<p class="who">Outras ${only} pessoas têm acesso só em igrejas específicas. Elas são adicionadas e alteradas dentro de cada igreja.</p>`:'')}</div>`;}
function acxRolesTab(){return `<div class="acx-roles">${Object.keys(ROLES).map(r=>{const adm=r===ACX_ADM,q=acxRolePeople(r).length,ms=acxRoleMods(r);
 return `<article class="card acx-rc"><div class="acx-rh">${rPill(r)}<small>${q} ${q===1?'pessoa':'pessoas'}</small></div>
 ${adm?`<p class="who">Tudo, inclusive Usuários e Parâmetros.</p><div class="acx-ra"><small class="who">${ic('lock',12)} Papel pronto: não se edita nem exclui.</small></div>`
 :`<div class="acx-chips">${ms.map(m=>acxTag(esc(m))).join('')||'<span class="who">Nenhum módulo.</span>'}</div><div class="acx-ra"><button class="btn sec sm" data-a="acxRoleEdit" data-v="${esc(r)}">${ic('pen',13)}Editar</button>${q?'<small class="who">Em uso: não dá para excluir</small>':`<button class="btn sec sm" data-a="acxRoleDel" data-v="${esc(r)}">${ic('x',13)}Excluir</button>`}</div>`}</article>`;}).join('')}</div>`;}
function acxRoleForm(r){const before=new Set(r?acxRoleMods(r):[]),q=r?acxRolePeople(r).length:0;
 openDlg(`${dlgHead(r?'Editar papel':'Novo papel','Vale em todas as igrejas da organização.')}<form id="acxRF" class="fgrid one" novalidate>
 <label class="fld"><span class="fl">Nome do papel</span><input name="n" maxlength="60" value="${esc(r||'')}" placeholder="Ex.: Tesoureiro" autocomplete="off"><span class="err"></span></label>
 <div class="fld"><span class="fl">Módulos que este papel acessa</span>${acxGroups().map(([t,ms])=>`<p class="acx-grp">${t}</p><div class="acx-checks">${ms.map(m=>`<label class="acx-chk"><input type="checkbox" name="m" value="${esc(m)}" ${before.has(m)?'checked':''}><span>${esc(m)}</span></label>`).join('')}</div>`).join('')}<span class="err"></span></div>
 <p class="hint">O nível (Ver, Editar ou Admin) é escolhido por pessoa, na hora de adicionar.</p>
 <div class="dfoot acx-dfoot"><div class="acx-warn" id="acxRW" hidden></div><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${r?'Salvar':'Criar papel'}</button></div></form>`,'lg');
 const f=$('#acxRF'),picked=()=>[...f.querySelectorAll('[name=m]:checked')].map(x=>x.value);
 const warn=()=>{const w=$('#acxRW');if(!q)return;const now=picked(),add=now.filter(m=>!before.has(m)),del=[...before].filter(m=>!now.includes(m));w.hidden=false;w.classList.toggle('chg',!!(add.length||del.length));
  w.innerHTML=`${ic('alert',15,2)}<span><b>${q} ${q===1?'pessoa tem':'pessoas têm'} este papel</b>${add.length||del.length?` e ${q===1?'recebe':'recebem'} a mudança na hora.`:'. O que mudar aqui vale para '+(q===1?'ela':'elas')+'.'}${add.length?` Passa a ter ${esc(add.join(', '))}, no nível de cada pessoa.`:''}${del.length?` Deixa de ter ${esc(del.join(', '))}.`:''}</span>`;};
 f.addEventListener('change',warn);f.addEventListener('input',e=>{e.target.closest('.fld')?.classList.remove('bad');});warn();
 f.addEventListener('submit',e=>{e.preventDefault();const n=f.elements.n.value.trim(),ms=picked();
  if(!n){fBad(f,'n','Dê um nome ao papel').focus();return;}
  if(Object.keys(ROLES).some(k=>k!==r&&norm(k)===norm(n))){fBad(f,'n','Já existe um papel com esse nome').focus();return;}
  if(!ms.length){toast('Marque ao menos um módulo');return;}
  if(r&&n!==r){ROLES[n]=ROLES[r];delete ROLES[r];delete RPERM[r];USERS.forEach(u=>[u.org,...Object.values(u.ch)].forEach(g=>{if(g&&g.role===r)g.role=n;}));}
  if(!r)ROLES[n]=['st-sol'];
  RPERM[n]=acxRp(ms);closeDlg();admRe();toast(r?`Papel ${n} salvo${q?` · ${q} ${q===1?'pessoa atualizada':'pessoas atualizadas'}`:''}`:`Papel ${n} criado`);});}

/* ---------- adicionar usuário (ou alterar papel e nível) ---------- */
function acxPool(scope){const demo=[{id:'id-demo-account',n:'Camila Torres',e:'camila@exemplo.com',st:'integrado',tit:true,tone:'ceu',app:{st:'ativo'}},{id:'id-demo-invite',n:'Felipe Moraes',e:'felipe@exemplo.com',st:'integrado',tit:true,tone:'menta',app:{st:'sem conta'}},{id:'id-demo-email',n:'Paula Mendes',e:'',st:'integrado',tit:true,tone:'damasco',app:{st:'sem conta'}}];
 const out=new Map();
 [...demo,...MEMBERS.filter(m=>m.st==='integrado'&&m.tit)].forEach(m=>{if(acxLive().some(u=>u.memberId===m.id||m.e&&u.e===m.e||u.n===m.n))return;out.set(m.n,{n:m.n,e:m.e||'',tone:m.tone,mid:m.id,acc:!!(m.app&&m.app.st==='ativo')});});
 acxLive().filter(u=>!(scope==='org'?u.org:u.ch[scope])).forEach(u=>out.set(u.n,{n:u.n,e:u.e,tone:u.tone,user:u,acc:u.last!=='convite enviado'}));
 return [...out.values()];}
function acxGrantForm(uid,scope){
 const org=scope==='org',u=uid?uById(uid):null,cur=u?(org?u.org:u.ch[scope]):null;
 const g=cur?acxG(cur.role,cur.lv,{...cur.adj},{...cur.extra}):acxG('','Ver');
 let person=u?{n:u.n,e:u.e,tone:u.tone,user:u,acc:true}:null,q='';const pool=u?[]:acxPool(scope),where=org?'todas as igrejas':CHURCHES[S.church].n;
 openDlg(`${dlgHead(cur?'Alterar papel e nível':'Adicionar usuário',org?'Vale em todas as igrejas, onde o módulo estiver habilitado.':'Vale só em '+esc(where)+'.')}<form id="acxF" class="fgrid one" novalidate>
 <div class="fld" id="acxWho"></div>
 <div class="fld"><span class="fl">Papel${org?'':' <small>criado pela organização</small>'}</span><div class="acx-opts" id="acxRoles"></div></div>
 <div class="fld" id="acxLvW"></div>
 <div id="acxPrev"></div>
 <div class="dfoot acx-dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" id="acxOk">${cur?'Salvar':'Adicionar usuário'}</button></div></form>`,'lg');
 const f=$('#acxF');
 const who=()=>{const w=$('#acxWho');
  if(person){w.innerHTML=`<span class="fl">Pessoa</span><div class="acx-sel-p">${pav(person.n,person.tone||'menta','')}<span class="acx-mod"><b>${esc(person.n)}</b><small>${esc(person.e||'Sem e-mail no cadastro')}${person.acc?'':' · vai receber convite por e-mail'}</small></span>${u?'':'<button type="button" class="lnk" data-acx="swap">Trocar</button>'}</div>`;return;}
  w.innerHTML=`<span class="fl">${org?'Pessoa (membro de qualquer igreja)':'Membro da igreja'}</span><label class="sbox">${ic('search',15)}<input id="acxQ" placeholder="Buscar pelo nome" autocomplete="off" value="${esc(q)}"></label><div class="pick" id="acxP"></div>`;list();};
 const list=()=>{const l=pool.filter(p=>!q||norm(p.n+' '+p.e).includes(norm(q))).slice(0,q?6:4);
  $('#acxP').innerHTML=l.map(p=>`<button type="button" class="pk acx-pk" data-acx="p" data-v="${esc(p.n)}" ${p.e?'':'disabled'}>${pav(p.n,p.tone||'menta','')}<span><b>${esc(p.n)}</b><small>${p.e?esc(p.e):'Sem e-mail: complete no cadastro do membro'}</small></span></button>`).join('')||'<p class="who">Nenhum membro encontrado.</p>';};
 const body=()=>{const adm=g.role===ACX_ADM;
  $('#acxRoles').innerHTML=Object.keys(ROLES).map(r=>{const n=acxRoleMods(r).length;return `<button type="button" class="acx-opt ${g.role===r?'on':''}" aria-pressed="${g.role===r}" data-acx="r" data-v="${esc(r)}"><b>${esc(r)}</b><small>${r===ACX_ADM?'tudo':n+(n===1?' módulo':' módulos')}</small></button>`;}).join('');
  $('#acxLvW').hidden=adm||!g.role;
  $('#acxLvW').innerHTML=`<span class="fl">Nível</span><div class="segc acx-seg">${ACX_LV.map(v=>`<button type="button" aria-pressed="${g.lv===v}" data-acx="l" data-v="${v}">${v}</button>`).join('')}</div><span class="hint">${ACX_LVT[g.lv]} Um nível para todos os módulos; ajuste abaixo só o que for diferente.</span>`;
  $('#acxPrev').innerHTML=!g.role?'<p class="who">Escolha o papel para ver os módulos.</p>':adm?'<div class="acx-warn">'+ic('shield',15,2)+'<span><b>Administrador tem tudo</b>, inclusive Usuários e Parâmetros. Não há nível para escolher.</span></div>'
   :`<p class="fl">O que a pessoa vai ter</p><div class="acx-lines">${acxLines(g).map(l=>acxLine(l,scope,`data-acxm="${esc(l.m)}"`,`data-acx="x" data-v="${esc(l.m)}"`)).join('')}</div>${acxAddSel(g,'data-acxnew="1"')}`;};
 who();body();
 f.addEventListener('input',e=>{if(e.target.id==='acxQ'){q=e.target.value;list();}});
 f.addEventListener('click',e=>{const b=e.target.closest('[data-acx]');if(!b)return;const k=b.dataset.acx,v=b.dataset.v;
  if(k==='p'){person=pool.find(p=>p.n===v);who();return;}
  if(k==='swap'){person=null;who();return;}
  if(k==='r'&&g.role!==v){g.role=v;g.adj={};g.off={};const rm=acxRoleMods(v);Object.keys(g.extra).forEach(m=>{if(rm.includes(m))delete g.extra[m];});}
  if(k==='l'){g.lv=v;Object.keys(g.adj).forEach(m=>{if(g.adj[m]===v)delete g.adj[m];});}
  if(k==='x')delete g.extra[v];
  body();});
 f.addEventListener('change',e=>{const t=e.target;if(t.dataset.acxm!==undefined){acxSetLv(g,t.dataset.acxm,t.value);body();}else if(t.dataset.acxnew!==undefined&&t.value){acxSetLv(g,t.value,g.lv);body();}});
 f.addEventListener('submit',e=>{e.preventDefault();
  if(!person){toast('Escolha a pessoa');return;}
  if(!g.role){toast('Escolha o papel');return;}
  if(g.role===ACX_ADM){g.lv='Admin';g.adj={};g.extra={};}
  let x=person.user||USERS.find(y=>person.mid&&y.memberId===person.mid||person.e&&y.e===person.e);
  if(org&&x&&acxLastAdmin(x)&&g.role!==ACX_ADM){toast('É o último administrador: adicione outro antes');return;}
  const isNew=!x;
  if(!x){x=U(person.n,person.e,null,{},person.acc?'agora':'convite enviado',person.tone||'menta');x.memberId=person.mid;USERS.push(x);}
  if(x.revoked){x.revoked=false;x.active=true;x.org=null;x.ch={};}
  if(org)x.org=g;else x.ch[scope]=g;
  idRecord(x.n,cur?'Papel e nível alterados':isNew&&!person.acc?'Convite enviado':'Acesso concedido',`${org?'Organização':where} · ${g.role}${g.role===ACX_ADM?'':' · '+g.lv}`);
  closeDlg();S.user=x.id;S.idUserTab='acessos';render();window.scrollTo({top:0});toast(isNew&&!person.acc?`Convite enviado para ${x.e}`:cur?'Acesso atualizado':`${x.n.split(' ')[0]} agora tem acesso`);});}

/* ---------- ficha do usuário ---------- */
function acxCard(u,title,sub,gr,scope,edit,fromOrg){const adm=gr.role===ACX_ADM,key=`${u.id}|${scope}`;
 return `<section class="card pc acx-card"><div class="sh"><h2>${title}</h2>${edit?`<button class="btn sec sm" data-a="acxEdit" data-v="${key}">${ic('pen',13)}Alterar</button>`:acxTag(ic('lock',11,2)+'somente leitura')}</div>
 <p class="who">${sub}</p><div class="acx-tags">${acxRoleTag(gr)}</div>
 ${adm?'<p class="who">Tudo, inclusive Usuários e Parâmetros. Sem nível.</p>'
 :`<div class="acx-lines">${acxLines(gr).map(l=>acxLine(fromOrg?{...l,src:'org'}:l,scope,edit?`data-acxlv="${key}|${esc(l.m)}"`:'',edit?`data-a="acxDelExtra" data-v="${key}|${esc(l.m)}"`:'')).join('')}</div>${edit?acxAddSel(gr,`data-acxadd="${key}"`):''}`}</section>`;}
const ACX_FN={'Líder de casa':'Casas e redes','Supervisor de rede de casas':'Casas e redes','Líder de ministério':'Ministérios','Líder de time':'Ministérios','Professor':'Ensino','Discipulador':'Discipulado','Responsável pela integração':'Integração','Voluntário do Kids escalado':'Kids'};
function acxFuncCard(u){const l=funcRows().filter(x=>x.n===u.n);if(!l.length)return '';
 return `<section class="card pc acx-card"><div class="sh"><h2>Por função</h2>${acxTag(ic('lock',11,2)+'somente leitura')}</div><p class="who">Vem do que a pessoa lidera. Muda na ficha da casa, do ministério ou da turma.</p>
 <div class="acx-lines">${l.map(x=>{const sale=x.f.indexOf('Admin de ')===0;return `<div class="acx-line"><span class="acx-mod"><b>${esc(sale?x.f.slice(9):ACX_FN[x.f]||x.f)}</b><small><span class="acx-src fn">por função</span> · ${esc(sale?x.o:x.f+' · '+x.o)}</small></span><span class="acx-lv">${sale?'Admin':'só a sua'}</span></div>`;}).join('')}</div></section>`;}
function acxAccessTab(u){const org=acxIsOrg(),gid=acxGid(),local=org?u.org:u.ch[gid];
 const none=(t,d,b)=>`<section class="card pc acx-card"><h2>${t}</h2><p class="who">${d}</p><button class="btn sec" data-a="acxEdit" data-v="${u.id}|${org?'org':gid}">${ic('plus',14,2.2)}${b}</button></section>`;
 if(org){const chs=Object.entries(u.ch);
  return `${local?acxCard(u,'Em todas as igrejas','Dado pela organização. Vale onde o módulo estiver habilitado.',local,'org',true):none('Sem acesso pela organização','Para valer em todas as igrejas, adicione aqui.','Dar acesso na organização')}
  ${chs.length?`<section class="card pc acx-card"><div class="sh"><h2>Na igreja em que é membro</h2></div><p class="who">Muda dentro da igreja.</p><div class="acx-lines">${chs.map(([id,x])=>`<div class="acx-line"><span class="acx-mod"><b>${esc(acxChName(id))}</b><small>${acxLines(x).length} módulos</small></span><span class="acx-tags">${acxRoleTag(x)}</span></div>`).join('')}</div></section>`:''}
  ${acxFuncCard(u)}`;}
 return `${local?acxCard(u,'Nesta igreja',`Vale só em ${esc(CHURCHES[S.church].n)}.`,local,gid,true):u.org&&u.org.role===ACX_ADM?'':u.org?none('Sem ajuste nesta igreja','O acesso vem da organização. Se precisar de algo a mais só aqui, adicione.','Dar acesso nesta igreja'):none('Sem acesso nesta igreja','Esta pessoa não entra no painel desta igreja.','Dar acesso nesta igreja')}
 ${u.org?acxCard(u,'Da organização',`Vale em todas as igrejas; muda na organização.${local?' Onde repetir, vale o maior nível.':''}`,u.org,gid,false,true):''}
 ${acxFuncCard(u)}`;}
function userDetail(){
 const u=uById(S.user);if(!u||u.revoked){S.user=null;return usersList();}
 const org=acxIsOrg(),local=org?u.org:u.ch[acxGid()],tab=S.idUserTab==='history'?'history':'acessos',inv=u.last==='convite enviado';
 return `<nav class="crumb rise"><button class="lnk back" data-a="uBack">${org?'Usuários e papéis':'Usuários'}</button>${ic('chevR',13,2)}<span>${esc(u.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid">${uAv(u,'xl')}<div class="pn"><h1>${esc(u.n)}</h1><p>${esc(u.e)}</p></div></div>
 <div class="pact">${idStatusPill(u)}${local||org?`<div style="position:relative;margin-left:auto"><button class="ibtn" data-a="uMenu" aria-label="Mais ações">${ic('dots',18)}</button><div class="pop" id="uPop" style="right:0;top:calc(100% + 6px)"><button class="pi" data-a="uReset">${ic('key',17)}Redefinir senha</button>${inv?`<button class="pi" data-a="uResendInvite">${ic('mail',17)}Reenviar convite</button>`:''}<button class="pi" data-a="uSusp">${ic(u.active?'pause':'check',17)}${u.active?'Suspender acesso':'Reativar acesso'}</button>${local?`<hr><button class="pi danger" data-a="uDel">${ic('x',17)}${org?'Revogar acesso da organização':'Revogar acesso nesta igreja'}</button>`:''}</div></div>`:''}</div>
 <div class="ptabs" role="tablist">${[['acessos','Acessos'],['history','Histórico']].map(([k,t])=>`<button role="tab" class="${tab===k?'on':''}" aria-selected="${tab===k}" data-a="idUserTab" data-v="${k}">${t}</button>`).join('')}</div></header>
 <div class="rise acx-body" style="--d:2">${tab==='history'?idTimeline(u.n):acxAccessTab(u)}</div>`;}
/* ajuste de uma linha e módulo avulso, direto na ficha */
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;const key=t.dataset.acxlv!==undefined?t.dataset.acxlv:t.dataset.acxadd;if(key===undefined)return;
 const [uid,scope,line]=key.split('|'),u=uById(uid),g=scope==='org'?u.org:u.ch[scope],m=line||t.value;if(!g||!m)return;
 const lv=line?t.value:g.lv;acxSetLv(g,m,lv);idRecord(u.n,line?'Nível ajustado':'Módulo avulso adicionado',`${m} · ${lv}`);admRe();toast(`${m}: ${lv}`);});

function modsTab(){
 const sem=MODMAP.filter(m=>!MODMIN[m[0]]).length,quem=k=>acxPeople(acxGid()).filter(u=>MODS.some(m=>acxKey(m)===k&&acxEff(u,acxGid())[m])).length;
 return `<div class="sx-note rise" style="--d:2;--c:var(--brand-text);margin:0 0 12px">${ic('info',13,2)}<span><b>Cada módulo pertence a um ministério; sem ministério, o módulo não é usado.</b> <small>Ele some do menu e ninguém o acessa. Nos grupos de venda (Loja, Cafeteria, Restaurante e Mercado Social), o líder do ministério escolhido é Admin do módulo; nos demais, escolher o ministério não dá acesso a ninguém. O mesmo ministério pode servir a vários módulos.</small></span></div>
 ${sem?`<div class="sx-note rise" style="--d:2;--c:var(--st-sol);margin:0 0 12px">${ic('alert',13,2)}<span><b>${sem} módulo${sem>1?'s':''} sem ministério.</b> <small>Escolha abaixo para liberar o uso.</small></span></div>`:''}
 <section class="card mtab rise" style="--d:3"><div class="trow mm thead"><span>Módulo</span><span>Ministério responsável</span><span>Situação</span></div>
 ${MODMAP.map(m=>{const v=MODMIN[m[0]]||'',q=quem(m[0]);return `<div class="trow mm"><span class="tn"><span class="htile" style="--s:34px">${ic(m[1],16)}</span><span class="hn"><b>${m[0]}</b><span>${q} ${q===1?'pessoa':'pessoas'} com acesso</span></span></span>
  <label class="fld mm-sel"><span class="selw"><select data-modsel="${esc(m[0])}" aria-label="Ministério de ${esc(m[0])}"><option value="" ${v?'disabled':''}>Escolha o ministério…</option>${MINIS.map(x=>`<option ${x.n===v?'selected':''}>${esc(x.n)}</option>`).join('')}</select>${ic('updown',14)}</span></label>
  <span class="ts">${v?'<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Em uso</span>':'<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>Sem ministério · indisponível</span>'}</span></div>`;}).join('')}
 <div class="tfoot"><span>${MODMAP.length} módulos</span></div></section>`;
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.modsel===undefined)return;const m=t.dataset.modsel,was=MODMIN[m];MODMIN[m]=t.value;admRe();render();toast(was?`${m}: ministério trocado para ${t.value}`:`${m} liberado, ministério ${t.value}`);});
/* Acessos por função (IDN-P-127): a designação nasce na ficha da unidade; daqui dá para remover a função e revogar o acesso */
const fnFut=d=>!d||d>=NOWD;
function funcRows(){ensSeed();
 const off=S.fnOff||(S.fnOff=new Set()),R=(n,f,o,rm,w='')=>({n,f,o,rm,w});
 const semNinguem=(l,q)=>l.length>1?'':` ${q} fica sem líder até você escolher outro.`;
 const modsDe=m=>['Loja','Cafeteria','Restaurante','Mercado Social'].filter(mod=>MODMIN[mod]===m.n);
 const tirarLider=(m,n)=>()=>{const l=mnLeaders(m).filter(x=>x!==n);m.leaders=l;m.lead=l[0]||'';};
 const kids=ESCALAS.filter(x=>x.min==='Kids').flatMap(x=>x.dates).filter(d=>{const e=eById(d.ev);return !e||fnFut(e.d);}).flatMap(d=>d.blocks);
 return [...CASAS.flatMap(c=>c.leaders.map(n=>R(n,'Líder de casa',c.n,()=>{c.leaders=c.leaders.filter(x=>x!==n);},semNinguem(c.leaders,'A casa')))),
  ...REDES.map(r=>R(r.sup,'Supervisor de rede de casas',r.n,()=>{r.sup='';},' A rede fica sem supervisor até você escolher outro.')),
  ...MINIS.filter(m=>m.active).flatMap(m=>[...mnLeaders(m).map(n=>R(n,'Líder de ministério','Ministério de '+m.n,tirarLider(m,n),(modsDe(m).length?` Deixa também de ser Admin de ${modsDe(m).join(' e ')}.`:'')+semNinguem(mnLeaders(m),'O ministério'))),
   ...mnOpenTeams(m).map(t=>R(t.lead,'Líder de time',t.n+' · Ministério de '+m.n,()=>{t.lead='';},' O time fica sem líder até você escolher outro.'))]),
  ...S.ens.turmas.flatMap(t=>{const enc=S.ens.enc.filter(e=>e.turma===t.id);return [...new Set(enc.flatMap(e=>e.profs||[]))].filter(n=>!off.has(t.id+'|'+n)||enc.some(e=>fnFut(e.d)&&(e.profs||[]).includes(n)))
   .map(n=>R(n,'Professor',t.n,()=>{off.add(t.id+'|'+n);enc.filter(e=>fnFut(e.d)).forEach(e=>e.profs=(e.profs||[]).filter(x=>x!==n));},' Sai dos próximos encontros; os que já aconteceram continuam como estão.'));}),
  ...DISC.filter(p=>!p.gone).map(p=>[p,DISC.filter(c=>c.parent===p.id&&!c.gone).length]).filter(x=>x[1]).map(([p,q])=>R(p.n,'Discipulador',q===1?'1 discípulo':q+' discípulos',()=>{DISC.filter(c=>c.parent===p.id).forEach(c=>c.parent=p.parent);},' Os discípulos passam a ser acompanhados por quem está acima.')),
  ...INTEGS.filter(g=>g.resp).map(g=>R((MEMBERS.find(x=>x.id===g.resp)||{}).n,'Responsável pela integração','Integração '+g.n,()=>{g.resp='';},' A integração fica sem responsável.')),
  ...['Loja','Cafeteria','Restaurante','Mercado Social'].flatMap(mod=>MINIS.filter(m=>m.active&&m.n===MODMIN[mod]).flatMap(m=>mnLeaders(m).map(n=>R(n,'Admin de '+mod,'Líder do Ministério de '+m.n,tirarLider(m,n),` Esse acesso vem de liderar o ministério: a pessoa deixa também de ser líder do Ministério de ${m.n}.`+semNinguem(mnLeaders(m),'O ministério'))))),
  ...[...new Set(kids.flatMap(b=>b.members).filter(m=>m.st!=='recusado').map(m=>m.n))].map(n=>R(n,'Voluntário do Kids escalado','Kids · nos dias da escala',()=>{kids.forEach(b=>b.members=b.members.filter(m=>m.n!==n));},' Sai das próximas datas da escala do Kids.'))].filter(x=>x.n);}
const fnRevogado=n=>!!(S.fnRevoked&&S.fnRevoked.has(n))||USERS.some(u=>u.n===n&&u.revoked);
const fnProtegido=n=>n===ME_NAME||USERS.some(u=>u.n===n&&idProtected(u.role));
function acxRevogarAqui(u){const org=acxIsOrg(),gid=acxGid(),ch=CHURCHES[S.church].n;
  if(org&&acxLastAdmin(u)){toast('É o último administrador: adicione outro antes');return;}
  confirmDel({title:`Revogar o acesso de ${u.n.split(' ')[0]}?`,body:org?(Object.keys(u.ch).length?'Sai o acesso dado pela organização. O que foi dado na igreja em que é membro continua.':'A pessoa deixa de entrar no painel de todas as igrejas. Continua como membro.'):`Sai o acesso em ${ch}.${u.org?' O que vem da organização continua.':' A pessoa continua como membro.'}`,label:'Revogar acesso',why:'Ex.: a pessoa deixou a função na igreja',onConfirm:why=>{if(org)u.org=null;else delete u.ch[gid];if(!u.org&&!Object.keys(u.ch).length){u.revoked=true;u.active=false;}idRecord(u.n,'Acesso revogado',(org?'Organização':ch)+' · Motivo: '+why);S.user=null;admRe();toast('Acesso revogado');}});}
function funcTab(){const l=funcRows();return `<p class="fi-note">${ic('info',15)}<span><b>Remover</b> tira a função só naquela unidade. <b>Revogar acesso</b> tira o acesso da pessoa ao painel; o nome continua nas fichas. A função nasce onde a pessoa é designada e não dá acesso ao módulo, com uma exceção: o líder do ministério responsável por um grupo de vendas é Admin daquele módulo.</span></p>
 <section class="card mtab acx-list">${l.map((x,i)=>{const rv=fnRevogado(x.n);return `<div class="acx-frow"><span class="acx-mod"><b>${esc(x.n)}</b><small>${x.f} · ${esc(x.o)}${rv?' · acesso revogado':''}</small></span><span class="acx-fa"><button class="btn sec sm" data-a="fnRm" data-v="${i}">Remover</button>${rv||fnProtegido(x.n)?'':`<button class="btn sec sm" data-a="fnRev" data-v="${i}">Revogar acesso</button>`}</span></div>`;}).join('')}<div class="tfoot"><span>${l.length} funções</span></div></section>`;}
function fnRemover(i){const x=funcRows()[+i];if(!x)return;
 confirmDel({title:`Remover ${x.n} de ${x.f}?`,body:`${esc(x.o)}.${x.w}`,label:'Remover',onConfirm:()=>{x.rm();render();toast(`${x.n}: função removida`);}});}
function fnRevogar(i){const x=funcRows()[+i];if(!x||fnProtegido(x.n))return;const q=funcRows().filter(y=>y.n===x.n).length;
 confirmDel({title:`Revogar o acesso de ${x.n}?`,body:`Retira o papel, as áreas e ${q===1?'a função':`as ${q} funções`} nesta igreja; o acesso da organização, se houver, continua. A pessoa continua como membro, e o nome continua nas fichas marcado como acesso revogado.`,label:'Revogar acesso',why:'Ex.: a pessoa deixou a função na igreja',onConfirm:why=>{
  (S.fnRevoked||(S.fnRevoked=new Set())).add(x.n);const u=USERS.find(y=>y.n===x.n);
  if(u){u.revoked=true;u.active=false;u.org=null;u.ch={};idRecord(u.n,'Acesso revogado','Papéis e funções encerrados; conta e app mantidos · Motivo: '+why);}
  render();toast(`Acesso de ${x.n} revogado`);}});}
/* ---------- Multi-igreja ---------- */
function chpDoOpen(v,reason,protocol){S.chp=v;S.chpTab='quem';S.chpEd=null;logAccess(gById(v).n,reason,protocol);render();window.scrollTo({top:0});}
function chpJustify(v){const g=gById(v);
 openDlg(`${dlgHead('Motivo do acesso',`Carregar ${esc(g.n)} como ${S.platformRole==='SuperAdmin'?'SuperAdmin':'SuperOperator'}. Fica registrado no Log de acessos, visível ao SuperAdmin.`)}<form id="chpJustF" class="fgrid one" novalidate>${fTa('reason','Motivo','',300,{rows:3,ph:'Por que você está entrando nesta igreja?'})}${fIn('protocol','Protocolo/chamado','',{wide:1,opt:1,ph:'Ex.: SUP-1234'})}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" id="chpJustOk" disabled>Entrar</button></div></form>`,'sm');
 const f=$('#chpJustF'),ok=$('#chpJustOk');
 f.addEventListener('input',e=>{ok.disabled=!f.reason.value.trim();if(e.target.matches('textarea[maxlength]')){const em=f.querySelector(`em[data-for="${e.target.name}"]`);if(em)em.textContent=e.target.value.length+'/'+e.target.maxLength;}});
 f.addEventListener('submit',e=>{e.preventDefault();const reason=f.reason.value.trim();if(!reason)return;const protocol=f.protocol.value.trim();closeDlg();chpDoOpen(v,reason,protocol);});
 setTimeout(()=>f.reason.focus(),80);}
function multiList(){
 return `${admHead('Igrejas','Redes, igrejas e o perfil de cada uma no app',`${rpBtn('multi','igrejas')}<button class="btn pri" data-a="nAdd">${ic('plus',15,2.2)}Nova rede</button>`)}
 <section class="card kpis4 k3 rise" style="--d:1">
  <div class="k4"><span class="kl">Redes</span><span class="kv">${NETS.length}</span><span class="kd">agrupam igrejas</span></div>
  <div class="k4"><span class="kl">Igrejas</span><span class="kv">${IGREJAS.length}</span><span class="kd">${IGREJAS.filter(g=>!g.rede).length} sem rede</span></div>
  <div class="k4"><span class="kl">Acesso global</span><span class="kv">${new Set(NETS.flatMap(n=>n.glob)).size}</span><span class="kd">usuários veem a rede toda</span></div>
 </section>
 <div class="rgrid2 rise" style="--d:2">${NETS.map(n=>{const gs=IGREJAS.filter(g=>g.rede===n.id);return `<article class="card rc">
  <div class="rc1"><div><b>${esc(n.n)}</b><span>${gs.length} ${gs.length===1?'igreja':'igrejas'} · ${n.glob.length} com acesso global</span></div>
   <div style="position:relative"><button class="ibtn sm" data-a="nMenu" data-v="${n.id}" aria-label="Ações">${ic('dots',15)}</button><div class="pop" id="nPop-${n.id}" style="right:0;top:calc(100% + 4px)"><button class="pi" data-a="netRen" data-v="${n.id}">${ic('pen',16)}Renomear rede</button><button class="pi" data-a="gAdd" data-v="${n.id}">${ic('plus',16)}Adicionar igreja</button><hr><button class="pi danger" data-a="nDel" data-v="${n.id}">${ic('x',16)}Excluir rede</button></div></div></div>
  <div class="glist">${gs.map(g=>{const us=USERS.filter(u=>u.igs.includes(g.id));return `<button class="gi gi-b" data-a="chpOpen" data-v="${g.id}"><span class="dot" style="width:34px;height:34px;border-radius:10px;background:var(--brand-soft);color:var(--brand-text);display:grid;place-items:center">${ic('church',16)}</span><span class="dkt"><b>${esc(g.n)}</b><span>${us.length} usuários · perfil no app ${chpPct(g.id)}%</span></span><span class="stack sm">${us.slice(0,4).map(u=>uAv(u)).join('')}</span><span class="gi-go">${ic('chevR',16)}</span></button>`;}).join('')||'<p class="who" style="margin:0">Nenhuma igreja nesta rede.</p>'}</div>
  <div class="gglob"><span class="fl">Acesso global</span><div class="kmem">${n.glob.map(id=>{const u=uById(id);return u?`<span class="kmc">${uAv(u)}${esc(u.n)}</span>`:'';}).join('')}<button class="kmc add" data-a="nGlob" data-v="${n.id}">${ic('plus',13,2.2)}Adicionar</button></div></div>
 </article>`;}).join('')}</div>`;
}

/* ---------- Plataforma (TEN-WEB-01, 10/11/2026) ----------
 * O superusuário (SuperAdmin ou SuperOperator) cai aqui depois do login: sem organização ativa, só com os menus de plataforma
 * e a lista pesquisável de organizações, com o Entrar em cada uma. Dentro da organização aparece a faixa "Voltar à plataforma".
 * A organização "Global" nunca aparece (TEN-P-10). Dados de exemplo. */
const PLT_ORGS=[
 {id:'o1',n:'Igreja Alva',ch:3,sub:'Ativa',on:true,ci:0,co:'BR',cur:'BRL'},
 {id:'o2',n:'Comunidade Esperança',ch:1,sub:'Em teste',on:true,ci:0},
 {id:'o3',n:'Igreja Batista Vida Nova',ch:6,sub:'Em atraso',on:true,ci:0},
 {id:'o4',n:'Ministério Águas Vivas',ch:4,sub:'Ativa',on:true,ci:0},
 {id:'o5',n:'Comunidade Graça e Paz',ch:2,sub:'Suspensa',on:false,ci:0},
 {id:'o6',n:'Igreja Cristã Renovo',ch:1,sub:'Cancelada',on:false,ci:0},
];
const pltSa=()=>(S.platformRole||'SuperAdmin')==='SuperAdmin';
const pltSubPill=s=>admPill(s,s==='Ativa'?'st-int':s==='Em teste'?'st-ace':s==='Em atraso'?'st-sol':'st-rec');
function pltPage(){
 if(S.pltOrgId&&PLT_ORGS.some(o=>o.id===S.pltOrgId))return acxPltOrg();
 const q=norm(S.pltq||''),f=S.pltf||'ativas',sa=pltSa();
 const base=PLT_ORGS.filter(o=>f==='todas'||(f==='ativas')===o.on);
 const list=base.filter(o=>q.length<3||norm(o.n).includes(q));
 return `<header class="ph rise"><div><p class="eb">Plataforma</p><h1>Acesso à plataforma</h1><p class="lede">Como ${sa?'SuperAdmin':'SuperOperator'}, ao entrar numa organização você informa motivo e protocolo; fica registrado no Log de acessos${sa?'.':', visível ao SuperAdmin.'}</p>
  <p class="hint" style="margin:6px 0 0">Simular: <button class="lnk" data-a="auPlatformRole" data-v="SuperAdmin">SuperAdmin</button> · <button class="lnk" data-a="auPlatformRole" data-v="SuperOperator">SuperOperator</button></p></div>
  <div class="pact"><button class="btn sec" data-a="pltAdmin">${ic('shield',15)}Entrar na plataforma</button><button class="btn pri" data-a="pltNew">${ic('plus',15,2.2)}Nova organização</button></div></header>
 <section class="card mtab rise" style="--d:1">
  <div class="tbar"><label class="sbox">${ic('search',16)}<input id="pltq" placeholder="Buscar organização" value="${esc(S.pltq||'')}" autocomplete="off"></label>
  <div class="chips">${[['ativas','Ativas'],['inativas','Inativas'],['todas','Todas']].map(c=>`<button class="chipf ${f===c[0]?'on':''}" data-a="pltFilter" data-v="${c[0]}">${c[1]}</button>`).join('')}</div></div>
  ${q.length&&q.length<3?'<p class="hint" style="padding:0 18px 10px;margin:0">Digite ao menos 3 letras para buscar.</p>':''}
  ${list.length?`<div class="trow pltl thead"><span>Organização</span><span>Igrejas</span><span>Assinatura</span><span>Situação</span><span></span></div>${list.map(o=>`<div class="trow pltl" tabindex="0" data-a="pltOpen" data-v="${o.id}"><span class="tn"><span class="dot" style="width:34px;height:34px;border-radius:10px;background:var(--brand-soft);color:var(--brand-text);display:grid;place-items:center;flex:none">${ic('building',16)}</span><span class="hn"><b>${esc(o.n)}</b><small>${o.ch} ${o.ch===1?'igreja':'igrejas'} · ${acxPltAdmins(o).length} admin${o.co?' · '+NX_COUNTRIES[o.co].n+' · '+o.cur:''}</small></span></span><span>${o.ch}</span><span>${pltSubPill(o.sub)}</span><span>${o.on?admPill('Ativa','st-int'):admPill('Inativa','st-rec')}</span>
   <span class="hma"><button class="btn pri sm" data-a="pltEnter" data-v="${o.id}" ${o.on?'':'disabled title="Organização inativa"'}>Entrar</button><div style="position:relative"><button class="ibtn sm" data-a="pltMenu" data-v="${o.id}" aria-label="Ações de ${esc(o.n)}">${ic('dots',15)}</button><div class="pop" id="pltPop-${o.id}" style="right:0;top:calc(100% + 4px)"><button class="pi" data-a="pltEdit" data-v="${o.id}">${ic('pen',16)}Editar</button><button class="pi" data-a="pltToggle" data-v="${o.id}">${ic(o.on?'x':'check',16)}${o.on?'Inativar':'Reativar'}</button>${sa?`<hr><button class="pi danger" data-a="pltDel" data-v="${o.id}">${ic('x',16)}Excluir</button>`:''}</div></div></span></div>`).join('')}`:`<div class="tfoot" style="border-top:0;padding:36px 18px;justify-content:center"><span>Nenhuma organização encontrada.</span></div>`}
  <div class="tfoot"><span>${list.length} ${list.length===1?'organização':'organizações'}</span></div></section>`;
}
function pltAfter(){const o=$('#pltoq');if(o)o.addEventListener('input',e=>{S.pltoq=e.target.value;const p=e.target.selectionStart;render();const n=$('#pltoq');n.focus();n.setSelectionRange(p,p);});const i=$('#pltq');if(i)i.addEventListener('input',e=>{S.pltq=e.target.value;const p=e.target.selectionStart;render();const n=$('#pltq');n.focus();n.setSelectionRange(p,p);});}
const pltBar=()=>`<div class="platbar" role="status">${ic('building',15)}<span>Você está em <b>${esc(S.platOrg||'')}</b></span><button class="btn sec sm" data-a="pltBack">${ic('chevL',14,2)}Sair da organização</button></div>`;
function pltDoEnter(id,reason,protocol){const o=PLT_ORGS.find(x=>x.id===id);logAccess(o.n,reason,protocol);S.plat=true;S.scope='org';S.platFrom=true;S.platOrg=o.n;S.church=o.ci;S.active='org-dados';S.chp=null;S.seK=null;S.animated=false;render();window.scrollTo({top:0});toast(`Você está em ${o.n}`);}
function pltJustify(id,churches,done){const o=PLT_ORGS.find(x=>x.id===id);
 openDlg(`${dlgHead('Motivo do acesso',`Entrar em ${esc(o.n)} como ${pltSa()?'SuperAdmin':'SuperOperator'}. Fica registrado no Log de acessos, visível ao SuperAdmin.`)}<form id="pltJustF" class="fgrid one" novalidate>${fTa('reason','Motivo','',300,{rows:3,ph:'Por que você está entrando nesta organização?'})}${fIn('protocol','Protocolo/chamado','',{wide:1,opt:1,ph:'Ex.: SUP-1234',attr:'maxlength="100"'})}${churches&&churches.length?`<label class="fld wide"><span class="fl">Onde entrar</span><span class="selw"><select name="dest"><option value="">Organização</option>${churches.map((c,i)=>`<option value="${i}">${esc(c.n)}</option>`).join('')}</select>${ic('updown',14)}</span></label>`:''}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri" id="pltJustOk" disabled>Entrar</button></div></form>`,'sm');
 const f=$('#pltJustF'),ok=$('#pltJustOk');
 f.addEventListener('input',e=>{ok.disabled=!f.reason.value.trim();if(e.target.matches('textarea[maxlength]')){const em=f.querySelector(`em[data-for="${e.target.name}"]`);if(em)em.textContent=e.target.value.length+'/'+e.target.maxLength;}});
 f.addEventListener('submit',e=>{e.preventDefault();const reason=f.reason.value.trim();if(!reason)return;const protocol=f.protocol.value.trim(),dest=f.elements.dest?f.elements.dest.value:'';closeDlg();if(done)done(dest,reason,protocol);else pltDoEnter(id,reason,protocol);});
 setTimeout(()=>f.reason.focus(),80);}
function pltForm(id){if(!id)return pltWizard();const o=id?PLT_ORGS.find(x=>x.id===id):null;
 openDlg(`${dlgHead(o?'Editar organização':'Nova organização',o?esc(o.n):'Cria a organização, a rede principal, a primeira igreja e o primeiro administrador.')}<form id="pltF" class="fgrid" novalidate>
  ${fIn('n','Nome da organização',o?o.n:'',{wide:1})}${fIn('doc','Documento de identidade','',{wide:1,opt:1})}
  ${o?'':`<p class="fl wide" style="margin:6px 0 0">Primeira igreja</p>${fIn('cn','Nome da igreja','')}${fIn('cc','Cidade','')}<p class="fl wide" style="margin:6px 0 0">Primeiro administrador</p>${fIn('an','Nome','')}${fIn('as','Sobrenome','')}${fIn('ae','E-mail','',{wide:1})}`}
  <div class="dfoot wide"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${o?'Salvar':'Criar organização'}</button></div></form>`,o?'sm':'');
 const f=$('#pltF');f.addEventListener('input',e=>{e.target.closest('.fld')?.classList.remove('bad');});
 f.addEventListener('submit',e=>{e.preventDefault();let first=null;const n=f.n.value.trim();
  if(!n)first=fBad(f,'n','Informe o nome da organização');else if(PLT_ORGS.some(x=>x.id!==id&&norm(x.n)===norm(n)))first=fBad(f,'n','Já existe uma organização com esse nome');
  if(!o){if(!f.cn.value.trim())first=first||fBad(f,'cn','Informe o nome da igreja');if(!f.cc.value.trim())first=first||fBad(f,'cc','Informe a cidade');if(!f.an.value.trim())first=first||fBad(f,'an','Informe o nome');if(!f.as.value.trim())first=first||fBad(f,'as','Informe o sobrenome');const em=f.ae.value.trim();if(!/^\S+@\S+\.\S+$/.test(em))first=first||fBad(f,'ae',em?'E-mail inválido':'Informe o e-mail');}
  if(first){first.focus();return;}
  if(o){o.n=n;closeDlg();render();toast('Organização atualizada');return;}
  PLT_ORGS.unshift({id:'o'+(PLT_ORGS.length+1),n,ch:1,sub:'Em teste',on:true,ci:0});S.pltf='ativas';S.pltq='';closeDlg();render();toast(`Organização ${n} criada · convite enviado para ${f.ae.value.trim()} (demonstração)`);});
 setTimeout(()=>f.n.focus(),80);}
/* ---------- Plataforma: detalhe da organização e administradores ----------
 * A Igreja Alva usa os mesmos usuários da organização (o que muda aqui aparece em Usuários e papéis); as demais são dados de exemplo. */
[['o2','Sara Melo','sara@esperanca.exemplo'],['o3','João Batista','joao@vidanova.exemplo'],['o4','Lídia Ramos','lidia@aguasvivas.exemplo'],['o5','Pedro Nunes','pedro@gracaepaz.exemplo'],['o6','Marta Reis','marta@renovo.exemplo']].forEach(([id,n,e])=>{const o=PLT_ORGS.find(x=>x.id===id);o.adm=[{n,e,st:'Ativo'}];});
const acxPltAdmins=o=>o.id==='o1'?acxOrgAdmins().map(u=>({n:u.n,e:u.e,st:u.last==='convite enviado'?'Convidado':'Ativo'})):o.adm||(o.adm=[]);
/* usuários da organização: quem tem acesso na organização, com o papel (administradores e os demais papéis) */
[['o2','Paulo Arantes','paulo@esperanca.exemplo','Pastor','Ativo'],['o3','Débora Farias','debora@vidanova.exemplo','Tesoureiro','Ativo'],['o3','Natália Cruz','natalia@vidanova.exemplo','Secretário','Convidado'],['o4','Samuel Rios','samuel@aguasvivas.exemplo','Pastor','Ativo']].forEach(([id,n,e,ac,st])=>{const o=PLT_ORGS.find(x=>x.id===id);(o.oth||(o.oth=[])).push({n,e,ac,st});});
const acxPltOrgUsers=o=>o.id==='o1'?acxLive().filter(u=>u.org).map(u=>({n:u.n,e:u.e,ac:u.org.role,st:idStatus(u)})):[...acxPltAdmins(o).map(a=>({...a,ac:ACX_ADM})),...(o.oth||[])];
/* usuários das igrejas: lista à parte da dos usuários da organização; um registro por pessoa e igreja */
[['o2',[['Davi Lopes','davi@esperanca.exemplo','Sede','Secretaria','Ativo'],['Ana Prates','ana@esperanca.exemplo','Sede','Financeiro','Convidado']]],['o3',[['Rute Campos','rute@vidanova.exemplo','Sede','Admin','Ativo'],['Caio Duarte','caio@vidanova.exemplo','Zona Leste','Secretaria','Suspenso']]],['o4',[['Noemi Prado','noemi@aguasvivas.exemplo','Sede','Admin','Ativo']]],['o5',[['Igor Lima','igor@gracaepaz.exemplo','Sede','Secretaria','Ativo']]],['o6',[['Bia Souza','bia@renovo.exemplo','Sede','Admin','Ativo']]]].forEach(([id,l])=>{PLT_ORGS.find(x=>x.id===id).usr=l.map(([n,e,ig,ac,st])=>({n,e,ig,ac,st}));});
const acxPltUsers=o=>o.id==='o1'?acxLive().filter(u=>!(u.org&&u.org.role===ACX_ADM)).flatMap(u=>Object.keys(u.ch).map(g=>({n:u.n,e:u.e,ig:(IGREJAS.find(x=>x.id===g)||{n:g}).n,ac:u.ch[g].role,st:idStatus(u),g}))):o.usr||(o.usr=[]);
function acxPltOrg(){const o=PLT_ORGS.find(x=>x.id===S.pltOrgId),l=acxPltAdmins(o),tab=['adm','usr'].includes(S.pltOrgTab)?S.pltOrgTab:'dados',us=acxPltUsers(o);
 const q=norm(S.pltoq||''),hit=t=>q.length<3||norm(t).includes(q),busca=ph=>`<label class="sbox">${ic('search',16)}<input id="pltoq" placeholder="${ph}" value="${esc(S.pltoq||'')}" autocomplete="off"></label>`,nada='<div class="mempty"><p>Nada encontrado.</p><span>Confira o nome ou o e-mail.</span></div>';
 const ou=acxPltOrgUsers(o),ul=us.map((a,i)=>[a,i]).filter(x=>hit(x[0].n+' '+x[0].e+' '+x[0].ig)),al=ou.map((a,i)=>[a,i]).filter(x=>hit(x[0].n+' '+x[0].e));
 const usr=`<section class="card mtab acx-list"><div class="tbar">${busca('Buscar nome, e-mail ou igreja')}</div>
  ${ul.map(([a,i])=>`<div class="acx-frow">${pav(a.n,TONES[a.n.length%6],'')}<span class="acx-mod"><b>${esc(a.n)}</b><small>${esc(a.e)} · ${esc(a.ig)}</small><span class="acx-tags">${rPill(a.ac)}${admPill(a.st,a.st==='Ativo'?'st-int':a.st==='Convidado'?'st-sol':'st-rec')}</span></span><span class="acx-fa">${a.st==='Convidado'?`<button class="btn sec sm" data-a="pltAdmResend" data-v="${i}">${ic('mail',13)}Reenviar convite</button>`:''}<button class="btn sec sm" data-a="pltUsrDel" data-v="${i}">Remover</button></span></div>`).join('')||(us.length?nada:'<div class="mempty"><p>Nenhum usuário nas igrejas.</p><span>Os acessos são dados em cada igreja.</span></div>')}
  <div class="tfoot"><span>${ul.length} ${ul.length===1?'acesso':'acessos'}</span></div></section>`;
 const adm=`<section class="card mtab acx-list"><div class="tbar">${busca('Buscar nome ou e-mail')}<button class="btn pri sm" data-a="pltAdmAdd" style="margin-left:auto">${ic('plus',14,2.2)}Adicionar administrador</button></div>
  ${al.map(([a,i])=>`<div class="acx-frow">${pav(a.n,TONES[a.n.length%6],'')}<span class="acx-mod"><b>${esc(a.n)}</b><small>${esc(a.e)}</small><span class="acx-tags">${rPill(a.ac)}${admPill(a.st,a.st==='Ativo'?'st-int':a.st==='Convidado'?'st-sol':'st-rec')}</span></span><span class="acx-fa">${a.st==='Convidado'?`<button class="btn sec sm" data-a="pltAdmResend" data-v="${i}">${ic('mail',13)}Reenviar convite</button>`:''}<button class="btn sec sm" data-a="pltAdmDel" data-v="${i}" ${a.ac===ACX_ADM&&l.length<2?'disabled':''}>Remover</button></span></div>`).join('')||(ou.length?nada:'<div class="mempty"><p>Nenhum usuário na organização.</p><span>Adicione ao menos um administrador.</span></div>')}
  <div class="tfoot"><span>${al.length} ${al.length===1?'usuário':'usuários'}${l.length===1?' · há um só administrador: adicione outro antes de remover.':''}</span></div></section>`;
 const dados=`<section class="card pc"><dl class="kv grid2"><div><dt>Nome</dt><dd>${esc(o.n)}</dd></div><div><dt>Igrejas</dt><dd>${o.ch}</dd></div><div><dt>Assinatura</dt><dd>${esc(o.sub)}</dd></div><div><dt>Situação</dt><dd>${o.on?'Ativa':'Inativa'}</dd></div></dl></section>`;
 return `<nav class="crumb rise"><button class="lnk back" data-a="pltClose">Organizações</button>${ic('chevR',13,2)}<span>${esc(o.n)}</span></nav>
 <header class="card prof rise" style="--d:1"><div class="pid"><span class="htile" style="--s:56px;background:var(--brand-soft);color:var(--brand-text);flex:none">${ic('building',24)}</span><div class="pn"><h1>${esc(o.n)}</h1><p>${o.ch} ${o.ch===1?'igreja':'igrejas'}${o.co?' · '+NX_COUNTRIES[o.co].n:''}</p></div></div>
 <div class="pact">${pltSubPill(o.sub)}<button class="btn sec sm" data-a="pltEnter" data-v="${o.id}" style="margin-left:auto" ${o.on?'':'disabled'}>Entrar</button></div></header>
 <div class="utabs rise" style="--d:2" role="tablist">${[['dados','Detalhes'],['adm','Usuários da organização'],['usr','Usuários das igrejas']].map(([k,t])=>`<button role="tab" class="${tab===k?'on':''}" aria-selected="${tab===k}" data-a="pltOrgTab" data-v="${k}">${t}</button>`).join('')}</div>
 <div class="rise" style="--d:3">${tab==='dados'?dados:tab==='usr'?usr:adm}</div>`;}
function acxPltAdmForm(){const o=PLT_ORGS.find(x=>x.id===S.pltOrgId);
 openDlg(`${dlgHead('Adicionar administrador',esc(o.n)+' · recebe um convite por e-mail.')}<form id="acxPF" class="fgrid one" novalidate>${fIn('n','Nome','',{ph:'Nome e sobrenome'})}${fIn('e','E-mail','')}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Enviar convite</button></div></form>`,'sm');
 const f=$('#acxPF');f.addEventListener('input',e=>{e.target.closest('.fld')?.classList.remove('bad');});
 f.addEventListener('submit',e=>{e.preventDefault();const n=f.elements.n.value.trim(),em=f.elements.e.value.trim().toLowerCase();
  if(!n){fBad(f,'n','Informe o nome').focus();return;}if(!/^\S+@\S+\.\S+$/.test(em)){fBad(f,'e',em?'E-mail inválido':'Informe o e-mail').focus();return;}
  if(acxPltAdmins(o).some(a=>a.e.toLowerCase()===em)){fBad(f,'e','Já é administrador desta organização').focus();return;}
  if(o.id==='o1'){let u=USERS.find(x=>x.e.toLowerCase()===em);if(!u){u=U(n,em,null,{},'convite enviado',TONES[n.length%6]);USERS.push(u);}if(u.revoked){u.revoked=false;u.active=true;u.ch={};}u.org=acxG(ACX_ADM,'Admin');}
  else{o.oth=(o.oth||[]).filter(a=>a.e.toLowerCase()!==em);o.adm.push({n,e:em,st:'Convidado'});}
  closeDlg();render();toast('Convite enviado para '+em+' (demonstração)');});}
/* registrado em screens-ext-1.js junto com os demais (o A só existe depois de core-actions.js) */
const PLTA={
 pltFilter:v=>{S.pltf=v;render();},
 pltMenu:v=>{const p=$('#pltPop-'+v);closePops(p);p.classList.toggle('open');},
 pltEnter:v=>{pltJustify(v);},
 pltAdmin:()=>A.nav('parametros'),
 pltBack:()=>{S.pltOrgId=null;S.plat=true;S.scope='plat';S.platFrom=false;S.platOrg='';S.active='plat-org';S.animated=false;render();window.scrollTo({top:0});toast('Você voltou à plataforma');},
 pltNew:()=>pltForm(null),
 pltOpen:v=>{S.pltOrgId=v;S.pltOrgTab='dados';S.pltoq='';render();window.scrollTo({top:0});},
 pltClose:()=>{S.pltOrgId=null;render();window.scrollTo({top:0});},
 pltOrgTab:v=>{S.pltOrgTab=v;S.pltoq='';render();},
 pltAdmAdd:()=>acxPltAdmForm(),
 pltAdmResend:()=>toast('Convite reenviado · demonstração, nenhum e-mail enviado'),
 pltAdmDel:v=>{const o=PLT_ORGS.find(x=>x.id===S.pltOrgId),a=acxPltOrgUsers(o)[+v];if(!a)return;const adm=a.ac===ACX_ADM;if(adm&&acxPltAdmins(o).length<2)return;confirmDel({title:`Remover ${a.n}?`,body:adm?'Deixa de administrar a organização.':'Perde o acesso na organização. O acesso em igrejas específicas, se houver, continua.',label:adm?'Remover administrador':'Remover acesso',onConfirm:()=>{if(o.id==='o1'){const u=USERS.find(x=>x.e===a.e);u.org=null;if(!Object.keys(u.ch).length){u.revoked=true;u.active=false;}}else{const k=adm?o.adm:o.oth;k.splice(k.findIndex(x=>x.e===a.e),1);}render();toast(adm?'Administrador removido':'Acesso removido');}});},
 pltUsrDel:v=>{const o=PLT_ORGS.find(x=>x.id===S.pltOrgId),a=acxPltUsers(o)[+v];if(!a)return;confirmDel({title:`Remover ${a.n}?`,body:`Perde o acesso à igreja ${a.ig}.`,label:'Remover acesso',onConfirm:()=>{if(o.id==='o1'){const u=USERS.find(x=>x.e===a.e);delete u.ch[a.g];if(!u.org&&!Object.keys(u.ch).length){u.revoked=true;u.active=false;}}else o.usr.splice(+v,1);render();toast('Acesso removido');}});},
 pltEdit:v=>{closePops();pltForm(v);},
 pltToggle:v=>{closePops();const o=PLT_ORGS.find(x=>x.id===v);
  if(!o.on){o.on=true;render();toast(`${o.n} reativada`);return;}
  afcOrg(o);},
 pltDel:v=>{closePops();const o=PLT_ORGS.find(x=>x.id===v);confirmDel({title:`Excluir ${o.n}?`,body:'A organização e as igrejas dela somem do sistema. Esta ação não pode ser desfeita.',label:'Excluir organização',typed:o.n,onConfirm:()=>{PLT_ORGS.splice(PLT_ORGS.indexOf(o),1);render();toast('Organização excluída');}});},
};

/* ---------- Criar organização em três passos (TEN-WEB-01.10 a 12, 11/11/2026) ----------
 * 1 Organização · 2 Igreja principal (país, moeda, idioma e fuso pré-preenchidos e editáveis) · 3 Administrador, com os dados mínimos para ser membro.
 * O administrador vira administrador da organização e da igreja principal e é o membro nº 0001. */
const PLW_STEPS=['Organização','Igreja principal','Administradores'];
const PLW_ASK=['Nome e referência regional','A primeira igreja da organização','Administradores da organização'];
function pltWizard(){S.plw={step:1,d:{n:'',doc:'',oco:'BR',ocur:'BRL',olang:'pt-BR',otz:'America/Sao_Paulo',cn:'',co:'BR',sub:'',cc:'',cur:'BRL',lang:'pt-BR',tz:'America/Sao_Paulo',cdoc:'',cph:'',cem:'',adm:[{n:'',e:''}]}};plwShow();}
function plwBody(){const w=S.plw,d=w.d;
 if(w.step===1)return fIn('n','Nome da organização',d.n,{wide:1})+fIn('doc','Documento de identidade',d.doc,{wide:1,opt:1,hint:'Texto livre: CNPJ, CUIT, RUT, EIN… o sistema não exige formato.'})+'<p class="hint wide" style="margin:0">O país da <b>organização</b> é a referência: a moeda vem dele, e o idioma e o fuso também. As igrejas novas nascem com estes dados; o país, o idioma e o fuso da igreja podem ser outros.</p>'+nxCountrySel('oco',d.oco)+nxRegionP('o',d.oco,{cur:d.ocur,lang:d.olang,tz:d.otz});
 if(w.step===2)return '<p class="hint wide" style="margin:0">Esta é a <b>igreja principal</b> da organização: não se inativa nem se exclui. País, idioma e fuso vêm da organização e podem mudar aqui; a moeda vem do país. O endereço completo e o perfil ficam para depois.</p>'+fIn('cn','Nome da igreja',d.cn,{wide:1})
  +'<label class="fld"><span class="fl">País</span><span class="selw"><select name="co">'+Object.entries(NX_COUNTRIES).map(([k,c])=>'<option value="'+k+'"'+(k===d.co?' selected':'')+'>'+c.n+'</option>').join('')+'</select>'+ic('updown',14)+'</span></label>'
  +'<label class="fld"><span class="fl">'+NX_COUNTRIES[d.co].div+'</span><span class="selw"><select name="sub">'+nxSubOpts(d.co,d.sub)+'</select>'+ic('updown',14)+'</span><span class="err"></span></label>'
  +fIn('cc','Cidade',d.cc,{wide:1})+nxRegion(d.co,d)+fIn('cph','Telefone da igreja',d.cph,{})+fIn('cem','E-mail da igreja',d.cem,{})+fIn('cdoc','Documento de identidade da igreja',d.cdoc,{wide:1,opt:1});
 return '<p class="hint wide" style="margin:0">Um ou mais. Cada um recebe um convite por e-mail e administra a organização e todas as igrejas dela.</p>'
  +d.adm.map((a,i)=>'<div class="wide acx-adm">'+(d.adm.length>1?'<div class="acx-admh"><b>Administrador '+(i+1)+'</b><button type="button" class="lnk" data-acxrm="'+i+'">Remover</button></div>':'')+'<div class="fgrid acx-two">'+fIn('an'+i,'Nome',a.n,{ph:'Nome e sobrenome'})+fIn('ae'+i,'E-mail',a.e)+'</div></div>').join('')
  +'<div class="wide"><button type="button" class="btn sec sm" id="acxAdmAdd">'+ic('plus',14,2.2)+'Adicionar outro administrador</button></div>';}
function plwSave(f){const d=S.plw.d;[...f.elements].forEach(el=>{if(!el.name)return;const a=/^a([ne])(\d+)$/.exec(el.name);if(a){if(d.adm[+a[2]])d.adm[+a[2]][a[1]]=String(el.value).trim();return;}if(el.name in d)d[el.name]=String(el.value).trim();});}
function plwCheck(f){const d=S.plw.d,st=S.plw.step;let first=null;const bad=(n,m)=>{const el=fBad(f,n,m);first=first||el;};
 if(st===1){if(!d.n)bad('n','Informe o nome da organização');else if(PLT_ORGS.some(x=>norm(x.n)===norm(d.n)))bad('n','Já existe uma organização com esse nome');}
 if(st===2){if(!d.cn)bad('cn','Informe o nome da igreja');if(!d.sub)bad('sub','Escolha '+NX_COUNTRIES[d.co].div.toLowerCase());if(!d.cc)bad('cc','Informe a cidade');if(!d.cph)bad('cph','Informe o telefone');if(!/^\S+@\S+\.\S+$/.test(d.cem))bad('cem',d.cem?'E-mail inválido':'Informe o e-mail');}
 if(st===3)d.adm.forEach((a,i)=>{if(!a.n)bad('an'+i,'Informe o nome');if(!/^\S+@\S+\.\S+$/.test(a.e))bad('ae'+i,a.e?'E-mail inválido':'Informe o e-mail');else if(d.adm.findIndex(x=>x.e.toLowerCase()===a.e.toLowerCase())<i)bad('ae'+i,'E-mail repetido');});
 return first;}
function plwShow(){const w=S.plw,last=w.step===3;
 const stepper='<div class="evs-steps">'+PLW_STEPS.map((t,i)=>'<button type="button" class="evs-st '+(i+1<w.step?'done':'')+' '+(i+1===w.step?'on':'')+'" '+(i+1<w.step?'data-ps="'+(i+1)+'"':i+1>w.step?'disabled':'')+'><span>'+(i+1<w.step?ic('check',11,3):i+1)+'</span><em>'+t+'</em></button>').join('<i class="evs-ln"></i>')+'</div>';
 openDlg(dlgHead('Nova organização',PLW_ASK[w.step-1])+stepper+'<form id="plwF" class="fgrid" novalidate>'+plwBody()+'<div class="dfoot evs-foot wide">'+(w.step>1?'<button type="button" class="btn sec" id="plwBack">'+ic('chevL',14,2)+'Voltar</button>':'<button type="button" class="btn sec" data-a="closeDlg">Cancelar</button>')+'<button type="submit" class="btn pri">'+(last?'Criar organização':'Continuar'+ic('arrowR',14,2))+'</button></div></form>','evs');
 const f=$('#plwF');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
 document.querySelectorAll('[data-ps]').forEach(b=>b.addEventListener('click',()=>{plwSave(f);S.plw.step=+b.dataset.ps;plwShow();}));
 if(w.step===1)f.elements.oco.addEventListener('change',()=>{plwSave(f);const d=S.plw.d,c=NX_CFG[d.oco];d.ocur=c.cur;d.olang=c.lang;d.otz=c.tz[0][0];plwShow();});
 if(w.step===2)f.elements.co.addEventListener('change',()=>{plwSave(f);const d=S.plw.d,c=NX_CFG[d.co];d.sub='';d.cur=c.cur;d.lang=c.lang;d.tz=c.tz[0][0];plwShow();});
 if(w.step===3){$('#acxAdmAdd').addEventListener('click',()=>{plwSave(f);S.plw.d.adm.push({n:'',e:''});plwShow();});document.querySelectorAll('[data-acxrm]').forEach(b=>b.addEventListener('click',()=>{plwSave(f);S.plw.d.adm.splice(+b.dataset.acxrm,1);plwShow();}));}
 const bk=$('#plwBack');if(bk)bk.addEventListener('click',()=>{plwSave(f);S.plw.step--;plwShow();});
 f.addEventListener('submit',e=>{e.preventDefault();plwSave(f);const bad=plwCheck(f);if(bad){bad.focus();return;}if(!last){if(S.plw.step===1){const d=S.plw.d;d.co=d.oco;d.cur=d.ocur;d.lang=d.olang;d.tz=d.otz;d.sub='';}S.plw.step++;plwShow();return;}plwDone();});
 setTimeout(()=>{const i=f.querySelector('input');if(i)i.focus();},80);}
function plwDone(){const d=S.plw.d,id='o'+Date.now(),n=d.adm.length;PLT_ORGS.unshift({id,n:d.n,ch:1,sub:'Em teste',on:true,ci:0,co:d.oco,cur:d.ocur,adm:d.adm.map(a=>({n:a.n,e:a.e,st:'Convidado'}))});S.pltf='ativas';S.pltq='';S.plw=null;S.pltOrgId=id;S.pltOrgTab='adm';closeDlg();render();window.scrollTo({top:0});toast('Organização '+d.n+' criada · '+n+(n===1?' convite enviado':' convites enviados')+' (demonstração)');}
/* ---------- Países e regiões (domínio catalogs, 11/11/2026) ----------
 * Administração do superusuário: países, regiões, fusos e moedas. Qualquer usuário autenticado lê (nunca anônimo); só o superusuário edita.
 * Cada país entrega moeda (com casas decimais), formato de moeda e de data, idioma, fuso e código de telefone. Nada se exclui: só se inativa.
 * Sem máscara de documento nem de CEP. Dados de exemplo. */
const CTL_CUR=[{c:'BRL',n:'Real brasileiro',s:'R$',d:2,on:true},{c:'ARS',n:'Peso argentino',s:'$',d:2,on:true},{c:'CLP',n:'Peso chileno',s:'$',d:0,on:true},{c:'USD',n:'Dólar americano',s:'US$',d:2,on:true},{c:'EUR',n:'Euro',s:'€',d:2,on:true}];
const CTL_CTRY=[
 {c:'BR',n:'Brasil',kind:'Estado',tel:'55',cur:'BRL',lang:'pt-BR',date:'dd/MM/yyyy',dec:',',grp:'.',pos:'Before',sp:true,tz:['America/Sao_Paulo','America/Manaus','America/Belem','America/Fortaleza','America/Cuiaba','America/Rio_Branco'],tzd:'America/Sao_Paulo',on:true},
 {c:'AR',n:'Argentina',kind:'Província',tel:'54',cur:'ARS',lang:'es',date:'dd/MM/yyyy',dec:',',grp:'.',pos:'Before',sp:true,tz:['America/Argentina/Buenos_Aires','America/Argentina/Cordoba','America/Argentina/Mendoza'],tzd:'America/Argentina/Buenos_Aires',on:true},
 {c:'CL',n:'Chile',kind:'Região',tel:'56',cur:'CLP',lang:'es',date:'dd-MM-yyyy',dec:',',grp:'.',pos:'Before',sp:false,tz:['America/Santiago','America/Punta_Arenas','Pacific/Easter'],tzd:'America/Santiago',on:true}];
const CTL_DATES=['dd/MM/yyyy','MM/dd/yyyy','yyyy-MM-dd','dd-MM-yyyy'];
const CTL_KINDS=['Estado','Província','Região','Departamento','Prefeitura'];
const ctlOff=new Set();
const ctlSubs=c=>c.subs||(typeof NX_COUNTRIES!=='undefined'&&NX_COUNTRIES[c.c]?NX_COUNTRIES[c.c].subs:[]);
const ctlDate=p=>p.replace('dd','11').replace('MM','11').replace('yyyy','2026');
const ctlMoney=(c,cu,v)=>{const m=CTL_CUR.find(x=>x.c===cu)||CTL_CUR[0],parts=Math.abs(v).toFixed(m.d).split('.'),g=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,c.grp),num=g+(m.d?c.dec+parts[1]:''),sp=c.sp?' ':'';return c.pos==='Before'?m.s+sp+num:num+sp+m.s;};
const ctlTabs=(cur,list,act)=>'<div class="utabs rise" style="--d:2" role="tablist">'+list.map(t=>'<button role="tab" class="'+(cur===t[0]?'on':'')+'" aria-selected="'+(cur===t[0])+'" data-a="'+act+'" data-v="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
const ctlRow=(cols,cells,extra)=>'<div style="display:grid;grid-template-columns:'+cols+';gap:12px;align-items:center;padding:12px 18px;border-top:1px solid var(--surface-2)'+(extra||'')+'">'+cells.join('')+'</div>';
const ctlSel=(name,label,list,cur,o={})=>'<label class="fld'+(o.wide?' wide':'')+'"><span class="fl">'+label+'</span><span class="selw"><select name="'+name+'"'+(o.dis?' disabled':'')+'>'+list.map(x=>{const v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;return '<option value="'+esc(v)+'"'+(String(v)===String(cur)?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select>'+ic('updown',14)+'</span>'+(o.hint?'<span class="hint">'+o.hint+'</span>':'')+'<span class="err"></span></label>';
const ctlOnPill=on=>on?admPill('Ativo','st-int'):admPill('Inativo','st-rec');
function paisesPage(){
 if(S.catC)return ctlFicha();
 const tab=S.catTab||'pais',f=S.catF||'ativos';
 const head=admHead('Países e regiões','Catálogo global do sistema: países, regiões, fusos e moedas. Qualquer usuário autenticado lê; só o superusuário edita. Nada se exclui: só se inativa.',tab==='pais'?'<button class="btn pri" data-a="ctlNew">'+ic('plus',15,2.2)+'Novo país</button>':'<button class="btn pri" data-a="ctlCurNew">'+ic('plus',15,2.2)+'Nova moeda</button>');
 const tabs=ctlTabs(tab,[['pais','Países'],['moeda','Moedas']],'ctlTab');
 if(tab==='moeda'){const cols='80px minmax(0,2fr) 90px 110px 100px auto';
  return head+tabs+'<section class="card mtab rise" style="--d:3">'+ctlRow(cols,['<b>Código</b>','<b>Moeda</b>','<b>Símbolo</b>','<b>Casas decimais</b>','<b>Situação</b>','<span></span>'],';border-top:0;color:var(--ink-muted);font-size:12px')
   +CTL_CUR.map(m=>ctlRow(cols,['<b>'+m.c+'</b>','<span>'+esc(m.n)+'</span>','<span>'+esc(m.s)+'</span>','<span>'+m.d+'</span>',ctlOnPill(m.on),'<span class="hma"><button class="btn sec sm" data-a="ctlCurEdit" data-v="'+m.c+'">Editar</button><button class="btn sec sm" data-a="ctlCurTog" data-v="'+m.c+'">'+(m.on?'Inativar':'Reativar')+'</button></span>'])).join('')
   +'<div class="tfoot"><span>'+CTL_CUR.length+' moedas · as casas decimais não mudam depois de criada a moeda</span></div></section>';}
 const list=CTL_CTRY.filter(c=>f==='todos'||(f==='ativos')===c.on),cols='minmax(0,2fr) minmax(0,1.4fr) 90px 100px 100px auto';
 return head+tabs+'<section class="card mtab rise" style="--d:3"><div class="tbar"><div class="chips">'+[['ativos','Ativos'],['inativos','Inativos'],['todos','Todos']].map(c=>'<button class="chipf '+(f===c[0]?'on':'')+'" data-a="ctlF" data-v="'+c[0]+'">'+c[1]+'</button>').join('')+'</div></div>'
  +(list.length?ctlRow(cols,['<b>País</b>','<b>Moeda</b>','<b>Telefone</b>','<b>Regiões</b>','<b>Situação</b>','<span></span>'],';border-top:0;color:var(--ink-muted);font-size:12px')+list.map(c=>{const cu=CTL_CUR.find(m=>m.c===c.cur);return ctlRow(cols,['<span><b>'+esc(c.n)+'</b> <small class="soft">'+c.c+'</small></span>','<span>'+esc(cu?cu.n+' ('+cu.c+')':c.cur)+'</span>','<span>+'+c.tel+'</span>','<span>'+ctlSubs(c).length+'</span>',ctlOnPill(c.on),'<span class="hma"><button class="btn pri sm" data-a="ctlOpen" data-v="'+c.c+'">Abrir</button></span>']);}).join(''):'<div class="tfoot" style="border-top:0;padding:36px 18px;justify-content:center"><span>Nenhum país neste filtro.</span></div>')
  +'<div class="tfoot"><span>'+list.length+' '+(list.length===1?'país':'países')+'</span></div></section>';}
function ctlFicha(){
 const c=CTL_CTRY.find(x=>x.c===S.catC),t=S.catT||'dados',subs=ctlSubs(c),cu=CTL_CUR.find(m=>m.c===c.cur);
 const head=admHead(esc(c.n),c.c+' · '+c.kind.toLowerCase()+' · telefone +'+c.tel,'<button class="btn sec" data-a="ctlBack">'+ic('chevL',14,2)+'Países</button><button class="btn sec" data-a="ctlTog" data-v="'+c.c+'">'+(c.on?'Inativar país':'Reativar país')+'</button>');
 const tabs=ctlTabs(t,[['dados','Dados'],['reg','Regiões ('+subs.length+')'],['tz','Fusos ('+c.tz.length+')']],'ctlT');
 let body='';
 if(t==='dados')body='<section class="card pc rise" style="--d:3"><div class="sh"><div><h2>O que este país entrega</h2><p class="who" style="margin:4px 0 0">Quem usa o país (igreja, cadastro, dinheiro) lê estes dados; nenhum domínio guarda tabela própria.</p></div><button class="btn sec sm" data-a="ctlEdit" data-v="'+c.c+'">'+ic('pen',14)+'Editar</button></div>'
  +'<dl class="kv grid2" style="margin:0"><div><dt>Moeda padrão</dt><dd>'+esc(cu?cu.n+' ('+cu.c+')':c.cur)+'</dd></div><div><dt>Casas decimais da moeda</dt><dd>'+(cu?cu.d:'—')+'</dd></div><div><dt>Formato de moeda</dt><dd>'+esc(ctlMoney(c,c.cur,1234567.89))+'</dd></div><div><dt>Formato de data</dt><dd>'+c.date+' · '+ctlDate(c.date)+'</dd></div><div><dt>Idioma padrão</dt><dd>'+c.lang+'</dd></div><div><dt>Fuso padrão</dt><dd>'+esc(c.tzd)+'</dd></div><div><dt>Código de telefone</dt><dd>+'+c.tel+'</dd></div><div><dt>Rótulo da região</dt><dd>'+esc(c.kind)+'</dd></div></dl>'
  +'<p class="who" style="margin:14px 0 0">Não há máscara de documento nem de CEP: o documento é “documento de identidade” em texto livre e o código postal também.</p></section>';
 else if(t==='reg')body='<section class="card mtab rise" style="--d:3"><div class="tbar"><span class="who" style="margin:0">'+subs.length+' '+(subs.length===1?'região':'regiões')+'</span><button class="btn pri sm" data-a="ctlSubNew" data-v="'+c.c+'">'+ic('plus',14,2.2)+'Nova região</button></div>'
  +subs.map(([code,name])=>{const off=ctlOff.has(c.c+':'+code);return ctlRow('70px minmax(0,1fr) 100px auto',['<b>'+esc(code)+'</b>','<span>'+esc(name)+'</span>',ctlOnPill(!off),'<button class="btn sec sm" data-a="ctlSubTog" data-v="'+c.c+':'+esc(code)+'">'+(off?'Reativar':'Inativar')+'</button>']);}).join('')+'</section>';
 else body='<section class="card mtab rise" style="--d:3"><div class="tbar"><span class="who" style="margin:0">Fusos válidos para as igrejas deste país</span><button class="btn pri sm" data-a="ctlTzAdd" data-v="'+c.c+'">'+ic('plus',14,2.2)+'Adicionar fuso</button></div>'
  +c.tz.map(z=>ctlRow('minmax(0,1fr) 110px auto',['<span><b>'+esc(z)+'</b></span>',z===c.tzd?admPill('Padrão','st-int'):'<span></span>','<span class="hma">'+(z===c.tzd?'':'<button class="btn sec sm" data-a="ctlTzDef" data-v="'+c.c+'|'+z+'">Tornar padrão</button><button class="btn sec sm" data-a="ctlTzDel" data-v="'+c.c+'|'+z+'">Retirar</button>')+'</span>'])).join('')+'</section>';
 return head+(c.on?'':'<p class="who rise" style="margin:0 0 12px">País inativo: não aparece nos formulários novos, mas continua valendo para o que já o usa.</p>')+tabs+body;}
function ctlCountryForm(c){const nw=!c,v=c||{c:'',n:'',kind:'Estado',tel:'',cur:'BRL',lang:'pt-BR',date:'dd/MM/yyyy',dec:',',grp:'.',pos:'Before',sp:true};
 openDlg(dlgHead(nw?'Novo país':'Editar '+esc(c.n),nw?'Entra ativo e já aparece nos formulários.':'Código do país não muda.')+'<form id="ctlF2" class="fgrid" novalidate>'
  +(nw?fIn('c','Código do país (2 letras)',v.c,{ph:'PY',attr:'maxlength="2"'}):'')+fIn('n','Nome',v.n,{wide:nw?0:1})+ctlSel('kind','Rótulo da região',CTL_KINDS,v.kind)+fIn('tel','Código de telefone',v.tel,{ph:'55',pre:'+'})
  +ctlSel('cur','Moeda padrão',CTL_CUR.filter(m=>m.on||m.c===v.cur).map(m=>[m.c,m.n+' ('+m.c+')']),v.cur)+ctlSel('lang','Idioma padrão',NX_LANGS,v.lang)+ctlSel('date','Formato de data',CTL_DATES.map(d=>[d,d+' · '+ctlDate(d)]),v.date,{wide:1})
  +ctlSel('dec','Separador decimal',[[',','vírgula (1.234,56)'],['.','ponto (1,234.56)']],v.dec)+ctlSel('grp','Separador de milhar',[['.','ponto'],[',','vírgula'],[' ','espaço']],v.grp)+ctlSel('pos','Símbolo da moeda',[['Before','antes do valor'],['After','depois do valor']],v.pos)+ctlSel('sp','Espaço junto ao símbolo',[['1','com espaço'],['0','sem espaço']],v.sp?'1':'0')
  +(nw?fIn('tz','Fuso padrão (IANA)','',{wide:1,ph:'America/Asuncion',hint:'Depois você acrescenta os outros fusos na ficha do país.'}):'')
  +'<div class="dfoot wide"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">'+(nw?'Criar país':'Salvar')+'</button></div></form>');
 const f=$('#ctlF2');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
 f.addEventListener('submit',e=>{e.preventDefault();let first=null;const E=f.elements,bad=(n,m)=>{const el=fBad(f,n,m);first=first||el;};
  const n=E.n.value.trim();if(!n)bad('n','Informe o nome');
  if(nw){const code=E.c.value.trim().toUpperCase();if(!/^[A-Z]{2}$/.test(code))bad('c','Use 2 letras (ISO 3166-1)');else if(CTL_CTRY.some(x=>x.c===code))bad('c','Esse código já existe');if(!/^[A-Za-z_]+\/[A-Za-z_\/+-]+$/.test(E.tz.value.trim())&&E.tz.value.trim()!=='UTC')bad('tz','Informe um fuso IANA, como America/Asuncion');}
  if(!/^\d{1,5}$/.test(E.tel.value.trim()))bad('tel','Só dígitos, sem o +');
  if(E.dec.value===E.grp.value)bad('grp','O separador de milhar deve ser diferente do decimal');
  if(first){first.focus();return;}
  const o={n,kind:E.kind.value,tel:E.tel.value.trim(),cur:E.cur.value,lang:E.lang.value,date:E.date.value,dec:E.dec.value,grp:E.grp.value,pos:E.pos.value,sp:E.sp.value==='1'};
  if(nw){const tz=E.tz.value.trim();CTL_CTRY.push(Object.assign({c:E.c.value.trim().toUpperCase(),tz:[tz],tzd:tz,on:true,subs:[]},o));closeDlg();render();toast(n+' criado');}
  else{Object.assign(c,o);closeDlg();render();toast('Dados de '+n+' salvos');}});}
function ctlCurForm(m){const nw=!m;openDlg(dlgHead(nw?'Nova moeda':'Editar '+esc(m.c),nw?'Código ISO 4217 e casas decimais não mudam depois.':'Só nome e símbolo mudam; o código e as casas decimais não.')+'<form id="ctlF3" class="fgrid" novalidate>'
  +(nw?fIn('c','Código (3 letras)','',{ph:'PYG',attr:'maxlength="3"'}):'')+fIn('n','Nome',nw?'':m.n,{wide:1})+fIn('s','Símbolo',nw?'':m.s,{ph:'₲'})+ctlSel('d','Casas decimais',[0,1,2,3,4],nw?2:m.d,{dis:!nw,hint:nw?'Não muda depois de criada.':'Fixas desde a criação.'})
  +'<div class="dfoot wide"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">'+(nw?'Criar moeda':'Salvar')+'</button></div></form>','sm');
 const f=$('#ctlF3');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
 f.addEventListener('submit',e=>{e.preventDefault();let first=null;const E=f.elements,bad=(n,msg)=>{const el=fBad(f,n,msg);first=first||el;};
  if(!E.n.value.trim())bad('n','Informe o nome');if(!E.s.value.trim())bad('s','Informe o símbolo');
  if(nw){const code=E.c.value.trim().toUpperCase();if(!/^[A-Z]{3}$/.test(code))bad('c','Use 3 letras (ISO 4217)');else if(CTL_CUR.some(x=>x.c===code))bad('c','Essa moeda já existe');}
  if(first){first.focus();return;}
  if(nw){CTL_CUR.push({c:E.c.value.trim().toUpperCase(),n:E.n.value.trim(),s:E.s.value.trim(),d:+E.d.value,on:true});closeDlg();render();toast('Moeda criada');}
  else{m.n=E.n.value.trim();m.s=E.s.value.trim();closeDlg();render();toast('Moeda salva');}});}
const CTLA={
 ctlTab:v=>{S.catTab=v;render();},
 ctlF:v=>{S.catF=v;render();},
 ctlOpen:v=>{S.catC=v;S.catT='dados';render();window.scrollTo({top:0});},
 ctlBack:()=>{S.catC=null;render();window.scrollTo({top:0});},
 ctlT:v=>{S.catT=v;render();},
 ctlNew:()=>ctlCountryForm(null),
 ctlEdit:v=>ctlCountryForm(CTL_CTRY.find(x=>x.c===v)),
 ctlTog:v=>{const c=CTL_CTRY.find(x=>x.c===v);if(c.on){confirmDel({title:'Inativar '+c.n+'?',body:'O país deixa de aparecer nos formulários novos. As igrejas que já o usam continuam como estão.',label:'Inativar',onConfirm:()=>{c.on=false;render();toast(c.n+' inativado',()=>{c.on=true;render();});}});}else{c.on=true;render();toast(c.n+' reativado');}},
 ctlSubNew:v=>{const c=CTL_CTRY.find(x=>x.c===v);openDlg(dlgHead('Nova região',esc(c.n))+'<form id="ctlF4" class="fgrid one" novalidate>'+fIn('code','Código (ISO 3166-2)','',{ph:'SP',attr:'maxlength="10"'})+fIn('name','Nome','',{ph:'São Paulo'})+'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Criar região</button></div></form>','sm');
  const f=$('#ctlF4');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
  f.addEventListener('submit',e=>{e.preventDefault();let first=null;const E=f.elements,code=E.code.value.trim().toUpperCase(),name=E.name.value.trim(),subs=ctlSubs(c);
   if(!code){first=fBad(f,'code','Informe o código');}else if(subs.some(s=>s[0]===code)){first=fBad(f,'code','Esse código já existe neste país');}
   if(!name){const el=fBad(f,'name','Informe o nome');first=first||el;}
   if(first){first.focus();return;}
   if(!c.subs&&NX_COUNTRIES[c.c])NX_COUNTRIES[c.c].subs.push([code,name]);else c.subs.push([code,name]);closeDlg();render();toast(name+' criada');});},
 ctlSubTog:v=>{ctlOff.has(v)?ctlOff.delete(v):ctlOff.add(v);render();toast(ctlOff.has(v)?'Região inativada':'Região reativada');},
 ctlTzAdd:v=>{const c=CTL_CTRY.find(x=>x.c===v);openDlg(dlgHead('Adicionar fuso',esc(c.n))+'<form id="ctlF5" class="fgrid one" novalidate>'+fIn('tz','Fuso (IANA)','',{ph:'America/Recife'})+'<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Adicionar</button></div></form>','sm');
  const f=$('#ctlF5');f.addEventListener('input',e=>{const fl=e.target.closest('.fld');if(fl)fl.classList.remove('bad');});
  f.addEventListener('submit',e=>{e.preventDefault();const z=f.elements.tz.value.trim();let m='';if(!/^[A-Za-z_]+\/[A-Za-z_\/+-]+$/.test(z)&&z!=='UTC')m='Informe um fuso IANA, como America/Recife';else if(c.tz.includes(z))m='Esse fuso já está na lista';if(m){fBad(f,'tz',m).focus();return;}c.tz.push(z);closeDlg();render();toast('Fuso adicionado');});},
 ctlTzDef:v=>{const [k,z]=v.split('|'),c=CTL_CTRY.find(x=>x.c===k);c.tzd=z;render();toast('Fuso padrão: '+z);},
 ctlTzDel:v=>{const [k,z]=v.split('|'),c=CTL_CTRY.find(x=>x.c===k);c.tz.splice(c.tz.indexOf(z),1);render();toast('Fuso retirado das opções; as igrejas que o usam não mudam');},
 ctlCurNew:()=>ctlCurForm(null),
 ctlCurEdit:v=>ctlCurForm(CTL_CUR.find(x=>x.c===v)),
 ctlCurTog:v=>{const m=CTL_CUR.find(x=>x.c===v),usa=CTL_CTRY.filter(c=>c.on&&c.cur===v);if(m.on){if(usa.length){toast(m.c+' é a moeda padrão de '+usa.map(c=>c.n).join(', ')+'. Troque a moeda do país antes de inativar.');return;}m.on=false;render();toast(m.c+' inativada');}else{m.on=true;render();toast(m.c+' reativada');}}
};
Object.assign(PLTA,CTLA);

/* ---------- Auditoria & LGPD ---------- */
function auditPage(){
 const pend=LGPD.filter(x=>x.st==='pendente').length;
 return `${admHead('Auditoria e LGPD','Quem fez o quê, quando, e pedidos de dados pessoais',`<button class="btn sec" data-a="export" data-v="o CSV da auditoria">Exportar CSV</button>`)}
 <section class="card kpis4 k3 rise" style="--d:1">
  <div class="k4"><span class="kl">Ações registradas</span><span class="kv">${LOG.length}</span><span class="kd">nos últimos 7 dias</span></div>
  <div class="k4"><span class="kl">Pedidos LGPD pendentes</span><span class="kv" style="${pend?'color:var(--st-sol)':''}">${pend}</span><span class="kd">${pend?'prazo legal de 15 dias':'nada aguardando'}</span></div>
  <div class="k4"><span class="kl">Pedidos concluídos</span><span class="kv">${LGPD.filter(x=>x.st==='concluido').length}</span><span class="kd">em 2026</span></div>
 </section>
 <div class="utabs rise" style="--d:2">${[['log','Log de auditoria'],['lgpd','LGPD']].map(t=>`<button class="${S.atab===t[0]?'on':''}" data-a="aTab" data-v="${t[0]}">${t[1]}${t[0]==='lgpd'&&pend?` <small class="bdg">${pend}</small>`:''}</button>`).join('')}</div>
 <div id="abody" class="rise" style="--d:3">${S.atab==='log'?aLog():aLgpd()}</div>`;
}
function aLog(){
 const q=norm(S.aq),acts=[...new Set(LOG.map(x=>x.a))];
 const l=LOG.filter(x=>(S.af==='todas'||x.a===S.af)&&(!q||norm(x.u+' '+x.e+' '+x.x).includes(q)));
 const days={};l.forEach(x=>(days[x.d]=days[x.d]||[]).push(x));
 return `<section class="card mtab"><div class="tbar"><label class="sbox">${ic('search',16)}<input id="aq" placeholder="Buscar por usuário ou registro" value="${esc(S.aq)}" autocomplete="off"></label>
  <div class="chips">${[['todas','Todas'],...acts.map(a=>[a,a])].map(c=>`<button class="chipf ${S.af===c[0]?'on':''}" data-a="aFilter" data-v="${c[0]}">${c[0]!=='todas'?`<i style="background:${ACOL[c[0]]}"></i>`:''}${c[1]}</button>`).join('')}</div></div>
  ${l.length?Object.keys(days).sort().reverse().map(d=>`<div class="mgh" style="position:static"><span>${inDays(d)===0?'Hoje':wd(d)+', '+fmtD(d)}</span></div><ol class="alog">${days[d].map(x=>`<li tabindex="0" data-a="aLogOpen" data-v="${LOG.indexOf(x)}" style="cursor:pointer"><span class="at">${x.t}</span><span class="adot" style="background:${ACOL[x.a]}"></span><span class="ab"><span><b>${esc(x.u)}</b> <span class="aa" style="color:${ACOL[x.a]}">${x.a.toLowerCase()}</span> ${x.e.toLowerCase()} <b>${esc(x.x)}</b>${x.det?` <span class="soft">· ${esc(x.det)}</span>`:''}</span></span>${x.u==='Sistema'?'<em class="tag">Automático</em>':''}</li>`).join('')}</ol>`).join(''):'<div class="mempty"><p>Nada encontrado.</p><span>Nenhum registro corresponde a esse filtro.</span></div>'}
  <div class="tfoot"><span>Os registros são mantidos por 5 anos e não podem ser editados.</span></div></section>`;
}
function accRoleLabel(x){
 if(x.role==='SuperAdmin')return 'Super admin';
 if(x.role==='SuperOperator')return 'Super operador';
 const u=USERS.find(u=>u.n===x.actor);
 return u?u.role:'Usuário';
}
function aAccess(){
 const q=norm(S.aaq||''),role=S.aar||'todas';
 const visible=ACCESS_LOG.filter(x=>(role==='todas'||accRoleLabel(x)===role)&&(!q||norm(x.actor+' '+x.target).includes(q)));
 const roles=[...new Set(ACCESS_LOG.map(x=>accRoleLabel(x)))];
 const sig=[q,role].join('|');if(S.aaSig!==sig){S.aaSig=sig;S.aap=1;}
 const pp=8,pages=Math.max(1,Math.ceil(visible.length/pp)),c=S.aap=Math.min(Math.max(1,S.aap||1),pages),st=(c-1)*pp,list=visible.slice(st,st+pp);
 const nums=[];for(let i=1;i<=pages;i++){if(i===1||i===pages||Math.abs(i-c)<=1)nums.push(i);else if(nums[nums.length-1]!=='…')nums.push('…');}
 const pager=pages>1?`<div class="mpg" role="navigation" aria-label="Páginas"><button class="ibtn sm" data-a="aAccPage" data-v="${c-1}" ${c===1?'disabled':''} aria-label="Página anterior">${ic('chevL',14,2)}</button>${nums.map(i=>i==='…'?'<span class="mpg-e">…</span>':`<button class="mpg-n ${i===c?'on':''}" data-a="aAccPage" data-v="${i}" aria-current="${i===c?'page':'false'}">${i}</button>`).join('')}<button class="ibtn sm" data-a="aAccPage" data-v="${c+1}" ${c===pages?'disabled':''} aria-label="Próxima página">${ic('chevR',14,2)}</button></div>`:'';
 return `<section class="card mtab rise" style="--d:1">
  <div class="tbar"><label class="sbox">${ic('search',16)}<input id="aaq" placeholder="Buscar por pessoa ou organização/igreja" value="${esc(S.aaq||'')}" autocomplete="off"></label>
  <div class="chips">${[['todas','Todas',ACCESS_LOG.length],...roles.map(r=>[r,r,ACCESS_LOG.filter(x=>accRoleLabel(x)===r).length])].map(c=>`<button class="chipf ${role===c[0]?'on':''}" data-a="aAccFilter" data-v="${c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  ${list.length?`<div class="trow accl thead"><span>Pessoa</span><span>Organização/igreja</span><span>Motivo</span><span>Protocolo</span><span>Quando</span></div>${list.map(x=>`<div class="trow accl"><span class="tn">${admAv(x.actor)}<span class="hn"><b>${esc(x.actor)}</b><small>${accRoleLabel(x)}</small></span></span><span class="adm-l">${esc(x.target)}</span><span>${x.reason?esc(x.reason):'<span class="soft">—</span>'}</span><span>${x.protocol?esc(x.protocol):'<span class="soft">—</span>'}</span><span class="adm-d">${x.at}</span></div>`).join('')}`:'<div class="mempty" style="margin:0 20px 20px"><p>Nada encontrado.</p></div>'}
  <div class="tfoot"><span>${pages>1?`${st+1}–${Math.min(visible.length,st+pp)} de ${visible.length} acessos`:`${visible.length} acesso${visible.length===1?'':'s'}`} · registros mantidos por 5 anos</span>${pager}</div></section>`;
}
function aLgpd(){
 return `<section class="card mtab">
  <div class="trow lg thead"><span>Membro</span><span>Pedido</span><span>Status</span><span>Solicitado</span><span></span></div>
  ${LGPD.map(x=>{const left=15+inDays(x.d);return `<div class="trow lg"><span class="tn">${pav(x.n,x.st==='pendente'?'damasco':'ceu','')}<span><b>${esc(x.n)}</b></span></span>
   <span class="lty">${ic(x.type.startsWith('Exclus')?'x':'share',14)}${x.type}</span>
   <span class="ts">${x.st==='pendente'?`<span class="stp" style="--c:var(--st-sol);--b:var(--st-sol-bg)"><i></i>${left<=0?'Vence hoje':'Pendente · '+left+(left>1?' dias':' dia')}</span>`:`<span class="stp" style="--c:var(--st-int);--b:var(--st-int-bg)"><i></i>Concluído</span>`}</span>
   <span class="ldt">${dBRs(x.d)}${x.done?`<small>concluído ${dBRs(x.done)}</small>`:''}</span>
   <span class="hma">${x.st==='pendente'?`<button class="btn ${x.type.startsWith('Exclus')?'dang':'pri'} sm" data-a="lProc" data-v="${x.id}">Processar</button>`:`<button class="btn sec sm" data-a="export" data-v="o comprovante do pedido de ${esc(x.n)}">Comprovante</button>`}</span></div>`;}).join('')}
  <div class="tfoot"><span>A LGPD dá 15 dias para responder a cada pedido.</span></div></section>`;
}


/* ---------- Multi-igreja › perfil institucional da igreja ----------
   O que cada igreja personaliza no app: Quem somos (frase, história, valores, números, redes) e Fale com a secretaria. */
Object.assign(I,{
 instagram:'<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
 youtube:'<path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
 facebook:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
 tiktok:'<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
});
/* redes sociais: lista livre, igual ao Conecte-se do app (nome, perfil e link) */
const SOCT={instagram:['Instagram','instagram.com/'],tiktok:['TikTok','tiktok.com/@'],facebook:['Facebook','facebook.com/'],youtube:['YouTube','youtube.com/@'],x:['X','x.com/'],spotify:['Spotify','open.spotify.com/'],site:['Site',''],outra:['Outra','']};
const SOCI={site:'globe',outra:'link',x:'link',spotify:'music'};
const socIc=t=>SOCI[t]||t;
const SR=(t,n,h,u)=>({t,n,h,u});
const CHP={
 g1:{tagline:'Um lugar para encontrar Deus, crescer em comunidade e ser enviado.',story:'A Igreja Alva nasceu em 2012 com um propósito simples: ser um lugar onde pessoas encontram Deus, crescem em comunidade e são enviadas para transformar o mundo ao redor.\n\nDesde então, vimos centenas de vidas transformadas pelo Evangelho em São Paulo e região.',founded:'2012',stats:true,
  values:['Presença de Deus','Comunidade autêntica','Discipulado intencional','Missão local e global'],
  social:[SR('instagram','Instagram','@igrejaalva','instagram.com/igrejaalva'),SR('tiktok','TikTok','@igrejaalva','tiktok.com/@igrejaalva'),SR('facebook','Facebook','Igreja Alva','facebook.com/igrejaalva')],live:'youtube.com/@igrejaalva/live',
  hours:'Segunda a sexta, das 9h às 18h',wa:'(11) 99123-4455',phone:'(11) 3456-7890',email:'secretaria@alvaigreja.com.br',
  street:'Rua das Acácias',num:'500',comp:'',district:'Jardins',city:'São Paulo',sub:'SP',country:'BR',cep:'01404-000',
  requests:['Declaração de membro','Agendar batismo ou casamento','Atualizar cadastro da família','Segunda via de recibo'],
  services:[{d:'Domingo',h:'10h',n:'Culto da família'},{d:'Domingo',h:'18h30',n:'Culto de celebração'},{d:'Quarta',h:'20h',n:'Culto de oração'}]},
 g2:{tagline:'Uma família na Zona Norte, de portas abertas.',story:'',founded:'2019',stats:true,values:['Presença de Deus','Comunidade autêntica'],
  social:[SR('instagram','Instagram Zona Norte','@alvazonanorte','instagram.com/alvazonanorte')],live:'',
  hours:'Terça a sexta, das 14h às 19h',wa:'(11) 98877-1020',phone:'',email:'',
  street:'Av. Cruzeiro do Sul',num:'1800',comp:'',district:'Santana',city:'São Paulo',sub:'SP',country:'BR',cep:'02031-000',
  requests:['Declaração de membro'],services:[{d:'Domingo',h:'10h',n:'Culto da família'}]},
 g3:{tagline:'',story:'',founded:'',stats:false,values:[],social:[],live:'',
  hours:'',wa:'',phone:'',email:'',street:'',district:'',city:'Campinas',sub:'SP',country:'BR',cep:'',requests:[],services:[]},
};
const CHP_MEM={g1:1240,g2:380,g3:210},CHP_CASAS={g1:48,g2:12,g3:6};
const chpG=id=>IGREJAS.find(g=>g.id===id);
/* o que conta para "perfil completo", com a aba onde se resolve */
const CHP_CHECK=[['tagline','Frase de apresentação','quem','ap'],['story','História','quem','ap'],['values','Pelo menos 3 valores','quem','val'],['social','Uma rede social','redes','soc'],['contact','WhatsApp ou telefone','sec','at'],['email','E-mail da secretaria','sec','at'],['hours','Horário de atendimento','sec','at'],['street','Endereço','sec','end'],['services','Horário de culto','cultos','cul']];
const chpHas=(c,k)=>k==='values'?c.values.length>=3:k==='social'?c.social.length>0:k==='contact'?!!(c.wa||c.phone):k==='services'?c.services.length>0:!!String(c[k]||'').trim();
const chpMissing=id=>CHP_CHECK.filter(x=>!chpHas(CHP[id],x[0]));
const chpPct=id=>Math.round((CHP_CHECK.length-chpMissing(id).length)/CHP_CHECK.length*100);
const CHP_TABS=[['quem','Quem somos'],['sec','Secretaria'],['redes','Redes e transmissão'],['cultos','Cultos']];
const CHP_DAYS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const fmtTel=v=>{const d=String(v).replace(/\D/g,'').slice(0,11);if(d.length<3)return d;if(d.length<7)return `(${d.slice(0,2)}) ${d.slice(2)}`;return d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;};
const socUrl=(t,h)=>{h=String(h||'').trim();if(!h||!SOCT[t]||!SOCT[t][1])return '';return SOCT[t][1]+h.replace(/^@/,'');};

function chpPage(){
 const g=chpG(S.chp),c=CHP[S.chp];if(!g||!c){S.chp=null;return multiList();}
 const net=NETS.find(n=>n.id===g.rede),miss=chpMissing(S.chp),pct=chpPct(S.chp),tab=S.chpTab||'quem';
 const mt=t=>miss.filter(x=>x[2]===t).length;
 return `<nav class="crumb rise" aria-label="Você está em"><span class="soft">Organização</span>${ic('chevR',13,2)}<button class="lnk back" data-a="chpBack">${S.active==='org-redes'?NL().p:'Igrejas'}</button>${ic('chevR',13,2)}<span>${esc(g.n)}</span></nav>
 <header class="card prof cip-h rise" style="--d:1">
  <div class="pid"><span class="cip-ic">${ic('church',22)}</span><div class="pn"><h1>${esc(g.n)}</h1><p>${net?esc(net.n)+' · ':''}${esc(chpPlace(c)||'Cidade não informada')} · aparece no app para ${(CHP_MEM[S.chp]||0).toLocaleString('pt-BR')} membros</p></div></div>
  <div class="pact cip-meter" title="${pct}% do perfil preenchido"><span class="cip-ring" style="--p:${pct}"><b>${pct}%</b></span><span class="cip-mt"><b>${pct===100?'Perfil completo':'Perfil no app'}</b><span>${pct===100?'Tudo o que o app mostra está preenchido':`Falta${miss.length>1?'m':''} ${miss.length} ${miss.length>1?'itens':'item'}`}</span></span></div>
  ${miss.length?`<div class="cip-miss">${miss.map(x=>`<button class="chip" data-a="chpGo" data-v="${x[2]}|${x[3]}">${ic('plus',12,2.4)}${x[1]}</button>`).join('')}</div>`:''}
  <div class="ptabs" role="tablist">${CHP_TABS.map(t=>`<button role="tab" class="${tab===t[0]?'on':''}" aria-selected="${tab===t[0]}" data-a="chpTab" data-v="${t[0]}">${t[1]}${mt(t[0])?`<small class="warn">${mt(t[0])}</small>`:''}</button>`).join('')}<span class="tind"></span></div>
 </header>
 <div class="pgrid cip-grid rise" style="--d:2"><div class="col" id="chpBody">${chpBody()}</div>
  <aside class="card cip-prev" aria-label="Como aparece no app"><div class="cip-stage"><div class="cip-fit" id="chpFit"><div class="mv-dev"><div class="mv-ph"><div class="mv-sb" aria-hidden="true"><span>18:40</span><span class="mv-sbi"><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0"/><path d="M4 7.2a5.6 5.6 0 0 1 8 0"/><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none"/></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".5" y=".5" width="21" height="11" rx="3" stroke="currentColor" opacity=".45"/><rect x="2.5" y="2.5" width="17" height="7" rx="1.5" fill="currentColor"/><rect x="23" y="4" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".45"/></svg></span></div>
    <div class="mv-scr" id="chpPrev">${chpPrev(c)}</div>
    <nav class="mv-tabs" aria-hidden="true">${[['home','Início'],['calendar','Agenda'],['users','Grupos'],['book','Cursos'],['dots','Mais']].map((t,i)=>`<span class="${i===4?'on':''}">${ic(t[0],20,1.9)}<b>${t[1]}</b></span>`).join('')}</nav></div></div></div></div></aside></div>`;
}
const chpPvView=()=>(S.chpTab||'quem')==='sec'?'sec':'quem';

/* seção com modo leitura e modo edição (mesmo padrão do perfil do membro) */
function chpSec(k,title,sub,view,form){const ed=S.chpEd===k;
 return `<section class="card pc sec cip-sec ${ed?'editing':''}" id="chs-${k}"><div class="sh"><div><h2>${title}</h2>${sub?`<p class="who" style="margin:4px 0 0">${sub}</p>`:''}</div>${ed?'':`<button class="btn sec sm" data-a="chpEdit" data-v="${k}">${ic('pen',14)}Editar</button>`}</div>
  ${ed?`<form class="fgrid cip-f" data-chsec="${k}" novalidate>${form}<div class="dfoot"><button type="button" class="btn sec" data-a="chpCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div></form>`:view}</section>`;}
const kvv=(l,v,wide)=>`<div${wide?' class="wide"':''}><dt>${l}</dt><dd>${v?v:'<span class="soft">Não informado</span>'}</dd></div>`;
const fIn=(name,label,val,o={})=>`<label class="fld${o.wide?' wide':''}"><span class="fl">${label}${o.opt?' <small>opcional</small>':''}</span>${o.pre?`<span class="cip-pre"><span>${o.pre}</span><input name="${name}" value="${esc(val||'')}" placeholder="${o.ph||''}" autocomplete="off" ${o.attr||''}></span>`:`<input name="${name}" value="${esc(val||'')}" placeholder="${o.ph||''}" autocomplete="off" ${o.attr||''}>`}${o.hint?`<span class="hint">${o.hint}</span>`:''}<span class="err"></span></label>`;
const fTa=(name,label,val,max,o={})=>`<label class="fld wide"><span class="fl cip-cnt">${label}${o.opt?' <small>opcional</small>':''}<em data-for="${name}">${String(val||'').length}/${max}</em></span><textarea class="ta" name="${name}" maxlength="${max}" rows="${o.rows||3}" placeholder="${o.ph||''}">${esc(val||'')}</textarea>${o.hint?`<span class="hint">${o.hint}</span>`:''}<span class="err"></span></label>`;
/* lista editável: linhas com subir, descer e remover */
function fList(name,label,items,o){return `<div class="fld wide"><span class="fl">${label}${o.max?` <small>até ${o.max}</small>`:''}</span><ol class="cip-list" data-list="${name}" data-max="${o.max||99}">${items.map((v,i)=>fRow(name,v,o)).join('')}</ol><button type="button" class="btn sec sm cip-add" data-a="chpRowAdd" data-v="${name}" ${items.length>=(o.max||99)?'disabled':''}>${ic('plus',14,2.2)}${o.add}</button><span class="err"></span></div>`;}
function fSocRow(v){v=v||SR('instagram','Instagram','','');const T=SOCT[v.t]||SOCT.outra;
 return `<li class="cip-row cip-srow"><div class="cip-sg">
  <label class="fld"><span class="fl">Rede</span><span class="selw"><select name="st">${Object.entries(SOCT).map(([k,x])=>`<option value="${k}" ${k===v.t?'selected':''}>${x[0]}</option>`).join('')}</select>${ic('chevD',14)}</span></label>
  <label class="fld"><span class="fl">Nome no app</span><input name="sn" value="${esc(v.n||'')}" maxlength="28" placeholder="${T[0]}" autocomplete="off"><span class="err"></span></label>
  <label class="fld"><span class="fl">Perfil</span><input name="sh" value="${esc(v.h||'')}" maxlength="40" placeholder="@suaigreja" autocomplete="off"><span class="err"></span></label>
  <label class="fld"><span class="fl">Link</span><span class="cip-pre"><span>https://</span><input name="su" value="${esc(v.u||'')}" placeholder="${T[1]?T[1]+'suaigreja':'suaigreja.com.br'}" autocomplete="off"></span><span class="err"></span></label>
 </div><span class="cip-ra"><button type="button" class="ibtn sm" data-a="chpRowMv" data-v="-1" aria-label="Subir">${ic('arrowUp',14,2)}</button><button type="button" class="ibtn sm" data-a="chpRowMv" data-v="1" aria-label="Descer">${ic('arrowDn',14,2)}</button><button type="button" class="ibtn sm cip-rm" data-a="chpRowRm" aria-label="Remover">${ic('x',14,2)}</button></span></li>`;}
function fRow(name,v,o){if(name==='social')return fSocRow(v);o=o||CHP_LISTS[name];
 const body=name==='services'?`<span class="selw cip-day"><select name="sd" aria-label="Dia">${CHP_DAYS.map(d=>`<option ${d===(v.d||'Domingo')?'selected':''}>${d}</option>`).join('')}</select>${ic('chevD',14)}</span><input name="sh" value="${esc(v.h||'')}" placeholder="19h30" aria-label="Horário" class="cip-hr"><input name="sn" value="${esc(v.n||'')}" placeholder="Nome do culto" aria-label="Nome do culto">`:`<input name="${name}" value="${esc(v||'')}" placeholder="${o.ph}" aria-label="${o.one}" maxlength="${o.len||60}">`;
 return `<li class="cip-row">${name==='services'?'':'<span class="cip-n"></span>'}${body}<span class="cip-ra"><button type="button" class="ibtn sm" data-a="chpRowMv" data-v="-1" aria-label="Subir">${ic('arrowUp',14,2)}</button><button type="button" class="ibtn sm" data-a="chpRowMv" data-v="1" aria-label="Descer">${ic('arrowDn',14,2)}</button><button type="button" class="ibtn sm cip-rm" data-a="chpRowRm" aria-label="Remover">${ic('x',14,2)}</button></span></li>`;}
const CHP_LISTS={values:{ph:'Ex.: Comunidade autêntica',one:'Valor',len:48,max:6,add:'Adicionar valor'},requests:{ph:'Ex.: Declaração de membro',one:'Pedido',len:60,max:8,add:'Adicionar pedido'},services:{max:10,add:'Adicionar culto'},social:{max:8,add:'Adicionar rede'}};

function chpBody(){const c=CHP[S.chp],t=S.chpTab||'quem';
 if(t==='quem')return chpSec('ap','Apresentação','Abre a tela Quem somos.',
   `<dl class="kv grid">${kvv('Frase de apresentação',c.tagline?esc(c.tagline):'',1)}${kvv('História',c.story?esc(c.story).replace(/\n+/g,'<br><br>'):'',1)}</dl>`,
   `${fTa('tagline','Frase de apresentação',c.tagline,120,{rows:2,ph:'Em uma frase, quem é a igreja',hint:'Aparece em destaque no topo da tela.'})}${fTa('story','História',c.story,900,{rows:6,opt:1,ph:'Como a igreja começou e o que vive hoje',hint:'Deixe uma linha em branco para separar parágrafos.'})}
`)
  +chpSec('num','Números','Os números da igreja que abrem a tela, logo abaixo da história.',
   `<div class="cip-nums ${c.stats?'':'off'}">${chpStats(c).map(x=>`<div><b>${x[0]?esc(x[0]):'—'}</b><span>${x[1]}</span><small>${x[2]}</small></div>`).join('')}</div><p class="who cip-numst">${c.stats?ic('eye',14)+'Aparecem no app':ic('eyeOff',14)+'Ocultos no app'}</p>`,
   `${fIn('founded','Ano de fundação',c.founded,{opt:1,ph:'2012',attr:'inputmode="numeric" maxlength="4"',hint:'Membros, igrejas e Casas vêm do sistema.'})}
    <div class="fld"><span class="fl">No app</span><div class="yn" role="radiogroup" aria-label="Números no app"><label><input type="radio" name="stats" value="1" ${c.stats?'checked':''}><span>Mostrar</span></label><label><input type="radio" name="stats" value="0" ${!c.stats?'checked':''}><span>Ocultar</span></label></div></div>`)
  +chpSec('val','Nossos valores','Lista numerada, na ordem definida aqui.',
   c.values.length?`<ol class="cip-vals">${c.values.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>`:'<div class="soft-empty"><p>Nenhum valor cadastrado.</p><span class="who">Sem valores, a seção não aparece no app.</span></div>',
   fList('values','Valores',c.values,CHP_LISTS.values));
 if(t==='sec')return chpSec('at','Atendimento','Tela Fale com a secretaria.',
   `<dl class="kv grid">${kvv('Horário de atendimento',esc(c.hours),1)}${kvv('WhatsApp',esc(c.wa))}${kvv('Telefone',esc(c.phone))}${kvv('E-mail',esc(c.email),1)}</dl>`,
   `${fIn('hours','Horário de atendimento',c.hours,{wide:1,ph:'Segunda a sexta, das 9h às 18h'})}${fIn('wa','WhatsApp',c.wa,{ph:'(11) 99999-9999',attr:'inputmode="tel" data-tel',hint:'Abre a conversa pelo botão do app.'})}${fIn('phone','Telefone',c.phone,{opt:1,ph:'(11) 3333-3333',attr:'inputmode="tel" data-tel'})}${fIn('email','E-mail',c.email,{wide:1,ph:'secretaria@suaigreja.com.br',attr:'type="email" inputmode="email"'})}`)
  +chpSec('end','Endereço','Também aparece em Onde estamos.',
   `<dl class="kv grid">${kvv('Rua',esc(c.street),1)}${kvv('Número',esc(c.num))}${kvv('Complemento',esc(c.comp))}${kvv('Bairro ou distrito',esc(c.district))}${kvv('Código postal',esc(c.cep))}${kvv('Cidade',esc(c.city))}${kvv(NX_COUNTRIES[c.country||'BR'].div,esc(chpPlace({city:'',sub:c.sub,country:c.country})))}${kvv('País',esc(NX_COUNTRIES[c.country||'BR'].n))}</dl>`,
   `${fIn('street','Rua',c.street,{wide:1,ph:'Rua das Acácias'})}${fIn('num','Número',c.num,{opt:1,ph:'500'})}${fIn('comp','Complemento',c.comp,{opt:1})}${fIn('district','Bairro ou distrito',c.district,{ph:'Jardins'})}${(c.country||'BR')==='BR'?fIn('cep','Código postal',c.cep,{opt:1,ph:'00000-000',attr:'inputmode="numeric" maxlength="9" data-cep'}):fIn('cep','Código postal',c.cep,{opt:1,ph:'',attr:'maxlength="12"'})}${fIn('city','Cidade',c.city,{ph:'São Paulo'})}<label class="fld"><span class="fl">${NX_COUNTRIES[c.country||'BR'].div}</span><span class="selw"><select name="sub">${nxSubOpts(c.country||'BR',c.sub)}</select>${ic('updown',14)}</span></label><label class="fld wide"><span class="fl">País</span><input value="${esc(NX_COUNTRIES[c.country||'BR'].n)}" disabled><span class="hint">Definido ao criar a igreja. Não muda depois que a igreja tem dados, porque define a moeda e as divisões do endereço.</span></label>`)
  +chpSec('req','Pedidos mais comuns','Atalhos que o membro toca para pedir algo à secretaria.',
   c.requests.length?`<ul class="cip-reqs">${c.requests.map(v=>`<li>${esc(v)}${ic('chevR',14,2)}</li>`).join('')}</ul>`:'<div class="soft-empty"><p>Nenhum pedido cadastrado.</p><span class="who">Sem pedidos, a lista não aparece no app.</span></div>',
   fList('requests','Pedidos',c.requests,CHP_LISTS.requests));
 if(t==='redes')return chpSec('soc','Redes sociais','Aparecem em Conecte-se, na ordem definida aqui. O nome é o que o membro vê no app; sem link, ele é montado a partir do perfil.',
   c.social.length?`<div class="cip-socv">${c.social.map(x=>`<div><span class="cip-si">${ic(socIc(x.t),16)}</span><span><b>${esc(x.n)}</b><small>${esc(x.h||x.u)}</small></span></div>`).join('')}</div>`:'<div class="soft-empty"><p>Nenhuma rede cadastrada.</p><span class="who">Sem redes, a seção Conecte-se não aparece no app.</span></div>',
   fList('social','Redes',c.social,CHP_LISTS.social))
  +`<section class="card pc sec cip-sec"><div class="sh"><div><h2>Transmissão ao vivo</h2><p class="who" style="margin:4px 0 0">Os canais e horários de transmissão são gerenciados em Comunicação › Transmissões.</p></div></div><button class="lnk" data-a="nav" data-v="transmissoes">Ir para Transmissões ${ic('arrowR',14,2)}</button></section>`;
 return chpSec('cul','Horários de culto','Aparecem em Onde estamos e na tela da igreja.',
   c.services.length?`<ul class="cip-svc">${c.services.map(v=>`<li><b>${esc(v.d)}</b><span>${esc(v.h)}</span><small>${esc(v.n)}</small></li>`).join('')}</ul>`:'<div class="soft-empty"><p>Nenhum horário de culto.</p><span class="who">Cadastre ao menos um para o app mostrar quando a igreja se reúne.</span></div>',
   fList('services','Cultos',c.services,CHP_LISTS.services));
}

/* ---------- prévia do app ---------- */
const chpSvcLine=c=>{if(!c.services.length)return 'horários a definir';const by={};c.services.forEach(v=>(by[v.d]=by[v.d]||[]).push(v.h));return Object.entries(by).map(([d,h])=>`${d.toLowerCase()}s ${h.join(' e ')}`).join(' · ');};
function chpStats(c){const g=chpG(S.chp),net=IGREJAS.filter(x=>x.rede===g.rede),rn=(NETS.find(n=>n.id===g.rede)||{}).n||'rede';
 return [[c.founded,'fundação','Informado pela igreja'],[(CHP_MEM[S.chp]||0).toLocaleString('pt-BR'),'membros','Do cadastro de membros'],[String(net.length),net.length>1?'igrejas':'igreja','Igrejas da '+rn],[String(CHP_CASAS[S.chp]||0),'Casas ativas','Do módulo Casas']];}
function chpPrev(c){const g=chpG(S.chp),ph=v=>`<span class="mv-ph-tx">${v}</span>`;
 const head=(t,lede)=>`<header class="mv-sub"><span class="mv-ib">${ic('chevL',20,2.25)}</span><h1>${t}</h1>${lede?`<p class="mv-lede">${lede}</p>`:''}</header>`;
 if(chpPvView()==='sec'){
  const rows=[c.phone||c.wa?['Telefone',c.phone||c.wa,1]:null,c.email?['E-mail',c.email,1]:null].filter(Boolean);
  return `${head('Fale com a secretaria',c.hours?'Atendimento: '+esc(c.hours).replace(/^./,m=>m.toLowerCase())+'.':ph('Horário de atendimento'))}<div class="mv-body">
   ${c.wa?`<span class="mv-btn">Chamar no WhatsApp</span>`:''}
   <div class="mv-kv">${rows.map(r=>`<div class="mv-kr"><span class="mv-kl"><small>${r[0]}</small><b>${esc(r[1])}</b></span><i>Copiar</i></div>`).join('')}<div class="mv-kr mv-st"><small>Endereço</small><b>${c.street?esc(c.street)+(c.district?' · '+esc(c.district):''):ph('Endereço')}</b>${chpPlace(c)?`<span>${esc(chpPlace(c))}</span>`:''}</div></div>
   ${c.requests.length?`<section class="mv-sec"><p class="mv-eb">Pedidos mais comuns</p><div class="mv-list">${c.requests.map(r=>`<div class="mv-it"><b class="mv-it-t" style="font-weight:500">${esc(r)}</b>${ic('chevR',18,2)}</div>`).join('')}</div></section>`:''}
  </div>`;}
 const net=IGREJAS.filter(x=>x.rede===g.rede);
 const stats=chpStats(c).filter(x=>x[0]);
 const paras=String(c.story||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 return `${head('Quem somos')}<div class="mv-body">
  <div class="mv-hero"><p>${c.tagline?esc(c.tagline):ph('Sua frase de apresentação aparece aqui.')}</p></div>
  ${paras.length?`<div class="mv-story">${paras.map((p,i)=>`<p${i?'':' class="on"'}>${esc(p)}</p>`).join('')}</div>`:''}
  ${c.stats&&stats.length?`<div class="mv-stats">${stats.map(x=>`<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div>`:''}
  ${c.values.length?`<section class="mv-sec"><p class="mv-eb">Nossos valores</p><ol class="mv-steps">${c.values.map(v=>`<li>${esc(v)}</li>`).join('')}</ol></section>`:''}
  ${c.social.length?`<section class="mv-sec" data-pv="redes"><p class="mv-eb">Conecte-se</p><div class="mv-socs">${c.social.map(x=>`<div class="mv-soc"><span class="mv-sa">${ic('arrowR',16,2)}</span><b>${esc(x.n)}</b><span>${esc(x.h||x.u)}</span></div>`).join('')}</div></section>`:''}
  <section class="mv-sec" data-pv="cultos"><p class="mv-eb">Onde estamos</p><div class="mv-list">${net.map(x=>{const cc=CHP[x.id];return `<div class="mv-it"><span class="mv-ibx">${ic('church',20,1.9)}</span><span class="mv-it-b"><b class="mv-it-t">${esc(x.n)}</b><span class="mv-it-s">${esc(chpPlace(cc)||'')}${chpPlace(cc)?' · ':''}${chpSvcLine(cc)}</span></span></div>`;}).join('')}</div></section>
 </div>`;}
/* encaixa o aparelho (406×860) na coluna e na altura da janela, sem distorcer as medidas do app */
function chpFit(){const f=$('#chpFit');if(!f)return;const card=f.closest('.cip-prev'),grid=card.parentElement,cs=getComputedStyle(card),px=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),py=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom),wide=matchMedia('(min-width:1024px)').matches;
 /* o aparelho aparece sempre inteiro: cabe na altura que sobra abaixo do topo do card (sem rolar) e a coluna acompanha a largura dele */
 const top=wide?card.getBoundingClientRect().top+scrollY:0,h=innerHeight-(wide?top+24:96)-py,w=wide?380-px:card.clientWidth-px;
 const k=Math.max(.4,Math.min(1,w/406,h/860));f.style.setProperty('--k',k.toFixed(4));grid.style.setProperty('--pcol',Math.round(406*k+px)+'px');}
if(!window._chpFitOn){window._chpFitOn=1;addEventListener('resize',()=>chpFit());}
/* lê o formulário aberto sem salvar (para a prévia ao vivo e para salvar) */
function chpRead(f){const k=f.dataset.chsec,c=JSON.parse(JSON.stringify(CHP[S.chp])),v=n=>(f.querySelector(`[name="${n}"]`)?.value||'').trim();
 if(k==='ap'){c.tagline=v('tagline');c.story=f.querySelector('[name=story]').value.trim();}
 if(k==='num'){c.founded=v('founded');c.stats=f.querySelector('[name=stats]:checked')?.value==='1';}
 if(k==='val'||k==='req'){const n=k==='val'?'values':'requests';c[n]=$$(`[name="${n}"]`,f).map(i=>i.value.trim()).filter(Boolean);}
 if(k==='at'){c.hours=v('hours');c.wa=v('wa');c.phone=v('phone');c.email=v('email');}
 if(k==='end'){c.street=v('street');c.num=v('num');c.comp=v('comp');c.district=v('district');c.cep=v('cep');c.city=v('city');c.sub=v('sub');}
 if(k==='soc')c.social=$$('.cip-srow',f).map(r=>{const g=n=>r.querySelector(`[name=${n}]`).value.trim(),t=g('st');return SR(t,g('sn'),g('sh'),g('su').replace(/^https?:\/\//,'').replace(/\/+$/,'')||socUrl(t,g('sh')));}).filter(x=>x.n||x.h||x.u);
 if(k==='cul')c.services=$$('.cip-row',f).map(r=>({d:r.querySelector('[name=sd]').value,h:r.querySelector('[name=sh]').value.trim(),n:r.querySelector('[name=sn]').value.trim()})).filter(x=>x.h||x.n);
 return c;}
const chpPaint=c=>{const p=$('#chpPrev');if(p){const y=p.scrollTop;p.innerHTML=chpPrev(c||CHP[S.chp]);p.scrollTop=y;}};
function chpRows(f){$$('.cip-list',f).forEach(l=>{const rows=$$('.cip-row',l),max=+l.dataset.max;rows.forEach((r,i)=>{const n=r.querySelector('.cip-n');if(n)n.textContent=i+1;r.querySelector('[data-v="-1"]').disabled=i===0;r.querySelector('[data-v="1"]').disabled=i===rows.length-1;});const add=l.parentElement.querySelector('.cip-add');if(add)add.disabled=rows.length>=max;});}
function chpErr(f,name,msg){const i=f.querySelector(`[name="${name}"]`),fl=i.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent=msg;i.focus();return false;}
function chpValid(f){const k=f.dataset.chsec,v=n=>(f.querySelector(`[name="${n}"]`)?.value||'').trim();
 if(k==='num'){if(v('founded')&&!(/^\d{4}$/.test(v('founded'))&&+v('founded')>=1800&&+v('founded')<=2026))return chpErr(f,'founded','Use um ano entre 1800 e 2026');}
 if(k==='at'){const d=x=>x.replace(/\D/g,'').length;if(v('wa')&&d(v('wa'))<10)return chpErr(f,'wa','Informe DDD e número');if(v('phone')&&d(v('phone'))<10)return chpErr(f,'phone','Informe DDD e número');if(v('email')&&!/^\S+@\S+\.\S+$/.test(v('email')))return chpErr(f,'email','E-mail inválido');}
 if(k==='end'){if(v('cep')&&v('cep').replace(/\D/g,'').length!==8)return chpErr(f,'cep','CEP tem 8 números');}
 if(k==='soc'){for(const r of $$('.cip-srow',f)){const g=n=>r.querySelector(`[name=${n}]`),t=g('st').value,has=['sn','sh','su'].some(n=>g(n).value.trim());if(!has)continue;const bad=(i,m)=>{const fl=i.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent=m;i.focus();return false;};
  if(!g('sn').value.trim())return bad(g('sn'),'Dê um nome para a rede');if(!g('sh').value.trim()&&!g('su').value.trim())return bad(g('sh'),'Informe o perfil ou o link');if(!g('su').value.trim()&&!SOCT[t][1])return bad(g('su'),'Cole o link');if(/\s/.test(g('su').value.trim()))return bad(g('su'),'O link não pode ter espaços');}}
 if(k==='cul'){const r=$$('.cip-row',f).find(r=>{const h=r.querySelector('[name=sh]').value.trim(),n=r.querySelector('[name=sn]').value.trim();return (h||n)&&!h;});if(r){const i=r.querySelector('[name=sh]'),fl=i.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent='Informe o horário de cada culto';i.focus();return false;}}
 return true;}
function chpAfter(){
 requestAnimationFrame(()=>typeof tabInd==='function'&&tabInd());
 chpFit();const pv=$('#chpPrev'),an=pv&&pv.querySelector(`[data-pv="${S.chpTab||'quem'}"]`);if(pv)pv.scrollTop=an?Math.max(0,an.offsetTop-110):0;
 const f=$('form[data-chsec]');if(!f)return;chpRows(f);
 const sb=f.querySelector('[type=submit]'),orig=JSON.stringify(chpRead(f));
 const upd=()=>{const c=chpRead(f);sb.disabled=JSON.stringify(c)===orig;chpPaint(c);};sb.disabled=true;
 f.addEventListener('input',e=>{const t=e.target;t.closest('.fld')?.classList.remove('bad');
  if(t.matches('[data-tel]')){const p=t.selectionStart===t.value.length;t.value=fmtTel(t.value);if(p)t.setSelectionRange(t.value.length,t.value.length);}
  if(t.matches('[data-cep]')){const d=t.value.replace(/\D/g,'').slice(0,8);t.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;}
  if(t.matches('textarea[maxlength]')){const em=f.querySelector(`em[data-for="${t.name}"]`);if(em)em.textContent=t.value.length+'/'+t.maxLength;}
  upd();});
 f.addEventListener('change',e=>{const t=e.target;if(t.name==='st'){const r=t.closest('.cip-srow'),n=r.querySelector('[name=sn]'),T=SOCT[t.value],old=Object.values(SOCT).map(x=>x[0]);if(!n.value.trim()||old.includes(n.value.trim()))n.value=T[0];n.placeholder=T[0];r.querySelector('[name=su]').placeholder=T[1]?T[1]+'suaigreja':'suaigreja.com.br';}upd();});
 f.addEventListener('cip-rows',upd);
 f.addEventListener('submit',e=>{e.preventDefault();if(!chpValid(f))return;const c=chpRead(f),k=f.dataset.chsec;
  busy(sb,700,'Salvo',()=>{CHP[S.chp]=c;S.chpEd=null;const y=window.scrollY;render();window.scrollTo(0,y);toast(({ap:'Apresentação atualizada no app',num:'Números atualizados no app',val:'Valores atualizados no app',at:'Atendimento atualizado no app',end:'Endereço atualizado no app',req:'Pedidos atualizados no app',soc:'Redes sociais atualizadas no app',cul:'Horários de culto atualizados no app'})[k]);
   const s=$('#chs-'+k);if(s)s.animate([{boxShadow:'0 0 0 2px var(--brand)'},{boxShadow:'var(--shadow-card)'}],{duration:1200,easing:'ease-out'});});});
 const first=f.querySelector('input:not([type=radio]),textarea');if(first&&!S._chpNoFocus)setTimeout(()=>first.focus({preventScroll:true}),60);S._chpNoFocus=0;
}
const chpRe=()=>{const y=window.scrollY;render();window.scrollTo(0,y);};
const CPA={
 netRen:v=>{closePops();const n=NETS.find(x=>x.id===v);openDlg(`${dlgHead('Renomear rede','O nome aparece no seletor de igrejas e no painel.')}<form class="fgrid one" id="nrF" novalidate><label class="fld"><span class="fl">Nome da rede</span><input name="v" value="${esc(n.n)}" maxlength="40" autocomplete="off"><span class="err"></span></label><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit" disabled>Salvar</button></div></form>`,'sm');
  const f=$('#nrF'),i=f.querySelector('input'),sb=f.querySelector('[type=submit]');setTimeout(()=>i.select(),80);i.addEventListener('input',()=>{i.closest('.fld').classList.remove('bad');sb.disabled=i.value.trim()===n.n;});
  f.addEventListener('submit',e=>{e.preventDefault();const x=i.value.trim();if(!x){i.closest('.fld').classList.add('bad');i.nextElementSibling.textContent='Dê um nome para a rede';i.focus();return;}if(NETS.some(o=>o!==n&&norm(o.n)===norm(x))){i.closest('.fld').classList.add('bad');i.nextElementSibling.textContent='Já existe uma rede com esse nome';i.focus();return;}const old=n.n;busy(sb,500,'Salvo',()=>{n.n=x;closeDlg();chpRe();toast(`Rede renomeada para ${x}`,()=>{n.n=old;chpRe();});});});},
 chpOpen:v=>{if((IGREJAS.find(x=>x.id===v)||{}).off){A.roEnter(v);return;}if(S.platformRole==='SuperOperator'||S.platformRole==='SuperAdmin'){chpJustify(v);return;}chpDoOpen(v);},
 chpBack:()=>{S.chp=null;S.chpEd=null;render();window.scrollTo({top:0});},
 chpTab:v=>{S.chpTab=v;S.chpEd=null;S.chpPv=null;chpRe();},
 chpGo:v=>{const [t,k]=v.split('|');S.chpTab=t;S.chpEd=k;S.chpPv=null;render();const s=$('#chs-'+k);if(s){const y=s.getBoundingClientRect().top+window.scrollY-90;window.scrollTo({top:y,behavior:'smooth'});}},
 chpEdit:v=>{S.chpEd=v;chpRe();},
 chpCancel:()=>{S.chpEd=null;chpRe();},
 chpRowAdd:(v,b)=>{const l=b.parentElement.querySelector('.cip-list'),f=b.closest('form');if($$('.cip-row',l).length>=+l.dataset.max)return;l.insertAdjacentHTML('beforeend',fRow(v,v==='services'?{d:'Domingo',h:'',n:''}:v==='social'?null:''));chpRows(f);const r=l.lastElementChild;r.querySelector('input').focus();f.dispatchEvent(new Event('cip-rows'));},
 chpRowMv:(v,b)=>{const r=b.closest('.cip-row'),f=b.closest('form');if(+v<0&&r.previousElementSibling)r.parentElement.insertBefore(r,r.previousElementSibling);else if(+v>0&&r.nextElementSibling)r.parentElement.insertBefore(r.nextElementSibling,r);chpRows(f);b.focus();f.dispatchEvent(new Event('cip-rows'));},
 chpRowRm:(v,b)=>{const r=b.closest('.cip-row'),f=b.closest('form'),l=r.parentElement;r.remove();chpRows(f);(l.querySelector('.cip-row:last-child input')||f.querySelector('.cip-add'))?.focus();f.dispatchEvent(new Event('cip-rows'));},
};

const admRe=()=>{const y=window.scrollY;render();window.scrollTo(0,y);};
function admAfter(){
 if(/^org-/.test(S.active)&&S.chp)chpAfter();
 const uq=$('#uq');if(uq)uq.addEventListener('input',e=>{S.uq=e.target.value;const p=e.target.selectionStart;render();const n=$('#uq');n.focus();n.setSelectionRange(p,p);});
 $$('[id^="flagPilotQ-"]').forEach(inp=>inp.addEventListener('input',e=>{const i=e.target.dataset.fi;S.flagPilotQ=S.flagPilotQ||{};S.flagPilotQ[i]=e.target.value;const p=e.target.selectionStart;render();const n=$('#flagPilotQ-'+i);if(n){n.focus();n.setSelectionRange(p,p);}}));
 const aq=$('#aq');if(aq)aq.addEventListener('input',e=>{S.aq=e.target.value;const p=e.target.selectionStart;$('#abody').innerHTML=aLog();admAfter();const n=$('#aq');n.focus();n.setSelectionRange(p,p);});
 const aaq=$('#aaq');if(aaq)aaq.addEventListener('input',e=>{S.aaq=e.target.value;const p=e.target.selectionStart;$('#abody').innerHTML=aAccess();admAfter();const n=$('#aaq');n.focus();n.setSelectionRange(p,p);});
}
const AA={
 uOpen:v=>{S.user=v;S.idUserTab='acessos';render();window.scrollTo({top:0});},
 acxTab:v=>{S.acxTab=v;admRe();},acxSub:v=>{S.acxSub=v||null;render();window.scrollTo({top:0});},
 uInvite:()=>acxGrantForm(null,acxIsOrg()?'org':acxGid()),
 acxEdit:v=>{const [uid,scope]=v.split('|');acxGrantForm(uid,scope);},
 acxDelExtra:v=>{const [uid,scope,m]=v.split('|'),u=uById(uid),g=scope==='org'?u.org:u.ch[scope];delete g.extra[m];idRecord(u.n,'Módulo avulso retirado',m);admRe();toast(m+' retirado');},
 acxRoleNew:()=>acxRoleForm(null),acxRoleEdit:v=>{if(v!==ACX_ADM)acxRoleForm(v);},
 acxRoleDel:v=>{if(v===ACX_ADM||acxRolePeople(v).length)return;confirmDel({title:`Excluir o papel ${v}?`,body:'Ninguém usa este papel. Ele sai de todas as igrejas.',label:'Excluir papel',onConfirm:()=>{delete ROLES[v];delete RPERM[v];admRe();toast('Papel excluído');}});},
 uDel:()=>{closePops();acxRevogarAqui(uById(S.user));},
 acxRevoke:v=>acxRevogarAqui(uById(v)),
 acxRvMod:v=>{const [uid,m]=v.split('|'),u=uById(uid),g=u.ch[acxGid()];if(!g)return;const org=!!u.org&&acxLines(u.org).some(l=>l.m===m);
  confirmDel({title:`Revogar ${m} de ${u.n.split(' ')[0]}?`,body:`Tira só este módulo, nesta igreja. O papel e os outros módulos continuam.${org?' O que vem da organização continua.':''}`,label:'Revogar',onConfirm:()=>{const o={...(g.off||{})},x={...g.extra},j={...g.adj};delete x[m];delete j[m];if(acxRoleMods(g.role).includes(m))o[m]=true;g.off=o;g.extra=x;g.adj=j;idRecord(u.n,'Acesso a módulo revogado',m);admRe();toast(`${m}: acesso revogado`);}});},
 uBack:()=>{S.user=null;render();},
 uMenu:()=>{const p=$('#uPop');closePops(p);p.classList.toggle('open');},
 fnRm:v=>fnRemover(v),fnRev:v=>fnRevogar(v),
 nMenu:v=>{const p=$('#nPop-'+v);closePops(p);p.classList.toggle('open');},
 nAdd:()=>simpleDlg('Nova rede','Nome da rede','Ex.: Rede Alva Litoral',v=>{if(NETS.some(n=>norm(n.n)===norm(v))){toast('Já existe uma rede com esse nome');return;}NETS.push({id:'n'+Date.now(),n:v,glob:['u1']});render();toast(`${v} criada`);}),
 nDel:v=>{closePops();const n=NETS.find(x=>x.id===v),gs=IGREJAS.filter(g=>g.rede===v);confirmDel({title:`Excluir ${n.n}?`,body:`${gs.length?`${gs.map(g=>g.n).join(', ')} fica${gs.length>1?'m':''} sem rede. `:''}Os ${n.glob.length} acessos globais desta rede são removidos. As igrejas e os dados não são apagados.`,label:'Excluir rede',typed:gs.length?n.n:null,onConfirm:()=>{NETS.splice(NETS.indexOf(n),1);gs.forEach(g=>g.rede='');render();toast(`${n.n} excluída`);}});},
 gAdd:v=>{closePops();simpleDlg('Adicionar igreja','Nome da igreja','Ex.: Alva Santos',x=>{IGREJAS.push({id:'g'+Date.now(),n:x,rede:v});render();toast(`${x} adicionada`);});},
 aTab:v=>{S.atab=v;render();},
 aFilter:v=>{S.af=v;$('#abody').innerHTML=aLog();admAfter();},
 aLogOpen:v=>{const x=LOG[+v],[dom,ent]=AUD_RAW[x.e]||['system',x.e.replace(/\s+/g,'')],h=audHash(x.u+x.e+x.x+x.d+x.t),vb=AUD_VB[x.a]||'changed',ac=dom+'.'+ent.toLowerCase()+'.'+vb,sd=x.det?(x.det.includes(' → ')?{from:x.det.split(' → ')[0],to:x.det.split(' → ')[1]}:{detail:x.det}):null;
  const row=(k,val)=>`<div><dt>${k}</dt><dd class="mono">${esc(String(val))}</dd></div>`;
  openDlg(`${dlgHead('Detalhe da entrada',`${esc(x.u)} ${x.a.toLowerCase()} ${esc(x.e.toLowerCase())} ${esc(x.x)}`)}<dl class="kv grid2">${[['Domain',dom],['Entity',ent],['TargetId',`${h}-0000-4000-8000-${h}0000`],['Action',ac],['ActorName',x.u],['Result','Success'],['CorrelationId','c-'+h],['OccurredAt',`${x.d}T${x.t}:00-03:00`]].map(r=>row(r[0],r[1])).join('')}</dl>
   <p class="fl" style="margin:18px 0 8px">SafeDetail</p>${sd?`<dl class="kv grid2">${Object.entries(sd).map(r=>row(r[0],r[1])).join('')}</dl>`:'<p class="who" style="margin:0">Sem detalhe.</p>'}<div class="dfoot"><button class="btn sec" data-a="closeDlg">Fechar</button></div>`);},
 aAccFilter:v=>{S.aar=v;$('#abody').innerHTML=aAccess();admAfter();},
 aAccPage:v=>{S.aap=+v;$('#abody').innerHTML=aAccess();admAfter();$('#abody').scrollIntoView({block:'nearest',behavior:'smooth'});},
 lProc:v=>{const x=LGPD.find(l=>l.id===v),fin=()=>{x.st='concluido';x.done='2026-09-30';LOG.unshift({u:'Rafael Pereira',a:x.type.startsWith('Exclus')?'Excluiu':'Aprovou',e:'Pedido LGPD',x:x.n,det:x.type,d:'2026-09-30',t:new Date().toTimeString().slice(0,5)});render();};
  if(x.type.startsWith('Exclus'))confirmDel({title:`Excluir a conta de ${x.n}?`,body:'Os dados pessoais são apagados de forma permanente, como pede a LGPD. Registros financeiros ficam anonimizados pelo prazo legal. Esta ação não pode ser desfeita.',label:'Excluir dados pessoais',typed:x.n.split(' ')[0],onConfirm:()=>{fin();toast(`Pedido de ${x.n.split(' ')[0]} concluído · comprovante enviado`);}});
  else{fin();toast('Arquivo gerado e enviado por e-mail');}},
};


/* ===== Antes de confirmar: a plataforma inativa uma organização (TEN-UC-03: cada igreja passa pelos efeitos de inativar igreja) ===== */
function afcOrg(o){
 let L;
 if(o.id==='o1'){const d=afcIgDados();L=[{n:'Alva Sede — Centro',m:d.membros,u:d.usuarios,ev:d.ev.length,v:d.devolver,c:d.cxTot/100},{n:'Alva Zona Norte',m:148,u:9,ev:3,v:2180,c:540},{n:'Alva Campinas',m:96,u:6,ev:1,v:720,c:210}];}
 else L=Array.from({length:o.ch},(_,i)=>({n:i?`Congregação ${i+1}`:'Igreja sede',m:180-i*22,u:11-Math.min(i,6),ev:3-Math.min(i,2),v:1450-i*190,c:600-i*85}));
 const tot=k=>L.reduce((a,x)=>a+x[k],0);
 afcTela({title:`Inativar a organização ${o.n}?`,sub:`${afcPl(L.length,'igreja será inativada','igrejas serão inativadas')}. Tudo é cancelado, sem opção. Ninguém da organização consegue entrar depois.`,
  blocks:[
   {tone:'info',t:'Antes de confirmar, resolva o que for seu',txt:'Depois não se altera mais nada. Membro que vai para outra igreja: transfira antes, com a igreja ativa'},
   {tone:'off',t:'Igrejas inativadas',txt:'Cada uma com os mesmos efeitos de inativar uma igreja',n:L.length,items:L.map(x=>({t:x.n,s:`${afcPl(x.ev,'evento futuro','eventos futuros')} · ${x.m} membros`,v:R$(x.v)}))},
   {tone:'off',t:'Redes de igrejas inativadas',txt:'As redes da organização',n:o.id==='o1'?NETS.length:''},
   {tone:'off',t:'Membros inativados',txt:'Em todas as igrejas. Reativar a organização não os reativa',n:tot('m')},
   {tone:'cancel',t:'Eventos, cultos e turmas futuros cancelados',txt:'Em cada igreja, todos',n:tot('ev'),items:[{t:'Eventos futuros com inscrição',v:String(tot('ev'))},{t:'Turmas de Ensino não encerradas'},{t:'Pedidos de cerimônia, salas e certificados desses eventos',s:'Encerrados, liberadas e revogados'},{t:'Inscritos, alunos e compradores avisados'}]},
   {tone:'money',t:'Dinheiro a devolver aos compradores',txt:'Inscrições, matrículas e pedidos pagos',n:R$(tot('v')),items:L.map(x=>({t:x.n,v:R$(x.v)}))},
   {tone:'info',t:'Há dinheiro em caixa: resolva',txt:'O sistema não move dinheiro entre igrejas nem da organização',n:R$(tot('c')),items:L.map(x=>({t:x.n,s:`Há ${R$(x.c)} nos caixas, resolva`})),note:'Os caixas abertos ficam aguardando fechamento no Financeiro.'},
   ...afcIgDom(false),
   {tone:'off',t:'Assinatura do Alva',txt:'O cancelamento é registrado para o fim do período já pago',n:''},
   {tone:'access',t:'Perdem o acesso',txt:'Todos os usuários das igrejas e os acessos de organização',n:tot('u')+3},
   {tone:'keep',t:'Fica guardado',txt:'Só como histórico; nada é apagado: cadastros, relatórios e lançamentos',n:''}],
  lost:['Reativar não traz nada de volta: membros, eventos, turmas, pedidos, ministérios, casas e acessos','Só voltam ativas as igrejas e redes que esta inativação desligou','Dinheiro devolvido não é recobrado'],
  ok:()=>`Inativar ${afcPl(L.length,'igreja','igrejas')} e devolver ${R$(tot('v'))}`,
  onOk:()=>{o.on=false;render();toast(`${o.n} inativada`);}});
}
