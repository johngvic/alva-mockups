/* ================= Ministério de Ensino ================= */
/* Módulo NOVO, funcional mocado como a Integração: criar abre formulário e a lista reflete o que foi criado (estado em memória em S.ens),
   a ficha abre, as abas conversam. Sem regra de negócio real: o Asaas e o Financeiro aparecem só como texto. Todos os nomes daqui começam com "ens".
   NOMENCLATURA: o protótipo mantém "curso" e "aula"; o Tiago acha que o certo seria "curso e matéria" e vai revisar depois (trocar só os textos).

   MÓDULOS: a turma nasce de uma JORNADA do Ministério de Ensino (t.jor, t.mods = cursos na ordem) ou de um curso avulso (t.cur = um módulo só). Quem se
   matricula faz todos os módulos. Por módulo (curso dentro da formação),
   S.ens.modCfg[chave] = { pmin, min, on (tem prova), sub (substitutiva), cert, q:{ n:[perguntas], s:[perguntas] } } e a turma nasce com uma CÓPIA em
   t.prova[chave], com as datas ab/fe (normal) e ab2/fe2 (substitutiva). A prova é só o formulário online, com uma tentativa; não há encontro de prova.
   Aluno: a.resp[chave] = { n:{ em, r:{idPergunta:resposta} }, s:{...} }. Aluno: a.ini = módulo em que começou, a.apro = módulos já feitos em outra turma, a.notas[chave] = { nota, rec, env, com, lib, env2, com2, lib2, dec }
   (rec = nota da prova substituta; env = envio do aluno; lib = liberado para o aluno ver nota e comentário); dec = aprovação do professor
   abaixo do mínimo { por, em, motivo, nota, pres }. Situação: ensModSit. Transferência: a MESMA matrícula muda de a.turma e a.de guarda por onde passou;
   a.turma '' = aguardando turma. Certificado de módulo (SX_DOCS com ensMk) é separado do de formação (sem ensMk).

   A AULA é do módulo Conteúdo e só tem nome, ordem e material (o Ensino só lê; editar é no Conteúdo, link "Editar no Conteúdo").
   Do ENSINO são: o Nº DE ENCONTROS de cada aula (atributo do CURSO, em S.ens.cursoCfg, padrão 1, de 1 a 6; a turma herda), a RECORRÊNCIA da turma
   (t.rec) e, por turma, os PROFESSORES de cada encontro e as datas (no Planejamento; ali a turma pode acrescentar ou tirar encontros, como exceção local).

   ESTRUTURA S.ens:
   S.ens = {
     seq: n,                                   // contador de ids
     cursoCfg: { 'idJornadaOuCurso|idCurso': { idAula: { enc: N } } },   // nº de encontros por aula, por curso (1 a 6; sem linha = 1)
     turmas: [{ id, n, s, tone, cur, cn,       // cur = 'idJornadaOuCurso|idCurso' do Conteúdo (a mesma chave do csOpen); cn = nome do curso
                desc, ab, fe,                  // período de inscrição (abre/fecha), ISO
                ini, fim,                      // período do curso, ISO
                vagas, valor,                  // valor em reais: à vista ou cartão em até 10x pelo Asaas
                pmin, cert, bolsa,             // presença mínima (%), emite certificado, nome do voucher de bolsa ('' = sem)
                tel, link, hora,               // WhatsApp de contato, link adicional, horário padrão dos encontros (= rec.hora)
                rec: { freq,                   // 'none' | 'semanal' | 'quinzenal' (a cada 15 dias) | 'mensal'
                       days, hora, dur,        // dias da semana (0 = domingo), hora de início e duração em minutos
                       mmode, recesso,         // mensal: 'semana' (nª dia da semana) | 'dia'; recesso = sem aula em janeiro e julho
                       skip,                   // datas puladas ("pular esta data" no Planejamento)
                       mod, end, link } }],    // modalidade padrão ('presencial'|'online'), endereço padrão, link padrão
     enc: [{ id, turma, aula, ai, at, n, tot,   // aula = id da aula do Conteúdo, ai = posição da aula no curso, at = título da aula,
                                                // n = nº do encontro dentro da aula, tot = quantos encontros a aula tem NESTA turma (herdado do curso)
             d, hora,                           // data ISO e hora; d === '' quando ainda "a resolver"
             profs,                             // 1 ou mais professores/palestrantes DESTE encontro (nomes)
             mod, loc,                          // 'presencial' | 'online'; loc = endereço (presencial) ou link (online)
             st,                                // 'resolver' (sem data) | 'agendado' | 'realizado'
             pres, np, why, desc }],            // chamada: { idAluno: true|false }, nº de presentes, motivos, relato
     alu:  [{ id, turma, n, sit('ma'|'tr'|'ca'), pago, forma }],   // matriculados; presença e progresso são DERIVADOS das chamadas
     fila: [{ id, turma, n, ph, em, mot, since, sit, de, conv }]    // fila de espera (do Ensino, fora da turma): turma = TURMA DE INTERESSE (muda ao transferir);
                                                // ph = telefone, em = e-mail, mot = motivo (texto livre), since = desde, sit = 'espera' | 'convidado' (convite enviado,
                                                // aguarda resposta), de = turma de onde foi transferida (''), conv = data do convite
   }
   Funções: ensTurmaNova(dados) cria a turma e projeta os encontros de cada aula (nº do curso, ensEncN); ensCfgSet muda o nº do curso e as turmas sem encontro
   agendado na aula atualizam; ensEncAdd / ensEncRm acrescentam ou tiram encontros de uma aula DENTRO da turma (exceção local); ensDatasRec(t) (pura) gera as datas
   da recorrência entre ini e fim; ensVazias(t) = datas da recorrência ainda sem encontro (as "caixas vazias" do Calendário); ensAulaSt(tid, aula) = projetados,
   agendados, faltam; ensEncontrosDe(idTurma), ensDeAula, ensProfsAula, ensAlunosDe, ensFilaDe, ensTurmaBy, ensSit(t) (ab|lot|enc|bre), ensOcup(t).
   Cursos e aulas (nome, ordem, material) vêm do Conteúdo (csAll); a lista de aulas usa o mesmo markup (ct-al) e o mesmo alSum do Conteúdo.
   Planejamento: tudo que a Agenda e as Escalas mostram do Ensino é DERIVADO de S.ens.enc por ensSync() (evento do tipo ENS_TIPO, em core.js, por encontro com data;
   escala esEns1 com os professores e, nos online, o apoio técnico; a resposta de cada um — aguardando / confirmado / recusado — mora no membro da escala e é lida por ensConv). */

/* ---------- menu e rota ---------- */
(()=>{
 const g=NAV.find(x=>x[0]==='Geral')[1];
 g.push(['ensino','book','Ensino',[['ens-visao','Visão geral'],['ens-cursos','Cursos'],['ens-turmas','Turmas'],['ens-fila','Fila de espera'],['ens-times','Times'],['ens-plano','Planejamento'],['ens-escalas','Escalas']]]);
})();
/* ministério vinculado: aparece na lista de Ministérios como os demais; ficha, membros, times, quadro e caixa são os genéricos */
if(!MINIS.some(m=>m.n==='Ensino'))MINIS.push(MN('Ensino','Marcos Lima',14,2,{icon:'book',tone:'ceu',desc:'Cursos e turmas da igreja, com o professor de cada aula.'}));
Object.assign(S,{ensCurso:false,ensTurma:false,ensKeep:false,ensCTab:'aul',ensTTab:'det',ensMd:null,ensSit:'todas',ensF:'todas',ensEnc:null,ensPlTab:'',ensPlM:null,ensPlMore:{}});
/* a ficha só continua aberta quando a ação veio daqui (ensRe); qualquer outro clique no menu volta para a lista */
const ensPage=id=>{
 if(!S.ensKeep){S.ensCurso=false;S.ensTurma=false;S.ensEnc=null;S.ensVolta='';}
 S.ensKeep=false;
 const P={'ens-visao':ensVisao,'ens-fila':ensFilaPage,'ens-times':ensTimes,'ens-plano':ensPlano,'ens-escalas':ensEscalas};
 if(P[id])return P[id]();
 return id==='ens-cursos'?(S.ensCurso?ensCursoFicha():ensCursosList()):(S.ensTurma?ensTurmaFicha():ensTurmasList());
};
{const _ph=placeholder;placeholder=id=>/^ens-/.test(id)?ensPage(id):_ph(id);}
const ensRe=(top)=>{S.ensKeep=true;const y=window.scrollY;render();window.scrollTo(0,top?0:y);requestAnimationFrame(()=>{if($('.tind')&&typeof tabInd==='function')tabInd();});};

/* ---------- estado e funções puras ---------- */
const ENS_TEMPLO='Templo, Sala 3 — Rua das Acácias, 120',ENS_LINK='meet.google.com/abc-defg-hij',ENS_HORA='19:30';
const ensBRL=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const ensTag=n=>n.includes(' — ')?n.split(' — ').pop():n;
/* cursos do módulo Conteúdo (a mesma fonte da tela Cursos de Conteúdo). A aula só tem nome, ordem e material; professor(es) e encontros são da turma */
const ensCursos=()=>csAll().map(r=>({k:r.j.id+'|'+r.c.id,c:r.c,j:r.j}));
const ensCursoBy=k=>ensCursos().find(x=>x.k===k);
const ensAulas=cu=>cu?cu.c.aulas.filter(a=>a.on!==false):[];
const ensProfsTxt=e=>((e&&e.profs)||[]).join(', ');
const ensProfCurto=e=>{const p=(e&&e.profs)||[];return p.length?p[0].split(' ').slice(0,2).join(' ')+(p.length>1?' +'+(p.length-1):''):'';};
const ensVinculo=cu=>cu.j.solo?(cu.j.min?'Ministério de '+cu.j.min:'Avulso'):'Jornada '+cu.j.n;
const ensId=p=>p+(++S.ens.seq);
const ensTurmaBy=id=>S.ens.turmas.find(t=>t.id===id);
const ensAlunosDe=id=>S.ens.alu.filter(a=>a.turma===id);
const ensFilaDe=id=>S.ens.fila.filter(f=>f.turma===id).sort((a,b)=>a.since<b.since?-1:a.since>b.since?1:0);
const ensEncontrosDe=id=>S.ens.enc.filter(e=>e.turma===id).sort((a,b)=>a.ai-b.ai||a.n-b.n);
const ensOcup=t=>ensAlunosDe(t.id).filter(a=>a.sit!=='ca').length;
/* situação pelo período de inscrição e pelas vagas: bre = em breve, ab = aberta, lot = lotada, enc = encerrada */
const ensSit=t=>NOWD>t.fe?'enc':NOWD<t.ab?'bre':ensOcup(t)>=t.vagas?'lot':'ab';
/* ---------- módulos: cada curso da turma é um módulo ---------- */
const ENS_NOTA_MIN=7,ENS_ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const ensJornadas=()=>JORNS.filter(j=>j.min==='Ensino'&&j.st==='ativa'&&j.courses.some(c=>c.on));
const ensCursoKey=c=>{const r=ensCursos().find(x=>x.c.id===c.id);return r?r.k:'';};
const ensJorKeys=j=>j?j.courses.filter(c=>c.on).map(ensCursoKey).filter(Boolean):[];
const ensModKeys=t=>t.mods&&t.mods.length?t.mods:[t.cur];
const ensMods=t=>ensModKeys(t).map((k,i)=>{const cu=ensCursoBy(k);return cu?{k,i,cu,n:cu.c.n}:null;}).filter(Boolean);
const ensMulti=t=>ensModKeys(t).length>1;
const ensModRot=(t,i)=>ensMulti(t)?'Módulo '+(ENS_ROM[i]||i+1):'Curso';
const ensTemCurso=(t,k)=>ensModKeys(t).includes(k);
const ensOrig=t=>t.jor||t.cur;
const ensAulasT=t=>ensMods(t).flatMap(m=>ensAulas(m.cu).map(a=>Object.assign({},a,{mk:m.k})));
const ensClasses=tid=>ensEncontrosDe(tid).filter(e=>!e.prova);
const ensModCfg=k=>S.ens.modCfg[k]||(S.ens.modCfg[k]={pmin:75,min:ENS_NOTA_MIN,on:false,sub:false,cert:true,q:{n:[],s:[]}});
const ensCopiaRegra=k=>Object.assign(JSON.parse(JSON.stringify(ensModCfg(k))),{ab:'',fe:'',ab2:'',fe2:''});
const ensProva=(t,mk)=>{t.prova=t.prova||{};return t.prova[mk]||(t.prova[mk]=ensCopiaRegra(mk));};
const ensAgora=()=>NOWD+'T12:00';
const ensDH=v=>v?dBR(v.slice(0,10)).slice(0,5)+' '+v.slice(11,16):'';
const ensJanela=(ab,fe)=>!ab||!fe?'com datas a definir':fe<ensAgora()?'encerrada em '+ensDH(fe):ab>ensAgora()?'abre em '+ensDH(ab)+', fecha em '+ensDH(fe):'aberta até '+ensDH(fe);
const ensResp=(a,mk,ex)=>a.resp&&a.resp[mk]&&a.resp[mk][ex];
const ensNaoFez=(pv,a,mk,ex)=>{const fe=ex==='s'?pv.fe2:pv.fe;return !!fe&&fe<ensAgora()&&!ensResp(a,mk,ex);};
/* objetivas corrigem sozinhas: só pontua quem acerta exatamente; a dissertativa depende do ponto dado pelo professor (null = falta corrigir) */
function ensAcerto(q,r){if(r==null)return false;if(q.tipo==='vf')return r===q.ok;if(q.tipo==='ass')return q.pares.every((p,i)=>r[i]===i);return r.length===q.ok.length&&q.ok.every(i=>r.includes(i));}
const ensPts=(q,r,man)=>q.tipo==='dis'?(!r?0:man&&man[q.id]!=null?man[q.id]:null):ensAcerto(q,r)?q.pts:0;
function ensNotaDe(Q,resp,man){const tot=Q.reduce((s,q)=>s+q.pts,0),P=Q.map(q=>ensPts(q,resp.r[q.id],man));return !tot||P.includes(null)?null:Math.round(P.reduce((s,x)=>s+x,0)/tot*100)/10;}
const ENS_AID={'':'prova',p2:'p2'},ensEhEx=aula=>/^(prova|p2):/.test(aula);
const ensExDe=aula=>aula.startsWith('p2:')?'p2':'';
const ensExNome=e=>e.ex?'Prova substituta':'Prova';
const ensRecupera=(pv,nt,naoFez)=>!!(pv.on&&pv.sub&&(nt.nota!=null?nt.nota<pv.min:naoFez));
const ensMkDe=(t,aula)=>{if(ensEhEx(aula))return aula.slice(aula.indexOf(':')+1);const a=ensAulasT(t).find(x=>x.id===aula);return a?a.mk:ensModKeys(t)[0];};
/* primeiro se planeja o módulo 1, depois os seguintes: devolve o motivo da trava ('' = liberado) */
function ensModTrava(t,mk){const K=ensModKeys(t),i=K.indexOf(mk);for(let j=0;j<i;j++)if(ensEncontrosDe(t.id).some(e=>e.mk===K[j]&&!e.ex&&e.st==='resolver'))return `Planeje primeiro o ${ensModRot(t,j)}`;return '';}
/* aulas que o diálogo de planejar oferece: as dos módulos liberados, com a prova ao fim de cada um */
const ensAulasPlan=t=>ensMods(t).filter(m=>!ensModTrava(t,m.k)).flatMap(m=>{const a=ensAulasT(t).filter(x=>x.mk===m.k);ensEncontrosDe(t.id).filter(e=>e.prova&&e.mk===m.k&&e.st==='resolver').forEach(e=>a.push({id:e.aula,t:e.at,mk:m.k,prova:true}));return a;});
/* preenche de uma vez, com as datas vazias da repetição, os encontros sem data do módulo (na ordem das aulas, a prova por último) */
function ensPreencher(tid,i){const t=ensTurmaBy(tid),mk=ensModKeys(t)[i],rc=t.rec;if(!rc||rc.freq==='none'||ensModTrava(t,mk))return [];
 const L=ensEncontrosDe(tid).filter(e=>e.mk===mk&&!e.ex&&e.st==='resolver'),D=ensVazias(t),feitos=[];let k=0;
 for(const e of L){while(k<D.length&&ensDataErro(e,D[k]))k++;if(k>=D.length)break;const mod=e.prova?'presencial':rc.mod;Object.assign(e,{d:D[k++],hora:rc.hora,mod,loc:mod==='online'?rc.link:rc.end,st:'agendado'});feitos.push(e);}
 return feitos;}
/* ---------- aluno por módulo: presença, nota e situação ---------- */
const ensCursa=(t,a,mk)=>ensModKeys(t).indexOf(mk)>=(a.ini||0)&&!(a.apro&&a.apro[mk]);
const ensModAbertos=t=>ensMods(t).filter(m=>!ensEncontrosDe(t.id).some(e=>e.mk===m.k&&e.d&&e.d<NOWD));
function ensPresMod(t,a,mk){const r=ensRealizados(t.id).filter(e=>e.mk===mk);return r.length?Math.round(r.filter(e=>e.pres[a.id]).length/r.length*100):null;}
const ENS_MS={aprovado:['Aprovado','var(--st-int)','var(--st-int-bg)'],aprov_ant:['Aproveitado','var(--brand-text)','var(--brand-soft)'],andamento:['Em andamento','var(--ink-muted)','var(--surface-2)'],cursar:['A cursar','var(--ink-muted)','var(--surface-2)'],fora:['Não cursou','var(--ink-muted)','var(--surface-2)'],liberar:['Aguardando liberação','var(--st-sol)','var(--st-sol-bg)'],semnota:['Aguardando nota','var(--st-sol)','var(--st-sol-bg)'],recup:['Pode fazer a substitutiva','var(--st-sol)','var(--st-sol-bg)'],reprovado:['Nota abaixo do mínimo','var(--st-rec)','var(--st-rec-bg)'],presenca:['Presença abaixo do mínimo','var(--st-sol)','var(--st-sol-bg)']};
function ensModSit(t,a,mk){
 const i=ensModKeys(t).indexOf(mk),pv=ensProva(t,mk),ap=a.apro&&a.apro[mk],nt=a.notas&&a.notas[mk]||{},nf=!ap&&pv.on&&ensNaoFez(pv,a,mk,'n'),L=[nt.nota,nt.rec].filter(x=>x!=null),fin=L.length?Math.max(...L):null;
 const p=ap?(ap.p==null?null:ap.p):ensPresMod(t,a,mk),C=ensClasses(t.id).filter(e=>e.mk===mk),fim=C.length>0&&C.every(e=>e.st==='realizado'&&e.pres);
 const baixa=!ap&&p!=null&&p<pv.pmin,notaBaixa=!ap&&pv.on&&(fin!=null?fin<pv.min:nf),dec=ap?ap.dec:nt.dec;
 const st=ap?'aprov_ant':i<(a.ini||0)?'fora':!fim?(p==null?'cursar':'andamento'):pv.on&&fin==null&&!nf?'semnota':pv.on&&(nt.nota!=null&&!nt.lib||nt.rec!=null&&!nt.lib2)?'liberar':notaBaixa&&!(dec&&dec.nota)?(ensRecupera(pv,nt,nf)&&nt.rec==null&&!ensNaoFez(pv,a,mk,'s')?'recup':'reprovado'):baixa&&!(dec&&dec.pres)?'presenca':'aprovado';
 return {p,nt,fin:ap?ap.nota:fin,pv,ap,baixa,notaBaixa,dec,fim,st};
}
const ensModOk=s=>s==='aprovado'||s==='aprov_ant';
const ensNAprov=(t,a)=>ensMods(t).filter(m=>ensModOk(ensModSit(t,a,m.k).st)).length;
/* certificado: jornada (ou curso com prova) exige todos os módulos aprovados; curso avulso sem prova segue pela presença, como antes */
const ensPorModulo=t=>ensMulti(t)||ensMods(t).some(m=>ensProva(t,m.k).on);
const ensApto=(t,a)=>ensPorModulo(t)?ensMods(t).every(m=>ensModOk(ensModSit(t,a,m.k).st)):ensAtingiu(t,a)||!!(a.notas&&a.notas[t.cur]&&a.notas[t.cur].dec);
/* módulos que o membro já venceu em turma anterior */
function ensAproDe(n,t){const o={};ensModKeys(t).forEach(mk=>{const h=S.ens.hist.find(x=>x.n===n&&x.mk===mk);if(h){o[mk]={turma:h.turma,nota:h.nota};return;}
 for(const a of S.ens.alu){if(a.n!==n||a.sit==='ca')continue;if(a.apro&&a.apro[mk]){o[mk]=a.apro[mk];break;}const o2=a.turma&&a.turma!==t.id&&ensTurmaBy(a.turma);if(!o2||!ensTemCurso(o2,mk))continue;const s=ensModSit(o2,a,mk);if(s.st==='aprovado'){o[mk]={turma:o2.n,nota:s.fin,p:s.p,dec:s.dec};break;}}});return o;}
/* ---------- transferência: a MESMA matrícula muda de turma; leva o que já foi aprovado e o resto é feito inteiro ---------- */
const ensUltDe=a=>a.de&&a.de[a.de.length-1];
const ensJorDe=a=>a.turma?(ensTurmaBy(a.turma)||{}).jor:(ensUltDe(a)||{}).jor;
function ensFeitos(a){const t=a.turma&&ensTurmaBy(a.turma);if(!t)return Object.assign({},a.apro);const o={};ensModKeys(t).forEach(mk=>{const s=ensModSit(t,a,mk);if(ensModOk(s.st))o[mk]=s.ap||{turma:t.n,nota:s.fin,p:s.p,dec:s.dec};});return o;}
/* turmas da mesma jornada, com vaga e com algum módulo pendente que ainda não começou */
const ensDestinos=(a,f)=>{const jor=ensJorDe(a);return S.ens.turmas.filter(t=>t.jor&&t.jor===jor&&t.id!==a.turma&&ensOcup(t)<t.vagas&&ensModAbertos(t).some(m=>!f[m.k]));};
/* dest '' = fica aguardando uma turma */
function ensTransferir(a,dest){const f=ensFeitos(a),o=a.turma&&ensTurmaBy(a.turma);
 if(o)a.de=[...(a.de||[]),{turma:o.id,jor:o.jor,em:NOWD,para:''}];
 const h=ensUltDe(a),t=dest&&ensTurmaBy(dest);a.apro=f;a.notas={};a.turma=t?t.id:'';a.ini=t?ensModAbertos(t).find(m=>!f[m.k]).i:0;if(t){a.sit='ma';h.para=t.id;}}
/* cada encontro nasce "a resolver" (sem data, professor nem modalidade); quantos encontros cada aula tem vem do CURSO (ensEncN) */
const ensEncNovo=(t,aula,ai,at,n,tot)=>({id:ensId('e'),turma:t.id,aula,mk:ensMkDe(t,aula),prova:ensEhEx(aula),ex:ensExDe(aula),ai,at,n,tot,d:'',hora:t.hora,profs:[],mod:'',loc:'',st:'resolver',pres:null,np:0,why:{},desc:''});
const ENS_ENC_MAX=6;
/* nº de encontros de uma aula = atributo do CURSO no Ensino (aba Aulas do curso); padrão 1 */
const ensEncN=(cur,aid)=>{const c=S.ens.cursoCfg[cur];return c&&c[aid]&&c[aid].enc||1;};
const ensEncTotal=cu=>ensAulas(cu).reduce((s,a)=>s+ensEncN(cu.k,a.id),0);
/* "curso: N" so quando os encontros projetados da turma diferem do total do curso (excecao local); senao '' */
const ensCursoTxt=t=>{const M=ensMods(t);if(!M.length)return '';const n=M.reduce((s,m)=>s+ensEncTotal(m.cu),0);return n!==ensClasses(t.id).length?(t.jor?'jornada: ':'curso: ')+n:'';};
function ensProjetar(t){ensAulasT(t).forEach((a,ai)=>{const N=ensEncN(a.mk,a.id);for(let n=1;n<=N;n++)S.ens.enc.push(ensEncNovo(t,a.id,ai,a.t,n,N));});return ensEncontrosDe(t.id).length;}
/* muda o nº de encontros da aula no curso; as turmas SEM encontro agendado nessa aula atualizam, as outras ficam como estão (exceção local) */
function ensCfgSet(cur,aid,n){n=Math.max(1,Math.min(ENS_ENC_MAX,+n||1));const c=S.ens.cursoCfg[cur]||(S.ens.cursoCfg[cur]={});c[aid]={enc:n};
 S.ens.turmas.filter(t=>ensTemCurso(t,cur)).forEach(t=>{const au=ensAulasT(t),ai=au.findIndex(a=>a.id===aid),L=ensDeAula(t.id,aid);if(ai<0||L.some(e=>e.st!=='resolver'))return;
  while(L.length>n){const e=L.pop();S.ens.enc.splice(S.ens.enc.indexOf(e),1);}
  while(L.length<n){const e=ensEncNovo(t,aid,ai,au[ai].t,L.length+1,n);S.ens.enc.push(e);L.push(e);}
  L.forEach((e,i)=>{e.n=i+1;e.tot=n;});});
 ensSync();return n;}
const ensDeAula=(tid,aula)=>ensEncontrosDe(tid).filter(e=>e.aula===aula);
/* projetados (os encontros da aula NA TURMA), agendados (com data) e os que faltam agendar */
function ensAulaSt(tid,aula){const L=ensDeAula(tid,aula),m=L.filter(e=>e.st!=='resolver').length;return {p:L.length,m,k:L.length-m};}
const ensProfsAula=(tid,aula)=>[...new Set(ensDeAula(tid,aula).flatMap(e=>e.profs||[]))];
/* acrescenta um encontro ao fim da aula (herda os professores do último); fica "a resolver" */
function ensEncAdd(tid,aula,ai,at){const t=ensTurmaBy(tid),L=ensDeAula(tid,aula),u=L[L.length-1],e=ensEncNovo(t,aula,u?u.ai:ai,u?u.at:at,L.length+1,L.length+1);if(u)e.profs=u.profs.slice();S.ens.enc.push(e);L.forEach(x=>{x.tot=L.length+1;});ensSync();return e;}
/* tira um encontro (nunca o único da aula nem um já realizado) e renumera os outros */
function ensEncRm(id){const e=S.ens.enc.find(x=>x.id===id);if(!e||e.st==='realizado')return false;const R=ensDeAula(e.turma,e.aula).filter(x=>x!==e);if(!R.length)return false;S.ens.enc.splice(S.ens.enc.indexOf(e),1);R.forEach((x,i)=>{x.n=i+1;x.tot=R.length;});ensSync();return true;}
/* recorrência: o padrão de datas da turma (kernel de recorrência: toda semana, a cada 15 dias, mensal) */
const ensRecNorm=r=>Object.assign({freq:'none',days:[],hora:ENS_HORA,dur:90,mmode:'semana',recesso:false,skip:[],mod:'presencial',end:ENS_TEMPLO,link:ENS_LINK},r||{});
const ensDifDias=(a,b)=>Math.round((Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8,10))-Date.UTC(+b.slice(0,4),+b.slice(5,7)-1,+b.slice(8,10)))/864e5);
/* FUNÇÃO PURA: as datas da recorrência de t.rec entre t.ini e t.fim (sem as datas puladas e, com recesso, sem janeiro e julho) */
function ensDatasRec(t){
 const r=t&&t.rec;if(!r||r.freq==='none'||!r.days||!r.days.length||!t.ini||!t.fim||t.fim<t.ini)return [];
 const ok=d=>d>=t.ini&&d<=t.fim&&!(r.skip||[]).includes(d)&&!(r.recesso&&/^\d{4}-0[17]-/.test(d)),o=[];
 if(r.freq==='mensal'){
  const w=r.days[0];let p=t.ini;while(ensDow(p)!==w)p=ensAddD(p,1);const n=Math.ceil(+p.slice(8)/7),dia=+t.ini.slice(8),y0=+t.ini.slice(0,4),m0=+t.ini.slice(5,7);
  for(let k=0;k<240;k++){const y=y0+Math.floor((m0-1+k)/12),m=(m0-1+k)%12+1,ym=y+'-'+String(m).padStart(2,'0');if(ym>t.fim.slice(0,7))break;let d;
   if(r.mmode==='dia')d=ym+'-'+String(Math.min(dia,new Date(y,m,0).getDate())).padStart(2,'0');
   else{let x=ym+'-01';while(ensDow(x)!==w)x=ensAddD(x,1);x=ensAddD(x,7*(n-1));d=x.slice(0,7)===ym?x:ensAddD(x,-7);}
   if(ok(d))o.push(d);}
  return o;}
 const base=ensAddD(t.ini,-ensDow(t.ini));
 for(let d=t.ini,i=0;d<=t.fim&&i<1500;d=ensAddD(d,1),i++){if(!r.days.includes(ensDow(d)))continue;if(r.freq==='quinzenal'&&Math.floor(ensDifDias(d,base)/7)%2)continue;if(ok(d))o.push(d);}
 return o;}
/* datas da recorrência que ainda não têm encontro (de hoje em diante): as "caixas vazias" do Calendário */
function ensVazias(t,datas){const com=new Set(S.ens.enc.filter(e=>e.turma===t.id&&e.d).map(e=>e.d));return (datas||ensDatasRec(t)).filter(d=>d>=NOWD&&!com.has(d));}
/* datas × encontros projetados: '' quando batem ou a turma não tem recorrência */
function ensDifTxt(t,datas){if(!t.rec||t.rec.freq==='none')return '';const D=(datas||ensDatasRec(t)).length,E=ensEncontrosDe(t.id).filter(e=>!e.ex).length,x=D-E;return x>0?`sobram ${x} ${x===1?'data':'datas'}`:x<0?`faltam ${-x} ${-x===1?'data':'datas'}`:'';}
const ensRecResumo=r=>{if(!r||r.freq==='none')return 'Sem recorrência';const dn=r.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(w=>DOWS[w]).join(', '),h=r.hora;return (r.freq==='semanal'?'Toda semana':r.freq==='quinzenal'?'A cada 15 dias':'Todo mês')+' · '+dn+' · '+h;};
function ensTurmaNova(d){
 const cu=ensCursoBy(d.cur),rec=ensRecNorm(d.rec);
 const j=d.jor?jById(d.jor):null;
 const t={id:d.id||ensId('t'),n:d.n,s:d.s||ensTag(d.n),tone:d.tone||TONES[S.ens.turmas.length%6],cur:j?'':d.cur,jor:j?j.id:'',mods:j?ensJorKeys(j):[d.cur],prova:{},cn:j?j.n:cu?cu.c.n:(d.cn||''),desc:d.desc||'',ab:d.ab,fe:d.fe,ini:d.ini,fim:d.fim,vagas:+d.vagas||0,valor:+d.valor||0,pmin:d.pmin==null?75:+d.pmin,cert:d.cert!==false,bolsa:d.bolsa||'',tel:d.tel||'',link:d.link||'',hora:rec.freq!=='none'?rec.hora:(d.hora||ENS_HORA),rec};
 ensModKeys(t).forEach(k=>ensProva(t,k));if(!j&&t.prova[d.cur])t.cert=t.cert&&t.prova[d.cur].cert;S.ens.turmas.unshift(t);ensProjetar(t);return t;
}
function ensTurmaSalvar(id,d){const t=ensTurmaBy(id);if(!t)return null;['n','desc','ab','fe','ini','fim','bolsa','tel','link'].forEach(k=>{if(d[k]!=null)t[k]=d[k];});t.vagas=+d.vagas||t.vagas;t.valor=+d.valor||0;if(ensMulti(t))t.cert=!!d.cert;t.s=ensTag(t.n);
 if(d.rec){t.rec=ensRecNorm(Object.assign({},t.rec,d.rec));if(t.rec.freq!=='none')t.hora=t.rec.hora;}return t;}
