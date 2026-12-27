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
    preto: { nome: 'Preto', desc: 'Preto puro (ótimo em tela OLED)', prev: ['#000000', '#141414', '#374151', '#f59e0b'], vars: {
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

// Estilos "Vidro + Neon": mesma paleta de um estilo base, mais efeitos (cartões de vidro com desfoque, contornos e brilhos neon)
function _neon(base, id, nome, desc, vars) {
    const b = SKINS[base];
    SKINS[id] = { nome, desc, fx: true, claro: false, vars: Object.assign({}, b.vars, vars), prev: vars.prev || b.prev };
}
_neon('moderno', 'neonazul', '✨ Neon Azul (vidro)', 'Vidro escuro com brilho ciano e azul', { '--cy': '#22d3ee', '--cy2': '#67e8f9', '--info': '#22d3ee', '--cy-rgb': '34,211,238', '--g1': '#0b3a66', prev: ['#020a15', '#0d1926', '#2563eb', '#22d3ee'] });
_neon('glassroxo', 'neonroxo', '✨ Neon Roxo (vidro)', 'Roxo translúcido com brilho magenta', { '--cy': '#e879f9', '--cy2': '#f0abfc', '--info': '#c4b5fd', '--cy-rgb': '232,121,249', '--g1': '#5b3fc4', prev: ['#0d0e2e', '#2e3258', '#6244d6', '#e879f9'] });
_neon('verde', 'neonverde', '✨ Neon Verde (vidro)', 'Preto-esmeralda com brilho verde vivo', { '--cy': '#4ade80', '--cy2': '#86efac', '--info': '#4ade80', '--cy-rgb': '74,222,128', '--g1': '#0d5a3a', prev: ['#03120d', '#0c2419', '#15803d', '#4ade80'] });

// ===== Skin PERSONALIZADA: a pessoa escolhe a tonalidade (matiz) de 4 cores e o modo escuro/claro. =====
// O resto (textos, linhas, verdes/vermelhos) é derivado e ajustado até ter contraste legível (WCAG ≥ 4,5).
const CUSTOM_CHAVE = 'agendaSkinCustom';
const CUSTOM_PADRAO = { bg: { h: 220, n: false }, card: { h: 222, n: false }, acc: { h: 217, n: false }, dest: { h: 38, n: false }, claro: false };
function _hsl(h, s, l) { // h 0-360, s/l 0-100 → [r,g,b]
    s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
const _hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const _lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const _razao = (a, b) => { const x = _lum(a), y = _lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Move a luminosidade (passo dir) até a cor ter contraste mínimo contra TODOS os fundos dados
function _garantir(h, s, l, fundos, min, dir) {
    let c = _hsl(h, s, l);
    for (let i = 0; i < 80 && !fundos.every(f => _razao(c, f) >= min); i++) { l = Math.max(0, Math.min(100, l + dir * 1.25)); c = _hsl(h, s, l); }
    return c;
}
function gerarCustom(cfg) {
    // Pontas das barras: fundo preto puro (modo escuro) ou branco puro (modo claro); os textos se ajustam sozinhos.
    const claro = cfg.bg.n && cfg.bg.e === 'w' ? true : (cfg.bg.n && cfg.bg.e === 'k' ? false : !!cfg.claro), S = (o, v) => o.n ? 0 : v, H = o => ((+o.h % 360) + 360) % 360;
    const bgPuro = cfg.bg.n && (cfg.bg.e === 'k' || cfg.bg.e === 'w');
    const bg = bgPuro ? (claro ? [255, 255, 255] : [0, 0, 0]) : (claro ? _hsl(H(cfg.bg), S(cfg.bg, 45), 95) : _hsl(H(cfg.bg), S(cfg.bg, 55), 5));
    const bg2 = bgPuro ? bg : (claro ? _hsl(H(cfg.bg), S(cfg.bg, 45), 98) : _hsl(H(cfg.bg), S(cfg.bg, 55), 4));
    const cardPuro = cfg.card.n && ((cfg.card.e === 'k' && !claro) || (cfg.card.e === 'w' && claro));
    const card = cardPuro ? (claro ? [255, 255, 255] : [0, 0, 0]) : (claro ? _hsl(H(cfg.card), S(cfg.card, 40), 98) : _hsl(H(cfg.card), S(cfg.card, 40), 12));
    const ln = claro ? _hsl(H(cfg.card), S(cfg.card, 30), 88) : _hsl(H(cfg.card), S(cfg.card, 35), 19);
    const ln2 = claro ? _hsl(H(cfg.card), S(cfg.card, 30), 80) : _hsl(H(cfg.card), S(cfg.card, 35), 28);
    const g = L => _hex(_hsl(H(cfg.bg), S(cfg.bg, claro ? 50 : 55), L));
    const d = claro ? -1 : 1, fundos = [bg, card];
    const tx = claro ? _hsl(H(cfg.bg), S(cfg.bg, 35), 10) : _hsl(H(cfg.bg), S(cfg.bg, 30), 96);
    const tx2 = _garantir(H(cfg.bg), S(cfg.bg, 15), claro ? 34 : 74, fundos, 4.5, claro ? -1 : 1);
    const tx3 = _garantir(H(cfg.bg), S(cfg.bg, 12), claro ? 40 : 64, fundos, 4.5, claro ? -1 : 1);
    const tx4 = _hsl(H(cfg.bg), S(cfg.bg, 15), claro ? 25 : 82), tx5 = _hsl(H(cfg.bg), S(cfg.bg, 15), claro ? 18 : 90);
    const acc = _garantir(H(cfg.acc), S(cfg.acc, 75), 44, [[255, 255, 255]], 4.5, -1);
    const destBranco = cfg.dest.n && cfg.dest.e === 'w' && !claro;
    const gold0 = _garantir(H(cfg.dest), S(cfg.dest, 90), claro ? 40 : 58, fundos, 4.5, d);
    const gold = destBranco ? [255, 255, 255] : gold0;
    const gold2 = (claro || destBranco) ? gold : _garantir(H(cfg.dest), S(cfg.dest, 90), 68, fundos, 4.5, 1);
    const info = _garantir(H(cfg.acc), S(cfg.acc, 85), claro ? 36 : 64, fundos, 4.5, d);
    const cy2 = claro ? info : _garantir(H(cfg.acc), S(cfg.acc, 85), 76, fundos, 4.5, 1);
    const rgb = c => c.join(',');
    return {
        '--bg': _hex(bg), '--bg2': _hex(bg2), '--bg3': _hex(card), '--g1': g(claro ? 86 : 24), '--g2': g(claro ? 91 : 15), '--g3': g(claro ? 95 : 9),
        '--tx': _hex(tx), '--tx2': _hex(tx2), '--tx3': _hex(tx3), '--tx4': _hex(tx4), '--tx5': _hex(tx5), '--ln': _hex(ln), '--acc': _hex(acc),
        '--gold': _hex(gold), '--gold2': _hex(gold2), '--info': _hex(info), '--cy': _hex(info), '--cy2': _hex(cy2),
        '--pos': claro ? '#047857' : '#34d399', '--neg': claro ? '#b91c1c' : '#f87171',
        '--ln-rgb': rgb(ln), '--cd-rgb': rgb(card), '--bg2-rgb': rgb(bg2), '--fr-rgb': rgb(bg2), '--cy-rgb': rgb(info), '--ln2-rgb': rgb(ln2)
    };
}
let customCfg = JSON.parse(JSON.stringify(CUSTOM_PADRAO));
try { const c = JSON.parse(localStorage.getItem(CUSTOM_CHAVE) || 'null'); if (c && c.bg && c.card && c.acc && c.dest) customCfg = c; } catch (e) {}
function atualizarSkinCustom() {
    const v = gerarCustom(customCfg);
    SKINS.custom = { nome: '🎚️ Personalizada', desc: 'Você escolhe a tonalidade de cada cor', claro: !!customCfg.claro, fx: !!customCfg.fx, vars: v, prev: [v['--bg'], v['--bg3'], v['--acc'], v['--gold']] };
}

const SKIN_CHAVE = 'agendaSkin';
atualizarSkinCustom();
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
    if (SKINS[id].fx) document.documentElement.setAttribute('data-fx', SKINS[id].claro ? 'light' : 'dark'); else document.documentElement.removeAttribute('data-fx');
    if (SKINS[id].claro) st.colorScheme = 'light'; else st.removeProperty('color-scheme');
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = vars ? vars['--bg'] : '#060b19';
}
function escolherSkin(id) {
    if (id === 'custom') atualizarSkinCustom();
    aplicarSkin(id);
    try { localStorage.setItem(SKIN_CHAVE, skinAtual); } catch (e) {}
    if (typeof renderizarEstilos === 'function') renderizarEstilos();
    if (typeof desenharPizza === 'function') { try { desenharPizza(); } catch (e) {} }
}

// ===== Paletas salvas pela pessoa + estilos escondidos (apagados) =====
const PALETAS_CHAVE = 'agendaPaletas', OCULTAS_CHAVE = 'agendaSkinsOcultas', MAX_PALETAS = 12;
function _lerJson(k, pad) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? pad : v; } catch (e) { return pad; } }
function _gravarJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function paletasSalvas() { const a = _lerJson(PALETAS_CHAVE, []); return Array.isArray(a) ? a.filter(p => p && p.id && p.cfg && p.cfg.bg && p.cfg.card && p.cfg.acc && p.cfg.dest) : []; }
function skinsOcultas() { const a = _lerJson(OCULTAS_CHAVE, []); return Array.isArray(a) ? a.filter(id => id !== 'classico' && SKINS[id] && id !== 'custom') : []; }
const _esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Cores "vivas" escolhidas nas barras (o que a pessoa vê no controle). Preto/branco/cinza quando a barra está nas pontas.
function _vivo(o) { return o.n ? (o.e === 'k' ? '#000000' : o.e === 'w' ? '#ffffff' : '#888888') : _hex(_hsl(((+o.h % 360) + 360) % 360, 85, 50)); }
function _vivoCfg(cfg) { return [_vivo(cfg.bg), _vivo(cfg.card), _vivo(cfg.acc), _vivo(cfg.dest)]; }
function _prevCfg(cfg) { const v = gerarCustom(cfg); return [v['--bg'], v['--bg3'], v['--acc'], v['--gold']]; }
function salvarPaleta() {
    const lista = paletasSalvas();
    if (lista.length >= MAX_PALETAS) { alert('Máximo de ' + MAX_PALETAS + ' paletas salvas. Apague uma para salvar outra.'); return; }
    const nome = (prompt('Nome da sua paleta:', 'Minha paleta ' + (lista.length + 1)) || '').trim().slice(0, 24);
    if (!nome) return;
    lista.push({ id: 'p' + Date.now().toString(36), nome, cfg: JSON.parse(JSON.stringify(customCfg)) });
    _gravarJson(PALETAS_CHAVE, lista); renderizarEstilos();
}
function usarPaleta(id) {
    const p = paletasSalvas().find(x => x.id === id); if (!p) return;
    customCfg = JSON.parse(JSON.stringify(p.cfg)); customAplicar(true); renderizarEstilos();
}
function apagarPaleta(id) {
    const p = paletasSalvas().find(x => x.id === id); if (!p || !confirm('Apagar a paleta «' + p.nome + '»?')) return;
    _gravarJson(PALETAS_CHAVE, paletasSalvas().filter(x => x.id !== id)); renderizarEstilos();
}
function ocultarSkin(id) {
    if (id === 'classico' || !SKINS[id] || id === 'custom') return;
    if (!confirm('Apagar o estilo «' + SKINS[id].nome + '» da lista? Dá para trazer de volta em "Restaurar estilos apagados".')) return;
    const o = skinsOcultas(); if (o.indexOf(id) < 0) o.push(id); _gravarJson(OCULTAS_CHAVE, o);
    if (skinAtual === id) { escolherSkin('classico'); return; }
    renderizarEstilos();
}
function restaurarSkins() { _gravarJson(OCULTAS_CHAVE, []); renderizarEstilos(); }

function renderizarEstilos() {
    const c = document.getElementById('estilosCorpo'); if (!c) return;
    const sw = (a, id) => `<i id="${id}" class="${id === 'swC0' ? 'sw-main' : ''}" style="background:${a}"></i>`;
    const cu = SKINS.custom, sel = skinAtual === 'custom';
    const _tinta = pv => { const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); try { return _lum(rgb(pv[1])) > .4 ? ['#0f172a', '#334155'] : ['#f8fafc', '#cbd5e1']; } catch (e) { return ['#f8fafc', '#cbd5e1']; } };
    const estCard = (pv, sel) => { const t = _tinta(pv); return ` style="background:${pv[1]} !important;border-color:${sel ? pv[2] : pv[2] + '88'} !important;color:${t[0]} !important;--tx:${t[0]};--tx2:${t[1]}"`; };
    const lin = (k, nome) => `<div class="cu-lin"><span>${nome}</span><input type="range" class="hue-sl${customCfg[k].n ? ' neu' : ''}" min="0" max="439" value="${_slVal(customCfg[k])}" data-k="${k}" aria-label="${nome}" oninput="customAjustar('${k}',this.value)" onchange="renderizarEstilos()"><button type="button" class="cu-neu${customCfg[k].n ? ' on' : ''}" onclick="customNeutro('${k}')" aria-label="Cor neutra (sem tonalidade)">⚪</button></div>`;
    const cart = `<div class="skin-op cu${sel ? ' sel' : ''}"${estCard(cu.prev, sel)}><div onclick="escolherSkin('custom')"><b>${cu.nome}${sel ? ' ✓' : ''}</b><small>Arraste cada barra para escolher a tonalidade. ⚪ = sem cor (cinza).</small></div>
        <span class="skin-sw" style="margin-bottom:10px">${_vivoCfg(customCfg).map((x, i) => sw(x, 'swC' + i)).join('')}</span>
        ${lin('bg', 'Fundo')}${lin('card', 'Cartões')}${lin('acc', 'Botões')}${lin('dest', 'Destaque')}
        <div class="cu-modo"><button type="button" class="${customCfg.claro ? '' : 'on'}" onclick="customModo(false)">🌙 Escuro</button><button type="button" class="${customCfg.claro ? 'on' : ''}" onclick="customModo(true)">☀️ Claro</button><button type="button" onclick="customRestaurar()">↺ Padrão</button></div>
        <div class="cu-modo"><button type="button" class="${customCfg.fx ? 'on' : ''}" onclick="customFx(${!customCfg.fx})">✨ Efeito vidro e neon: ${customCfg.fx ? 'ligado' : 'desligado'}</button></div></div>`;
    const ocultas = skinsOcultas();
    const x = (acao, rot) => `<button type="button" class="skin-x" onclick="${acao}" aria-label="${rot}">✕</button>`;
    const sws = a => `<span class="skin-sw">${a.map((c, i) => `<i class="${i === 0 ? 'sw-main' : ''}" style="background:${c}"></i>`).join('')}</span>`;
    const cfgAtual = JSON.stringify(customCfg);
    const minhas = paletasSalvas().map(pl => { const ativa = sel && JSON.stringify(pl.cfg) === cfgAtual;
        return `<div class="skin-op${ativa ? ' sel' : ''}"${estCard(_prevCfg(pl.cfg), ativa)}><div class="skin-main" onclick="usarPaleta('${pl.id}')"><b>⭐ ${_esc(pl.nome)}${ativa ? ' ✓' : ''}</b><small>Sua paleta salva</small>${sws(_vivoCfg(pl.cfg))}</div>${x(`apagarPaleta('${pl.id}')`, 'Apagar paleta')}</div>`; }).join('');
    const base = Object.keys(SKINS).filter(id => id !== 'custom' && ocultas.indexOf(id) < 0).map(id => {
        const sk = SKINS[id];
        return `<div class="skin-op${id === skinAtual ? ' sel' : ''}"${estCard(sk.prev, id === skinAtual)}><div class="skin-main" onclick="escolherSkin('${id}')"><b>${sk.nome}${id === skinAtual ? ' ✓' : ''}</b><small>${sk.desc}</small>${sws(sk.prev)}</div>${id === 'classico' ? '' : x(`ocultarSkin('${id}')`, 'Apagar estilo')}</div>`;
    }).join('');
    c.innerHTML = cart + '<button type="button" class="cu-salvar" onclick="salvarPaleta()">💾 Salvar a minha paleta atual</button>'
        + (minhas ? '<div class="skin-sec">Minhas paletas</div>' + minhas : '')
        + '<div class="skin-sec">Estilos do app</div>' + base
        + (ocultas.length ? `<button type="button" class="cu-salvar cu-rest" onclick="restaurarSkins()">↺ Restaurar estilos apagados (${ocultas.length})</button>` : '')
        + '<p style="font-size:11px;color:var(--tx3);margin-top:6px;">Tudo fica salvo neste aparelho. O Clássico não pode ser apagado. Só as cores mudam; o desenho das telas é o mesmo.</p>';
}
function customSalvar() { try { localStorage.setItem(CUSTOM_CHAVE, JSON.stringify(customCfg)); localStorage.setItem(SKIN_CHAVE, 'custom'); } catch (e) {} }
function customAplicar(redesenhar) {
    atualizarSkinCustom(); aplicarSkin('custom'); customSalvar();
    _vivoCfg(customCfg).forEach((x, i) => { const e = document.getElementById('swC' + i); if (e) e.style.background = x; });
    if (redesenhar && typeof desenharPizza === 'function') { try { desenharPizza(); } catch (e) {} }
}
// Barra: 0–39 = preto, 40–399 = todas as cores (matiz 0–359), 400–439 = branco. Preto e branco = "sem cor" (cinza).
function _slVal(o) { return o.n ? (o.e === 'w' ? 439 : 0) : Math.max(40, Math.min(399, (+o.h || 0) + 40)); }
function customAjustar(k, v) {
    v = +v; const o = customCfg[k], sl = document.querySelector('.hue-sl[data-k="' + k + '"]');
    if (v < 40) { o.n = true; o.e = 'k'; } else if (v >= 400) { o.n = true; o.e = 'w'; } else { o.h = v - 40; o.n = false; delete o.e; }
    if (sl) sl.classList.toggle('neu', !!o.n);
    customAplicar(false);
}
function customNeutro(k) { customCfg[k].n = !customCfg[k].n; customAplicar(true); renderizarEstilos(); }
function customFx(on) { customCfg.fx = !!on; customAplicar(true); renderizarEstilos(); }
function customModo(claro) { customCfg.claro = !!claro; if (customCfg.bg.n && customCfg.bg.e) customCfg.bg.e = claro ? 'w' : 'k'; customAplicar(true); renderizarEstilos(); }
function customRestaurar() { customCfg = JSON.parse(JSON.stringify(CUSTOM_PADRAO)); customAplicar(true); renderizarEstilos(); }
function abrirEstilos() { renderizarEstilos(); abrirTela('telaEstilos'); }

(function () { let id = 'classico'; try { id = localStorage.getItem(SKIN_CHAVE) || 'classico'; } catch (e) {} aplicarSkin(id); })();
// Lê uma cor da skin atual (para desenhos em <canvas>, que não entendem var(--x))
function corCss(nome) { return getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || '#94a3b8'; }
