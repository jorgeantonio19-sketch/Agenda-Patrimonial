// estilos.js — skins (paletas) do app. Carregado no <head>, antes do corpo, para aplicar a cor sem "piscar".
// Cada skin só troca variáveis CSS (cores). O layout é o mesmo em todas.
// Para criar uma skin nova: acrescente um bloco em SKINS (as variáveis em falta ficam com o valor Clássico).
const SKINS = {
    classico: { nome: 'Clássico', desc: 'O visual original do app', vars: null, prev: ['#060b19', '#0f172a', '#2563eb', '#f59e0b'] },
    glass: { nome: 'Glass Premium', desc: 'Escuro profundo com vidro e teal', prev: ['#070B14', '#0F1623', '#0f766e', '#F59E0B'], vars: {
        '--bg': '#070B14', '--bg2': '#070B14', '--bg3': '#0F1623', '--g1': '#10303d', '--g2': '#0b1d2c', '--g3': '#08111d',
        '--tx': '#F1F5F9', '--tx2': '#a3b1c6', '--tx3': '#8493a8', '--ln': '#1b2535', '--acc': '#0f766e', '--gold': '#F59E0B',
        '--info': '#3B82F6', '--cy': '#14B8A6', '--cy2': '#5eead4',
        '--ln-rgb': '27,37,53', '--cd-rgb': '15,22,35', '--bg2-rgb': '7,11,20', '--fr-rgb': '7,11,20', '--cy-rgb': '20,184,166', '--ln2-rgb': '148,163,184' } },
    ouro: { nome: 'Ouro Executivo', desc: 'Azul-marinho com dourado champanhe', prev: ['#0a1021', '#16213a', '#8a6a1f', '#d8b85f'], vars: {
        '--bg': '#0a1021', '--bg2': '#0a1021', '--bg3': '#0d1527', '--g1': '#1d2c52', '--g2': '#121c36', '--g3': '#0c1429',
        '--tx': '#f4eddb', '--tx2': '#b9b3a0', '--tx3': '#9a9482', '--ln': '#1e2a45', '--acc': '#8a6a1f', '--gold': '#d8b85f', '--gold2': '#e3c76f',
        '--info': '#d8b85f', '--cy': '#d8b85f', '--cy2': '#e3c76f',
        '--ln-rgb': '30,42,69', '--cd-rgb': '22,33,58', '--bg2-rgb': '10,16,33', '--fr-rgb': '13,21,39', '--cy-rgb': '216,184,95', '--ln2-rgb': '69,60,40' } },
    indigo: { nome: 'Índigo', desc: 'Roxo profundo com lilás e magenta', prev: ['#060312', '#241950', '#5b3fd0', '#d95af4'], vars: {
        '--bg': '#060312', '--bg2': '#0a0520', '--bg3': '#180c47', '--g1': '#3b2a8a', '--g2': '#241462', '--g3': '#12093a',
        '--tx': '#f1edff', '--tx2': '#c3bcd6', '--tx3': '#a79dc0', '--ln': '#30245d', '--acc': '#5b3fd0', '--gold': '#fed351', '--gold2': '#fed351',
        '--info': '#c4b5fd', '--cy': '#d95af4', '--cy2': '#f0abfc',
        '--ln-rgb': '48,36,93', '--cd-rgb': '36,25,80', '--bg2-rgb': '10,5,32', '--fr-rgb': '24,12,71', '--cy-rgb': '217,90,244', '--ln2-rgb': '69,51,117' } }
};
const SKIN_CHAVE = 'agendaSkin';
let skinAtual = 'classico';

function aplicarSkin(id) {
    if (!SKINS[id]) id = 'classico';
    skinAtual = id;
    const st = document.documentElement.style, antigas = [];
    Object.keys(SKINS).forEach(k => { if (SKINS[k].vars) Object.keys(SKINS[k].vars).forEach(v => antigas.push(v)); });
    antigas.forEach(v => st.removeProperty(v));
    const vars = SKINS[id].vars;
    if (vars) Object.keys(vars).forEach(v => st.setProperty(v, vars[v]));
    document.documentElement.setAttribute('data-skin', id);
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = vars ? vars['--bg'] : '#060b19';
}
function escolherSkin(id) {
    aplicarSkin(id);
    try { localStorage.setItem(SKIN_CHAVE, skinAtual); } catch (e) {}
    if (typeof renderizarEstilos === 'function') renderizarEstilos();
    if (typeof desenharPizza === 'function') { try { desenharPizza(); } catch (e) {} }
}
function renderizarEstilos() {
    const c = document.getElementById('estilosCorpo'); if (!c) return;
    c.innerHTML = Object.keys(SKINS).map(id => {
        const s = SKINS[id];
        return `<button type="button" class="skin-op${id === skinAtual ? ' sel' : ''}" onclick="escolherSkin('${id}')"><b>${s.nome}${id === skinAtual ? ' ✓' : ''}</b><small>${s.desc}</small><span class="skin-sw">${s.prev.map((x, i) => `<i class="${i === 0 ? 'sw-main' : ''}" style="background:${x}"></i>`).join('')}</span></button>`;
    }).join('') + '<p style="font-size:11px;color:var(--tx3);margin-top:6px;">A escolha fica guardada neste aparelho. Só as cores mudam; o desenho das telas é o mesmo.</p>';
}
function abrirEstilos() { renderizarEstilos(); abrirTela('telaEstilos'); }

(function () { let id = 'classico'; try { id = localStorage.getItem(SKIN_CHAVE) || 'classico'; } catch (e) {} aplicarSkin(id); })();
