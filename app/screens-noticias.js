/* ================= Notícias do membro (COM-APP-02): lista com categorias e detalhe =================
   Protótipo com dados mocados. Da mais nova para a mais antiga; não há lido/não lido. */
const NOTICIAS=[
 {id:'n1',t:'Novo grupo de oração nas quintas-feiras',cat:'Pastoral',d:'28/09/2026',g:'vinho',body:'A partir de outubro, um novo grupo de oração se reúne todas as quintas, às 19h30, na Sala 2. É aberto a toda a igreja e não precisa de inscrição.',link:''},
 {id:'n2',t:'Conferência Missões — programação completa',cat:'Missões',d:'25/09/2026',g:'mar',body:'Saiu a programação da Conferência Missões: uma noite de louvor, palavra e testemunhos com missionários convidados, no Auditório, em 9 de outubro, às 19h30.',link:'alva.app/e/conferencia-missoes'},
 {id:'n3',t:'Culto especial de Ação de Graças',cat:'Culto',d:'20/09/2026',g:'brasa',body:'Vamos agradecer juntos pelo que Deus fez neste ano. Traga a sua família e um testemunho para compartilhar.',link:''},
 {id:'n4',t:'Retiro de Jovens 2026 — Inscrições abertas!',cat:'Eventos',d:'01/09/2026',g:'lima',body:'Dois dias na Chácara Alva com louvor, estudos e comunhão. As vagas são limitadas.',link:'alva.app/e/retiro-de-jovens'}
];
const notiS={cat:'Todas',id:'n1'};
const notiThumb=(n,w,h)=>`<span class="gr-${n.g}" aria-hidden="true" style="width:${w};height:${h};border-radius:12px;flex:none;display:block"></span>`;
V.noticias=()=>{const cats=['Todas',...new Set(NOTICIAS.map(n=>n.cat))],l=NOTICIAS.filter(n=>notiS.cat==='Todas'||n.cat===notiS.cat);
 return nxScreen('Notícias','Avisos e novidades da sua igreja.',`${NOTICIAS.length?nxChips(cats,notiS.cat,'notiCat'):''}
  ${l.length?`<div class="list">${l.map(n=>`<button class="item vrow" data-a="notiOpen" data-v="${n.id}">${notiThumb(n,'64px','48px')}<span class="grow stack" style="gap:3px;min-width:0"><span class="it-title vrt">${esc(n.t)}</span><span class="it-sub">${n.cat} · ${n.d}</span></span></button>`).join('')}</div>`:'<p class="foot" style="text-align:center">Nenhuma notícia por enquanto.</p>'}`);};
V.noticia=()=>{const n=NOTICIAS.find(x=>x.id===notiS.id)||NOTICIAS[0];
 return nxScreen(esc(n.t),n.cat+' · '+n.d,`${notiThumb(n,'100%','170px')}
  <p class="callout" style="margin:0">${esc(n.body)}</p>
  ${n.link?`<button class="btn secondary block" data-a="notiLink" data-v="${n.link}">Abrir o link</button>`:''}`);};
Object.assign(A,{
 notiCat:v=>{notiS.cat=v;softRender();},
 notiOpen:v=>{notiS.id=v;go('noticia');},
 notiLink:v=>toast('info','Abrindo o link',v)
});
APP.push('noticias','noticia');SUBS.push('noticias','noticia');
RAIL.push(['noticias','Mais › Notícias']);$('#railNav').innerHTML=RAIL.map(r=>`<button type="button" data-s="${r[0]}">${r[1]}</button>`).join('');
