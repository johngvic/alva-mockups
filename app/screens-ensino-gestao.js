/* ===== Ensino no app administrativo (spec teaching/app-admin, ENS-ADM-01 a 21) =====
 * Abas: Visão geral, Cursos, Turmas, Fila de espera, Planejamento, Escalas e Aprovação. O app decide, registra e consulta:
 * curso, aula, turma, política de reembolso, geração de encontros e relatórios ficam na web. A Gestão nunca mostra, copia nem abre link de pagamento. */
S.eg={f:'todas',fa:'todos',tab:'det',cur:'',fila:'fila',sit:'an',tipo:'todos',sel:[],mod:'1',pv:'n'};
const EG_MIN=75;
const EG_TST={ab:['ok','Aberta'],an:['info','Em andamento'],br:['warning','Em breve'],fe:['off','Encerrada'],ca:['off','Cancelada']};
const EG_AST={ok:['ok','Matriculado'],ag:['warning','Aguardando pagamento'],ca:['off','Cancelado'],tr:['info','Trancado'],tf:['off','Transferido']};
const egCursos=[
 {id:'egc1',n:'Teologia para a Vida',aulas:[['Revelação e Escrituras','Apostila.pdf',2],['Doutrina de Deus','Slides.pdf',2],['Cristologia','Sem material',3]]},
 {id:'egc2',n:'Panorama do Antigo Testamento',aulas:[['Pentateuco','Mapa de leitura.pdf',3],['Livros históricos','Linha do tempo.pdf',2],['Poesia e sabedoria','Sem material',2]]},
 {id:'egc3',n:'Finanças no Lar',apr:'an',aulas:[['Orçamento da família','Planilha.xlsx',1],['Saindo das dívidas','Sem material',1]]}];
const egAl=(n,st,pago,forma,pres,mods)=>({n,st,pago,forma:forma||'',pres:pres==null?100:pres,mods:mods||0,hist:pago?[[cuISO(-12),'Pagou '+brl(pago)+' · '+forma]]:[[cuISO(-3),'Cobrança enviada por e-mail']]});
const egEnc=(id,aula,off,time,prof,o)=>Object.assign({id,aula,date:off==null?'':cuISO(off),time,dur:90,prof,mode:'p',where:'Sala 1',link:'',pres:null,why:{},how:''},o||{});
const egTurmas=[
 {id:'egt1',n:'Teologia · Turma 2027.1',curso:'egc1',st:'ab',vagas:30,preco:120,prof:'Rafael Pereira',
  alunos:[egAl('Larissa Campos','ok',120,'Pix'),egAl('Murilo Santos','ag',0),egAl('Carlos Mendes','ok',120,'Cartão'),egAl('Renata Dias','ag',0),egAl('Juliana Reis','ok',120,'Dinheiro')],fila:[],
  cups:[{code:'ENSINO12',txt:'12% de desconto',off:false},{code:'BOLSA50',txt:'50% de desconto',off:true}],
  enc:[egEnc('e1','Revelação e Escrituras',16,'19:30',['Rafael Pereira']),egEnc('e2','Revelação e Escrituras',23,'19:30',['Rafael Pereira']),egEnc('e3','Doutrina de Deus',30,'19:30',[]),egEnc('e4','Doutrina de Deus',null,'19:30',['Marcos Lima'])]},
 {id:'egt2',n:'Antigo Testamento · Turma 2026.2',curso:'egc2',st:'an',vagas:4,preco:80,prof:'Paula Mendes',
  alunos:[egAl('Ana Costa','ok',80,'Pix',92,1),egAl('Davi Melo','ok',80,'Cartão',60,0),egAl('Luana Souza','ok',80,'Dinheiro',100,1),egAl('Tiago Lima','ag',0,'',80,0),egAl('Bruno Nunes','tr',80,'Pix',50,0)],
  fila:[{n:'Clara Nunes',why:'Turma lotada',off:-9},{n:'Felipe Andrade',why:'Turma lotada',off:-4}],cups:[],
  enc:[egEnc('e1','Pentateuco',-21,'09:00',['Paula Mendes'],{pres:['Ana Costa','Davi Melo','Luana Souza','Tiago Lima'],how:'Turma participativa, muitas perguntas.'}),egEnc('e2','Pentateuco',-14,'09:00',['Paula Mendes'],{pres:['Ana Costa','Luana Souza','Tiago Lima']}),egEnc('e3','Livros históricos',0,'09:00',['Davi Melo']),egEnc('e4','Poesia e sabedoria',14,'09:00',['Davi Melo'],{rec:true,mode:'r',where:'',link:'https://meet.google.com/abc-defg-hij'})]},
 {id:'egt3',n:'Finanças no Lar · Turma de março',curso:'egc3',st:'br',vagas:25,preco:0,prof:'Ana Costa',alunos:[],fila:[],cups:[],enc:[egEnc('e1','Orçamento da família',68,'19:30',['Ana Costa'])]},
 {id:'egt4',n:'Teologia · Turma 2026.1',curso:'egc1',st:'fe',vagas:30,preco:120,prof:'Rafael Pereira',
  alunos:[egAl('Marcos Lima','ok',120,'Pix',95,3),egAl('Vera Campos','ok',120,'Cartão',70,2)],fila:[],cups:[],
  enc:[egEnc('e1','Revelação e Escrituras',-120,'19:30',['Rafael Pereira'],{pres:['Marcos Lima','Vera Campos']})]}];
const egApr=[
 {id:'ap1',tipo:'Curso',n:'Finanças no Lar',min:'Ensino',by:'Ana Costa',off:-6,nv:true,st:'an',txt:'Duas aulas sobre orçamento e dívidas. Ordem: Orçamento da família; Saindo das dívidas.',files:['Planilha.xlsx']},
 {id:'ap2',tipo:'Vídeo',n:'Testemunho: Casa Centro',min:'Mídia',by:'Davi Melo',off:-4,nv:true,st:'an',txt:'Vídeo de 5 minutos com o testemunho dos líderes.',files:['youtube.com']},
 {id:'ap3',tipo:'Material',n:'Guia de estudo · Efésios',min:'Ensino',by:'Paula Mendes',off:-2,nv:false,st:'an',txt:'Alteração no capítulo 2 do guia.',files:['Guia-Efesios.pdf']},
 {id:'ap4',tipo:'Música',n:'Canção da colheita',min:'Louvor',by:'Juliana Reis',off:-12,nv:true,st:'aj',txt:'Letra e cifra.',files:['Cifra.pdf'],why:'Faltou o crédito do compositor.'}];
const EG_APST={an:['warning','Em análise'],aj:['info','Ajuste pedido'],ap:['ok','Aprovado'],in:['off','Inativado']};
const egE=()=>can('ensino','editar'),egAd=()=>can('ensino','excluir');
const egT=id=>egTurmas.find(t=>t.id===id),egC=id=>egCursos.find(c=>c.id===id);
const egAtivos=t=>t.alunos.filter(a=>a.st==='ok'||a.st==='ag');
const egStarted=t=>t.enc.some(e=>e.date&&e.date<cuToday());
const egClosed=t=>t.st==='fe'||t.st==='ca';
const egLot=t=>!egClosed(t)&&egAtivos(t).length>=t.vagas;
const egFut=t=>t.enc.filter(e=>e.date&&e.date>=cuToday()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const egPres=t=>{const d=t.enc.filter(e=>e.pres),n=egAtivos(t).length;return d.length&&n?Math.round(d.reduce((s,e)=>s+Math.min(n,e.pres.length),0)/(d.length*n)*100):null;};
const egTag=(m,k)=>vsTag(m[k][0],m[k][1]);
const egPl=(n,s,p)=>n+' '+(n===1?s:p);
const egVr=(t,s,right,act,v)=>act?`<button class="vr tap" data-q="${esc(t)}" data-a="${act}" data-v="${esc(v)}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(t)}</span><span class="vs">${esc(s)}</span></span>${right||''}</button>`
 :`<div class="vr" data-q="${esc(t)}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(t)}</span><span class="vs">${esc(s)}</span></span>${right||''}</div>`;
const egList=(rows,empty)=>rows.length?`<div class="vl">${rows.join('')}</div>`:`<p class="vs">${empty}</p>`;
const egKv=rows=>`<div class="vl">${rows.map(([l,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${l}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>`;
const egChips=(g,cur,list)=>`<div class="vchips" role="group">${list.map(([v,l])=>`<button type="button" data-eg="${g}|${esc(v)}" aria-pressed="${Array.isArray(cur)?cur.includes(v):cur===v}">${esc(l)}</button>`).join('')}</div>`;
/* liga os chips de uma folha: f guarda o valor escolhido (lista quando é de marcar vários) */
const egBind=(sh,f,after)=>sh.addEventListener('click',e=>{const b=e.target.closest('[data-eg]');if(!b)return;const [g,v]=b.dataset.eg.split('|');
 if(Array.isArray(f[g])){f[g]=f[g].includes(v)?f[g].filter(x=>x!==v):[...f[g],v];b.setAttribute('aria-pressed',f[g].includes(v));}
 else{f[g]=v;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));}
 if(after)after(g);});