function ensTurmaExcluir(id){S.ens.alu.filter(a=>a.turma===id&&a.de&&a.de.length&&a.sit!=='ca').forEach(a=>{ensTransferir(a,'');a.de.pop();ensUltDe(a)&&(ensUltDe(a).para='');});S.ens.turmas=S.ens.turmas.filter(t=>t.id!==id);S.ens.enc=S.ens.enc.filter(e=>e.turma!==id);S.ens.alu=S.ens.alu.filter(a=>a.turma!==id);S.ens.fila=S.ens.fila.filter(f=>f.turma!==id);ensSync();}
const ensMail=n=>n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').trim().split(/\s+/).join('.')+'@email.com';
const ensDiasFila=p=>Math.max(0,ensDifDias(NOWD,p.since));
/* matricula; sem vaga, o membro entra na fila de espera (devolve 'fila') */
function ensMatricular(tid,n,forma,pago,ini){const t=ensTurmaBy(tid);if(ensOcup(t)>=t.vagas){S.ens.fila.push({id:ensId('f'),turma:tid,n,ph:'(11) 9'+String(7000+S.ens.seq*53).slice(0,4)+'-'+String(1000+S.ens.seq*91).slice(-4),em:ensMail(n),mot:'Pedido feito com a turma lotada',since:NOWD,sit:'espera',de:'',conv:''});return 'fila';}
 S.ens.alu.push({id:ensId('a'),turma:tid,n,sit:'ma',pago:!!pago,pagoEm:pago?NOWD:'',forma,ini:ini||0,apro:ensAproDe(n,t),notas:{}});return 'ok';}
/* política de reembolso da turma na data: o mínimo que a equipe devolve ao cancelar a matrícula (rfPct é o mesmo para o evento) */
function ensPolPct(t,a){
 const E=ensEncontrosDe(t.id),D=E.filter(e=>e.d&&!e.prova).map(e=>e.d).sort(),d1=D[0]||t.ini,d2=D[1];
 if(a.pagoEm&&ensDifDias(NOWD,a.pagoEm)<=7&&!E.some(e=>e.pres&&e.pres[a.id]))return {p:100,why:'arrependimento: até 7 dias da compra, sem presença'};
 if(!d1||NOWD<=ensAddD(d1,-7))return {p:100,why:'até 7 dias antes do primeiro encontro'};
 return !d2||NOWD<=d2?{p:50,why:'até o segundo encontro'}:{p:0,why:'passado o segundo encontro'};
}
/* presença e progresso são derivados das chamadas já registradas */
const ensRealizados=tid=>ensEncontrosDe(tid).filter(e=>e.st==='realizado'&&e.pres);
function ensPresAl(a){const t=ensTurmaBy(a.turma);if(!t)return null;const r=ensRealizados(a.turma).filter(e=>ensCursa(t,a,e.mk));return r.length?Math.round(r.filter(e=>e.pres[a.id]).length/r.length*100):null;}
function ensAulasOk(t,a){const enc=ensEncontrosDe(t.id);return ensAulasT(t).filter(au=>{const l=enc.filter(e=>e.aula===au.id);return l.length&&l.every(e=>e.st==='realizado'&&e.pres)&&l.filter(e=>e.pres[a.id]).length>=Math.ceil(l.length*ensProva(t,au.mk).pmin/100);}).length;}
const ensAtingiu=(t,a)=>{const p=ensPresAl(a);return p!=null&&p>=t.pmin;};
/* já não alcança a presença mínima nem comparecendo a todos os encontros que faltam (os realizados + os que ainda virão) */
const ensPerdeu=(t,a)=>{const E=ensClasses(t.id).filter(e=>ensCursa(t,a,e.mk)),R=ensRealizados(t.id).filter(e=>ensCursa(t,a,e.mk));if(!R.length)return false;return (R.filter(e=>e.pres[a.id]).length+E.length-R.length)/E.length*100<t.pmin;};
const ensCertDoc=a=>SX_DOCS.find(d=>d.ens===a.id&&!d.ensMk&&d.st==='valido');
const ensCertMod=(a,mk)=>SX_DOCS.find(d=>d.ensMk===mk&&(d.ens===a.id||d.pessoa===a.n)&&d.st==='valido');

/* ---------- dados de exemplo: o "hoje" do protótipo é NOWD (01/10/2026); em outubro há 3 turmas em paralelo ---------- */
/* professores de cada aula NAS TURMAS de exemplo (ficam nos encontros, em S.ens.enc[].profs; o Conteúdo não tem professor) */
const ENS_PROFS={'Revelação e Escrituras':['Rafael Pereira'],'Doutrina de Deus':['Marcos Lima'],'Cristologia':['Rodrigo Alves','Ana Costa'],'Pneumatologia':['Ana Costa'],'Antropologia bíblica':['Camila Duarte'],'Hamartiologia':['Diego Martins'],
 'Soteriologia':['André Rocha'],'Eclesiologia':['Renan Ferreira','Isabela Rocha'],'Escatologia':['Thiago Mendes'],'Ordenanças: batismo e ceia':['Isabela Rocha'],'Vida cristã e santificação':['Ricardo Santos'],'Missão e Reino de Deus':['Bruno Carvalho'],
 'Pentateuco':['Rafael Pereira'],'Livros históricos':['Camila Duarte'],'Poetas e profetas':['Marcos Lima']};
