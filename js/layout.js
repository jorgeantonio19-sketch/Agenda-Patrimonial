// layout.js — "Editar minha carteira": mostrar/ocultar e reordenar (segurar e arrastar) os balões da tela Carteira.
// O layout é salvo por carteira (chave agenda_layout, mapeada em carteiras.js), junto com a cor da skin.

const BALOES = [
    { id: 'distribuicao', nome: 'Distribuição da carteira', ic: '📈' },
    { id: 'acoes', nome: 'Ações', ic: '📊' },
    { id: 'opcoes', nome: 'Opções · ganho acumulado', ic: '🎲' },
    { id: 'rendafixa', nome: 'Renda Fixa', ic: '💰' },
    { id: 'reserva', nome: 'Reserva para investir', ic: '💵' },
    { id: 'total', nome: 'Total alocado', ic: '📦' },
    { id: 'rfstats', nome: 'Estatística Renda Fixa', ic: '📉' }
];
const LAYOUT_CHAVE = 'agenda_layout';

const PIZZA_CLASSES = [
    { id: 'ACAO', nome: 'Ações', ic: '📊' }, { id: 'ETF', nome: 'ETFs', ic: '🧺' }, { id: 'FII', nome: 'FIIs', ic: '🏢' },
    { id: 'REIT', nome: 'REITs', ic: '🏘️' }, { id: 'RF', nome: 'Renda Fixa', ic: '💰' }, { id: 'OPCAO', nome: 'Opções (prêmios recebidos)', ic: '🎲' }, { id: 'CAIXA', nome: 'Reserva (caixa)', ic: '💵' }
];
function layoutPadrao() { return { ordem: BALOES.map(b => b.id), ocultos: [], tarja: true, pizzaOcultas: ['OPCAO'] }; }
function pizzaClasseOculta(id) { try { return layoutLer().pizzaOcultas.indexOf(id) >= 0; } catch (e) { return false; } }
function layoutLer() {
    const base = layoutPadrao();
    try {
        const l = JSON.parse(localStorage.getItem(LAYOUT_CHAVE) || 'null');
        if (l && Array.isArray(l.ordem)) {
            const ids = BALOES.map(b => b.id);
            const ordem = l.ordem.filter((id, i) => ids.indexOf(id) >= 0 && l.ordem.indexOf(id) === i);
            ids.forEach(id => { if (ordem.indexOf(id) < 0) ordem.push(id); });   // balão novo numa versão futura entra no fim
            return { ordem, ocultos: (Array.isArray(l.ocultos) ? l.ocultos : []).filter(id => ids.indexOf(id) >= 0), tarja: l.tarja !== false, pizzaOcultas: (Array.isArray(l.pizzaOcultas) ? l.pizzaOcultas : ['OPCAO']).filter(id => PIZZA_CLASSES.some(c => c.id === id)) };
        }
    } catch (e) {}
    return base;
}
function layoutSalvar(l) { try { localStorage.setItem(LAYOUT_CHAVE, JSON.stringify(l)); } catch (e) {} }

// Aplica ordem e visibilidade na tela Carteira
function aplicarLayout() {
    const c = document.getElementById('carteiraBaloes'); if (!c) return;
    const l = layoutLer();
    l.ordem.forEach(id => {
        const el = c.querySelector('[data-balao="' + id + '"]');
        if (el) { c.appendChild(el); el.classList.toggle('balao-oculto', l.ocultos.indexOf(id) >= 0); }
    });
    const t = document.getElementById('tarjaBolsa'); if (t) t.style.display = l.tarja ? '' : 'none';
    if (typeof desenharPizza === 'function') desenharPizza();
}

