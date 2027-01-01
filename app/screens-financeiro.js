/* =========================================================
   GESTÃO AVANÇADA · Financeiro, Relatórios e Administração
   Financeiro usa o motor de lista (screens-pessoas.js); Visão geral, DRE e Informe anual são telas de leitura.
   ========================================================= */
LS_READY.push('financeiro','admin');
const FIN=(a,p,f)=>R(p,a,f);
const pg=(a,p)=>FIN(a,p,([n,s,st])=>({n,s,st,d:[['Detalhe',s],['Conta','Conta principal']]}));
const dre=(t,rows,tot)=>`<section class="stack g3"><p class="eb2">${t}</p><div class="vl">${rows.map(([l,v])=>`<div class="vr"><span class="grow">${l}</span><b>${v}</b></div>`).join('')}<div class="vr"><span class="grow"><b>Total</b></span><b class="vamt">${tot}</b></div></div></section>`;
Object.assign(LSD,{financeiro:{
 'Visão geral':{custom:()=>{const l=LSD.financeiro['Lançamentos'].rows.slice(0,5);return `<div class="vk"><div><b>R$ 48,3 mil</b><span>Saldo</span></div><div><b>R$ 6,2 mil</b><span>A pagar</span></div><div><b>R$ 9,8 mil</b><span>A receber</span></div></div>
  <section class="stack g3"><p class="eb2">Últimos lançamentos</p><div class="vl">${l.map(r=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(r.n)}</span><span class="vs">${esc(r.s)}</span></span></div>`).join('')}</div></section>`;}},
 'Caixa de entrada':{noun:'documentos',add:'Enviar documento',fields:[['n','Documento','Ex.: boleto-internet.pdf'],['s','De onde veio','Ex.: E-mail · empresas@netfacil.example']],ST:{co:['warning','Para conferir'],la:['ok','Lançado'],ig:['off','Ignorado']},acts:[['Lançar despesa','la',['co']],['Ignorar','ig',['co']]],
  rows:FIN([['print-compra-equipamento-som.jpg','WhatsApp · Marcos (Louvor)','co'],['nota-material-limpeza.pdf','Envio manual · Rafael Pereira','co'],['recibo-aluguel-salao.pdf','E-mail · contratos@imobcentral.example','co'],['comprovante-material-limpeza.pdf','E-mail · pedidos@limpabem.example','la'],['boleto-internet-setembro.pdf','E-mail · empresas@netfacil.example','la'],['foto-recibo-antigo.jpg','Envio manual · Rafael Pereira','ig']],'fe',([n,s,st])=>({n,s,st,d:[['Origem',s],['Recebido','set 2026']]}))},
 'Lançamentos':{noun:'lançamentos',add:'Novo lançamento',ST:{ok:['ok','Aprovado'],pe:['warning','Aguardando aprovação']},acts:[],
  /* FIN-P-97/98: o que o Admin lança já nasce aprovado; quem só edita, fica pendente; o Admin corrige o aprovado enquanto o mês está aberto */
  newSt:()=>can('financeiro','aprovar')?'ok':'pe',canEdit:r=>!r.lock&&(r.st==='pe'||can('financeiro','aprovar')),editLabel:r=>r.st==='ok'?'Corrigir':'Editar',noDel:r=>r.st==='ok',
  rows:[
    {id:'fl0',...{n:"Oferta missionária — Culto de quarta",s:"29 set · + R$ 1.860,00",st:'pe',d:[['Data e valor',"29 set · + R$ 1.860,00"],['Conta','Conta principal'],['Categoria',"Ofertas"],['Lançado por',"Larissa Pires"],['Competência',"Set/2026"]]}},
    {id:'fl1',...{n:"Dízimos e Ofertas — Culto Dom",s:"17 set · + R$ 12.480,00",st:'ok',d:[['Data e valor',"17 set · + R$ 12.480,00"],['Conta','Conta principal'],['Categoria',"Dízimos"],['Lançado por',"Rafael Pereira"],['Competência',"Set/2026"]]}},
    {id:'fl2',...{n:"Pagamento fornecedor gráfica",s:"15 set · − R$ 890,00",st:'ok',d:[['Data e valor',"15 set · − R$ 890,00"],['Conta','Conta principal'],['Categoria',"Comunicação"],['Lançado por',"Rafael Pereira"],['Competência',"Set/2026"]]}},
    {id:'fl3',...{n:"Aluguel do salão",s:"14 set · − R$ 3.200,00",st:'ok',d:[['Data e valor',"14 set · − R$ 3.200,00"],['Conta','Conta principal'],['Categoria',"Estrutura"],['Lançado por',"Rafael Pereira"],['Competência',"Set/2026"]]}},
    {id:'fl4',...{n:"Campanha Retiro Jovens",s:"12 set · + R$ 5.300,00",st:'ok',d:[['Data e valor',"12 set · + R$ 5.300,00"],['Conta','Conta principal'],['Categoria',"Doações"],['Lançado por',"Rafael Pereira"],['Competência',"Set/2026"]]}},
    {id:'fl5',...{n:"Material de limpeza",s:"10 set · − R$ 340,00",st:'ok',d:[['Data e valor',"10 set · − R$ 340,00"],['Conta','Conta principal'],['Categoria',"Manutenção"],['Lançado por',"Rafael Pereira"],['Competência',"Set/2026"]]}},
    {id:'fl6',...{n:"Manutenção ar-condicionado",s:"5 set · − R$ 1.200,00",st:'ok',lock:1,d:[['Data e valor',"5 set · − R$ 1.200,00"],['Conta','Conta principal'],['Categoria',"Manutenção"],['Lançado por',"Rafael Pereira"],['Competência',"Ago/2026 · mês fechado"]]}}]},
 'Contas a pagar e a receber':{noun:'contas',add:'Nova conta',ST:{pe:['info','Em aberto'],at:['danger','Atrasada'],pg:['ok','Quitada'],ca:['off','Cancelada']},acts:[['Dar baixa','pg',['pe','at']]],
  extra:r=>(r.st==='pe'||r.st==='at')&&can('financeiro','editar')?(/já (baixado|recebido)/.test((r.d.find(x=>x[0]==='Repetição ou parcela')||['',''])[1])?'<p class="vs">Conta com baixa não pode ser cancelada.</p>':`<button class="btn danger md block" data-a="finCtCan" data-v="${r.id}">Cancelar conta</button>`):'',
  rows:FIN([
    ['Energia elétrica','A pagar · Vence 28 set · R$ 640,00','at','Todo mês'],
    ['Fornecedor gráfica — banners','A pagar · Vence 30 set · R$ 890,00','pe','Não repete'],
    ['Aluguel do salão — Outubro','A pagar · Vence 5 out · R$ 3.200,00','pe','Todo mês'],
    ['Internet e telefonia','A pagar · Vence 8 out · R$ 289,00','pe','Todo mês'],
    ['Equipamentos de som','A pagar · Vence 20 set · R$ 2.400,00','at','Parcela 2 de 3 · já baixado R$ 1.000,00'],
    ['Material de limpeza','A pagar · Vence 10 set · R$ 340,00','pg','Não repete'],
    ['Conferência Missões — inscrições','A receber · Vence 9 out · R$ 4.800,00','pe','Não repete'],
    ['Aluguel do salão — Associação Esportiva Vida','A receber · Vence 25 set · R$ 1.200,00','at','Não repete · já recebido R$ 400,00'],
    ['Inscrições — Retiro de Jovens 2026','A receber · Vence 27 set · R$ 10.440,00','pg','Não repete']],'fp',([n,s,st,x])=>({n,s,st,d:[['Tipo',s.split(' · ')[0]],['Vencimento',s.split(' · ')[1].replace('Vence ','')],['Valor',s.split(' · ')[2]],['Repetição ou parcela',x]]}))},
 'Aprovações':{noun:'aprovações',noAdd:1,ro:1,ST:{pe:['warning','Pendente'],ap:['ok','Aprovada'],re:['danger','Rejeitada']},acts:[['Aprovar','ap',['pe'],'aprovar']],extra:r=>r.st==='pe'&&can('financeiro','aprovar')?`<button class="btn outline md block" data-a="finRej" data-v="${r.id}">Rejeitar</button>`:'',
  rows:FIN([['Oferta missionária — Culto de quarta','Lançamento · + R$ 1.860,00 · Larissa Pires','pe'],['Extrato Bradesco (OFX)','Importação · 18 movimentos · Rafael Pereira','pe'],['Dízimos e Ofertas — Culto Dom','Lançamento · + R$ 12.480,00 · Larissa Pires','ap']],'fa',([n,s,st])=>({n,s,st,d:[['Tipo',s.split(' · ')[0]],['Detalhe',s.split(' · ').slice(1).join(' · ')],['Quem aprova','Só o Admin do Financeiro']]}))},
 'Importar e conciliar':{noun:'movimentos do extrato',add:'Importar extrato',fields:[['n','Descrição',''],['s','Valor','']],ST:{sp:['warning','Sem par'],co:['ok','Conciliado']},acts:[['Conciliar com a sugestão','co',['sp']]],
  rows:pg([['PIX recebido · Dízimos','+ R$ 1.200,00 · sugestão: Dízimos 29 set','sp'],['Débito · Enel','− R$ 890,00 · sugestão: Conta de energia','sp'],['TED · Aluguel','− R$ 2.400,00 · sugestão: Aluguel da sala','sp'],['PIX recebido · Cafeteria','+ R$ 77,00 · conciliado com vendas de hoje','co']],'fi')},
 'Exportação contábil':{custom:()=>{const pen=LSD.financeiro['Lançamentos'].rows.filter(r=>r.st==='pe').length;
   const chk=(ok,t,s)=>`<div class="vr"><span class="ovl ${ok?'in':'out'}">${ic(ok?'check':'alert',16,2.2)}</span><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${t}</span><span class="vs">${s}</span></span></div>`;
   return `<p class="vs">Setembro de 2026</p><section class="stack g3"><p class="eb2">Antes de exportar</p><div class="vl">${chk(false,'Mês ainda aberto','Feche o mês antes de exportar, para o arquivo não mudar depois.')}${chk(!pen,pen?pen+(pen>1?' lançamentos aguardando aprovação':' lançamento aguardando aprovação'):'Nada aguardando aprovação','Só o que foi aprovado entra no pacote.')}${chk(true,'Contas usadas com código contábil','O arquivo sai pronto para importar.')}</div></section>${can('financeiro','editar')?'<button class="btn primary md block" data-a="finExp">Gerar arquivo (CSV)</button>':''}`;}},
 'Doações':{noun:'doações',add:'Nova doação',av:1,fields:[['n','Doador',''],['s','Valor e destino','']],ST:{ok:['ok','Confirmada'],es:['off','Estornada']},acts:[],rows:pg([['Carlos Mendes','R$ 350,00 · Contribuição livre','ok'],['Ana Costa','R$ 120,00 · Retiro de Jovens','ok'],['Paulo Alves','R$ 200,00 · Reforma do Templo','es']],'fd')},
 'Caixas e vendas':{noun:'caixas',add:'Novo caixa',fields:[['n','Caixa',''],['s','Responsável','']],ST:{ab:['info','Aberto'],fe:['ok','Fechado']},acts:[['Fechar caixa','fe',['ab']]],rows:pg([['Cafeteria · hoje','R$ 77,00 em vendas','ab'],['Restaurante · hoje','R$ 116,00 em vendas','ab'],['Loja · ontem','R$ 235,00 em vendas','fe']],'fv')},
 'Informe anual':{custom:()=>`<div class="vl">${[['2026','Em andamento'],['2025','Fechado'],['2024','Fechado']].map(([y,s])=>`<div class="vr"><span class="grow stack" style="gap:2px"><span class="vn">Informe ${y}</span><span class="vs">${s}</span></span>${can(S.gmod,'editar')?`<button class="btn outline sm" data-a="finPdf" data-v="${y}">Gerar PDF</button>`:''}</div>`).join('')}</div>`},
 'DRE':{custom:()=>`<p class="vs">Setembro de 2026</p>${dre('Receitas',[['Dízimos','R$ 38.400,00'],['Ofertas','R$ 12.150,00'],['Cafeteria e Restaurante','R$ 2.980,00'],['Loja','R$ 1.720,00']],'R$ 55.250,00')}${dre('Despesas',[['Pessoal','R$ 21.000,00'],['Aluguel e manutenção','R$ 6.400,00'],['Operação','R$ 4.230,00']],'R$ 31.630,00')}<div class="gnote"><b>Resultado do mês</b><span>+ R$ 23.620,00</span></div>`},
 'Fechamentos':{noun:'fechamentos',noAdd:1,ro:1,ST:{ab:['info','Aberto'],fe:['ok','Fechado']},acts:[],
  /* FIN-P-92: fechar o mês exige a revisão completa; isso fica no painel web */
  extra:r=>r.st==='ab'?'<p class="callout">Fechar o mês exige a revisão completa do fechamento e é feito no painel web.</p>':'',
  rows:pg([['Setembro de 2026','Resultado parcial · + R$ 23.620,00','ab'],['Agosto de 2026','Resultado · + R$ 19.870,00','fe'],['Julho de 2026','Resultado · + R$ 21.040,00','fe']],'ff')},
 'Contas financeiras':{noun:'contas',add:'Nova conta',fields:[['n','Nome da conta',''],['s','Banco e saldo','']],ST:{at:['ok','Ativa'],of:['off','Inativa']},acts:[['Inativar','of',['at'],'excluir'],['Reativar','at',['of'],'excluir']],noDel:r=>!/^x\d{9,}$/.test(r.id),rows:pg([['Conta principal','Banco do Brasil · R$ 41.200,00','at'],['Conta de eventos','Banco do Brasil · R$ 5.320,00','at'],['Caixa físico','Dinheiro · R$ 1.800,00','at']],'fc')},
 'Plano e centros de custo':{noun:'cadastros',add:'Novo cadastro',ST:{at:['ok','Ativo'],of:['off','Inativo']},acts:[['Inativar','of',['at'],'excluir'],['Reativar','at',['of'],'excluir']],
  rows:FIN([['Dízimos','Conta do plano · Receita · 1.01'],['Ofertas','Conta do plano · Receita · 1.02'],['Pessoal','Conta do plano · Despesa · 2.01'],['Aluguel e manutenção','Conta do plano · Despesa · 2.02'],['Geral','Centro de custo · Rafael Pereira'],['Cultos','Centro de custo · Davi Melo'],['Cafeteria','Centro de custo · Giovanna Martins'],['Eventos','Centro de custo · Ana Costa'],['Ministério Kids','Centro de custo · Camila Pereira'],['Missões','Centro de custo · Marcos Lima']],'fo',([n,s])=>({n,s,st:'at',k:s.startsWith('Centro')?'cc':'plano',d:[['Cadastro',s.split(' · ')[0]],['Detalhe',s.split(' · ').slice(1).join(' · ')]]}))},
 'Contatos':{noun:'contatos',add:'Novo contato',av:1,fields:[['n','Nome',''],['s','Tipo','']],ST:{at:['ok','Ativo']},acts:[],rows:pg([['Enel','Fornecedor · energia','at'],['Climatec','Fornecedor · manutenção','at'],['Papelaria Central','Fornecedor · material','at']],'ft')},
 'Mensagens':{noun:'mensagens',add:'Nova mensagem',fields:[['n','Assunto',''],['s','Para','']],ST:{nv:['warning','Nova'],rs:['ok','Respondida']},acts:[['Marcar como respondida','rs',['nv']]],rows:pg([['Dúvida sobre o informe','Camila Pereira','nv'],['Comprovante de doação','Paulo Alves','rs']],'fm')}

},admin:{
 'Usuários e permissões':{noun:'usuários',add:'Convidar usuário',av:1,fields:[['n','Nome',''],['s','E-mail','']],ST:{at:['ok','Ativo'],cv:['warning','Convidado'],su:['danger','Suspenso']},acts:[],sheet:'usr',rows:[]}
}});

/* ---- Estornos (FIN-ADM-08 e 09): totais por situação (Devolvido, no mês), filtros e busca; marcar como devolvido só Pendente ou Falhou ---- */
const FEST={fa:['danger','Falhou'],pe:['warning','Pendente'],an:['info','Em andamento'],de:['ok','Devolvido']};
const finEst=[['es1','Tiago Lima','Inscrição · Conferência Anual 2026',80,'fa',-2,'O provedor recusou o estorno: cartão encerrado'],['es2','Renata Dias','Cafeteria · venda no balcão em dinheiro',24,'pe',-1,'Venda de balcão: devolver pessoalmente'],['es3','Mariana Costa','Loja · pedido #A1028',118,'an',-1,''],['es4','Felipe Andrade','Curso · Teologia 2027',120,'de',-6,''],['es5','Ana Clara Lima','Inscrição · Retiro de Jovens',60,'de',-41,'']].map(([id,who,what,v,st,off,why])=>({id,who,what,v,st,off,why,back:''}));
S.est={f:'todos',q:''};
const finEstRows=()=>{const q=norm2(S.est.q),l=finEst.filter(x=>(S.est.f==='todos'||x.st===S.est.f)&&(!q||norm2(x.who+' '+x.what).includes(q)));return l.length?`<div class="vl">${l.map(x=>`<button class="vr tap" data-a="finEstOpen" data-v="${x.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(x.who)}</span><span class="vs">${esc(x.what)} · ${brl(x.v)}</span></span>${vsTag(FEST[x.st][0],FEST[x.st][1])}</button>`).join('')}</div>`:vsEmpty('Nenhum estorno','Troque o filtro ou a busca.');};
function finEstBody(){const mes=cuToday().slice(0,7),tot=k=>brl(finEst.filter(x=>x.st===k&&(k!=='de'||cuISO(x.off).slice(0,7)===mes)).reduce((a,x)=>a+x.v,0));
 return pgK([[tot('fa'),'Falhou'],[tot('pe'),'Pendente'],[tot('an'),'Em andamento'],[tot('de'),'Devolvido no mês']])+vsSearch('finEstQ','Buscar por nome ou origem',S.est.q)+vsChips('finEstF',S.est.f,[['todos','Todos'],...Object.entries(FEST).map(([k,v])=>[k,v[1]])])+`<div id="finEstL">${finEstRows()}</div>`;}
function finEstSheet(id){const x=finEst.find(y=>y.id===id),ed=can('financeiro','editar')&&(x.st==='pe'||x.st==='fa');
 sheet(`<div class="stack g5"><div class="stack g2" style="align-items:flex-start"><h3 class="t2">${esc(x.who)}</h3>${vsTag(FEST[x.st][0],FEST[x.st][1])}</div><div class="vl">${[['Origem',x.what],['Valor',brl(x.v)],['Pedido em',cuFmt(cuISO(x.off))],...(x.why?[['Observação',x.why]]:[]),...(x.back?[['Devolvido',x.back]]:[])].map(([a,v])=>`<div class="vr"><span class="vs" style="min-width:104px">${a}</span><span class="grow" style="text-align:right;overflow-wrap:anywhere">${esc(v)}</span></div>`).join('')}</div>
  <div class="stack g3">${ed?`<button class="btn primary md block" data-a="finEstDev" data-v="${id}">Marcar como devolvido</button>`:''}<button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);}
/* a mesma folha registra uma devolução feita à mão (estorno e venda cancelada): data (hoje), forma e observação opcional */
function finDevSheet(title,msg,onSave,cur,formas){const l=formas||['Dinheiro','Pix','Transferência','Maquininha'],f={forma:cur&&cur.forma||l[0]};
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${title}</h3><p class="callout">${msg}</p></div>${field({id:'fdD',label:'Data',type:'date',val:cur&&cur.date||cuToday()})}<div class="field"><label>Forma</label><div class="vchips" role="group">${l.map(n=>`<button type="button" data-fd="${n}" aria-pressed="${n===f.forma}">${n}</button>`).join('')}</div></div>${field({id:'fdO',label:'Observação (opcional)',val:cur&&cur.obs||'',max:200})}<div class="otpmsg" id="fdE" role="alert" style="min-height:0"></div><div class="stack g3"><button type="button" class="btn primary block" id="fdGo">Salvar</button><button type="button" class="tlink" data-a="closeSheet">Cancelar</button></div></div>`,sh=>{
  sh.querySelectorAll('[data-fd]').forEach(b=>b.addEventListener('click',()=>{f.forma=b.dataset.fd;sh.querySelectorAll('[data-fd]').forEach(x=>x.setAttribute('aria-pressed',x===b));}));
  $('#fdGo',sh).addEventListener('click',()=>{const date=cuVal(sh,'fdD')||cuToday();if(date>cuToday()){$('#fdE',sh).textContent='A data não pode ser futura.';return;}onSave({date,forma:f.forma,obs:cuVal(sh,'fdO')});});});}
/* ---- Contas a receber de cartão e online: agrupadas por operadora e data prevista; baixa de vários com seleção e soma, abatendo os estornos ---- */
const FCARD={pr:['info','Prevista'],cf:['warning','Confirmada pela operadora'],rc:['ok','Recebida no banco']};
const finCardG=[{id:'g1',op:'Stone',off:1,st:'cf',items:[{id:'k1',d:'Cafeteria · crédito',v:186,est:0},{id:'k2',d:'Loja · débito',v:129,est:29}]},
 {id:'g2',op:'Mercado Pago',off:3,st:'pr',items:[{id:'k3',d:'Inscrições · Conferência Anual',v:640,est:0},{id:'k4',d:'Curso · Teologia',v:120,est:120}]},
 {id:'g3',op:'Stone',off:-2,st:'rc',items:[{id:'k5',d:'Cafeteria · crédito',v:214,est:0}]}];
S.fcard={sel:[]};
const finCardItems=()=>finCardG.flatMap(g=>g.items.map(i=>({g,i})));
function finCardSheet(){const ed=can('financeiro','editar'),sel=finCardItems().filter(x=>S.fcard.sel.includes(x.i.id)),bruto=sel.reduce((a,x)=>a+x.i.v,0),est=sel.reduce((a,x)=>a+x.i.est,0);
 sheet(`<div class="stack g5"><h3 class="t2">Cartão e cobrança online</h3>${finCardG.map(g=>`<div class="stack g2"><div class="row between" style="align-items:center;gap:8px;flex-wrap:wrap"><p class="eb2">${g.op} · ${cuFmt(cuISO(g.off))} · ${brl(g.items.reduce((a,i)=>a+i.v-i.est,0))}</p>${vsTag(FCARD[g.st][0],FCARD[g.st][1])}</div><div class="vl">${g.items.map(i=>{const zero=i.est>=i.v;return `<div class="vr">${ed&&g.st!=='rc'&&!zero?`<button type="button" class="btn ${S.fcard.sel.includes(i.id)?'primary':'outline'} sm" data-a="finCardSel" data-v="${i.id}" aria-pressed="${S.fcard.sel.includes(i.id)}" aria-label="Selecionar ${esc(i.d)}">${ic('check',16,2.4)}</button>`:''}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(i.d)}</span><span class="vs">${zero?'Cancelado por estorno · original '+brl(i.v):i.est?'Original '+brl(i.v)+' · estornado '+brl(i.est)+' · saldo '+brl(i.v-i.est):brl(i.v)}</span></span></div>`;}).join('')}</div></div>`).join('')}
  ${sel.length?`<p class="callout">${sel.length} selecionado${sel.length>1?'s':''}: a receber ${brl(bruto)}${est?' − estorno '+brl(est):''} = depósito de ${brl(bruto-est)}.</p><button class="btn primary md block" data-a="finCardPay">Dar baixa nos selecionados</button>`:''}<button class="tlink" data-a="closeSheet">${sel.length?'Cancelar':'Fechar'}</button></div>`);}
/* ---- Balcão em dinheiro e Pix (FIN-UC-77; no app desde 25/12/2026): a confirmar, somado por dia, área e forma ---- */
const finBal=[{id:'b1',off:-1,area:'Cafeteria',forma:'Dinheiro',items:[['Venda 1042',24],['Venda 1043',18.5],['Venda 1044',35]]},
 {id:'b2',off:-1,area:'Cafeteria',forma:'Pix',items:[['Venda 1045',12],['Venda 1046',41]]},
 {id:'b3',off:-2,area:'Loja',forma:'Dinheiro',items:[['Venda 318',60],['Venda 319',45]]}];
const finBalTot=l=>l.reduce((a,i)=>a+i[1],0);
function finBalSheet(){sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Balcão em dinheiro e Pix</h3><p class="callout">Vendas do balcão a confirmar, somadas por dia, área e forma.</p></div>
  <div class="vl">${finBal.map(g=>`<button class="vr tap" data-a="finBalG" data-v="${g.id}"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${g.area} · ${g.forma}</span><span class="vs">${cuFmt(cuISO(g.off))} · ${g.items.length} ${g.items.length===1?'venda':'vendas'}</span></span><span class="vn">${brl(finBalTot(g.items))}</span></button>`).join('')||vsEmpty('Nada a confirmar','Todo o dinheiro e Pix do balcão já foi conferido.')}</div>
  <button class="tlink" data-a="closeSheet">Fechar</button></div>`);}