const ENS_FIRST=['Ana','Bruno','Camila','Daniel','Elisa','Fábio','Gabriela','Henrique','Isadora','João','Karen','Lucas','Mariana','Nicolas','Olívia','Paulo','Queila','Rafaela','Sérgio','Tatiana','Ulisses','Vanessa','Wesley','Yasmin','Zeca'];
const ENS_SURN=['Almeida','Barbosa','Cardoso','Dias','Esteves','Freitas','Gomes','Henriques','Ibrahim','Junqueira','Lopes','Moraes','Neves','Oliveira','Pinto'];
const ENS_MEMBROS=['Larissa Pinto Rocha','Fernanda Alves Melo','Gabriel Souza','Helena Duarte','Camila Sousa'];
const ENS_NPAGO=[3,8,13,19,24,29,35];
const ENS_SALA1='Templo, Sala 1 — Rua das Acácias, 120';
const ensDow=iso=>new Date(iso+'T12:00').getDay();
const ensAddD=(iso,n)=>{const d=new Date(iso+'T12:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const ENS_TIMES=[['Professores','Marcos Lima',['Rafael Pereira','Marcos Lima','Rodrigo Alves','Ana Costa','Camila Duarte','Diego Martins','André Rocha','Renan Ferreira','Thiago Mendes','Isabela Rocha','Ricardo Santos','Bruno Carvalho']],['Apoio técnico (transmissão online)','Diego Faria',['Diego Faria','Lucas Mendes','Rafa Toledo']]];
function ensSeed(){
 if(S.ens)return;
 S.ens={seq:0,modCfg:{},cursoCfg:{},turmas:[],enc:[],alu:[],fila:[],hist:[]};
 const cur=t=>{const r=ensCursos().find(x=>x.c.n===t);return r?r.k:'';};
 /* nº de encontros por aula é do CURSO: Teologia tem 6 por aula (a última, 5: 71 no total) e o Antigo Testamento, 2 por aula; os demais cursos, 1 */
 const cfg=(nome,L)=>{const k=cur(nome);ensAulas(ensCursoBy(k)).forEach((a,i)=>{(S.ens.cursoCfg[k]||(S.ens.cursoCfg[k]={}))[a.id]={enc:L[i]};});};
 cfg('Teologia Sistemática',[6,6,6,6,6,6,6,6,6,6,6,5]);cfg('Introdução ao Antigo Testamento',[2,2,2]);
 /* os encontros nascem do curso; os nSched primeiros (na ordem das aulas) ocupam as primeiras datas da recorrência; os outros ficam sem data
    e as datas que sobram viram caixas vazias no Planejamento. Realizado = data antes de NOWD. o.tots = exceção local (nº de encontros por aula só desta turma) */
 const mk=(o,nSched,nAl,sitF,pagoF,fila)=>{
  const t=ensTurmaNova(o),au=ensAulas(ensCursoBy(t.cur));
  if(o.tots){S.ens.enc=S.ens.enc.filter(e=>e.turma!==t.id);au.forEach((a,ai)=>{for(let n=1;n<=o.tots[ai];n++)S.ens.enc.push(ensEncNovo(t,a.id,ai,a.t,n,o.tots[ai]));});}
  const D=ensDatasRec(t);
  ensEncontrosDe(t.id).forEach((e,i)=>{e.profs=(ENS_PROFS[e.at]||[]).slice();
   if(i<nSched&&D[i]){e.d=D[i];e.mod=e.prova?'presencial':o.mod(i,D[i]);e.loc=e.mod==='online'?ENS_LINK:t.rec.end;e.st=e.d<NOWD?'realizado':'agendado';}});
  for(let i=0;i<nAl;i++)S.ens.alu.push({id:t.id+'a'+i,turma:t.id,n:ENS_FIRST[(i+o.off)%25]+' '+ENS_SURN[(i*7+3+o.off)%15],sit:sitF(i),pago:pagoF(i),forma:i%3===0?'À vista':'Cartão em 10x'});
  const al=ensAlunosDe(t.id).filter(a=>a.sit==='ma');
  /* presença plausível: cada aluno tem a sua taxa (o.f(i)), distribuída pelas chamadas já realizadas */
  ensEncontrosDe(t.id).filter(e=>e.st==='realizado'&&!e.prova).forEach((e,k)=>{e.pres={};al.forEach((x,i)=>{const f=o.f?o.f(i):1,ph=(i*.37)%1;e.pres[x.id]=Math.floor((k+1)*f+ph)>Math.floor(k*f+ph);});e.np=al.filter(x=>e.pres[x.id]).length;});
  (fila||[]).forEach((p,i)=>S.ens.fila.push({id:t.id+'f'+i,turma:t.id,n:p[0],ph:p[1],since:p[2],em:ensMail(p[0]),mot:p[3],sit:p[4]||'espera',de:'',conv:p[4]==='convidado'?'2026-09-28':''}));
  return t;};
 /* a ordem de criação é inversa: a lista mostra a mais nova primeiro (Noite, Manhã, Antigo Testamento) */
 /* Introdução ao Antigo Testamento: terças 15:00 a cada 15 dias, de 06/10 a 08/12/2026 (5 datas, 6 encontros projetados: falta 1 data); inscrições encerradas, lotada; 3 encontros com data, 2 datas vazias */
 mk({id:'at',off:7,n:'Introdução ao Antigo Testamento',s:'Antigo Testamento',tone:'menta',cur:cur('Introdução ao Antigo Testamento'),desc:'Visão geral do Antigo Testamento, do Pentateuco aos profetas.',ab:'2026-08-03',fe:'2026-09-25',ini:'2026-10-06',fim:'2026-12-08',vagas:30,valor:600,pmin:75,cert:true,bolsa:'',tel:'(11) 98754-2201',link:'',
   rec:{freq:'quinzenal',days:[2],hora:'15:00',dur:90,recesso:true,mod:'presencial',end:ENS_SALA1,link:ENS_LINK},mod:i=>i===0?'online':'presencial'},
  3,30,()=>'ma',i=>i%11!==5,
  [['Marcelo Tavares','(11) 98877-1204','2026-09-02','Já li o Pentateuco por conta e quero aprofundar com orientação.'],['Beatriz Nogueira','(11) 97766-3321','2026-09-09','Vou liderar um grupo de estudo na minha casa.'],['Henrique Matos','(11) 99655-2110','2026-09-18','Perdi o prazo de inscrição; posso pagar à vista.','convidado']]);
 /* Teologia 2026 — Manhã: quintas 09:00 a partir de 05/11/2026 (24 datas); exceção local: 22 encontros projetados (sobram 2 datas); inscrições abertas até 30/10, vagas livres */
 mk({id:'man',off:3,n:'Teologia 2026 — Manhã',s:'Manhã',tone:'damasco',cur:cur('Teologia Sistemática'),desc:'Turma da manhã do curso de Teologia Sistemática.',ab:'2026-09-01',fe:'2026-10-30',ini:'2026-11-05',fim:'2027-05-27',vagas:30,valor:1000,pmin:75,cert:true,bolsa:'Bolsa Ensino 50%',tel:'(11) 98754-2201',link:'https://chat.whatsapp.com/ensino-manha',
   rec:{freq:'semanal',days:[4],hora:'09:00',dur:90,recesso:true,skip:['2026-12-24','2026-12-31'],mod:'presencial',end:ENS_TEMPLO,link:ENS_LINK},tots:[2,2,2,2,2,2,2,2,2,2,1,1],mod:i=>i%4===3?'online':'presencial'},
  15,18,i=>i===7?'tr':'ma',i=>i%6!==5);
 /* Teologia 2026 — Noite: terças e quintas 19:30, de 03/03 a 15/12/2026 (71 datas = 71 encontros do curso); até 30/09 realizados, depois agendados (as 3 últimas datas vazias); lotada 40/40, fila 5 */
 mk({id:'noi',off:0,f:i=>i<5?[1,.98,.96,.94,.92][i]:i<11?[.55,.58,.6,.57,.62,.59][i-5]:.67+(i%7)*.007,n:'Teologia 2026 — Noite',s:'Noite',tone:'ceu',cur:cur('Teologia Sistemática'),desc:'Turma da noite do curso de Teologia Sistemática: doze aulas, com um ou mais professores por aula.',ab:'2026-01-12',fe:'2026-02-27',ini:'2026-03-03',fim:'2026-12-15',vagas:40,valor:1000,pmin:75,cert:true,bolsa:'Bolsa Ensino 50%',tel:'(11) 98754-2201',link:'https://chat.whatsapp.com/ensino-noite',
   rec:{freq:'semanal',days:[2,4],hora:ENS_HORA,dur:90,recesso:true,skip:['2026-04-02','2026-06-04','2026-09-10'],mod:'presencial',end:ENS_TEMPLO,link:ENS_LINK},mod:(i,d)=>ensDow(d)===4&&i%3===0?'online':'presencial'},
  68,41,i=>i===40?'ca':(i===11||i===27)?'tr':'ma',i=>i!==40&&!ENS_NPAGO.includes(i),
  [['Luana Souza','(11) 98123-4501','2026-02-12','Trabalho de manhã e só consigo estudar à noite.'],['Paulo Alves','(11) 97234-1180','2026-02-15','Qualquer turma serve; o que importa é começar neste ano.'],['Tereza Brandão','(11) 99345-7720','2026-02-18','Só posso de manhã, depois que as crianças vão à escola.'],['Otávio Lins','(11) 96456-3302','2026-02-20','Indicado pelo líder da minha casa; prefiro a noite.'],['Priscila Guedes','(11) 98567-9014','2026-02-22','Quero fazer junto com meu marido, que já está matriculado.','convidado']]);
 /* cruzamentos de propósito: terça 20/10 = o mesmo professor (Rafael Pereira) em duas turmas no mesmo horário; terça 03/11 = o mesmo local (Sala 3 do Templo) no mesmo horário */
 const E=(tid,d)=>ensEncontrosDe(tid).filter(e=>e.d===d);
 E('noi','2026-10-20').forEach(e=>{e.profs=['Rafael Pereira'];});
 E('at','2026-10-20').forEach(e=>{e.hora='19:30';e.profs=['Rafael Pereira'];e.mod='presencial';e.loc=ENS_SALA1;});
 E('noi','2026-11-03').forEach(e=>{e.profs=['Ana Costa'];});
 E('at','2026-11-03').forEach(e=>{e.hora='19:30';e.profs=['Marcos Lima'];e.mod='presencial';e.loc=ENS_TEMPLO;});
 ensSeedJornada(cfg,mk);
}
/* turma de jornada: Teologia Sistemática — Fundamentos da Fé, 4 módulos, segundas 19h30–21h30 de março a dezembro, online e o último do mês presencial.
   Módulos I, II e III com prova (IV sem); I, II e III já dados, IV começa em outubro */
function ensSeedJornada(cfg,mk){
 const j=jById('j5'),K=ensJorKeys(j),[m1,m2,m3,m4]=K;
 j.courses.forEach((c,i)=>cfg(c.n,[[2,2,2,2],[2,2,2,2],[3,3,3,2],[3,2,2,2]][i]));
 K.flatMap(k=>ensAulas(ensCursoBy(k))).forEach((a,i)=>{ENS_PROFS[a.t]=ENS_PROFS[a.t]||[['Rafael Pereira','Marcos Lima','Rodrigo Alves','Ana Costa','Camila Duarte','André Rocha'][i%6]];});
 ensSeedProvas(K);
 /* turma seguinte da mesma jornada, ainda sem datas: é o destino das transferências e mostra o planejamento por módulo */
 mk({id:'jor27',off:2,n:'Fundamentos da Fé 2027',s:'Fundamentos 2027',tone:'rosado',jor:j.id,
   desc:'Teologia sistemática em quatro módulos, da revelação à consumação.',ab:'2026-10-01',fe:'2027-01-31',ini:'2027-02-01',fim:'2027-11-29',vagas:30,valor:800,pmin:75,cert:true,bolsa:'Bolsa Ensino 50%',tel:'(11) 98754-2201',link:'',
   rec:{freq:'semanal',days:[1],hora:'19:30',dur:120,recesso:false,skip:[],mod:'online',end:ENS_TEMPLO,link:ENS_LINK},mod:()=>'online'},0,0,()=>'ma',()=>false);
 const t=mk({id:'jor',off:12,f:i=>[1,1,.95,.9,1][i%5],n:'Fundamentos da Fé 2026',s:'Fundamentos',tone:'salvia',jor:j.id,
   desc:'Teologia sistemática em quatro módulos, da revelação à consumação.',ab:'2026-01-12',fe:'2026-10-04',ini:'2026-03-02',fim:'2026-12-14',vagas:30,valor:800,pmin:75,cert:true,bolsa:'Bolsa Ensino 50%',tel:'(11) 98754-2201',link:'https://chat.whatsapp.com/ensino-fundamentos',
   rec:{freq:'semanal',days:[1],hora:'19:30',dur:120,recesso:false,skip:['2026-09-07','2026-10-12','2026-11-02'],mod:'online',end:ENS_TEMPLO,link:ENS_LINK},mod:(i,d)=>ensAddD(d,7).slice(0,7)!==d.slice(0,7)?'presencial':'online'},
   39,18,()=>'ma',i=>i%9!==7);
ensTurmaBy('jor27').vch=[{id:'ens-v1',code:'FUNDAMENTOS10',type:'pct',disc:10,from:'2026-09-30',to:'2027-01-31',exp:'2027-01-31',limit:20,uses:0,mode:'liberado',email:''},
 {id:'ens-v2',code:'BOLSA-JULIA',type:'val',disc:400,from:'2026-09-30',to:'2027-01-31',exp:'2027-01-31',limit:1,uses:0,mode:'especifico',email:'julia.ramos@exemplo.com'},
 {id:'ens-q1',code:'AUTOMÁTICO',name:'Inscrição em grupo',type:'q',faixas:[{min:2,pct:10},{min:4,pct:15}],from:'2026-09-30',to:'2027-01-31',exp:'2027-01-31',limit:null,uses:0,disc:0,paused:false,mode:'liberado'}];
 [[m1,'05-04','05-11','05-25','05-31'],[m2,'07-06','07-12','07-20','07-26'],[m3,'09-28','10-09','10-19','10-25']].forEach(([k,a,b,c,d])=>Object.assign(ensProva(t,k),{ab:'2026-'+a+'T19:00',fe:'2026-'+b+'T23:59',ab2:'2026-'+c+'T19:00',fe2:'2026-'+d+'T23:59'}));
 const al=ensAlunosDe(t.id),ant=x=>({turma:'Fundamentos da Fé 2025',nota:x});
 al.forEach(a=>{a.apro={};a.notas={};a.ini=0;});
 al[0].apro={[m4]:ant(9)};al[2].apro={[m1]:ant(8.5)};al[5].apro={[m1]:ant(8),[m2]:ant(7.5)};al[5].ini=2;
 ensEncontrosDe(t.id).filter(e=>e.pres).forEach(e=>{al.forEach(a=>{if(!ensCursa(t,a,e.mk))delete e.pres[a.id];});});
 /* presença baixa de propósito: o 5º aluno no Módulo I (aprovado com motivo) e o 8º no Módulo III (aviso) */
 [[al[4],m1,3],[al[7],m3,5]].forEach(([a,k,n])=>{ensClasses(t.id).filter(e=>e.mk===k&&e.pres).forEach((e,i)=>{e.pres[a.id]=i>=n;});});
 ensClasses(t.id).filter(e=>e.pres).forEach(e=>{e.np=al.filter(a=>e.pres[a.id]).length;});
 const N=[8.5,9,7.5,8,9.5,7,8];
 al.forEach(a=>{a.resp={};});
 const fez=(a,k,ex,alvo,pend,em)=>{const Q=ensProva(t,k).q[ex],s=ensSimula(Q,alvo),nt=a.notas[k]||(a.notas[k]={}),man=pend?{}:s.man,R=(a.resp[k]||(a.resp[k]={}))[ex]={em,r:s.r};nt[ex==='n'?'man':'man2']=man;nt[ex==='n'?'nota':'rec']=ensNotaDe(Q,R,man);return nt;};
 al.forEach((a,i)=>[m1,m2,m3].forEach((k,x)=>{if(!ensCursa(t,a,k)||(k===m3&&i===15))return;const pend=k===m3&&i%6===3,nt=fez(a,k,'n',i===8&&k===m2?5.5:i===10&&k===m3?5:N[(i+x*3)%7],pend,['2026-05-06T20:10','2026-07-08T21:02','2026-09-30T20:14'][x]);nt.lib=!pend&&(x<2||i===10||i%3!==0);}));
 al[4].notas[m1].dec={por:'Marcos Lima',em:'2026-05-12',motivo:'Acompanhou as gravações em semanas de plantão no trabalho.',nota:false,pres:true};
 fez(al[8],m2,'s',7.5,false,'2026-07-22T19:40').lib2=true;al[10].notas[m3].com='Revise a segunda parte: a resposta sobre a Trindade ficou incompleta.';
 const gr=ensClasses(t.id).filter(e=>e.st==='realizado').sort((a,b)=>a.d<b.d?-1:1).pop();if(gr)gr.grav='https://youtu.be/alva-fundamentos';
 const m0=[...new Set(MEMBERS.filter(m=>m.st==='integrado').map(m=>m.n))].find(n=>!al.some(a=>a.n===n));
 if(m0)S.ens.hist.push({n:m0,mk:m1,turma:'Fundamentos da Fé 2025',nota:9},{n:m0,mk:m2,turma:'Fundamentos da Fé 2025',nota:8});
 ensTransferir(al[13],'');
}
/* banco de exemplo: por módulo, a prova normal e a substitutiva, com perguntas diferentes (10 pontos cada) */
function ensSeedProvas(K){
 let n=0;const um=(t,ops,ok,pts)=>({id:'q'+(++n),tipo:'um',t,ops,ok:[ok],pts}),va=(t,ops,ok,pts)=>({id:'q'+(++n),tipo:'var',t,ops,ok,pts}),vf=(t,ok,pts)=>({id:'q'+(++n),tipo:'vf',t,ok,pts}),as=(t,pares,pts)=>({id:'q'+(++n),tipo:'ass',t,pares,pts}),di=(t,pts)=>({id:'q'+(++n),tipo:'dis',t,lim:600,pts});
 const B=[
  {n:[um('Como chamamos a revelação de Deus por meio da criação?',['Revelação geral','Revelação especial','Tradição'],0,2),vf('A Escritura é inspirada por Deus.',true,1),va('Quais são atributos de Deus?',['Santidade','Onisciência','Limitação','Imutabilidade'],[0,1,3],2),as('Associe o termo ao sentido.',[['Onipotente','Pode tudo'],['Onipresente','Está em todo lugar'],['Onisciente','Sabe tudo']],2),di('Explique com suas palavras a doutrina da Trindade.',3)],
   s:[um('Onde a revelação especial está registrada?',['Na natureza','Nas Escrituras','Na consciência'],1,4),vf('Deus muda o seu caráter conforme a época.',false,2),di('Por que a revelação é necessária para conhecer a Deus?',4)]},
  {n:[um('O que significa justificação?',['Ser declarado justo pela fé','Tornar-se perfeito','Cumprir toda a lei'],0,2),vf('Jesus é plenamente Deus e plenamente homem.',true,1),va('A salvação é:',['Pela graça','Mediante a fé','Por mérito próprio'],[0,1],2),as('Associe o conceito ao efeito.',[['Cruz','Perdão'],['Ressurreição','Vida nova'],['Ascensão','Intercessão']],2),di('Qual a relação entre graça e obras?',3)],
   s:[um('Qual é a raiz do pecado?',['Ignorância','Rebelião contra Deus','O corpo'],1,4),vf('A obra da cruz precisa ser completada por nós.',false,2),di('Explique a expiação em poucas linhas.',4)]},
  {n:[um('Quem convence o mundo do pecado?',['A igreja','O Espírito Santo','O pregador'],1,2),vf('Os dons servem para a edificação da igreja.',true,1),va('São fruto do Espírito:',['Amor','Paz','Profecia','Domínio próprio'],[0,1,3],2),as('Associe a prática ao que ela lembra.',[['Batismo','Morte e nova vida'],['Ceia','Corpo e sangue'],['Imposição de mãos','Envio']],2),di('Qual é a missão da igreja?',3)],
   s:[um('A igreja é, antes de tudo:',['Um prédio','O corpo de Cristo','Uma instituição'],1,4),vf('O Espírito Santo é uma força impessoal.',false,2),di('Diferencie dons e fruto do Espírito.',4)]}];
 B.forEach((q,i)=>Object.assign(ensModCfg(K[i]),{on:true,sub:true,q}));
}
/* respostas de exemplo que dão a nota pedida */
function ensSimula(Q,alvo){let resto=alvo;const r={},man={};Q.forEach(q=>{if(q.tipo==='dis'){man[q.id]=Math.max(0,Math.min(q.pts,Math.round(resto*10)/10));r[q.id]='Resposta de exemplo: entendo o tema a partir das aulas e das leituras indicadas.';return;}
 const ok=resto>=q.pts;if(ok)resto-=q.pts;r[q.id]=q.tipo==='vf'?(ok?q.ok:!q.ok):q.tipo==='ass'?q.pares.map((p,i)=>ok?i:(i+1)%q.pares.length):ok?q.ok.slice():[q.tipo==='um'?(q.ok[0]+1)%q.ops.length:q.ok[0]];});return {r,man};}
ensSeed();

/* ---------- ministério de Ensino: times e escala de exemplo ---------- */
const ensMin=()=>MINIS.find(x=>x.n==='Ensino');
{const m=ensMin();if(m&&!(m.teams[0]&&m.teams[0].ppl))m.teams=ENS_TIMES.map(t=>({n:t[0],lead:t[1],ppl:[...t[2]],m:t[2].length}));}
/* garante que quem está num time também é membro do ministério */
const ensTeams=()=>{const m=ensMin();mnPpl(m);m.teams.forEach((t,k)=>t.ppl.forEach(n=>{if(!m.ppl.some(p=>p.n===n))m.ppl.push({n,role:k?'Apoio técnico':'Professor',since:'2026'});}));return m.teams;};
/* ---------- Planejamento → Agenda e Escalas (tudo é DERIVADO de S.ens.enc; nada é fixo) ----------
   ensSync() é chamada sempre que um encontro muda (planejar, mover, voltar a resolver, turma nova ou excluída):
   - cada encontro com data vira um evento da Agenda, do tipo ENS_TIPO (rótulo único em core.js; id estável 'evE'+id do encontro).
     Título = "<Curso> · <Aula>"; o subtítulo traz a turma, o nº do encontro e a modalidade;
   - a escala "esEns1" (a genérica do ministério de Ensino) ganha uma data por encontro recente ou futuro, com o bloco Professor (UM membro por professor do
     encontro) e, nos online, o bloco Transmissão online (apoio técnico). O status de cada convocação (aguardando / confirmado / recusado) mora no próprio
     membro da escala e o Planejamento o lê de lá (ensConv). Quem entra como professor recomeça como "aguardando". */
const ensEvId=e=>'evE'+e.id;
const ensHoraEv=h=>{const [a,b]=String(h||'19:30').split(':');return (+a)+'h'+(b&&b!=='00'?b:'');};
/* time encerrado não entra em escala */
const ensTime=i=>{const t=ensTeams()[i];return t&&!t.closed?t:{};};
const ensProfOpts=e=>{const l=(ensTime(0).ppl||[]).slice();((e&&e.profs)||[]).forEach(p=>{if(!l.includes(p))l.unshift(p);});MEMBERS.forEach(m=>{if(sxSitOf(m)==='ativo'&&!l.includes(m.n))l.push(m.n);});return l;};
const ensApoios=()=>(ensTime(1).ppl||[]);
const ensRecente=d=>d>=ensAddD(NOWD,-14);
function ensSyncAgenda(){
 const L=S.ens.enc.filter(e=>e.d&&e.st!=='resolver'),ids=new Set(L.map(ensEvId));
 for(let i=EVTS.length-1;i>=0;i--)if(EVTS[i].type===ENS_TIPO&&!ids.has(EVTS[i].id))EVTS.splice(i,1);
 L.forEach(e=>{const t=ensTurmaBy(e.turma);if(!t)return;const o=e.mod==='online';
  const f={t:`${t.cn} · ${e.at}`,d:e.d,time:ensHoraEv(e.hora),place:`${t.n} · encontro ${e.n} de ${e.tot} · ${o?'Online':'Presencial'} · ${e.loc}`,min:'Ensino',ens:e.id};
  if(e.prova)f.place=`${t.n} · ${e.ex?'prova substituta':'prova'} presencial · ${e.loc}`;
  const ev=EVTS.find(x=>x.id===ensEvId(e));
  if(ev)Object.assign(ev,f);else EVTS.push(EV(Object.assign({id:ensEvId(e),kind:'evento',type:ENS_TIPO},f)));});
}
function ensSyncEsc(){
 const tp=ensTime(0).n||'',ta=ensTime(1).n||'',ap=ensApoios(),L=S.ens.enc.filter(e=>e.d&&e.st!=='resolver'&&ensRecente(e.d)&&(e.mod==='online'||(e.profs||[]).length)).sort(ensCmp);
 let x=ESCALAS.find(z=>z.id==='esEns1');
 if(!L.length){if(x)ESCALAS.splice(ESCALAS.indexOf(x),1);return;}
 if(!x){x={id:'esEns1',n:'Escala Ensino — encontros planejados',min:'Ensino',desc:'Gerada pelo Planejamento: os professores de cada encontro e, nos online, o apoio técnico da transmissão.',st:'aguardando',dates:[]};ESCALAS.push(x);}
 const old=new Map(x.dates.map(d=>[d.ev,d]));let k=0;
 x.dates=L.map(e=>{const o=e.mod==='online',d=old.get(ensEvId(e))||DT(ensEvId(e),[]);
  if(o&&!e.apoio)e.apoio=ap[k++%Math.max(1,ap.length)]||'';
  const fix=(label,team,nomes,role)=>{let b=d.blocks.find(z=>z.label===label);if(!nomes.length){if(b)d.blocks.splice(d.blocks.indexOf(b),1);return;}
   if(!b){b=BK(label,[],[],team);d.blocks.push(b);}
   const ant=new Map(b.members.map(m=>[m.n,m]));b.members=nomes.map(n=>ant.get(n)||{n,role,st:e.st==='realizado'?'confirmado':'aguardando'});};
  fix('Professor',tp,e.profs||[],'Professor');fix('Transmissão online',ta,o&&e.apoio?[e.apoio]:[],'Apoio técnico');
  return d;});
 if(x.st==='aprovada'&&esMembers(x).some(m=>m.st!=='confirmado'))x.st='aguardando';
}
function ensSync(){ensSyncAgenda();ensSyncEsc();}
/* a convocação de um encontro, lida da escala: { profs: [membros, cada um com .st], apoio } */
function ensConv(e){
 const x=ESCALAS.find(z=>z.id==='esEns1'),d=x&&x.dates.find(z=>z.ev===ensEvId(e));if(!d)return null;
 const bp=d.blocks.find(b=>b.label==='Professor'),ba=d.blocks.find(b=>b.label==='Transmissão online');
 return {profs:bp?bp.members:[],apoio:ba&&ba.members[0]||null};
}
/* situação do encontro = a pior resposta entre os professores: recusou > aguardando > confirmado */
const ensCvSt=e=>{if(e.st==='resolver')return null;const c=ensConv(e);if(!c||!c.profs.length)return null;const s=c.profs.map(m=>m.st);return s.includes('recusado')?'recusado':s.includes('aguardando')?'aguardando':'confirmado';};
const ensRecusaram=e=>{const c=ensConv(e);return c?c.profs.filter(m=>m.st==='recusado').map(m=>m.n):[];};
const ENS_CV={aguardando:['Aguardando professor','var(--st-sol)','var(--st-sol-bg)'],confirmado:['Confirmado','var(--st-int)','var(--st-int-bg)'],recusado:['Professor recusou','var(--st-rec)','var(--st-rec-bg)']};
const ensCvPill=e=>{if(e.st==='realizado')return sxPill('Realizado','var(--st-int)','var(--st-int-bg)');const z=ENS_CV[ensCvSt(e)];return z?sxPill(z[0],z[1],z[2]):'';};
/* Agenda geral: a ficha do evento do Ensino lê o Planejamento (somente leitura); editar leva ao mesmo diálogo do Planejamento */
function ensEvDet(e){
 const en=S.ens.enc.find(x=>x.id===e.ens),t=en&&ensTurmaBy(en.turma);
 if(!en||!t)return `<section class="card pc"><p class="who" style="margin:0">Este encontro não está mais no Planejamento do Ensino.</p></section>`;
 const o=en.mod==='online',c=ensConv(en),kv=(k,v)=>`<div><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 const st=m=>m?(ENS_CV[m.st]?sxPill(ENS_CV[m.st][0],ENS_CV[m.st][1],ENS_CV[m.st][2]):''):'';
 const pr=(en.profs||[]).map(n=>{const m=c&&c.profs.find(z=>z.n===n);return esc(n)+' '+st(m);}).join('<br>');
 return `<div class="pgrid"><div class="col"><section class="card pc"><div class="sh"><h2>Encontro do curso</h2><button class="btn sec sm" data-a="ensPlanejar" data-v="${en.id}">${ic('pen',14)}Editar</button></div>
  <dl class="kv grid">${kv('Turma',esc(t.n))}${kv(t.jor?'Jornada':'Curso',esc(t.cn))}${ensMulti(t)?kv('Módulo',ENS_ROM[ensModKeys(t).indexOf(en.mk)]||''):''}${en.prova?kv('Prova',esc(en.at)):kv('Aula',`${en.ai+1}. ${esc(en.at)}`)+kv('Encontro',`${en.n} de ${en.tot}`)}${kv('Quando',`${ensDia(en.d)} · ${en.hora}`)}${kv('Modalidade',ensModPill(en.mod))}
   ${kv(o?'Link da transmissão':'Endereço',o?`<span class="cp" data-a="copy" data-v="${esc(en.loc)}" title="Copiar">${esc(en.loc)}</span>`:esc(en.loc))}${kv((en.profs||[]).length>1?'Professores':'Professor',pr)}${o?kv('Apoio técnico (transmissão)',en.apoio?esc(en.apoio)+' '+st(c&&c.apoio):''):''}</dl></section></div>
  <div class="col"><section class="card pc"><p class="who" style="margin:0 0 12px">Este evento nasce do Planejamento do Ministério de Ensino: data, professores e modalidade são definidos lá. Cancelar o encontro no Planejamento tira o evento da Agenda.</p><button class="btn pri" data-a="ensGoPlano">${ic('calendar',15)}Abrir no Planejamento</button></section></div></div>`;
}
{const o=evDet;evDet=function(e){return e&&e.type===ENS_TIPO?ensEvDet(e):o.apply(this,arguments);};}
{const o=evDetail;evDetail=function(){let h=o.apply(this,arguments);const e=eById(S.evt);if(!e||e.type!==ENS_TIPO)return h;
 h=h.replace(/<button class="btn sec" data-a="copy" data-v="https:\/\/alva\.app\/e\/[^"]*">[\s\S]*?<\/button>/,`<button class="btn sec" data-a="ensGoPlano">${ic('calendar',15)}Abrir no Planejamento</button>`);
 return h.replace(/<div style="position:relative"><button class="ibtn" data-a="evMenu"[\s\S]*?<\/div><\/div>/,'');};}

/* ---------- pedaços visuais ---------- */
const ensSitPill=s=>s==='ma'?sxPill('Matriculado','var(--st-int)','var(--st-int-bg)'):s==='tr'?sxPill('Trancado','var(--st-sol)','var(--st-sol-bg)'):sxPill('Cancelado','var(--st-rec)','var(--st-rec-bg)');
const ensPagoPill=p=>p?sxPill('Pago','var(--st-int)','var(--st-int-bg)'):sxPill('Aguardando pagamento','var(--st-sol)','var(--st-sol-bg)');
const ENS_TS={ab:['Aberta','var(--st-int)','var(--st-int-bg)'],lot:['Lotada','var(--st-sol)','var(--st-sol-bg)'],enc:['Encerrada','var(--ink-muted)','var(--surface-2)'],bre:['Em breve','var(--st-ace)','var(--st-ace-bg)']};
const ensTurmaPill=s=>sxPill(ENS_TS[s][0],ENS_TS[s][1],ENS_TS[s][2]);
const ensEncPill=e=>e.st==='realizado'?sxPill('Realizado','var(--st-int)','var(--st-int-bg)'):e.st==='agendado'?sxPill('Agendado','var(--ink-muted)','var(--surface-2)'):sxPill('A resolver','var(--st-sol)','var(--st-sol-bg)');
const ensModPill=m=>m==='online'?sxPill('Online','var(--brand-text)','var(--brand-soft)'):sxPill('Presencial','var(--st-int)','var(--st-int-bg)');
const ensCrumb=(raiz,back,backA,atual)=>`<span class="soft">${raiz}</span>${ic('chevR',13,2)}<button class="lnk back" data-a="${backA}">${back}</button>${ic('chevR',13,2)}<span>${esc(atual)}</span>`;
const ensNote=t=>`<div class="sx-note rise" style="--d:2;--c:var(--brand-text)">${ic('info',17,2)}<span>${t}</span></div>`;
const ensDia=iso=>`${wd(iso)}, ${fmtD(iso)}`;
const ensCmp=(a,b)=>a.d<b.d?-1:a.d>b.d?1:a.hora<b.hora?-1:a.hora>b.hora?1:0;
const ensStat=(v,l,sub)=>`<div class="kz-st"><span class="kz-v"><b>${v}</b>${sub?`<small>${sub}</small>`:''}</span><span class="kz-l">${l}</span></div>`;
const ensTurPill=t=>sxPill(esc(t.s),`var(--tone-${t.tone}-ink)`,`var(--tone-${t.tone})`);
/* cabeçalho da ficha: o MESMO desenho da Integração (cartão branco com título, subtítulo, ações, 4 indicadores, barra e abas) */
const ensHead=({crumbs,title,pill,sub,pact,kpis,bar,tabs,tab})=>`<nav class="crumb rise">${crumbs}</nav>
 <header class="card prof rise" style="--d:1">
  <div class="pid"><div class="pn"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h1>${esc(title)}</h1>${pill||''}</div><p>${sub}</p></div></div>
  <div class="pact">${pact||''}</div>
  <div class="ikpi">${kpis.map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}${bar?`<div class="ikbar">${bar}</div>`:''}</div>
  <div class="ptabs" role="tablist">${tabs.map(x=>`<button role="tab" class="${tab===x[0]?'on':''}" aria-selected="${tab===x[0]}" data-a="${x[2]}" data-v="${x[0]}">${x[1]}${x[3]!=null?`<small>${x[3]}</small>`:''}</button>`).join('')}<span class="tind"></span></div>
 </header>`;
const ensEmpty=(p,s)=>`<div class="mempty"><p>${p}</p><span>${s}</span></div>`;

/* ---------- Cursos: lista (os cursos do módulo Conteúdo) ---------- */
function ensCursosList(){
 const L=ensCursos(),T=S.ens.turmas,nA=L.reduce((s,x)=>s+ensAulas(x).length,0),comT=L.filter(x=>T.some(t=>ensTemCurso(t,x.k))).length;
 return sxHead('Ensino','Cursos','Os cursos do Conteúdo, prontos para virar turma.',`<button class="btn sec" data-a="ensAbrirConteudo" data-v="">${ic('book',15)}Abrir no Conteúdo</button>`)
 +sxKpis([['Cursos',L.length,comT+(comT===1?' com turma':' com turmas')],['Aulas',nA,'somando os cursos'],['Turmas',T.length,'de todos os cursos'],['Alunos',T.reduce((s,t)=>s+ensOcup(t),0),'somando as turmas']])
 +ensNote('<b>Nome, ordem e material das aulas ficam no Conteúdo.</b> <small>No curso você define quantos encontros cada aula tem; professores, datas e recorrência são de cada turma.</small>')
 +`<section class="card mtab ens-cl rise" style="--d:3" aria-label="Cursos"><div class="trow ensc thead"><span>Curso</span><span>Aulas</span><span>Turmas</span><span>Alunos</span><span></span></div>${L.map(x=>{const au=ensAulas(x),TT=T.filter(t=>ensTemCurso(t,x.k)),n=TT.length,m=TT.reduce((s,t)=>s+ensOcup(t),0);
  return `<div class="trow ensc" tabindex="0" data-a="ensOpenCurso" data-v="${x.k}"><span class="ensc-n"><span class="ensc-i">${ic('book',17)}</span><span class="ensc-t"><b>${esc(x.c.n)}</b><small>${esc(ensVinculo(x))}</small></span></span><span class="ensc-v"><b>${au.length}</b><em> ${au.length===1?'aula':'aulas'}</em></span><span class="ensc-p">${n?sxPill(n+(n===1?' turma':' turmas'),'var(--st-int)','var(--st-int-bg)'):sxPill('Sem turma','var(--ink-muted)','var(--surface-2)')}</span><span class="ensc-v">${n?`<b>${m}</b><em> ${m===1?'aluno':'alunos'}</em>`:'<span class="soft">—</span>'}</span><span class="ensc-a"><button class="btn sec sm" data-a="ensCriarTurma" data-v="${x.k}">${ic('plus',14,2.2)}Criar turma</button><button class="ibtn sm" data-a="ensAbrirConteudo" data-v="${x.k}" aria-label="Abrir no Conteúdo" title="Abrir no Conteúdo">${ic('arrowR',14,2)}</button></span></div>`;}).join('')}</section>`;
}

/* ---------- Curso: ficha ---------- */
function ensCursoFicha(){
 const cu=ensCursoBy(S.ensCurso);if(!cu){S.ensCurso=false;return ensCursosList();}
 const au=ensAulas(cu),T=S.ens.turmas.filter(t=>ensTemCurso(t,cu.k)),mat=T.reduce((s,t)=>s+ensOcup(t),0),cfg=ensModCfg(cu.k),tab=['mod','tur'].includes(S.ensCTab)||S.ensCTab==='prv'&&cfg.on?S.ensCTab:'aul';
 /* veio do botão Configurar da jornada (ou da prova travada da turma): a volta é para lá */
 const [vt,vid]=String(S.ensVolta||'').split('^'),volta=vt==='j'?jById(vid):vt==='t'?ensTurmaBy(vid):null;
 return ensHead({crumbs:volta?ensCrumb(vt==='j'?'Jornada':'Turma',esc(volta.n),'ensVolta',cu.c.n):ensCrumb('Ensino','Cursos','ensCursoBack',cu.c.n),title:cu.c.n,sub:`Curso do módulo Conteúdo · ${esc(ensVinculo(cu))}`,
  pact:`${volta?`<button class="btn sec" data-a="ensVolta">${ic('chevL',15)}Voltar à ${vt==='j'?'jornada':'turma'}</button>`:''}<button class="btn sec" data-a="ensAbrirConteudo" data-v="${cu.k}">${ic('book',15)}Abrir no Conteúdo</button><button class="btn pri" data-a="ensCriarTurma" data-v="${cu.k}">${ic('plus',15,2.2)}Criar turma</button>`,
  kpis:[[au.length,'Aulas'],[T.length,'Turmas'],[mat,'Alunos']],
  tabs:[['aul','Aulas','ensCTab',au.length],['mod','Módulo','ensCTab',null],...(cfg.on?[['prv','Prova','ensCTab',null]]:[]),['tur','Turmas','ensCTab',T.length]],tab})
 +`<div class="rise" style="--d:2">${tab==='aul'?ensAulasTab(cu,au):tab==='mod'?ensNote('<b>Regras do módulo.</b> <small>Cada turma nova nasce com uma cópia delas (e das provas) e pode ajustar só para si. Mudar aqui não altera turmas já criadas.</small>')+ensRegras('m~'+cu.k,cfg,cu):tab==='prv'?ensProvaEd('m~'+cu.k,cfg):ensCursoTurmas(cu,T)}</div>`;
}
/* lista de aulas: o MESMO markup e o mesmo alSum do Conteúdo (cartão ct-trail com ol.ct-al, ícones e material). Aqui é só leitura: a coluna extra de cada linha é do Ensino */
const ensAulaLi=(cu,a,i,extra)=>`<li data-id="${a.id}"><span class="ct-an">${i+1}</span><button class="ct-at" data-a="ensAbrirAula" data-v="${cu.k}|${a.id}" title="Editar no Conteúdo"><b>${esc(a.t)}</b><span>${alSum(a)}</span></button>${extra}<button class="lnk ens-ec" data-a="ensAbrirAula" data-v="${cu.k}|${a.id}">Editar no Conteúdo${ic('arrowR',13,2)}</button></li>`;
const ensAulasOl=(cu,au,fn)=>`<ol class="ct-al">${au.map((a,i)=>ensAulaLi(cu,a,i,fn(a,i))).join('')}</ol>`;
function ensAulasTab(cu,au){
 const tot=ensEncTotal(cu),nT=S.ens.turmas.filter(t=>ensTemCurso(t,cu.k)).length;
 return ensNote('<b>A aula é do Conteúdo: nome, ordem e material.</b> <small>Aqui você define só quantos encontros cada aula terá. As turmas herdam esse número ao serem criadas (e, se você mudar depois, as turmas que ainda não agendaram a aula acompanham); o Planejamento pode acrescentar ou tirar encontros em uma turma. Professores e datas são de cada turma.</small>')
 +`<section class="card ct-trail" aria-label="Aulas do curso"><div class="sh"><p class="who" style="margin:0">${au.length} ${au.length===1?'aula':'aulas'} · ${tot} ${tot===1?'encontro projetado':'encontros projetados'}${nT?' · '+nT+(nT===1?' turma':' turmas'):''}</p><button class="btn sec sm" data-a="ensAbrirConteudo" data-v="${cu.k}">Editar as aulas no Conteúdo${ic('arrowR',13,2)}</button></div>
  ${au.length?ensAulasOl(cu,au,a=>{const n=ensEncN(cu.k,a.id);return `<span class="ens-ax"><small>Encontros</small><span class="ax-step"><button type="button" data-a="ensCfgN" data-v="${cu.k}|${a.id}|-1" ${n<=1?'disabled':''} aria-label="Menos um encontro">${ic('minus',14,2.4)}</button><input value="${n}" readonly aria-label="Encontros desta aula"><button type="button" data-a="ensCfgN" data-v="${cu.k}|${a.id}|1" ${n>=ENS_ENC_MAX?'disabled':''} aria-label="Mais um encontro">${ic('plus',14,2.4)}</button></span></span>`;}):ensEmpty('Este curso ainda não tem aulas.','Cadastre as aulas no Conteúdo; elas aparecem aqui sozinhas.')}</section>`;
}
function ensCursoTurmas(cu,T){
 return `<section class="card sx-list" aria-label="Turmas do curso"><div class="sx-bar"><span class="who" style="margin:0">${T.length?T.length+(T.length===1?' turma deste curso':' turmas deste curso'):'Nenhuma turma deste curso'}</span><button class="btn pri sm" data-a="ensCriarTurma" data-v="${cu.k}">${ic('plus',14,2.2)}Criar turma</button></div>
  ${T.length?T.map(ensTurmaRow).join(''):ensEmpty('Ainda não há turma.','Use Criar turma para abrir inscrições.')}</section>`;
}
const ensTurmaRow=t=>`<div class="sx-r" tabindex="0" data-a="ensOpenTurma" data-v="${t.id}"><span class="sx-ti">${ic('users',18)}</span><span class="sx-m"><b>${esc(t.n)}</b><small>${dBR(t.ini)} a ${dBR(t.fim)} · ${ensBRL(t.valor)}</small></span><span class="sx-c">${ensTurmaPill(ensSit(t))}</span><span class="sx-s"><small>${ensOcup(t)} de ${t.vagas} vagas</small></span><span class="sx-ch">${ic('chevR',16)}</span></div>`;

/* ---------- Turmas: lista (como a lista da Integração) ---------- */
function ensTurmasList(){
 const T=S.ens.turmas,f=S.ensF,n=k=>T.filter(t=>ensSit(t)===k).length,L=T.filter(t=>f==='todas'||ensSit(t)===f);
 const vagas=T.reduce((s,t)=>s+t.vagas,0),mat=T.reduce((s,t)=>s+ensOcup(t),0),fila=S.ens.fila.length;
 return sxHead('Ensino','Turmas','As turmas abertas aparecem no app para o membro se matricular.',`<button class="btn pri" data-a="ensTurmaNew">${ic('plus',15,2.2)}Nova turma</button>`)
 +sxKpis([['Turmas',T.length,`${n('ab')} ${n('ab')===1?'aberta':'abertas'} · ${n('lot')} ${n('lot')===1?'lotada':'lotadas'} · ${n('enc')} ${n('enc')===1?'encerrada':'encerradas'}`],['Vagas',vagas,Math.max(0,vagas-mat)+' livres'],['Alunos',mat,'somando as turmas'],['Na fila de espera',fila,fila?'turmas lotadas':'ninguém esperando']])
 +ensNote('<b>A turma nasce de uma jornada do Ministério de Ensino (cada curso é um módulo) ou de um curso avulso.</b> <small>Ela tem período de inscrição, vagas, valor e regras próprias. Lotada, abre a fila de espera.</small>')
 +`<section class="card mtab rise" style="--d:3" aria-label="Turmas"><div class="tbar"><div class="chips" role="tablist">${[['todas','Todas',T.length],['ab','Abertas',n('ab')],['lot','Lotadas',n('lot')],['enc','Encerradas',n('enc')],['bre','Em breve',n('bre')]].map(c=>`<button role="tab" class="chipf ${f===c[0]?'on':''}" data-a="ensF" data-v="${c[0]}" aria-selected="${f===c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div></div>
  ${L.length?`<div class="trow ig ensl thead"><span>Turma</span><span>Inscrições</span><span>Vagas</span><span>Na fila</span><span>Ocupação</span><span>Situação</span><span></span></div>
  ${L.map(t=>{const oc=ensOcup(t),p=t.vagas?Math.min(100,Math.round(oc/t.vagas*100)):0;return `<div class="trow ig ensl" tabindex="0" data-a="ensOpenTurma" data-v="${t.id}">
   <span class="tn"><span class="hn"><b title="${esc(t.n)}">${esc(t.n)}</b><small>${esc(t.cn)}${ensMulti(t)?' · '+ensModKeys(t).length+' módulos':''}</small></span></span><span class="idt">${igShort(t.ab)} <span class="soft">a ${igShort(t.fe)}</span></span>
   <span class="inum"><b>${oc}</b><span class="soft">/${t.vagas}</span><em> vagas</em></span><span class="inum"><b>${ensFilaDe(t.id).length}</b><em> na fila</em></span>
   <span class="ipg"><span class="tr"><i style="width:${p}%;${p>=100?'background:var(--st-sol)':''}"></i></span><b>${p}%</b></span><span class="ts">${ensTurmaPill(ensSit(t))}</span><span class="tc">${ic('chevR',16)}</span></div>`;}).join('')}`:ensEmpty('Nenhuma turma aqui.','Nada corresponde a esse filtro. Use Nova turma para abrir inscrições.')}
  <div class="tfoot"><span>Mostrando ${L.length} de ${T.length}</span></div></section>`+ensPendentes();
}
/* quem foi transferido e ainda não tem turma: fica aqui até abrir */
function ensPendentes(){
 const P=S.ens.alu.filter(a=>!a.turma&&a.sit!=='ca');if(!P.length)return '';
 return `<section class="card sx-list rise" style="--d:4" aria-label="Aguardando turma"><div class="sx-bar"><span class="who" style="margin:0"><b>Aguardando turma</b> · ${P.length} ${P.length===1?'pessoa transferida':'pessoas transferidas'}, até abrir uma turma da jornada</span></div>${P.map(a=>{const h=ensUltDe(a),o=ensTurmaBy(h.turma),f=ensFeitos(a),feitos=ensJorKeys(jById(h.jor)).map((k,i)=>f[k]?ENS_ROM[i]:'').filter(Boolean).join(', '),tem=ensDestinos(a,f).length;
  return `<div class="sx-r static"><span class="sx-ti">${avN(a.n)}</span><span class="sx-m"><b>${esc(a.n)}</b><small>Saiu de ${esc(o?o.n:'turma excluída')} em ${dBR(h.em)} · ${feitos?'aprovado nos módulos '+feitos:'nenhum módulo aprovado'}</small></span><span class="sx-c">${tem?sxPill('Há turma disponível','var(--st-int)','var(--st-int-bg)'):sxPill('Sem turma por enquanto','var(--st-sol)','var(--st-sol-bg)')}</span><span class="sx-s"><small>${a.pago?'já pago':'pagamento pendente'}</small></span><span class="sx-ch"><button class="btn ${tem?'pri':'sec'} sm" data-a="ensTransf" data-v="${a.id}">Escolher turma</button></span></div>`;}).join('')}</section>`;
}

/* ---------- Turma: ficha ---------- */
function ensTurmaFicha(){
 const t=ensTurmaBy(S.ensTurma);if(!t){S.ensTurma=false;return ensTurmasList();}
 const tab=S.ensTTab,al=ensAlunosDe(t.id),oc=ensOcup(t),fila=ensFilaDe(t.id).length,ap=al.filter(a=>a.sit!=='ca'),pagos=ap.filter(a=>a.pago).length;
 const ps=ap.map(ensPresAl).filter(x=>x!=null),pm=ps.length?Math.round(ps.reduce((s,x)=>s+x,0)/ps.length):null,enc=ensEncontrosDe(t.id);
 const bar=`<div class="ibar">${oc?`<i style="flex-grow:${oc};background:var(--st-int)" title="Ocupadas: ${oc}"></i>`:''}${t.vagas>oc?`<i style="flex-grow:${t.vagas-oc};background:var(--brand-soft)" title="Livres: ${t.vagas-oc}"></i>`:''}</div>
  <div class="ileg"><span><i style="background:var(--st-int)"></i>Ocupadas <b>${oc}</b></span><span><i style="background:var(--brand-soft)"></i>Livres <b>${Math.max(0,t.vagas-oc)}</b></span><span class="soft">· ${t.vagas} vagas</span></div>`;
 const corpo={det:ensDet,mat:ensMat,fila:ensFila,vch:ensVch,pre:ensPre,not:ensNotas,prog:ensProg,prv:ensTurmaRegras}[tab]||ensDet;
 return ensHead({crumbs:ensCrumb('Ensino','Turmas','ensTurmaBack',t.n),title:t.n,pill:t.off?'<span class="stp" style="--c:var(--st-rec);--b:var(--st-rec-bg)"><i></i>Cancelada</span>':ensTurmaPill(ensSit(t)),
  sub:`${t.jor?'Jornada':'Curso'} ${esc(t.cn)}${ensMulti(t)?' · '+ensModKeys(t).length+' módulos':''} · ${dBR(t.ini)} a ${dBR(t.fim)} · ${ensBRL(t.valor)} à vista ou cartão em até 10x`,
  pact:`<button class="btn sec" data-a="ensTEdit" data-v="${t.id}">${ic('pen',15)}Editar</button><div style="position:relative"><button class="ibtn" data-a="ensMenu" aria-label="Mais ações">${ic('dots',17)}</button><div class="pop" id="ensPop" style="right:0;top:calc(100% + 6px)">${t.off?'':`<button class="pi danger" data-a="ensTCanc" data-v="${t.id}">${ic('x',17)}Cancelar turma</button>`}${ensAlunosDe(t.id).length?'':`<button class="pi danger" data-a="ensTDel" data-v="${t.id}">${ic('x',17)}Excluir turma</button>`}</div></div>`,
  kpis:[[oc+'<small class="kof">/'+t.vagas+'</small>','Alunos'],[fila,'Na fila de espera'],[pagos+'<small class="kof">/'+ap.length+'</small>','Pagos'],[pm==null?'—':pm+'<small class="kof">%</small>','Presença média']],bar,
  tabs:[['det','Detalhes','ensTTab',null],['mat','Alunos','ensTTab',oc],['fila','Fila de espera','ensTTab',fila],...(t.valor>0?[['vch','Cupons','ensTTab',(t.vch||[]).length]]:[]),['pre','Presença','ensTTab',enc.filter(e=>!e.prova&&e.st==='realizado').length+'/'+enc.filter(e=>!e.prova).length],['prv','Provas e regras','ensTTab',null],['not','Notas','ensTTab',null],['prog','Progresso e certificados','ensTTab',null]],tab})
 +`<div class="rise" style="--d:2">${corpo(t)}</div>`;
}

/* Vouchers da turma: os mesmos cartões e a mesma janela do evento */
function ensVchCtx(id){
 const t=ensTurmaBy(id);t.vch=t.vch||[];
 return {list:t.vch,intro:'Códigos de desconto válidos só para esta turma.',vazio:'Crie códigos de desconto ou bolsas para esta turma.',
  one:true,ref:t.valor,max:t.valor,multi:false,item:'curso',insc:'matrícula',qun:'matrículas',lugar:'nesta turma',sub:`Desconto na turma ${esc(t.n)}`,done:()=>ensRe()};
}
function ensVch(t){S.vchCtx=()=>ensVchCtx(t.id);return vchCards(S.vchCtx());}

/* Matriculados */
function ensMat(t){
 const al=ensAlunosDe(t.id),sai=S.ens.alu.filter(a=>a.turma!==t.id&&(a.de||[]).some(h=>h.turma===t.id)),f=S.ensSit,l=al.filter(a=>f==='todas'||a.sit===f),ls=f==='todas'||f==='tf'?sai:[],mt=t.jor?' ens-mt':'';
 const chips=[['todas','Todas',al.length+sai.length],['ma','Matriculado',al.filter(a=>a.sit==='ma').length],['tr','Trancado',al.filter(a=>a.sit==='tr').length],['ca','Cancelado',al.filter(a=>a.sit==='ca').length],...(t.jor?[['tf','Transferido',sai.length]]:[])];
 const nota=x=>x?`<small style="display:block;font-weight:400;color:var(--ink-muted)">${x}</small>`:'';
 const feito=a=>{if(!ensMulti(t))return '';const K=ensModKeys(t).map((k,i)=>a.apro&&a.apro[k]?ENS_ROM[i]:'').filter(Boolean);return [a.ini?'começou no '+ensModRot(t,a.ini):'',K.length?'já feito: '+K.join(', '):''].filter(Boolean).join(' · ');};
 const linha=a=>{const p=ensPresAl(a);return `<div class="trow im${mt}"><span class="tn">${avN(a.n)}<span><b>${esc(a.n)}</b>${nota(a.sit==='ca'?(a.pago?'valor em Financeiro › Estornos':'sem pagamento'):feito(a))}</span></span>
   <span class="ist">${a.sit==='ca'?'<span class="soft">—</span>':`${ensPagoPill(a.pago)}<span class="soft" style="margin-left:8px">${a.pago?a.forma:'Link enviado ao e-mail'}${p==null?'':' · presença '+p+'%'}</span>`}</span><span class="ts">${ensSitPill(a.sit)}</span>
   <span class="iact">${a.sit==='ma'&&!a.pago?`<button class="btn sec sm" data-a="payGo">Ir para o pagamento</button><button class="btn sec sm" data-a="payResend" data-v="${esc(a.n.split(' ')[0])}">Reenviar link</button>`:''}${t.jor&&a.sit!=='ca'?`<button class="btn sec sm" data-a="ensTransf" data-v="${a.id}">Transferir</button>`:''}${a.sit==='ma'?`<button class="ibtn sm" data-a="ensTrancar" data-v="${a.id}" aria-label="Trancar matrícula" title="Trancar matrícula">${ic('lock',15)}</button>`:a.sit==='tr'?`<button class="btn sec sm" data-a="ensReativar" data-v="${a.id}">Reativar</button>`:''}${a.sit!=='ca'?`<button class="ibtn sm" data-a="ensCancelar" data-v="${a.id}" aria-label="Cancelar matrícula" title="Cancelar matrícula">${ic('x',15)}</button>`:''}</span></div>`;};
 const saiu=a=>{const h=a.de.filter(x=>x.turma===t.id).pop(),d=a.turma&&ensTurmaBy(a.turma);return `<div class="trow im${mt}"><span class="tn">${avN(a.n)}<span><b>${esc(a.n)}</b>${nota((d?'para '+esc(d.n):'aguardando turma')+' · em '+dBR(h.em))}</span></span>
   <span class="ist"><span class="soft">Pagamento e módulos aprovados foram junto</span></span><span class="ts">${sxPill('Transferido','var(--brand-text)','var(--brand-soft)')}</span>
   <span class="iact">${a.turma?'':`<button class="btn sec sm" data-a="ensTransf" data-v="${a.id}">Escolher turma</button>`}</span></div>`;};
 return `<section class="card mtab" aria-label="Alunos"><div class="tbar"><div class="chips" role="tablist">${chips.map(c=>`<button role="tab" class="chipf ${f===c[0]?'on':''}" data-a="ensSit" data-v="${c[0]}" aria-selected="${f===c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div>
  <button class="btn pri" data-a="ensMatricular">${ic('userplus',15)}Matricular membro</button></div>
  ${l.length+ls.length?`<div class="trow im${mt} thead"><span>Aluno</span><span>Pagamento</span><span>Situação</span><span></span></div>${l.map(linha).join('')}${ls.map(saiu).join('')}`:ensEmpty('Ninguém aqui.','Nenhum aluno nesse filtro. Use Matricular membro.')}
  <div class="tfoot"><span>${l.length+ls.length} de ${al.length+sai.length} pessoas</span></div></section>`;
}
/* Transferir (só a equipe): outra turma da mesma jornada; sem destino, a pessoa fica aguardando */
function ensTransfDlg(aid){
 const a=S.ens.alu.find(z=>z.id===aid),o=a.turma&&ensTurmaBy(a.turma),j=jById(ensJorDe(a)),K=o?ensModKeys(o):ensJorKeys(j),f=ensFeitos(a),nm=a.n.split(' ')[0],rot=k=>'Módulo '+ENS_ROM[K.indexOf(k)];
 const pend=K.filter(k=>!f[k]);
 if(!pend.length){toast(`${nm} já tem todos os módulos aprovados`);return;}
 const D=ensDestinos(a,f),semNota=o?K.filter(k=>['semnota','liberar'].includes(ensModSit(o,a,k).st)):[],leva=K.filter(k=>f[k]).map(k=>`${rot(k)} (nota ${ensNum(f[k].nota)}${f[k].p==null?'':', presença '+f[k].p+'%'})`);
 let sel=D[0]&&D[0].id;
 openDlg(`${dlgHead('Transferir '+esc(nm),esc(j?j.n:'')+' · a mesma matrícula, sem novo pagamento')}
  <p class="who" style="margin:0 0 6px"><b>Leva:</b> ${leva.length?leva.join(' · ')+', com os certificados':'nenhum módulo aprovado ainda'}.</p>
  <p class="who" style="margin:0 0 12px"><b>Faz inteiro na outra turma:</b> ${pend.map(rot).join(', ')}.</p>
  ${semNota.length?`<p class="fi-note">${ic('alert',15)}<span>${semNota.map(rot).join(', ')} aguarda nota ou liberação. Lance e libere antes de transferir, senão será feito de novo.</span></p>`:''}
  ${D.length?`<div class="evq" id="ensTfL" style="grid-template-columns:1fr">${D.map((t,i)=>{const ab=ensModAbertos(t).map(m=>m.k),fora=pend.filter(k=>!ab.includes(k)),lv=t.vagas-ensOcup(t);return `<button type="button" class="evq-o ${i?'':'on'}" data-t="${t.id}"><b>${esc(t.n)}</b><small>Entra no ${rot(pend.find(k=>ab.includes(k)))} · ${lv} ${lv===1?'vaga livre':'vagas livres'}${fora.length?' · '+fora.map(rot).join(', ')+' já começou lá e continua pendente':''}</small></button>`;}).join('')}</div>`:ensEmpty('Nenhuma turma desta jornada tem vaga e módulo pendente ainda por começar.',a.turma?'A pessoa fica na lista de pendentes, em Turmas, até abrir.':'Continua na lista de pendentes até abrir.')}
  <div class="dfoot"><button class="btn sec" data-a="closeDlg">${D.length||a.turma?'Cancelar':'Fechar'}</button>${D.length?'<button class="btn pri" id="ensTfOk">Transferir</button>':a.turma?'<button class="btn pri" id="ensTfOk">Deixar como pendente</button>':''}</div>`,'sm');
 const L=$('#ensTfL');if(L)L.addEventListener('click',x=>{const b=x.target.closest('[data-t]');if(!b)return;sel=b.dataset.t;$$('#ensTfL .evq-o').forEach(z=>z.classList.toggle('on',z===b));});
 const ok=$('#ensTfOk');if(ok)ok.addEventListener('click',()=>{const antes={turma:a.turma,ini:a.ini,sit:a.sit,apro:a.apro,notas:a.notas,de:a.de&&a.de.map(x=>Object.assign({},x))};
  ensTransferir(a,sel||'');closeDlg();ensRe();const d=a.turma&&ensTurmaBy(a.turma);
  toast(d?`${nm} transferido(a) para ${d.s}`:`${nm} ficou aguardando turma`,()=>{Object.assign(a,antes);ensRe();});});
}

/* Fila de espera: o mesmo desenho da fila da Integração (sx-note + sx-list, linhas sx-r com posição, nome, contato, motivo, situação e ações).
   Um render só (ensFilaRow) serve ao menu Ensino › Fila de espera e à aba Fila de espera da turma; os dois leem S.ens.fila. */
const ENS_FSIT={espera:['Na fila','var(--st-sol)','var(--st-sol-bg)'],convidado:['Convite enviado · aguarda resposta','var(--st-ace)','var(--st-ace-bg)']};
function ensFilaRow(p,pos,comTurma){
 const t=ensTurmaBy(p.turma),o=p.de&&ensTurmaBy(p.de),z=ENS_FSIT[p.sit]||ENS_FSIT.espera,d=ensDiasFila(p);
 return `<div class="sx-r static ens-fr"><span class="sx-ti" style="font:700 15px/1 var(--font-display)">${pos}º</span><span class="sx-m"><b>${esc(p.n)}</b><small>${esc(p.ph)} · ${esc(p.em)}</small><small class="ens-mot" title="Motivo: ${esc(p.mot)}">${esc(p.mot)}</small></span>
  <span class="sx-c">${comTurma&&t?`<span>Interesse: ${ensTurPill(t)}</span>`:''}<small><b>${d}</b> ${d===1?'dia':'dias'} na fila · desde ${dBR(p.since)}</small>${o?`<small>Transferida de ${esc(o.s)}</small>`:''}</span>
  <span class="sx-s">${sxPill(z[0],z[1],z[2])}</span>
  <span class="sx-ch">${p.sit==='convidado'?`<button class="btn pri sm" data-a="ensFilaAceitou" data-v="${p.id}">Aceitou</button><button class="btn sec sm" data-a="ensFilaRecusou" data-v="${p.id}">Recusou</button>`:`<button class="btn sec sm" data-a="ensFilaChamar" data-v="${p.id}">Chamar</button>`}<button class="btn sec sm" data-a="ensFilaTransf" data-v="${p.id}">Transferir</button><button class="ibtn sm" data-a="ensFilaRm" data-v="${p.id}" aria-label="Remover da fila" title="Remover da fila">${ic('x',15)}</button></span></div>`;
}
const ensFilaNota=()=>ensNote('<b>A fila é do Ensino, não da turma.</b> <small>Entra quem pede com a turma lotada, por ordem de chegada. Chamar envia o convite e a pessoa fica "convidada, aguarda resposta"; Transferir leva a pessoa para outra turma aberta ou em breve do mesmo curso (ela aceita ou não); Aceitou matricula quando há vaga; Recusou tira da fila. O aceite aqui é simulado pelos botões.</small>');
/* aba Fila de espera da ficha da turma: só as pessoas desta turma */
function ensFila(t){
 const F=ensFilaDe(t.id),free=Math.max(0,t.vagas-ensOcup(t)),inv=F.filter(p=>p.sit==='convidado').length;
 return ensFilaNota()
 +`<section class="card sx-list" aria-label="Fila de espera"><div class="sx-bar"><span class="who" style="margin:0">${esc(t.n)} ${free?`tem ${free} ${free===1?'vaga livre':'vagas livres'}`:'está lotada'} · ${F.length} ${F.length===1?'pessoa':'pessoas'} na fila${inv?` · ${inv} ${inv===1?'convite enviado':'convites enviados'}`:''}.</span><button class="btn sec sm" data-a="nav" data-v="ens-fila">${ic('users',14)}Abrir a fila do Ensino</button></div>
  ${F.length?F.map((p,i)=>ensFilaRow(p,i+1,false)).join(''):ensEmpty('Ninguém na fila.','Quando a turma lotar, quem pedir entra aqui.')}</section>`;
}
/* menu Ensino › Fila de espera: todas as turmas, filtros por turma e por situação */
function ensFilaPage(){
 const T=S.ens.turmas,F=S.ens.fila,fT=S.ensFT||'todas',fS=S.ensFS||'todas',L=F.filter(p=>(fT==='todas'||p.turma===fT)&&(fS==='todas'||p.sit===fS)).sort((a,b)=>a.since<b.since?-1:a.since>b.since?1:0);
 const inv=F.filter(p=>p.sit==='convidado').length,nT=T.filter(t=>ensFilaDe(t.id).length).length,livres=T.filter(t=>ensSit(t)==='ab').reduce((x,t)=>x+Math.max(0,t.vagas-ensOcup(t)),0);
 const chip=(a,v,l,n,on)=>`<button role="tab" class="chipf ${on?'on':''}" data-a="${a}" data-v="${v}" aria-selected="${on}">${l}<small>${n}</small></button>`;
 return sxHead('Ensino','Fila de espera','Quem pediu vaga com a turma lotada, por ordem de chegada: chame, transfira para outra turma do mesmo curso ou remova.','')
 +sxKpis([['Na fila',F.length,F.length?`em ${nT} ${nT===1?'turma':'turmas'}`:'ninguém esperando'],['Convites enviados',inv,inv?'aguardando resposta':'nenhum convite pendente'],['Turmas com fila',nT,'lotadas ou fora do prazo'],['Vagas livres',livres,'nas turmas abertas, para transferir']])
 +ensFilaNota()
 +`<section class="card sx-list rise" style="--d:3" aria-label="Fila de espera"><div class="sx-bar"><div class="chips" role="tablist" aria-label="Turma">${chip('ensFT','todas','Todas as turmas',F.length,fT==='todas')}${T.map(t=>chip('ensFT',t.id,esc(t.s),ensFilaDe(t.id).length,fT===t.id)).join('')}</div><div class="chips" role="tablist" aria-label="Situação">${chip('ensFS','todas','Todas',F.length,fS==='todas')}${chip('ensFS','espera','Na fila',F.filter(p=>p.sit==='espera').length,fS==='espera')}${chip('ensFS','convidado','Convidados',inv,fS==='convidado')}</div></div>
  ${L.length?L.map(p=>ensFilaRow(p,ensFilaDe(p.turma).findIndex(x=>x.id===p.id)+1,true)).join(''):ensEmpty('Ninguém aqui.','Nenhuma pessoa corresponde a esses filtros.')}
  <div class="tfoot"><span>Mostrando ${L.length} de ${F.length}</span></div></section>`;
}

/* linha e lista da Presença (as mesmas da turma do Ensino), usadas também por Projetos sociais e Kids: o = { a (ação), v, d, titulo, meta, st, sit } */
function ensPresRow(o){return `<div class="sx-r" tabindex="0" data-a="${o.a}" data-v="${o.v}"><span class="sx-ti" style="font:700 13px/1 var(--font-display)">${dBR(o.d).slice(0,5)}</span><span class="sx-m"><b>${o.titulo}</b><small>${o.meta}</small></span><span class="sx-c">${ensEncPill({st:o.st})}</span><span class="sx-s"><small>${o.sit}</small></span><span class="sx-ch"><button class="btn ${o.st==='realizado'?'sec':'pri'} sm" data-a="${o.a}" data-v="${o.v}">${o.st==='realizado'?'Ver chamada':'Chamada'}</button></span></div>`;}
function ensPresLista(resumo,acao,rows,vazio){return `<section class="card sx-list" aria-label="Encontros da turma"><div class="sx-bar"><span class="who" style="margin:0">${resumo}</span>${acao}</div>${rows.length?rows.join(''):ensEmpty(vazio[0],vazio[1])}</section>`;}

/* Presença: UMA visão. A lista de encontros da turma; ao abrir um encontro, a chamada numa página só (a mesma das Casas) */
function ensPre(t){
 if(S.ensEnc){const e=S.ens.enc.find(x=>x.id===S.ensEnc);if(e&&e.turma===t.id&&e.d)return ensChamada(t,e);S.ensEnc=null;}
 const enc=ensEncontrosDe(t.id),feitos=enc.filter(e=>!e.prova&&e.st==='realizado').length,res=enc.filter(e=>e.st==='resolver').length,mat=mk=>ensAlunosDe(t.id).filter(a=>a.sit==='ma'&&ensCursa(t,a,mk)).length;
 return `<section class="card sx-list" aria-label="Encontros da turma"><div class="sx-bar"><span class="who" style="margin:0">${enc.length} ${enc.length===1?'encontro':'encontros'} · ${feitos} realizados · ${res} a resolver</span>${res?`<button class="btn sec sm" data-a="nav" data-v="ens-plano">${ic('calendar',14)}Marcar datas no Planejamento</button>`:''}</div>
  ${enc.length?enc.map((e,x)=>(ensMulti(t)&&(!x||enc[x-1].mk!==e.mk)?`<div class="ens-mh" style="padding-left:24px;padding-right:24px">${ensModRot(t,ensModKeys(t).indexOf(e.mk))}<small>${esc((ensCursoBy(e.mk)||{c:{n:''}}).c.n)}</small></div>`:'')+(e.prova?`<div class="sx-r static"><span class="sx-ti" style="font:700 13px/1 var(--font-display)">${e.d?dBR(e.d).slice(0,5):'—'}</span><span class="sx-m"><b>${esc(e.at)}</b><small>Presencial · não conta na presença</small></span><span class="sx-c">${sxPill(e.ex?'Substituta':'Prova','var(--brand-text)','var(--brand-soft)')}</span><span class="sx-s"><small>${e.d?'notas na aba Notas':'sem data'}</small></span><span class="sx-ch">${e.d?`<button class="btn sec sm" data-a="ensIrNotas" data-v="${t.id}|${ensModKeys(t).indexOf(e.mk)}">Notas</button>`:''}</span></div>`:`<div class="sx-r${e.d?'':' static'}" ${e.d?`tabindex="0" data-a="ensChamada" data-v="${e.id}"`:''}><span class="sx-ti" style="font:700 13px/1 var(--font-display)">${e.d?dBR(e.d).slice(0,5):'—'}</span><span class="sx-m"><b>${esc(e.at)}</b><small>Encontro ${e.n} de ${e.tot}${e.profs.length?' · '+esc(ensProfsTxt(e)):' · professor a definir'}${e.mod?' · '+(e.mod==='online'?'Online':'Presencial'):''}</small></span><span class="sx-c">${ensEncPill(e)}</span><span class="sx-s"><small>${e.st==='realizado'?e.np+' de '+mat(e.mk)+' presentes'+(e.grav?' · com gravação':''):e.d?'chamada pendente':'sem data'}</small></span><span class="sx-ch">${e.d?`<button class="btn ${e.st==='realizado'?'sec':'pri'} sm" data-a="ensChamada" data-v="${e.id}">${e.st==='realizado'?'Ver chamada':'Chamada'}</button>`:''}</span></div>`)).join(''):ensEmpty('A turma ainda não tem encontros.','Os encontros nascem das aulas do curso.')}</section>`;
}
function ensChamada(t,e){
 mtStart(e.mt||(e.mt={items:[],mat:'',mref:''}));
 const al=ensAlunosDe(t.id).filter(a=>a.sit==='ma'&&ensCursa(t,a,e.mk));
 return ensEncExtra(t,e)+mtPanel({title:`Chamada · ${wd(e.d)}, ${fmtD(e.d)}`,sub:`${esc(t.n)} · ${esc(e.at)} · encontro ${e.n} de ${e.tot}${e.profs.length?' · '+esc(ensProfsTxt(e)):''}`,
  date:e.d,dateEditable:false,
  fields:[{name:'desc',label:'Como foi o encontro?',opt:true,ph:'Tema, destaques, avisos',value:e.desc||''}],
  people:al.map(a=>({id:a.id,n:a.n,role:a.forma,av:avN(a.n),on:!!(e.pres&&e.pres[a.id]),why:(e.why&&e.why[a.id])||''})),
  onBack:()=>A.ensChamadaBack(),
  onSave:data=>{e.pres=Object.assign({},data.pres);e.why=Object.assign({},data.why);e.desc=data.f.desc;e.np=al.filter(a=>e.pres[a.id]).length;e.st='realizado';S.ensEnc=null;ensRe();toast(`Chamada salva · ${e.np} de ${al.length} presentes`);}});
}

/* o encontro: material liberado no dia e, depois da aula, o link da gravação (só os matriculados da turma veem; não conta presença) */
function ensEncExtra(t,e){
 const a=ensAulasT(t).find(x=>x.id===e.aula),lib=e.d<=NOWD,dep=e.st==='realizado'||e.d<NOWD;
 const mats=a?[...(a.yt?[`<li>${ic('play',13)} Vídeo da aula</li>`]:[]),...a.files.map(x=>`<li>${ic('file',13)} ${esc(x.n)}</li>`)]:[];
 return `<section class="card pc sec rise" style="margin-bottom:14px"><div class="sh"><h2>Material de apoio</h2>${lib?sxPill('Liberado','var(--st-int)','var(--st-int-bg)'):sxPill('Libera em '+dBR(e.d).slice(0,5),'var(--st-sol)','var(--st-sol-bg)')}</div>
  ${mats.length?`<ul style="margin:0;padding:0;list-style:none;display:grid;gap:6px">${mats.join('')}</ul>`:'<p class="who" style="margin:0">A aula não tem material no Conteúdo.</p>'}
  <p class="who" style="margin:8px 0 16px">O aluno vê no dia do encontro (${dBR(e.d)}).</p><h2>Gravação da aula</h2>
  ${dep?`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="ens-ni" id="ensGrav" type="url" style="flex:1 1 260px;width:auto" value="${esc(e.grav||'')}" placeholder="https://" aria-label="Link da gravação"><button class="btn pri sm" data-a="ensGrav" data-v="${e.id}">Salvar link</button></div>`:'<p class="who" style="margin:0">O link pode ser informado depois da aula.</p>'}
  <p class="who" style="margin:8px 0 0">Só os alunos desta turma veem, também depois que ela acaba. Assistir à gravação não conta presença.</p></section>`;
}

/* Notas: por módulo e aluno. Nota final = a maior entre nota e recuperação; presença baixa avisa, não bloqueia */
const ensNum=v=>v==null?'—':String(v).replace('.',',');
function ensModIni(t){const M=ensMods(t),al=ensAlunosDe(t.id).filter(a=>a.sit!=='ca'),pend=M.find(m=>al.some(a=>['semnota','liberar','presenca','recup','reprovado'].includes(ensModSit(t,a,m.k).st)));if(pend)return pend.i;const and=M.find(m=>al.some(a=>ensModSit(t,a,m.k).st==='andamento'));return and?and.i:0;}
/* nota corrigida que o aluno ainda não vê (prova ou substitutiva) */
const ensALiberar=(a,mk)=>{const nt=a.notas&&a.notas[mk];return !!nt&&(nt.nota!=null&&!nt.lib||nt.rec!=null&&!nt.lib2);};
function ensNotas(t){
 const M=ensMods(t),i=S.ensMd!=null&&S.ensMd<M.length?S.ensMd:ensModIni(t),m=M[i];if(!m)return ensEmpty('Sem módulos.','O curso desta turma não está mais no Conteúdo.');
 const al=ensAlunosDe(t.id).filter(a=>a.sit!=='ca'),pv=ensProva(t,m.k),L=al.map(a=>({a,s:ensModSit(t,a,m.k)})),n=s=>L.filter(x=>x.s.st===s).length;
 const chips=ensMulti(t)?`<div class="chips" role="tablist" aria-label="Módulo">${M.map((x,k)=>`<button role="tab" class="chipf ${k===i?'on':''}" aria-selected="${k===i}" data-a="ensMd" data-v="${k}">${ensModRot(t,x.i)}<small>${ensProva(t,x.k).on?'com prova':'sem prova'}</small></button>`).join('')}</div>`:`<span class="who" style="margin:0">${esc(m.n)}</span>`;
 const quem=d=>`aprovado por ${esc(d.por)} em ${dBR(d.em)}: ${esc(d.motivo)}`;
 const lib=al.filter(a=>ensALiberar(a,m.k)).length;
 return `<section class="card mtab" aria-label="Notas"><div class="tbar">${chips}${lib?`<button class="btn pri sm" data-a="ensLibTodas" data-v="${t.id}|${i}" style="margin-left:auto">${lib===1?'Liberar a nota corrigida':'Liberar as '+lib+' corrigidas'}</button>`:''}</div>
  <div class="ens-nhd"><b>${esc(m.n)}</b><small>${pv.on?`Prova online ${ensJanela(pv.ab,pv.fe)} · nota mínima ${ensNum(pv.min)} e presença mínima de ${pv.pmin}%`:`Sem prova · vale a presença mínima de ${pv.pmin}%`} · ${n('aprovado')+n('aprov_ant')} de ${L.length} aprovados${n('semnota')?' · '+n('semnota')+' sem nota':''}</small></div>
  ${L.length?`<div class="ens-nr ens-nrh"><span>Aluno</span><span>Presença</span><span>Prova</span><span>Substitutiva</span><span>Final</span><span>Situação</span><span></span></div>${L.map(({a,s})=>{const off=!pv.on||s.st==='aprov_ant'||s.st==='fora',vale=s.dec&&(s.dec.nota&&s.notaBaixa||s.dec.pres&&s.baixa),emitido=ensCertMod(a,m.k)||ensCertDoc(a),nt=s.nt;
    const R=ensResp(a,m.k,'n'),R2=ensResp(a,m.k,'s'),pend=R&&nt.nota==null||R2&&nt.rec==null;
    const obs=off?'':pend?'respondida, falta corrigir':nt.nota==null?(ensNaoFez(pv,a,m.k,'n')?'não fez a prova':'prova '+ensJanela(pv.ab,pv.fe)):nt.lib&&(nt.rec==null||nt.lib2)?'liberada ao aluno':'não liberada';
   return `<div class="ens-nr"><span class="tn">${avN(a.n)}<span><b>${esc(a.n)}</b><small>${s.ap?'feito na turma '+esc(s.ap.turma)+(s.dec?' · '+quem(s.dec):''):vale?quem(s.dec):ensMulti(t)?ensNAprov(t,a)+' de '+M.length+' módulos aprovados':a.sit==='tr'?'matrícula trancada':''}</small></span></span>
    <span><em class="ens-nl">Presença </em>${s.p==null?'<span class="soft">—</span>':`<b class="${s.baixa?'ens-low':''}">${s.p}%</b>`}</span>
    <span><em class="ens-nl">Prova </em>${off?'—':ensNum(nt.nota)}</span><span><em class="ens-nl">Substitutiva </em>${off?'—':ensNum(nt.rec)}</span>
    <span><em class="ens-nl">Final </em><b>${ensNum(s.fin)}</b></span>
    <span>${sxPill(...ENS_MS[s.st])}${s.st==='aprovado'&&vale?'<small class="ens-obs">pelo professor, abaixo do mínimo</small>':s.st==='andamento'&&s.baixa?'<small class="ens-obs ens-low">presença abaixo do mínimo</small>':''}${obs?`<small class="ens-obs">${obs}</small>`:''}</span>
    <span class="iact" style="flex-wrap:wrap;justify-content:flex-end">${off||!(R||R2)?'':`<button class="btn ${pend?'pri':'sec'} sm" data-a="ensCorrigir" data-v="${a.id}|${i}">Corrigir</button>`}${s.st==='presenca'||s.st==='reprovado'||s.st==='recup'?`<button class="btn sec sm" data-a="ensAprovar" data-v="${a.id}|${i}">Aprovar mesmo assim</button>`:s.st==='aprovado'&&vale&&!emitido?`<button class="btn sec sm" data-a="ensDesaprovar" data-v="${a.id}|${i}">Desfazer</button>`:''}</span></div>`;}).join('')}`:ensEmpty('Nenhum aluno ainda.','Use a aba Alunos.')}
  <div class="tfoot"><span>As objetivas corrigem sozinhas; o professor corrige as dissertativas, comenta e libera a nota. A substitutiva é para quem ficou abaixo da nota (ou não fez a prova) e a final é a maior das duas. O professor pode aprovar mesmo assim, com motivo.</span></div></section>`;
}
/* regras e provas: cada campo salva ao mudar */
document.addEventListener('change',x=>{const el=x.target.closest&&x.target.closest('[data-ensr]');if(!el)return;
 const [ref,k]=el.dataset.ensr.split('^'),[tp,tid]=ref.split('~'),t=tp==='t'&&ensTurmaBy(tid);
 let msg='Salvo';
 if(k==='formacao')t.cert=el.checked;
 else{const c=ensAlvo(ref),antes=c[k];
  if(el.type==='checkbox')c[k]=el.checked;
  else if(el.type==='number'){const v=parseFloat(el.value),max=k==='min'?10:100;c[k]=Number.isNaN(v)?antes:Math.max(0,Math.min(max,v));}
  else{c[k]=el.value;const ruim=c.ab&&c.fe&&c.fe<=c.ab?'A prova precisa fechar depois de abrir':c.ab2&&c.fe2&&c.fe2<=c.ab2?'A substitutiva precisa fechar depois de abrir':c.fe&&c.ab2&&c.ab2<=c.fe?'A substitutiva precisa abrir depois que a prova fecha':'';if(ruim){c[k]=antes;msg=ruim;}}
  if(t){t.pmin=Math.min(...ensModKeys(t).map(z=>ensProva(t,z).pmin));if(!ensMulti(t))t.cert=c.cert;}}
 setTimeout(()=>{ensRe();toast(msg);},0);});

/* correção: as objetivas já vêm corrigidas; o professor pontua as dissertativas, comenta e libera. O aluno só vê nota e comentário depois de liberados */
function ensCorrigir(v){
 const [aid,i]=v.split('|'),a=S.ens.alu.find(z=>z.id===aid),t=ensTurmaBy(a.turma),mk=ensModKeys(t)[+i],pv=ensProva(t,mk),nt=a.notas&&a.notas[mk]||{};
 const B=[['n','','nota','Prova'],['s','2','rec','Substitutiva']].filter(([ex])=>ensResp(a,mk,ex));if(!B.length)return;
 const dado=(q,r)=>r==null?'<span class="soft">Sem resposta</span>':q.tipo==='dis'?esc(r):q.tipo==='vf'?(r?'Verdadeiro':'Falso'):q.tipo==='ass'?r.map((j,x)=>esc(q.pares[x][0])+' → '+esc(q.pares[j][1])).join(' · '):r.map(j=>esc(q.ops[j])).join(', ');
 const bloco=([ex,n,campo,tit])=>{const R=ensResp(a,mk,ex),man=nt['man'+n]||{};return `<p class="fsec">${ic('file',15)}${tit} · respondida em ${ensDH(R.em)}</p>${pv.q[ex].map((q,x)=>{const r=R.r[q.id];return `<div class="ens-pm"><span class="kz-tx2"><b>${x+1}. ${esc(q.t)}</b><small>${dado(q,r)}</small></span>${q.tipo==='dis'?`<label class="ens-pf">Pontos (até ${ensNum(q.pts)})<input class="ens-ni" type="number" min="0" max="${q.pts}" step="0.1" name="p${n}_${q.id}" value="${man[q.id]==null?'':man[q.id]}"></label>`:ensAcerto(q,r)?sxPill('Certa · '+ensNum(q.pts),'var(--st-int)','var(--st-int-bg)'):sxPill('Errada · 0','var(--st-rec)','var(--st-rec-bg)')}</div>`;}).join('')}
  ${sxF('Comentário para o aluno',`<textarea class="ta" name="com${n}" rows="3" maxlength="300">${esc(nt['com'+n]||'')}</textarea>`,'Até 300 caracteres.')}
  <label class="tog"><input type="checkbox" name="lib${n}" ${nt['lib'+n]?'checked':''}><span class="sw"></span><span><b>Liberar a nota</b><small>O aluno só vê a nota e o comentário depois de liberados.</small></span></label>`;};
 sxDlg(`Corrigir · ${esc(a.n)}`,`${ensModRot(t,+i)} · nota mínima ${ensNum(pv.min)}`,B.map(bloco).join(''),sxOk('Salvar'),'lg');
 const f=$('#sxF');f.addEventListener('submit',e=>{e.preventDefault();const o={},msg=[];
  for(const [ex,n,campo] of B){const man={};for(const q of pv.q[ex]){if(q.tipo!=='dis')continue;const x=parseFloat(f.elements['p'+n+'_'+q.id].value);if(!Number.isNaN(x))man[q.id]=Math.max(0,Math.min(q.pts,x));}
   const nota=ensNotaDe(pv.q[ex],ensResp(a,mk,ex),man),lib=f.elements['lib'+n].checked;
   if(lib&&nota==null){toast('Dê os pontos das dissertativas antes de liberar');return;}
   o['man'+n]=man;o[campo]=nota;o['com'+n]=f.elements['com'+n].value.trim();o['lib'+n]=lib;msg.push(nota==null?'falta corrigir':'nota '+ensNum(nota)+(lib?' liberada':' ainda não liberada'));}
  a.notas=a.notas||{};Object.assign(a.notas[mk]||(a.notas[mk]={}),o);closeDlg();ensRe();toast('Salvo: '+msg.join(' · '));});
}

/* Progresso e certificados: o certificado é o mesmo documento da Secretaria (sxDocView) */
function ensProg(t){
 if(ensMulti(t))return ensProgJor(t);
 const ap=ensAlunosDe(t.id).filter(a=>a.sit!=='ca'),pm=ensPorModulo(t),nA=ensAulasT(t).length,tem=ensRealizados(t.id).length;
 return `<section class="card sx-list" aria-label="Progresso e certificados"><div class="sx-bar"><span class="who" style="margin:0">${t.cert?`${pm?'Certificado com o curso aprovado (aba Notas)':'Presença mínima de '+t.pmin+'%'} · o certificado é o documento da Secretaria, emitido por aqui`:'Esta turma não emite certificado (ligue em Detalhes › Editar)'}</span></div>
  ${tem?ap.map(a=>{const p=ensPresAl(a),ok=ensAulasOk(t,a),pr=nA?Math.round(ok/nA*100):0,at=ensApto(t,a),doc=ensCertDoc(a);
   return `<div class="sx-r static ens-pg"><span class="sx-ti">${avN(a.n)}</span><span class="sx-m"><b>${esc(a.n)}</b><small>${ok} de ${nA} aulas${p==null?'':' · presença '+p+'%'}</small></span><span class="sx-c"><span class="ct-pg"><span class="tr ${pr===100?'done':''}"><i style="width:${pr}%"></i></span><b>${pr}%</b></span></span>
   <span class="sx-s">${at?sxPill(pm?'Aprovado':'Atingiu o mínimo','var(--st-int)','var(--st-int-bg)'):sxPill(pm?(ensModSit(t,a,t.cur).st==='liberar'?'Aguardando liberação':'Ainda não aprovado'):'Abaixo de '+t.pmin+'%','var(--st-sol)','var(--st-sol-bg)')}</span>
   <span class="sx-ch">${doc?`<button class="btn sec sm" data-a="ensVerCert" data-v="${a.id}">${ic('award',14)}Ver certificado</button>`:t.cert&&at?`<button class="btn pri sm" data-a="ensEmitir" data-v="${a.id}">${ic('award',14)}Emitir certificado</button>`:t.cert?`<span class="ens-lk" title="${pm?'O certificado libera com o curso aprovado':'O certificado libera ao atingir a presença mínima'}">${ic('lock',13,2)}Certificado bloqueado</span>`:'<span class="soft">Sem certificado</span>'}</span></div>`;}).join(''):ensEmpty('Ainda não há chamada registrada.','O progresso e a presença aparecem quando a primeira chamada for salva, na aba Presença.')}</section>`;
}
/* jornada: certificado de cada módulo aprovado, e o de formação só com todos */
function ensProgJor(t){
 const ap=ensAlunosDe(t.id).filter(a=>a.sit!=='ca'),n=ensModKeys(t).length;
 return `<section class="card sx-list" aria-label="Progresso e certificados"><div class="sx-bar"><span class="who" style="margin:0">${t.cert?'<b>Certificado de módulo:</b> um por módulo aprovado. <b>Certificado de formação:</b> só com todos os módulos aprovados. Os dois são documentos da Secretaria.':'Esta turma não emite certificado (ligue em Detalhes › Editar)'}</span></div>
  ${ap.length?`<div class="ens-cr ens-crh"><span>Aluno</span><span>Certificados de módulo</span><span>Certificado de formação</span></div>${ap.map(a=>{const p=ensPresAl(a),ok=ensNAprov(t,a),falta=n-ok,doc=ensCertDoc(a);
   const mods=ensMods(t).map(m=>{const s=ensModSit(t,a,m.k),d=ensCertMod(a,m.k),r='Módulo '+ENS_ROM[m.i];
    return d?`<button class="btn sec sm" data-a="ensVerDoc" data-v="${d.id}">${ic('award',13)}${r}: ver</button>`:ensProva(t,m.k).cert&&ensModOk(s.st)?`<button class="btn pri sm" data-a="ensEmitirMod" data-v="${a.id}|${m.i}">${ic('award',13)}${r}: emitir</button>`:`<span class="ens-lk" title="${ENS_MS[s.st][0]}">${ic('lock',12,2.2)}${r}</span>`;}).join('');
   return `<div class="ens-cr"><span class="tn">${avN(a.n)}<span><b>${esc(a.n)}</b><small>${ok} de ${n} módulos aprovados${p==null?'':' · presença '+p+'%'}</small></span></span><span class="ens-crm">${mods}</span>
    <span class="ens-crm">${doc?`<button class="btn sec sm" data-a="ensVerCert" data-v="${a.id}">${ic('award',13)}Formação: ver</button>`:t.cert&&ensApto(t,a)?`<button class="btn pri sm" data-a="ensEmitir" data-v="${a.id}">${ic('award',13)}Formação: emitir</button>`:`<span class="ens-lk">${ic('lock',13,2)}${falta?'Formação: falta'+(falta===1?' 1 módulo':'m '+falta+' módulos'):'Sem certificado'}</span>`}</span></div>`;}).join('')}`:ensEmpty('Nenhum aluno ainda.','Use a aba Alunos.')}</section>`;
}

/* Detalhes: tudo da turma no mesmo lugar */
function ensDet(t){
 const cu=ensCursoBy(t.cur),au=ensAulasT(t),sec=(tit,body)=>`<section class="card pc sec"><div class="sh"><h2>${tit}</h2><button class="btn sec sm" data-a="ensTEdit" data-v="${t.id}">${ic('pen',14)}Editar</button></div><dl class="kv grid">${body}</dl></section>`;
 const kv=(k,v,w)=>`<div${w?' style="grid-column:1/-1"':''}><dt>${k}</dt><dd>${v||'<span class="soft">Não informado</span>'}</dd></div>`;
 const cp=v=>v?`<span class="cp" data-a="copy" data-v="${esc(v)}" title="Copiar">${esc(v.replace('https://',''))}</span>`:'';
 return `<div class="dgrid">
  ${sec('Informações',kv('Nome',esc(t.n))+(t.jor?kv('Jornada',`<button class="lnk" data-a="ensAbrirJornada" data-v="${t.jor}">${esc(t.cn)}${ic('arrowR',13,2)}</button>`):kv('Curso',cu?`<button class="lnk" data-a="ensOpenCurso" data-v="${t.cur}">${esc(t.cn)}${ic('arrowR',13,2)}</button>`:esc(t.cn)+' <span class="soft">(curso removido do Conteúdo)</span>'))+kv('Descrição',esc(t.desc),1))}
  ${sec('Inscrições, período e vagas',kv('Inscrições abrem',dBR(t.ab))+kv('Inscrições fecham',dBR(t.fe))+kv('Curso começa',dBR(t.ini))+kv('Curso termina',dBR(t.fim))+kv('Vagas',t.vagas+' vagas · '+ensOcup(t)+' ocupadas')+kv('Situação',ensTurmaPill(ensSit(t))))}
  ${sec('Valor e bolsa',kv('Valor',ensBRL(t.valor))+kv('Forma de pagamento','À vista ou cartão em até 10x, pelo Asaas. O aluno escolhe.')+kv('Bolsa (cupom)',t.bolsa?esc(t.bolsa):'<span class="soft">Sem bolsa</span>'))}
  <section class="card pc sec"><div class="sh"><h2>Provas, presença e certificado</h2><button class="btn sec sm" data-a="ensTTab" data-v="prv">${ic('pen',14)}Ajustar</button></div><dl class="kv grid">${ensMods(t).map(m=>{const pv=ensProva(t,m.k);return kv(ensMulti(t)?ensModRot(t,m.i):'Regras',`${pv.on?'Com prova'+(pv.sub?' e substitutiva':''):'Sem prova'} · presença ${pv.pmin}% · ${pv.cert?'com':'sem'} certificado${ensMulti(t)?' de módulo':''}`,1);}).join('')}${ensMulti(t)?kv('Certificado da formação',t.cert?'Sim':'Não'):''}</dl></section>
  ${sec('Recorrência e encontros',kv('Recorrência',esc(ensRecResumo(t.rec)))+kv('Duração de cada encontro',t.rec.freq==='none'?'':ensDurTxt(t.rec.dur))+kv('Modalidade padrão',t.rec.mod==='online'?'Online':'Presencial')+kv(t.rec.mod==='online'?'Link padrão':'Endereço padrão',esc(t.rec.mod==='online'?t.rec.link:t.rec.end))+kv('Datas × encontros',ensDatasTxt(t)))}
  ${sec('Contato e link',kv('Telefone de contato (WhatsApp)',cp(t.tel))+kv('Link adicional',cp(t.link)))}
  ${ensTurmaAulas(t,cu,au)}</div>`;
}

/* ---------- regras e provas: o mesmo bloco no módulo (ficha do curso) e na turma (cópia). ref = 'm~curso' ou 't~turma~módulo' ---------- */
const ensAlvo=ref=>{const [k,a,b]=ref.split('~');return k==='m'?ensModCfg(a):ensProva(ensTurmaBy(a),b);};
const ensTemResp=(ref,ex)=>{const [k,tid,mk]=ref.split('~');return k==='t'&&ensAlunosDe(tid).some(a=>ensResp(a,mk,ex));};
const ensTog=(ref,c,k,l,s)=>`<label class="tog"><input type="checkbox" data-ensr="${ref}^${k}" ${c[k]?'checked':''}><span class="sw"></span><span><b>${l}</b><small>${s}</small></span></label>`;
const ensCampo=(ref,c,k,l,tipo,ex)=>`<label class="ens-pf">${l}<input class="ens-ni" style="width:${tipo==='datetime-local'?'200px':'72px'}" type="${tipo}" ${ex||''} data-ensr="${ref}^${k}" value="${c[k]==null?'':c[k]}"></label>`;
function ensRegras(ref,c,cu){
 return `<section class="card pc sec" style="margin-bottom:14px"><div class="sh"><h2>Regras</h2></div>
  ${cu?`<dl class="kv grid"><div><dt>Curso</dt><dd><button class="lnk" data-a="ensAbrirConteudo" data-v="${cu.k}">${esc(cu.c.n)}${ic('arrowR',13,2)}</button></dd></div><div><dt>Formação</dt><dd>${cu.j.solo?'<span class="soft">Curso avulso</span>':esc(cu.j.n)}</dd></div></dl>`:''}
  <div style="display:flex;gap:18px;flex-wrap:wrap;margin:12px 0">${ensCampo(ref,c,'pmin','Presença mínima (%)','number','min="0" max="100"')}${c.on?ensCampo(ref,c,'min','Nota mínima','number','min="0" max="10" step="0.1"'):''}</div>
  <div style="display:flex;gap:24px;flex-wrap:wrap">${ensTog(ref,c,'on','Tem prova','formulário online, uma tentativa')}${c.on?ensTog(ref,c,'sub','Substitutiva','para quem ficou abaixo da nota; vale a maior'):''}${ensTog(ref,c,'cert','Certificado','do módulo, para quem for aprovado')}</div></section>`;
}
const ENS_QT={um:'Múltipla escolha · uma certa',var:'Múltipla escolha · várias certas',vf:'Verdadeiro ou falso',dis:'Dissertativa',ass:'Associação'};
const ensQResumo=q=>q.tipo==='vf'?'Certa: '+(q.ok?'Verdadeiro':'Falso'):q.tipo==='dis'?`Até ${q.lim} caracteres · o professor corrige`:q.tipo==='ass'?q.pares.map(p=>esc(p[0])+' → '+esc(p[1])).join(' · '):q.ops.map((o,i)=>q.ok.includes(i)?`<b>${ic('check',11,3)} ${esc(o)}</b>`:esc(o)).join(' · ');
function ensProvaEd(ref,c){
 const ex=c.sub&&S.ensPvEx==='s'?'s':'n',Q=c.q[ex],tot=Math.round(Q.reduce((s,q)=>s+q.pts,0)*10)/10,fixo=ensTemResp(ref,ex);
 const chips=c.sub?`<div class="chips" role="tablist">${[['n','Prova'],['s','Substitutiva']].map(([k,l])=>`<button role="tab" class="chipf ${ex===k?'on':''}" aria-selected="${ex===k}" data-a="ensPvEx" data-v="${k}">${l}<small>${c.q[k].length}</small></button>`).join('')}</div>`:'<span class="who" style="margin:0"><b>Prova</b></span>';
 return `<section class="card pc sec"><div class="sh">${chips}${fixo?'':`<button class="btn pri sm" data-a="ensQNew" data-v="${ref}^${ex}">${ic('plus',14,2.2)}Adicionar pergunta</button>`}</div>
  ${fixo?ensTrava(ref,ex):''}<p class="who" style="margin:0 0 8px">${Q.length} ${Q.length===1?'pergunta':'perguntas'} · ${ensNum(tot)} pontos (a nota sai de 0 a 10)</p>
  ${Q.length?Q.map((q,i)=>{const v=`${ref}^${ex}^${q.id}`;return `<div class="ens-pm"><span class="ens-an">${i+1}</span><span class="kz-tx2"><b>${esc(q.t)}</b><small>${ENS_QT[q.tipo]} · ${ensNum(q.pts)} ${q.pts===1?'ponto':'pontos'}</small><small>${ensQResumo(q)}</small></span>${fixo?'':`<span class="iact"><button class="btn sec sm" data-a="ensQMv" data-v="${v}^-1" ${i?'':'disabled'} aria-label="Subir">↑</button><button class="btn sec sm" data-a="ensQMv" data-v="${v}^1" ${i<Q.length-1?'':'disabled'} aria-label="Descer">↓</button><button class="btn sec sm" data-a="ensQEdit" data-v="${v}">${ic('pen',13)}Editar</button><button class="ibtn sm" data-a="ensQRm" data-v="${v}" aria-label="Remover pergunta">${ic('x',13)}</button></span>`}</div>`;}).join(''):ensEmpty('Nenhuma pergunta ainda.','Use Adicionar pergunta.')}</section>`;
}
/* com resposta de aluno, as perguntas da cópia da turma travam; o modelo do módulo continua sempre editável */
function ensTrava(ref,ex){const [,tid,mk]=ref.split('~'),t=ensTurmaBy(tid),n=ensAlunosDe(tid).filter(a=>ensResp(a,mk,ex)).length,q=ex==='s'?'a substitutiva':'a prova',m=ensMulti(t)?'módulo':'curso';
 return `<div class="ens-trava" role="status">${ic('lock',18,2)}<span><b>Perguntas travadas: ${n} ${n===1?'aluno desta turma já respondeu':'alunos desta turma já responderam'} ${q}.</b><small>Mudar agora deixaria a nota desigual. Datas e regras continuam editáveis. Para as próximas turmas, edite o modelo do ${m}, que nunca trava.</small></span><button class="btn sec sm" data-a="ensCfgMod" data-v="${mk}^prv^t^${tid}">${ic('pen',13)}Editar o modelo do ${m}</button></div>`;}
/* módulo na tela da jornada: resumo das regras do modelo e o atalho para configurá-las */
const ensModResumo=k=>{const c=ensModCfg(k);return `Presença mínima ${c.pmin}% · ${c.on?'com prova':'sem prova'} · ${c.on&&c.sub?'com substitutiva':'sem substitutiva'} · ${c.cert?'com certificado':'sem certificado'}`;};
function ensTurmaRegras(t){
 const M=ensMods(t),i=S.ensMd!=null&&S.ensMd<M.length?S.ensMd:0,m=M[i];if(!m)return ensEmpty('Sem módulos.','O curso desta turma não está mais no Conteúdo.');
 const ref='t~'+t.id+'~'+m.k,c=ensProva(t,m.k);
 const datas=(a,f,l,s)=>`<div class="ens-pm"><span class="kz-tx2"><b>${l}</b><small>${s}</small></span>${ensCampo(ref,c,a,'Abre','datetime-local')}${ensCampo(ref,c,f,'Fecha','datetime-local')}</div>`;
 return ensNote('<b>Cópia das regras e provas do módulo.</b> <small>O que mudar aqui vale só nesta turma. As datas são as mesmas para todos os alunos.</small>')
  +(ensMulti(t)?`<div class="chips" role="tablist" aria-label="Módulo" style="margin-bottom:12px">${M.map((x,k)=>`<button role="tab" class="chipf ${k===i?'on':''}" aria-selected="${k===i}" data-a="ensMd" data-v="${k}">${ensModRot(t,x.i)}<small>${ensProva(t,x.k).on?'com prova':'sem prova'}</small></button>`).join('')}</div>`:'')
  +ensRegras(ref,c)
  +(ensMulti(t)?`<section class="card pc sec" style="margin-bottom:14px"><label class="tog"><input type="checkbox" data-ensr="t~${t.id}^formacao" ${t.cert?'checked':''}><span class="sw"></span><span><b>Certificado da formação</b><small>Para quem for aprovado em todos os módulos.</small></span></label></section>`:'')
  +(c.on?`<section class="card pc sec" style="margin-bottom:14px"><div class="sh"><h2>Quando abre e fecha</h2></div>${datas('ab','fe','Prova',ensJanela(c.ab,c.fe))}${c.sub?datas('ab2','fe2','Substitutiva',ensJanela(c.ab2,c.fe2)):''}</section>`+ensProvaEd(ref,c):'');
}
function ensQForm(ref,ex,id){
 const Q=ensAlvo(ref).q[ex],old=Q.find(q=>q.id===id),d=old?JSON.parse(JSON.stringify(old)):{tipo:'um',t:'',pts:1};
 d.vf=old&&old.tipo==='vf'?old.ok:true;d.ok=old&&(old.tipo==='um'||old.tipo==='var')?d.ok:[0];d.ops=d.ops||['',''];d.pares=d.pares||[['',''],['','']];d.lim=d.lim||600;
 sxDlg(old?'Editar pergunta':'Nova pergunta',ex==='s'?'Substitutiva':'Prova',
  sxF('Tipo',sxSel('tipo',Object.entries(ENS_QT),d.tipo))+sxF('Pergunta',`<textarea class="ta" name="t" rows="2" maxlength="400">${esc(d.t)}</textarea>`)+sxF('Valor em pontos',`<input name="pts" type="number" min="0.5" step="0.5" value="${d.pts}">`)+'<div id="ensQX"></div>',sxOk('Salvar'));
 const f=$('#sxF'),X=$('#ensQX');
 const paint=()=>{const um=d.tipo==='um',rm=(k,i)=>`<button type="button" class="ibtn sm" data-qrm="${k}|${i}" aria-label="Remover">${ic('x',13)}</button>`,add=(k,l)=>`<button type="button" class="btn sec sm" data-qadd="${k}">${ic('plus',13,2)}${l}</button>`,row=h=>`<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">${h}</div>`,inp=(a,v,ph)=>`<input class="ens-ni" style="flex:1;width:auto" ${a} value="${esc(v)}" placeholder="${ph}" maxlength="120">`;
  X.innerHTML=d.tipo==='dis'?sxF('Limite de caracteres',`<input type="number" min="50" max="4000" data-qlim value="${d.lim}">`)
   :d.tipo==='vf'?`<div class="fld"><span class="fl">Resposta certa</span><div class="chips">${[[true,'Verdadeiro'],[false,'Falso']].map(([v,l])=>`<button type="button" class="chipf ${d.vf===v?'on':''}" data-qvf="${v}">${l}</button>`).join('')}</div></div>`
   :d.tipo==='ass'?`<div class="fld"><span class="fl">Pares certos (o aluno vê o segundo lado embaralhado)</span>${d.pares.map((p,i)=>row(inp(`data-qp="${i}|0"`,p[0],'Item')+'→'+inp(`data-qp="${i}|1"`,p[1],'Par')+rm('pares',i))).join('')}${add('pares','Adicionar par')}</div>`
   :`<div class="fld"><span class="fl">Alternativas · marque ${um?'a certa':'todas as certas'}</span>${d.ops.map((o,i)=>row(`<label class="ens-ok"><input type="${um?'radio':'checkbox'}" name="qok" data-qok="${i}" ${d.ok.includes(i)?'checked':''}><span>Certa</span></label>`+inp(`data-qo="${i}"`,o,'Alternativa '+(i+1))+rm('ops',i))).join('')}${add('ops','Adicionar alternativa')}</div>`;};
 paint();
 f.addEventListener('input',e=>{const z=e.target.dataset;if(z.qo!=null)d.ops[+z.qo]=e.target.value;if(z.qp){const [i,j]=z.qp.split('|');d.pares[+i][+j]=e.target.value;}if(z.qlim!=null)d.lim=+e.target.value;});
 f.addEventListener('change',e=>{if(e.target.name==='tipo'){d.tipo=e.target.value;if(d.tipo==='um')d.ok=d.ok.slice(0,1);paint();return;}if(e.target.dataset.qok!=null){const i=+e.target.dataset.qok;d.ok=d.tipo==='um'?[i]:e.target.checked?[...d.ok,i]:d.ok.filter(x=>x!==i);}});
 f.addEventListener('click',e=>{const b=e.target.closest('[data-qrm],[data-qadd],[data-qvf]');if(!b)return;
  if(b.dataset.qvf){d.vf=b.dataset.qvf==='true';}else if(b.dataset.qadd){const k=b.dataset.qadd;if(d[k].length<6)d[k].push(k==='ops'?'':['','']);}
  else{const [k,i]=b.dataset.qrm.split('|');if(d[k].length<=2){toast('Deixe pelo menos 2');return;}d[k].splice(+i,1);if(k==='ops')d.ok=d.ok.filter(x=>x!==+i).map(x=>x>+i?x-1:x);}paint();});
 f.addEventListener('submit',e=>{e.preventDefault();const t=f.elements.t.value.trim(),pts=+f.elements.pts.value,q={id:old?old.id:ensId('q'),tipo:d.tipo,t,pts},me=d.tipo==='um'||d.tipo==='var';
  const erro=!t?'Escreva a pergunta':!(pts>0)?'Informe quantos pontos vale':d.tipo==='dis'&&!(d.lim>=50&&d.lim<=4000)?'Limite de 50 a 4000 caracteres':d.tipo==='ass'&&d.pares.some(p=>!p[0].trim()||!p[1].trim())?'Preencha os dois lados de cada par':me&&d.ops.some(o=>!o.trim())?'Preencha todas as alternativas':me&&!d.ok.length?'Marque a resposta certa':'';
  if(erro){toast(erro);return;}
  if(d.tipo==='dis')q.lim=d.lim;else if(d.tipo==='vf')q.ok=d.vf;else if(d.tipo==='ass')q.pares=d.pares;else{q.ops=d.ops;q.ok=d.ok;}
  if(old)Q[Q.indexOf(old)]=q;else Q.push(q);closeDlg();ensRe();toast('Pergunta salva');});
}

/* aulas da turma: tabela de leitura (aula do Conteúdo, professores e encontros agendados) */
function ensTurmaAulas(t,cu,au){
 const E=ensClasses(t.id).length,cd=ensCursoTxt(t);
 return `<section class="card ens-at" aria-label="Aulas da turma"><div class="ens-ath"><div><h2>${ensMulti(t)?'Aulas por módulo':'Aulas do curso'}<span class="hcnt">${au.length}</span></h2><p class="who">${E} ${E===1?'encontro projetado':'encontros projetados'} nesta turma${cd?' · '+cd:''}. As aulas vêm do Conteúdo; professores e datas, do Planejamento.</p></div><div class="ens-atb"><button class="btn sec sm" data-a="nav" data-v="ens-plano">${ic('calendar',14)}Planejamento</button>${t.jor?`<button class="btn sec sm" data-a="ensAbrirJornada" data-v="${t.jor}">${ic('book',14)}Jornada</button>`:cu?`<button class="btn sec sm" data-a="ensOpenCurso" data-v="${t.cur}">${ic('book',14)}Curso</button>`:''}</div></div>
  ${au.length?`<div class="ens-ar ens-arh"><span>#</span><span>Aula</span><span>Professores</span><span>Encontros agendados</span><span></span></div>${au.map((a,i)=>{const st=ensAulaSt(t.id,a.id),pf=ensProfsAula(t.id,a.id),pc=st.p?Math.round(st.m/st.p*100):0,ok=st.p&&!st.k;
   return (ensMulti(t)&&(!i||au[i-1].mk!==a.mk)?`<div class="ens-mh">${ensModRot(t,ensModKeys(t).indexOf(a.mk))}<small>${esc((ensCursoBy(a.mk)||{c:{n:''}}).c.n)}</small></div>`:'')+`<div class="ens-ar"><span class="ens-an">${i+1}</span><span class="ens-at1"><b>${esc(a.t)}</b><span>${alSum(a)}</span></span>
    <span class="ens-ap">${pf.length?`<span class="avs">${pf.slice(0,3).map(n=>avN(n)).join('')}</span><span class="ens-apn">${esc(pf.join(', '))}</span>`:'<span class="soft">A definir no Planejamento</span>'}</span>
    <span class="ens-ae ${ok?'ok':''}"><span class="ens-aeb"><i style="width:${pc}%"></i></span><span class="ens-aet"><b>${st.m}<small>/${st.p}</small></b><em>${ok?'tudo agendado':st.k+(st.k===1?' falta':' faltam')}</em></span></span>
    <button class="ibtn sm" data-a="ensAbrirAula" data-v="${a.mk}|${a.id}" aria-label="Editar no Conteúdo" title="Editar no Conteúdo">${ic('arrowR',14,2)}</button></div>`;}).join('')}`:ensEmpty('O curso não tem aulas.','Cadastre as aulas no Conteúdo.')}</section>`;
}

