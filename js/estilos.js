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
    moderno: { nome: 'Moderno Escuro', desc: 'Azul-noite com brilho azul elétrico', prev: ['#020a15', '#0d1926', '#2563eb', '#38bdf8'], vars: {
        '--bg': '#020a15', '--bg2': '#030c18', '--bg3': '#0a1626', '--g1': '#14304d', '--g2': '#0c2036', '--g3': '#071425',
        '--tx': '#f1f5f9', '--tx2': '#a5b4c8', '--tx3': '#8696ab', '--ln': '#163048', '--acc': '#2563eb', '--info': '#38bdf8', '--cy': '#38bdf8', '--cy2': '#7dd3fc',
        '--ln-rgb': '22,48,72', '--cd-rgb': '13,25,38', '--bg2-rgb': '3,12,24', '--fr-rgb': '2,10,21', '--cy-rgb': '56,189,248', '--ln2-rgb': '45,70,112' } },
    glassroxo: { nome: 'Glassmorphism', desc: 'Roxo e azul translúcido', prev: ['#12123a', '#2e3258', '#6d4fe0', '#a78bfa'], vars: {
        '--bg': '#0d0e2e', '--bg2': '#11123a', '--bg3': '#1b1d4a', '--g1': '#4a3fa8', '--g2': '#2d3478', '--g3': '#181a52',
        '--tx': '#f3f1ff', '--tx2': '#c0c4e4', '--tx3': '#a3a8d0', '--ln': '#2e3258', '--acc': '#6244d6', '--info': '#93c5fd', '--cy': '#a78bfa', '--cy2': '#c4b5fd',
        '--ln-rgb': '70,76,140', '--cd-rgb': '38,42,96', '--bg2-rgb': '17,18,58', '--fr-rgb': '20,22,66', '--cy-rgb': '167,139,250', '--ln2-rgb': '45,70,112' } },
    verde: { nome: 'Premium Verde', desc: 'Preto-esverdeado com verde vivo', prev: ['#03120d', '#0c2419', '#15803d', '#4ade80'], vars: {
        '--bg': '#03120d', '--bg2': '#041610', '--bg3': '#0a1f16', '--g1': '#0f4a30', '--g2': '#0a3322', '--g3': '#06201a',
        '--tx': '#effdf4', '--tx2': '#a7c4b4', '--tx3': '#86a595', '--ln': '#16382a', '--acc': '#15803d', '--info': '#4ade80', '--cy': '#4ade80', '--cy2': '#86efac', '--gold': '#e0af47',
        '--ln-rgb': '22,56,42', '--cd-rgb': '12,36,25', '--bg2-rgb': '4,22,16', '--fr-rgb': '3,18,13', '--cy-rgb': '74,222,128', '--ln2-rgb': '40,90,64' } },
    dinheiro: { nome: 'Verde Dinheiro', desc: 'Verde de nota de dólar com dourado', prev: ['#06281a', '#0d3a25', '#15803d', '#facc15'], vars: {
        '--bg': '#06281a', '--bg2': '#073020', '--bg3': '#0b3a26', '--g1': '#14704a', '--g2': '#0d4d33', '--g3': '#093a28',
        '--tx': '#f2fff7', '--tx2': '#b6d6c4', '--tx3': '#98bca8', '--ln': '#17553a', '--acc': '#15803d', '--gold': '#facc15', '--gold2': '#fde047', '--info': '#86efac', '--cy': '#86efac', '--cy2': '#bbf7d0',
        '--ln-rgb': '23,85,58', '--cd-rgb': '13,58,37', '--bg2-rgb': '7,48,32', '--fr-rgb': '6,40,26', '--cy-rgb': '134,239,172', '--ln2-rgb': '40,110,76' } },
    preto: { nome: 'Preto', desc: 'Preto puro (ótimo em ecrã OLED)', prev: ['#000000', '#141414', '#374151', '#f59e0b'], vars: {
        '--bg': '#000000', '--bg2': '#000000', '--bg3': '#0a0a0a', '--g1': '#1a1a1a', '--g2': '#101010', '--g3': '#080808',
        '--tx': '#ffffff', '--tx2': '#b3b3b3', '--tx3': '#8c8c8c', '--ln': '#262626', '--acc': '#374151', '--info': '#7dd3fc', '--cy': '#e5e5e5', '--cy2': '#ffffff',
        '--ln-rgb': '38,38,38', '--cd-rgb': '20,20,20', '--bg2-rgb': '0,0,0', '--fr-rgb': '0,0,0', '--cy-rgb': '229,229,229', '--ln2-rgb': '64,64,64' } },
    branca: { nome: 'Branca', desc: 'Fundo branco, texto escuro', claro: true, prev: ['#ffffff', '#f1f5f9', '#2563eb', '#b45309'], vars: {
        '--bg': '#ffffff', '--bg2': '#f8fafc', '--bg3': '#f1f5f9', '--g1': '#e8eef7', '--g2': '#f1f5fa', '--g3': '#f8fafc',
        '--tx': '#0f172a', '--tx2': '#475569', '--tx3': '#5b6b80', '--tx4': '#334155', '--tx5': '#1e293b', '--ln': '#e2e8f0', '--acc': '#2563eb', '--gold': '#b45309', '--gold2': '#b45309',
        '--pos': '#047857', '--neg': '#b91c1c', '--info': '#0369a1', '--cy': '#0e7490', '--cy2': '#0e7490',
        '--ln-rgb': '226,232,240', '--cd-rgb': '241,245,249', '--bg2-rgb': '255,255,255', '--fr-rgb': '255,255,255', '--cy-rgb': '14,116,144', '--ln2-rgb': '203,213,225' } },
    gelo: { nome: 'Branca Gelo', desc: 'Branco azulado suave, mais confortável', claro: true, prev: ['#eaf1f8', '#f8fbff', '#0369a1', '#92400e'], vars: {
        '--bg': '#e9f0f7', '--bg2': '#f2f7fc', '--bg3': '#f8fbff', '--g1': '#d3e2f2', '--g2': '#e1ebf6', '--g3': '#edf3fa',
        '--tx': '#0b1b2e', '--tx2': '#43566b', '--tx3': '#566a80', '--tx4': '#2c3e52', '--tx5': '#1b2c3f', '--ln': '#d5e1ee', '--acc': '#0369a1', '--gold': '#92400e', '--gold2': '#92400e',
        '--pos': '#047857', '--neg': '#b91c1c', '--info': '#075985', '--cy': '#0e7490', '--cy2': '#0e7490',
        '--ln-rgb': '213,225,238', '--cd-rgb': '248,251,255', '--bg2-rgb': '242,247,252', '--fr-rgb': '242,247,252', '--cy-rgb': '14,116,144', '--ln2-rgb': '190,205,222' } },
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
    if (SKINS[id].claro) st.colorScheme = 'light'; else st.removeProperty('color-scheme');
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
// Lê uma cor da skin atual (para desenhos em <canvas>, que não entendem var(--x))
function corCss(nome) { return getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || '#94a3b8'; }