function finBalGroup(id){const g=finBal.find(x=>x.id===id);if(!g){finBalSheet();return;}const ed=can('financeiro','editar');
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">${g.area} · ${g.forma}</h3><span class="vs">${cuFmt(cuISO(g.off))} · ${brl(finBalTot(g.items))}</span></div>
  <div class="vl">${g.items.map((i,n)=>`<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${i[0]}</span><span class="vs">${brl(i[1])}</span></span>${ed?`<button class="link" data-a="finBalOne" data-v="${id}|${n}">Confirmar</button>`:''}</div>`).join('')}</div>
  <div class="stack g3">${ed?`<button class="btn primary md block" data-a="finBalAll" data-v="${id}">Confirmar o grupo</button>`:''}<button class="tlink" data-a="finBal">Voltar</button></div></div>`);}
function finBalForm(id,n){const g=finBal.find(x=>x.id===id),items=n==null?g.items.slice():[g.items[n]],tot=finBalTot(items),acc=g.forma==='Dinheiro'?'Caixa físico':'Conta principal (banco)';
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Confirmar recebimento</h3><p class="callout">${g.area} · ${g.forma} · ${items.length} ${items.length===1?'venda':'vendas'} · esperado ${brl(tot)}. Entra em ${acc}.</p></div>
  ${field({id:'fbD',label:'Data do recebimento',type:'date',val:cuToday()})}
  ${field({id:'fbV',label:'Valor recebido',val:tot.toFixed(2).replace('.',','),im:'decimal'})}
  ${field({id:'fbM',label:'Motivo (se o valor for diferente)',area:true,ph:'Ex.: troco dado a mais',max:200})}
  <div class="stack g3"><button type="button" class="btn primary block" id="fbGo">Confirmar recebimento</button><button type="button" class="tlink" data-a="finBalG" data-v="${id}">Voltar</button></div></div>`,sh=>{
  $('#fbGo',sh).addEventListener('click',()=>{const date=cuVal(sh,'fbD')||cuToday(),v=Number(cuVal(sh,'fbV').replace(/\./g,'').replace(',','.')),why=cuVal(sh,'fbM');
   if(date>cuToday()){setErr('fbD','A data não pode ser futura.');return;}
   if(!(v>0)){setErr('fbV','Informe o valor recebido.');return;}
   const dif=Math.round((v-tot)*100)/100;
   if(dif&&!why){setErr('fbM','Explique a diferença de '+brl(Math.abs(dif))+'.');return;}
   items.forEach(i=>g.items.splice(g.items.indexOf(i),1));if(!g.items.length)finBal.splice(finBal.indexOf(g),1);
   closeSheet().then(()=>{softRender();toast('success','Recebimento confirmado',(dif?(dif<0?'Quebra':'Sobra')+' de caixa de '+brl(Math.abs(dif))+'. ':'')+(can('financeiro','excluir')?brl(v):'Aguarda a aprovação do Admin.'));finBalGroup(id);});});});}