const egSheet=(title,body,btn,onMount,back)=>sheet(`<div class="stack g5"><h3 class="t2">${title}</h3>${body}<div class="otpmsg" id="egEr" role="alert" style="min-height:0"></div><div class="stack g3">${btn?`<button type="button" class="btn primary block" id="egGo">${btn}</button>`:''}${back?`<button type="button" class="tlink" data-a="${back[0]}" data-v="${back[1]}">Voltar</button>`:'<button type="button" class="tlink" data-a="closeSheet">'+(btn?'Cancelar':'Fechar')+'</button>'}</div></div>`,onMount);
const egErr=(sh,m)=>{$('#egEr',sh).textContent=m;};
const egOk=(t,m,id)=>{softRender();toast('success',t,m);if(id)egFicha(id);};
/* maquininhas ativas (Administração › Equipamentos): com cartão, a escolha é obrigatória; sem nenhuma, o recebimento é baixado à mão no Financeiro */
const egMaqs=()=>LSD.admin['Equipamentos'].rows.filter(r=>r.tipo==='Maquininha'&&r.st==='at');
const egMaqBox=(f)=>{const m=egMaqs();return `<div class="field" id="egMq" hidden><label>Maquininha</label>${m.length?egChips('maq',f.maq,m.map(r=>[r.id,r.n])):'<p class="callout">Sem maquininha cadastrada: o recebimento será baixado à mão no Financeiro.</p>'}</div>`;};
const egMaqShow=(sh,on)=>{const b=$('#egMq',sh);if(b)b.hidden=!on;};
const EG_FORMAS=[['Pix','Pix'],['Dinheiro','Dinheiro'],['Cartão','Cartão (maquininha)']];

/* ---------- Visão geral ---------- */
function egVis(){const vivas=egTurmas.filter(t=>!egClosed(t)),ab=vivas.filter(t=>t.st!=='br'),at=vivas.flatMap(egAtivos),npg=vivas.flatMap(t=>t.preco?egAtivos(t).filter(a=>a.st==='ag'):[]),
  vg=vivas.reduce((n,t)=>n+Math.max(0,t.vagas-egAtivos(t).length),0),fila=vivas.reduce((n,t)=>n+t.fila.length,0),pr=vivas.map(egPres).filter(x=>x!=null),res=egResolver().length,
  abaixo=vivas.filter(egStarted).flatMap(egAtivos).filter(a=>a.pres<EG_MIN).length,
  prox=vivas.flatMap(t=>egFut(t).slice(0,2).map(e=>({t,e}))).sort((a,b)=>(a.e.date+a.e.time).localeCompare(b.e.date+b.e.time)).slice(0,4);
 return pgK([[ab.length,'Turmas',egPl(vivas.filter(egLot).length,'lotada','lotadas')],[at.length,'Matriculados',(at.length-npg.length)+' pagos · '+npg.length+' não pagos'],[vg,'Vagas abertas',fila+' na fila'],[pr.length?Math.round(pr.reduce((a,b)=>a+b,0)/pr.length)+'%':'—','Presença média']])
  +pgAtt([res?rsAtt('warning',egPl(res,'encontro para resolver','encontros para resolver'),'Sem data, sem professor ou recusado','ovGo','Planejamento'):'',
   npg.length?rsAtt('warning',egPl(npg.length,'aluno não pago','alunos não pagos'),'Aguardando pagamento','ovGo','Turmas'):'',
   fila?rsAtt('info',egPl(fila,'pessoa na fila','pessoas na fila'),'Turmas com fila','ovGo','Fila de espera'):'',
   abaixo?rsAtt('danger',egPl(abaixo,'aluno abaixo da presença mínima','alunos abaixo da presença mínima'),'Mínimo de '+EG_MIN+'%','ovGo','Turmas'):''])
  +(()=>{const eu=(S.user&&S.user.name)||'',minhas=vivas.flatMap(t=>t.enc.filter(e=>e.date&&e.date>=cuToday()&&e.prof.includes(eu)).map(e=>({t,e})));
   return `<div class="stack g2"><p class="eb2">Minhas aulas como professor</p>${egList(minhas.map(({t,e})=>egVr(e.aula,cuFmt(e.date)+' · '+e.time+' · '+t.n,'','egEncOpen',t.id+'|'+e.id)),'Nenhuma aula marcada para você.')}</div>`;})()
  +`<div class="stack g2"><p class="eb2">Próximos encontros</p>${egList(prox.map(({t,e})=>egVr(e.aula,cuFmt(e.date)+' · '+e.time+' · '+t.n,'','egEncOpen',t.id+'|'+e.id)),'Nenhum encontro marcado.')}</div>`;}
/* ---------- Cursos (consulta) ---------- */
const egCursoSub=c=>{const ts=egTurmas.filter(t=>t.curso===c.id);return egPl(c.aulas.length,'aula','aulas')+' · '+egPl(ts.length,'turma','turmas')+' · '+egPl(ts.reduce((n,t)=>n+egAtivos(t).length,0),'aluno','alunos');};
const egCursosBody=()=>vsHead(egPl(egCursos.length,'curso','cursos'),'')+egList(egCursos.map(c=>egVr(c.n,egCursoSub(c),c.apr?egTag(EG_APST,c.apr):'','egCurso',c.id)),'Nenhum curso.')+'<p class="vs">Criar e editar curso e aula é na web.</p>';
function egCursoSheet(id){const c=egC(id),ts=egTurmas.filter(t=>t.curso===id);
 egSheet(esc(c.n),`${c.apr?egTag(EG_APST,c.apr):''}<div class="stack g2"><p class="eb2">Aulas</p>${egList(c.aulas.map((a,i)=>egVr((i+1)+'. '+a[0],a[1]+' · '+egPl(a[2],'encontro','encontros'))),'Nenhuma aula.')}</div>
  <div class="stack g2"><p class="eb2">Turmas</p>${egList(ts.map(t=>egVr(t.n,egPl(egAtivos(t).length,'aluno','alunos'),egTag(EG_TST,t.st),'egTurma',t.id)),'Nenhuma turma.')}</div>`,'');}
/* ---------- Turmas ---------- */
function egTurmasBody(){const f=S.eg.f,F={todas:()=>true,ab:t=>t.st==='ab'&&!egLot(t),lo:egLot,an:t=>t.st==='an',fe:t=>egClosed(t),br:t=>t.st==='br'},l=egTurmas.filter(F[f]);
 return vsChips('egF',f,[['todas','Todas'],['ab','Abertas'],['lo','Lotadas'],['an','Em andamento'],['fe','Encerradas'],['br','Em breve']])+fndBox('egTl','Buscar turma')
  +`<div id="egTl">${egList(l.map(t=>egVr(t.n,egAtivos(t).length+' de '+t.vagas+' vagas · '+(t.preco?brl(t.preco):'Gratuita'),egTag(EG_TST,t.st),'egTurma',t.id)),'Nenhuma turma aqui.')}</div><p class="vs">Criar e editar turma é na web.</p>`;}
