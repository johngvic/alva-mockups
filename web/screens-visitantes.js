/* ================= Visitantes na Casa e nos Projetos sociais (01/01/2027) =================
 * Cadastro mínimo de quem não é membro, em memória, usado pela aba Participantes da casa (screens-casas.js) e pelos alunos
 * dos Projetos sociais (screens-projetos.js). Menor só entra com responsável (membro, só ligado, ou visitante).
 * O visitante já cadastrado (ou com conta no app) só é achado pelo telefone ou e-mail exato: não há lista de todos.
 * A família fica guardada no visitante (mesma ideia de Membros: pessoa + parentesco). Todos os nomes começam com "pso". */
const PSO_VIS=[];
let _pso=0;
const psoId=p=>p+(++_pso);
const PSO_REL=['Cônjuge','Filho(a)','Pai/Mãe','Irmão(ã)','Outro'];
const PSO_REL_VOLTA={'Cônjuge':'Cônjuge','Filho(a)':'Pai/Mãe','Pai/Mãe':'Filho(a)','Irmão(ã)':'Irmão(ã)','Outro':'Outro'};
const PSO_RESP=['Mãe','Pai','Avó ou avô','Tio ou tia','Outro responsável'];
function psoVisNovo(o){const id=psoId('pv'),v=Object.assign({id,n:'',nasc:'',ph:'',em:'',tone:TONES[_pso%6],fam:[],resp:null,app:false},o);PSO_VIS.push(v);return v;}
const psoVisBy=id=>PSO_VIS.find(v=>v.id===id);
const psoEhVis=id=>String(id).startsWith('pv');
const psoPes=id=>psoEhVis(id)?psoVisBy(id):byId(id);
const psoIdade=p=>p&&p.nasc?age(p.nasc):null;
const psoMenor=p=>{const a=psoIdade(p);return a!=null&&a<18;};
const psoDig=s=>String(s||'').replace(/\D/g,'');
const psoAchar=q=>{const e=String(q||'').trim().toLowerCase(),d=psoDig(q);if(!e)return null;return PSO_VIS.find(v=>(v.em&&v.em.toLowerCase()===e)||(d.length>=10&&psoDig(v.ph)===d))||null;};
const psoPri=p=>p.n.split(' ')[0];
const psoRespTxt=r=>{const p=r&&psoPes(r.ref);return p?`${p.n} (${r.rel.toLowerCase()})${p.ph?' · '+p.ph:''}`:'';};
const psoFamTxt=v=>(v.fam||[]).map(f=>{const p=psoPes(f[0]);return p?`${psoPri(p)} (${f[1].toLowerCase()})`:'';}).filter(Boolean).join(', ');
/* rel = o que b é de a; a volta é gravada quando b também é visitante (o cadastro de membro não muda) */
function psoLigar(a,b,rel){if(a===b)return;const put=(x,y,r)=>{const v=psoVisBy(x);if(v&&!v.fam.some(f=>f[0]===y))v.fam.push([y,r]);};put(a,b,rel);put(b,a,PSO_REL_VOLTA[rel]);}
/* quantos visitantes estiveram no encontro, para a lista de encontros da casa (a contagem de membros continua à parte) */
const psoVisNoEnc=m=>{const n=Object.keys(m.pres||{}).filter(k=>psoEhVis(k)&&m.pres[k]).length;return n?n+(n===1?' visitante':' visitantes'):'';};
const psoRe=top=>{const y=window.scrollY;render();window.scrollTo(0,top?0:y);};
const psoCntTxt=(m,v)=>`<b>${m}</b> ${m===1?'membro':'membros'} e <b>${v}</b> ${v===1?'visitante':'visitantes'}`;

/* ---------- janela de adicionar (casa e projeto): membro ou visitante; visitante menor (e, no projeto, qualquer menor) pede o responsável ----------
 * o = { title, sub, comMembro, fora:[ids que já estão na lista], foraMsg, projeto (ou null), onSave({ref,resp,aut,alg,turma,faixa,grau}) } */