Object.assign(A,{
 finBal:()=>finBalSheet(),finBalG:id=>finBalGroup(id),finBalAll:id=>finBalForm(id,null),finBalOne:v=>{const [id,n]=v.split('|');finBalForm(id,+n);},
 finEstF:v=>{S.est.f=v;softRender();},finEstOpen:id=>finEstSheet(id),
 finEstDev:id=>{const x=finEst.find(y=>y.id===id);finDevSheet('Marcar como devolvido',esc(x.who)+' · '+brl(x.v),d=>{x.st='de';x.off=-cuDays(d.date);x.back=cuFmt(d.date)+' · '+d.forma+(d.obs?' · '+d.obs:'');closeSheet().then(()=>{softRender();toast('success','Devolução registrada',x.who);});});},
 finCard:()=>{S.fcard.sel=[];finCardSheet();},
 finCardSel:id=>{const s=S.fcard.sel;S.fcard.sel=s.includes(id)?s.filter(x=>x!==id):[...s,id];finCardSheet();},
 finCardPay:()=>{const sel=finCardItems().filter(x=>S.fcard.sel.includes(x.i.id));sel.forEach(({g,i})=>{g.items.splice(g.items.indexOf(i),1);let r=finCardG.find(y=>y.op===g.op&&y.st==='rc'&&y.off===0);if(!r){r={id:'g'+Date.now()+g.op,op:g.op,off:0,st:'rc',items:[]};finCardG.push(r);}r.items.push(i);});
  finCardG.splice(0,finCardG.length,...finCardG.filter(g=>g.items.length));S.fcard.sel=[];finCardSheet();toast('success','Baixa registrada',sel.length+(sel.length===1?' conta recebida':' contas recebidas'));}
});
phone.addEventListener('input',e=>{if(e.target.id!=='finEstQ')return;S.est.q=e.target.value;const l=$('#finEstL');if(l)l.innerHTML=finEstRows();});
LSD.financeiro['Estornos']={custom:finEstBody};