const EG_TABS=[['det','Detalhes'],['mat','Matriculados'],['fila','Fila'],['pre','Presença'],['not','Notas'],['pro','Progresso'],['cup','Cupons'],['ree','Reembolso'],['cx','Caixas'],['msg','Mensagens']];
/* ---------- notas e correção de prova (ENS-UC-47, 48 e 52; no app desde 25/12/2026) ---------- */
const EG_NST={cr:['warning','A corrigir'],co:['info','Corrigida'],lb:['ok','Liberada'],ne:['off','Não enviou']};
/* uma lista por módulo (S.eg.mod) e por prova ou substitutiva (S.eg.pv); a substitutiva vem com poucos alunos, só de exemplo */
const egNotaL=t=>{const k=S.eg.mod+S.eg.pv,s=S.eg.pv==='s';t.notas=t.notas||{};return t.notas[k]||(t.notas[k]=egAtivos(t).slice(0,s?2:undefined).map((a,i)=>({n:a.n,pres:a.pres,st:(s?['co','ne']:['cr','co','lb','cr','ne'])[i%5],obj:(s?[3,0]:[3.5,4,3,2.5,0])[i%5],dis:(s?[5,null]:[null,5,5.5,null,null])[i%5],com:'',why:''})));};
const egNum=v=>String(v).replace('.',',');
const egFinal=x=>x.dis==null?null:x.obj+x.dis;
const egSit=x=>x.why?['ok','Aprovado mesmo assim']:x.st==='ne'?['danger','Sem prova']:x.st!=='lb'?['off','Aguardando nota']:egFinal(x)>=7&&x.pres>=EG_MIN?['ok','Aprovado']:['danger','Reprovado'];
function egNotas(t){const l=egNotaL(t),co=l.filter(x=>x.st==='co').length;
 return vsChips('egMod',S.eg.mod,[['1','Módulo I'],['2','Módulo II']])+vsChips('egPv',S.eg.pv,[['n','Prova'],['s','Substitutiva']])+`<p class="vs">${S.eg.pv==='s'?'Substitutiva':'Prova'} do módulo · nota mínima 7 · presença mínima ${EG_MIN}%</p>`+(egE()&&co?`<button class="btn primary md block" data-a="egLibT" data-v="${t.id}">Liberar ${co===1?'a nota corrigida':'as '+co+' notas corrigidas'}</button>`:'')
  +egList(l.map((x,i)=>{const s=egSit(x);return egVr(x.n,'Presença '+x.pres+'% · '+(egFinal(x)==null?EG_NST[x.st][1]:'nota '+egNum(egFinal(x))+' · '+EG_NST[x.st][1].toLowerCase()),vsTag(s[0],s[1]),'egNota',t.id+'|'+i);}),'Ninguém matriculado.');}
function egNotaSheet(tid,i){const t=egT(tid),x=egNotaL(t)[i],v=tid+'|'+i,ed=x.st!=='ne'&&(x.st==='lb'?egAd():egE()),s=egSit(x);
 egSheet(esc(x.n),`<div class="row g2" style="flex-wrap:wrap">${vsTag(EG_NST[x.st][0],EG_NST[x.st][1])}${vsTag(s[0],s[1])}</div>
  ${x.st==='ne'?'<p class="callout">Não enviou a prova deste módulo.</p>':`<p class="vs">Objetivas (correção automática): ${egNum(x.obj)} de 4</p>
  <div class="callout"><b>Explique a diferença entre lei e graça.</b><br>A lei mostra o padrão de Deus e a nossa necessidade; a graça é o que Deus faz por nós em Cristo.</div>
  ${ed?field({id:'egPt',label:'Pontos da dissertativa (0 a 6)',val:x.dis==null?'':egNum(x.dis),im:'decimal'})+field({id:'egCo',label:'Comentário (opcional)',area:true,val:x.com,max:500}):`<p class="vs">Dissertativa: ${x.dis==null?'sem correção':egNum(x.dis)+' de 6'}${x.com?' · '+esc(x.com):''}</p>`}
  ${x.st==='lb'&&!ed?'<p class="vs">Nota liberada: só quem administra o Ensino corrige.</p>':''}`}
  ${x.st==='co'&&egE()?`<button type="button" class="btn outline md block" data-a="egLib" data-v="${v}">Liberar nota</button>`:''}
  ${x.why?`<p class="vs">Aprovado mesmo assim: ${esc(x.why)}</p>`:egAd()&&['lb','ne'].includes(x.st)&&s[0]==='danger'?`<button type="button" class="btn outline md block" data-a="egAprova" data-v="${v}">Aprovar mesmo assim</button>`:''}`,
  ed?'Salvar':'',sh=>{const go_=$('#egGo',sh);if(go_)go_.addEventListener('click',()=>{const raw=cuVal(sh,'egPt').replace(',','.'),p=Number(raw);if(raw===''||!(p>=0&&p<=6)){egErr(sh,'Dê de 0 a 6 pontos na dissertativa.');return;}x.dis=p;x.com=cuVal(sh,'egCo');if(x.st==='cr')x.st='co';closeSheet().then(()=>{softRender();toast('success','Correção salva',x.n.split(' ')[0]);egNotaSheet(tid,i);});});},['egTab','not']);}
function egAba(t){const k=S.eg.tab,c=egC(t.curso);
 if(k==='not')return egNotas(t);
 if(k==='mat'){const f=S.eg.fa,l=t.alunos.map((a,i)=>({a,i})).filter(x=>f==='todos'||x.a.st===f);
  return (egE()&&!egClosed(t)&&!egStarted(t)&&!egLot(t)?`<button class="btn primary md block" data-a="egMatr" data-v="${t.id}">Matricular membro</button>`:egStarted(t)&&!egClosed(t)?'<p class="vs">Depois do primeiro encontro não há matrícula nova.</p>':'')
   +vsChips('egFa',f,[['todos','Todos'],['ag','Aguardando pagamento'],['ok','Matriculado'],['ca','Cancelado'],['tr','Trancado'],['tf','Transferido']])
   +egList(l.map(({a,i})=>egVr(a.n,(t.preco?(a.pago?'Pago · '+a.forma:'Não pago'):'Gratuita')+' · presença '+a.pres+'%',egTag(EG_AST,a.st),'egAluno',t.id+'|'+i)),'Ninguém neste filtro.');}
 if(k==='fila')return egFilaList(t);
 if(k==='pre'){const l=t.enc.filter(e=>e.date&&e.date<=cuToday()).sort((a,b)=>b.date.localeCompare(a.date));
  return egList(l.map(e=>egVr(e.aula,cuFmt(e.date)+' · '+(e.pres?e.pres.length+' de '+egAtivos(t).length+' presentes':'Chamada não feita'),e.pres?'':vsTag('warning','Fazer'),'egCham',t.id+'|'+e.id)),'Nenhum encontro realizado.');}
 if(k==='pro'){const tot=c.aulas.length;return egList(t.alunos.filter(a=>a.st==='ok').map(a=>egVr(a.n,a.mods+' de '+tot+' aulas concluídas · presença '+a.pres+'%',(a.pres>=EG_MIN?vsTag('ok','Atingiu'):vsTag('danger','Abaixo do mínimo'))+(t.st==='fe'&&a.pres>=EG_MIN?`<button class="link" data-a="egCert" data-v="${t.id}|${esc(a.n)}">Ver certificado</button>`:''))),'Ninguém matriculado.');}
 if(k==='cup')return (egE()&&!egClosed(t)&&t.preco?`<button class="btn primary md block" data-a="egCupNew" data-v="${t.id}">Novo cupom</button>`:'')
  +egList(t.cups.map((q,i)=>egVr(q.code,q.txt+' · '+(q.off?'Inativo':'Ativo'),egAd()?`<button class="link" data-a="egCupTg" data-v="${t.id}|${i}">${q.off?'Reativar':'Inativar'}</button>`:'')),t.preco?'Nenhum cupom.':'Turma gratuita não usa cupom.');
 if(k==='ree')return `<p class="callout">${t.preco?'Desistência até 7 dias antes do primeiro encontro devolve 100%; depois disso, 50% até o segundo encontro. A política é definida na web.':'Turma gratuita: não há reembolso.'}</p>`;
 if(k==='cx')return cxBlock(t.id,'');
 if(k==='msg')return msgBlock('turma:'+t.id,'ensino');
 const prox=egFut(t)[0];
 return egKv([['Curso',c.n],['Professor',t.prof],['Vagas',egAtivos(t).length+' de '+t.vagas],['Valor',t.preco?brl(t.preco):'Gratuita'],['Próximo encontro',prox?cuFmt(prox.date)+' · '+prox.time:'Nenhum'],['Na fila',String(t.fila.length)]])
  +(egAd()&&!egClosed(t)?`<button class="btn danger md block" data-a="egCancT" data-v="${t.id}">Cancelar turma</button>`:'');}