const ensDurTxt=m=>Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
const ensDatasTxt=t=>{if(!t.rec||t.rec.freq==='none')return '<span class="soft">Sem recorrência</span>';const D=ensDatasRec(t).length,E=ensEncontrosDe(t.id).length,x=ensDifTxt(t);return D+' datas · '+E+' encontros projetados'+(ensCursoTxt(t)?' · <span class="soft">'+ensCursoTxt(t)+'</span>':'')+(x?' · <b style="color:var(--st-sol)">'+x+'</b>':' · batem');};
/* ---------- formulário de turma (Nova turma e Editar) ---------- */
/* bloco de recorrência: as MESMAS classes e o mesmo desenho do bloco "Quando" do kernel (qdBlock da Agenda: evq, evw, evs-row, evp); as datas vêm de ensDatasRec */
const ENS_FREQS=[['none','Sem recorrência','Datas escolhidas uma a uma'],['semanal','Toda semana','Em dias da semana'],['quinzenal','A cada 15 dias','Semana sim, semana não'],['mensal','Todo mês','Uma vez por mês']];
const ENS_DURS=[60,90,120,150,180];
function ensRecBlock(Q,P){
 const on=Q.freq!=='none',occ=ensDatasRec({ini:P.ini,fim:P.fim,rec:Q}),show=occ.slice(0,6),x=occ.length-P.proj;
 let p=P.ini||NOWD;if(on&&Q.days[0]!=null)for(let i=0;i<7&&ensDow(p)!==Q.days[0];i++)p=ensAddD(p,1);
 const dif=x>0?`sobram ${x} ${x===1?'data':'datas'}`:x<0?`faltam ${-x} ${-x===1?'data':'datas'}`:'';
 return `<div class="evs-2" id="ensRecBox"><div class="evs-g one">
  <div class="fld"><span class="fl">Com que frequência?</span><div class="evq">${ENS_FREQS.map(([v,l,sm])=>`<button type="button" class="evq-o ${Q.freq===v?'on':''}" data-set="freq|${v}"><b>${l}</b><small>${sm}</small></button>`).join('')}</div></div>
  ${on?`<div class="fld"><span class="fl">${Q.freq==='mensal'?'Em que dia da semana?':'Em quais dias?'}</span><div class="evw">${[1,2,3,4,5,6,0].map(w=>`<button type="button" class="evw-d ${Q.days.includes(w)?'on':''}" data-day="${w}" title="${DOWF(w)}">${DOWS[w]}</button>`).join('')}</div><span class="err" id="ensRecErr"></span></div>
  <div class="evs-row"><label class="fld"><span class="fl">Hora de início</span><input type="time" data-k="hora" value="${Q.hora}"></label><label class="fld"><span class="fl">Duração</span><span class="selw"><select data-k="dur">${ENS_DURS.map(m=>`<option value="${m}" ${+Q.dur===m?'selected':''}>${ensDurTxt(m)}</option>`).join('')}</select>${ic('updown',14)}</span></label></div>
  ${Q.freq==='mensal'&&Q.days.length?`<div class="fld"><span class="fl">Repete</span><div class="yn"><label><input type="radio" name="mmode" value="semana" ${Q.mmode==='semana'?'checked':''}><span>${ORD(nthOf(p))} ${DOWS[Q.days[0]]}</span></label><label><input type="radio" name="mmode" value="dia" ${Q.mmode==='dia'?'checked':''}><span>Dia ${+(P.ini||NOWD).slice(8)}</span></label></div></div>`:''}
  <label class="tog"><input type="checkbox" data-k="recesso" ${Q.recesso?'checked':''}><span class="sw"></span><span><b>Recesso em janeiro e julho</b><small>Não gera datas nesses meses.</small></span></label>`:''}
  </div><aside class="evp" id="evPrev"><div class="evp-h">${ic('calendar',15,2)}<b>${on?esc(ensRecResumo(Q)):'Sem recorrência'}</b></div>
  ${show.length?`<div class="evp-l">${show.map((d,i)=>`<span class="evp-d ${i===0?'first':''}"><small>${wd(d)}</small><b>${+d.slice(8)}</b><small>${MONTHS[+d.slice(5,7)-1].slice(0,3)}</small></span>`).join('')}${occ.length>6?`<span class="evp-more">+${occ.length-6}</span>`:''}</div>`:''}
  <p class="evp-f">${on?`${occ.length} ${occ.length===1?'data':'datas'} entre ${dBR(P.ini)} e ${dBR(P.fim)} · ${P.proj} ${P.proj===1?'encontro projetado':'encontros projetados'} no curso${dif?` · <b style="color:var(--st-sol)">${dif}</b>`:occ.length?' · batem':''}`:'Sem recorrência, os encontros são marcados um a um no Planejamento.'}</p></aside></div>`;
}
const ENS_TSTEPS=['Origem','Datas','Vagas e valor','Contato'];
const ENS_TASK=['A jornada ou o curso, e o nome da turma','Inscrições, período do curso e recorrência dos encontros','Quantas vagas, quanto custa e as regras do certificado','Como o aluno fala com a coordenação'];
function ensTurmaForm(id,curKey){
 const t=id?ensTurmaBy(id):null,cs=ensCursos(),js=ensJornadas();
 let orig=t?(t.jor?'jor':'curso'):curKey||!js.length?'curso':'jor',recMex=false;
 const v=t||{n:'',cur:curKey||(cs[0]?cs[0].k:''),desc:'',ab:NOWD,fe:'2026-11-30',ini:'2026-12-07',fim:'2027-06-30',vagas:30,valor:1000,pmin:75,cert:true,bolsa:'',tel:'',link:''};
 const ano=' '+NOWD.slice(0,4),nomeDe=()=>{const f=$('#ensTF'),j=orig==='jor'&&jById(f?f.elements.jor.value:js[0]&&js[0].id),c=!j&&ensCursoBy(f?f.elements.cur.value:v.cur);return j?j.n+ano:c?c.c.n+ano:'';};
 if(!t)v.n=nomeDe();
 /* de jornada nada vem marcado: a repetição é escolha de quem planeja */
 const Q=ensRecNorm(t?t.rec:{freq:orig==='jor'?'none':'semanal',days:orig==='jor'?[]:[ensDow(v.ini)],hora:ENS_HORA,dur:90});Q.days=Q.days.slice();
 const proj0=()=>{const f=$('#ensTF');if(t)return ensEncontrosDe(t.id).length;const K=orig==='jor'?ensJorKeys(jById(f?f.elements.jor.value:js[0]&&js[0].id)):[f?f.elements.cur.value:v.cur];return K.reduce((s,k)=>{const c=ensCursoBy(k);return s+(c?ensEncTotal(c):0);},0);};
 const jorDica=id=>ensJorKeys(jById(id)).map((k,i)=>ENS_ROM[i]+' '+esc(ensCursoBy(k).c.n)).join(' · ')+'. Quem se matricula faz todos os módulos.';
 const vch=[...new Set(['Bolsa Ensino 50%',...Object.values(VCH).flat().filter(x=>x.type!=='q').map(x=>x.name)])];
 const fl=(l,body,w,h)=>`<label class="fld ${w?'wide':''}"><span class="fl">${l}</span>${body}${h?`<span class="hint">${h}</span>`:''}<span class="err"></span></label>`;
 const sp=(i,h)=>`<div class="ens-sp" data-s="${i}" ${i?'hidden':''}>${h}</div>`;
 openDlg(`${dlgHead(t?'Editar turma':'Nova turma',ENS_TASK[0])}<div class="evs-steps" id="ensTS"></div>
  <form class="fgrid ens-tf" id="ensTF" novalidate style="grid-template-columns:1fr 1fr">
   ${sp(0,`<div class="fld wide"><span class="fl">Criar a partir de</span><div class="chips" id="ensOr" role="radiogroup">${[['jor','Jornada'],['curso','Curso avulso']].map(x=>`<button type="button" role="radio" class="chipf ${orig===x[0]?'on':''}" data-o="${x[0]}" aria-checked="${orig===x[0]}" ${t?'disabled':''}>${x[1]}</button>`).join('')}</div></div>
   <div id="ensFJ" style="grid-column:1/-1" ${orig==='jor'?'':'hidden'}>${fl('Jornada do Ministério de Ensino',`<span class="selw"><select name="jor" ${t?'disabled':''}>${(t&&t.jor?[jById(t.jor)]:js).filter(Boolean).map(j=>`<option value="${j.id}" ${t&&t.jor===j.id?'selected':''}>${esc(j.n)}</option>`).join('')}</select>${ic('updown',14)}</span>`,1,js.length||t?`<span id="ensJD">${jorDica(t?t.jor:js[0].id)}</span>`:'Nenhuma jornada do Ministério de Ensino. Crie em Conteúdo › Jornadas.')}</div>
   <div id="ensFC" style="grid-column:1/-1" ${orig==='curso'?'':'hidden'}>${fl('Curso',`<span class="selw"><select name="cur" ${t?'disabled':''}>${cs.map(x=>`<option value="${esc(x.k)}" ${x.k===v.cur?'selected':''}>${esc(x.c.n)}</option>`).join('')}</select>${ic('updown',14)}</span>`,1,t?'O curso não muda depois de criada a turma.':'A turma herda o nº de encontros de cada aula do curso.')}</div>
   ${fl('Nome da turma',`<input name="n" value="${esc(v.n)}" autocomplete="off" placeholder="Ex.: Teologia 2026 — Noite">`,1)}
   ${fl('Descrição <small>opcional</small>',`<textarea class="ta" name="desc" rows="3" placeholder="O que o aluno vai encontrar nesta turma">${esc(v.desc)}</textarea>`,1,'Aparece no app para quem for se matricular.')}`)}
   ${sp(1,`<p class="fsec wide">${ic('calendar',15)}Inscrições</p>
   ${fl('Abrem em',`<input name="ab" type="date" value="${v.ab}">`)}${fl('Fecham em',`<input name="fe" type="date" value="${v.fe}">`)}
   <p class="fsec wide">${ic('book',15)}Curso</p>
   ${fl('Começa em',`<input name="ini" type="date" value="${v.ini}">`)}${fl('Termina em',`<input name="fim" type="date" value="${v.fim}">`)}
   <p class="fsec wide">${ic('clock',15)}Recorrência dos encontros</p>
   <div class="wide" id="ensRW">${ensRecBlock(Q,{ini:v.ini,fim:v.fim,proj:proj0()})}</div>
   <div class="fld wide"><span class="fl">Modalidade padrão</span><div class="chips" id="ensRM" role="radiogroup">${[['presencial','Presencial'],['online','Online']].map(x=>`<button type="button" role="radio" class="chipf ${Q.mod===x[0]?'on':''}" data-m="${x[0]}" aria-checked="${Q.mod===x[0]}">${x[1]}</button>`).join('')}</div><span class="hint">Cada encontro pode mudar de modalidade e de local no Planejamento.</span></div>
   <div id="ensRE" style="grid-column:1/-1" ${Q.mod==='online'?'hidden':''}>${fl('Endereço padrão',`<input name="rend" value="${esc(Q.end)}" autocomplete="off" placeholder="Onde serão os encontros">`,1)}</div>
   <div id="ensRL" style="grid-column:1/-1" ${Q.mod==='online'?'':'hidden'}>${fl('Link padrão da transmissão',`<input name="rlink" value="${esc(Q.link)}" autocomplete="off" placeholder="meet.google.com/…">`,1)}</div>`)}
   ${sp(2,`${fl('Vagas',`<input name="vagas" type="number" min="1" inputmode="numeric" value="${v.vagas}">`,0,'Lotada, a turma abre a fila de espera.')}${fl('Valor (R$)',`<input name="valor" type="number" min="0" step="0.01" inputmode="decimal" value="${v.valor}">`,0,'À vista ou no cartão em até 10x.')}
   ${fl('Bolsa (cupom) <small>opcional</small>',`<span class="selw"><select name="bolsa"><option value="">Sem bolsa</option>${vch.map(x=>`<option ${x===v.bolsa?'selected':''}>${esc(x)}</option>`).join('')}</select>${ic('updown',14)}</span>`,1,'Reaproveita os cupons.')}
   <p class="fsec wide">${ic('award',15)}Certificado</p>
   <label class="tog wide" id="ensCertW" ${orig==='jor'?'':'hidden'}><input type="checkbox" name="cert" ${v.cert?'checked':''}><span class="sw"></span><span><b>Certificado da formação</b><small>Para quem for aprovado em todos os módulos.</small></span></label>
   <p class="hint wide" style="margin:0">Presença mínima, prova e certificado de cada módulo vêm do módulo. Depois de criar, ajuste na aba Provas e regras.</p>`)}
   ${sp(3,`${fl('Telefone de contato (WhatsApp) <small>opcional</small>',`<input name="tel" type="tel" value="${esc(v.tel)}" placeholder="(11) 9XXXX-XXXX" autocomplete="off">`,1,'O aluno fala com a coordenação por aqui.')}
   ${fl('Link adicional <small>opcional</small>',`<input name="link" type="url" value="${esc(v.link)}" placeholder="https://" autocomplete="off">`,1,'Grupo, formulário ou material.')}`)}
   <div class="dfoot evs-foot wide"><button type="button" class="btn sec" id="ensTBack"></button><div class="evs-fr">${t?`<button type="button" class="btn sec" id="ensTNext">Continuar${ic('arrowR',14,2)}</button><button type="submit" class="btn pri">Salvar</button>`:`<button type="button" class="btn pri" id="ensTNext">Continuar${ic('arrowR',14,2)}</button><button type="submit" class="btn pri" id="ensTOk">Criar turma</button>`}</div></div></form>`,'lg evs');
 const f=$('#ensTF'),dh=f.parentElement.querySelector('.dh p');let st=0,max=t?3:0;
 f.addEventListener('input',e=>e.target.closest('.fld')?.classList.remove('bad'));
 const go=n=>{st=n;max=Math.max(max,n);$$('#ensTF .ens-sp').forEach(s=>{s.hidden=+s.dataset.s!==st;});
  $('#ensTS').innerHTML=ENS_TSTEPS.map((x,i)=>{const dn=!t&&i<st;return `<button type="button" class="evs-st ${dn?'done':''} ${i===st?'on':''}" data-ts="${i}" ${i<=max?'':'disabled'}><span>${dn?ic('check',11,3):i+1}</span><em>${x}</em></button>`;}).join('<i class="evs-ln"></i>');
  if(dh)dh.textContent=ENS_TASK[st];
  const bk=$('#ensTBack');bk.innerHTML=st?ic('chevL',14,2)+'Voltar':'Cancelar';
  $('#ensTNext').hidden=st===3;const ok=$('#ensTOk');if(ok)ok.hidden=st<3;
  const i=f.querySelector(`.ens-sp[data-s="${st}"] input:not([type=checkbox]):not([disabled]),.ens-sp[data-s="${st}"] select:not([disabled])`);if(i&&st!==1)setTimeout(()=>i.focus(),60);};
 const P=()=>({ini:f.elements.ini.value||v.ini,fim:f.elements.fim.value||v.fim,proj:proj0()}),paint=()=>{$('#ensRecBox').outerHTML=ensRecBlock(Q,P());};
 const recRule=()=>({freq:Q.freq,days:Q.days.slice(),hora:Q.hora,dur:+Q.dur,mmode:Q.mmode,recesso:!!Q.recesso,mod:Q.mod,end:(f.elements.rend.value||'').trim()||ENS_TEMPLO,link:(f.elements.rlink.value||'').trim()||ENS_LINK});
 /* valida só o passo pedido; foca o primeiro campo com erro */
 const check=(s,quiet)=>{const E=f.elements;let ok=true;
  const bad=(n,m)=>{if(!quiet){const i=E[n],fd=i.closest('.fld');fd.classList.add('bad');fd.querySelector('.err').textContent=m;if(ok)i.focus();}ok=false;};
  if(s===0){if(!t&&orig==='curso'&&!E.cur.value)bad('cur','Escolha o curso');if(!t&&orig==='jor'&&!E.jor.value)bad('jor','Escolha a jornada');if(!E.n.value.trim())bad('n','Informe o nome da turma');}
  if(s===1){const ab=E.ab.value,fe=E.fe.value,ini=E.ini.value,fim=E.fim.value;
   if(!ab)bad('ab','Escolha a abertura');if(!fe)bad('fe','Escolha o fechamento');else if(ab&&fe<ab)bad('fe','O fechamento não pode ser antes da abertura');
   if(!ini)bad('ini','Escolha o início');if(!fim)bad('fim','Escolha o fim');else if(ini&&fim<ini)bad('fim','O fim não pode ser antes do início');
   const rec=recRule();if(rec.freq!=='none'){const er=!rec.days.length?'Escolha pelo menos um dia da semana':!rec.hora?'Informe a hora de início':ini&&fim&&!ensDatasRec({ini,fim,rec}).length?'Nenhuma data cai nesse período':'';if(er){if(!quiet){const m=$('#ensRecErr');if(m)m.textContent=er;else toast(er);}ok=false;}}}
  if(s===2){if(!(+E.vagas.value>=1))bad('vagas','Informe as vagas');}
  return ok;};
 $('#ensTBack').addEventListener('click',()=>{if(st)go(st-1);else closeDlg();});
 $('#ensTNext').addEventListener('click',()=>{if(t||check(st))go(st+1);});
 $('#ensTS').addEventListener('click',x=>{const b=x.target.closest('[data-ts]');if(!b||b.disabled)return;const n=+b.dataset.ts;if(!t)for(let s=st;s<n;s++)if(!check(s)){go(s);check(s);return;}go(n);});
 f.addEventListener('click',x=>{const b=x.target.closest('#ensRW button');if(!b)return;
  recMex=true;
  if(b.dataset.set){const [k,val]=b.dataset.set.split('|');Q[k]=val;if(k==='freq'&&val!=='none'){if(!Q.days.length)Q.days=[ensDow(f.elements.ini.value||NOWD)];if(val==='mensal')Q.days=[Q.days[0]];}paint();return;}
  if(b.dataset.day!=null){const w=+b.dataset.day;Q.days=Q.freq==='mensal'?[w]:Q.days.includes(w)?Q.days.filter(z=>z!==w):[...Q.days,w];paint();}});
 f.addEventListener('change',x=>{const i=x.target;
  if(i.closest('#ensRW')){if(i.name==='mmode'){Q.mmode=i.value;paint();return;}const k=i.dataset.k;if(!k)return;Q[k]=i.type==='checkbox'?i.checked:k==='dur'?+i.value:i.value;paint();return;}
  if(i.name==='jor'){const d=$('#ensJD');if(d)d.innerHTML=jorDica(i.value);if(!f.n.value.trim()||/ \d{4}$/.test(f.n.value))f.n.value=nomeDe();}
  if(['ini','fim','cur','jor'].includes(i.name))paint();});
 $('#ensOr').addEventListener('click',x=>{const b=x.target.closest('[data-o]');if(!b||t)return;orig=b.dataset.o;$$('#ensOr .chipf').forEach(z=>{z.classList.toggle('on',z===b);z.setAttribute('aria-checked',z===b);});$('#ensFJ').hidden=orig!=='jor';$('#ensCertW').hidden=orig!=='jor';$('#ensFC').hidden=orig!=='curso';
  if(!recMex){Q.freq=orig==='jor'?'none':'semanal';Q.days=orig==='jor'?[]:[ensDow(f.elements.ini.value||v.ini)];}
  if(!f.n.value.trim()||/ \d{4}$/.test(f.n.value))f.n.value=nomeDe();paint();});
 $('#ensRM').addEventListener('click',x=>{const b=x.target.closest('[data-m]');if(!b)return;Q.mod=b.dataset.m;$$('#ensRM .chipf').forEach(z=>{z.classList.toggle('on',z===b);z.setAttribute('aria-checked',z===b);});$('#ensRE').hidden=Q.mod==='online';$('#ensRL').hidden=Q.mod!=='online';});
 const cur=f.elements.cur;if(!t&&cur)cur.addEventListener('change',()=>{if(!f.n.value.trim()||/ \d{4}$/.test(f.n.value))f.n.value=nomeDe();});
 f.addEventListener('submit',e=>{e.preventDefault();
  if(!t&&st<3){$('#ensTNext').click();return;}
  for(let s=0;s<3;s++)if(!check(s,true)){go(s);check(s);return;}
  const fd=new FormData(f),rec=recRule();
  const d={jor:!t&&orig==='jor'?fd.get('jor'):'',cur:t?t.cur:fd.get('cur'),n:fd.get('n').trim(),ab:fd.get('ab'),fe:fd.get('fe'),ini:fd.get('ini'),fim:fd.get('fim'),vagas:fd.get('vagas'),valor:fd.get('valor'),bolsa:fd.get('bolsa'),cert:fd.has('cert'),tel:fd.get('tel').trim(),link:fd.get('link').trim(),desc:fd.get('desc').trim(),rec};
  const b=f.querySelector('[type=submit]:not([hidden])');b.classList.add('busy');S.ensMd=null;
  setTimeout(()=>{
   if(t){ensTurmaSalvar(t.id,d);ensSync();closeDlg();ensRe();toast('Turma atualizada');return;}
   const n=ensTurmaNova(d),k=ensEncontrosDe(n.id).length,dn=ensDatasRec(n).length;closeDlg();S.active='ens-turmas';S.ensTurma=n.id;S.ensCurso=false;S.ensTTab='det';S.ensEnc=null;ensRe(true);
   toast(`${n.n} criada · ${k} ${k===1?'encontro projetado':'encontros projetados'}${dn?' e '+dn+(dn===1?' data':' datas')+' da recorrência':''}, a resolver no Planejamento`);},600);});
 go(0);
}

