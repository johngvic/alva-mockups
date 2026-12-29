/* Peças comuns dos webs de gestão: telas sem mexer no endereço, eventos, janelas e componentes. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dec = (v, c = 2) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const num = s => { let t = String(s == null ? '' : s).replace(/[R$\s]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
const r2 = n => Math.round(n * 100) / 100;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const hora = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const dia = t => { const d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
const diaAno = t => dia(t) + '/' + new Date(t).getFullYear();
const quando = t => (new Date(t).toDateString() === new Date().toDateString() ? 'hoje' : dia(t)) + ' às ' + hora(t);
const haQuanto = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : m < 1440 ? 'há ' + Math.floor(m / 60) + ' h' : 'há ' + Math.floor(m / 1440) + ' d'; };
const pl = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const soma = (l, f) => r2(l.reduce((a, x) => a + f(x), 0));
const novoId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  layers: '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5M2 17.5l10 5 10-5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  kiosk: '<rect x="6" y="2" width="12" height="15" rx="2"/><path d="M12 17v4M8 22h8M10 13h4"/>',
  store: '<path d="M4 10v11h16V10M2 9l2-5h16l2 5a3 3 0 0 1-5 1 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-1z"/><path d="M10 21v-6h4v6"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 14a7 7 0 0 1 4 7"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8"/>',
  plug: '<path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',
  crown: '<path d="M3 7l4.500 4L12 4l4.500 7L21 7l-2 12H5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  menuBook: '<path d="M12 6C9 3 5 4 3 4v15c3 0 6 0 9 2 3-2 6-2 9-2V4c-2 0-6-1-9 2zM12 6v15"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.5 1.500-2.500-.5-1.2.3-2.500 1.700-2.500H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z"/><circle cx="7.500" cy="11" r="1"/><circle cx="11" cy="7.500" r="1"/><circle cx="16" cy="9" r="1"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M15 12h.01"/>',
  ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12"/>',
  scale: '<path d="M5 21h14M12 7v14M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/><circle cx="12" cy="4" r="1.500"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 9H3c0-1 3-2 3-9M10 21h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  alert: '<path d="M12 3.500 2.500 20h19z"/><path d="M12 10v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  pen: '<path d="M4 20h4l11-11-4-4L4 16z"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
  out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v5h-5"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  scan: '<path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M8 8v8M12 8v8M16 8v8"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
};
const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const logoSvg = () => '<svg viewBox="0 0 48 32" width="30" height="20" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"><path d="M5 28.500h38"/><path d="M14 25a10 10 0 0 1 20 0"/><path d="M24 4v5M9 11l4 3.500M39 11l-4 3.500"/></g></svg>';

/* ---------- aplicação ---------- */
const VERSAO = 3;
const App = { cfg: null, db: null, telas: {}, acoes: {}, aba: {}, filtro: {}, nav: false, dlg: null };
const tela = (id, fn) => { App.telas[id] = fn; };
const acao = (nome, fn) => { App.acoes[nome] = fn; };
const prod = () => MARCA[App.cfg.produto].nome;
const apelido = () => MARCA[App.cfg.produto].apelido;
const marcaHtml = () => `<div class="marca">${logoSvg()}<span><b>${esc(prod())}</b><small>“${esc(apelido())}” · gestão</small></span></div>`;

function carregar() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(App.cfg.chave)); } catch (e) { /* sem armazenamento: fica só na memória */ }
  if (!s || s.v !== VERSAO) { s = App.cfg.semear(); s.v = VERSAO; s.dia = ''; }
  const hoje = new Date().toDateString();
  if (s.dia !== hoje) { Object.assign(s, App.cfg.movimentos(s)); s.dia = hoje; }
  App.db = s;
  if (App.cfg.aoCarregar) App.cfg.aoCarregar();
}
function salvar() { try { localStorage.setItem(App.cfg.chave, JSON.stringify(App.db)); } catch (e) { /* ok */ } }