function egFicha(id){const t=egT(id);if(!t)return;S.eg.cur=id;
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(t.n)}</h3>${egTag(EG_TST,t.st)}</div>${vsChips('egTab',S.eg.tab,EG_TABS)}<div class="stack g3">${egAba(t)}</div><button class="tlink" data-a="closeSheet">Fechar</button></div>`);}
function egCancAfc(t){const at=egAtivos(t),pg=at.filter(a=>a.pago),tot=pg.reduce((n,a)=>n+a.pago,0),fut=egFut(t);
 afcTela({title:`Cancelar a turma ${t.n}?`,sub:'A turma não recebe mais ninguém.',
  blocks:[{tone:'cancel',t:'Matrículas canceladas',txt:'Todos são avisados. Quem veio transferido fica trancado, sem devolução automática',n:at.length,items:at.map(a=>({t:a.n,s:a.pago?'Pago · '+a.forma:'Cobrança cancelada'}))},
   ...(tot?[{tone:'money',t:'Dinheiro a devolver',n:brl(tot),txt:'100% para quem pagou. Balcão fica pendente até ser marcado como devolvido'}]:[]),
   {tone:'cancel',t:'Encontros futuros cancelados',txt:'Salas e escalas são liberadas',n:fut.length,items:fut.map(e=>({t:e.aula,s:cuFmt(e.date)+' · '+e.time}))},
   {tone:'off',t:'Fila de espera encerrada',n:t.fila.length,items:t.fila.map(f=>({t:f.n}))},
   {tone:'keep',t:'Continua',txt:'Presença, notas e certificados já emitidos e o histórico'}],
  lost:['A turma cancelada não reabre: é preciso criar outra','Matrículas e fila precisam ser refeitas',...(tot?['Dinheiro devolvido não é recobrado']:[])],
  why:'Ex.: não houve número mínimo de alunos',
  ok:tot?'Cancelar turma e devolver '+brl(tot):'Cancelar turma'+(at.length?' e '+egPl(at.length,'matrícula','matrículas'):''),
  onOk:st=>{t.st='ca';t.why=st.why.trim();at.forEach(a=>{a.st='ca';});t.fila.length=0;t.enc=t.enc.filter(e=>e.date&&e.date<cuToday());egOk('Turma cancelada',t.n,t.id);}});}
/* ---------- matrícula e aluno ---------- */
function egMatr(id){const t=egT(id),f={who:'',como:'link',forma:'Pix',maq:''},pool=dvgInt().filter(n=>!egAtivos(t).some(a=>a.n===n));
 egSheet('Matricular membro',`${fndBox('egM','Buscar pelo nome')}<div class="vl" id="egM" style="max-height:220px;overflow-y:auto">${pool.map(n=>`<button type="button" class="vr tap" data-q="${esc(n)}" data-pick="${esc(n)}" aria-pressed="false"><span class="grow vn">${esc(n)}</span></button>`).join('')}</div>
  ${t.preco?`<div class="field"><label>Pagamento · ${brl(t.preco)}</label>${egChips('como',f.como,[['link','Enviar a cobrança'],['agora','Receber na hora']])}</div><div class="field" id="egFm" hidden><label>Forma</label>${egChips('forma',f.forma,EG_FORMAS)}</div>${egMaqBox(f)}`:''}`,'Matricular',sh=>{
  sh.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{f.who=b.dataset.pick;sh.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));egErr(sh,'');}));
  egBind(sh,f,()=>{const fm=$('#egFm',sh);if(fm)fm.hidden=f.como!=='agora';egMaqShow(sh,f.como==='agora'&&f.forma==='Cartão');});
  $('#egGo',sh).addEventListener('click',()=>{if(!f.who){egErr(sh,'Escolha o membro.');return;}
   const now=!t.preco||f.como==='agora';if(t.preco&&f.como==='agora'&&f.forma==='Cartão'&&egMaqs().length&&!f.maq){egErr(sh,'Escolha a maquininha.');return;}
   const a=egAl(f.who,now?'ok':'ag',t.preco&&f.como==='agora'?t.preco:0,f.como==='agora'?f.forma:'',100,0);
   if(a.pago)a.hist=[[cuToday(),'Recebido '+brl(a.pago)+' · '+a.forma]];else if(!t.preco)a.hist=[[cuToday(),'Matrícula no balcão']];else a.hist=[[cuToday(),'Cobrança enviada por e-mail']];
   t.alunos.push(a);egOk(a.st==='ok'?'Matriculado':'Cobrança enviada',a.n,id);});},['egTurma',id]);}
function egAluno(tid,i){const t=egT(tid),a=t.alunos[i],v=tid+'|'+i,b=[],btn=(c,act,l)=>b.push(`<button class="btn ${c} md block" data-a="${act}" data-v="${v}">${l}</button>`);
 if(egE()&&!egClosed(t)){
  if(a.st==='ag'){btn('primary','egPago','Marcar como pago');btn('outline','egLink','Reenviar link de pagamento');}
  if(a.st==='ok'||a.st==='ag'){btn('outline','egTranc','Trancar');btn('outline','egTransf','Transferir');}
  if(a.st==='tr')btn('primary','egTransf','Retomar');}
 if(egAd()&&(a.st==='ok'||a.st==='ag'||a.st==='tr'))btn('danger','egCancM','Cancelar matrícula');
 if(egAd()&&a.pago&&!a.reemb)btn('outline','egReemb','Registrar reembolso feito fora');
 egSheet(esc(a.n),`${egTag(EG_AST,a.st)}${egKv([['Turma',t.n],['Pagamento',t.preco?(a.pago?'Pago · '+a.forma:'Não pago'):'Gratuita'],['Presença',a.pres+'%'],['Aulas concluídas',String(a.mods)],...(a.why?[['Motivo',a.why]]:[])])}
  <div class="stack g2"><p class="eb2">Histórico de pagamentos</p>${egList(a.hist.map(h=>egVr(h[1],cuFmt(h[0]))),'Nenhum pagamento.')}</div>${b.length?`<div class="stack g3">${b.join('')}</div>`:''}`,'',null,['egTurma',tid]);}
function egPago(tid,i){const t=egT(tid),a=t.alunos[i],f={forma:'Pix',maq:''};
 egSheet('Marcar como pago',`<p class="callout">${esc(a.n)}. Só registra dinheiro já recebido fora do app.</p><div class="field"><label>Forma</label>${egChips('forma',f.forma,EG_FORMAS)}</div>${egMaqBox(f)}${field({id:'egV',label:'Valor (R$)',val:String(t.preco),im:'decimal'})}${field({id:'egD',label:'Data',type:'date',val:cuToday()})}`,'Registrar pagamento',sh=>{
  egBind(sh,f,()=>egMaqShow(sh,f.forma==='Cartão'));
  $('#egGo',sh).addEventListener('click',()=>{const v=Number(cuVal(sh,'egV').replace(',','.')),d=cuVal(sh,'egD')||cuToday();
   if(!(v>0)){egErr(sh,'Informe o valor.');return;}if(d>cuToday()){egErr(sh,'A data não pode ser futura.');return;}if(f.forma==='Cartão'&&egMaqs().length&&!f.maq){egErr(sh,'Escolha a maquininha.');return;}
   a.pago=v;a.forma=f.forma;a.st='ok';a.hist.unshift([d,'Recebido '+brl(v)+' · '+f.forma]);egOk('Pagamento registrado',a.n,tid);});},['egAluno',tid+'|'+i]);}
/* política de reembolso da turma na data (a mesma da aba Reembolso) e arrependimento de 7 dias para quem não teve presença */
function egPolPct(t,a){
 const pag=(a.hist.find(h=>/^(Pagou|Recebido)/.test(h[1]))||[])[0];
 if(pag&&cuDays(pag)<=7&&!t.enc.some(e=>e.pres&&e.pres.includes(a.n)))return {p:100,why:'arrependimento: até 7 dias da compra, sem presença'};
 const D=t.enc.filter(e=>e.date).map(e=>e.date).sort(),hoje=cuToday();
 if(!D[0]||Math.round((new Date(D[0]+'T12:00:00')-new Date(hoje+'T12:00:00'))/864e5)>=7)return {p:100,why:'até 7 dias antes do primeiro encontro'};
 return !D[1]||hoje<=D[1]?{p:50,why:'até o segundo encontro'}:{p:0,why:'passado o segundo encontro'};}
function egCancM(tid,i){const t=egT(tid),a=t.alunos[i],pol=a.pago>0&&egPolPct(t,a);
 egSheet('Cancelar matrícula',`<p class="callout">${esc(a.n)}. A vaga volta a ficar livre.${pol?'':' Não há pagamento a devolver.'}</p>${pol?rfEquipeCampo('egP',pol,a.pago,a.forma==='Dinheiro'?'Pago em dinheiro: fica pendente até ser marcado como devolvido.':''):''}${field({id:'egW',label:'Motivo',area:true,ph:'Ex.: mudança de cidade',max:200})}`,'Cancelar matrícula',sh=>{
  if(pol)rfEquipeLigar(sh,'egP',pol,a.pago,'#egEr');
  $('#egGo',sh).addEventListener('click',()=>{const why=cuVal(sh,'egW');let pc=0;
   if(pol){const v=cuVal(sh,'egP'),m=rfEquipeErro(v,pol.p);if(m){egErr(sh,m);return;}pc=Number(v.replace(',','.'));}if(!why){egErr(sh,'Escreva o motivo.');return;}
   a.st='ca';a.why=why;a.hist.unshift([cuToday(),'Matrícula cancelada'+(pc?' · devolução de '+pc+'% ('+rfReais(a.pago,pc)+') solicitada':'')]);egOk('Matrícula cancelada',a.n,tid);});},['egAluno',tid+'|'+i]);}
function egReemb(tid,i){const t=egT(tid),a=t.alunos[i],f={forma:'Pix'};
 egSheet('Reembolso feito fora do sistema',`<p class="callout">${esc(a.n)}. Só registra o que já foi devolvido.</p>${field({id:'egV',label:'Valor (R$)',val:String(a.pago),im:'decimal'})}<div class="field"><label>Forma</label>${egChips('forma',f.forma,[['Pix','Pix'],['Dinheiro','Dinheiro'],['Transferência','Transferência'],['Maquininha','Maquininha']])}</div>${field({id:'egD',label:'Data',type:'date',val:cuToday()})}`,'Registrar reembolso',sh=>{
  egBind(sh,f);$('#egGo',sh).addEventListener('click',()=>{const v=Number(cuVal(sh,'egV').replace(',','.')),d=cuVal(sh,'egD')||cuToday();
   if(!(v>0&&v<=a.pago)){egErr(sh,'Informe um valor até '+brl(a.pago)+'.');return;}if(d>cuToday()){egErr(sh,'A data não pode ser futura.');return;}
   a.reemb=true;a.hist.unshift([d,'Reembolsado '+brl(v)+' · '+f.forma]);egOk('Reembolso registrado',a.n,tid);});},['egAluno',tid+'|'+i]);}
function egTransf(tid,i){const t=egT(tid),a=t.alunos[i],ret=a.st==='tr',dest=egTurmas.filter(x=>x.curso===t.curso&&!egClosed(x)&&!egLot(x)&&(ret||x.id!==tid)),f={to:''};
 egSheet(ret?'Retomar':'Transferir',`<p class="callout">${esc(a.n)}. Só aparecem as turmas do mesmo curso com vaga.</p>${dest.length?egChips('to',f.to,dest.map(x=>[x.id,x.n])):'<p class="vs">Nenhuma turma recebe agora. O aluno fica como pendente de turma.</p>'}`,dest.length?(ret?'Retomar':'Transferir'):'',sh=>{
  egBind(sh,f);const go_=$('#egGo',sh);if(go_)go_.addEventListener('click',()=>{if(!f.to){egErr(sh,'Escolha a turma.');return;}const d=egT(f.to);
   if(f.to===tid){a.st=a.pago||!t.preco?'ok':'ag';}else{d.alunos.push(Object.assign({},a,{st:a.pago||!d.preco?'ok':'ag',pres:100,mods:a.mods,hist:a.hist.slice()}));a.st='tf';}
   a.hist.unshift([cuToday(),ret?'Retomou em '+d.n:'Transferido para '+d.n]);egOk(ret?'Matrícula retomada':'Aluno transferido',a.n,tid);});},['egAluno',tid+'|'+i]);}
function egCupNew(tid){const f={tipo:'pct'};
 egSheet('Novo cupom',`${field({id:'egC',label:'Código',ph:'Ex.: ENSINO12'})}<div class="field"><label>Tipo</label>${egChips('tipo',f.tipo,[['pct','Percentual'],['val','Valor em R$']])}</div>${field({id:'egV',label:'Desconto',ph:'Ex.: 10',im:'decimal'})}`,'Criar cupom',sh=>{
  egBind(sh,f);$('#egGo',sh).addEventListener('click',()=>{const code=cuVal(sh,'egC').toUpperCase(),v=Number(cuVal(sh,'egV').replace(',','.'));
   if(!code){egErr(sh,'Informe o código.');return;}if(egT(tid).cups.some(q=>q.code===code)){egErr(sh,'Já existe um cupom com este código.');return;}if(!(v>0)||(f.tipo==='pct'&&v>100)){egErr(sh,'Informe o desconto.');return;}
   egT(tid).cups.unshift({code,txt:f.tipo==='pct'?v+'% de desconto':brl(v)+' de desconto',off:false});egOk('Cupom criado',code,tid);});},['egTurma',tid]);}
/* ---------- fila de espera ---------- */
function egFilaList(t){const st=egStarted(t);
 return (egE()&&!egClosed(t)?`<button class="btn outline md block" data-a="egFilaAdd" data-v="${t.id}">Adicionar à fila</button>`:'')
  +egList(t.fila.map((f,i)=>egVr((i+1)+'º '+f.n,f.why+' · '+egPl(cuDays(cuISO(f.off)),'dia','dias')+' na fila','','egFilaOpen',t.id+'|'+i)),'Ninguém na fila.')+(st&&t.fila.length?'<p class="vs">Depois do primeiro encontro não dá para chamar.</p>':'');}
function egFilaBody(){const k=S.eg.fila,pend=egTurmas.flatMap(t=>t.alunos.map((a,i)=>({t,a,i}))).filter(x=>x.a.st==='tr'),l=egTurmas.filter(t=>!egClosed(t)&&t.fila.length);
 return vsChips('egFk',k,[['fila','Fila de espera'],['pend','Pendentes de turma']])
  +(k==='pend'?egList(pend.map(({t,a,i})=>egVr(a.n,'Trancado em '+t.n,'','egAluno',t.id+'|'+i)),'Ninguém pendente de turma.')
   :l.map(t=>`<div class="stack g2"><p class="eb2">${esc(t.n)}</p>${egFilaList(t)}</div>`).join('')||vsEmpty('Ninguém na fila','Quando uma turma lotar, a fila aparece aqui.'));}
function egFilaSheet(tid,i){const t=egT(tid),x=t.fila[i],v=tid+'|'+i,tel=cuTel(i+3);
 egSheet(esc(x.n),`${egKv([['Turma',t.n],['Posição',(i+1)+'º'],['Contato',tel],['Motivo',x.why],['Na fila há',egPl(cuDays(cuISO(x.off)),'dia','dias')]])}${cuBtns(tel)}
  ${egE()?`<div class="stack g3"><button class="btn primary md block" data-a="egFilaCall" data-v="${v}"${egStarted(t)?' disabled':''}>Chamar</button><button class="btn outline md block" data-a="egFilaMove" data-v="${v}">Transferir de turma</button><button class="btn danger md block" data-a="egFilaDel" data-v="${v}">Remover da fila</button></div>`:''}`,'');}
/* ---------- planejamento, encontro e chamada ---------- */
const egResolver=()=>egTurmas.filter(t=>!egClosed(t)).flatMap(t=>t.enc.filter(e=>!e.date||e.date>=cuToday()).map(e=>({t,e,why:!e.date?'Sem data':!e.prof.length?'Sem professor':e.rec?'Professor recusou':''})).filter(x=>x.why));
function egPlanBody(){const r=egResolver(),vivas=egTurmas.filter(t=>!egClosed(t));
 return `<div class="stack g2"><p class="eb2">A resolver</p>${egList(r.map(({t,e,why})=>egVr(e.aula,t.n+(e.date?' · '+cuFmt(e.date):''),vsTag('warning',why),'egEncOpen',t.id+'|'+e.id)),'Nada a resolver.')}</div>`
  +vivas.map(t=>`<div class="stack g2"><div class="row between" style="align-items:center"><p class="eb2">${esc(t.n)}</p>${egE()?`<button class="link" data-a="egEncNew" data-v="${t.id}">Agendar</button>`:''}</div>${egList(egFut(t).map(e=>egVr(e.aula,cuFmt(e.date)+' · '+e.time+' · '+(e.mode==='r'?'Remoto':e.where),'','egEncOpen',t.id+'|'+e.id)),'Nenhum encontro futuro.')}</div>`).join('')
  +'<p class="vs">Gerar encontros, recorrência e pular datas é na web.</p>';}
function egEncOpen(tid,eid){const t=egT(tid),e=t.enc.find(x=>x.id===eid),v=tid+'|'+eid,b=[];
 if(e.date&&e.date<=cuToday())b.push(`<button class="btn primary md block" data-a="egCham" data-v="${v}">Chamada</button>`);
 if(egE()&&!egClosed(t)&&(!e.date||e.date>=cuToday())){b.push(`<button class="btn ${e.date&&e.date<=cuToday()?'outline':'primary'} md block" data-a="egEncEdit" data-v="${v}">${e.date?'Alterar':'Agendar'}</button>`);if(e.date)b.push(`<button class="btn danger md block" data-a="egEncDel" data-v="${v}">Desmarcar</button>`);}
 egSheet(esc(e.aula),`${egKv([['Turma',t.n],['Data',e.date?cuFmt(e.date)+' · '+e.time:'Sem data'],['Duração',e.dur+' min'],['Professores',e.prof.join(', ')||'Sem professor'],['Onde',e.mode==='r'?'Remoto':e.where]])}${e.mode==='r'&&e.link?`<a class="btn outline md block" href="${esc(e.link)}" target="_blank" rel="noopener">Abrir o link da aula</a>`:''}${b.length?`<div class="stack g3">${b.join('')}</div>`:''}`,'');}
function egEncForm(tid,eid){const t=egT(tid),e=eid?t.enc.find(x=>x.id===eid):null,c=egC(t.curso),salas=SPC.filter(s=>s.st==='at'),
  f={aula:e?e.aula:c.aulas[0][0],mode:e?e.mode:'p',sala:e&&e.mode==='p'?((salas.find(s=>s.n===e.where)||{}).id||''):'',prof:e?e.prof.slice():[]},
  profs=[...new Set([t.prof,...(e?e.prof:[]),...dvgInt().slice(0,8)])];
 egSheet(e&&e.date?'Alterar encontro':'Agendar encontro',`<div class="field"><label>Aula</label>${egChips('aula',f.aula,c.aulas.map(a=>[a[0],a[0]]))}</div>
  ${field({id:'egD',label:'Data',type:'date',val:e&&e.date||''})}<div class="row g3">${field({id:'egH',label:'Hora',type:'time',val:e?e.time:'19:30'})}${field({id:'egM',label:'Duração (min)',val:String(e?e.dur:90),im:'numeric'})}</div>
  <div class="field"><label>Professores</label>${egChips('prof',f.prof,profs.map(n=>[n,n]))}</div>${field({id:'egX',label:'Professor de fora (opcional)',ph:'Nome'})}
  <div class="field"><label>Como</label>${egChips('mode',f.mode,[['p','Presencial'],['r','Remoto']])}</div>
  <div id="egP" class="stack g3"${f.mode==='p'?'':' hidden'}><div class="field"><label>Sala</label>${egChips('sala',f.sala,salas.map(s=>[s.id,s.n]))}</div>${field({id:'egA',label:'Ou endereço',val:e&&e.mode==='p'&&!f.sala?e.where:''})}</div>
  <div id="egR"${f.mode==='r'?'':' hidden'}>${field({id:'egL',label:'Link',val:e?e.link:'',ph:'https://'})}</div>`,'Salvar',sh=>{
  egBind(sh,f,g=>{$('#egP',sh).hidden=f.mode!=='p';$('#egR',sh).hidden=f.mode!=='r';if(g==='sala'){const a=$('#egA',sh);if(a)a.value='';}});
  $('#egGo',sh).addEventListener('click',()=>{const date=cuVal(sh,'egD'),time=cuVal(sh,'egH'),dur=+cuVal(sh,'egM'),x=cuVal(sh,'egX'),end=cuVal(sh,'egA'),link=cuVal(sh,'egL'),sp=salas.find(s=>s.id===f.sala);
   if(!date||date<cuToday()){egErr(sh,'Escolha uma data de hoje em diante.');return;}if(!time||!(dur>0)){egErr(sh,'Informe a hora e a duração.');return;}
   if(f.mode==='p'){if(!sp&&!end){egErr(sh,'Escolha a sala ou informe o endereço.');return;}
    if(sp&&!end){const m=spcMin(time)+dur,to=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),cf=spcConflict(sp.id,date,time,to);if(cf){egErr(sh,sp.n+': '+cf);return;}}}
   else if(!link){egErr(sh,'Informe o link.');return;}
   const o={aula:f.aula,date,time,dur,prof:x?[...f.prof,x]:f.prof,mode:f.mode,where:f.mode==='p'?(end||sp.n):'',link:f.mode==='r'?link:'',rec:false};
   if(e)Object.assign(e,o);else t.enc.push(egEnc('e'+Date.now(),f.aula,0,time,[],o));closeSheet().then(()=>{softRender();toast('success','Encontro salvo',cuFmt(date)+' · '+time);});});},e?['egEncOpen',tid+'|'+eid]:null);}
function egCham(tid,eid){const t=egT(tid),e=t.enc.find(x=>x.id===eid),l=egAtivos(t),f={p:e.pres?e.pres.slice():[]},ed=egE();
 egSheet('Chamada',`<p class="callout">${esc(e.aula)} · ${cuFmt(e.date)}. Toque em quem esteve presente.</p>${l.length?egChips('p',f.p,l.map(a=>[a.n,a.n])):'<p class="vs">Ninguém matriculado.</p>'}
  ${l.map((a,i)=>`<div class="egJ" data-n="${esc(a.n)}"${f.p.includes(a.n)?' hidden':''}>${field({id:'egJ'+i,label:'Justificativa de '+a.n.split(' ')[0]+' (opcional)',val:e.why[a.n]||'',max:200})}</div>`).join('')}
  ${field({id:'egH',label:'Como foi',area:true,val:e.how,ph:'O que aconteceu no encontro',max:500})}`,ed?'Salvar':'',sh=>{
  egBind(sh,f,()=>sh.querySelectorAll('.egJ').forEach(d=>{d.hidden=f.p.includes(d.dataset.n);}));
  const go_=$('#egGo',sh);if(go_)go_.addEventListener('click',()=>{e.pres=f.p.slice();l.forEach((a,i)=>{const w=cuVal(sh,'egJ'+i);if(w&&!f.p.includes(a.n))e.why[a.n]=w;else delete e.why[a.n];});e.how=cuVal(sh,'egH');
   closeSheet().then(()=>{softRender();toast('success','Chamada salva',f.p.length+' de '+l.length+' presentes');});});},['egEncOpen',tid+'|'+eid]);}
/* ---------- aprovação ---------- */
function egAprBody(){const e=S.eg,l=egApr.filter(x=>(e.sit==='todos'||x.st===e.sit)&&(e.tipo==='todos'||x.tipo===e.tipo)).sort((a,b)=>a.off-b.off),ad=can('ensino','aprovar'),sel=e.sel.filter(id=>l.some(x=>x.id===id&&x.st==='an'));
 return vsChips('egSit',e.sit,[['an','Em análise'],['aj','Ajuste pedido'],['in','Inativado'],['ap','Aprovado'],['todos','Todas']])
  +vsChips('egTipo',e.tipo,[['todos','Todos os tipos'],...[...new Set(egApr.map(x=>x.tipo))].map(t=>[t,t])])
  +(ad&&sel.length?`<button class="btn primary md block" data-a="egAprN">Aprovar ${egPl(sel.length,'item','itens')}</button>`:'')
  +(l.length?`<div class="vl">${l.map(x=>`<div class="vr">${ad&&x.st==='an'?`<button type="button" class="btn ${sel.includes(x.id)?'primary':'outline'} sm" data-a="egSel" data-v="${x.id}" aria-pressed="${sel.includes(x.id)}" aria-label="Selecionar ${esc(x.n)}">${ic('check',16,2.4)}</button>`:''}<button type="button" class="grow stack" style="appearance:none;border:0;background:none;padding:0;color:inherit;font-family:var(--font-text);cursor:pointer;gap:2px;min-width:0;text-align:left" data-a="egApr" data-v="${x.id}"><span class="vn">${esc(x.n)}</span><span class="vs">${x.tipo} · ${esc(x.min)} · ${esc(x.by.split(' ')[0])}, ${cuFmt(cuISO(x.off))} · ${x.nv?'item novo':'alteração'}</span></button>${egTag(EG_APST,x.st)}</div>`).join('')}</div>`:vsEmpty('Nada aqui','Troque o filtro para ver outros itens.'));}
function egAprSheet(id){const x=egApr.find(y=>y.id===id);if(!egE()){toast('info','Sem permissão','Abrir o item pede Editar no Ensino.');return;}
 const ad=can('ensino','aprovar');
 egSheet(esc(x.n),`${egTag(EG_APST,x.st)}${egKv([['Tipo',x.tipo],['Ministério',x.min],['Enviado por',x.by+', '+cuFmt(cuISO(x.off))],['Envio',x.nv?'Item novo':'Alteração'],...(x.why?[['Motivo',x.why]]:[])])}<p class="callout">${esc(x.txt)}</p>${egList(x.files.map(a=>egVr(a,'Somente leitura')),'Sem arquivos.')}
  ${ad&&x.st!=='in'?`<div class="stack g3">${x.st!=='ap'?`<button class="btn primary md block" data-a="egAprOk" data-v="${id}">Aprovar</button><button class="btn outline md block" data-a="egAprAj" data-v="${id}">Pedir ajuste</button>`:''}<button class="btn danger md block" data-a="egAprIn" data-v="${id}">Inativar</button></div>`:''}`,'');}

Object.assign(A,{
 egF:v=>{S.eg.f=v;softRender();},egFk:v=>{S.eg.fila=v;softRender();},egSit:v=>{S.eg.sit=v;S.eg.sel=[];softRender();},egTipo:v=>{S.eg.tipo=v;S.eg.sel=[];softRender();},
 egCurso:id=>egCursoSheet(id),egTurma:id=>{if(S.eg.cur!==id){S.eg.tab='det';S.eg.fa='todos';}egFicha(id);},
 egNota:v=>{const [t,i]=v.split('|');egNotaSheet(t,+i);},
 egLib:v=>{const [t,i]=v.split('|'),x=egNotaL(egT(t))[+i];x.st='lb';softRender();toast('success','Nota liberada',x.n.split(' ')[0]+' é avisado(a).');egNotaSheet(t,+i);},
 egLibT:id=>{loteRun({titulo:'Liberar notas',items:egNotaL(egT(id)).filter(x=>x.st==='co'),nome:x=>x.n,apply:x=>{x.st='lb';},fim:n=>egOk('Notas liberadas',n+(n===1?' aluno avisado':' alunos avisados'),id)});},
 egAprova:v=>{const [t,i]=v.split('|'),x=egNotaL(egT(t))[+i];reasonSheet({title:'Aprovar mesmo assim?',callout:esc(x.n)+'. O módulo conta como concluído.',ph:'Ex.: entregou o trabalho por fora',btn:'Aprovar',who:'o aluno',done:'Aprovado',run:async why=>{x.why=why;await closeSheet();egOk('Módulo aprovado',x.n,t);}});},
 egTab:v=>{S.eg.tab=v;egFicha(S.eg.cur);},egFa:v=>{S.eg.fa=v;egFicha(S.eg.cur);},egMod:v=>{S.eg.mod=v;egFicha(S.eg.cur);},egPv:v=>{S.eg.pv=v;egFicha(S.eg.cur);},
 egCancT:id=>{closeSheet().then(()=>egCancAfc(egT(id)));},
 egCert:v=>{const [tid,n]=v.split('|'),t=egT(tid);egSheet('Certificado',`<div class="callout" style="text-align:center"><b>${esc(n)}</b><br>concluiu ${esc(egC(t.curso).n)}<br>${esc(t.n)}</div>`,'',null,['egTurma',tid]);},
 egMatr:id=>egMatr(id),egAluno:v=>{const [t,i]=v.split('|');egAluno(t,+i);},
 egPago:v=>{const [t,i]=v.split('|');egPago(t,+i);},egCancM:v=>{const [t,i]=v.split('|');egCancM(t,+i);},egReemb:v=>{const [t,i]=v.split('|');egReemb(t,+i);},egTransf:v=>{const [t,i]=v.split('|');egTransf(t,+i);},
 egLink:v=>{const [t,i]=v.split('|'),a=egT(t).alunos[+i];a.hist.unshift([cuToday(),'Cobrança reenviada por e-mail']);toast('success','E-mail enviado',a.n.split(' ')[0]+' recebe o link de pagamento.');egAluno(t,+i);},
 egTranc:v=>{const [t,i]=v.split('|'),a=egT(t).alunos[+i];reasonSheet({title:'Trancar a matrícula?',callout:esc(a.n)+'. Trancar não devolve dinheiro; a vaga fica livre.',ph:'Ex.: viagem a trabalho',btn:'Trancar',who:'o aluno',done:'Trancado',run:async why=>{a.st='tr';a.why=why;await closeSheet();egOk('Matrícula trancada',a.n,t);}});},
 egCupNew:id=>egCupNew(id),
 egCupTg:v=>{const [t,i]=v.split('|'),q=egT(t).cups[+i],tg=()=>{q.off=!q.off;egOk(q.off?'Cupom inativado':'Cupom reativado',q.code,t);};if(q.off){tg();return;}vsConfirm('Inativar '+q.code+'?','Ele deixa de valer em novas matrículas.','Inativar',tg);},
 egFilaAdd:id=>{const t=egT(id),f={who:''},pool=dvgInt().filter(n=>!t.fila.some(x=>x.n===n)&&!egAtivos(t).some(a=>a.n===n));
  egSheet('Adicionar à fila',`${fndBox('egM','Buscar pelo nome')}<div class="vl" id="egM" style="max-height:220px;overflow-y:auto">${pool.map(n=>`<button type="button" class="vr tap" data-q="${esc(n)}" data-pick="${esc(n)}" aria-pressed="false"><span class="grow vn">${esc(n)}</span></button>`).join('')}</div>${field({id:'egW',label:'Motivo (opcional)',ph:'Ex.: turma lotada',max:200})}`,'Adicionar',sh=>{
   sh.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{f.who=b.dataset.pick;sh.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));egErr(sh,'');}));
   $('#egGo',sh).addEventListener('click',()=>{if(!f.who){egErr(sh,'Escolha o membro.');return;}t.fila.push({n:f.who,why:cuVal(sh,'egW')||'Pedido no balcão',off:0});closeSheet().then(()=>{softRender();toast('success','Entrou na fila',f.who);});});});},
 egFilaOpen:v=>{const [t,i]=v.split('|');egFilaSheet(t,+i);},
 egFilaCall:v=>{const [tid,i]=v.split('|'),t=egT(tid);if(egStarted(t))return;const x=t.fila.splice(+i,1)[0];t.alunos.push(egAl(x.n,t.preco?'ag':'ok',0,'',100,0));closeSheet().then(()=>{softRender();toast('success','Pessoa chamada',x.n+' recebe o aviso'+(t.preco?' e a cobrança por e-mail':''));});},
 egFilaMove:v=>{const [tid,i]=v.split('|'),t=egT(tid),x=t.fila[+i],dest=egTurmas.filter(d=>d.curso===t.curso&&d.id!==tid&&!egClosed(d)),f={to:''};
  egSheet('Transferir de turma',`<p class="callout">${esc(x.n)}. Só turmas do mesmo curso.</p>${dest.length?egChips('to',f.to,dest.map(d=>[d.id,d.n])):'<p class="vs">Não há outra turma deste curso.</p>'}`,dest.length?'Transferir':'',sh=>{egBind(sh,f);const g=$('#egGo',sh);if(g)g.addEventListener('click',()=>{if(!f.to){egErr(sh,'Escolha a turma.');return;}egT(f.to).fila.push(t.fila.splice(+i,1)[0]);closeSheet().then(()=>{softRender();toast('success','Transferido na fila',x.n);});});},['egFilaOpen',v]);},
 egFilaDel:v=>{const [tid,i]=v.split('|'),t=egT(tid),x=t.fila[+i];vsConfirm('Remover '+esc(x.n)+'?','A pessoa sai da fila desta turma.','Remover',()=>{t.fila.splice(+i,1);closeSheet().then(()=>{softRender();toast('info','Removido da fila',x.n);});});},
 egEncOpen:v=>{const [t,e]=v.split('|');egEncOpen(t,e);},egEncNew:id=>egEncForm(id),egEncEdit:v=>{const [t,e]=v.split('|');egEncForm(t,e);},
 egEncDel:v=>{const [tid,eid]=v.split('|'),e=egT(tid).enc.find(x=>x.id===eid);vsConfirm('Desmarcar o encontro?',esc(e.aula)+' · '+cuFmt(e.date)+'. A sala é liberada e os professores são avisados; o encontro volta para "A resolver".','Desmarcar',()=>{e.date='';closeSheet().then(()=>{softRender();toast('info','Encontro desmarcado',e.aula);});});},
 egCham:v=>{const [t,e]=v.split('|');egCham(t,e);},
 egApr:id=>egAprSheet(id),
 egSel:id=>{const s=S.eg.sel;S.eg.sel=s.includes(id)?s.filter(x=>x!==id):[...s,id];softRender();},
 egAprN:()=>{const l=egApr.filter(x=>S.eg.sel.includes(x.id)&&x.st==='an');vsConfirm('Aprovar '+egPl(l.length,'item','itens')+'?','Os itens passam a aparecer para os alunos.','Aprovar',()=>{S.eg.sel=[];closeSheet().then(()=>loteRun({titulo:'Aprovar itens',items:l,nome:x=>x.n,apply:x=>{x.st='ap';},fim:n=>toast('success','Aprovados',egPl(n,'item','itens'))}));});},
 egAprOk:id=>{const x=egApr.find(y=>y.id===id);x.st='ap';x.why='';closeSheet().then(()=>{softRender();toast('success','Aprovado',x.n);});},
 egAprAj:id=>{const x=egApr.find(y=>y.id===id);reasonSheet({title:'Pedir ajuste',callout:esc(x.n),ph:'O que precisa mudar',btn:'Pedir ajuste',who:'quem enviou',done:'Ajuste pedido',run:async why=>{x.st='aj';x.why=why;await closeSheet();softRender();toast('info','Ajuste pedido',x.n);}});},
 egAprIn:id=>{const x=egApr.find(y=>y.id===id);reasonSheet({title:'Inativar o item?',callout:esc(x.n)+'. Ele sai do ar para os alunos.',ph:'Por que está sendo inativado',btn:'Inativar',who:'quem enviou',done:'Inativado',run:async why=>{x.st='in';x.why=why;await closeSheet();softRender();toast('info','Item inativado',x.n);}});}
});
/* caixa e mensagens da turma usam os componentes únicos */
CX_TYPE.turma='Turma';
CXS.push(cxMk({own:'egt1',type:'turma',n:'Caixa da turma 2027.1',verba:200,items:[cxIt('in',360,'Matrículas recebidas',{who:'Secretaria',off:-6}),cxIt('out',95,'Apostilas',{who:'Rafael Pereira',off:-2})]}));
const egMsgGrp=id=>{const t=egT(id);return {n:t.n,total:egAtivos(t).length};};
SCL.push(sclMk({id:'scEg',n:'Escala Ensino — Janeiro',min:'Ensino',st:'aw',dates:[[16,'Teologia · Turma 2027.1','19:30',[['Noite','Recepção da turma',[['Cláudia Ferraz','Recepção','ac'],['Patrícia Lima','Apoio','pe']]]]]]}));
LS_READY.push('ensino');
LSD.ensino={'Visão geral':{custom:egVis},'Cursos':{custom:egCursosBody},'Turmas':{custom:egTurmasBody},'Fila de espera':{custom:egFilaBody},'Planejamento':{custom:egPlanBody},'Escalas':{custom:()=>sclBody('Ensino')},'Aprovação':{custom:egAprBody}};
Object.defineProperty(GPEND,'ensino',{configurable:true,enumerable:true,get:()=>[['Encontros a resolver',egResolver().length],['Itens do Ensino em análise',egApr.filter(x=>x.st==='an').length,3],['Alunos aguardando pagamento',egTurmas.filter(t=>!egClosed(t)).reduce((n,t)=>n+egAtivos(t).filter(a=>a.st==='ag').length,0)],['Provas a corrigir',5]].filter(x=>x[1]>0)});