/* ---------- Visão geral ---------- */
function ensVisao(){
 const T=S.ens.turmas,prox=S.ens.enc.filter(e=>e.d&&e.st!=='realizado').sort(ensCmp),p4=prox.slice(0,4),aResolver=S.ens.enc.filter(e=>e.st==='resolver').length;
 const lot=T.filter(t=>ensSit(t)==='lot').length,ab=T.filter(t=>ensSit(t)==='ab').length,mat=T.reduce((a,t)=>a+ensOcup(t),0),livres=T.reduce((a,t)=>a+Math.max(0,t.vagas-ensOcup(t)),0);
 const al=S.ens.alu.filter(a=>a.sit!=='ca'&&a.turma).map(a=>({a,t:ensTurmaBy(a.turma),p:ensPresAl(a)}));
 const pagos=al.filter(x=>x.a.pago).length,naoPagos=al.length-pagos,ps=al.filter(x=>x.p!=null),pm=ps.length?Math.round(ps.reduce((s,x)=>s+x.p,0)/ps.length):null;
 const abaixo=ps.filter(x=>x.a.sit==='ma'&&ensPerdeu(x.t,x.a)).sort((x,y)=>x.p-y.p),certs=ps.filter(x=>x.t.cert&&ensApto(x.t,x.a)&&!ensCertDoc(x.a)),emitir=certs.length;
 const aguard=S.ens.enc.filter(e=>e.st==='agendado'&&ensCvSt(e)==='aguardando').length,fila=S.ens.fila.length,filas=T.filter(t=>ensFilaDe(t.id).length);
 const pl=(n,a,b)=>n+' '+(n===1?a:b),sh=(t,btn)=>`<div class="kz-h"><h2>${t}</h2>${btn||''}</div>`;
 const flow=[['ens-cursos','book','Curso','Aulas e encontros de cada uma'],['ens-turmas','users','Turma','Inscrição, vagas, valor e recorrência'],['ens-plano','calendar','Encontros','Aula, professor e local de cada data'],['ens-escalas','hand','Escala','Professor e apoio técnico']];
 const todo=[['calendar','Encontros a resolver',aResolver?'Sem data, professor ou modalidade':'Tudo planejado',aResolver,'nav','ens-plano'],
  ['hand','Aguardando professor',aguard?'Convocações sem resposta':'Todos responderam',aguard,'nav','ens-escalas'],
  ['award','Certificados a emitir',emitir?'Alunos que já podem receber':'Nenhum pendente',emitir,certs[0]?'ensGoTurma':'nav',certs[0]?certs[0].t.id+'|prog':'ens-turmas'],
  ['wallet','Matrículas não pagas',naoPagos?pl(pagos,'paga','pagas')+' até agora':'Todas pagas',naoPagos,'nav','ens-turmas']];
 return `<header class="ph rise"><div><p class="eb">Ensino</p><h1>Visão geral</h1><p class="lede">${p4.length?`Próximo encontro: <b>${ensDia(p4[0].d)}</b> · ${p4[0].hora} · ${esc(ensTurmaBy(p4[0].turma).s)}`:'Nenhum encontro agendado'}</p></div></header>
 <section class="card kz-card ens-how rise" style="--d:1"><div class="kz-h"><h2>Como o Ensino funciona</h2><span class="who">Cursos e aulas vêm do Conteúdo; a cobrança vai para o Financeiro.</span></div>
  <div class="ens-flow">${flow.map((f,i)=>`<button class="ens-fn" data-a="nav" data-v="${f[0]}"><span class="ens-fi">${ic(f[1],18,1.9)}<i>${i+1}</i></span><span class="ens-ft"><b>${f[2]}</b><small>${f[3]}</small></span><span class="ens-fgo">${ic('arrowR',14,2)}</span></button>`).join('<span class="ens-fa" aria-hidden="true"><i></i></span>')}</div></section>
 ${sxKpis([['Turmas',T.length,`${pl(ab,'aberta','abertas')} · ${pl(lot,'lotada','lotadas')}`],['Alunos',mat,`${pl(pagos,'pago','pagos')} · ${naoPagos} não ${naoPagos===1?'pago':'pagos'}`],['Vagas abertas',livres,fila?`${fila} na fila de espera`:'ninguém na fila'],['Presença média',pm==null?'—':pm+'%',ps.length?'nos encontros realizados':'sem chamadas ainda']]).replace('--d:1','--d:2')}
 <section class="card kz-card rise" style="--d:3">${sh('Próximos encontros',`<button class="btn sec sm" data-a="nav" data-v="ens-plano">${ic('calendar',14)}Abrir Planejamento</button>`)}
  <div class="kz-list">${p4.map(x=>{const t=ensTurmaBy(x.turma);return `<div class="kz-row kz-room ens-nx"><span class="kz-nm"><span class="ens-dt"><small>${wd(x.d)}</small><b>${+x.d.slice(8)}</b><small>${MONTHS[+x.d.slice(5,7)-1].slice(0,3)}</small></span><span><b>${esc(x.at)}</b><small>${x.hora} · ${esc(t.n)} · Encontro ${x.n} de ${x.tot}</small><small class="ens-loc">${ic(x.mod==='online'?'video':'pin',13,2)}<span>${esc(x.loc)}</span></small></span></span>
   <span class="kz-who">${x.profs.length?sxAv(x.profs[0])+esc(ensProfsTxt(x)):'<span class="soft">Professor a definir</span>'}</span><span class="kz-end">${ensModPill(x.mod)}<button class="btn sec sm" data-a="ensGoTurma" data-v="${t.id}|pre">Abrir presença</button></span></div>`;}).join('')||'<p class="who" style="margin:0">Nenhum encontro agendado.</p>'}</div></section>
 <div class="kz-two rise" style="--d:4"><div class="ens-col">
  <section class="card kz-card">${sh('Para resolver')}
   <div class="ens-todo">${todo.map(x=>`<button class="ens-td ${x[3]?'':'ok'}" data-a="${x[4]}" data-v="${x[5]}"><span class="ens-tdi">${ic(x[3]?x[0]:'check',16,2)}</span><span class="kz-tx2"><b>${x[1]}</b><small>${x[2]}</small></span><b class="ens-tdn">${x[3]}</b>${ic('chevR',15,2)}</button>`).join('')}</div></section>
  <section class="card kz-card">${sh('Turmas com fila de espera')}
   <div class="kz-list">${filas.map(t=>{const F=ensFilaDe(t.id);return `<div class="kz-row"><span class="kz-tx2"><b>${esc(t.n)}</b><small>${ensOcup(t)} de ${t.vagas} vagas · ${F.length} na fila · 1º: ${esc(F[0].n)}</small></span><button class="btn sec sm" data-a="ensGoTurma" data-v="${t.id}|fila">Abrir fila</button></div>`;}).join('')||'<p class="who" style="margin:0">Nenhuma turma com fila.</p>'}</div></section></div>
  <section class="card kz-card">${sh(`Abaixo da presença mínima${abaixo.length?` <span class="ens-cnt">${abaixo.length}</span>`:''}`,abaixo.length?`<button class="btn sec sm" data-a="ensGoTurma" data-v="${abaixo[0].t.id}|prog">Ver progresso</button>`:'')}
   <p class="who" style="margin:-6px 0 0">Mesmo indo a todos os encontros que faltam, não chegam ao mínimo.</p>
   <div class="kz-list">${abaixo.slice(0,6).map(x=>`<div class="kz-row"><span class="kz-tx2"><b>${esc(x.a.n)}</b><small>${esc(x.t.s)} · mínimo ${x.t.pmin}%</small></span><span class="ens-pr"><span class="ens-prb"><i style="width:${x.p}%"></i><em style="left:${x.t.pmin}%"></em></span><b>${x.p}%</b></span></div>`).join('')||'<p class="kz-ok">'+ic('check',15,2.4)+'Ninguém abaixo do mínimo.</p>'}</div>${abaixo.length>6?`<p class="who" style="margin:0">e mais ${pl(abaixo.length-6,'aluno','alunos')}, em Progresso e certificados da turma.</p>`:''}</section>
 </div>`;
}