function psoPessoaDlg(o){
 const P=o.projeto||null,membros=MEMBERS.filter(m=>m.st==='integrado'),adultos=membros.filter(m=>!psoMenor(m)),cand=membros.filter(m=>!o.fora.includes(m.id));
 const yn=(name,opts)=>`<div class="yn" role="radiogroup">${opts.map((x,i)=>`<label><input type="radio" name="${name}" value="${x[0]}" ${i?'':'checked'}><span>${x[1]}</span></label>`).join('')}</div>`;
 const fd=(l,body,wide,hint)=>`<label class="fld${wide?' wide':''}"><span class="fl">${l}</span>${body}${hint?`<span class="hint">${hint}</span>`:''}<span class="err"></span></label>`;
 const sel=(name,opts)=>`<span class="selw"><select name="${name}">${opts.map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</select>${ic('updown',14)}</span>`;
 const inp=(name,type,extra)=>`<input name="${name}" type="${type||'text'}" autocomplete="off" ${extra||''}>`;
 const busca=name=>`<div class="fld wide"><span class="fl">Já tem cadastro ou usa o app? <small>opcional</small></span><div class="row2" style="flex-wrap:nowrap"><input name="${name}" autocomplete="off" placeholder="Telefone ou e-mail completo" style="flex:1;min-width:0"><button type="button" class="btn sec" data-psob="${name}">${ic('search',15)}Buscar</button></div><span class="hint" data-psoh="${name}">Só encontra pelo telefone ou e-mail exato.</span></div>`;
 const grid='display:grid;grid-template-columns:1fr 1fr;gap:14px;grid-column:1/-1';
 openDlg(`${dlgHead(o.title,o.sub)}<form class="fgrid" id="psoF" novalidate style="grid-template-columns:1fr 1fr">
  ${o.comMembro?`<div class="fld wide"><span class="fl">Quem é</span>${yn('tipo',[['m','Membro'],['v','Visitante']])}</div>`:''}
  ${o.comMembro?`<div data-psos="m" style="${grid}">${fd('Membro',sel('mid',[['','Escolha o membro…'],...cand.map(m=>[m.id,m.n])]),1)}</div>`:''}
  <div data-psos="v" style="${grid}">${busca('q')}
   ${fd('Nome completo',inp('n'),1)}${fd('Nascimento',inp('nasc','date','max="'+NOWD+'"'))}${fd('Telefone',inp('ph','tel','placeholder="(11) 90000-0000"'))}${fd('E-mail <small>opcional</small>',inp('em','email'),1)}</div>
  <div data-psos="menor" style="${grid}" hidden><p class="fsec wide">${ic('users',15)}Responsável (obrigatório para menor)</p>
   <div class="fld wide">${yn('rtipo',[['m','Membro'],['v','Visitante']])}</div>
   <div data-psos="rm" style="${grid}">${fd('Membro responsável',sel('rmid',[['','Escolha o membro…'],...adultos.map(m=>[m.id,m.n])]),1,'Só liga o cadastro que já existe.')}</div>
   <div data-psos="rv" style="${grid}" hidden>${busca('rq')}${fd('Nome do responsável',inp('rn'),1)}${fd('Telefone',inp('rph','tel','placeholder="(11) 90000-0000"'))}${fd('E-mail <small>opcional</small>',inp('rem','email'))}</div>
   ${fd('Parentesco',sel('rel',PSO_RESP.map(x=>[x,x])),1)}
   ${P?`${fd('Alergia <small>opcional</small>',inp('alg','text','placeholder="Ex.: dipirona" maxlength="120"'),1)}<div class="fld wide"><label class="tog"><input type="checkbox" name="aut"><span class="sw"></span><span><b>Responsável autorizou a participação</b><small>Obrigatório para menor.</small></span></label><span class="err"></span></div>`:''}</div>
  ${P?`<p class="fsec wide">${ic('award',15)}No projeto</p>${fd('Turma',sel('turma',[['','Escolha a turma…'],...P.turmas.map(t=>[t.id,t.n+' · '+psoFaixaIdade(t)])]),1,'A turma é a faixa de idade.')}
   ${P.grad&&P.faixas.length?fd('Faixa',sel('faixa',P.faixas.map(x=>[x.n,x.n])))+fd('Grau',sel('grau',psoGraus(P,P.faixas[0].n))):''}`:''}
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div></form>`,'lg');
 const f=$('#psoF'),E=f.elements,show=(k,on)=>{const el=f.querySelector(`[data-psos="${k}"]`);if(el){el.hidden=!on;el.style.display=on?'grid':'none';}};
 const found={q:null,rq:null};
 const tipo=()=>o.comMembro?E.tipo.value:'v';
 const nascDe=()=>tipo()==='m'?((E.mid.value&&byId(E.mid.value))||{}).nasc||'':E.nasc.value;
 const menorAgora=()=>!!nascDe()&&age(nascDe())<18&&!(!P&&tipo()==='m');
 const sync=()=>{const t=tipo();show('m',t==='m');show('v',t==='v');const mn=menorAgora();show('menor',mn);show('rm',E.rtipo.value==='m');show('rv',E.rtipo.value==='v');};
 const turmaAuto=()=>{if(!P)return;const n=nascDe();if(!n)return;const a=age(n),t=P.turmas.find(x=>psoCabe(x,a));E.turma.value=t?t.id:'';const fl=E.turma.closest('.fld');fl.classList.toggle('bad',!t);fl.querySelector('.err').textContent=t?'':`Não há turma para ${a} anos. Crie a turma na aba Turmas.`;};
 const achar=name=>{const v=psoAchar(E[name].value),h=f.querySelector(`[data-psoh="${name}"]`),pre=name==='q'?'':'r';found[name]=v;
  if(!v){h.textContent=E[name].value.trim()?'Nenhum visitante com esse telefone ou e-mail. Preencha os dados abaixo.':'Digite o telefone ou o e-mail completo.';return;}
  h.textContent=`Encontrado: ${v.n}${v.app?' · tem conta no app':''}.`;E[pre+'n'].value=v.n;E[pre+'ph'].value=v.ph;E[pre+'em'].value=v.em;if(!pre)E.nasc.value=v.nasc;sync();turmaAuto();};
 f.addEventListener('click',e=>{const b=e.target.closest('[data-psob]');if(b)achar(b.dataset.psob);});
 f.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.name==='q'||e.target.name==='rq')){e.preventDefault();achar(e.target.name);}});
 f.addEventListener('input',e=>{e.target.closest('.fld')?.classList.remove('bad');if(['n','ph','em'].includes(e.target.name))found.q=null;if(['rn','rph','rem'].includes(e.target.name))found.rq=null;if(e.target.name==='nasc'){sync();turmaAuto();}});
 f.addEventListener('change',e=>{const n=e.target.name;
  if(n==='mid'){const m=byId(E.mid.value),fam=m&&(m.fam||[]).find(x=>['Mãe','Pai'].includes(x[1]));if(fam){E.rmid.value=fam[0];E.rel.value=fam[1];}}
  if(['tipo','rtipo','mid','nasc'].includes(n))sync();
  if(['tipo','mid','nasc'].includes(n))turmaAuto();
  if(n==='faixa')E.grau.innerHTML=psoGraus(P,E.faixa.value).map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('');});
 f.addEventListener('submit',e=>{e.preventDefault();sxClr(f);
  const t=tipo(),val=n=>E[n].value.trim(),mn=menorAgora();let ref='',v=null;
  if(t==='m'){if(!E.mid.value)return sxErr(f,'mid','Escolha o membro');ref=E.mid.value;}
  else{if(!val('n'))return sxErr(f,'n','Informe o nome');if(!E.nasc.value)return sxErr(f,'nasc','Informe o nascimento');
   if(!mn&&!val('ph')&&!val('em'))return sxErr(f,'ph','Informe o telefone ou o e-mail');
   const same=psoAchar(val('em'))||psoAchar(val('ph'));v=found.q||(same&&norm(same.n)===norm(val('n'))?same:null)||PSO_VIS.find(x=>x.nasc===E.nasc.value&&norm(x.n)===norm(val('n')))||null;ref=v?v.id:'';}
  if(ref&&o.fora.includes(ref))return sxErr(f,t==='m'?'mid':'n',o.foraMsg);
  let resp=null;
  if(mn){if(E.rtipo.value==='m'){if(!E.rmid.value)return sxErr(f,'rmid','Escolha o responsável');resp={ref:E.rmid.value,rel:E.rel.value};}
    else{if(!val('rn'))return sxErr(f,'rn','Informe o nome do responsável');if(!val('rph')&&!val('rem'))return sxErr(f,'rph','Informe o telefone ou o e-mail');}
    if(P&&!E.aut.checked){const fl=E.aut.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent='Sem a autorização do responsável, o menor não entra';return;}}
  if(P){if(!E.turma.value)return sxErr(f,'turma','Escolha a turma');const tu=P.turmas.find(x=>x.id===E.turma.value),a=age(nascDe());if(!psoCabe(tu,a))return sxErr(f,'turma',`${a} anos não cabe em ${tu.n} (${psoFaixaIdade(tu)})`);}
  if(mn&&!resp){const same=psoAchar(val('rem'))||psoAchar(val('rph')),g=found.rq||(same&&norm(same.n)===norm(val('rn'))?same:null)||psoVisNovo({n:val('rn'),ph:val('rph'),em:val('rem')});resp={ref:g.id,rel:E.rel.value};}
  if(t==='v'){const d={n:val('n'),nasc:E.nasc.value,ph:val('ph'),em:val('em')};if(v)Object.keys(d).forEach(k=>{if(d[k])v[k]=d[k];});else{v=psoVisNovo(d);ref=v.id;}
   if(resp){v.resp=resp;psoLigar(v.id,resp.ref,['Mãe','Pai'].includes(resp.rel)?'Pai/Mãe':'Outro');}}
  closeDlg();o.onSave({ref,resp,aut:!!(P&&mn),alg:P&&mn?val('alg'):'',turma:P?E.turma.value:'',faixa:P&&E.faixa?E.faixa.value:'',grau:P&&E.grau?+E.grau.value:0});});
 sync();
}

