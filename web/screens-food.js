/* Cafeteria e Restaurante: demonstração local, sem integração ou caixa de venda. */
const FOOD_DATE='2026-09-30';
const FOOD_STORES={
 cafe:{name:'Cafeteria',icon:'coffee',tone:'damasco',cats:[['salg','Salgados','damasco'],['bolo','Bolos','rosado'],['lan','Lanches','lima'],['agua','Água','ceu'],['beb','Bebidas','menta'],['doc','Doces','salvia'],['caf','Cafés','damasco']],items:[['Coxinha','salg',800,32],['Pão de queijo','salg',600,8],['Bolo de cenoura · fatia','bolo',800,12],['Sanduíche natural','lan',1200,14],['Pipoca · porção','lan',500,0],['Água','agua',400,80],['Refrigerante lata','beb',600,36],['Café expresso','beb',500,45],['Bombom','doc',300,24],['Café coado','caf',500,60],['Cappuccino','caf',1000,40],['X-salada','lan',1800,30],['Combo lanche e refri','lan',2400,30],['Suco natural','beb',900,25]]},
 rest:{name:'Restaurante',icon:'chef',tone:'menta',cats:[['alm','Almoço','damasco'],['mar','Marmitas','lima'],['sob','Sobremesas','rosado'],['agua','Água','ceu'],['beb','Bebidas','menta']],items:[['Almoço · prato completo','alm',3900,46],['Marmita completa','mar',2900,18],['Pudim · porção','sob',900,7],['Mousse de maracujá','sob',800,10],['Água','agua',400,65],['Refrigerante lata','beb',600,28],['Suco natural','beb',900,20]]}
};
const FOOD_SALES=[],FOOD_MOVES=[];
let foodSequence=0;
Object.entries(FOOD_STORES).forEach(([key,store],si)=>{
 store.cats=store.cats.map(([id,name,tone])=>({id,name,tone}));
 store.items=store.items.map(([name,cat,price,stock],i)=>({id:key+'-item-'+i,name,cat,price,stock,min:10,active:true,sku:(si?'RE':'CF')+'-'+String(i+1).padStart(3,'0')}));
 for(let month=4;month<=9;month++)for(let day=1;day<=30;day++){
  const date=`2026-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  for(let turn=0;turn<3;turn++){
   const idx=(day+turn+month)%store.items.length,second=(idx+3)%store.items.length;
   const lines=[idx,second].map((ix,j)=>{const it=store.items[ix];return {item:it.id,name:it.name,cat:it.cat,qty:1+(day+turn+j)%3,price:it.price};});
   const status=day===12&&turn===0?'cancelled':day===21&&turn===1?'cancelled':'completed';
   const method=status==='refunded'?'Pix':['Pix','Cartão','Pix','Dinheiro'][(day+turn)%4];
   const total=lines.reduce((n,l)=>n+l.qty*l.price,0),pending=month===9&&day>=28&&method==='Cartão'&&status==='completed';
   FOOD_SALES.push({id:(si?'RE':'CF')+'-'+String(++foodSequence).padStart(4,'0'),store:key,date,time:`${si?12+turn:16+turn}:${String(10+(day%4)*10).padStart(2,'0')}`,lines,status,method,total,fee:method==='Cartão'?Math.round(total*.025):0,settled:!pending,settlement:pending?'2026-10-02':date});
  }
 }
 store.items.forEach((it,i)=>{
  const sold=FOOD_SALES.filter(s=>s.store===key&&s.status!=='cancelled').flatMap(s=>s.lines).filter(l=>l.item===it.id).reduce((n,l)=>n+l.qty,0);
  FOOD_MOVES.push({id:'opening-'+it.id,store:key,item:it.id,date:'2026-04-01',kind:'entry',qty:it.stock+sold-20,reason:'Saldo inicial'});
  FOOD_MOVES.push({id:'supply-'+it.id,store:key,item:it.id,date:'2026-09-25',kind:'entry',qty:20,reason:'Compra / reposição'});
 });
});
/* foto ilustrativa dos produtos de exemplo (desenho gerado aqui, como os retratos das pessoas) */
const foodArt=kind=>{const can=(x,y)=>`<rect x="${x}" y="${y}" width="16" height="30" rx="4" fill="#c0392b"/><rect x="${x+2}" y="${y-3}" width="12" height="4" rx="2" fill="#c9d1d6"/><path d="M${x} ${y+12}q8 6 16 0v6q-8 6-16 0z" fill="#fff"/>`;
 const burger=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M4 22C4 8 16 3 26 3s22 5 22 19z" fill="#d9952f"/><path d="M3 24q6 6 12 0t12 0 12 0 10 0v4H3z" fill="#5da23a"/><rect x="5" y="28" width="42" height="5" rx="2" fill="#d9432f"/><rect x="4" y="33" width="44" height="7" rx="3.5" fill="#7a4326"/><path d="M5 41h42c0 6-6 8-10 8H15c-4 0-10-2-10-8z" fill="#e2a23e"/></g>`;
 const cup=(liq,extra)=>`<ellipse cx="30" cy="50" rx="22" ry="5" fill="#cfd8de"/><path d="M15 27h30v9c0 8-7 13-15 13s-15-5-15-13z" fill="#fff"/><path d="M45 30h3a6 6 0 0 1 0 12h-5" fill="none" stroke="#fff" stroke-width="3.5"/><ellipse cx="30" cy="27" rx="15" ry="4" fill="${liq}"/>${extra}<path d="M25 8q-4 5 0 9t0 8M35 8q-4 5 0 9" fill="none" stroke="#a9b4bc" stroke-width="2" stroke-linecap="round"/>`;
 const A={
  coffee:['#f3e6da',cup('#5b3320','')],
  cappu:['#efe3d3',cup('#c99a6b','<path d="M30 29.500l-5-3q2-3 5-1 3-2 5 1z" fill="#fff"/>')],
  pdq:['#fdf0d5','<g fill="#e6b04a"><circle cx="22" cy="38" r="13"/><circle cx="43" cy="40" r="12"/><circle cx="33" cy="24" r="12"/></g><g fill="#c78a2c"><circle cx="19" cy="35" r="2"/><circle cx="30" cy="20" r="2"/><circle cx="45" cy="37" r="2"/><circle cx="37" cy="27" r="1.500"/><circle cx="25" cy="43" r="1.500"/></g>'],
  coxinha:['#fbe8d2','<path d="M24 12c3 7 15 14 15 27a15 13 0 0 1-30 0c0-13 12-20 15-27z" fill="#d98a2b"/><path d="M44 24c2 5 11 10 11 20a11 10 0 0 1-22 0c0-10 9-15 11-20z" fill="#c2741f"/><circle cx="19" cy="34" r="1.500" fill="#f2b766"/><circle cx="26" cy="44" r="1.500" fill="#f2b766"/><circle cx="46" cy="40" r="1.500" fill="#f2b766"/>'],
  burger:['#eef4dd',burger(6,7,1)],
  combo:['#e6f0f7',burger(2,16,.78)+can(43,20)],
  juice:['#fff0d9','<path d="M19 20h26l-4 34H23z" fill="#fff"/><path d="M21 27h22l-3 25H24z" fill="#f29a1f"/><path d="M34 46l8-36 7 2" fill="none" stroke="#2f8f5b" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="7" fill="#f7b731"/>'],
  soda:['#fbe3e0',can(24,17)],
  water:['#e1f1fb','<rect x="27" y="8" width="10" height="7" rx="2" fill="#2f7de1"/><path d="M27 15h10l5 10v28a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V25z" fill="#a9d8f5"/><rect x="22" y="32" width="20" height="11" fill="#fff"/>'],
  cake:['#fbe6ef','<path d="M10 30l36-13 8 13z" fill="#f6c6d8"/><path d="M10 30h44v20H10z" fill="#e8b15a"/><path d="M10 38h44v4H10z" fill="#8a4b2a"/><circle cx="42" cy="17" r="4" fill="#c0392b"/>'],
  plate:['#e8f3ea','<circle cx="32" cy="33" r="25" fill="#fff"/><circle cx="32" cy="33" r="20" fill="#f1f4f5"/><ellipse cx="24" cy="28" rx="10" ry="8" fill="#e9e1c9"/><ellipse cx="41" cy="29" rx="9" ry="8" fill="#7a3f2a"/><ellipse cx="30" cy="43" rx="10" ry="7" fill="#5da23a"/><circle cx="43" cy="42" r="5" fill="#d9432f"/>'],
  book:['#e3ecf5','<rect x="17" y="9" width="32" height="46" rx="3" fill="#07486e"/><rect x="17" y="9" width="6" height="46" fill="#052f48"/><rect x="28" y="19" width="16" height="3" fill="#f2d38b"/><rect x="31" y="26" width="10" height="2" fill="#f2d38b"/><path d="M36 34v12M31 38h10" stroke="#f2d38b" stroke-width="2.500"/>'],
  shirt:['#e6efec','<path d="M23 11l-15 9 6 12 6-3v25h24V29l6 3 6-12-15-9c-2 4-5 6-9 6s-7-2-9-6z" fill="#52837a"/><circle cx="32" cy="31" r="5" fill="#f2d38b"/>'],
  bacon:['#fbe6e0','<g fill="none" stroke-width="6" stroke-linecap="round"><path d="M12 24q8-8 16 0t16 0 10 0" stroke="#b23a2a"/><path d="M12 36q8-8 16 0t16 0 10 0" stroke="#e8a58a"/><path d="M12 48q8-8 16 0t16 0 10 0" stroke="#b23a2a"/></g>'],
  egg:['#eaf1f4','<path d="M13 34c0-13 13-20 23-16s19 10 14 21-17 14-27 10-10-9-10-15z" fill="#fff"/><circle cx="32" cy="34" r="9" fill="#f5b52a"/>'],
  mug:['#f7ebe0','<path d="M14 18h29v30a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#bb7136"/><path d="M43 24h4a8 8 0 0 1 0 17h-4" fill="none" stroke="#bb7136" stroke-width="4"/><path d="M28 27v16M22 33h12" stroke="#fff" stroke-width="3"/>']
 }[kind];
 return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${A[0]}"/>${A[1]}</svg>`);};
/* venda por peso entra depois do histórico: comida por quilo não baixa estoque */
FOOD_STORES.cafe.items.push({id:'cafe-kg',name:'Bolo no quilo',cat:'bolo',price:4990,stock:0,min:-1,active:true,sku:'CF-KG1',weight:true,tare:120,minW:50});
FOOD_STORES.rest.items.push({id:'rest-kg',name:'Comida no quilo',cat:'alm',price:5990,stock:0,min:-1,active:true,sku:'RE-KG1',weight:true,tare:350,minW:50});
(()=>{const C=FOOD_STORES.cafe.items,R=FOOD_STORES.rest.items,by=(l,n)=>l.find(i=>i.name===n),set=(l,n,o)=>Object.assign(by(l,n),o);
 [['Coxinha','coxinha'],['Pão de queijo','pdq'],['Café coado','coffee'],['Cappuccino','cappu'],['X-salada','burger'],['Combo lanche e refri','combo'],['Suco natural','juice'],['Refrigerante lata','soda'],['Água','water'],['Bolo no quilo','cake']].forEach(([n,a])=>set(C,n,{photo:foodArt(a)}));
 [['Comida no quilo','plate'],['Suco natural','juice'],['Refrigerante lata','soda'],['Água','water']].forEach(([n,a])=>set(R,n,{photo:foodArt(a)}));
 /* print: onde o item sai impresso (via do cliente, cozinha, expedição) */
 set(C,'Café coado',{sizes:[{n:'P',price:500},{n:'M',price:700}],print:['cliente','expedicao'],desc:'Coado na hora.'});
 set(C,'Cappuccino',{print:['cliente','expedicao'],desc:'Café, leite vaporizado e canela.'});
 ['Coxinha','Pão de queijo','Suco natural'].forEach(n=>set(C,n,{print:['cliente','expedicao']}));
 set(C,'Suco natural',{desc:'Feito com fruta da estação.'});
 set(C,'X-salada',{groups:[{n:'Quer turbinar?',min:0,max:2,opts:[{n:'Bacon',price:400,photo:foodArt('bacon')},{n:'Ovo',price:300,photo:foodArt('egg')}]}],print:['cliente','cozinha'],askNote:true,desc:'Pão, carne, queijo e salada.'});
 set(C,'Combo lanche e refri',{combo:[{n:'Lanche',opts:[by(C,'X-salada').id]},{n:'Bebida',opts:[by(C,'Refrigerante lata').id]}],print:['cliente','cozinha','expedicao'],desc:'X-salada e refrigerante lata.'});
 set(R,'Suco natural',{print:['cliente','expedicao']});
})();
Object.assign(S,{foodMode:'month',foodMonth:'2026-09',foodDay:FOOD_DATE,foodCat:'all',foodQuery:'',foodStatus:'all',foodMethod:'all',foodItemF:'all',foodMv:'all',foodRows:20});
const foodMoney=n=>R$(n/100);
const foodStore=()=>S.active.startsWith('social-')?'social':S.active.startsWith('shop-')?'shop':S.active.startsWith('rest-')?'rest':'cafe';
const foodCat=(k,id)=>FOOD_STORES[k].cats.find(c=>c.id===id)||{name:'Sem categoria',tone:'salvia'};
const foodItem=(k,id)=>FOOD_STORES[k].items.find(i=>i.id===id);
const foodAmount=a=>a.reduce((n,s)=>n+s.total,0);
const foodPeriod=s=>S.foodMode==='day'?s.date===S.foodDay:s.date.startsWith(S.foodMonth);
/* itens vendidos no totem, saldo negativo, origem das vendas e divergências de exemplo */
const foodOrigin=s=>s.app?'App':s.totemNo?'Totem':s.pdv?'PDV':'Balcão';
/* Reembolso manual (CAF-API-41, SHP-API-54, FND-M-43): a venda cancelada paga no balcão (dinheiro, Pix ou cartão de maquininha solta) é marcada como devolvida por quem cancela
   (o dono da venda), com data, forma e quem marcou. O Financeiro só dá a baixa do lançamento; não aprova nem segura. Pagamento pelo sistema (app, totem) é estornado sozinho pelo provedor. */
const foodRefundable=s=>s.status==='cancelled'&&s.total>0&&!s.app&&!s.totemNo&&['Dinheiro','Pix','Cartão'].includes(s.method)&&!s.refund;
const foodRefundCap=s=>s.refund?`<p class="fd-cap"><b>Devolvida ao cliente.</b> ${dBR(s.refund.d)} · ${esc(s.refund.method)} · marcado por ${esc(s.refund.by)}${s.refund.note?' · '+esc(s.refund.note):''}</p>`:foodRefundable(s)?'<p class="fd-cap"><b>Devolução a marcar.</b> Pago no balcão: devolva o valor ao cliente e marque aqui. O Financeiro só dá a baixa depois.</p>':'';
const foodRefundBtn=s=>foodRefundable(s)?`<button class="btn sec" data-a="foodRefund" data-v="${s.id}" style="margin-right:auto">${ic('undo',14,2)}Marcar como devolvido</button>`:'';
function foodRefundDlg(id){const s=FOOD_SALES.find(x=>x.id===id);if(!s||!foodRefundable(s))return;
 openDlg(`${dlgHead('Marcar como devolvido',`${s.id} · ${foodMoney(s.total)} · ${FOOD_STORES[s.store].name}`)}
  <p class="fi-note">${ic('info',14)}<span>Marque quando o valor já voltou ao cliente. Fica registrado quem marcou e quando, e o Financeiro dá a baixa do lançamento.</span></p>
  <form id="foodRfF" class="fgrid" novalidate>
   <label class="fld"><span class="fl">Data da devolução</span><input type="date" name="d" value="${FOOD_DATE}" max="${FOOD_DATE}"><span class="err"></span></label>
   <label class="fld"><span class="fl">Forma da devolução</span>${selw('forma',['Dinheiro','Pix','Cartão'].map(f=>`<option ${f===s.method?'selected':''}>${f}</option>`).join(''))}</label>
   <label class="fld wide"><span class="fl">Observação <small>opcional</small></span><input name="obs" maxlength="200" autocomplete="off" placeholder="Ex.: devolvido no balcão"></label>
   <div class="dfoot"><button type="button" class="btn sec" data-a="closeDlg">Cancelar</button><button class="btn pri" type="submit">Marcar como devolvido</button></div></form>`,'sm');
 const f=$('#foodRfF');f.addEventListener('submit',ev=>{ev.preventDefault();const d=f.d.value,fl=f.d.closest('.fld'),err=!d?'Informe a data':d>FOOD_DATE?'A data não pode ser futura':'';
  if(err){fl.classList.add('bad');fl.querySelector('.err').textContent=err;return;}
  s.refund={d,method:f.forma.value,note:f.obs.value.trim(),by:'Rafael Pereira'};
  const x=typeof FESTORNOS!=='undefined'&&s.fes?FESTORNOS.find(z=>z.id===s.fes):null;if(x&&x.st!=='ok'){Object.assign(x,{st:'ok',dv:d,df:f.forma.value,obs:s.refund.note,auto:false});fesSaida(x);}
  closeDlg();render();toast('Venda marcada como devolvida');});}
function foodSeedItems(k,si){const st=FOOD_STORES[k];st.items.forEach((it,i)=>{if(i<4){it.totem=true;it.totemCode='TT-'+(si+1)+String(i+1).padStart(2,'0');}});if(st.items[2])st.items[2].stock=-2;}
FOOD_SALES.forEach((s,i)=>{if(s.method!=='Dinheiro'&&i%2===0)s.totemNo='T-'+String(2000+i);});
Object.keys(FOOD_STORES).forEach((k,si)=>foodSeedItems(k,si));
const FOOD_DIV_T={neg:['Estoque negativo','bad','alert'],line:['Linha sem item','warn','box'],price:['Preço diferente','info','tag'],voucher:['Cupom acima do limite','warn','ticket']};
const FOOD_DIV={};
function foodDivSeed(k){const st=FOOD_STORES[k],a=st.items[2],b=st.items[4]||st.items[0],m=x=>(x/100).toLocaleString('pt-BR',{minimumFractionDigits:2});
 return [
  {id:k+'-d1',t:'neg',title:`${a.name} ficou com saldo −2`,sub:'Vendas do totem e do balcão passaram do estoque. Ajuste o saldo.',item:a.id},
  {id:k+'-d2',t:'line',title:k==='rest'?'Almoço executivo (pedido do totem T-2041)':k==='shop'?'Chaveiro Alva (pedido do totem T-2058)':'Suco de uva 300 ml (pedido do totem T-2033)',sub:'O totem vendeu uma linha que não existe no cadastro. A venda foi registrada como veio.',came:k==='rest'?{name:'Almoço executivo',price:3200,totemCode:'T3302'}:k==='shop'?{name:'Chaveiro Alva',price:1500,totemCode:'T3303'}:{name:'Suco de uva 300 ml',price:650,totemCode:'T3301'}},
  {id:k+'-d3',t:'price',title:`${b.name}: R$ ${m(b.price+200)} no totem, R$ ${m(b.price)} no cadastro`,sub:'O preço da venda difere do preço do item. Confira qual vale.',item:b.id}
 ];}
['cafe','rest'].forEach(k=>{FOOD_DIV[k]=foodDivSeed(k);});

const foodFiltered=(k)=>FOOD_SALES.filter(s=>s.store===k&&foodPeriod(s));
const foodValid=a=>a.filter(s=>s.status==='completed');
const foodSummary=a=>{const v=foodValid(a),paid=v.filter(s=>s.settled);return {sold:foodAmount(v),count:v.length,units:v.flatMap(s=>s.lines).reduce((n,l)=>n+l.qty,0),received:paid.reduce((n,s)=>n+s.total-s.fee,0),pending:v.filter(s=>!s.settled).reduce((n,s)=>n+s.total-s.fee,0),fees:paid.reduce((n,s)=>n+s.fee,0),refund:foodAmount(a.filter(s=>s.status==='refunded'))};};
/* ---------- Cafeteria e Restaurante · interface no padrão do Almoxarifado ---------- */
Object.assign(I,{
 croissant:'<path d="m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z"/><path d="m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83"/><path d="M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4"/><path d="m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2"/><path d="M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5"/>',
 cake:'<circle cx="9" cy="7" r="2"/><path d="M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6"/><path d="M16 13H3"/><path d="M16 17H3"/>',
 sandwich:'<path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"/><path d="M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"/><path d="M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"/><path d="m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/><rect width="20" height="4" x="2" y="11" rx="1"/>',
 cupSoda:'<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>',
 cookie:'<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/>',
 utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 3 2h3Zm0 0v7"/>',
 soup:'<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"/>',
 iceCream:'<path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
 pix:'<path d="m12 3 4.5 4.5L12 12 7.5 7.5Z"/><path d="M3 12l4.5-4.5L12 12l-4.5 4.5Z"/><path d="m12 12 4.5-4.5L21 12l-4.5 4.5Z"/><path d="m12 12 4.5 4.5L12 21l-4.5-4.5Z"/>',
 card:'<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
 cash:'<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>'
});
/* cada categoria ganha cor e ícone, como no almoxarifado */
const FOOD_LOOK={salg:['#c25a12','croissant'],bolo:['#db2777','cake'],lan:['#84a516','sandwich'],agua:['#2f7de1','droplet'],beb:['#0ea5a4','cupSoda'],doc:['#7c3aed','cookie'],caf:['#8a5a2b','coffee'],alm:['#c25a12','utensils'],mar:['#1f9a52','soup'],sob:['#db2777','iceCream']};
const FOOD_ICONS=['croissant','cake','sandwich','cookie','iceCream','utensils','soup','cupSoda','droplet','coffee','chef','box'];
Object.assign(FOOD_STORES.cafe,{c:'#c25a12'});Object.assign(FOOD_STORES.rest,{c:'#1f9a52'});
Object.values(FOOD_STORES).forEach(st=>st.cats.forEach(c=>{const l=FOOD_LOOK[c.id]||['#475569','box'];c.c=l[0];c.ic=l[1];}));
const FOOD_PAY={Pix:['pix','#0ea5a4'],'Cartão':['card','#2f7de1'],Dinheiro:['cash','#1f9a52'],Misto:['ticket','#7c3aed']};
const FOOD_ST={ok:['var(--st-int)','var(--st-int-bg)'],warn:['var(--st-sol)','var(--st-sol-bg)'],bad:['var(--st-rec)','var(--st-rec-bg)'],off:['var(--ink-muted)','var(--surface-2)'],info:['var(--brand-text)','var(--brand-soft)']};
const foodPill=(label,kind='ok')=>`<span class="stp" style="--c:${FOOD_ST[kind][0]};--b:${FOOD_ST[kind][1]}"><i></i>${esc(label)}</span>`;
const foodStatus=s=>foodPill({completed:'Concluída',cancelled:'Cancelada'}[s.status],s.status==='completed'?'ok':'off');
/* preço e opções de venda, como aparecem em Itens e nos cardápios */
const foodPriceTxt=i=>{const v=(i.sizes||[]).map(s=>s.price);return i.weight?foodMoney(i.price)+'/kg':v.length?`${foodMoney(Math.min(...v))}${Math.max(...v)>Math.min(...v)?' a '+foodMoney(Math.max(...v)):''}`:foodMoney(i.price);};
const foodPriceCell=i=>{const v=(i.sizes||[]).map(s=>s.price),a=v.length?Math.min(...v):i.price,b=v.length?Math.max(...v):i.price;return `<span class="fd-c fd-v">${foodMoney(a)}${i.weight?'/kg':''}${b>a?`<small class="cdp-upto">até ${foodMoney(b)}</small>`:''}</span>`;};
const foodTags=i=>[i.weight?'Por quilo':'',i.combo?'Combo':'',i.sizes&&i.sizes.length?'Tamanhos '+i.sizes.map(s=>s.n).join(', '):'',i.groups&&i.groups.length?'+ '+i.groups.flatMap(g=>g.opts.map(o=>o.n)).join(', '):''].filter(Boolean).map(t=>`<span class="fd-app">${esc(t)}</span>`).join('')+(i.soldOut?`<span class="fd-app cdp-gone">Acabou · volta: ${esc(i.soldOut.back.toLowerCase())}</span>`:'');
const foodItemSt=i=>!i.active?['Inativo','off']:i.soldOut?['Acabou','bad']:i.weight?['Disponível','ok']:i.stock<0?['Negativo','bad']:!i.stock?['Esgotado','bad']:i.stock<=i.min?['Estoque baixo','warn']:['Disponível','ok'];
const foodCatK=c=>({c:c.c,ic:c.ic,n:c.name});
const foodEmpty=txt=>`<div class="mempty"><p>${txt}</p><span>Escolha outro período ou ajuste os filtros.</span></div>`;
const foodKpis=rows=>`<section class="card kpis4 rise" style="--d:1">${rows.map(([a,b,c,col])=>`<div class="k4"><span class="kl">${a}</span><span class="kv"${col?` style="color:${col}"`:''}>${b}</span><span class="kd">${c}</span></div>`).join('')}</section>`;
const foodPeriodTxt=()=>S.foodMode==='day'?dBR(S.foodDay):monthName(S.foodMonth);
const foodWd=d=>['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'][new Date(d+'T12:00').getDay()];
const foodDayLabel=d=>{const x=new Date(d+'T12:00:00Z');const w=wd(d);return w[0].toUpperCase()+w.slice(1)+', '+x.getUTCDate()+' de '+MONTHS[x.getUTCMonth()];};
function foodToolbar(){const day=S.foodMode==='day',cur=day?S.foodDay===FOOD_DATE:S.foodMonth===FOOD_DATE.slice(0,7);
 return `<div class="fi-mbar fd-tb rise" style="--d:1"><div class="mp"><button class="ibtn" data-a="foodStep" data-v="-1" aria-label="${day?'Dia anterior':'Mês anterior'}">${ic('chevL',16,2)}</button>
  <div class="fd-pkw"><button type="button" class="mp-btn fd-pick" data-a="foodPkMenu" aria-haspopup="dialog">${ic('calendar',16)}<b>${day?foodDayLabel(S.foodDay):monthName(S.foodMonth)}</b>${cur?`<em>${day?'último dia':'mês atual'}</em>`:''}${ic('chevD',14,2)}</button><div class="pop fd-pk" id="fdPk" role="dialog" aria-label="Escolher período"></div></div>
  <button class="ibtn" data-a="foodStep" data-v="1" aria-label="${day?'Próximo dia':'Próximo mês'}">${ic('chevR',16,2)}</button></div>
  <div class="segc" role="group" aria-label="Período"><button data-a="foodMode" data-v="day" aria-pressed="${day}">Por dia</button><button data-a="foodMode" data-v="month" aria-pressed="${!day}">Por mês</button></div>
  ${cur?'':`<button class="lnk" data-a="foodToday">Voltar para ${day?'o último dia':'o mês atual'}</button>`}</div>`;}
const FDPK={y:+FOOD_DATE.slice(0,4),v:FOOD_DATE.slice(0,7)};
function foodPkPaint(){const p=$('#fdPk');if(!p)return;const day=S.foodMode==='day',last=FOOD_DATE.slice(0,7);
 if(!day){const y=FDPK.y;p.innerHTML=`<div class="fd-pk-h"><button type="button" class="ibtn sm" data-a="foodPkNav" data-v="-1" aria-label="Ano anterior">${ic('chevL',14,2)}</button><b>${y}</b><button type="button" class="ibtn sm" data-a="foodPkNav" data-v="1" aria-label="Próximo ano" ${y>=+last.slice(0,4)?'disabled':''}>${ic('chevR',14,2)}</button></div>
  <div class="fd-pk-m">${MONTHS.map((m,i)=>{const ym=`${y}-${String(i+1).padStart(2,'0')}`;return `<button type="button" class="${ym===S.foodMonth?'on':''} ${ym===last?'cur':''}" data-a="foodPkPick" data-v="${ym}" ${ym>last?'disabled':''}>${m.slice(0,3).replace(/^./,c=>c.toUpperCase())}</button>`;}).join('')}</div>
  <div class="fd-pk-f"><button type="button" class="lnk" data-a="foodPkPick" data-v="${last}">Mês atual</button></div>`;return;}
 const v=FDPK.v,[y,m]=v.split('-').map(Number),n=new Date(y,m,0).getDate(),off=new Date(y,m-1,1).getDay(),k=foodStore(),has=new Set(FOOD_SALES.filter(x=>x.store===k&&x.date.startsWith(v)).map(x=>x.date));
 p.innerHTML=`<div class="fd-pk-h"><button type="button" class="ibtn sm" data-a="foodPkNav" data-v="-1" aria-label="Mês anterior">${ic('chevL',14,2)}</button><b>${monthName(v)}</b><button type="button" class="ibtn sm" data-a="foodPkNav" data-v="1" aria-label="Próximo mês" ${v>=last?'disabled':''}>${ic('chevR',14,2)}</button></div>
  <div class="fd-pk-w">${['D','S','T','Q','Q','S','S'].map(x=>`<span>${x}</span>`).join('')}</div>
  <div class="fd-pk-d">${'<span></span>'.repeat(off)}${Array.from({length:n},(_,i)=>{const d=`${v}-${String(i+1).padStart(2,'0')}`;return `<button type="button" class="${d===S.foodDay?'on':''} ${d===FOOD_DATE?'cur':''} ${has.has(d)?'has':''}" data-a="foodPkPick" data-v="${d}" ${d>FOOD_DATE?'disabled':''}>${i+1}</button>`;}).join('')}</div>
  <div class="fd-pk-f"><span class="fd-pk-lg"><i></i>dia com vendas</span><button type="button" class="lnk" data-a="foodPkPick" data-v="${FOOD_DATE}">Último dia</button></div>`;}

function foodPage(){const k=foodStore(),page=S.active.split('-')[1],M={cafe:CAFE_PAGES,rest:REST_PAGES,shop:SHOP_PAGES,social:SOCIAL_PAGES}[k];return (M[page]||M.vis)(k);}
function foodHead(k,title,subtitle,actions='',bar=''){const st=FOOD_STORES[k];return `<header class="ph rise"><div><p class="eb">${esc(st.name)}</p><h1>${title}</h1><p class="lede">${subtitle}</p></div>${actions?`<div class="pact">${actions}</div>`:''}</header>${bar}`;}

const foodSel=(id,label,opts,val)=>`<label class="fd-sel">${ic('sliders',14)}<select id="${id}" aria-label="${label}">${opts.map(([a,b])=>`<option value="${a}" ${val===a?'selected':''}>${b}</option>`).join('')}</select>${ic('chevD',13,2)}</label>`;
const foodChips=(act,cur,list)=>`<div class="chips">${list.map(([v,l,n])=>`<button class="chipf ${cur===v?'on':''}" data-a="${act}" data-v="${v}">${l}<small>${n}</small></button>`).join('')}</div>`;
const foodMore=(n,total,noun)=>`<div class="tfoot"><span>${total} ${noun}</span>${total>n?`<button class="lnk" data-a="foodMore">Mostrar mais</button>`:''}</div>`;

const FOOD_MVT={refund:['Estorno','undo','var(--st-sol)','var(--st-sol-bg)'],entry:['Entrada','arrowR','var(--st-int)','var(--st-int-bg)'],sale:['Venda','ticket','var(--brand-text)','var(--brand-soft)'],correction:['Correção','scale','var(--ink-muted)','var(--surface-2)'],loss:['Perda','alert','var(--st-rec)','var(--st-rec-bg)']};

function foodAfter(){const bind=(id,fn)=>{const el=$('#'+id);if(el)el.onchange=e=>{fn(e.target.value);S.foodRows=20;render();};};bind('foodPeriod',v=>{if(v)S[S.foodMode==='day'?'foodDay':'foodMonth']=v;});bind('foodCategory',v=>S.foodCat=v);bind('foodMethod',v=>S.foodMethod=v);
 const pk=$('#foodPeriod');if(pk)pk.closest('.fd-pick').onclick=e=>{if(e.target!==pk){e.preventDefault();try{pk.showPicker();}catch(_){pk.focus();}}};
 const q=$('#foodSearch');if(q)q.oninput=e=>{S.foodQuery=e.target.value;const pos=e.target.selectionStart;render();const n=$('#foodSearch');n.focus();n.setSelectionRange(pos,pos);};}

const FOODA={foodPkMenu:()=>{const p=$('#fdPk');if(!p)return;const open=!p.classList.contains('open');closePops(p);if(open){FDPK.y=+(S.foodMonth||FOOD_DATE).slice(0,4);FDPK.v=(S.foodDay||FOOD_DATE).slice(0,7);foodPkPaint();}p.classList.toggle('open',open);},
 foodPkNav:v=>{if(S.foodMode==='day'){const [y,m]=FDPK.v.split('-').map(Number),d=new Date(y,m-1+(+v),1);FDPK.v=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;}else FDPK.y+=+v;foodPkPaint();},
 foodPkPick:v=>{if(v.length===7){S.foodMode='month';S.foodMonth=v;}else{S.foodMode='day';S.foodDay=v;}S.foodRows=20;closePops();render();},
 foodToday:()=>{S.foodDay=FOOD_DATE;S.foodMonth=FOOD_DATE.slice(0,7);S.foodRows=20;render();},foodSt:v=>{S.foodStatus=v;S.foodRows=20;render();},foodItF:v=>{S.foodItemF=v;render();},foodMv:v=>{S.foodMv=S.foodMv===v?'all':v;S.foodRows=20;render();},foodMenu:v=>{const p=$('#fdPop-'+v);closePops(p);p.classList.toggle('open');},
 
 
 foodStep:v=>{if(S.foodMode==='month'){S.foodMonth=ymAdd(S.foodMonth,+v);}else{const d=new Date(S.foodDay+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+Number(v));S.foodDay=d.toISOString().slice(0,10);}S.foodRows=20;render();},foodGo:v=>{const [k,p]=v.split('|');S.foodQuery='';S.foodCat='all';S.foodStatus='all';S.foodMethod='all';S.foodItemF='all';S.foodMv='all';S.foodRows=20;closeDlg();A.nav(k+'-'+p);},foodMode:v=>{S.foodMode=v;S.foodRows=20;render();},foodMore:()=>{S.foodRows+=30;render();},foodDaySales:v=>{const[k,d]=v.split('|');S.foodMode='day';S.foodDay=d;FOODA.foodGo(k+'|sales');},};