/* ---------- Planejamento: o mesmo desenho do Calendário do Kids (cartões, abas sublinhadas A resolver / Calendário). Linhas = TURMAS, colunas = dias do mês ---------- */
const ensRender=()=>{if(S.active==='ens-turmas')S.ensKeep=true;const y=window.scrollY;render();window.scrollTo(0,y);};
const ensTile=(t,txt)=>`<span class="kp-ti" style="background:var(--tone-${t.tone});color:var(--tone-${t.tone}-ink);font:700 14px/1 var(--font-display)">${txt}</span>`;
const ensPend=e=>e.st==='resolver'||(e.st==='agendado'&&(ensCvSt(e)==='recusado'||!e.prova&&!(e.profs||[]).length));
const ensMesIni=()=>NOWD.slice(0,7);
const ensMinH=h=>{const [a,b]=String(h||'0:0').split(':');return (+a)*60+(+b||0);};
/* conflitos entre turmas: o mesmo professor, ou o mesmo local presencial, em horários que se sobrepõem (a duração do encontro é a da recorrência da turma; padrão 1h30) */
const ensDurT=tid=>{const t=ensTurmaBy(tid);return (t&&t.rec&&+t.rec.dur)||90;};
function ensConfl(){
 const L=S.ens.enc.filter(e=>e.d&&e.st==='agendado'),m=new Map(),pares=[];
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];
  if(a.turma===b.turma||a.d!==b.d||!(ensMinH(a.hora)<ensMinH(b.hora)+ensDurT(b.turma)&&ensMinH(b.hora)<ensMinH(a.hora)+ensDurT(a.turma)))continue;
  const pf=(a.profs||[]).filter(p=>(b.profs||[]).includes(p)),lc=a.mod==='presencial'&&b.mod==='presencial'&&!!a.loc&&String(a.loc).trim().toLowerCase()===String(b.loc).trim().toLowerCase();
  if(!pf.length&&!lc)continue;pares.push({a,b,pf,lc});
  [[a,b],[b,a]].forEach(([x,y])=>{if(!m.has(x.id))m.set(x.id,[]);m.get(x.id).push({com:y,pf,lc});});}
 return {m,pares};
}
const ensConflTxt=c=>c.map(z=>{const t=ensTurmaBy(z.com.turma);return (z.pf.length?`${z.pf.join(', ')} também em ${t.s} às ${z.com.hora}`:'')+(z.pf.length&&z.lc?' · ':'')+(z.lc?`mesmo local e horário de ${t.s}`:'');}).join(' | ');
/* selo do professor numa célula do calendário */
function ensSelo(e){
 if(e.prova&&!(e.profs||[]).length&&e.st!=='realizado')return `<span class="kpq off"><i class="escd none"></i>Prova</span>`;
 if(e.st==='realizado')return '<span class="kpq off"><i class="escd ok"></i>Realizado</span>';
 const s=ensCvSt(e),z={confirmado:['ok','Confirmado'],aguardando:['wait','Aguardando'],recusado:['acao','Recusou']}[s]||['none','Sem professor'];
 return `<span class="kpq off"><i class="escd ${z[0]}"></i>${z[1]}</span>`;
}
/* uma célula de encontro: aula, hora, modalidade, professor(es), selo e, se houver, o alerta de conflito */
function ensCelula(e,cf){
 const c=cf.m.get(e.id),on=e.mod==='online';
 return `<button class="kpa ens-ev${c?' cf':''}${e.st==='realizado'?' done':''}" ${e.st==='agendado'?`draggable="true" data-enc="${e.id}"`:''} data-a="ensCel" data-v="${e.id}" title="${esc(c?'Conflito: '+ensConflTxt(c):e.st==='agendado'?'Arraste para outro dia desta turma ou clique para editar':e.prova?'Abrir as notas':'Abrir a chamada')}"><span class="kpx"><b>${e.hora} · ${esc(e.at)}</b><small>${e.prova?ensExNome(e):'Enc. '+e.n+'/'+e.tot} · ${ic(on?'video':'pin',12,2)} ${on?'Online':'Presencial'}</small><small>${esc(ensProfCurto(e))||(e.prova?'Aplicador a definir':'Sem professor')}</small><span class="ens-sl">${ensSelo(e)}${c?`<span class="ens-al">${ic('alert',12,2.2)}Conflito</span>`:''}</span></span></button>`;
}
function ensPlano(){
 const head=sxHead('Ensino','Planejamento','Aula, professor e local de cada encontro.',`<button class="btn sec" data-a="nav" data-v="ens-escalas">${ic('calendar',15)}Ver as escalas</button><button class="btn sec" data-a="nav" data-v="ag-ensino">${ic('calendar',15)}Ver na Agenda</button>`);
 const enc=S.ens.enc;
 if(!S.ens.turmas.length)return head+ensEmpty('Nenhuma turma ainda.','Crie uma turma para projetar os encontros.');
 const cf=ensConfl(),res=enc.filter(e=>e.st==='resolver').length,nv=S.ens.turmas.reduce((x,t)=>x+ensVazias(t).length,0),dif=S.ens.turmas.map(t=>({t,x:ensDifTxt(t)})).filter(z=>z.x);
 const aguard=enc.filter(e=>e.st==='agendado'&&ensCvSt(e)==='aguardando').length,recus=enc.filter(e=>e.st==='agendado'&&ensCvSt(e)==='recusado').length,pend=res+recus+nv,tab=S.ensPlTab||(pend?'pend':'cal'),nc=cf.pares.length;
 const cards=sxKpis([['A resolver',res+nv,`${nv} ${nv===1?'data sem aula':'datas sem aula'} · ${res} ${res===1?'encontro sem data':'encontros sem data'}`,res+nv?'var(--st-sol)':''],['Datas × encontros',dif.length?dif.length+(dif.length===1?' turma':' turmas'):'Batem',dif.length?dif.map(z=>`${esc(z.t.s)}: ${z.x}`).join(' · '):'datas da recorrência e encontros projetados',dif.length?'var(--st-sol)':''],['Aguardando professor',aguard,recus?`${recus} ${recus===1?'recusou':'recusaram'}`:'convocações sem resposta',aguard||recus?'var(--st-sol)':''],['Conflitos',nc,nc?'professor ou local no mesmo horário':'nenhum cruzamento',nc?'var(--st-rec)':'']]);
 const tabs=`<div class="utabs rise" style="--d:2" role="tablist">${[['pend','A resolver',pend],['cal','Calendário',nc]].map(x=>`<button role="tab" class="${tab===x[0]?'on':''}" aria-selected="${tab===x[0]}" data-a="ensPlTab" data-v="${x[0]}">${x[1]}${x[2]?`<span class="bdg">${x[2]}</span>`:''}</button>`).join('')}</div>`;
 return head+cards+ensNote('<b>As escalas e a Agenda nascem daqui.</b> <small>Cada encontro planejado convoca o professor na escala e aparece na Agenda.</small>')+tabs+(tab==='cal'?ensPlCal(cf):ensPlPend());
}
/* A resolver, por turma: (a) datas da recorrência sem aula (caixas vazias) e (b) encontros projetados sem data (e os que o professor recusou); cada encontro mostra projetados, agendados e o que falta da aula */
function ensPlPend(){
 const G=S.ens.turmas.map(t=>({t,v:ensVazias(t),l:ensEncontrosDe(t.id).filter(ensPend)})).filter(g=>g.v.length||g.l.length||ensMulti(g.t));
 if(!G.length)return `<section class="card kz-card rise" style="--d:3"><p class="kz-ok">${ic('check',15,2.4)}Tudo certo: todas as datas têm aula e todos os encontros têm data, professor e modalidade.</p></section>`;
 const g=G.find(x=>x.t.id===S.ensPlT)||G[0],t=g.t,mais=S.ensPlMore[t.id],dif=ensDifTxt(t),cd=ensCursoTxt(t),v=mais?g.v:g.v.slice(0,6),l=mais?g.l:g.l.slice(0,8);
 const tabs=`<div class="ens-ptabs" role="tablist" aria-label="Turmas">${G.map(x=>`<button role="tab" class="${x===g?'on':''}" aria-selected="${x===g}" data-a="ensPlT" data-v="${x.t.id}"><i class="kz-sq" style="background:var(--tone-${x.t.tone}-ink)"></i>${esc(x.t.n)}${x.v.length+x.l.length?`<span class="bdg">${x.v.length+x.l.length}</span>`:''}</button>`).join('')}</div>`;
 return `<section class="card kz-card ens-pl rise" style="--d:3">${tabs}<div class="kp-g"><div class="kp-gh"><span class="who">${g.v.length} ${g.v.length===1?'data sem aula':'datas sem aula'} · ${g.l.length} ${g.l.length===1?'encontro a resolver':'encontros a resolver'}${cd?` · ${ensEncontrosDe(t.id).length} projetados · ${cd}`:''}${dif?` · <b style="color:var(--st-sol)">${dif}</b>`:''}</span><span style="display:flex;gap:8px;flex-wrap:wrap">${t.rec.freq!=='none'&&g.v.length&&g.l.some(e=>e.st==='resolver')?`<button class="btn pri sm" data-a="ensPreencher" data-v="${t.id}|todos">${ic('calendar',13)}Preencher as datas com a repetição</button>`:''}<button class="btn sec sm" data-a="ensOpenTurma" data-v="${t.id}">Abrir turma${ic('arrowR',13,2)}</button></span></div>
   ${ensMulti(t)?ensPlMods(t,g.v):''}
   ${v.map(d=>`<div class="kz-row">${ensTile(t,+d.slice(8))}<span class="kz-tx2"><b>${wd(d)}, ${dBR(d).slice(0,5)} · ${t.rec.hora}</b><small>Data da recorrência sem aula · escolha a aula e os palestrantes</small></span><button class="btn sec sm" data-a="ensVazia" data-v="${t.id}|${d}">Escolher aula</button></div>`).join('')}
   ${(ensMulti(t)?[]:l).map(e=>{const a=ensAulaSt(t.id,e.aula);return `<div class="kz-row">${ensTile(t,e.prova?ic('file',14):e.ai+1)}<span class="kz-tx2"><b>${esc(e.at)}</b><small>${e.prova?ensExNome(e)+' presencial':'Encontro '+e.n+' de '+e.tot} · ${e.st==='resolver'?'sem data'+(e.profs.length?' · '+esc(ensProfsTxt(e)):e.prova?'':' · sem professor · modalidade a definir'):!e.profs.length?'com data, sem professor':esc(ensRecusaram(e).join(', '))+' recusou; escolha outro professor ou outra data'}</small><small>Aula: projetados ${a.p} · agendados ${a.m} · faltam ${a.k}</small></span><button class="btn sec sm" data-a="ensCel" data-v="${e.id}">${e.st==='resolver'?'Planejar':e.profs.length?'Trocar professor':'Escolher professor'}</button></div>`;}).join('')}
   ${g.v.length>6||!ensMulti(t)&&g.l.length>8?`<button class="btn sec sm" style="align-self:flex-start;margin-top:8px" data-a="ensPlMais" data-v="${t.id}">${mais?'Mostrar menos':'Mostrar tudo ('+(g.v.length+g.l.length)+')'}</button>`:''}</div></section>`;
}
/* turma de jornada: o planejamento é por módulo, com as aulas do curso de cada um; o módulo seguinte libera quando o anterior tem todas as datas */
function ensPlMods(t,vz){
 return ensMods(t).map(m=>{const E=ensEncontrosDe(t.id).filter(e=>e.mk===m.k),ag=E.filter(e=>e.d).length,tr=ag<E.length?ensModTrava(t,m.k):'';
  const chip=e=>`<button type="button" class="ens-chip ${ensPend(e)?'':'ok'}" data-a="ensCel" data-v="${e.id}" ${tr&&e.st==='resolver'?'disabled':''} title="${esc(e.d?ensProfsTxt(e)||'Sem professor':'Sem data')}">${e.d?dBR(e.d).slice(0,5):'sem data'}${e.st==='realizado'?ic('check',11,3):''}</button>`;
  const lin=(rot,nome,sub,L)=>`<div class="ens-pl1"><span class="ens-an">${rot}</span><span class="kz-tx2"><b>${esc(nome)}</b><small>${esc(sub)}</small></span><span class="ens-rzl">${L.map(chip).join('')}</span></div>`;
  const pv=ensProva(t,m.k);
  const provas=!pv.on?'':`<div class="ens-pl1"><span class="ens-an">${ic('file',13)}</span><span class="kz-tx2"><b>Prova online</b><small>${ensJanela(pv.ab,pv.fe)}${pv.sub?' · substitutiva '+ensJanela(pv.ab2,pv.fe2):''}</small></span><span class="ens-rzl"><button class="btn sec sm" data-a="ensGoTurma" data-v="${t.id}|prv">Provas e regras</button></span></div>`;
  return `<div class="ens-mh">${ensModRot(t,m.i)}<small>${esc(m.n)} · ${ag} de ${E.length} com data · ${ensProva(t,m.k).on?'com prova':'sem prova'}</small>${tr?`<small style="color:var(--st-sol)">${ic('lock',12,2.2)} ${tr}</small>`:t.rec.freq!=='none'&&vz.length&&E.some(e=>e.st==='resolver')?`<button class="btn sec sm" style="margin-left:auto" data-a="ensPreencher" data-v="${t.id}|${m.i}">Preencher este módulo</button>`:''}</div>
   ${ensAulasT(t).map((a,i)=>({a,i})).filter(x=>x.a.mk===m.k).map(({a,i})=>lin(i+1,a.t,ensProfsAula(t.id,a.id).join(', ')||'Professor a definir',ensDeAula(t.id,a.id))).join('')}${provas}`;}).join('');
}
/* Calendário (a grade de movimentar do Kids): linhas = turmas, colunas = todos os dias do mês. Arraste um encontro para outro dia da MESMA turma;
   arraste um item de "A resolver" para um dia da turma e o diálogo Planejar abre com a data preenchida */