/* ---- Administração (Tiago, 08/11/2026): usuário Ativo, Convidado ou Suspenso; um papel por pessoa (ADR-0012) e nível por módulo.
 * Criar papéis e o acesso de organização ficam na web (segurança). No app, igual à web aprovada em 25/12/2026: abas Pessoas, Acesso por módulo, Acesso por função e Módulos e ministérios;
 * suspender, reativar e revogar o acesso (Administrar). Acesso dado pela organização não se revoga na igreja e ninguém revoga a si mesmo. ---- */
const ALV=['Nenhum','Ver','Editar','Admin'],AMODS=GMODS.filter(m=>m[0]!=='admin');
/* Modelo de acesso (proposta em validação, 25/12/2026): o papel é uma lista de módulos criada na organização; o nível (Ver, Editar, Admin) é da pessoa, com ajuste por módulo e módulo avulso. Administrador tem tudo */
const AROLE_MODS={Administrador:AMODS.map(m=>m[0]),Pastor:['pessoas','comunidade','ministerios','cuidado','agenda','conteudo'],Tesoureiro:['financeiro'],'Recepção':['pessoas','agenda','espacos'],'Comunicação':['agenda','conteudo','comunicacao'],'Apoio administrativo':['pessoas','agenda','espacos'],'Cantina e loja':['almox','cafe','rest','shop','social']};
const AROLES=Object.keys(AROLE_MODS),ADM_ALL='Administrador';
const admMk=(n,role,lv,adj,extra,st,last,org)=>({id:'au'+(++_admN),n,role,lv,adj,extra,st,last,org:!!org,d:[]});
let _admN=0;
const ADMU=[admMk('Carlos Andrade',ADM_ALL,3,{},{},'at','hoje',1),admMk('Rafael Pereira',ADM_ALL,3,{},{},'at','hoje'),admMk('Marcos Lima','Pastor',2,{cuidado:3},{},'at','ontem'),admMk('Giovanna Martins','Cantina e loja',2,{cafe:3},{},'at','há 3 dias'),admMk('Ana Costa','Apoio administrativo',2,{},{kids:2},'at','ontem'),admMk('Patrícia Oliveira','Recepção',2,{},{secretaria:3,financeiro:1},'at','hoje'),admMk('Davi Melo','Comunicação',1,{},{},'at','há 5 dias'),admMk('Elisa Moura','Recepção',2,{},{},'cv','nunca'),admMk('Josias Ferreira','Apoio administrativo',2,{},{zeladoria:2},'su','há 40 dias')];
const admInRole=(u,m)=>(AROLE_MODS[u.role]||[]).includes(m);
/* off = módulos do papel revogados só para esta pessoa (o papel não muda) */
const admLvOf=(u,m)=>u.role===ADM_ALL?3:admInRole(u,m)?((u.off||{})[m]&&!u.extra[m]?0:u.adj[m]||u.extra[m]||u.lv):(u.extra[m]||0);
const admSetLv=(u,m,v)=>{if(!admInRole(u,m)){if(v)u.extra[m]=v;else delete u.extra[m];return;}if(u.off)delete u.off[m];delete u.extra[m];if(!v||v===u.lv)delete u.adj[m];else u.adj[m]=v;};
const admSrc=(u,m)=>u.role===ADM_ALL?'do papel':!admInRole(u,m)?'fora do papel':admLvOf(u,m)!==u.lv?'ajustado':'do papel';
const admSync=()=>ADMU.forEach(u=>{const k=AMODS.filter(m=>admLvOf(u,m[0])>0).length;u.s=u.role+(u.role===ADM_ALL?' · todos os módulos':' · '+ALV[u.lv]+' · '+k+(k===1?' módulo':' módulos'))+' · último acesso '+u.last;u.d=[['Papel',u.role],['Último acesso',u.last]];});
admSync();LSD.admin['Usuários e permissões'].rows=ADMU;
LSD.admin['Usuários e permissões'].newFlow=()=>admNewSheet();
Object.defineProperty(GPEND,'admin',{configurable:true,enumerable:true,get:()=>[['Convites de acesso pendentes',ADMU.filter(u=>u.st==='cv').length]].filter(x=>x[1]>0)});
S.am={uid:'',tab:'pessoas',f:'todos',rv:new Set()};
const admMe=n=>!!S.user&&n===S.user.name;
const admCanRv=u=>can('admin','aprovar')&&!u.org&&!admMe(u.n);
const admCan=u=>can('admin','editar')&&!u.org&&u.st!=='su';
const admLvlRows=u=>AMODS.filter(m=>admLvOf(u,m[0])>0).map(m=>{const l=admLvOf(u,m[0]),ed=admCan(u)&&u.role!==ADM_ALL,src=admSrc(u,m[0]);return `<div class="vr"><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${m[1]}</span><span class="vs">${src}</span></span>${ed&&src==='fora do papel'?`<button class="link" data-a="admDrop" data-v="${u.id}|${m[0]}" aria-label="Tirar ${m[1]}">Tirar</button>`:''}${ed?`<button class="vlv l${l}" data-a="admLvl" data-v="${u.id}|${m[0]}">${ALV[l]}</button>`:vsTag('info',ALV[l])}</div>`;}).join('');
function admBody(u){const ed=admCan(u),adm=u.role===ADM_ALL,rest=AMODS.filter(m=>!admLvOf(u,m[0]));
 return `${u.org?'<p class="callout">Acesso dado na organização: aqui é só consulta.</p>':''}<div class="field"><label>Papel</label>${vsChips('admRole',u.role,AROLES.map(x=>[x,x]))}</div>
 ${adm?'<p class="vs">Tudo, inclusive Usuários e Parâmetros.</p>':`<div class="field"><label>Nível</label>${vsChips('admBase',String(u.lv),[['1','Ver'],['2','Editar'],['3','Admin']])}</div>`}
 <div class="stack g2"><p class="eb2">Módulos</p><div class="vl vsel">${admLvlRows(u)}</div>${ed&&!adm&&rest.length?`<button class="tlink" data-a="admMore" data-v="${u.id}">Adicionar módulo fora do papel</button>`:''}<p class="vs">Os papéis são criados na organização, pela web.</p></div>`;}