// ----- Tela de edição -----
function abrirLayout() { renderizarLayout(); abrirTela('telaLayout'); }
function renderizarLayout() {
    const c = document.getElementById('layoutCorpo'); if (!c) return;
    const l = layoutLer();
    const linha = (b) => {
        const vis = l.ocultos.indexOf(b.id) < 0;
        return `<div class="lay-row${vis ? '' : ' lay-off'}" data-id="${b.id}"><span class="lay-grip" aria-hidden="true">☰</span><span class="lay-nome">${b.ic} ${b.nome}</span>`
            + `<button type="button" class="lay-sw${vis ? ' on' : ''}" role="switch" aria-checked="${vis}" aria-label="${vis ? 'Ocultar' : 'Mostrar'} ${b.nome}" onclick="layoutAlternar('${b.id}')"><i></i></button></div>`;
    };
    c.innerHTML = '<p class="cart-nota" style="margin-top:0">Ligue ou desligue cada balão. <b>Segure um balão e arraste</b> para mudar a ordem. Vale só para esta carteira (' + _escC(carteiraAtiva().nome) + ').</p>'
        + '<div id="layoutLista">' + l.ordem.map(id => linha(BALOES.find(b => b.id === id))).join('') + '</div>'
        + `<div class="lay-topo"><span class="lay-nome">🕒 Horário da bolsa (no topo)</span><button type="button" class="lay-sw${l.tarja ? ' on' : ''}" role="switch" aria-checked="${l.tarja}" aria-label="Horário da bolsa" onclick="layoutAlternarTarja()"><i></i></button></div>`
        + '<button type="button" class="cart-nova" onclick="abrirPizzaClasses()">🥧 Editar gráfico pizza</button>'
        + '<button type="button" class="cart-nova" style="margin-top:8px" onclick="abrirEstilos()">🎨 Cores desta carteira (Estilos)</button>'
        + '<button type="button" class="cart-nova" style="border-color:var(--ln);color:var(--tx3);margin-top:8px" onclick="layoutRestaurar()">↺ Restaurar o padrão</button>';
    layoutPrepararArrasto();
}
function layoutAlternar(id) {
    const l = layoutLer(), i = l.ocultos.indexOf(id);
    if (i >= 0) l.ocultos.splice(i, 1); else l.ocultos.push(id);
    layoutSalvar(l); renderizarLayout(); aplicarLayout();
}
function layoutAlternarTarja() { const l = layoutLer(); l.tarja = !l.tarja; layoutSalvar(l); renderizarLayout(); aplicarLayout(); }
function layoutRestaurar() { if (!confirm('Voltar à ordem e aos balões padrão desta carteira?')) return; layoutSalvar(layoutPadrao()); renderizarLayout(); aplicarLayout(); }
function layoutMover(id, indice) {   // usado pelo arrasto (e testável sem tocar no tela)
    const l = layoutLer(), de = l.ordem.indexOf(id);
    if (de < 0 || indice < 0 || indice >= l.ordem.length || de === indice) return;
    l.ordem.splice(de, 1); l.ordem.splice(indice, 0, id);
    layoutSalvar(l); renderizarLayout(); aplicarLayout();
}