/* A tela fica na memória e no estado do histórico (o voltar funciona), nunca no endereço. */
let telaAtual = location.hash;
const rota = () => { const p = telaAtual.replace(/^#\/?/, '').split('/'); let a = p.slice(1).join('/'); try { a = decodeURIComponent(a); } catch (e) { a = ''; } return { id: p[0] || '', arg: a }; };
function guardaTela(metodo) { try { history[metodo]({ tela: telaAtual }, '', location.pathname + location.search); } catch (e) { /* ok */ } }
function mostraTela() { if (App.dlg) fecha(); desenhar(); window.scrollTo(0, 0); }
function irPara(h) { if (h === telaAtual) { desenhar(); return; } telaAtual = h; guardaTela('pushState'); mostraTela(); }
function ir(id, arg) { App.nav = false; irPara('#/' + id + (arg != null && arg !== '' ? '/' + encodeURIComponent(arg) : '')); }

function desenhar() {
  const raiz = $('#app'), r = rota(), a = document.activeElement;
  const foco = a && a.id && raiz.contains(a) ? { id: a.id, ini: a.selectionStart, fim: a.selectionEnd } : null;
  document.documentElement.dataset.tema = App.db.tema || 'dia';
  document.title = prod() + ' · gestão · protótipo';
  if (!App.db.logado) raiz.innerHTML = r.id === 'criar' ? telaCriar() : telaEntrar();
  else {
    const id = App.telas[r.id] ? r.id : 'inicio';
    raiz.innerHTML = casca(id, App.telas[id](r.arg));
  }
  if (foco) { const el = document.getElementById(foco.id); if (el) { el.focus(); if (foco.ini != null && el.setSelectionRange) { try { el.setSelectionRange(foco.ini, foco.fim); } catch (e) { /* tipo sem seleção */ } } } }
}
const atualizar = () => { salvar(); desenhar(); };

function casca(id, corpo) {
  const db = App.db, u = db.conta || { nome: 'Usuário' };
  const ativo = (App.cfg.pai || {})[id] || id;
  const menu = App.cfg.menu.map(([g, itens]) => `${g ? `<p class="navg">${g}</p>` : ''}${itens.map(([k, i, l]) => `<a class="navi" href="#/${k}" ${k === ativo ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('')}`).join('');
  return `<div class="casca ${App.nav ? 'aberto' : ''}">
    <div class="veu" data-a="navFechar"></div>
    <aside class="lado">${marcaHtml()}
      <div class="emp"><b>${esc(db.empresa.nome)}</b><span>${pl(db.lojas.length, 'loja', 'lojas')}${db.alva.ligado ? ' · ' + MARCA.alva + ' conectado' : ''}</span></div>
      <nav aria-label="Menu">${menu}</nav></aside>
    <div class="meio">
      <header class="barra"><button class="ibtn so-estreito" data-a="navAbrir" aria-label="Abrir o menu">${ic('menu', 20)}</button>
        <label class="lojasel">${ic('store', 16)}<span class="sr">Loja</span><select data-c="lojaSel" id="lojaSel"><option value="">Todas as lojas</option>${db.lojas.map(l => `<option value="${l.id}" ${db.lojaSel === l.id ? 'selected' : ''}>${esc(l.nome)}</option>`).join('')}</select></label>
        <span class="grow"></span>
        <button class="ibtn" data-a="tema" aria-label="Trocar o tema" title="Claro ou escuro">${ic(db.tema === 'noite' ? 'sun' : 'moon')}</button>
        <span class="quem"><span class="av">${esc(u.nome.split(' ').map(x => x[0]).slice(0, 2).join(''))}</span><span class="qn">${esc(u.nome)}</span></span>
        <button class="ibtn" data-a="sair" aria-label="Sair" title="Sair">${ic('out')}</button></header>
      <main class="conteudo">${corpo}</main>
    </div></div>`;
}
acao('navAbrir', () => { App.nav = true; desenhar(); });
acao('navFechar', () => { App.nav = false; desenhar(); });
acao('tema', () => { App.db.tema = App.db.tema === 'noite' ? 'dia' : 'noite'; atualizar(); });
acao('lojaSel', v => { App.db.lojaSel = v; atualizar(); });
acao('sair', () => { App.db.logado = false; salvar(); ir('entrar'); });
acao('ir', v => { const [a, b] = String(v).split('|'); ir(a, b); });
acao('aba', v => { const [k, t] = v.split('|'); App.aba[k] = t; desenhar(); });
acao('filtro', (v, el) => { App.filtro[el.dataset.k] = v; desenhar(); });
acao('seg', v => { const [k, x] = v.split('|'); App.filtro[k] = x; desenhar(); });
acao('avisar', v => toast(v));

/* ---------- componentes ---------- */
const topo = (titulo, sub, botoes = '', volta) => `<div class="topo">${volta ? `<a class="volta" href="#/${volta[0]}">${ic('left', 14)}${volta[1]}</a>` : ''}<div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${botoes ? `<div class="topo-b">${botoes}</div>` : ''}</div>`;
const cartoes = l => `<div class="cartoes">${l.map(([v, r, s, t]) => `<div class="cartao ${t || ''}"><span>${r}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`;
const abaDe = (k, lista) => lista.some(x => x[0] === App.aba[k]) ? App.aba[k] : lista[0][0];
const abas = (k, lista) => `<div class="abas" role="tablist">${lista.map(([t, r, n]) => `<button role="tab" aria-selected="${abaDe(k, lista) === t}" data-a="aba" data-v="${k}|${t}">${r}${n != null ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;
const selo = (t, tom = 'neutro') => `<span class="selo ${tom}">${t}</span>`;
const botao = (rot, a, v, cls = '', icone, extra = '') => `<button type="button" class="btn ${cls}" ${a ? `data-a="${a}" data-v="${esc(v == null ? '' : v)}"` : ''} ${extra}>${icone ? ic(icone, 16) : ''}${rot}</button>`;
const painel = (titulo, corpo, direita = '', cls = '') => `<section class="painel ${cls}">${titulo ? `<header><h2>${titulo}</h2><span class="grow"></span>${direita}</header>` : ''}${corpo}</section>`;
const corpoP = html => `<div class="pcorpo">${html}</div>`;
const nota = (html, tom = '') => `<div class="nota ${tom}">${ic(tom === 'aviso' || tom === 'erro' ? 'alert' : 'info', 17)}<div>${html}</div></div>`;
const vazio = (t, s = '') => `<div class="vazio"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div>`;
/* colunas: ['Rótulo', 'r'] · linhas: { c: [html], a, v } */
const tabela = (cols, linhas, vz = 'Nada por aqui ainda.') => linhas.length ? `<table class="tabela"><thead><tr>${cols.map(c => `<th class="${c[1] || ''}">${c[0]}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr ${l.a ? `class="clica" data-a="${l.a}" data-v="${esc(l.v)}" tabindex="0"` : ''}>${l.c.map((x, i) => `<td class="${cols[i][1] || ''}" data-r="${esc(cols[i][0])}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : vazio(vz);
const barras = (l, fmt = brl) => { const mx = Math.max(1, ...l.map(x => x[1])); return `<div class="grafico" role="img" aria-label="${esc(l.map(x => x[0] + ' ' + fmt(x[1])).join(', '))}">${l.map(([r, v]) => `<div class="col" title="${esc(r)}: ${esc(fmt(v))}"><i style="height:${Math.max(2, v / mx * 100)}%"></i><small>${r}</small></div>`).join('')}</div>`; };
const hbarras = (l, fmt = brl) => { const mx = Math.max(1, ...l.map(x => x[1])); return l.length ? `<ul class="hbarras">${l.map(([r, v]) => `<li><span>${esc(r)}</span><i><b style="width:${Math.max(2, v / mx * 100)}%"></b></i><em>${fmt(v)}</em></li>`).join('')}</ul>` : vazio('Sem dados no período.'); };
const kv = l => `<dl class="kv">${l.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const seg = (k, lista, at) => `<div class="seg" role="group">${lista.map(([v, r]) => `<button type="button" aria-pressed="${v === at}" data-a="seg" data-v="${k}|${v}">${r}</button>`).join('')}</div>`;
const busca = (k, ph) => `<label class="busca">${ic('search', 16)}<input id="q-${k}" data-i="filtro" data-k="${k}" value="${esc(App.filtro[k] || '')}" placeholder="${ph}" aria-label="${ph}"></label>`;
const escolha = (k, lista, rot) => `<select class="sel" id="s-${k}" data-c="filtro" data-k="${k}" aria-label="${rot}">${lista.map(([v, r]) => `<option value="${esc(v)}" ${String(App.filtro[k] || '') === String(v) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
const casa = (texto, q) => !q || String(texto).toLowerCase().includes(String(q).toLowerCase());

/* ---------- formulários ---------- */
function campo(nome, rot, o = {}) {
  const { tipo = 'text', valor = '', dica = '', opcoes, largo, attrs = '', ph = '' } = o;
  const id = 'f-' + nome;
  const ctl = opcoes ? `<select id="${id}" name="${nome}" ${attrs}>${opcoes.map(([v, r]) => `<option value="${esc(v)}" ${String(v) === String(valor) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`
    : tipo === 'area' ? `<textarea id="${id}" name="${nome}" rows="4" placeholder="${esc(ph)}" ${attrs}>${esc(valor)}</textarea>`
      : `<input id="${id}" name="${nome}" type="${tipo}" value="${esc(valor)}" placeholder="${esc(ph)}" ${attrs}>`;
  return `<div class="campo ${largo ? 'largo' : ''}" data-campo="${nome}"><label for="${id}">${rot}</label>${ctl}<small data-dica="${esc(dica)}">${dica}</small></div>`;
}
const liga = (rot, ligado, dica = '', a = '', v = '', nome = '') => `<label class="liga"><input type="checkbox" ${ligado ? 'checked' : ''} ${a ? `data-c="${a}" data-v="${esc(v)}"` : ''} ${nome ? `name="${nome}" value="${esc(v)}"` : ''}><i></i><span><b>${rot}</b>${dica ? `<small>${dica}</small>` : ''}</span></label>`;
const val = (f, n) => (f.elements[n] ? f.elements[n].value.trim() : '');
const marcado = (f, n) => !!(f.elements[n] && f.elements[n].checked);
const marcados = (f, n) => $$(`input[name="${n}"]:checked`, f).map(x => x.value);
function erro(f, nome, msg) {
  const c = $(`[data-campo="${nome}"]`, f);
  if (!c) { toast(msg, 'erro'); return false; }
  c.classList.add('ruim'); $('small', c).textContent = msg; const i = $('input,select,textarea', c); if (i) i.focus(); return false;
}
function limpaErros(f) { $$('.campo.ruim', f).forEach(c => { c.classList.remove('ruim'); const s = $('small', c); s.textContent = s.dataset.dica || ''; }); }
/* exige campos preenchidos: [['nome','Informe o nome.']] */
const exige = (f, l) => l.every(([n, m]) => val(f, n) ? true : erro(f, n, m));

/* ---------- janelas: Cancelar à esquerda, ação à direita ---------- */
function dialogo({ titulo, corpo, ok = 'Salvar', cancelar = 'Cancelar', tom = 'pri', aoConfirmar, largo }) {
  const m = $('#modal'), volta = document.activeElement;
  App.dlg = { aoConfirmar, volta };
  m.innerHTML = `<div class="fundo"><form class="janela ${largo ? 'larga' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}" novalidate>
    <header><h2>${titulo}</h2><button type="button" class="ibtn" data-a="fecha" aria-label="Fechar">${ic('x')}</button></header>
    <div class="jcorpo">${corpo}</div>
    <footer><button type="button" class="btn" data-a="fecha">${cancelar}</button>${aoConfirmar ? `<button type="submit" class="btn ${tom}">${ok}</button>` : ''}</footer></form></div>`;
  const i = $('.jcorpo input:not([type=checkbox]):not([type=file]), .jcorpo select, .jcorpo textarea', m); if (i && window.innerWidth > 700) i.focus();
}
function fecha() { $('#modal').innerHTML = ''; App.dlg = null; }
acao('fecha', fecha);
const confirmar = (titulo, texto, ok, fn, tom = 'perigo') => dialogo({ titulo, corpo: `<p>${texto}</p>`, ok, tom, aoConfirmar: () => { fn(); } });
/* pede um motivo em texto livre, com limite */
const pedirMotivo = (titulo, texto, ok, fn) => dialogo({ titulo, ok, tom: 'perigo', corpo: `${texto ? `<p>${texto}</p>` : ''}${campo('motivo', 'Motivo', { tipo: 'area', attrs: 'maxlength="200"', dica: 'Até 200 caracteres' })}`, aoConfirmar: f => exige(f, [['motivo', 'Escreva o motivo.']]) ? void fn(val(f, 'motivo')) : false });

function toast(msg, tom = 'ok') {
  const b = $('#avisos'), e = document.createElement('div');
  e.className = 'aviso ' + tom; e.innerHTML = ic(tom === 'ok' ? 'check' : 'alert', 16) + `<span>${esc(msg)}</span>`;
  b.appendChild(e); setTimeout(() => e.remove(), 3400);
}

/* ---------- eventos ---------- */
function iniciar(cfg) {
  App.cfg = cfg; carregar();
  const chama = (nome, v, el) => { const f = App.acoes[nome]; if (f) f(v, el); };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (el && !el.disabled) { e.preventDefault(); chama(el.dataset.a, el.dataset.v, el); return; }
    if (e.target.closest('a.navi') && App.nav) { App.nav = false; $('.casca').classList.remove('aberto'); }
    const link = e.target.closest('a[href^="#/"]');
    if (link) { e.preventDefault(); irPara(link.getAttribute('href')); }
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el) chama(el.dataset.c, el.type === 'checkbox' ? el.checked : el.value, el); });
  document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el) chama(el.dataset.i, el.value, el); });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.dataset.enviar) return void chama(f.dataset.enviar, f);
    if (!App.dlg || !App.dlg.aoConfirmar) return;
    limpaErros(f);
    const atual = App.dlg;
    if (atual.aoConfirmar(f) !== false) { if (App.dlg === atual) fecha(); atualizar(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (App.dlg) fecha(); else if (App.nav) { App.nav = false; desenhar(); } }
    if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-a]')) chama(e.target.dataset.a, e.target.dataset.v, e.target);
  });
  window.addEventListener('popstate', e => { telaAtual = (e.state && e.state.tela) || ''; mostraTela(); });
  guardaTela('replaceState');
  desenhar();
}