function admPaint(u){admSync();const b=$('#admBody');if(!b)return;b.innerHTML=admBody(u);if(!admCan(u))$$('[data-a=admRole],[data-a=admBase]',b).forEach(x=>{x.disabled=true;});}
const ADM_CAND=[['Camila Torres','camila@exemplo.com'],['Felipe Moraes','felipe@exemplo.com'],['Paula Mendes','']];
function admNewSheet(){S.am.nv={role:'Recepção',lv:'1',who:''};
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Adicionar usuário</h3><p class="callout">Vale só nesta igreja.</p></div>
  <div class="field"><label>Membro da igreja</label>${fndBox('adPick','Buscar pelo nome')}<div id="adPick" class="vl">${ADM_CAND.filter(([n])=>!ADMU.some(u=>u.n===n)).map(([n,e])=>`<div data-q="${esc(n)}"><button type="button" class="vr tap" data-a="admNvWho" data-v="${esc(n)}" aria-pressed="false" ${e?'':'disabled'}>${pavM(n,'ceu')}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(n)}</span><span class="vs">${e?'Vai receber convite por e-mail':'Sem e-mail: complete no cadastro do membro'}</span></span><span class="vs adm-on"></span></button></div>`).join('')}</div></div>
  <div class="field"><label>Papel</label>${vsChips('admNvRole',S.am.nv.role,AROLES.map(x=>[x,x]))}</div><div class="field"><label>Nível</label>${vsChips('admNvLv',S.am.nv.lv,[['1','Ver'],['2','Editar'],['3','Admin']])}</div>
  <div class="otpmsg" id="adEr" role="alert" style="min-height:0"></div><div class="stack g3"><button type="button" class="btn primary block" id="adGo">Adicionar usuário</button><button type="button" class="tlink" data-a="closeSheet">Cancelar</button></div></div>`,sh=>$('#adGo',sh).addEventListener('click',()=>{const n=S.am.nv.who;
  if(!n){$('#adEr',sh).textContent='Escolha o membro.';return;}
  S.am.rv.delete(n);ADMU.unshift(admMk(n,S.am.nv.role,+S.am.nv.lv,{},{},'cv','nunca'));admSync();closeSheet().then(()=>{softRender();toast('success','Convite enviado',n);});}));}
function admUserSheet(id){const u=ADMU.find(x=>x.id===id),adm=can('admin','aprovar'),b=[];
 if(adm&&u.role!==ADM_ALL&&u.st==='at')b.push(`<button class="btn outline md block" data-a="admSusp" data-v="${id}">Suspender acesso</button>`);
 if(adm&&u.st==='su')b.push(`<button class="btn primary md block" data-a="admReat" data-v="${id}">Reativar acesso</button>`);
 if(admCanRv(u))b.push(`<button class="btn danger md block" data-a="admRevoke" data-v="${id}">Revogar acesso nesta igreja</button>`);
 sheet(`<div class="stack g5"><div class="row g3" style="align-items:center">${pavM(u.n,'ceu','lg')}<div class="grow stack" style="gap:4px;align-items:flex-start"><h3 class="t2">${esc(u.n)}</h3>${vsTag({at:'ok',cv:'warning',su:'danger'}[u.st],{at:'Ativo',cv:'Convidado',su:'Suspenso'}[u.st])}</div></div>
 <p class="vs">Último acesso: ${u.last}</p><div class="stack g5" id="admBody"></div>
 <div class="stack g3">${b.join('')}<button class="tlink" data-a="closeSheet">Fechar</button></div></div>`);S.am.uid=u.id;admPaint(u);}
const admU=()=>ADMU.find(x=>x.id===S.am.uid);
function admAccSheet(){const m=gMod(S.gmod);
 sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Quem tem acesso a ${m[1]}</h3><p class="callout">Toque no nível para mudar. Administrador sempre tem tudo.</p></div><div class="vl vsel" id="admAccM">${ADMU.filter(u=>u.st!=='su').map(u=>{const l=admLvOf(u,m[0]);return `<div class="vr">${pavM(u.n,'ceu')}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(u.n)}</span><span class="vs">${u.role}${l&&u.role!==ADM_ALL?' · '+admSrc(u,m[0]):''}</span></span>${admCan(u)&&u.role!==ADM_ALL?`<button class="vlv l${l}" data-a="admLvlM" data-v="${u.id}">${ALV[l]}</button>`:vsTag(l?'info':'off',ALV[l])}</div>`;}).join('')}</div><button class="btn outline md block" data-a="closeSheet">Fechar</button></div>`);}