function ensPlCal(cf){
 const T=S.ens.turmas,ym=S.ensPlM||ensMesIni(),[y,m]=ym.split('-').map(Number),nd=new Date(y,m,0).getDate(),days=Array.from({length:nd},(_,i)=>`${ym}-${String(i+1).padStart(2,'0')}`);
 const first=T.map(t=>t.ini.slice(0,7)).sort()[0],last=T.map(t=>t.fim.slice(0,7)).sort().pop(),isCur=ym===ensMesIni(),atStart=ym<=first,atEnd=ym>=last;
 const label=MONTHS[m-1][0].toUpperCase()+MONTHS[m-1].slice(1)+' '+y,we=d=>ensDow(d)===0||ensDow(d)===6;
 const noMes=t=>ensEncontrosDe(t.id).filter(e=>e.d&&e.d.startsWith(ym));
 const VZ=new Map(T.map(t=>[t.id,new Set(ensVazias(t))])),vazia=(t,d)=>`<button class="kpa empty need ens-vz" data-a="ensVazia" data-v="${t.id}|${d}" title="Data da recorrência sem aula: escolha a aula e os palestrantes"><span class="kpadd">${ic('plus',13,2.2)}Escolher aula</span></button>`;
 const cell=(t,d)=>{const out=d<t.ini||d>t.fim,es=ensEncontrosDe(t.id).filter(e=>e.d===d);
  return `<div class="kpc ens-d${we(d)?' we':''}${d===NOWD?' now':''}${d<NOWD?' past':''}${out?' out':''}" data-turma="${t.id}" data-d="${d}">${es.map(e=>ensCelula(e,cf)).join('')}${!es.length&&VZ.get(t.id).has(d)?vazia(t,d):''}</div>`;};
 const G=T.map(t=>({t,l:ensEncontrosDe(t.id).filter(e=>e.st==='resolver')})).filter(g=>g.l.length);
 return `<div class="kp-bar rise" style="--d:3"><div class="fi-mbar fd-tb"><div class="mp"><button class="ibtn" data-a="ensPlM" data-v="-1" aria-label="Mês anterior" ${atStart?'disabled':''}>${ic('chevL',16,2)}</button>
   <button type="button" class="mp-btn fd-pick" data-a="ensPlM" data-v="0" title="Voltar para o mês atual">${ic('calendar',16)}<b>${label}</b>${isCur?'<em>mês atual</em>':''}</button>
   <button class="ibtn" data-a="ensPlM" data-v="1" aria-label="Próximo mês" ${atEnd?'disabled':''}>${ic('chevR',16,2)}</button></div></div></div>
 <div class="sx-note sm rise" style="--d:3;--c:var(--brand-text);margin:0">${ic('info',13,2)}<span><b>Cada linha é uma turma; cada coluna, um dia.</b> <small>As caixas tracejadas são as datas da recorrência da turma ainda sem aula: toque numa para escolher a aula e os palestrantes. Arraste um encontro para outro dia da mesma turma (a Escala e a Agenda acompanham) ou toque nele para editar; arraste um item de A resolver, ao fim da página, para o dia em que ele acontece.</small></span></div>
 <div class="kp-leg rise" style="--d:3"><span><i class="escd ok"></i>Professor confirmado</span><span><i class="escd wait"></i>Aguardando professor</span><span><i class="escd acao"></i>Professor recusou</span><span><i class="escd none"></i>Sem professor</span><span><i class="ens-lgv"></i>Data da recorrência sem aula</span><span class="ens-al">${ic('alert',12,2.2)}Conflito: mesmo professor ou mesmo local, no mesmo horário</span></div>
 <section class="card kpg kp-grid ens-g rise" style="--d:4"><div class="kpl" style="grid-template-columns:minmax(200px,230px) repeat(${nd},minmax(140px,1fr))">
  <div class="kph cor"></div>${days.map(d=>`<div class="kph${we(d)?' we':''}${d===NOWD?' now':''}"><b>${+d.slice(8)}</b><span>${wd(d)}</span>${d===NOWD?'<em>hoje</em>':''}</div>`).join('')}
  ${T.map(t=>{const n=noMes(t).length;return `<div class="kpt2">${ensTile(t,ic('users',16))}<span class="kz-tx2"><b>${esc(t.n)}</b><small>${n} ${n===1?'encontro':'encontros'} no mês · ${esc(ensRecResumo(t.rec))}</small>${ensDifTxt(t)?`<small style="color:var(--st-sol)">${ensDifTxt(t)}</small>`:''}</span></div>${days.map(d=>cell(t,d)).join('')}`;}).join('')}
 </div></section>
 <div class="kp-days">${T.map((t,i)=>{const L=noMes(t),V=[...VZ.get(t.id)].filter(d=>d.startsWith(ym)),R=[...L.map(e=>[e.d,ensCelula(e,cf)]),...V.map(d=>[d,vazia(t,d)])].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);return `<section class="card kz-card rise" style="--d:${4+(i%6)}"><div class="kp-gh"><b>${esc(t.n)}</b><span class="who">${L.length} no mês${V.length?' · '+V.length+(V.length===1?' data sem aula':' datas sem aula'):''}</span></div>${R.length?R.map(r=>`<div class="kp-dr"><b>${wd(r[0])}, ${fmtD(r[0])}</b>${r[1]}</div>`).join(''):'<p class="who" style="margin:0">Nenhum encontro neste mês.</p>'}</section>`;}).join('')}</div>
 ${cf.pares.length?`<section class="card kz-card rise" style="--d:5"><div class="kz-h"><h2>Conflitos · ${cf.pares.length}</h2><span class="who">Turmas em paralelo que se cruzam</span></div>${cf.pares.map(p=>{const ta=ensTurmaBy(p.a.turma),tb=ensTurmaBy(p.b.turma);return `<div class="kz-row"><span class="kp-ti mute" style="color:var(--st-rec)">${ic('alert',16)}</span><span class="kz-tx2"><b>${wd(p.a.d)}, ${dBR(p.a.d).slice(0,5)} · ${p.a.hora}${p.b.hora!==p.a.hora?' e '+p.b.hora:''}</b><small>${[p.pf.length?esc(p.pf.join(', '))+' em duas turmas':'',p.lc?'mesmo local ('+esc(p.a.loc.split(' — ')[0])+')':''].filter(Boolean).join(' · ')} · ${esc(ta.s)} (${esc(p.a.at)}) × ${esc(tb.s)} (${esc(p.b.at)})</small></span><button class="btn sec sm" data-a="ensCel" data-v="${p.a.id}">${esc(ta.s)}</button><button class="btn sec sm" data-a="ensCel" data-v="${p.b.id}">${esc(tb.s)}</button></div>`;}).join('')}</section>`:''}
 ${G.length?`<section class="card kz-card rise" style="--d:6"><div class="kz-h"><h2>A resolver</h2><span class="who">Arraste para o dia, na linha da turma</span></div>${G.map(g=>`<div class="kp-g"><div class="kp-gh"><b>${esc(g.t.n)}</b><span class="who">${g.l.length}</span></div><div class="ens-rzl">${g.l.slice(0,12).map(e=>`<button class="ens-chip" draggable="true" data-enc="${e.id}" data-a="ensCel" data-v="${e.id}" style="--tt:var(--tone-${g.t.tone});--ti:var(--tone-${g.t.tone}-ink)" title="Arraste para um dia de ${esc(g.t.s)} ou toque para planejar">${e.prova?'':e.ai+1+'. '}${esc(e.at)} <small>${e.n}/${e.tot}</small></button>`).join('')}${g.l.length>12?`<button class="lnk" data-a="ensPlTab" data-v="pend">e mais ${g.l.length-12}</button>`:''}</div></div>`).join('')}</section>`:''}`;
}
/* arrastar e soltar: só dentro da linha da turma (e fora do período do curso não solta) */
{let drag=null;
 const cells=()=>$$('.ens-d');
 document.addEventListener('dragstart',x=>{const b=x.target.closest&&x.target.closest('[data-enc][draggable=true]');if(!b)return;const e=S.ens.enc.find(z=>z.id===b.dataset.enc);if(!e)return;drag=e;x.dataTransfer.setData('text/plain',e.id);x.dataTransfer.effectAllowed='move';b.classList.add('drag');
  cells().forEach(c=>{if(c.dataset.turma===e.turma&&!c.classList.contains('out'))c.classList.add('ok');});});
 document.addEventListener('dragend',()=>{drag=null;$$('.ens-ev.drag,.ens-chip.drag').forEach(z=>z.classList.remove('drag'));cells().forEach(c=>c.classList.remove('ok','over'));});
 document.addEventListener('dragover',x=>{const c=drag&&x.target.closest&&x.target.closest('.ens-d');if(!c||c.dataset.turma!==drag.turma||c.classList.contains('out'))return;x.preventDefault();x.dataTransfer.dropEffect='move';if(!c.classList.contains('over')){cells().forEach(z=>z.classList.remove('over'));c.classList.add('over');}});
 document.addEventListener('drop',x=>{const c=drag&&x.target.closest&&x.target.closest('.ens-d');if(!c||c.dataset.turma!==drag.turma||c.classList.contains('out'))return;x.preventDefault();const id=drag.id,d=c.dataset.d;drag=null;cells().forEach(z=>z.classList.remove('ok','over'));A.ensMover(id+'|'+d);});
}
/* regras da data de um encontro: dentro do curso e na ordem dos encontros da mesma aula; devolve o motivo do erro ('' = ok) */
function ensDataErro(e,d){
 const t=ensTurmaBy(e.turma);if(!d)return 'Escolha a data';
 if(d<t.ini||d>t.fim)return `Fora do período do curso (${dBR(t.ini)} a ${dBR(t.fim)})`;
 const I=ensDeAula(t.id,e.aula),ant=I.find(z=>z.n===e.n-1),prx=I.find(z=>z.n===e.n+1);
 if(ant&&ant.d&&d<=ant.d)return `O encontro ${ant.n} desta aula é em ${dBR(ant.d)}; este precisa ser depois`;
 if(prx&&prx.d&&d>=prx.d)return `O encontro ${prx.n} desta aula é em ${dBR(prx.d)}; este precisa ser antes`;
 /* os módulos seguem a ordem, e a prova vem depois das aulas do módulo */
 const K=ensModKeys(t),mi=K.indexOf(e.mk);
 for(const z of ensEncontrosDe(t.id)){if(!z.d||z.aula===e.aula)continue;const zi=K.indexOf(z.mk),rz=z.prova?z.at:z.mk===e.mk?'a aula '+z.at:ensModRot(t,zi);
  /* a prova substituta só se ordena dentro do próprio módulo (não trava o seguinte) */
  if(e.ex||z.ex){if(z.mk!==e.mk)continue;if(e.ex&&z.ai<e.ai&&d<=z.d)return `Precisa ser depois de ${dBR(z.d)} (${rz})`;if(z.ex&&e.ai<z.ai&&d>=z.d)return `Precisa ser antes de ${dBR(z.d)} (${rz})`;continue;}
  if((zi<mi||zi===mi&&e.prova)&&d<=z.d)return `Precisa ser depois de ${dBR(z.d)} (${rz})`;
  if((zi>mi||zi===mi&&z.prova)&&d>=z.d)return `Precisa ser antes de ${dBR(z.d)} (${rz})`;}
 return '';
}

/* ---------- diálogo Planejar encontro: grava em S.ens.enc, e a Agenda e a escala se refazem a partir dele ---------- */
const ensFl=(l,body,w,h)=>`<label class="fld ${w?'wide':''}"><span class="fl">${l}</span>${body}${h?`<span class="hint">${h}</span>`:''}<span class="err"></span></label>`;
/* dois modos: (1) o encontro (id) já existe; (2) opt.tid + pre = uma DATA da recorrência sem aula (caixa vazia): escolhe a aula (as que ainda têm encontros por agendar),
   os palestrantes, a modalidade e o local (padrão da turma); ao salvar, o encontro projetado daquela aula ocupa a data (se a aula já tem todos agendados, acrescenta um) */
function ensPlanejar(id,pre,opt){
 opt=opt||{};const dm=!!opt.tid;let e=null,t,au=[];
 let todas=[];
 if(dm){t=ensTurmaBy(opt.tid);au=ensAulasPlan(t);todas=ensAulasT(t);if(!t||!au.length){toast('Este curso não tem aulas');return;}
  const a=au.find(x=>x.id===opt.aula)||au.find(x=>ensAulaSt(t.id,x.id).k>0)||au[au.length-1],L=ensDeAula(t.id,a.id);
  e=L.find(x=>x.st==='resolver')||Object.assign(ensEncNovo(t,a.id,todas.findIndex(x=>x.id===a.id),a.t,L.length+1,L.length+1),{draft:true});}
 else{e=S.ens.enc.find(x=>x.id===id);if(!e)return;t=ensTurmaBy(e.turma);const tr=e.st==='resolver'&&ensModTrava(t,e.mk);if(tr){toast(tr);return;}}
 const agd=e.st==='agendado',cv=agd?ensConv(e):null,pf=ensProfOpts(e),ap=ensApoios(),on=e.mod==='online',irm=ensDeAula(t.id,e.aula),semProf=irm.filter(x=>x!==e&&!(x.profs||[]).length).length,rc=t.rec||ensRecNorm();
 let profs=(opt.profs||e.profs||[]).slice();
 const v={d:pre||e.d||(ensVazias(t)[0]||''),hora:opt.hora||e.hora||t.hora,mod:e.prova?'presencial':opt.mod||e.mod||rc.mod,end:(!on&&e.loc)||rc.end||ENS_TEMPLO,link:(on&&e.loc)||rc.link||ENS_LINK,apoio:e.apoio||ap[0]||''};
 const sel=(n,l,val)=>`<span class="selw"><select name="${n}">${l.map(x=>`<option ${x===val?'selected':''}>${esc(x)}</option>`).join('')}</select>${ic('updown',14)}</span>`;
 const conv=(m,k,tit)=>m?`<div class="kz-row" style="padding:8px 0;min-height:0">${sxAv(m.n)}<span class="kz-tx2"><b>${esc(m.n)}</b><small>${tit}</small></span>${ENS_CV[m.st]?sxPill(ENS_CV[m.st][0],ENS_CV[m.st][1],ENS_CV[m.st][2]):''}${m.st==='aguardando'?`<button type="button" class="btn sec sm" data-a="ensConvSet" data-v="${e.id}|${k}|confirmado">Aceitou</button><button type="button" class="btn sec sm" data-a="ensConvSet" data-v="${e.id}|${k}|recusado">Recusou</button>`:`<button type="button" class="btn sec sm" data-a="ensConvSet" data-v="${e.id}|${k}|${m.st==='recusado'?'confirmado':'aguardando'}">${m.st==='recusado'?'Marcar como aceito':'Voltar a pendente'}</button>`}</div>`:'';
 openDlg(`${dlgHead(dm?'Planejar data':agd?'Editar encontro':'Planejar encontro',dm?`${esc(t.n)} · ${wd(pre)}, ${dBR(pre)} · da recorrência da turma`:e.prova?`${esc(t.n)} · ${esc(e.at)} · presencial`:`${esc(t.n)} · ${e.ai+1}. ${esc(e.at)} · encontro ${e.n} de ${e.tot}`)}
  <form class="fgrid" id="ensPF" novalidate style="grid-template-columns:1fr 1fr">
   ${dm?ensFl('Aula',`<span class="selw"><select name="aula" id="ensAS">${au.map((a,i)=>{const z=ensAulaSt(t.id,a.id),gi=todas.findIndex(x=>x.id===a.id),novo=ensMulti(t)&&(!i||au[i-1].mk!==a.mk);return `${novo?(i?'</optgroup>':'')+`<optgroup label="${ensModRot(t,ensModKeys(t).indexOf(a.mk))}">`:''}<option value="${a.id}" ${a.id===e.aula?'selected':''}>${a.prova?esc(a.t):(gi+1)+'. '+esc(a.t)+' — '+(z.k>0?'faltam '+z.k+(z.k===1?' encontro':' encontros'):'já tem todos agendados (acrescenta um)')}</option>`;}).join('')}${ensMulti(t)?'</optgroup>':''}</select>${ic('updown',14)}</span>`,1,e.prova?'A data da prova deste módulo.':`Encontro ${e.n} de ${e.tot}. O encontro projetado da aula ocupa esta data.`):''}
   ${ensFl('Data',`<input name="d" type="date" value="${v.d}">`,0,`O curso vai de ${dBR(t.ini)} a ${dBR(t.fim)}`)}${ensFl('Hora',`<input name="hora" type="time" value="${v.hora}">`)}
   <div class="fld wide" id="ensPFld"><span class="fl">${e.prova?'Quem aplica a prova <small>opcional</small>':'Professores / palestrantes'}</span><div class="mtf-sel" id="ensPS" style="margin-top:0"></div><div class="mtf-list" id="ensPP" style="max-height:176px;margin-top:8px"></div><span class="hint">Escolha um ou mais: o time de Professores vem primeiro, mas vale qualquer membro ativo. Quem muda recomeça como aguardando na escala.</span><span class="err"></span></div>
   ${semProf?`<label class="tog wide"><input type="checkbox" name="irm"><span class="sw"></span><span><b>Usar os mesmos professores nos outros encontros desta aula</b><small>${semProf} ${semProf===1?'encontro ainda sem professor':'encontros ainda sem professor'}.</small></span></label>`:''}
   <div class="fld wide" ${e.prova?'hidden':''}><span class="fl">Modalidade</span><div class="chips" id="ensPM" role="radiogroup">${[['presencial','Presencial'],['online','Online']].map(x=>`<button type="button" role="radio" class="chipf ${v.mod===x[0]?'on':''}" data-m="${x[0]}" aria-checked="${v.mod===x[0]}">${x[1]}</button>`).join('')}</div></div>
   <div id="ensPE" style="grid-column:1/-1" ${v.mod==='online'?'hidden':''}>${ensFl('Endereço',`<input name="end" value="${esc(v.end)}" autocomplete="off" placeholder="Onde será o encontro">`,1)}</div>
   <div id="ensPL" style="grid-column:1/-1" ${v.mod==='online'?'':'hidden'}><div style="display:grid;gap:14px">${ensFl('Link da transmissão',`<input name="link" value="${esc(v.link)}" autocomplete="off" placeholder="meet.google.com/…">`,1)}${ensFl('Apoio técnico (transmissão)',sel('apoio',ap,v.apoio),1,'Também recebe a convocação na escala.')}</div></div>
   ${cv?`<div style="grid-column:1/-1"><p class="fsec">${ic('hand',15)}Convocação na escala</p>${cv.profs.map((m,i)=>conv(m,'p'+i,'Professor')).join('')}${conv(cv.apoio,'apoio','Apoio técnico da transmissão')}</div>`:''}
   <div class="dfoot"><span style="margin-right:auto;display:flex;gap:8px;flex-wrap:wrap">${agd?`<button type="button" class="btn sec" data-a="ensVoltar" data-v="${e.id}">Voltar a resolver</button>`:''}${dm?`<button type="button" class="btn sec" data-a="ensPular" data-v="${t.id}|${pre}">Pular esta data</button>`:e.prova?'':`<button type="button" class="btn sec" data-a="ensEncAdd" data-v="${e.id}">${ic('plus',14,2.2)}Adicionar encontro à aula</button>`}${!dm&&irm.length>1&&e.st!=='realizado'?`<button type="button" class="btn sec" data-a="ensEncRm" data-v="${e.id}">Remover este encontro</button>`:''}</span><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">${agd?'Salvar':'Agendar encontro'}</button></div></form>`,'lg');
 const f=$('#ensPF');let mod=v.mod;
 if(dm)$('#ensAS').addEventListener('change',x=>ensPlanejar(null,f.elements.d.value||pre,{tid:t.id,aula:x.target.value,profs:profs.slice(),hora:f.elements.hora.value,mod}));
 const paint=()=>{$('#ensPS').innerHTML=profs.length?profs.map(n=>`<span class="mtf-chip">${mnAv(n)}${esc(n.split(' ').slice(0,2).join(' '))}<button type="button" data-rm="${esc(n)}" aria-label="Tirar ${esc(n)}">${ic('x',11,2.4)}</button></span>`).join(''):`<div class="mtf-empty">${ic('users',18)}<span>Escolha um ou mais professores ou palestrantes abaixo.</span></div>`;
  $('#ensPP').innerHTML=pf.map(n=>`<button type="button" class="mtf-p ${profs.includes(n)?'on':''}" data-p="${esc(n)}">${mnAv(n)}<span class="dkt"><b>${esc(n)}</b><span>${profs.includes(n)?'Dá esta aula':(ensTime(0).ppl||[]).includes(n)?'Time de Professores':'Membro'}</span></span><i class="mtf-ck">${ic('check',12,2.6)}</i></button>`).join('');};
 paint();
 f.addEventListener('click',x=>{const r=x.target.closest('[data-rm]'),p=x.target.closest('[data-p]');if(!r&&!p)return;if(r)profs=profs.filter(z=>z!==r.dataset.rm);else profs=profs.includes(p.dataset.p)?profs.filter(z=>z!==p.dataset.p):[...profs,p.dataset.p];$('#ensPFld').classList.remove('bad');paint();});
 f.addEventListener('input',x=>x.target.closest('.fld')?.classList.remove('bad'));
 $('#ensPM').addEventListener('click',x=>{const b=x.target.closest('[data-m]');if(!b)return;mod=b.dataset.m;$$('#ensPM .chipf').forEach(z=>{z.classList.toggle('on',z===b);z.setAttribute('aria-checked',z===b);});$('#ensPE').hidden=mod==='online';$('#ensPL').hidden=mod!=='online';});
 f.addEventListener('submit',x=>{x.preventDefault();const fd=new FormData(f);let ok=true;
  const bad=(n,m)=>{const i=f.elements[n];i.closest('.fld').classList.add('bad');i.closest('.fld').querySelector('.err').textContent=m;if(ok)i.focus();ok=false;};
  const d=fd.get('d'),hora=fd.get('hora'),loc=(mod==='online'?fd.get('link'):fd.get('end')).trim(),er=ensDataErro(e,d);
  if(er)bad('d',er);
  if(!hora)bad('hora','Informe a hora');
  if(!profs.length&&!e.prova){$('#ensPFld').classList.add('bad');$('#ensPFld .err').textContent='Escolha ao menos um professor';ok=false;}
  else{const rec=cv&&cv.profs.find(m=>m.st==='recusado'&&profs.includes(m.n));if(rec){$('#ensPFld').classList.add('bad');$('#ensPFld .err').textContent=`${rec.n.split(' ')[0]} recusou este encontro; tire-o ou escolha outro professor`;ok=false;}}
  if(!loc)bad(mod==='online'?'link':'end',mod==='online'?'Informe o link':'Informe o endereço');
  if(!ok)return;
  if(e.draft)e=ensEncAdd(t.id,e.aula,e.ai,e.at);
  const antes=Object.assign({},e);Object.assign(e,{d,hora,profs:profs.slice(),mod,loc,st:'agendado'});if(mod==='online')e.apoio=fd.get('apoio')||e.apoio||'';
  if(fd.has('irm'))irm.forEach(z=>{if(z!==e&&!(z.profs||[]).length)z.profs=profs.slice();});
  ensSync();closeDlg();ensRender();
  toast(`${e.prova?ensExNome(e)+' marcada':antes.st==='agendado'?'Encontro atualizado':'Encontro agendado'} · ${dBR(d).slice(0,5)}${profs.length?' · convocação enviada a '+profs.map(n=>n.split(' ')[0]).join(', '):''}${mod==='online'&&e.apoio?' e ao apoio técnico':''}`);});
}
Object.assign(A,{
 ensPlTab:v=>{S.ensPlTab=v;ensRender();},
 ensPlT:v=>{S.ensPlT=v;ensRender();},
 ensPlM:v=>{const cur=S.ensPlM||ensMesIni();if(+v===0)S.ensPlM=null;else{const [y,m]=cur.split('-').map(Number),d=new Date(y,m-1+(+v),1);S.ensPlM=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}ensRender();},
 ensPlMais:v=>{S.ensPlMore[v]=!S.ensPlMore[v];ensRender();},
 /* célula, linha ou evento do calendário: o realizado abre a chamada na ficha da turma; os demais abrem o diálogo */
 ensCel:v=>{const e=S.ens.enc.find(x=>x.id===v);if(!e)return;
  if(e.st==='realizado'&&e.prova){A.ensIrNotas(e.turma+'|'+ensModKeys(ensTurmaBy(e.turma)).indexOf(e.mk));return;}
  if(e.st==='realizado'){S.active='ens-turmas';S.ensTurma=e.turma;S.ensCurso=false;S.ensTTab='pre';S.ensSit='todas';S.ensEnc=e.id;ensRe(true);return;}
  ensPlanejar(v);},
 ensPlanejar:v=>ensPlanejar(v),
 ensPreencher:v=>{const [tid,i]=v.split('|'),t=ensTurmaBy(tid),F=[];(i==='todos'?ensModKeys(t).map((k,x)=>x):[+i]).forEach(x=>F.push(...ensPreencher(tid,x)));
  if(!F.length){toast('Não há datas livres da repetição para os encontros sem data');return;}ensSync();ensRender();
  toast(`${F.length} ${F.length===1?'data preenchida':'datas preenchidas'} com a repetição; falta escolher os professores`,()=>{F.forEach(e=>Object.assign(e,{d:'',hora:t.hora,mod:'',loc:'',st:'resolver'}));ensSync();ensRender();});},
 ensPlanoDe:v=>{S.active='ens-plano';S.ensPlT=v;S.ensPlTab='pend';S.evt=null;render();window.scrollTo({top:0});},
 ensIrNotas:v=>{const [id,i]=v.split('|');S.active='ens-turmas';S.ensTurma=id;S.ensCurso=false;S.ensTTab='not';S.ensMd=+i;S.ensEnc=null;ensRe(true);},
 ensMd:v=>{S.ensMd=+v;ensRe();},
 ensPvEx:v=>{S.ensPvEx=v;ensRe();},
 ensQNew:v=>{const [ref,ex]=v.split('^');ensQForm(ref,ex);},
 ensQEdit:v=>{const [ref,ex,id]=v.split('^');ensQForm(ref,ex,id);},
 ensQMv:v=>{const [ref,ex,id,d]=v.split('^'),Q=ensAlvo(ref).q[ex],i=Q.findIndex(q=>q.id===id),j=i+(+d);if(i<0||j<0||j>=Q.length)return;Q.splice(j,0,Q.splice(i,1)[0]);ensRe();},
 ensQRm:v=>{const [ref,ex,id]=v.split('^'),Q=ensAlvo(ref).q[ex],i=Q.findIndex(q=>q.id===id);if(i<0)return;const q=Q.splice(i,1)[0];ensRe();toast('Pergunta removida',()=>{Q.splice(i,0,q);ensRe();});},
 ensGrav:v=>{const e=S.ens.enc.find(x=>x.id===v),u=$('#ensGrav').value.trim();if(u&&!/^https?:\/\/\S+$/.test(u)){toast('Informe um link que comece com https://');return;}e.grav=u;toast(u?'Link da gravação salvo':'Link da gravação removido');},
 ensCorrigir:v=>ensCorrigir(v),
 ensLibTodas:v=>{const [tid,i]=v.split('|'),m=ensMods(ensTurmaBy(tid))[+i];loteRun({titulo:'Liberar notas',items:ensAlunosDe(tid).filter(a=>a.sit!=='ca'&&ensALiberar(a,m.k)),nome:a=>a.n,apply:a=>{const nt=a.notas[m.k];if(nt.nota!=null)nt.lib=true;if(nt.rec!=null)nt.lib2=true;},after:()=>ensRe(),done:n=>n===1?'Nota liberada':n+' notas liberadas'});},
 ensEnvio:v=>toast(`Abrindo ${v} (demonstração)`),
 ensAprovar:v=>{const [aid,i]=v.split('|'),a=S.ens.alu.find(z=>z.id===aid),t=ensTurmaBy(a.turma),mk=ensModKeys(t)[+i],s=ensModSit(t,a,mk);
  sxDlg(`Aprovar ${esc(a.n.split(' ')[0])} mesmo assim?`,`${ensModRot(t,+i)} · ${[s.notaBaixa?`nota ${ensNum(s.fin)}, abaixo de ${ensNum(s.pv.min)}`:'',s.baixa?`presença de ${s.p}%, abaixo de ${t.pmin}%`:''].filter(Boolean).join(' e ')}. Fica registrado quem aprovou, quando e por quê.`,sxF('Motivo','<textarea class="ta" name="mot" rows="3" maxlength="300"></textarea>','Até 300 caracteres.'),sxOk('Aprovar'));
  const f=$('#sxF');f.addEventListener('submit',e=>{e.preventDefault();const m=f.mot.value.trim();if(!m){const d=f.mot.closest('.fld');d.classList.add('bad');d.querySelector('.err').textContent='Escreva o motivo';return;}a.notas=a.notas||{};(a.notas[mk]||(a.notas[mk]={})).dec={por:sxMe,em:NOWD,motivo:m,nota:s.notaBaixa,pres:s.baixa};closeDlg();ensRe();toast(`${a.n.split(' ')[0]} aprovado(a) com o motivo registrado`);});},
 ensDesaprovar:v=>{const [aid,i]=v.split('|'),a=S.ens.alu.find(z=>z.id===aid),mk=ensModKeys(ensTurmaBy(a.turma))[+i],m=a.notas[mk].dec;delete a.notas[mk].dec;ensRe();toast('Aprovação com motivo desfeita',()=>{a.notas[mk].dec=m;ensRe();});},
 ensEmitirMod:v=>{const [aid,i]=v.split('|'),a=S.ens.alu.find(z=>z.id===aid),d=ensEmitirCert(a,ensModKeys(ensTurmaBy(a.turma))[+i]);ensRe();toast(`Certificado do Módulo ${ENS_ROM[+i]} nº ${d.num} emitido para ${a.n.split(' ')[0]}`);setTimeout(()=>sxDocView(d.id),250);},
 ensVerDoc:v=>sxDocView(v),
 ensTransf:v=>ensTransfDlg(v),
 ensAbrirJornada:v=>{S.active='jornadas';S.cttK=null;S.aula=null;S.cur=null;S.jor=v;S.jtab='trilha';render();window.scrollTo({top:0});},
 ensGoPlano:()=>{S.active='ens-plano';S.evt=null;render();window.scrollTo({top:0});},
 /* soltar um encontro num dia: um agendado muda de data (Escala e Agenda acompanham; desfazer volta); um a resolver abre o Planejar com a data preenchida */
 ensMover:v=>{const [id,d]=v.split('|'),e=S.ens.enc.find(x=>x.id===id);if(!e||e.st==='realizado')return;
  const er=ensDataErro(e,d);if(er){toast(er);return;}
  if(e.st==='resolver'){ensPlanejar(id,d);return;}
  if(e.d===d)return;const antes=e.d;e.d=d;ensSync();ensRender();
  toast(`${e.at} (encontro ${e.n}) movido para ${wd(d)}, ${dBR(d).slice(0,5)}`,()=>{e.d=antes;ensSync();ensRender();});},
 /* mais um encontro na aula (ou menos um): vive na turma, o Conteúdo não muda */
 ensEncAdd:v=>{const e=S.ens.enc.find(x=>x.id===v);if(!e)return;const n=ensEncAdd(e.turma,e.aula,e.ai,e.at);closeDlg();ensRender();toast(`Encontro ${n.n} de "${e.at}" criado, a resolver no Planejamento`,()=>{ensEncRm(n.id);ensRender();});},
 /* caixa vazia do Calendário (ou linha de "A resolver"): planejar a data da recorrência */
 ensVazia:v=>{const [tid,d]=v.split('|');ensPlanejar(null,d,{tid});},
 ensPular:v=>{const [tid,d]=v.split('|'),t=ensTurmaBy(tid);if(!t||!t.rec)return;t.rec.skip=[...(t.rec.skip||[]),d];closeDlg();ensRender();toast(`${dBR(d).slice(0,5)} pulada na recorrência de ${t.s}`,()=>{t.rec.skip=t.rec.skip.filter(x=>x!==d);ensRender();});},
 ensEncRm:v=>{const e=S.ens.enc.find(x=>x.id===v);if(!e)return;const t=e.at,n=e.n;if(!ensEncRm(v)){toast('Não dá para remover o único encontro da aula nem um já realizado');return;}closeDlg();ensRender();toast(`Encontro ${n} de "${t}" removido`);},
 /* cancelar/remarcar: o encontro volta a "a resolver", sai da Agenda e da escala; o desfazer restaura tudo */
 ensVoltar:v=>{const e=S.ens.enc.find(x=>x.id===v);if(!e)return;const antes=Object.assign({},e,{profs:(e.profs||[]).slice()}),t=ensTurmaBy(e.turma);
  const st0={};{const c=ensConv(e);if(c){st0.p=c.profs.map(m=>m.st);st0.a=c.apoio&&c.apoio.st;}}
  Object.assign(e,{d:'',hora:t.hora,mod:'',loc:'',st:'resolver'});ensSync();closeDlg();ensRender();
  toast(`Encontro ${e.n} de ${e.at} voltou a resolver`,()=>{Object.assign(e,antes);ensSync();const c=ensConv(e);if(c){c.profs.forEach((m,i)=>{if(st0.p&&st0.p[i])m.st=st0.p[i];});if(c.apoio&&st0.a)c.apoio.st=st0.a;}ensRender();});},
 /* a resposta do professor (ou do apoio) à convocação: muda o status na escala, e o Planejamento mostra */
 ensConvSet:v=>{const [id,k,st]=v.split('|'),e=S.ens.enc.find(x=>x.id===id),c=e&&ensConv(e),m=c&&(k==='apoio'?c.apoio:c.profs[+k.slice(1)]);if(!m)return;
  m.st=st;if(st==='recusado')m.why='Indisponível na data';else delete m.why;ensSync();closeDlg();ensRender();
  toast(`${m.n.split(' ')[0]} ${st==='confirmado'?'aceitou':st==='recusado'?'recusou':'voltou a pendente em'} ${st==='aguardando'?'':'o encontro de '}${dBR(e.d).slice(0,5)}`);}
});

