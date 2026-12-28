/* ================= Cardápios, comandas e aparelhos do Alva Totem e do Alva PDV (28/12/2026) =================
   Página própria, usada por Cafeteria, Restaurante, Loja e Mercado Social (como a de Cupons). Comandas só em Cafeteria e Restaurante.
   O produto continua sendo cadastrado em Itens; o cardápio só monta com ele. "Acabou" é do produto e vale na hora em todos os canais.
   Aqui também moram a janela "Opções de venda" (tamanhos, grupos de adicionais, combo em etapas, peso, foto, onde imprime) e o "Acabou" de um toque, usados pelas telas de Itens.
   O cadastro do aparelho continua em Administração › Equipamentos; aqui ficam os ajustes de uso, todos numa janela só (cardápio, portas, categorias, identificação, impressoras). Tudo mocado. */
const CDP_CH=[['totem','Totem'],['caixa','Caixa'],['celular','Celular (QR)'],['painel','Painel na TV']];
const CDP_DAYS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const CDP_NOW='2026-09-30 17:45',CDP_BY='Rafael Pereira';
const cdpBrl=c=>(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const cdpCents=v=>+(String(v).replace(/\D/g,''))||0;
const cdpWhen=s=>`${dBR(s.slice(0,10))} às ${s.slice(11,16)}`;
const cdpPl=(n,um,v)=>`${n} ${n===1?um:v}`;
const cdpItem=(k,id)=>foodItem(k,id);
const cdpByName=(k,n)=>FOOD_STORES[k].items.find(i=>i.name===n);
const cdpThumb=(k,i,s=38)=>i.photo?`<img class="fd-ph" src="${i.photo}" alt="" style="--s:${s}px">`:kTile(foodCatK(foodCat(k,i.cat)),s);

/* ---------- cardápios: dados de exemplo ---------- */
let _cdpSeq=10;
const CDP_ICONS=['coffee','croissant','sandwich','cupSoda','utensils','cake','cookie','iceCream','soup','droplet','box'];
const CDP_CATX={'Cafés':['coffee','Quentinhos, feitos na hora'],'Salgados':['croissant','Assados e fritos do dia'],'Lanches':['sandwich','Para matar a fome'],'Bebidas':['cupSoda','Geladas'],'Por quilo':['utensils','Pese na balança'],'Para acompanhar':['cookie','Combina com o café'],'Livros':['box','Para ler em casa']};
const cdpCat=(id,n,items)=>({id,n,icon:(CDP_CATX[n]||['box'])[0],desc:(CDP_CATX[n]||['',''])[1],photo:'',items});
const cdpIdle=()=>({title:'Toque para começar',text:'Peça aqui e pague sem fila',photo:'',secs:60});
const cdpCatPic=(c,s=18)=>c.photo?`<img class="fd-ph" src="${c.photo}" alt="" style="--s:${s+14}px">`:ic(c.icon||'box',s);
function cdpMake(k,id,n,ch,days,from,to,cats,pub){
 const m={id,n,ch,days,allDay:!from,from:from||'07:00',to:to||'21:00',hist:[],pub:null,
  cats:cats.map(([cn,names],ci)=>cdpCat(id+'c'+ci,cn,names.map(x=>cdpByName(k,x)).filter(Boolean).map(i=>({id:i.id,pr:{}})))),banner:{on:k==='cafe',text:k==='cafe'?'Combo lanche e refri por R$ 24,00':''},idle:cdpIdle()};
 if(pub){m.pub={at:pub,by:CDP_BY,v:3,snap:cdpSnap(k,m)};
  m.hist=[{v:3,at:pub,by:CDP_BY,changes:['Preço conferido nos produtos do cardápio'],dev:'Todos os aparelhos que usam receberam'},{v:2,at:'2026-09-14 09:20',by:'Camila Sousa',changes:['Ordem das categorias mudou','Fotos novas nos produtos'],dev:'Todos os aparelhos que usam receberam'},{v:1,at:'2026-09-01 18:02',by:CDP_BY,changes:['Primeira publicação'],dev:'Todos os aparelhos que usam receberam'}];}
 return m;}
/* ---------- preço e retrato do que é publicado ---------- */
const cdpKeys=i=>i.sizes&&i.sizes.length?i.sizes.map(s=>s.n):[''];
const cdpBase=(i,key)=>{const s=key&&(i.sizes||[]).find(x=>x.n===key);return s?s.price:i.price;};
const cdpPrice=(i,line,key,ch)=>{const p=(line.pr||{})[key]||{};return p[ch]??p.menu??cdpBase(i,key);};
const cdpHours=m=>{const d=m.days.length===7?'Todos os dias':m.days.length?m.days.slice().sort().map(x=>CDP_DAYS[x]).join(', '):'Nenhum dia';return `${d}, ${m.allDay?'o dia todo':`${m.from} às ${m.to}`}`;};
function cdpSnap(k,m){return {n:m.n,ch:CDP_CH.map(c=>c[0]).filter(c=>m.ch.includes(c)),h:cdpHours(m),banner:{...m.banner},idle:{...m.idle},cats:m.cats.map(c=>({id:c.id,n:c.n,look:[c.icon,c.desc,c.photo],items:c.items.map(l=>{const i=cdpItem(k,l.id);if(!i)return null;return {id:l.id,n:i.name,p:cdpKeys(i).map(key=>[key,cdpPrice(i,l,key,'menu'),...CDP_CH.map(c=>cdpPrice(i,l,key,c[0]))])};}).filter(Boolean)}))};}
const cdpDirty=(k,m)=>!m.pub||JSON.stringify(cdpSnap(k,m))!==JSON.stringify(m.pub.snap);
const cdpCount=m=>m.cats.reduce((n,c)=>n+c.items.length,0);
function cdpDiff(k,m){
 if(!m.pub)return [`Primeira publicação: ${cdpPl(cdpCount(m),'produto','produtos')} em ${cdpPl(m.cats.length,'categoria','categorias')}`];
 const a=m.pub.snap,b=cdpSnap(k,m),out=[],chn=x=>x.map(c=>CDP_CH.find(y=>y[0]===c)[1]).join(', ')||'nenhum';
 if(a.n!==b.n)out.push(`Nome: de “${a.n}” para “${b.n}”`);
 if(a.h!==b.h)out.push(`Horário: ${b.h}`);
 if(JSON.stringify(a.ch)!==JSON.stringify(b.ch))out.push(`Onde aparece: ${chn(b.ch)}`);
 if(JSON.stringify(a.banner)!==JSON.stringify(b.banner))out.push(b.banner.on?`Banner do totem: “${b.banner.text}”`:'Banner do totem desligado');
 if(JSON.stringify(a.idle)!==JSON.stringify(b.idle))out.push('Tela de descanso do totem mudou');
 b.cats.forEach(c=>{const o=a.cats.find(x=>x.id===c.id);if(o&&JSON.stringify(o.look)!==JSON.stringify(c.look))out.push(`Categoria ${c.n}: ícone, foto ou texto mudou`);if(!o){out.push(`Categoria nova: ${c.n} (${cdpPl(c.items.length,'produto','produtos')})`);return;}
  if(o.n!==c.n)out.push(`Categoria renomeada: ${o.n} para ${c.n}`);
  c.items.forEach(it=>{const x=o.items.find(y=>y.id===it.id);if(!x)out.push(`Entrou em ${c.n}: ${it.n}`);else if(JSON.stringify(x.p)!==JSON.stringify(it.p))out.push(`Preço mudou: ${it.n}`);else if(x.n!==it.n)out.push(`Nome mudou: ${x.n} para ${it.n}`);});
  o.items.filter(x=>!c.items.some(y=>y.id===x.id)).forEach(x=>out.push(`Saiu de ${c.n}: ${x.n}`));
  const same=l=>l.items.map(y=>y.id).filter(id=>o.items.some(y=>y.id===id)&&c.items.some(y=>y.id===id)).join();if(same(o)!==same(c))out.push(`Ordem dos produtos mudou em ${c.n}`);});
 a.cats.filter(c=>!b.cats.some(x=>x.id===c.id)).forEach(c=>out.push(`Categoria removida: ${c.n}`));
 const ord=l=>l.cats.map(c=>c.id).filter(id=>a.cats.some(c=>c.id===id)&&b.cats.some(c=>c.id===id)).join();if(ord(a)!==ord(b))out.push('Ordem das categorias mudou');
 return out;}
const CDP_ALL=[0,1,2,3,4,5,6];
const MENUS={
 cafe:[cdpMake('cafe','cm1','Cardápio do dia',['totem','caixa','celular','painel'],CDP_ALL.slice(),'07:00','21:00',[['Cafés',['Café coado','Cappuccino']],['Salgados',['Pão de queijo','Coxinha']],['Lanches',['X-salada','Combo lanche e refri']],['Bebidas',['Suco natural','Refrigerante lata','Água']],['Por quilo',['Bolo no quilo']]],'2026-09-27 18:10'),
  cdpMake('cafe','cm2','Manhã de domingo',['totem','celular'],[0],'07:00','10:30',[['Cafés',['Café coado','Cappuccino']],['Para acompanhar',['Pão de queijo','Suco natural']]])],
 rest:[cdpMake('rest','rm1','Almoço de fim de semana',['totem','caixa','painel'],[0,6],'11:30','15:00',[['Por quilo',['Comida no quilo']],['Bebidas',['Suco natural','Refrigerante lata','Água']]],'2026-09-26 16:40')],
 shop:[cdpMake('shop','lm1','Loja',['totem','caixa','celular'],CDP_ALL.slice(),'','',[['Livros',['Livro devocional','Bíblia de estudo']],['Camisetas',['Camiseta']],['Canecas e acessórios',['Caneca','Boné Alva']]],'2026-09-20 12:00')],
 social:[cdpMake('social','sm1','Balcão do mercado',['caixa','painel'],CDP_ALL.slice(),'','',FOOD_STORES.social.cats.map(c=>[c.name,FOOD_STORES.social.items.filter(i=>i.cat===c.id).map(i=>i.name)]).filter(c=>c[1].length),'2026-09-22 09:30')]
};
const cdpMenu=(k,id)=>MENUS[k].find(m=>m.id===id);

/* ---------- aparelhos: qual cardápio cada um usa ---------- */
const CDP_DEV={};
const cdpDevices=k=>[...FQPDV.filter(p=>p.mod===k&&!p.off).map(p=>({id:p.id,n:p.n,tipo:'Caixa',x:p})),...FQTOT.filter(t=>t.mod===k&&!t.off).map(t=>({id:t.id,n:t.n,tipo:'Totem',x:t}))];
const cdpExtern=d=>d.tipo==='Totem'&&d.x.prov!=='Alva Totem';
function cdpDevOf(k,id){if(!CDP_DEV[id]){const m=MENUS[k].find(x=>x.pub),food=k==='cafe'||k==='rest';CDP_DEV[id]={menu:m?m.id:'',v:m?m.pub.v:0,paused:false,
 cfg:{doors:{pedir:true,comanda:food,balanca:false},hide:[],askName:true,askCpf:true,eatTake:food,images:true,barcode:true,askWeight:true,startComanda:false,initial:'',
  printers:{cliente:'Impressora do aparelho',cozinha:food?'Cozinha · Elgin i9':'Não imprimir',expedicao:food?'Balcão · Epson TM-T20':'Não imprimir'}}};}return CDP_DEV[id];}
const CDP_PRINTERS=['Impressora do aparelho','Cozinha · Elgin i9','Balcão · Epson TM-T20','Não imprimir'];
const CDP_PRINT=[['cliente','Via do cliente'],['cozinha','Cozinha'],['expedicao','Expedição (retirada)']];
function cdpDevState(d){const x=d.x,s=CDP_DEV[d.id]||{};
 if(cdpExtern(d))return ['Outro provedor','off'];
 if(d.tipo==='Caixa'&&!x.inst)return ['Sem computador','off'];
 if(!x.inst||x.inst.on===false)return ['Sem contato','warn'];
 if(s.paused)return ['Pausado','off'];
 if(x.inst.paper)return ['Sem papel','bad'];
 return ['Funcionando','ok'];}
function cdpDevVer(k,d){if(cdpExtern(d))return `Cardápio do ${d.x.prov||'provedor'}${d.x.card?' · '+d.x.card:''}`;const s=cdpDevOf(k,d.id),m=cdpMenu(k,s.menu);if(!m)return 'Nenhum cardápio';if(!m.pub)return 'Ainda não publicado';return s.v===m.pub.v?`Atualizado · versão ${s.v}`:s.v?`Aguardando a versão ${m.pub.v}`:`Aguardando a primeira versão`;}
/* usado por Administração › Equipamentos */
function cdpDevTxt(kind,x){const k=x.mod;if(!MENUS[k])return '';const d={id:x.id,tipo:kind,x};if(cdpExtern(d))return x.card||'';const m=cdpMenu(k,cdpDevOf(k,x.id).menu);return m?m.n:'Nenhum cardápio';}
const cdpDevPill=(kind,x)=>{const [l,t]=cdpDevState({id:x.id,tipo:kind,x});return foodPill(l,t);};
/* vendas de exemplo ligadas a um aparelho (relatórios do PDV e do totem) */
(()=>{const seq={};
 ['cafe','rest'].forEach(k=>{const cod=k==='cafe'?'PDV-CAF-01':'PDV-REST-01';FOOD_SALES.filter(s=>s.store===k&&!s.app&&!s.totemNo).forEach((s,i)=>{if(i%3!==0)s.pdv=cod;});});
 FOOD_SALES.forEach(s=>{if(s.totemNo){const T=FQTOT.filter(t=>t.mod===s.store);if(T.length){seq[s.store]=(seq[s.store]||0)+1;s.dev=T[seq[s.store]%T.length].id;}}else if(s.pdv){const p=FQPDV.find(x=>x.cod===s.pdv);if(p)s.dev=p.id;}});
})();
const cdpDevById=id=>FQPDV.find(x=>x.id===id)||FQTOT.find(x=>x.id===id);
/* dados de exemplo dos relatórios: fechamentos do caixa, pedidos não concluídos no totem e pesagens */
const CDP_CLOSE={},CDP_ABAND={},CDP_PESA={};
['cafe','rest','shop','social'].forEach((k,ki)=>{
 const P=FQPDV.filter(p=>p.mod===k&&p.inst),T=FQTOT.filter(t=>t.mod===k&&t.prov==='Alva Totem');
 const days=[...new Set(FOOD_SALES.filter(s=>s.store===k&&s.date>='2026-07-01').map(s=>s.date))].sort().reverse().filter((d,i)=>i%2===0).slice(0,24);
 CDP_CLOSE[k]=P.length?days.map((d,i)=>{const open=10000,cash=FOOD_SALES.filter(s=>s.store===k&&s.date===d&&s.method==='Dinheiro'&&s.status==='completed').reduce((n,s)=>n+s.total,0),sup=i%7===3?3000:0,san=cash>=4000&&i%3===0?Math.floor(cash/2000)*1000:0,exp=open+cash+sup-san,dif=i%9===4?-500:i%11===7?200:0;
  return {d,pdv:P[i%P.length].cod,who:['Rafael Pereira','Camila Sousa','Lucas Mendes'][(i+ki)%3],open,cash,sup,san,exp,count:exp+dif,dif,why:dif<0?'Troco dado a mais':dif>0?'Cliente não quis o troco':''};}):[];
 CDP_ABAND[k]=T.length?days.slice(0,18).map((d,i)=>({d,t:`${12+i%8}:${String(7+(i*13)%50).padStart(2,'0')}`,tot:T[0].n,step:['Conferir o pedido','Pagar','Cardápio','Pagar','Ler a comanda'][i%5],why:['Parado sem resposta','Cartão recusado','Cancelado pelo cliente','Pix não chegou no tempo','Comanda já paga'][i%5],n:1+i%3,v:(1+i%3)*(i%2?800:1150)})):[];
 const w=FOOD_STORES[k].items.find(i=>i.weight),dev=[...P,...T];
 CDP_PESA[k]=w&&dev.length?days.slice(0,20).map((d,i)=>{const g=180+(i*67)%520;return {d,t:`${11+i%9}:${String(10+(i*7)%45).padStart(2,'0')}`,dev:dev[i%dev.length].n,item:w.name,g,kg:w.price,v:Math.round(g*w.price/1000),dest:i%4===1?'Pago no totem':`Comanda ${String((k==='rest'?101:1)+(i*3)%30).padStart(3,'0')}`};}):[];
});

/* ---------- menu ---------- */
['cafe','rest','shop','social'].forEach(k=>{const grp=NAV.find(g=>g[1].some(i=>i[0]===k));if(!grp)return;const m=grp[1].find(i=>i[0]===k);
 if(m&&!m[3].some(x=>x[0]===k+'-cardapios')){const at=m[3].findIndex(x=>x[0]===k+'-cats'),add=[[k+'-cardapios','Cardápios']];if(k==='cafe'||k==='rest')add.push([k+'-comandas','Comandas']);m[3].splice(at<0?m[3].length:at+1,0,...add);}});
Object.assign(S,{cdpId:null,cdpTab:'list',cdpT:'montar',cdpCh:'totem',cdpScr:'menu',cdpCatSel:0,cdpPrev:'',cdpStep:0,coNum:null,coTab:'open',coT:'cons'});

/* ---------- lista de cardápios, aparelhos e esgotados ---------- */
const cdpOuts=k=>FOOD_STORES[k].items.filter(i=>i.active&&!i.weight&&(i.soldOut||i.stock<=0)||i.active&&i.weight&&i.soldOut);
const cdpStPill=(k,m)=>!m.pub?foodPill('Rascunho','off'):cdpDirty(k,m)?foodPill('Há mudanças por publicar','warn'):foodPill('Publicado','ok');
const cdpUsing=(k,m)=>cdpDevices(k).filter(d=>!cdpExtern(d)&&cdpDevOf(k,d.id).menu===m.id);
function cdpPage(k){
 if(S.cdpId&&cdpMenu(k,S.cdpId))return cdpDetail(k,cdpMenu(k,S.cdpId));
 const L=MENUS[k],D=cdpDevices(k),outs=cdpOuts(k),bad=D.filter(d=>['warn','bad'].includes(cdpDevState(d)[1])).length;
 return foodHead(k,'Cardápios','O que aparece no totem, no caixa, no celular e na TV',`${rpBtn(k,'aparelho','Relatórios de venda')}<button class="btn pri" data-a="cdpNew" data-v="${k}">${ic('plus',15,2.2)}Novo cardápio</button>`)
 +foodKpis([['Cardápios',L.length,`${L.filter(m=>m.pub).length} publicados`],['Por publicar',L.filter(m=>cdpDirty(k,m)).length,'rascunhos e mudanças',L.some(m=>cdpDirty(k,m))?'var(--st-sol)':''],['Aparelhos',D.length,bad?`${bad} pedindo atenção`:'nenhum pedindo atenção',bad?'var(--st-sol)':''],['Esgotados agora',outs.length,'em todos os canais',outs.length?'var(--st-rec)':'']])
 +sxSeg('cdpTab',[['list','Cardápios',L.length],['dev','Aparelhos',D.length],['out','Esgotados',outs.length]],S.cdpTab)
 +(S.cdpTab==='dev'?cdpDevTab(k):S.cdpTab==='out'?cdpOutTab(k):cdpListTab(k));}
function cdpListTab(k){return `<div class="ax-kg rise" style="--d:3">${MENUS[k].map(m=>{const use=cdpUsing(k,m).length,ph=m.cats.flatMap(c=>c.items).map(l=>cdpItem(k,l.id)).filter(Boolean).slice(0,5);
  return `<button type="button" class="card cdp-card" data-a="cdpOpen" data-v="${m.id}"><span class="cdp-ch">${cdpStPill(k,m)}</span><b class="cdp-cn">${esc(m.n)}</b><span class="cdp-sub">${ic('clock',13)}${cdpHours(m)}</span><span class="cdp-tags">${CDP_CH.filter(c=>m.ch.includes(c[0])).map(c=>`<span class="pill">${c[1]}</span>`).join('')}</span><span class="cdp-phs">${ph.map(i=>cdpThumb(k,i,34)).join('')}</span><span class="cdp-sub">${cdpPl(cdpCount(m),'produto','produtos')} em ${cdpPl(m.cats.length,'categoria','categorias')} · ${use?cdpPl(use,'aparelho usa','aparelhos usam'):'nenhum aparelho usa'}</span></button>`;}).join('')}
  <button class="cm-badd" data-a="cdpNew" data-v="${k}" style="min-height:190px"><span>${ic('plus',20,2)}</span><b>Novo cardápio</b><small>Em branco ou copiando outro</small></button></div>`;}
function cdpDevTab(k){const D=cdpDevices(k),hasTot=k!=='social';
 return `<section class="card mtab rise" style="--d:3">${D.length?`<div class="trow cdp-dv thead"><span>Aparelho</span><span>Cardápio</span><span>Atualização</span><span>Estado</span><span></span></div>${D.map(d=>{const ext=cdpExtern(d),s=ext?null:cdpDevOf(k,d.id),m=s&&cdpMenu(k,s.menu),[l,t]=cdpDevState(d),x=d.x;
   return `<div class="trow cdp-dv"><span class="hn"><b>${esc(d.n)}</b><span>${d.tipo} · ${ic(d.tipo==='Totem'?'phone':'monitor',11)} ${esc(d.tipo==='Totem'?x.term:x.cod)}</span></span><span class="cdp-c">${ext?'<span class="soft">Do provedor</span>':m?`<b>${esc(m.n)}</b>`:'<span class="soft">Nenhum</span>'}</span><span class="cdp-c">${esc(cdpDevVer(k,d))}${x.inst&&x.inst.visto?`<small>último contato ${cdpWhen(x.inst.visto)}</small>`:''}</span><span class="ts">${foodPill(l,t)}</span><span class="cdp-act">${ext?`<button class="btn sec sm" data-a="cdpEquip" data-v="t">Ver cadastro</button>`:`<button class="btn sec sm" data-a="cdpDevMenu" data-v="${k}|${d.id}">${ic('sliders',13)}Ajustes</button>${d.tipo==='Totem'?`<button class="btn sec sm" data-a="cdpPause" data-v="${k}|${d.id}">${s.paused?'Retomar':'Pausar'}</button>`:''}<button class="ibtn sm" data-a="cdpTest" data-v="${esc(d.n)}" aria-label="Teste de impressão" title="Teste de impressão">${ic('printer',15)}</button>`}</span></div>`;}).join('')}`:foodEmpty('Nenhum aparelho neste módulo.')}
  <div class="tfoot"><span>${cdpPl(D.length,'aparelho','aparelhos')}</span><button class="lnk" data-a="cdpEquip" data-v="${hasTot?'t':'p'}">Cadastrar em Equipamentos ${ic('arrowR',13)}</button></div></section>
 <section class="card cdp-qr rise" style="--d:4"><span class="ax-kt" style="--k:#2f7de1;--s:40px">${ic('phone',18)}</span><span class="dkt"><b>Cardápio no celular e na TV</b><span>O QR tem endereço fixo: publicar o cardápio não obriga a reimprimir.</span></span><button class="btn sec" data-a="cdpQr" data-v="${k}">Ver o QR</button></section>`;}
function cdpOutTab(k){const L=cdpOuts(k);
 return `<section class="card mtab rise" style="--d:3"><div class="tbar"><span class="fl" style="flex:1">Marcar aqui, no caixa ou na cozinha vale na hora no totem, no caixa, no celular e na TV. Não precisa publicar.</span><button class="btn pri sm" data-a="cdpOutPick" data-v="${k}">${ic('plus',14,2.2)}Marcar que acabou</button></div>
  ${L.length?`<div class="trow cdp-out thead"><span>Produto</span><span>Por quê</span><span>Volta</span><span></span></div>${L.map(i=>`<div class="trow cdp-out"><span class="tn">${cdpThumb(k,i)}<span class="hn"><b>${esc(i.name)}</b><span>${esc(foodCat(k,i.cat).name)}</span></span></span><span class="cdp-c">${i.soldOut?`Marcado como acabou<small>${esc(i.soldOut.by)} · ${i.soldOut.at}</small>`:`Sem estoque<small>saldo ${i.stock}</small>`}</span><span class="cdp-c">${i.soldOut?`${esc(i.soldOut.back)}<button type="button" class="lnk" data-a="cdpBack" data-v="${k}|${i.id}">Mudar</button>`:'Quando entrar estoque'}</span><span class="cdp-act">${i.soldOut?`<button class="btn sec sm" data-a="foodOut" data-v="${k}|${i.id}">Voltou a ter</button>`:`<button class="btn sec sm" data-a="foodGo" data-v="${k}|items">Ver em Itens</button>`}</span></div>`).join('')}`:'<div class="mempty"><p>Nada esgotado.</p><span>Todos os produtos ativos estão disponíveis.</span></div>'}</section>`;}

/* ---------- ficha do cardápio ---------- */
function cdpDetail(k,m){const dirty=cdpDirty(k,m),use=cdpUsing(k,m),T=S.cdpT;
 const head=joHead(null,`<span class="soft">${esc(FOOD_STORES[k].name)}</span>${ic('chevR',13,2)}<button class="lnk back" data-a="cdpBack">Cardápios</button>${ic('chevR',13,2)}<span>${esc(m.n)}</span>`,esc(m.n),
  `${cdpHours(m)} · ${m.pub?`publicado em ${cdpWhen(m.pub.at)} por ${esc(m.pub.by)}`:'nunca publicado'}`,
  [[cdpCount(m),'Produtos'],[m.cats.length,'Categorias'],[m.ch.length,'Canais'],[use.length,'Aparelhos']],
  [['montar','Montagem','cdpT'],['quando','Horários e canais','cdpT'],['ver','Ver antes','cdpT'],['hist','Publicações','cdpT',m.hist.length]],T,cdpStPill(k,m),
  `<button class="btn sec" data-a="cdpRename" data-v="${k}">${ic('pen',14)}Renomear</button>${m.pub?'':`<button class="btn sec" data-a="cdpDel" data-v="${k}">${ic('x',14)}Excluir</button>`}<button class="btn pri" data-a="cdpPub" data-v="${k}" ${dirty?'':'disabled'}>Publicar</button>`);
 return head+`<div class="cdp-body rise" style="--d:2">${T==='quando'?cdpWhenTab(m):T==='ver'?cdpViewTab(k,m):T==='hist'?cdpHistTab(m):cdpBuildTab(k,m)}</div>`;}
const cdpUpDown=(v,first,last)=>`<span class="cdp-ud"><button type="button" data-a="cdpMove" data-v="${v}|-1" ${first?'disabled':''} aria-label="Subir">${ic('chevD',13,2.4)}</button><button type="button" data-a="cdpMove" data-v="${v}|1" ${last?'disabled':''} aria-label="Descer">${ic('chevD',13,2.4)}</button></span>`;
function cdpBuildTab(k,m){
 return `<p class="fi-note">${ic('info',15)}<span>O que você muda aqui fica em rascunho até <b>Publicar</b>. Só o "Acabou" vale na hora. Produto, foto, tamanhos e adicionais são do cadastro em Itens.</span></p>
 ${m.cats.map((c,ci)=>`<section class="card cdp-cat">
  <header>${cdpUpDown(`c|${ci}`,ci===0,ci===m.cats.length-1)}<span class="cdp-cic">${cdpCatPic(c)}</span><span class="dkt"><b>${esc(c.n)}</b><span>${c.desc?esc(c.desc)+' · ':''}${cdpPl(c.items.length,'produto','produtos')}</span></span><button class="btn sec sm" data-a="cdpAddItem" data-v="${k}|${ci}">${ic('plus',14,2.2)}Produto</button><button class="ibtn sm" data-a="cdpCatName" data-v="${k}|${ci}" aria-label="Editar categoria" title="Editar nome, ícone e texto">${ic('pen',14)}</button><button class="ibtn sm" data-a="cdpCatDel" data-v="${k}|${ci}" aria-label="Tirar categoria" title="Tirar do cardápio">${ic('x',14)}</button></header>
  ${c.items.length?c.items.map((l,ii)=>{const i=cdpItem(k,l.id);if(!i)return '';const keys=cdpKeys(i),diff=keys.some(key=>CDP_CH.some(ch=>cdpPrice(i,l,key,ch[0])!==cdpPrice(i,l,key,'menu'))),over=keys.some(key=>cdpPrice(i,l,key,'menu')!==cdpBase(i,key));
    return `<div class="cdp-ln ${i.soldOut?'off':''}">${cdpUpDown(`i|${ci}|${ii}`,ii===0,ii===c.items.length-1)}${cdpThumb(k,i,42)}<span class="dkt"><b>${esc(i.name)}</b><span class="cdp-tags">${foodTags(i)||'Por unidade'}${!i.active?foodPill('Inativo no cadastro','off'):''}${!i.soldOut&&!i.weight&&i.stock<=0?foodPill('Sem estoque','bad'):''}</span></span>
     <span class="cdp-pr">${keys.map(key=>`<span>${key?`<i>${esc(key)}</i>`:''}<b>${foodMoney(cdpPrice(i,l,key,'menu'))}</b>${i.weight?'<i>/kg</i>':''}</span>`).join('')}${over||diff?`<small>${diff?'muda por canal':'preço deste cardápio'}</small>`:''}</span>
     <span class="cdp-act"><button class="btn sec sm" data-a="cdpPriceEdit" data-v="${k}|${ci}|${ii}">${ic('tag',13)}Preço</button><button class="btn sec sm" data-a="foodOut" data-v="${k}|${i.id}">${i.soldOut?'Voltou':'Acabou'}</button><button class="ibtn sm" data-a="cdpItemDel" data-v="${ci}|${ii}|${k}" aria-label="Tirar ${esc(i.name)} do cardápio" title="Tirar do cardápio">${ic('x',14)}</button></span></div>`;}).join(''):'<p class="cdp-none">Categoria sem produtos.</p>'}
 </section>`).join('')}
 <button class="cm-badd cdp-addcat" data-a="cdpCatNew" data-v="${k}"><span>${ic('plus',20,2)}</span><b>Adicionar categoria</b><small>Depois ordene com as setas</small></button>`;}
function cdpWhenTab(m){
 return `<div class="cdp-two"><section class="card cdp-box"><h3>Onde aparece</h3><p class="hint">Preço por canal é ajustado em cada produto, no botão Preço.</p>
  ${CDP_CH.map(c=>`<label class="tog"><input type="checkbox" data-cdpch="${c[0]}" ${m.ch.includes(c[0])?'checked':''}><span class="sw"></span><span><b>${c[1]}</b><small>${{totem:'Nos totens que usam este cardápio',caixa:'Nos PDVs que usam este cardápio',celular:'Página aberta pelo QR, só para ver',painel:'Tela de TV com produtos e preços'}[c[0]]}</small></span></label>`).join('')}</section>
 <section class="card cdp-box"><h3>Quando vale</h3><p class="hint">Fora do horário, o totem avisa quando volta.</p>
  <div class="chips cdp-days">${CDP_DAYS.map((d,i)=>`<button type="button" class="chipf ${m.days.includes(i)?'on':''}" data-a="cdpDay" data-v="${i}">${d}</button>`).join('')}</div>
  <label class="tog"><input type="checkbox" data-cdpall ${m.allDay?'checked':''}><span class="sw"></span><span><b>O dia todo</b><small>Desligue para escolher o horário</small></span></label>
  ${m.allDay?'':`<div class="fgrid"><label class="fld"><span class="fl">Das</span><input type="time" data-cdpt="from" value="${m.from}"></label><label class="fld"><span class="fl">Até</span><input type="time" data-cdpt="to" value="${m.to}"></label></div>`}</section></div>`;}
/* "Ver antes": o rascunho como vai ficar em cada canal */
const cdpOutOf=i=>!!i.soldOut||(!i.weight&&i.stock<=0);
const cdpItems=(k,c)=>c.items.map(l=>({l,i:cdpItem(k,l.id)})).filter(x=>x.i&&x.i.active);
const cdpRange=(i,l,ch)=>{const v=cdpKeys(i).map(key=>cdpPrice(i,l,key,ch));return [Math.min(...v),Math.max(...v)];};
const cdpFrom=(i,l,ch)=>{const [a,b]=cdpRange(i,l,ch);return `${a!==b||i.groups&&i.groups.length?'<i>a partir de</i> ':''}${foodMoney(a)}${i.weight?'/kg':''}`;};
/* cartão do produto como sai no totem; o esgotado fica no lugar, apagado, com o preço riscado */
const cdpTCard=(k,i,price,act='')=>`<${act?'button type="button" '+act:'div'} class="cdp-tc ${cdpOutOf(i)?'out':''}">${i.photo?`<img src="${i.photo}" alt="">`:`<span class="cdp-noph">${ic('image',22)}</span>`}<b>${esc(i.name)}</b>${i.desc?`<small>${esc(i.desc)}</small>`:''}<span>${price}</span>${cdpOutOf(i)?'<em>Esgotado</em>':''}</${act?'button':'div'}>`;
/* etapas da montagem: tamanho, grupos de opções ou etapas do combo */
function cdpSteps(k,i,l){
 if(i.combo)return i.combo.map(s=>({n:s.n,rule:'Escolha 1',opts:s.opts.map(id=>cdpItem(k,id)).filter(Boolean).map(x=>({n:x.name,photo:x.photo,extra:''}))}));
 const out=[];
 if(i.sizes&&i.sizes.length)out.push({n:'Tamanho',rule:'Escolha 1 · obrigatório',opts:i.sizes.map(s=>({n:s.n,photo:i.photo,extra:foodMoney(cdpPrice(i,l,s.n,'totem'))}))});
 (i.groups||[]).forEach(g=>out.push({n:g.n,rule:g.min?`Escolha ${g.min===g.max?g.min:`de ${g.min} a ${g.max}`} · obrigatório`:`Até ${g.max} · opcional`,many:g.max>1,opts:g.opts.map(o=>({n:o.n,photo:o.photo,extra:o.price?'+ '+foodMoney(o.price):'sem custo'}))}));
 return out;}
function cdpTotem(k,m){const scr=S.cdpScr,cats=m.cats.filter(c=>c.items.length),name=esc(FOOD_STORES[k].name);
 if(scr==='rest')return `<div class="cdp-frame totem"><div class="cdp-idle">${m.idle.photo?`<img src="${m.idle.photo}" alt="">`:`<span>${ic(FOOD_STORES[k].icon,64,1.4)}</span>`}<b>${esc(m.idle.title)}</b><p>${esc(m.idle.text)}</p><i>${name}</i></div></div>`;
 if(!cats.length)return '<div class="cdp-frame totem"><p class="cdp-none">Cardápio sem produtos.</p></div>';
 if(scr==='item'){const all=cats.flatMap(c=>cdpItems(k,c)).filter(x=>cdpSteps(k,x.i,x.l).length),cur=all.find(x=>x.i.id===S.cdpPrev)||all[0];
  if(!cur)return '<div class="cdp-frame totem"><p class="cdp-none">Nenhum produto tem tamanho, grupo ou combo: o toque já coloca no pedido.</p></div>';
  const steps=cdpSteps(k,cur.i,cur.l),n=Math.min(S.cdpStep,steps.length-1),st=steps[n],[a]=cdpRange(cur.i,cur.l,'totem');
  return `<div class="cdp-frame totem"><header class="cdp-th"><b>${esc(cur.i.name)}</b><span>${n+1} de ${steps.length}</span></header><div class="cdp-prog"><i style="width:${(n+1)/steps.length*100}%"></i></div>
   ${cur.i.combo?`<div class="cdp-tabs">${steps.map((s,x)=>`<button type="button" class="${x===n?'on':''}" data-a="cdpStep" data-v="${x}">${x+1}. ${esc(s.n)}</button>`).join('')}</div>`:''}
   <div class="cdp-scroll"><div class="cdp-sum">${cdpThumb(k,cur.i,54)}<span><b>${esc(cur.i.name)}</b><small>${esc(cur.i.desc||'')}</small></span></div><h4>${esc(st.n)}</h4><p class="cdp-rule">${st.rule}</p><div class="cdp-op">${st.opts.map((o,x)=>`<div class="${x===0&&!st.many?'on':''}">${o.photo?`<img src="${o.photo}" alt="">`:`<span class="cdp-noph">${ic('image',18)}</span>`}<b>${esc(o.n)}</b><small>${o.extra}</small>${st.many?'<span class="cdp-qty"><i>−</i>0<i>+</i></span>':''}</div>`).join('')}</div></div>
   <footer><button type="button" class="cdp-fb" data-a="${n?'cdpStep':'cdpScr'}" data-v="${n?n-1:'menu'}">Voltar</button><button type="button" class="cdp-fm" data-a="${n<steps.length-1?'cdpStep':'cdpScr'}" data-v="${n<steps.length-1?n+1:'menu'}">${n<steps.length-1?'Próximo':'Adicionar'} · ${foodMoney(a)}</button></footer></div>`;}
 const sel=Math.min(S.cdpCatSel,cats.length-1),c=cats[sel];
 return `<div class="cdp-frame totem"><header class="cdp-th"><b>${name}</b><span class="cdp-search">${ic('search',12)}Buscar</span></header>${m.banner.on&&m.banner.text?`<div class="cdp-banner">${esc(m.banner.text)}</div>`:''}
  <div class="cdp-tbody"><nav>${cats.map((x,i)=>`<button type="button" class="${i===sel?'on':''}" data-a="cdpCatSel" data-v="${i}">${cdpCatPic(x,20)}<span>${esc(x.n)}</span></button>`).join('')}</nav>
   <div class="cdp-tmain"><h4>${esc(c.n)}</h4>${c.desc?`<p class="cdp-rule">${esc(c.desc)}</p>`:''}<div class="cdp-pg">${cdpItems(k,c).map(({i,l})=>cdpTCard(k,i,cdpFrom(i,l,'totem'),cdpSteps(k,i,l).length&&!cdpOutOf(i)?`data-a="cdpPrevItem" data-v="${i.id}"`:'')).join('')}</div></div></div>
  <footer><span class="cdp-fb">Cancelar</span><span class="cdp-fm">Ver pedido · R$ 0,00</span></footer></div>`;}
function cdpViewTab(k,m){const ch=S.cdpCh,cats=m.cats.filter(c=>c.items.length);
 const price=(i,l)=>{const [a,b]=cdpRange(i,l,ch);return `${foodMoney(a)}${a!==b?' a '+foodMoney(b):''}${i.weight?'/kg':''}`;};
 const card=({i,l})=>`<div class="cdp-pv ${cdpOutOf(i)?'out':''}">${cdpThumb(k,i,ch==='celular'?52:40)}<span class="cdp-pvt"><b>${esc(i.name)}</b><span>${price(i,l)}</span></span>${cdpOutOf(i)?'<em>Esgotado</em>':''}</div>`;
 const name=esc(FOOD_STORES[k].name);
 const screen=ch==='totem'?cdpTotem(k,m):!cats.length?'<p class="cdp-none">Cardápio sem produtos.</p>':
  ch==='caixa'?`<div class="cdp-frame caixa"><div class="cdp-scroll">${cats.map(c=>`<h4>${esc(c.n)}</h4><div class="cdp-pg">${cdpItems(k,c).map(card).join('')}</div>`).join('')}</div><aside><b>Venda</b><span>Passe o código ou toque no produto</span><i>Total R$ 0,00</i></aside></div>`:
  ch==='celular'?`<div class="cdp-frame phone"><header><b>${name}</b><span>${cdpHours(m)}</span></header><div class="cdp-scroll">${cats.map(c=>`<h4>${esc(c.n)}</h4>${cdpItems(k,c).map(card).join('')}`).join('')}</div></div>`:
  `<div class="cdp-frame tv"><header><b>${name}</b><span>${esc(m.n)}</span></header><div class="cdp-cols">${cats.map(c=>`<div><h4>${esc(c.n)}</h4>${cdpItems(k,c).map(({i,l})=>`<p class="${cdpOutOf(i)?'out':''}"><span>${esc(i.name)}</span><i></i><b>${cdpOutOf(i)?'esgotado':price(i,l)}</b></p>`).join('')}</div>`).join('')}</div></div>`;
 const seg=(act,list,cur,label)=>`<div class="segc" role="group" aria-label="${label}">${list.map(c=>`<button data-a="${act}" data-v="${c[0]}" aria-pressed="${cur===c[0]}">${c[1]}</button>`).join('')}</div>`;
 const side=ch!=='totem'?'':`<aside class="card cdp-box cdp-side"><h3>Descanso e banner</h3><div class="cdp-rc"><span class="dkt"><b>Tela de descanso</b><span>${esc(m.idle.title)} · ${m.idle.photo?'com imagem':'sem imagem'} · depois de ${m.idle.secs} s parado</span></span></div><div class="cdp-rc"><span class="dkt"><b>Banner no alto do cardápio</b><span>${m.banner.on?esc(m.banner.text):'Desligado'}</span></span></div><button class="btn sec" data-a="cdpLook" data-v="${k}">${ic('pen',14)}Editar</button></aside>`;
 return `<div class="cdp-vbar">${seg('cdpCh',CDP_CH,ch,'Canal')}${ch==='totem'?seg('cdpScr',[['rest','Descanso'],['menu','Cardápio'],['item','Montar item']],S.cdpScr,'Tela do totem'):''}<span class="hint">${m.ch.includes(ch)?(cdpDirty(k,m)?'Mostrando o rascunho, com o que ainda não foi publicado.':'Igual ao que está publicado.'):'Este cardápio não está marcado para este canal (ver Horários e canais).'}</span></div><div class="cdp-vwrap"><div class="cdp-stage">${screen}</div>${side}</div>`;}
function cdpLookDlg(k){const m=cdpCur(k);let photo=m.idle.photo;
 const f=cdpForm('Descanso e banner do totem',esc(m.n),`<label class="fld"><span class="fl">Chamada da tela de descanso</span><input name="title" value="${esc(m.idle.title)}" maxlength="40" autocomplete="off"><span class="err"></span></label>
  <label class="fld"><span class="fl">Texto de apoio</span><input name="text" value="${esc(m.idle.text)}" maxlength="80" autocomplete="off"></label>
  <div class="fld"><span class="fl">Imagem ou vídeo</span><span class="cdp-phbtn"><span id="cdpIdlePh" class="soft">${photo?'Arquivo escolhido':'Nenhum'}</span><label class="btn sec sm">Escolher<input type="file" accept="image/*,video/*" id="cdpIdleFile" hidden></label><button type="button" class="lnk" id="cdpIdleX">Remover</button></span></div>
  <label class="fld"><span class="fl">Aparece depois de quantos segundos parado</span><input name="secs" type="number" min="20" max="600" value="${m.idle.secs}"><span class="err"></span></label>
  <label class="tog"><input type="checkbox" name="on" ${m.banner.on?'checked':''}><span class="sw"></span><span><b>Mostrar banner no cardápio</b><small>Uma faixa baixa, no alto</small></span></label>
  <label class="fld"><span class="fl">Texto do banner</span><input name="banner" value="${esc(m.banner.text)}" maxlength="60" autocomplete="off"><span class="err"></span></label>`,'Salvar',f=>{
  const v=n=>f.elements.namedItem(n),title=v('title').value.trim(),secs=+v('secs').value,on=v('on').checked,text=v('banner').value.trim();
  if(!title)return cdpNeed(f,v('title'),'Escreva a chamada');if(!(secs>=20&&secs<=600))return cdpNeed(f,v('secs'),'Informe de 20 a 600');if(on&&!text)return cdpNeed(f,v('banner'),'Escreva o texto do banner');
  m.idle={title,text:v('text').value.trim(),photo,secs};m.banner={on,text};toast('Salvo no rascunho');});
 $('#cdpIdleFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{photo=r.result;$('#cdpIdlePh').textContent=file.name;};r.readAsDataURL(file);});
 $('#cdpIdleX').addEventListener('click',()=>{photo='';$('#cdpIdlePh').textContent='Nenhum';});}
function cdpHistTab(m){return `<section class="card cdp-box">${m.hist.length?`<ol class="cdp-hist">${m.hist.map((h,i)=>`<li><span class="cdp-v ${i?'':'on'}">v${h.v}</span><div><b>${cdpWhen(h.at)} · ${esc(h.by)}</b><ul>${h.changes.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><small>${esc(h.dev)}</small></div></li>`).join('')}</ol>`:'<div class="mempty"><p>Nunca publicado.</p><span>Monte, veja antes e publique.</span></div>'}</section>`;}

/* ---------- janelas do cardápio ---------- */
const cdpForm=(title,sub,body,ok,onOk,cls='sm')=>{openDlg(`${dlgHead(title,sub)}<form id="cdpF" class="fgrid one" novalidate>${body}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">${ok}</button></div></form>`,cls);
 const f=$('#cdpF');f.addEventListener('submit',e=>{e.preventDefault();if(onOk(f)!==false){closeDlg();render();}});return f;};
const cdpNeed=(f,el,msg)=>{const fl=el.closest('.fld');fl.classList.add('bad');fl.querySelector('.err').textContent=msg;return false;};
const cdpNameFld=(v,ph)=>`<label class="fld"><span class="fl">Nome</span><input name="nome" value="${esc(v)}" placeholder="${ph}" maxlength="40" autocomplete="off"><span class="err"></span></label>`;
const cdpCur=k=>cdpMenu(k,S.cdpId);
function cdpNewDlg(k){cdpForm('Novo cardápio',FOOD_STORES[k].name,`${cdpNameFld('','Ex.: Café da manhã')}<label class="fld"><span class="fl">Começar de</span>${selw('de','<option value="">Em branco</option>'+MENUS[k].map(m=>`<option value="${m.id}">Cópia de ${esc(m.n)}</option>`).join(''))}</label>`,'Criar cardápio',f=>{
  const n=f.nome.value.trim();if(!n)return cdpNeed(f,f.nome,'Dê um nome ao cardápio');if(MENUS[k].some(m=>norm(m.n)===norm(n)))return cdpNeed(f,f.nome,'Já existe um cardápio com esse nome');
  const id='cdp'+(++_cdpSeq),src=cdpMenu(k,f.de.value);
  MENUS[k].push({id,n,ch:src?src.ch.slice():['totem','caixa'],days:src?src.days.slice():CDP_ALL.slice(),allDay:src?src.allDay:true,from:src?src.from:'07:00',to:src?src.to:'21:00',pub:null,hist:[],banner:src?{...src.banner}:{on:false,text:''},idle:src?{...src.idle}:cdpIdle(),cats:src?src.cats.map((c,ci)=>({id:id+'c'+ci,n:c.n,icon:c.icon,desc:c.desc,photo:c.photo,items:c.items.map(l=>({id:l.id,pr:JSON.parse(JSON.stringify(l.pr))}))})):[]});
  S.cdpId=id;S.cdpT='montar';toast('Cardápio criado como rascunho');});}
/* uma janela só para criar e editar a categoria: nome, texto curto, ícone ou foto */
function cdpCatNewDlg(k,ci){const m=cdpCur(k),st=FOOD_STORES[k],ed=ci===undefined?null:m.cats[ci];let photo=ed?ed.photo:'',seq=m.cats.length;
 const f=cdpForm(ed?'Editar categoria':'Adicionar categoria',esc(m.n),`${ed?'':`<label class="fld"><span class="fl">Trazer do cadastro <small>opcional</small></span>${selw('de','<option value="">Categoria vazia</option>'+st.cats.map(c=>`<option value="${c.id}">${esc(c.name)} (${st.items.filter(i=>i.cat===c.id&&i.active).length})</option>`).join(''))}</label>`}${cdpNameFld(ed?ed.n:'','Ex.: Para acompanhar')}
  <label class="fld"><span class="fl">Texto curto <small>opcional</small></span><input name="desc" value="${esc(ed?ed.desc:'')}" placeholder="Ex.: Assados do dia" maxlength="50" autocomplete="off"></label>
  <div class="fld"><span class="fl">Ícone</span><div class="cdp-icons">${CDP_ICONS.map(x=>`<label><input type="radio" name="icon" value="${x}" ${(ed?ed.icon:'box')===x?'checked':''}><span>${ic(x,18)}</span></label>`).join('')}</div></div>
  <div class="fld"><span class="fl">Ou uma foto</span><span class="cdp-phbtn"><span id="cdpCatPh">${photo?`<img class="fd-ph" src="${photo}" alt="" style="--s:44px">`:''}</span><label class="btn sec sm">Escolher foto<input type="file" accept="image/*" id="cdpCatFile" hidden></label><button type="button" class="lnk" id="cdpCatX">Remover</button></span></div>`,ed?'Salvar':'Adicionar',f=>{
  const n=f.nome.value.trim();if(!n)return cdpNeed(f,f.nome,'Dê um nome à categoria');
  const o={n,desc:f.elements.namedItem('desc').value.trim(),icon:f.querySelector('[name=icon]:checked').value,photo};
  if(ed)Object.assign(ed,o);else m.cats.push({id:m.id+'c'+Date.now()+(seq++),...o,items:f.de.value?st.items.filter(i=>i.cat===f.de.value&&i.active).map(i=>({id:i.id,pr:{}})):[]});
  toast(ed?'Categoria salva no rascunho':'Categoria adicionada ao rascunho');});
 const paint=()=>{$('#cdpCatPh').innerHTML=photo?`<img class="fd-ph" src="${photo}" alt="" style="--s:44px">`:'';};
 $('#cdpCatFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{photo=r.result;paint();};r.readAsDataURL(file);});
 $('#cdpCatX').addEventListener('click',()=>{photo='';paint();});
 if(!ed)f.de.addEventListener('change',()=>{const c=st.cats.find(x=>x.id===f.de.value);if(c){f.nome.value=c.name;const x=CDP_CATX[c.name];if(x)f.elements.namedItem('desc').value=x[1];}});}
function cdpAddItemDlg(k,ci){const m=cdpCur(k),c=m.cats[ci],free=FOOD_STORES[k].items.filter(i=>i.active&&!c.items.some(l=>l.id===i.id));
 cdpForm('Adicionar produtos',`${esc(c.n)} · marque na ordem que quiser e ajuste depois`,free.length?`<div class="cdp-pick">${free.map(i=>{const other=m.cats.find(x=>x.items.some(l=>l.id===i.id));return `<label class="cdp-opt"><input type="checkbox" name="i" value="${i.id}">${cdpThumb(k,i,34)}<span class="dkt"><b>${esc(i.name)}</b><span>${foodPriceTxt(i)}${other?' · já está em '+esc(other.n):''}</span></span></label>`;}).join('')}</div><p class="hint">Produto que não aparece aqui: cadastre em Itens.</p>`:'<p class="hint">Todos os produtos ativos já estão nesta categoria.</p>','Adicionar',f=>{
  const ids=[...f.querySelectorAll('[name=i]:checked')].map(x=>x.value);if(!ids.length){toast('Marque ao menos um produto');return false;}ids.forEach(id=>c.items.push({id,pr:{}}));toast(cdpPl(ids.length,'produto adicionado','produtos adicionados'));},'');}
function cdpPriceDlg(k,ci,ii){const m=cdpCur(k),l=m.cats[ci].items[ii],i=cdpItem(k,l.id),cols=[['menu','Este cardápio'],...CDP_CH];
 const f=cdpForm('Preço neste cardápio',`${esc(i.name)} · ${esc(m.n)}`,`<p class="hint">Em branco, vale o preço do cadastro. O campo do canal vale só naquele canal.</p>
  ${cdpKeys(i).map((key,x)=>`<fieldset class="cdp-prf"><legend>${key?'Tamanho '+esc(key):i.weight?'Por quilo':'Preço'} · cadastro ${foodMoney(cdpBase(i,key))}</legend>${cols.map(([c,n])=>`<label class="fld"><span class="fl">${n}</span><span class="fd-money"><i>R$</i><input name="p${x}_${c}" data-money inputmode="numeric" autocomplete="off" placeholder="${cdpBrl(c==='menu'?cdpBase(i,key):cdpPrice(i,l,key,'menu'))}" value="${(l.pr[key]||{})[c]!=null?cdpBrl(l.pr[key][c]):''}"></span></label>`).join('')}</fieldset>`).join('')}`,'Salvar',f=>{
  const pr={};cdpKeys(i).forEach((key,x)=>{const o={};cols.forEach(([c])=>{const v=cdpCents(f.elements.namedItem(`p${x}_${c}`).value);if(v)o[c]=v;});if(Object.keys(o).length)pr[key]=o;});l.pr=pr;toast('Preço salvo no rascunho');},'lg');
 f.addEventListener('input',e=>{if(e.target.dataset.money!==undefined){const c=cdpCents(e.target.value);e.target.value=c?cdpBrl(c):'';}});}
function cdpPubDlg(k){const m=cdpCur(k),ch=cdpDiff(k,m),D=cdpUsing(k,m);
 cdpForm('Publicar cardápio',esc(m.n),`<div><p class="fl">O que muda</p><ul class="cdp-diff">${ch.map(c=>`<li>${esc(c)}</li>`).join('')||'<li>Sem diferença visível</li>'}</ul></div>
  <div><p class="fl">Quem recebe</p>${D.length?D.map(d=>{const on=d.x.inst&&d.x.inst.on!==false;return `<div class="cdp-rc"><span class="dkt"><b>${esc(d.n)}</b><span>${on?'Recebe agora':'Sem contato: recebe quando voltar'}</span></span>${foodPill(...cdpDevState(d))}</div>`;}).join(''):'<p class="hint">Nenhum aparelho usa este cardápio. Escolha em Aparelhos.</p>'}${m.ch.includes('celular')||m.ch.includes('painel')?'<p class="hint">Celular e TV atualizam sozinhos.</p>':''}</div>`,'Publicar',()=>{
  const v=(m.pub?m.pub.v:0)+1;m.pub={at:CDP_NOW,by:CDP_BY,v,snap:cdpSnap(k,m)};const wait=[];
  D.forEach(d=>{if(d.x.inst&&d.x.inst.on!==false)cdpDevOf(k,d.id).v=v;else wait.push(d.n);});
  m.hist.unshift({v,at:CDP_NOW,by:CDP_BY,changes:ch,dev:!D.length?'Nenhum aparelho usava este cardápio':wait.length?'Aguardando: '+wait.join(', '):'Todos os aparelhos que usam receberam'});toast(`Versão ${v} publicada`);},'lg');}
function cdpDevMenuDlg(k,id){const d=cdpDevices(k).find(x=>x.id===id),s=cdpDevOf(k,id),c=s.cfg,tot=d.tipo==='Totem',food=k==='cafe'||k==='rest',menu=cdpMenu(k,s.menu);
 const tg=(name,on,t,sub)=>`<label class="tog"><input type="checkbox" name="${name}" ${on?'checked':''}><span class="sw"></span><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
 const sec=(t,body)=>`<fieldset class="cdp-prf one"><legend>${t}</legend>${body}</fieldset>`;
 cdpForm('Ajustes do aparelho',`${esc(d.n)} · tudo o que este aparelho usa`,
  sec('Cardápio',`<div class="cdp-pick">${MENUS[k].map(m=>`<label class="cdp-opt ${m.pub?'':'dis'}"><input type="radio" name="m" value="${m.id}" ${s.menu===m.id?'checked':''} ${m.pub?'':'disabled'}><span class="dkt"><b>${esc(m.n)}</b><span>${m.pub?`${cdpHours(m)} · versão ${m.pub.v}`:'Publique antes de usar num aparelho'}</span></span></label>`).join('')}</div>`)
  +(menu?sec('Categorias que aparecem aqui',`<div class="cdp-chk">${menu.cats.map(x=>`<label class="chk3"><input type="checkbox" name="cat" value="${x.id}" ${c.hide.includes(x.id)?'':'checked'}><span>${esc(x.n)}</span></label>`).join('')}</div>`):'')
  +(tot?sec('Portas do totem: o que o cliente pode fazer',tg('pedir',c.doors.pedir,'Escolher e pagar','Monta o pedido no cardápio')+(food?tg('comanda',c.doors.comanda,'Pagar comanda','Lê o cartão e paga')+tg('balanca',c.doors.balanca,'Pesar na balança','Só com balança ligada neste totem'):''))
   +sec('Perguntas ao cliente',tg('askName',c.askName,'Pedir o nome','Para chamar na retirada')+tg('askCpf',c.askCpf,'Pedir CPF na nota','Sempre opcional para o cliente')+(food?tg('eatTake',c.eatTake,'Perguntar: comer aqui ou levar',''):''))
  :sec('Tela do caixa',tg('images',c.images,'Mostrar fotos na grade','')+tg('barcode',c.barcode,'Deixar o cursor no código de barras','')+tg('askCpf',c.askCpf,'Oferecer CPF na nota','')+(food?tg('askWeight',c.askWeight,'Pedir o peso ao tocar no item por quilo','')+tg('startComanda',c.startComanda,'Começar pela leitura de comanda',''):'')
   +(menu?`<label class="fld"><span class="fl">Categoria que abre primeiro</span>${selw('initial','<option value="">A primeira do cardápio</option>'+menu.cats.map(x=>`<option value="${x.id}" ${c.initial===x.id?'selected':''}>${esc(x.n)}</option>`).join(''))}</label>`:'')))
  +sec('Impressoras',`<p class="hint">Cada produto diz onde imprime; aqui se diz qual impressora é cada destino neste aparelho.</p>${CDP_PRINT.map(([p,n])=>`<label class="fld"><span class="fl">${n}</span>${selw('pr_'+p,CDP_PRINTERS.map(o=>`<option ${c.printers[p]===o?'selected':''}>${o}</option>`).join(''))}</label>`).join('')}`),'Salvar',f=>{
  const el=n=>f.elements.namedItem(n),on=n=>!!(el(n)&&el(n).checked),sel=f.querySelector('[name=m]:checked');
  if(!sel){toast('Escolha um cardápio');return false;}
  if(tot&&!(on('pedir')||on('comanda')||on('balanca'))){toast('Deixe ao menos uma porta ligada');return false;}
  const m=cdpMenu(k,sel.value);if(s.menu!==m.id){s.menu=m.id;s.v=d.x.inst&&d.x.inst.on!==false?m.pub.v:0;c.hide=[];c.initial='';}else c.hide=[...f.querySelectorAll('[name=cat]:not(:checked)')].map(x=>x.value);
  if(tot){c.doors={pedir:on('pedir'),comanda:on('comanda'),balanca:on('balanca')};c.askName=on('askName');c.askCpf=on('askCpf');c.eatTake=on('eatTake');}
  else{['images','barcode','askCpf','askWeight','startComanda'].forEach(p=>c[p]=on(p));if(el('initial'))c.initial=el('initial').value;}
  CDP_PRINT.forEach(([p])=>c.printers[p]=el('pr_'+p).value);toast(`Ajustes de ${d.n} salvos`);},'lg');}
function cdpQrDlg(k){const m=MENUS[k].find(x=>x.pub&&x.ch.includes('celular'));
 openDlg(`${dlgHead('Cardápio no celular',esc(FOOD_STORES[k].name)+(m?' · '+esc(m.n):''))}${m?`<div class="fi-qrw">${qrSvg(k.length*977+13)}</div><p class="hint" style="text-align:center;margin:10px 0 0">alva.app/c/${k} · só para ver, sem pedir nem pagar</p>`:'<p class="hint">Nenhum cardápio publicado está marcado para o celular.</p>'}<div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button>${m?`<button type="button" class="btn pri" data-a="cdpQrPrint">${ic('printer',15)}Imprimir o QR</button>`:''}</div>`,'sm');}

/* ---------- "Acabou": um toque, vale na hora em todos os canais; o mesmo botão desfaz ---------- */
function foodOutToggle(k,id){const i=foodItem(k,id);closePops();if(!i)return;
 if(i.soldOut){delete i.soldOut;render();toast(`${i.name} voltou a ser vendido`);return;}
 i.soldOut={back:'Quando alguém marcar',at:cdpWhen(CDP_NOW),by:CDP_BY};render();toast(`${i.name} esgotado em todos os canais`);}
/* quando volta: opcional, só para quem quiser marcar o retorno */
function cdpBackDlg(k,id){const i=foodItem(k,id);if(!i||!i.soldOut)return;
 cdpForm('Quando volta',esc(i.name),`<label class="cdp-opt"><input type="radio" name="b" value="manual" checked><span class="dkt"><b>Só quando alguém marcar que voltou</b></span></label>
  <label class="cdp-opt"><input type="radio" name="b" value="amanha"><span class="dkt"><b>Volta amanhã</b></span></label>
  <label class="cdp-opt"><input type="radio" name="b" value="hora"><span class="dkt"><b>Volta em um horário</b></span><span class="fld"><input type="time" name="h" value="14:00" aria-label="Horário"></span></label>`,'Salvar',f=>{
  const b=f.querySelector('[name=b]:checked').value;i.soldOut.back=b==='amanha'?'Amanhã':b==='hora'?'Hoje às '+f.h.value:'Quando alguém marcar';});}
function cdpOutPickDlg(k){const L=FOOD_STORES[k].items.filter(i=>i.active&&!i.soldOut&&(i.weight||i.stock>0));
 openDlg(`${dlgHead('O que acabou?',esc(FOOD_STORES[k].name))}<div class="cdp-pick">${L.map(i=>`<button type="button" class="cdp-opt" data-a="foodOut" data-v="${k}|${i.id}">${cdpThumb(k,i,34)}<span class="dkt"><b>${esc(i.name)}</b><span>${foodPriceTxt(i)}</span></span></button>`).join('')}</div><div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button></div>`,'sm');}

/* ---------- Opções de venda do produto: tipo, foto, tamanhos, adicionais, combo, peso e preparo ---------- */
const foodOptLine=(k,i)=>i?`<div class="fld wide"><span class="fl">Opções de venda</span><span class="fd-ro cdp-optline"><span class="cdp-tags">${foodTags(i)||'Por unidade, sem tamanhos nem adicionais'}</span><button type="button" class="btn sec sm" data-a="foodOpt" data-v="${k}|${i.id}|1">Tamanhos, adicionais, combo e peso</button></span></div>`:'<p class="fld wide hint">Foto, tamanhos, adicionais, combo e venda por peso: depois de adicionar, no menu do item (Opções de venda).</p>';
function foodOptDlg(k,id,stacked){const i=foodItem(k,id);if(!i)return;closePops();
 const cp=x=>JSON.parse(JSON.stringify(x||[]));
 const d={type:i.weight?'kg':i.combo?'combo':'un',sizes:cp(i.sizes),groups:cp(i.groups),combo:cp(i.combo),price:i.price,tare:i.tare??350,minW:i.minW??50,print:cp(i.print),note:!!i.askNote,photo:i.photo||'',desc:i.desc||''};
 const withPhoto=!(stacked&&foodShopLike(k));
 const money=(f,v)=>`<span class="fd-money"><i>R$</i><input data-f="${f}" data-money inputmode="numeric" autocomplete="off" value="${v?cdpBrl(v):''}" placeholder="0,00"></span>`;
 const txt=(f,v,ph,label)=>`<span class="fld"><input data-f="${f}" value="${esc(v)}" placeholder="${ph}" maxlength="30" autocomplete="off" aria-label="${label||'Nome'}"></span>`;
 const x=(path,label)=>`<button type="button" class="ibtn sm" data-rm="${path}" aria-label="${label}">${ic('x',14)}</button>`;
 const add=(path,label)=>`<button type="button" class="lnk" data-add="${path}">${ic('plus',13,2.4)}${label}</button>`;
 const move=(n,len,label)=>`<span class="cdp-ud"><button type="button" data-mv="${n}|-1" ${n?'':'disabled'} aria-label="Subir ${label}">${ic('chevD',13,2.4)}</button><button type="button" data-mv="${n}|1" ${n<len-1?'':'disabled'} aria-label="Descer ${label}">${ic('chevD',13,2.4)}</button></span>`;
 const body=()=>{const items=FOOD_STORES[k].items.filter(v=>v.id!==id&&v.active&&!v.weight&&!v.combo);
  if(d.type==='un')return `<div class="cdp-sec"><p class="fl">Tamanhos <small>o cliente escolhe um</small></p>${d.sizes.map((s,n)=>`<div class="cdp-or">${txt(`sizes.${n}.n`,s.n,'Ex.: P')}<span class="fld">${money(`sizes.${n}.price`,s.price)}</span>${x(`sizes.${n}`,'Remover tamanho')}</div>`).join('')}${add('sizes','Tamanho')}${d.sizes.length?'':'<p class="hint">Sem tamanhos, vale o preço do produto.</p>'}</div>
   <div class="cdp-sec"><p class="fl">Grupos de adicionais <small>mínimo 1 ou mais torna o grupo obrigatório</small></p>${d.groups.map((g,n)=>`<div class="cdp-step"><div class="cdp-gh">${txt(`groups.${n}.n`,g.n,'Ex.: Turbine o lanche','Nome do grupo')}<label class="fld"><span class="fl">Mínimo</span><input type="number" min="0" data-f="groups.${n}.min" value="${g.min}"></label><label class="fld"><span class="fl">Máximo</span><input type="number" min="1" data-f="groups.${n}.max" value="${g.max}"></label>${x(`groups.${n}`,'Remover grupo')}</div>
     ${g.opts.map((o,j)=>`<div class="cdp-or ph"><label class="cdp-oph" title="Foto da opção">${o.photo?`<img src="${o.photo}" alt="">`:ic('image',16)}<input type="file" accept="image/*" data-optph="groups.${n}.opts.${j}.photo" hidden></label>${txt(`groups.${n}.opts.${j}.n`,o.n,'Ex.: Bacon','Nome da opção')}<span class="fld">${money(`groups.${n}.opts.${j}.price`,o.price)}</span>${x(`groups.${n}.opts.${j}`,'Remover opção')}</div>`).join('')}${add(`groups.${n}.opts`,'Opção')}</div>`).join('')}${add('groups','Grupo de adicionais')}</div>`;
  if(d.type==='kg')return `<div class="fgrid"><label class="fld"><span class="fl">Preço por quilo</span>${money('price',d.price)}</label><label class="fld"><span class="fl">Tara do prato (g)</span><input type="number" min="0" data-f="tare" value="${d.tare}"></label><label class="fld"><span class="fl">Peso mínimo (g)</span><input type="number" min="0" data-f="minW" value="${d.minW}"></label></div><p class="hint">Vendido pela balança, no caixa ou no totem. Não baixa estoque.</p>`;
  return `<div class="cdp-sec"><p class="fl">Etapas do combo <small>uma escolha em cada, na ordem das setas</small></p>${d.combo.map((s,n)=>`<div class="cdp-step"><div class="cdp-or st">${move(n,d.combo.length,'etapa')}${txt(`combo.${n}.n`,s.n,'Ex.: Bebida','Nome da etapa')}${x(`combo.${n}`,'Remover etapa')}</div><div class="cdp-chk">${items.map(v=>`<label class="chk3"><input type="checkbox" data-step="${n}" value="${v.id}" ${s.opts.includes(v.id)?'checked':''}><span>${esc(v.name)}</span></label>`).join('')}</div></div>`).join('')}${add('combo','Etapa')}<p class="hint">O preço é o do combo (${foodMoney(d.price)}), qualquer que seja a escolha.</p></div>`;};
 /* como o cartão sai no totem, com as abas das etapas quando é combo */
 const preview=()=>{const v=d.type==='un'?d.sizes.map(s=>s.price).filter(Boolean):[],a=v.length?Math.min(...v):d.price,more=d.type==='un'&&(v.length>1||d.groups.length);
  const tabs=d.type==='combo'?d.combo.map((s,n)=>`${n+1}. ${s.n||'Etapa'}`):d.type==='un'?[...(d.sizes.length?['Tamanho']:[]),...d.groups.map(g=>g.n||'Grupo')]:[];
  return `<p class="fl">Como sai no totem</p><div class="cdp-pvw">${cdpTCard(k,{...i,photo:d.photo,desc:d.desc,weight:d.type==='kg'},`${more?'<i>a partir de</i> ':''}${foodMoney(a)}${d.type==='kg'?'/kg':''}`)}<div class="cdp-pvs">${tabs.length?`<span class="hint">${d.type==='combo'?'Abas do combo':'Etapas ao tocar'}</span>${tabs.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}`:'<span class="hint">Um toque já coloca no pedido.</span>'}</div></div>`;};
 const phHtml=()=>d.photo?`<img src="${d.photo}" alt="">`:ic('image',24);
 const html=`${dlgHead('Opções de venda',esc(i.name))}<form id="foOpt" class="cdp-optf" novalidate>
  ${withPhoto?`<div class="cdp-photo"><span class="fd-phb" id="foPh">${phHtml()}</span><span class="dkt"><b>Foto do produto</b><span>Ilustrativa, quadrada. Sem foto, aparece o ícone da categoria.</span><span class="cdp-phbtn"><label class="btn sec sm">Trocar foto<input type="file" accept="image/*" id="foFile" hidden></label><button type="button" class="lnk" id="foPhX">Remover</button></span></span></div><label class="fld"><span class="fl">Texto curto no cartão <small>opcional</small></span><input data-f="desc" value="${esc(d.desc)}" maxlength="60" autocomplete="off"></label>`:''}
  <div><p class="fl">Como é vendido</p><div class="segc" id="foType">${[['un','Por unidade'],['kg','Por quilo'],['combo','Combo']].map(([v,l])=>`<button type="button" data-type="${v}" aria-pressed="${d.type===v}">${l}</button>`).join('')}</div></div>
  <div id="foBody">${body()}</div>
  <div class="cdp-sec"><p class="fl">Onde imprime <small>a impressora de cada destino é escolhida no aparelho</small></p><div class="cdp-chk">${CDP_PRINT.map(([p,n])=>`<label class="chk3"><input type="checkbox" data-print="${p}" ${d.print.includes(p)?'checked':''}><span>${n}</span></label>`).join('')}</div></div>
  <label class="tog"><input type="checkbox" name="note" ${d.note?'checked':''}><span class="sw"></span><span><b>Aceita observação</b><small>Ex.: sem cebola</small></span></label>
  <div id="foPrev" class="cdp-sec">${preview()}</div>
  <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Salvar</button></div></form>`;
 if(stacked)openDlgTop(html,'lg');else openDlg(html,'lg');
 const f=$('#foOpt'),prev=()=>{$('#foPrev').innerHTML=preview();},paint=()=>{$('#foBody').innerHTML=body();prev();};
 /* caminho 'groups.0.opts.1.price' dentro do rascunho */
 const at=p=>p.reduce((o,key)=>o[key],d),set=(path,v)=>{const p=path.split('.'),last=p.pop();at(p)[last]=v;};
 const readFile=(file,then)=>{if(!file)return;const r=new FileReader();r.onload=()=>then(r.result);r.readAsDataURL(file);};
 f.addEventListener('input',e=>{const t=e.target;if(!t.dataset.f)return;if(t.dataset.money!==undefined){const c=cdpCents(t.value);t.value=c?cdpBrl(c):'';set(t.dataset.f,c);}else set(t.dataset.f,t.type==='number'?+t.value||0:t.value);prev();});
 f.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.step!==undefined){const s=d.combo[+t.dataset.step];s.opts=t.checked?[...s.opts,t.value]:s.opts.filter(v=>v!==t.value);}
  if(t.dataset.print){d.print=t.checked?[...d.print,t.dataset.print]:d.print.filter(v=>v!==t.dataset.print);}
  if(t.id==='foFile')readFile(t.files[0],src=>{d.photo=src;$('#foPh').innerHTML=phHtml();prev();});
  if(t.dataset.optph)readFile(t.files[0],src=>{set(t.dataset.optph,src);paint();});});
 f.addEventListener('click',e=>{const t=e.target.closest('[data-type],[data-add],[data-rm],[data-mv],#foPhX');if(!t)return;
  if(t.id==='foPhX'){d.photo='';$('#foPh').innerHTML=phHtml();prev();return;}
  if(t.dataset.type){d.type=t.dataset.type;$$('#foType button').forEach(b=>b.setAttribute('aria-pressed',b===t));}
  if(t.dataset.add){const p=t.dataset.add.split('.'),list=at(p),leaf=p[p.length-1];list.push(leaf==='combo'?{n:'',opts:[]}:leaf==='groups'?{n:'',min:0,max:1,opts:[{n:'',price:0,photo:''}]}:leaf==='opts'?{n:'',price:0,photo:''}:{n:'',price:0});}
  if(t.dataset.rm){const p=t.dataset.rm.split('.'),n=+p.pop();at(p).splice(n,1);}
  if(t.dataset.mv){const [n,dir]=t.dataset.mv.split('|').map(Number);d.combo.splice(n+dir,0,d.combo.splice(n,1)[0]);}
  paint();});
 f.addEventListener('submit',e=>{e.preventDefault();
  if(d.type==='un'){
   if(d.sizes.some(s=>!s.n.trim()||!s.price))return toast('Cada tamanho precisa de nome e preço');
   for(const g of d.groups){if(!g.n.trim()||!g.opts.length||g.opts.some(o=>!o.n.trim()))return toast('Cada grupo precisa de nome e de opções com nome');
    if(g.max<1||g.min>g.max||g.min>g.opts.length)return toast(`${g.n}: o mínimo não pode passar do máximo nem do número de opções`);}}
  if(d.type==='kg'&&!d.price)return toast('Informe o preço por quilo');
  if(d.type==='combo'&&(!d.combo.length||d.combo.some(s=>!s.n.trim()||!s.opts.length)))return toast('Cada etapa do combo precisa de nome e de ao menos um produto');
  const was=i.weight;['sizes','groups','combo','weight','tare','minW'].forEach(p=>delete i[p]);
  if(d.type==='un'){if(d.sizes.length){i.sizes=d.sizes;i.price=d.sizes[0].price;}if(d.groups.length)i.groups=d.groups;}
  if(d.type==='combo')i.combo=d.combo;
  if(d.type==='kg'){Object.assign(i,{weight:true,price:d.price,tare:d.tare,minW:d.minW});if(!was){i.keep={stock:i.stock,min:i.min};i.stock=0;i.min=-1;}}
  else if(was){Object.assign(i,i.keep||{stock:0,min:10});delete i.keep;}
  i.print=d.print;i.askNote=f.elements.namedItem('note').checked;if(withPhoto){i.photo=d.photo;i.desc=d.desc.trim();}
  if(stacked){closeDlgTop();const pr=$('#foodForm [name=price]');if(pr)pr.value=cdpBrl(i.price);const ol=$('#foodForm .cdp-optline .cdp-tags');if(ol)ol.innerHTML=foodTags(i)||'Por unidade, sem tamanhos nem adicionais';}else closeDlg();
  render();toast('Opções de venda salvas');});}

/* ================= Comandas (Cafeteria e Restaurante) ================= */
const CO_ST={livre:['Livre','off'],aberta:['Aberta','info'],pagando:['Em pagamento','warn'],perdida:['Perdida','bad']};
const coNo=n=>String(n).padStart(3,'0');
const coLine=(k,name,q,t,o,size)=>{const i=cdpByName(k,name);if(!i)return null;const u=size?cdpBase(i,size):i.price,w=i.weight;return {n:i.name+(size?' '+size:''),id:i.id,q:w?(q/1000).toLocaleString('pt-BR',{minimumFractionDigits:3})+' kg':q+'×',v:w?Math.round(u*q/1000):u*q,t,o};};
const COMANDAS={};
[['cafe',1,40,[[3,'16:52',[['Café coado',2,'16:52','Caixa','M'],['Pão de queijo',2,'16:53','Caixa']]],[7,'17:05',[['X-salada',1,'17:05','Caixa'],['Refrigerante lata',1,'17:05','Caixa'],['Bolo no quilo',180,'17:21','Balança']]],[12,'17:18',[['Cappuccino',2,'17:18','Caixa']]],[18,'17:30',[['Coxinha',3,'17:30','Caixa'],['Suco natural',2,'17:33','Caixa']]]],18,23],
 ['rest',101,140,[[104,'12:14',[['Comida no quilo',452,'12:14','Balança'],['Suco natural',1,'12:16','Caixa']]],[109,'12:31',[['Comida no quilo',610,'12:31','Balança']]],[115,'12:40',[['Comida no quilo',388,'12:40','Balança'],['Água',1,'12:40','Balança']]]],115,127]
].forEach(([k,a,b,open,pay,lost])=>{
 COMANDAS[k]={cards:Array.from({length:b-a+1},(_,x)=>({num:a+x,st:'livre',since:'',lines:[],log:[]})),paid:[]};
 const C=COMANDAS[k],card=n=>C.cards.find(c=>c.num===n);
 open.forEach(([n,since,L])=>{const c=card(n);Object.assign(c,{st:n===pay?'pagando':'aberta',since,lines:L.map(l=>coLine(k,...l)).filter(Boolean)});c.log=[['Aberta',`Hoje às ${since}`]];if(n===pay)c.log.unshift(['Em pagamento',`No Alva Totem · hoje às 17:44`]);});
 Object.assign(card(lost),{st:'perdida',why:'Cliente avisou que perdeu o cartão no estacionamento',log:[['Marcada como perdida','Camila Sousa · 27/09/2026']]});
 C.paid=[[a+1,'12:41',3450,'Alva Totem','Pix'],[a+4,'13:02',1800,'PDV','Dinheiro'],[a+9,'14:20',5120,'Alva Totem','Cartão'],[a+1,'15:47',1200,'PDV','Cartão']].map(([num,t,v,where,m])=>({num,t,v,where,m}));
});
const coSum=c=>c.lines.reduce((n,l)=>n+l.v,0);
function comPage(k){const C=COMANDAS[k];if(!C)return foodHead(k,'Comandas','Este módulo não usa comanda');
 const cur=S.coNum&&C.cards.find(c=>c.num===S.coNum);if(cur)return coDetail(k,cur);
 const open=C.cards.filter(c=>c.st==='aberta'||c.st==='pagando'),lost=C.cards.filter(c=>c.st==='perdida'),tot=open.reduce((n,c)=>n+coSum(c),0);
 const body=S.coTab==='all'?`<section class="card cdp-box rise" style="--d:3"><div class="cdp-leg">${Object.values(CO_ST).map(([l,t])=>foodPill(l,t)).join('')}</div><div class="cdp-cards">${C.cards.map(c=>`<button type="button" class="cdp-co ${c.st}" data-a="coOpen" data-v="${c.num}"><b>${coNo(c.num)}</b><span>${c.st==='livre'?'Livre':c.st==='perdida'?'Perdida':foodMoney(coSum(c))}</span></button>`).join('')}</div></section>`:
  S.coTab==='paid'?`<section class="card mtab rise" style="--d:3"><div class="trow cdp-pd thead"><span>Comanda</span><span>Paga às</span><span>Onde</span><span>Pagamento</span><span>Total</span></div>${C.paid.slice().reverse().map(p=>`<div class="trow cdp-pd" data-a="coOpen" data-v="${p.num}" tabindex="0"><span class="hn"><b>${coNo(p.num)}</b></span><span class="cdp-c">${p.t}</span><span class="cdp-c">${p.where}</span><span class="cdp-c">${p.m}</span><span class="ts"><b>${foodMoney(p.v)}</b></span></div>`).join('')}</section>`:
  `<section class="card mtab rise" style="--d:3">${open.length?`<div class="trow cdp-ab thead"><span>Comanda</span><span>Itens</span><span>Último lançamento</span><span>Total</span><span>Situação</span></div>${open.map(c=>`<div class="trow cdp-ab" data-a="coOpen" data-v="${c.num}" tabindex="0"><span class="hn"><b>${coNo(c.num)}</b><span>aberta às ${c.since}</span></span><span class="cdp-c">${esc(c.lines.map(l=>l.n).join(', '))}</span><span class="cdp-c">${c.lines[c.lines.length-1].t} · ${c.lines[c.lines.length-1].o}</span><span class="cdp-c"><b>${foodMoney(coSum(c))}</b></span><span class="ts">${foodPill(...CO_ST[c.st])}</span></div>`).join('')}`:'<div class="mempty"><p>Nenhuma comanda aberta.</p></div>'}</section>`;
 return foodHead(k,'Comandas','Cartões numerados que guardam o consumo até pagar',`<button class="btn sec" data-a="coPrint" data-v="${k}">${ic('printer',15)}Imprimir cartões</button><button class="btn pri" data-a="coGen" data-v="${k}">${ic('plus',15,2.2)}Gerar cartões</button>`)
 +foodKpis([['Cartões',C.cards.length,`${coNo(C.cards[0].num)} a ${coNo(C.cards[C.cards.length-1].num)}`],['Abertas',open.length,`${foodMoney(tot)} a receber`],['Pagas hoje',C.paid.length,foodMoney(C.paid.reduce((n,p)=>n+p.v,0))],['Perdidas',lost.length,'bloqueadas',lost.length?'var(--st-rec)':'']])
 +sxSeg('coTab',[['open','Abertas',open.length],['all','Todos os cartões',C.cards.length],['paid','Pagas hoje',C.paid.length]],S.coTab)+body;}
function coDetail(k,c){const T=S.coT,paid=COMANDAS[k].paid.filter(p=>p.num===c.num);
 const head=joHead(null,`<span class="soft">${esc(FOOD_STORES[k].name)}</span>${ic('chevR',13,2)}<button class="lnk back" data-a="coBack">Comandas</button>${ic('chevR',13,2)}<span>${coNo(c.num)}</span>`,'Comanda '+coNo(c.num),
  c.st==='perdida'?`Bloqueada: ${esc(c.why||'')}`:c.st==='pagando'?'Travada enquanto o pagamento acontece. Ninguém lança nem paga em outro aparelho.':c.st==='aberta'?`Aberta às ${c.since}. Vale só neste ponto de venda.`:'Livre para uso.',
  [[foodMoney(coSum(c)),'Total'],[c.lines.length,'Lançamentos'],[c.since||'—','Aberta às'],[paid.length,'Pagas hoje']],
  [['cons','Consumo','coT',c.lines.length],['hist','Histórico','coT']],T,foodPill(...CO_ST[c.st]),
  c.st==='perdida'?`<button class="btn pri" data-a="coUnlock" data-v="${k}">Desbloquear</button>`:c.st==='pagando'?'':`<button class="btn sec" data-a="coLost" data-v="${k}">${ic('lock',14)}Marcar como perdida</button>`);
 const hist=[...c.log,...paid.slice().reverse().map(p=>['Paga · '+foodMoney(p.v),`${p.where} · ${p.m} · hoje às ${p.t}`])];
 return head+`<div class="cdp-body rise" style="--d:2"><section class="card cdp-box">${T==='hist'?(hist.length?hist.map(h=>`<div class="cdp-rc"><span class="dkt"><b>${esc(h[0])}</b><span>${esc(h[1])}</span></span></div>`).join(''):'<div class="mempty"><p>Sem histórico hoje.</p></div>'):
  (c.lines.length?`${c.lines.map(l=>{const i=cdpItem(k,l.id);return `<div class="cdp-rc">${i?cdpThumb(k,i,36):''}<span class="dkt"><b>${esc(l.q)} ${esc(l.n)}</b><span>${l.t} · lançado ${l.o==='Balança'?'na balança':'no caixa'}</span></span><b>${foodMoney(l.v)}</b></div>`;}).join('')}<div class="cdp-rc tot"><span class="dkt"><b>Total</b></span><b>${foodMoney(coSum(c))}</b></div><p class="hint">Só o operador, no caixa, tira item da comanda, e com motivo.</p>`:'<div class="mempty"><p>Sem consumo.</p></div>')}</section></div>`;}
function coLostDlg(k){const c=COMANDAS[k].cards.find(x=>x.num===S.coNum);
 const f=cdpForm('Marcar como perdida',`Comanda ${coNo(c.num)}`,`<p class="hint">O cartão deixa de ser aceito no caixa, no totem e na balança.${c.lines.length?` O consumo de ${foodMoney(coSum(c))} continua guardado para cobrar no caixa.`:''}</p><label class="fld"><span class="fl">Motivo</span><textarea class="ta" name="why" rows="2" maxlength="200" placeholder="Ex.: o cliente perdeu o cartão"></textarea><span class="err"></span></label>`,'Marcar como perdida',f=>{
  const why=f.why.value.trim();if(!why)return cdpNeed(f,f.why,'Escreva o motivo');c.st='perdida';c.why=why;c.log.unshift(['Marcada como perdida',`${CDP_BY} · ${cdpWhen(CDP_NOW)}`]);toast(`Comanda ${coNo(c.num)} bloqueada`);});}
function coGenDlg(k){const C=COMANDAS[k],next=C.cards[C.cards.length-1].num+1;
 cdpForm('Gerar cartões','Cada cartão tem número e código de barras',`<label class="fld"><span class="fl">Do número</span><input value="${coNo(next)}" readonly></label><label class="fld"><span class="fl">Até o número</span><input name="ate" type="number" min="${next}" max="${next+199}" value="${next+9}"><span class="err"></span></label>`,'Gerar cartões',f=>{
  const to=+f.ate.value;if(!(to>=next&&to<=next+199))return cdpNeed(f,f.ate,`Informe de ${next} a ${next+199}`);for(let n=next;n<=to;n++)C.cards.push({num:n,st:'livre',since:'',lines:[],log:[]});toast(cdpPl(to-next+1,'cartão gerado','cartões gerados'));});}

/* ---------- ações ---------- */
CAFE_PAGES.cardapios=cdpPage;REST_PAGES.cardapios=cdpPage;SHOP_PAGES.cardapios=cdpPage;SOCIAL_PAGES.cardapios=cdpPage;
CAFE_PAGES.comandas=comPage;REST_PAGES.comandas=comPage;
{const _n=A.nav;A.nav=function(v){S.cdpId=null;S.coNum=null;return _n.apply(this,arguments);};}
{const _a=foodAfter;foodAfter=function(){_a.apply(this,arguments);if(/-(cardapios|comandas)$/.test(S.active))requestAnimationFrame(tabInd);};}
const cdpK=()=>foodStore();
Object.assign(A,{
 cdpTab:v=>{S.cdpTab=v;fRe();},cdpT:v=>{S.cdpT=v;fRe();},cdpCh:v=>{S.cdpCh=v;fRe();},
 cdpScr:v=>{S.cdpScr=v;S.cdpStep=0;fRe();},cdpStep:v=>{S.cdpStep=+v;fRe();},cdpCatSel:v=>{S.cdpCatSel=+v;fRe();},cdpPrevItem:v=>{S.cdpPrev=v;S.cdpStep=0;S.cdpScr='item';fRe();},
 cdpLook:k=>cdpLookDlg(k),cdpBack:v=>{const [k,id]=v.split('|');cdpBackDlg(k,id);},
 cdpOpen:v=>{S.cdpId=v;S.cdpT='montar';S.cdpCatSel=0;S.cdpPrev='';S.cdpScr='menu';render();window.scrollTo({top:0});},cdpBack:()=>{S.cdpId=null;render();},
 cdpNew:k=>cdpNewDlg(k),
 cdpRename:k=>{const m=cdpCur(k);cdpForm('Renomear cardápio',FOOD_STORES[k].name,cdpNameFld(m.n,'Nome do cardápio'),'Salvar',f=>{const n=f.nome.value.trim();if(!n)return cdpNeed(f,f.nome,'Dê um nome ao cardápio');if(MENUS[k].some(x=>x!==m&&norm(x.n)===norm(n)))return cdpNeed(f,f.nome,'Já existe um cardápio com esse nome');m.n=n;});},
 cdpDel:k=>{const m=cdpCur(k);confirmDel({title:`Excluir ${m.n}?`,body:'Este rascunho nunca foi publicado. Os produtos continuam no cadastro.',label:'Excluir',onConfirm:()=>{MENUS[k].splice(MENUS[k].indexOf(m),1);S.cdpId=null;render();toast('Cardápio excluído');}});},
 cdpMove:v=>{const p=v.split('|'),m=cdpCur(cdpK()),list=p[0]==='c'?m.cats:m.cats[+p[1]].items,n=+p[p.length-2],to=n+ +p[p.length-1];if(to<0||to>=list.length)return;list.splice(to,0,list.splice(n,1)[0]);fRe();},
 cdpCatNew:k=>cdpCatNewDlg(k),
 cdpCatName:v=>{const [k,ci]=v.split('|');cdpCatNewDlg(k,+ci);},
 cdpCatDel:v=>{const [k,ci]=v.split('|'),m=cdpCur(k),c=m.cats[+ci];confirmDel({title:`Tirar ${c.n} do cardápio?`,body:'Os produtos continuam no cadastro. Nada muda nos aparelhos até publicar.',label:'Tirar',onConfirm:()=>{m.cats.splice(+ci,1);fRe();toast('Categoria tirada do rascunho');}});},
 cdpAddItem:v=>{const [k,ci]=v.split('|');cdpAddItemDlg(k,+ci);},
 cdpItemDel:v=>{const [ci,ii,k]=v.split('|');cdpCur(k).cats[+ci].items.splice(+ii,1);fRe();toast('Produto tirado do rascunho');},
 cdpPriceEdit:v=>{const [k,ci,ii]=v.split('|');cdpPriceDlg(k,+ci,+ii);},
 cdpDay:v=>{const m=cdpCur(cdpK()),d=+v;m.days=m.days.includes(d)?m.days.filter(x=>x!==d):[...m.days,d].sort();fRe();},
 cdpPub:k=>cdpPubDlg(k),
 cdpDevMenu:v=>cdpDevMenuDlg(...v.split('|')),
 cdpPause:v=>{const [k,id]=v.split('|'),s=cdpDevOf(k,id);s.paused=!s.paused;fRe();toast(s.paused?'Totem pausado: a tela avisa que está fora de serviço':'Totem de volta');},
 cdpTest:v=>toast(`Teste de impressão enviado para ${v}`),
 cdpEquip:v=>{S.eqTab=v;A.nav('equipamentos');},
 cdpQr:k=>cdpQrDlg(k),cdpQrPrint:()=>{closeDlg();toast('QR enviado para impressão');},
 foodOut:v=>{const [k,id]=v.split('|');if($('.cdp-pick'))closeDlg();foodOutToggle(k,id);},cdpOutPick:k=>cdpOutPickDlg(k),
 foodOpt:v=>{const [k,id,st]=v.split('|');foodOptDlg(k,id,!!st);},
 coTab:v=>{S.coTab=v;fRe();},coT:v=>{S.coT=v;fRe();},
 coOpen:v=>{S.coNum=+v;S.coT='cons';render();window.scrollTo({top:0});},coBack:()=>{S.coNum=null;render();},
 coPrint:k=>toast(`${COMANDAS[k].cards.filter(c=>c.st!=='perdida').length} cartões enviados para impressão`),
 coGen:k=>coGenDlg(k),coLost:k=>coLostDlg(k),
 coUnlock:k=>{const c=COMANDAS[k].cards.find(x=>x.num===S.coNum);c.st=c.lines.length?'aberta':'livre';delete c.why;c.log.unshift(['Desbloqueada',`${CDP_BY} · ${cdpWhen(CDP_NOW)}`]);fRe();toast(`Comanda ${coNo(c.num)} desbloqueada`);}
});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!(t.dataset.cdpch||t.dataset.cdpall!==undefined||t.dataset.cdpt))return;const m=cdpCur(cdpK());if(!m)return;
 if(t.dataset.cdpch)m.ch=t.checked?[...m.ch,t.dataset.cdpch]:m.ch.filter(x=>x!==t.dataset.cdpch);
 else if(t.dataset.cdpall!==undefined)m.allDay=t.checked;
 else if(t.value)m[t.dataset.cdpt]=t.value;
 fRe();});
