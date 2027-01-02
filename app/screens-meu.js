/* ---------- Integrante de time (S-TIME) e Início por função (S-INI) ----------
   O integrante de time não tem área de Gestão: continua nas telas de membro e vê o bloco "Para hoje" no Início.
   Exemplo no protótipo: Entrar como "Gabriel Souza · integrante de time". No uso normal nada muda. */
function timOn(){return S.role==='membro'&&S.user.name==='Gabriel Souza';}
function timHome(){if(!timOn())return '';
 const inv=S.escalas.filter(x=>x.st==='pendente').length+S.discs.filter(x=>x.st==='pendente').length+invPend();
 /* [pendência, quantidade, ação, destino]; sem tela no acesso da pessoa, o item não abre nada */
 const l=[['Convites esperando a sua resposta',inv,'goPending',''],['Suas tarefas de ministério atrasadas',1,'sub','tarefas'],['Suas tarefas de evento',1,'sub','tarefas'],['Item recusado em reserva sua',1,'',''],['Empréstimos seus atrasados',MYLOANS.filter(lnLate).length,'sub','meusEmp']].filter(x=>x[1]);
 const row=([t,n,a,v])=>{const b=`<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${t}</span></span><span class="gcount">${n}</span>`;return a?`<button class="vr tap" data-a="${a}" data-v="${v}">${b}</button>`:`<div class="vr">${b}</div>`;};
 return `<div class="pad" style="margin:-6px 0 20px"><section class="stack g3"><p class="eb2">Para hoje</p><div class="vl">${l.map(row).join('')}</div></section></div>`;}
/* Gestão: pendências novas de quem lidera ministério (a presença do time é do líder de time e só existe no app) */
GPEND.ministerios=[['Pedidos para servir',2],['Recusas sem substituto',2],['Blocos a preencher',3],['Lançamentos devolvidos no caixa',1],['Presença do time por marcar',1]];
Object.assign(PEND_SEC,{'Pedidos para servir':'Ministérios','Recusas sem substituto':'Ministérios','Blocos a preencher':'Ministérios','Lançamentos devolvidos no caixa':'Ministérios'});