/* ligar família: a partir de um visitante da casa; os candidatos são os outros visitantes da mesma casa e os membros (sem lista geral de visitantes) */
function psoFamDlg(id,vizinhos,done){
 const v=psoVisBy(id),ja=v.fam.map(f=>f[0]),cand=[...vizinhos.filter(x=>x!==id).map(x=>[x,psoVisBy(x).n+' · visitante']),...MEMBERS.filter(m=>m.st==='integrado').map(m=>[m.id,m.n+' · membro'])].filter(x=>!ja.includes(x[0]));
 sxDlg('Ligar família','Quem faz parte da família de '+esc(psoPri(v))+'?',sxF('Pessoa',sxSel('p',[['','Escolha a pessoa…'],...cand],''),'Visitantes desta casa ou membros da igreja.')+sxF('É o quê de '+esc(psoPri(v)),sxSel('r',PSO_REL,'Cônjuge')),sxOk('Salvar'));
 const f=$('#sxF');f.onsubmit=e=>{e.preventDefault();sxClr(f);if(!f.p.value)return sxErr(f,'p','Escolha a pessoa');psoLigar(id,f.p.value,f.r.value);closeDlg();done();toast('Família ligada');};
}

/* ---------- exemplos: quem já usa o app (achável por telefone ou e-mail) e os visitantes da Casa Norte ---------- */
(()=>{
 const F={'Pedro Almeida':['(11) 98111-2040','1988-04-02'],'Gabriel Lima':['(11) 97322-5518','1995-09-18'],'Bianca Santos':['(11) 99605-7781','1991-01-27'],'João Nunes':['(11) 98240-3306','1979-11-05']};
 ID_VISITORS.filter(x=>F[x.n]).forEach(x=>psoVisNovo({n:x.n,em:x.e,ph:F[x.n][0],nasc:F[x.n][1],app:true}));
 const s=psoVisNovo({n:'Sérgio Matos',ph:'(11) 98705-1122',nasc:'1986-02-10'}),j=psoVisNovo({n:'Joana Matos',ph:'(11) 98705-3344',em:'joana.matos@exemplo.com',nasc:'1988-07-22'}),d=psoVisNovo({n:'Davi Matos',nasc:'2018-03-05',resp:null});
 d.resp={ref:j.id,rel:'Mãe'};psoLigar(j.id,s.id,'Cônjuge');psoLigar(d.id,j.id,'Pai/Mãe');psoLigar(d.id,s.id,'Pai/Mãe');
 const g=PSO_VIS.find(v=>v.n==='Gabriel Lima'),c=CASAS[0];
 c.vis=[[s,'ago/2026'],[j,'ago/2026'],[d,'ago/2026'],[g,'set/2026']].map(([p,since])=>({ref:p.id,since}));
 c.meets.filter(m=>m.done).slice(0,3).forEach((m,i)=>{c.vis.forEach((x,k)=>{m.pres[x.ref]=(i+k)%3!==2;});});
})();