/* ---------- Times e Escalas: os do Ministério de Ensino ---------- */
function ensTimes(){
 const m=ensMin(),T=ensTeams().filter(t=>!t.closed),pes=new Set(T.flatMap(t=>t.ppl)).size,empty=T.filter(t=>!t.ppl.length).length;
 return `${sxHead('Ensino','Times','Os times do Ministério de Ensino',`<button class="btn sec" data-a="ensGoMin" data-v="times">${ic('users',15)}Abrir no ministério</button>`)}
 <section class="card kpis4 k3 rise" style="--d:1">
  <div class="k4"><span class="kl">Times</span><span class="kv">${T.length}</span><span class="kd">professores e apoio técnico</span></div>
  <div class="k4"><span class="kl">Pessoas</span><span class="kv">${pes}</span><span class="kd">servindo nos times</span></div>
  <div class="k4"><span class="kl">Times sem membro</span><span class="kv" style="${empty?'color:var(--st-sol)':''}">${empty}</span><span class="kd">${empty?'precisam de gente':'todos com gente'}</span></div>
 </section>
 <div class="sx-note rise" style="--d:2;--c:var(--brand-text);margin:0">${ic('swap',17,2)}<span><b>É a mesma lista de Comunidade › Ministérios › Ensino.</b> <small>Mesmo cadastro. Quem serve em cada encontro é definido na <button class="lnk inl" data-a="nav" data-v="ens-escalas">escala</button>.</small></span></div>
 <div class="rise" style="--d:3">${mnTimes(m).replace(/data-a="mnAddTeam"/g,'data-a="ensTeamNew"').replace(/data-a="mnTeamEdit"/g,'data-a="ensTeamEdit"').replace(/data-a="mnDelTeam"/g,'data-a="ensTeamDel"')}</div>`;
}
function ensEscalas(){
 const m=ensMin(),cv=S.ens.enc.filter(e=>e.d&&e.st!=='resolver').flatMap(e=>{const c=ensConv(e);return c?[...c.profs,c.apoio].filter(Boolean):[];}),n=s=>cv.filter(x=>x.st===s).length;
 return `${sxHead('Ensino','Escalas','Quem serve e quando, no Ministério de Ensino',`<button class="btn sec" data-a="ensGoMin" data-v="esc">${ic('users',15)}Abrir no ministério</button>`)}
 <div class="sx-note rise" style="--d:1;--c:var(--brand-text);margin:0">${ic('swap',17,2)}<span><b>A escala nasce do <button class="lnk inl" data-a="nav" data-v="ens-plano">Planejamento</button>.</b> <small>Cada encontro com data convoca o professor e, nos online, o apoio técnico da transmissão: ${n('aguardando')} pendentes · ${n('confirmado')} aprovados · ${n('recusado')} recusados. Aprovar ou recusar aqui muda o que o Planejamento mostra. São as mesmas escalas da aba Escalas do Ministério de Ensino.</small></span></div>
 <div class="rise" style="--d:2">${mnEsc(m).replace(/data-a="mnEscF"/g,'data-a="ensEscF"')}</div>`;
}

/* ---------- ações ---------- */
function ensEmitirCert(a,mk){
 const t=ensTurmaBy(a.turma),sm=mk?ensModSit(t,a,mk):null,n=SX_DOCS.length+1,m=MEMBERS.find(x=>x.n===a.n&&x.st==='integrado'),sg=sxSigners()[0],p=ensPresAl(a);
 const d={id:'dc'+n,num:'2026-'+String(n).padStart(4,'0'),t:'Certificado de curso',tit:mk?'Certificado de módulo':ensMulti(t)?'Certificado de formação':'',mid:m?m.id:'',ens:a.id,ensMk:mk||'',bb:'',pessoa:a.n,d:SX_TODAY,by:sxMe,sig:sg?sg[0]:'Marcos Souza Ramos — Pastor presidente',dest:'',obs:'',st:'valido',code:sxCode(n),
  text:mk?`Certificamos que ${a.n} concluiu o ${ensModRot(t,ensModKeys(t).indexOf(mk))} · ${ensCursoBy(mk).c.n}, da jornada ${t.cn} (turma ${sm.ap?sm.ap.turma:t.n}), com aprovação no módulo, conforme os registros do Ministério de Ensino.`:`Certificamos que ${a.n} concluiu ${t.jor?'a jornada':'o curso'} ${t.cn} (turma ${t.n}), ${ensPorModulo(t)?'com aprovação'+(ensMulti(t)?' em todos os módulos':''):'com '+p+'% de presença'}, conforme os registros do Ministério de Ensino.`,mv:sxModOf('Certificado de curso')[0].v};
 SX_DOCS.push(d);sxLog('Emitiu','Documento',(d.tit||d.t)+' nº '+d.num,a.n);return d;
}
Object.assign(A,{
 ensCfgMod:v=>{const [k,tab,de,id]=v.split('^');S.active='ens-cursos';S.ensCurso=k;S.ensTurma=false;S.ensCTab=tab;S.ensVolta=de+'^'+id;ensRe(true);},
 ensVolta:()=>{const [de,id]=String(S.ensVolta).split('^');S.ensVolta='';S.ensCurso=false;
  if(de==='t'){S.active='ens-turmas';S.ensTurma=id;S.ensTTab='prv';ensRe(true);return;}
  S.active='jornadas';S.cttK=null;S.aula=null;S.cur=null;S.jor=id;S.jtab='trilha';render();window.scrollTo({top:0});},
 ensOpenCurso:v=>{S.ensVolta='';S.active='ens-cursos';S.ensCurso=v;S.ensTurma=false;S.ensCTab='aul';ensRe(true);},
 ensCursoBack:()=>{S.ensVolta='';S.ensCurso=false;S.ensKeep=true;render();window.scrollTo(0,0);},
 ensCTab:v=>{S.ensCTab=v;ensRe();},
 ensCriarTurma:v=>ensTurmaForm(null,v),
 ensTurmaNew:()=>ensTurmaForm(null,S.ensCurso||''),
 ensTEdit:v=>ensTurmaForm(v),
 /* leva ao curso no Conteúdo (a lista de Cursos quando não há curso) */
 /* abre a aula no Conteúdo (a aula só se edita lá) */
 ensAbrirAula:v=>{const P=v.split('|'),aid=P.pop(),k=P.join('|'),cu=ensCursoBy(k);if(!cu)return;S.active='cursos';S.cttK=null;S.jor=cu.j.id;S.cur=cu.c.id;S.aula=aid;S.ctab='aulas';render();window.scrollTo({top:0});},
 /* nº de encontros da aula = atributo do curso (− / +, de 1 a 6) */
 ensCfgN:v=>{const P=v.split('|'),dl=P.pop(),aid=P.pop(),k=P.join('|'),a0=ensEncN(k,aid),n=ensCfgSet(k,aid,a0+(+dl));if(n!==a0)ensRe();},
 ensAbrirConteudo:v=>{const cu=v&&ensCursoBy(v);S.active='cursos';S.cttK=null;S.aula=null;S.jor=cu?cu.j.id:null;S.cur=cu?cu.c.id:null;S.ctab='det';S.jtab='trilha';render();window.scrollTo({top:0});},
 ensOpenTurma:v=>{S.active='ens-turmas';S.ensTurma=v;S.ensCurso=false;S.ensMd=null;S.ensTTab='det';S.ensSit='todas';S.ensEnc=null;ensRe(true);},
 ensGoTurma:v=>{const [id,tab]=String(v).split('|');S.active='ens-turmas';S.ensTurma=id;S.ensCurso=false;S.ensTTab=tab||'det';S.ensSit='todas';S.ensEnc=null;ensRe(true);},
 ensGoAge:v=>A.ensGoTurma((v||'noi')+'|pre'),
 ensTurmaBack:()=>{S.ensTurma=false;S.ensEnc=null;S.ensKeep=true;render();window.scrollTo(0,0);},
 ensTTab:v=>{S.ensTTab=v;S.ensEnc=null;ensRe();},
 ensSit:v=>{S.ensSit=v;ensRe();},
 ensF:v=>{S.ensF=v;ensRe();},
 ensMenu:()=>{const p=$('#ensPop');closePops(p);p.classList.toggle('open');},
 ensTCanc:v=>{closePops();afcTurma(ensTurmaBy(v));},
 ensTDel:v=>{closePops();const t=ensTurmaBy(v);
  confirmDel({title:`Excluir ${esc(t.n)}?`,body:'Só dá para excluir turma sem matrícula. A turma, a fila e os encontros saem do Ensino. Esta ação não pode ser desfeita.',label:'Excluir turma',typed:t.n,onConfirm:()=>{ensTurmaExcluir(t.id);S.ensTurma=false;S.ensKeep=true;render();window.scrollTo(0,0);toast(`${t.n} excluída`);}});},
 ensMatricular:()=>{const t=ensTurmaBy(S.ensTurma),ja=new Set([...ensAlunosDe(t.id),...S.ens.alu.filter(a=>!a.turma&&ensJorDe(a)===t.jor)].filter(a=>a.sit!=='ca').map(a=>a.n)),ms=[...new Set(MEMBERS.filter(m=>m.st==='integrado').map(m=>m.n))].filter(n=>!ja.has(n)),cheia=ensOcup(t)>=t.vagas;
  const ab=ensMulti(t)?ensModAbertos(t):[];if(ensMulti(t)&&!ab.length){toast('Todos os módulos já começaram: a matrícula só entra no início de um módulo');return;}
  sxDlg('Matricular membro',cheia?'A turma está lotada: o membro entra na fila de espera.':'Só membros. A matrícula fica confirmada quando o pagamento é confirmado.',
   sxF('Membro',sxSel('mb',ms,ms[0]))+(ensMulti(t)?sxF('Começa no',sxSel('mi',ab.map(m=>[String(m.i),ensModRot(t,m.i)+' · '+m.n]),String(ab[0].i)),'Só no início de um módulo.')+'<p class="who" id="ensApr" style="margin:0"></p>':'')+sxF('Pagamento',sxSel('pg',[['n','Aguardando pagamento'],['s','Pago']],'n'),'Quem não pagou recebe o link e vai em "Ir para o pagamento"; o provedor abre a forma de pagar.'),sxOk(cheia?'Entrar na fila':'Matricular'));
  const f=$('#sxF'),apr=()=>{const p=$('#ensApr');if(!p)return;const o=ensAproDe(f.mb.value,t),L=ensModKeys(t).map((k,i)=>o[k]?ensModRot(t,i)+' ('+o[k].turma+')':'').filter(Boolean);p.textContent=L.length?'Já aprovado, conta e aparece como aproveitado: '+L.join(', '):'Nenhum módulo aproveitado de turma anterior.';};
  f.mb.addEventListener('change',apr);apr();f.addEventListener('submit',e=>{e.preventDefault();const r=ensMatricular(t.id,f.mb.value,'Pelo link do provedor',f.pg.value==='s',f.mi?+f.mi.value:0);closeDlg();ensRe();toast(r==='fila'?`${f.mb.value.split(' ')[0]} entrou na fila de espera`:`${f.mb.value.split(' ')[0]} matriculado(a)`);});},
 ensTrancar:v=>{const a=S.ens.alu.find(x=>x.id===v);
  openDlg(`${dlgHead(`Trancar a matrícula de ${esc(a.n.split(' ')[0])}?`,'O trancamento não mexe no pagamento: continua valendo o que foi pago.')}<div class="dfoot"><button class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" id="ensTrOk">Trancar</button></div>`,'sm');
  $('#ensTrOk').addEventListener('click',()=>{a.sit='tr';closeDlg();ensRe();toast(`Matrícula de ${a.n.split(' ')[0]} trancada`);});},
 ensReativar:v=>{const a=S.ens.alu.find(x=>x.id===v);a.sit='ma';ensRe();toast(`Matrícula de ${a.n.split(' ')[0]} reativada`);},
 ensCancelar:v=>{const a=S.ens.alu.find(x=>x.id===v),t=ensTurmaBy(a.turma),nm=a.n.split(' ')[0],total=a.pago&&t?t.valor:0;
  const fim=(why,p)=>{a.sit='ca';a.cxWhy=why;const dv=Math.round(total*(p||0))/100;if(total>0){a.cxPct=p;if(dv>0)fesNovo({n:a.n,o:t.n,ot:'Matrícula cancelada',v:dv,prov:true,how:'Pelo link do provedor',cc:'cc1'});}ensRe();toast(`Matrícula de ${nm} cancelada`+(total>0?dv>0?` · devolução de ${R$(dv)} solicitada`:' sem devolução':''));};
  if(!(total>0)){confirmDel({title:`Cancelar a matrícula de ${esc(nm)}?`,body:'Não há pagamento a estornar.',label:'Cancelar matrícula',why:'Ex.: mudança de cidade',onConfirm:why=>fim(why)});return;}
  const pol=ensPolPct(t,a);
  openDlg(`${dlgHead(`Cancelar a matrícula de ${esc(nm)}?`,'A vaga volta a ficar livre.')}<form id="ensCxF" class="fgrid one" novalidate>
   ${rfEquipeCampo(pol,total,'O valor é estornado pelo provedor. Acompanhe em Financeiro › Estornos.')}
   <label class="fld"><span class="fl">Motivo</span><input name="why" maxlength="200" placeholder="Ex.: mudança de cidade" autocomplete="off"><span class="err"></span></label>
   <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn dang">Confirmar</button></div></form>`,'sm');
  const fm=$('#ensCxF');rfEquipeLigar(fm,pol.p,total);fm.addEventListener('submit',ev=>{ev.preventDefault();const bad=(el,m)=>{const fl=el.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent=m;};
   const er=rfEquipeErro(fm.p.value,pol.p);if(er)return bad(fm.p,er);if(!fm.why.value.trim())return bad(fm.why,'Informe o motivo');closeDlg();fim(fm.why.value.trim(),+fm.p.value);});},
 ensFT:v=>{S.ensFT=v;ensRe();},
 ensFS:v=>{S.ensFS=v;ensRe();},
 /* Chamar: envia o convite; a pessoa fica "convidada, aguarda resposta" (o aceite é simulado por Aceitou / Recusou). Não depende de vaga, como na Integração */
 ensFilaChamar:v=>{const p=S.ens.fila.find(x=>x.id===v);if(!p)return;p.sit='convidado';p.conv=NOWD;ensRe();toast(`Convite enviado a ${p.n.split(' ')[0]}: aguarda a resposta`,()=>{p.sit='espera';p.conv='';ensRe();});},
 ensFilaAceitou:v=>{const i=S.ens.fila.findIndex(x=>x.id===v),p=S.ens.fila[i];if(!p)return;const t=ensTurmaBy(p.turma),nm=p.n.split(' ')[0];
  if(ensOcup(t)>=t.vagas){p.sit='espera';p.conv='';ensRe();toast(`${nm} aceitou, mas ${t.s} está lotada: continua na fila`);return;}
  const ab=ensModAbertos(t),al={id:ensId('a'),turma:p.turma,n:p.n,sit:'ma',pago:false,forma:'Cartão em 10x',ini:ensMulti(t)&&ab.length?ab[0].i:0,apro:ensAproDe(p.n,t),notas:{}};S.ens.fila.splice(i,1);S.ens.alu.push(al);ensRe();
  toast(`${nm} aceitou e foi matriculado(a) em ${t.s}`,()=>{S.ens.alu.splice(S.ens.alu.indexOf(al),1);S.ens.fila.splice(i,0,p);ensRe();});},
 ensFilaRecusou:v=>{const i=S.ens.fila.findIndex(x=>x.id===v),p=S.ens.fila[i];if(!p)return;S.ens.fila.splice(i,1);ensRe();toast(`${p.n.split(' ')[0]} recusou o convite e saiu da fila`,()=>{S.ens.fila.splice(i,0,p);ensRe();});},
 /* Transferir: leva a pessoa para outra turma ABERTA ou EM BREVE do mesmo curso; ela muda de turma de interesse e fica "convite enviado" */
 ensFilaTransf:v=>{const p=S.ens.fila.find(x=>x.id===v);if(!p)return;const o=ensTurmaBy(p.turma),D=S.ens.turmas.filter(t=>ensOrig(t)===ensOrig(o)&&t.id!==o.id&&['ab','bre'].includes(ensSit(t))),nm=p.n.split(' ')[0];let sel=D[0]&&D[0].id;
  openDlg(`${dlgHead('Transferir '+esc(nm)+' para outra turma',`Turmas abertas e em breve de ${esc(o.cn)}. A pessoa recebe o convite para a nova turma e aceita ou não.`)}
   ${D.length?`<div class="evq" id="ensTrL" style="grid-template-columns:1fr">${D.map((t,i)=>{const lv=Math.max(0,t.vagas-ensOcup(t)),br=ensSit(t)==='bre';return `<button type="button" class="evq-o ${i?'':'on'}" data-t="${t.id}"><b>${esc(t.n)}</b><small>${br?'Em breve (inscrições abrem em '+dBR(t.ab)+')':'Aberta'} · ${lv} ${lv===1?'vaga livre':'vagas livres'} · ${esc(ensRecResumo(t.rec))} · começa em ${dBR(t.ini)}</small></button>`;}).join('')}</div>`:ensEmpty('Não há outra turma aberta ou em breve deste curso.','Abra uma segunda turma no mesmo período (Ensino › Turmas › Nova turma) para transferir quem está na fila.')}
   <div class="dfoot"><button class="btn sec" data-a="closeDlg">${D.length?'Cancelar':'Fechar'}</button>${D.length?'<button class="btn pri" id="ensTrOk">Transferir e enviar convite</button>':''}</div>`,'sm');
  const L=$('#ensTrL');if(!L)return;
  L.addEventListener('click',x=>{const b=x.target.closest('[data-t]');if(!b)return;sel=b.dataset.t;$$('#ensTrL .evq-o').forEach(z=>z.classList.toggle('on',z===b));});
  $('#ensTrOk').addEventListener('click',()=>{const d=ensTurmaBy(sel);p.de=p.turma;p.turma=sel;p.sit='convidado';p.conv=NOWD;closeDlg();ensRe();toast(`${nm} transferido(a) para ${d.s}: convite enviado, aguarda a resposta`);});},
 ensFilaRm:v=>{const i=S.ens.fila.findIndex(x=>x.id===v),p=S.ens.fila[i];
  confirmDel({title:`Remover ${esc(p.n.split(' ')[0])} da fila?`,body:'A pessoa é avisada no app e pode entrar na fila de novo.',label:'Remover',onConfirm:()=>{S.ens.fila.splice(i,1);ensRe();toast(`${p.n.split(' ')[0]} removido(a) da fila`,()=>{S.ens.fila.splice(i,0,p);ensRe();});}});},
 ensChamada:v=>{S.ensEnc=v;ensRe(true);},
 ensChamadaBack:()=>{S.ensEnc=null;ensRe(true);},
 ensEmitir:v=>{const a=S.ens.alu.find(x=>x.id===v),d=ensEmitirCert(a);ensRe();toast(`Certificado nº ${d.num} emitido para ${a.n.split(' ')[0]}`);setTimeout(()=>sxDocView(d.id),250);},
 ensVerCert:v=>{const a=S.ens.alu.find(x=>x.id===v),d=ensCertDoc(a);if(d)sxDocView(d.id);},
 ensGoMin:v=>{const m=ensMin();S.active='ministerios';S.mini=m?m.id:null;S.mtab=v||'times';render();window.scrollTo({top:0});},
 ensTeamNew:()=>mnTeamForm(null,ensMin().id),
 ensTeamEdit:v=>{closePops();mnTeamForm(+v,ensMin().id);},
 ensTeamDel:v=>A.mnDelTeam(ensMin().id+'|'+v),
 ensEscF:v=>{S.mnesf=v;render();}
});

ensSync();
/* semente das respostas: as convocações até a data de corte já foram aceitas; as seguintes aguardam; o último encontro agendado da Noite foi recusado (Viagem) */
(()=>{
 const resp=(id,ate)=>{const L=ensEncontrosDe(id).filter(e=>e.d&&e.st==='agendado').sort(ensCmp);L.forEach(e=>{const c=ensConv(e);if(!c||e.d>ate)return;c.profs.forEach(m=>{m.st='confirmado';});if(c.apoio)c.apoio.st='confirmado';});return L;};
 const L=resp('noi','2026-11-10');const c=L.length&&ensConv(L[L.length-1]);if(c&&c.profs[0]){c.profs[0].st='recusado';c.profs[0].why='Viagem';}
 resp('at','2026-10-31');resp('man','2026-11-19');resp('jor','2026-11-30');
})();

/* ===== Antes de confirmar: cancelar turma (ENS-UC-05) ===== */
function afcTurma(t){
 const al=ensAlunosDe(t.id).filter(a=>a.sit!=='ca'),pg=al.filter(a=>a.pago&&t.valor>0),tot=pg.length*t.valor,pend=t.valor>0?al.length-pg.length:0,fila=ensFilaDe(t.id);
 const meets=ensEncontrosDe(t.id).filter(e=>e.st!=='realizado'),com=meets.filter(e=>e.d),saldo=t.valor>0?18000:0;
 const abrir=tab=>()=>A.ensGoTurma(t.id+'|'+tab);
 const outros=CAIXAS.filter(x=>x.main&&x.status!=='encerrado'&&x.ownerType==='min').map(cxOwnerName);
 afcTela({title:`Cancelar a turma ${t.n}?`,sub:`${t.cn} · ${dBR(t.ini)} a ${dBR(t.fim)}`,
  blocks:[
   {tone:'cancel',t:'Matrículas canceladas',txt:'Todos são avisados. Quem veio transferido fica trancado, sem devolução automática',n:al.length,items:al.map(a=>({t:a.n,s:t.valor>0?(a.pago?'Pago':'Pagamento pendente: a cobrança é cancelada'):'Turma gratuita',v:a.pago&&t.valor>0?ensBRL(t.valor):'',go:abrir('mat')}))},
   ...(pg.length?[{tone:'money',t:'Dinheiro a devolver',txt:'100% para quem pagou. Balcão fica pendente até ser marcado como devolvido',n:R$(tot),items:pg.map(a=>({t:a.n,s:a.forma||'',v:R$(t.valor)})),note:pend?afcPl(pend,'cobrança pendente é cancelada','cobranças pendentes são canceladas'):''}]:[]),
   {tone:'cancel',t:'Encontros futuros cancelados',txt:'Salas e escalas são liberadas e os professores saem deles',n:meets.length,items:com.map(e=>({t:e.at||'Encontro',s:dBR(e.d),go:abrir('det')}))},
   ...(fila.length?[{tone:'off',t:'Fila de espera encerrada',txt:'Quem aguardava é avisado',n:fila.length,items:fila.map(f=>({t:f.n,s:'Na fila',go:abrir('fila')}))}]:[]),
   {tone:'keep',t:'Continua',txt:'Presença, notas e certificados já emitidos; o curso no Conteúdo não muda',n:''}],
  cash:saldo?{total:cxMoney(saldo),boxes:[{n:'Caixa da turma (material vendido em sala)',v:cxMoney(saldo)}],opts:[
   {k:'wait',t:'Manter aberto para acertar depois',s:'Regra atual: o caixa fica “aguardando fechamento” até o Financeiro fechar.'},
   ...(outros.length?[{k:'move',t:'Transferir para outro caixa',s:'Entre fundos, o Financeiro precisa aprovar.',prop:true,to:outros}]:[])]}:null,
  lost:['A turma cancelada não reabre: é preciso criar outra','Matrículas e fila precisam ser refeitas','Dinheiro devolvido não é recobrado'],
  why:'Ex.: não houve número mínimo de alunos',
  ok:()=>pg.length?`Cancelar turma e devolver ${R$(tot)}`:al.length?`Cancelar turma e ${afcPl(al.length,'matrícula','matrículas')}`:'Cancelar turma',
  onOk:()=>{t.off=true;al.forEach(a=>{a.sit='ca';});S.ens.fila=S.ens.fila.filter(f=>f.turma!==t.id);S.ens.enc=S.ens.enc.filter(e=>e.turma!==t.id||e.st==='realizado');ensRe();toast(pg.length?`${t.n} cancelada · devoluções em andamento`:`${t.n} cancelada`);}});
}