// ----- Segurar e arrastar (mesma mecânica da Watchlist) -----
const LAY_SEGURAR_MS = 350, LAY_TOL_PX = 8;
let layDrag = null, layTimer = null, layToque = null;
function layIniciar(row) {
    const c = document.getElementById('layoutLista');
    const linhas = Array.from(c.querySelectorAll('.lay-row')), from = linhas.indexOf(row);
    if (from < 0 || !layToque) return;
    layDrag = { id: row.dataset.id, row, linhas, from, to: from, startY: layToque.y, lastY: layToque.y, tops: linhas.map(l => l.offsetTop), alt: linhas.map(l => l.offsetHeight), terminando: false };
    layToque = null;
    row.classList.add('lay-arrastando');
    linhas.forEach(l => { if (l !== row) l.style.transition = 'transform 0.15s ease'; });
    if (navigator.vibrate) navigator.vibrate(12);
    layAtualizar();
}
function layAtualizar() {
    const d = layDrag; if (!d) return;
    const ult = d.linhas.length - 1;
    const minDy = d.tops[0] - d.tops[d.from], maxDy = (d.tops[ult] + d.alt[ult]) - (d.tops[d.from] + d.alt[d.from]);
    const dy = Math.max(minDy, Math.min(maxDy, d.lastY - d.startY));
    d.row.style.transform = `translateY(${dy}px) scale(1.02)`;
    const centro = d.tops[d.from] + dy + d.alt[d.from] / 2;
    let to = d.from;
    d.linhas.forEach((_, i) => {
        if (i === d.from) return;
        const cc = d.tops[i] + d.alt[i] / 2;
        if (i > d.from && cc <= centro) to = Math.max(to, i);
        if (i < d.from && cc >= centro) to = Math.min(to, i);
    });
    d.to = to;
    const h = d.alt[d.from];
    d.linhas.forEach((l, i) => {
        if (i === d.from) return;
        let desloc = 0;
        if (d.from < to && i > d.from && i <= to) desloc = -h; else if (d.from > to && i >= to && i < d.from) desloc = h;
        l.style.transform = desloc ? `translateY(${desloc}px)` : '';
    });
}
function layTerminar(cancelar) {
    const d = layDrag; if (!d || d.terminando) return;
    d.terminando = true;
    const to = cancelar ? d.from : d.to;
    let alvo = 0;
    if (to > d.from) for (let i = d.from + 1; i <= to; i++) alvo += d.alt[i]; else if (to < d.from) for (let i = to; i < d.from; i++) alvo -= d.alt[i];
    d.row.style.transition = 'transform 0.15s ease'; d.row.style.transform = `translateY(${alvo}px)`;
    setTimeout(() => { layDrag = null; if (to !== d.from) layoutMover(d.id, to); else renderizarLayout(); }, 170);
}
function layoutPrepararArrasto() {
    const c = document.getElementById('layoutLista'); if (!c) return;
    c.addEventListener('touchstart', (e) => {
        if (layDrag || e.touches.length !== 1) return;
        if (e.target.closest('.lay-sw')) return;
        const row = e.target.closest('.lay-row'); if (!row) return;
        const t = e.touches[0]; layToque = { x: t.clientX, y: t.clientY };
        clearTimeout(layTimer); layTimer = setTimeout(() => { if (layToque) layIniciar(row); }, LAY_SEGURAR_MS);
    }, { passive: true });
    c.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (layDrag) { if (e.cancelable) e.preventDefault(); layDrag.lastY = t.clientY; layAtualizar(); return; }
        if (layToque && (Math.abs(t.clientX - layToque.x) > LAY_TOL_PX || Math.abs(t.clientY - layToque.y) > LAY_TOL_PX)) { clearTimeout(layTimer); layToque = null; }
    }, { passive: false });
    const fim = (e) => {
        clearTimeout(layTimer); layToque = null;
        if (layDrag && !layDrag.terminando) { if (e.cancelable) e.preventDefault(); layTerminar(e.type === 'touchcancel'); }
    };
    c.addEventListener('touchend', fim, { passive: false });
    c.addEventListener('touchcancel', fim, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
}
document.addEventListener('DOMContentLoaded', aplicarLayout);


// ----- Pizza: escolher quais classes de ativo aparecem (por carteira) -----
function abrirPizzaClasses() { renderizarPizzaClasses(); document.getElementById('modalPizzaClasses').classList.add('active'); }
function fecharPizzaClasses() { document.getElementById('modalPizzaClasses').classList.remove('active'); }
function renderizarPizzaClasses() {
    const c = document.getElementById('pizzaClassesCorpo'); if (!c) return;
    const oc = layoutLer().pizzaOcultas;
    c.innerHTML = '<p class="cart-nota" style="margin-top:0">Escolha o que aparece no gráfico. Vale só para esta carteira (' + _escC(carteiraAtiva().nome) + ').</p>'
        + PIZZA_CLASSES.map(k => { const on = oc.indexOf(k.id) < 0; return `<div class="lay-topo"><span class="lay-nome">${k.ic} ${k.nome}</span><button type="button" class="lay-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="${k.nome}" onclick="pizzaClasseAlternar('${k.id}')"><i></i></button></div>`; }).join('');
}
function pizzaClasseAlternar(id) {
    const l = layoutLer(), i = l.pizzaOcultas.indexOf(id);
    if (i >= 0) l.pizzaOcultas.splice(i, 1); else l.pizzaOcultas.push(id);
    layoutSalvar(l); renderizarPizzaClasses();
    if (typeof desenharPizza === 'function') desenharPizza();
}

// Impressão: se a tabela do Histórico for mais larga que a folha, reduz só o que for preciso (nada fica cortado nem quebrado).
window.addEventListener('beforeprint', function () {
    var t = document.getElementById('tabelaReal'); if (!t) return;
    t.style.zoom = ''; var w = t.parentElement ? t.parentElement.clientWidth : 0;
    if (w && t.scrollWidth > w + 1) t.style.zoom = String(Math.max(0.4, (w - 2) / t.scrollWidth));
});
window.addEventListener('afterprint', function () { var t = document.getElementById('tabelaReal'); if (t) t.style.zoom = ''; });