Object.assign(A,{
 admSusp:id=>{const u=ADMU.find(x=>x.id===id);vsConfirm('Suspender o acesso de '+esc(u.n.split(' ')[0])+'?',esc(u.n)+' deixa de entrar no sistema agora. Dá para reativar depois.','Suspender',()=>{u.st='su';admSync();closeSheet().then(()=>{softRender();toast('info','Acesso suspenso',u.n);});});},
 admReat:id=>{const u=ADMU.find(x=>x.id===id);u.st='at';admSync();closeSheet().then(()=>{softRender();toast('success','Acesso reativado',u.n);});},
 admRole:r=>{const u=admU();u.role=r;u.adj={};u.extra={};u.off={};admPaint(u);},
 admBase:v=>{const u=admU();u.lv=+v;u.adj={};admPaint(u);},
 admLvl:v=>{const [id,m]=v.split('|'),u=ADMU.find(x=>x.id===id);admSetLv(u,m,admLvOf(u,m)%3+1);admPaint(u);},
 admDrop:v=>{const [id,m]=v.split('|'),u=ADMU.find(x=>x.id===id);delete u.extra[m];admPaint(u);},
 admMore:id=>{const u=ADMU.find(x=>x.id===id);sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Adicionar módulo</h3><p class="callout">${esc(u.n)} · entra no nível ${ALV[u.lv]}.</p></div><div class="vl">${AMODS.filter(m=>!admLvOf(u,m[0])).map(m=>`<button class="vr tap" data-a="admAddMod" data-v="${id}|${m[0]}"><span class="grow vn">${m[1]}</span><span class="vs">Adicionar</span></button>`).join('')}</div><button class="tlink" data-a="lsOpen" data-v="${id}">Voltar</button></div>`);},
 admAddMod:v=>{const [id,m]=v.split('|'),u=ADMU.find(x=>x.id===id);admSetLv(u,m,u.lv);admSync();admUserSheet(id);},
 admNvWho:v=>{S.am.nv.who=v;$$('.sheet [data-a=admNvWho]').forEach(b=>{const on=b.dataset.v===v;b.setAttribute('aria-pressed',on);$('.adm-on',b).textContent=on?'Escolhido':'';});},
 admNvRole:v=>{S.am.nv.role=v;$$('.sheet [data-a=admNvRole]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));},
 admNvLv:v=>{S.am.nv.lv=v;$$('.sheet [data-a=admNvLv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));},
 admLvlM:id=>{const m=S.gmod,u=ADMU.find(x=>x.id===id),r=admInRole(u,m);admSetLv(u,m,r?admLvOf(u,m)%3+1:(admLvOf(u,m)+1)%4);admSync();admAccSheet();},
 gAcc:()=>admAccSheet(),finExp:()=>toast('success','Arquivo gerado','Os lançamentos aprovados do mês foram enviados para o seu e-mail.'),finPdf:y=>toast('success','Informe '+y+' gerado','O PDF foi enviado para o seu e-mail.')
});

/* ---------- Usuários: as quatro abas, no lugar da lista comum ---------- */
const admStT={at:['ok','Ativo'],cv:['warning','Convidado'],su:['danger','Suspenso']};
const admRow=(n,sub,tag,id)=>`<${id?`button class="vr tap" data-a="lsOpen" data-v="${id}"`:'div class="vr"'}>${pavM(n,'ceu')}<span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${esc(n)}</span><span class="vs">${esc(sub)}</span></span>${tag||''}</${id?'button':'div'}>`;
const admActs=b=>b?`<div class="adm-acts">${b}</div>`:'';
const admNone=(t,s)=>`<div class="vr"><span class="grow stack" style="gap:2px"><span class="vn">${t}</span>${s?`<span class="vs">${s}</span>`:''}</span></div>`;

function admTabPeople(){const f=S.am.f,n=k=>ADMU.filter(u=>k==='todos'||u.st===k).length,l=ADMU.filter(u=>f==='todos'||u.st===f);
 return `${pgHead(ADMU.length+' pessoas',vsAdd('admin','lsNew','Adicionar usuário'))}${fndBox('admPpl','Buscar nome ou papel')}${vsChips('admF',f,[['todos','Todos',n('todos')],['at','Ativos',n('at')],['cv','Convidados',n('cv')],['su','Suspensos',n('su')]])}
 <section id="admPpl">${l.length?`<div class="vl">${l.map(u=>`<div class="adm-p" data-q="${esc(u.n+' '+u.role)}">${admRow(u.n,u.role+(u.role===ADM_ALL?'':' · '+ALV[u.lv])+(u.org?' · da organização':''),u.st==='at'?'':vsTag(admStT[u.st][0],admStT[u.st][1]),u.id)}${admActs(admCanRv(u)?`<button class="btn outline sm" data-a="admRevoke" data-v="${u.id}">Revogar acesso</button>`:'')}</div>`).join('')}</div>`:vsEmpty('Ninguém por aqui','Mude o filtro.')}</section>`;}

/* por módulo: administradores têm tudo e aparecem uma vez só, no alto */
const ADM_SALES=['cafe','rest','shop','social'];
const admByFn=m=>{if(!ADM_SALES.includes(m))return null;const x=ADM_MODMIN.find(y=>y[0]===m),mn=x&&CM_MINS.find(r=>r.n===x[2]&&r.st==='at');return mn&&mn.lead?ADMU.find(u=>u.n===mn.lead&&u.role!==ADM_ALL):null;};
function admTabMods(){const adm=ADMU.filter(u=>u.role===ADM_ALL),rest=ADMU.filter(u=>u.role!==ADM_ALL);
 return `<div class="stack g2"><p class="eb2">Administradores têm todos os módulos</p><div class="adm-chips">${adm.map(u=>`<button type="button" class="adm-chip" data-a="lsOpen" data-v="${u.id}">${pavM(u.n,'ceu')}<span>${esc(u.n)}</span></button>`).join('')||'<span class="vs">Ninguém.</span>'}</div></div>
 ${AMODS.map(m=>{const fn=admByFn(m[0]),l=rest.filter(u=>admLvOf(u,m[0])>0||u===fn);
  return `<section class="stack g2"><p class="eb2">${m[1]}</p><div class="vl">${l.length?l.map(u=>{const own=admLvOf(u,m[0]),lv=u===fn?'Admin · por função':ALV[own],note=u.org?' · vem da organização':!own?' · para tirar, remova a função':'';
   return `<div class="adm-p">${admRow(u.n,lv+note,'',u.id)}${admActs(own&&admCanRv(u)?`<button class="btn outline sm" data-a="admRvMod" data-v="${u.id}|${m[0]}" aria-label="Revogar ${m[1]} de ${esc(u.n)}">Revogar</button>`:'')}</div>`;}).join(''):admNone('Só os administradores')}</div></section>`;}).join('')}`;}

/* por função: o que a pessoa faz porque lidera uma casa, um ministério ou uma turma */
function admFuncRows(){const R=(n,f,o,rm,w='')=>({n,f,o,rm,w}),alone=(l,q)=>l.length>1?'':' '+q+' fica sem líder até você escolher outro.';
 const offMin=m=>()=>{m.lead='';m.ppl.forEach(p=>{if(p.role==='Líder')p.role='Membro';});};
 const mins=CM_MINS.filter(m=>m.st==='at'),sales=ADM_MODMIN.filter(x=>ADM_SALES.includes(x[0]));
 const kids=SCL.filter(s=>s.min==='Infantil'&&s.st!=='ca').flatMap(s=>s.dates).filter(d=>d.date>=cuToday()).flatMap(d=>d.blocks);
 return [...CM_CASAS.filter(c=>c.st==='at').flatMap(c=>c.leaders.map(n=>R(n,'Líder de casa',c.n,()=>{c.leaders=c.leaders.filter(x=>x!==n);c.ppl.forEach(p=>{if(p.n===n)p.role=p.n===c.host?'Anfitrião':'Participante';});},alone(c.leaders,'A casa')))),
  ...CM_REDES.filter(r=>r.st==='at'&&r.sup).map(r=>R(r.sup,'Supervisor de rede de casas',r.n,()=>{r.sup='';},' A rede fica sem supervisor até você escolher outro.')),
  ...mins.filter(m=>m.lead).map(m=>{const s=sales.filter(x=>x[2]===m.n).map(x=>x[1]).join(' e ');return R(m.lead,'Líder de ministério','Ministério de '+m.n,offMin(m),(s?' Deixa também de ser Admin de '+s+'.':'')+' O ministério fica sem líder até você escolher outro.');}),
  ...mins.filter(m=>CM_TIMES[m.id.slice(2)]).flatMap(m=>m.times.filter(t=>t[1]).map(t=>R(t[1],'Líder de time',t[0]+' · Ministério de '+m.n,()=>{t[1]='';},' O time fica sem líder até você escolher outro.'))),
  ...egTurmas.filter(t=>!egClosed(t)).flatMap(t=>{const fut=()=>t.enc.filter(e=>!e.date||e.date>=cuToday());return [...new Set(fut().flatMap(e=>e.prof))].map(n=>R(n,'Professor',t.n,()=>{fut().forEach(e=>{e.prof=e.prof.filter(x=>x!==n);});},' Sai dos próximos encontros; os que já aconteceram continuam como estão.'));}),
  ...[...new Set(CU_DISC.map(r=>r.disc).filter(Boolean))].map(n=>{const q=CU_DISC.filter(r=>r.disc===n).length;return R(n,'Discipulador',q===1?'1 discípulo':q+' discípulos',()=>{CU_DISC.forEach(r=>{if(r.disc===n)r.disc='';});},' Os discípulos ficam sem discipulador até você escolher outro.');}),
  ...ITG.filter(g=>g.resp).map(g=>R(g.resp,'Responsável pela integração','Integração '+g.n,()=>{g.resp='';},' A integração fica sem responsável.')),
  ...sales.flatMap(x=>mins.filter(m=>m.n===x[2]&&m.lead).map(m=>R(m.lead,'Admin de '+x[1],'Líder do Ministério de '+m.n,offMin(m),' Esse acesso vem de liderar o ministério: a pessoa deixa também de ser líder do Ministério de '+m.n+'.'))),
  ...[...new Set(kids.flatMap(b=>b.ppl).filter(p=>p.ps!=='re').map(p=>p.n))].map(n=>R(n,'Voluntário do Kids escalado','Kids · nos dias da escala',()=>{kids.forEach(b=>{b.ppl=b.ppl.filter(p=>p.n!==n);});},' Sai das próximas datas da escala do Kids.'))];}
const admFnLocked=n=>admMe(n)||ADMU.some(u=>u.n===n&&(u.org||u.role===ADM_ALL));
function admTabFunc(){const l=admFuncRows(),ed=can('admin','aprovar');S.am.fn=l;
 return `<p class="callout"><b>Remover</b> tira a função só naquela unidade. <b>Revogar acesso</b> tira o acesso da pessoa; o nome continua nas fichas. A função nasce onde a pessoa é designada e não dá acesso ao módulo, com uma exceção: o líder do ministério responsável por um grupo de vendas é Admin daquele módulo.</p>${fndBox('admFn','Buscar nome, função ou lugar')}
 <section id="admFn">${l.length?`<div class="vl">${l.map((x,i)=>{const rv=S.am.rv.has(x.n);return `<div class="adm-p" data-q="${esc(x.n+' '+x.f+' '+x.o)}">${admRow(x.n,x.f+' · '+x.o+(rv?' · acesso revogado':''))}${admActs(ed?`<button class="btn outline sm" data-a="admFnRm" data-v="${i}">Remover</button>${rv||admFnLocked(x.n)?'':`<button class="btn outline sm" data-a="admFnRv" data-v="${i}">Revogar acesso</button>`}`:'')}</div>`;}).join('')}</div>`:vsEmpty('Nenhuma função','Ninguém lidera nada nesta igreja.')}</section>`;}

/* Módulos e ministérios: módulo sem ministério não é usado; escolher o ministério não dá acesso a ninguém */
const ADM_MODMIN=[['pessoas','Integração','Integração'],['cuidado','Cuidado','Novos Começos'],['kids','Kids','Infantil'],['ensino','Ensino','Voluntariado'],['agenda','Agenda','Eventos'],['espacos','Espaços','Zeladoria'],['shop','Loja','Eventos'],['social','Mercado Social','Social'],['almox','Almoxarifado','Zeladoria'],['cafe','Cafeteria','Cafeteria'],['rest','Restaurante','Cozinha'],['conteudo','Conteúdo','Mídia'],['comunicacao','Comunicação','Mídia'],['financeiro','Financeiro','Secretariado'],['secretaria','Secretaria','Secretariado']];
const admWho=m=>ADMU.filter(u=>admLvOf(u,m)>0).length;
function admTabMin(){const ed=can('admin','aprovar');
 return `<p class="callout"><b>Cada módulo pertence a um ministério; sem ministério, o módulo não é usado.</b> Nos grupos de venda (Loja, Cafeteria, Restaurante e Mercado Social), o líder do ministério escolhido é Admin do módulo; nos demais, escolher o ministério não dá acesso a ninguém.</p>
 <section><div class="vl">${ADM_MODMIN.map(([m,t,min])=>{const q=admWho(m);return `<${ed?`button class="vr tap" data-a="admMin" data-v="${m}"`:'div class="vr"'}><span class="grow stack" style="gap:2px;min-width:0"><span class="vn">${t}</span><span class="vs">${q} ${q===1?'pessoa':'pessoas'} com acesso</span></span><span class="adm-min">${esc(min)}</span>${ed?ic('chevR',16,2):''}</${ed?'button':'div'}>`;}).join('')}</div></section>`;}

function admUsersBody(){const t=S.am.tab,lead={pessoas:'Quem usa o painel em '+esc(S.church.name)+'. Os papéis são criados pela organização.',modulos:'Quem tem acesso a cada módulo nesta igreja.',func:'O que a pessoa faz porque lidera uma casa, um ministério ou uma turma.',mods:'Qual ministério responde por cada módulo nesta igreja.'}[t];
 return `<div class="utabs ul" role="tablist">${[['pessoas','Pessoas'],['modulos','Acesso por módulo'],['func','Acesso por função'],['mods','Módulos e ministérios']].map(([k,l])=>`<button type="button" role="tab" aria-selected="${t===k}" data-a="admTab" data-v="${k}">${l}</button>`).join('')}</div>
 <p class="vs">${lead}</p>${t==='modulos'?admTabMods():t==='func'?admTabFunc():t==='mods'?admTabMin():admTabPeople()}`;}
LSD.admin['Usuários e permissões'].custom=admUsersBody;

/* revogar sempre pede o motivo */
const admWhy=(title,callout,btn,done,fn)=>reasonSheet({title,callout,ph:'Ex.: a pessoa deixou a função na igreja',btn,who:'a equipe',done,run:async why=>{fn(why);admSync();await closeSheet();softRender();}});
const admDrop1=u=>{ADMU.splice(ADMU.indexOf(u),1);};
Object.assign(A,{
 admTab:v=>{S.am.tab=v;softRender();},admF:v=>{S.am.f=v;softRender();},
 admRevoke:id=>{const u=ADMU.find(x=>x.id===id);if(!u||!admCanRv(u))return;
  admWhy('Revogar o acesso de '+esc(u.n.split(' ')[0])+'?','Sai o acesso em '+esc(S.church.name)+'. A pessoa continua como membro.','Revogar acesso','Revogado',why=>{u.why=why;admDrop1(u);toast('success','Acesso revogado',u.n);});},
 admRvMod:v=>{const [id,m]=v.split('|'),u=ADMU.find(x=>x.id===id),t=gMod(m)[1];if(!u||!admCanRv(u))return;
  admWhy('Revogar '+t+' de '+esc(u.n.split(' ')[0])+'?','Tira só este módulo, nesta igreja. O papel e os outros módulos continuam.','Revogar','Revogado',why=>{u.why=why;delete u.adj[m];delete u.extra[m];if(admInRole(u,m))(u.off||(u.off={}))[m]=true;toast('success',t+': acesso revogado',u.n);});},
 admFnRm:i=>{const x=S.am.fn[+i];if(!x)return;vsConfirm('Remover '+esc(x.n)+' de '+esc(x.f)+'?',esc(x.o)+'.'+esc(x.w),'Remover',()=>{x.rm();closeSheet().then(()=>{softRender();toast('success','Função removida',x.n);});});},
 admFnRv:i=>{const x=S.am.fn[+i];if(!x||admFnLocked(x.n))return;const q=S.am.fn.filter(y=>y.n===x.n).length;
  admWhy('Revogar o acesso de '+esc(x.n)+'?','Retira o acesso e '+(q===1?'a função':'as '+q+' funções')+'. A pessoa continua como membro, e o nome continua nas fichas marcado como acesso revogado.','Revogar acesso','Revogado',()=>{S.am.rv.add(x.n);const u=ADMU.find(y=>y.n===x.n);if(u)admDrop1(u);toast('success','Acesso revogado',x.n);});},
 admMin:m=>{const x=ADM_MODMIN.find(y=>y[0]===m);
  sheet(`<div class="stack g5"><div class="stack g2"><h3 class="t2">Ministério de ${x[1]}</h3><p class="callout">Hoje: ${esc(x[2])}.</p></div><div class="vl vsel">${CM_MINS.filter(r=>r.st==='at').map(r=>`<button class="vr tap" data-a="admMinGo" data-v="${m}|${r.id}"><span class="grow vn">${esc(r.n)}</span>${r.n===x[2]?ic('check',16,2.4):''}</button>`).join('')}</div><button class="tlink" data-a="closeSheet">Cancelar</button></div>`);},
 admMinGo:v=>{const [m,id]=v.split('|'),x=ADM_MODMIN.find(y=>y[0]===m),r=CM_MINS.find(y=>y.id===id),was=x[2];x[2]=r.n;
  if(!ADM_MODMIN.some(y=>y[2]===was))delete CMO_MOD[was];if(!CMO_MOD[r.n])CMO_MOD[r.n]=x[1];
  closeSheet().then(()=>{softRender();toast('success',x[1]+': ministério trocado',r.n);});}
});
