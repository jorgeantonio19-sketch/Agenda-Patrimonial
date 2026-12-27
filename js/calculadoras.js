// calculadoras.js — duas calculadoras novas (Menu → Calculadoras):
//  1) 💱 Conversor de Moedas: calculadora completa (+ − × ÷ % parênteses) + 50 moedas, 4 conversões ao mesmo tempo,
//     cotações re-buscadas a cada 60 s enquanto a tela está aberta.
//  2) 🏖️ Aposentadoria e Renda Passiva: patrimônio necessário, projeção, aporte necessário e tempo para chegar lá.

// ---------- núcleo puro (testável) ----------
// Avalia "12,5+3×(2−1)%" → número. Aceita + − × ÷ * / ( ) % e vírgula decimal. Devolve NaN se inválido.
function calcAvaliar(txt) {
    const s = String(txt).replace(/\s+/g, '').replace(/×|x|X/g, '*').replace(/÷/g, '/').replace(/−|–/g, '-').replace(/,/g, '.');
    if (!s || /[^0-9+\-*/().%]/.test(s)) return NaN;
    let i = 0, ultPct = false;
    const pico = () => s[i];
    function expr() {
        let v = termo();
        while (pico() === '+' || pico() === '-') {
            const op = s[i++]; let t = termo();
            if (ultPct) t = v * t; // "100+10%" = 110 (o % é sobre o valor à esquerda)
            v = op === '+' ? v + t : v - t;
        }
        return v;
    }
    function termo() {
        let v = fator(); ultPct = false;
        while (pico() === '*' || pico() === '/' || pico() === '%') {
            if (pico() === '%') { i++; v = v / 100; ultPct = true; continue; }
            const op = s[i++]; const f = fator();
            v = op === '*' ? v * f : v / f; ultPct = false;
        }
        return v;
    }
    function fator() {
        let sinal = 1;
        while (pico() === '-' || pico() === '+') { if (s[i++] === '-') sinal = -sinal; }
        let v;
        if (pico() === '(') { i++; v = expr(); if (pico() !== ')') throw 0; i++; }
        else { const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i)); if (!m) throw 0; v = parseFloat(m[0]); i += m[0].length; }
        return sinal * v;
    }
    try { const r = expr(); if (i !== s.length || !isFinite(r)) return NaN; return parseFloat(r.toPrecision(12)); } catch (e) { return NaN; }
}

// Aposentadoria: taxa real ao ano → mensal efetiva. Meta = renda mensal ÷ taxa mensal (viver só dos rendimentos).
function calcAposentadoria(o) {
    const im = Math.pow(1 + o.taxaAno / 100, 1 / 12) - 1;
    const n = Math.round(o.anos * 12);
    const meta = im > 0 ? o.renda / im : Infinity;
    const f = Math.pow(1 + im, n);
    const projetado = o.patrimonio * f + (im > 0 ? o.aporte * (f - 1) / im : o.aporte * n);
    const rendaProj = projetado * im;
    let aporteNec = 0;
    if (im > 0 && n > 0) aporteNec = Math.max(0, (meta - o.patrimonio * f) * im / (f - 1));
    let meses = null; // meses até a meta com o aporte atual
    { let sd = o.patrimonio; for (let m = 0; m <= 1200; m++) { if (sd >= meta) { meses = m; break; } sd = sd * (1 + im) + o.aporte; } }
    return { im, n, meta, projetado, rendaProj, aporteNec, meses, atinge: projetado >= meta };
}

// ---------- 50 moedas ----------
const MOEDAS = [
    ['USD', 'Dólar americano', '🇺🇸'], ['EUR', 'Euro', '🇪🇺'], ['BRL', 'Real brasileiro', '🇧🇷'], ['GBP', 'Libra esterlina', '🇬🇧'], ['JPY', 'Iene japonês', '🇯🇵'],
    ['CHF', 'Franco suíço', '🇨🇭'], ['CAD', 'Dólar canadense', '🇨🇦'], ['AUD', 'Dólar australiano', '🇦🇺'], ['NZD', 'Dólar neozelandês', '🇳🇿'], ['CNY', 'Yuan chinês', '🇨🇳'],
    ['HKD', 'Dólar de Hong Kong', '🇭🇰'], ['SGD', 'Dólar de Singapura', '🇸🇬'], ['KRW', 'Won sul-coreano', '🇰🇷'], ['INR', 'Rupia indiana', '🇮🇳'], ['MXN', 'Peso mexicano', '🇲🇽'],
    ['ARS', 'Peso argentino', '🇦🇷'], ['CLP', 'Peso chileno', '🇨🇱'], ['COP', 'Peso colombiano', '🇨🇴'], ['PEN', 'Sol peruano', '🇵🇪'], ['UYU', 'Peso uruguaio', '🇺🇾'],
    ['ZAR', 'Rand sul-africano', '🇿🇦'], ['TRY', 'Lira turca', '🇹🇷'], ['RUB', 'Rublo russo', '🇷🇺'], ['SEK', 'Coroa sueca', '🇸🇪'], ['NOK', 'Coroa norueguesa', '🇳🇴'],
    ['DKK', 'Coroa dinamarquesa', '🇩🇰'], ['PLN', 'Zloty polonês', '🇵🇱'], ['CZK', 'Coroa tcheca', '🇨🇿'], ['HUF', 'Florim húngaro', '🇭🇺'], ['RON', 'Leu romeno', '🇷🇴'],
    ['BGN', 'Lev búlgaro', '🇧🇬'], ['AED', 'Dirham dos Emirados', '🇦🇪'], ['SAR', 'Rial saudita', '🇸🇦'], ['ILS', 'Xéquel israelense', '🇮🇱'], ['EGP', 'Libra egípcia', '🇪🇬'],
    ['THB', 'Baht tailandês', '🇹🇭'], ['IDR', 'Rupia indonésia', '🇮🇩'], ['MYR', 'Ringgit malaio', '🇲🇾'], ['PHP', 'Peso filipino', '🇵🇭'], ['VND', 'Dong vietnamita', '🇻🇳'],
    ['TWD', 'Novo dólar taiwanês', '🇹🇼'], ['NGN', 'Naira nigeriana', '🇳🇬'], ['KES', 'Xelim queniano', '🇰🇪'], ['MAD', 'Dirham marroquino', '🇲🇦'], ['UAH', 'Hryvnia ucraniana', '🇺🇦'],
    ['ISK', 'Coroa islandesa', '🇮🇸'], ['PKR', 'Rupia paquistanesa', '🇵🇰'], ['BDT', 'Taka de Bangladesh', '🇧🇩'], ['QAR', 'Rial do Catar', '🇶🇦'], ['KWD', 'Dinar kuwaitiano', '🇰🇼']
];
const CONV_CFG = 'agenda_conv_cfg', CONV_RATES = 'agenda_conv_rates'; // globais (não variam por carteira)
let convRates = null, convQuando = 0, convExpr = '', convTimer = null, convBusy = false, convFalhou = false;
let convCfg = { base: 'BRL', alvos: ['USD', 'EUR', 'GBP', 'JPY'] };
try { const c = JSON.parse(localStorage.getItem(CONV_CFG) || 'null'); if (c && c.base && Array.isArray(c.alvos) && c.alvos.length === 4) convCfg = c; } catch (e) {}
try { const r = JSON.parse(localStorage.getItem(CONV_RATES) || 'null'); if (r && r.rates && r.rates.USD) { convRates = r.rates; convQuando = r.t || 0; } } catch (e) {}

const _cEsc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function convMoeda(cod) { return MOEDAS.find(m => m[0] === cod) || [cod, cod, '💱']; }
function convConverter(v, de, para) { if (!convRates || !convRates[de] || !convRates[para]) return NaN; return v / convRates[de] * convRates[para]; }
function convFmt(v, cod) {
    if (!isFinite(v)) return '—';
    const casas = Math.abs(v) >= 1000 || ['JPY', 'KRW', 'VND', 'IDR', 'CLP', 'HUF', 'ISK', 'PKR', 'COP'].indexOf(cod) >= 0 ? 2 : (Math.abs(v) < 1 && v !== 0 ? 4 : 2);
    return fmtNum(v, casas);
}

async function convBuscar(forcar) {
    if (convBusy) return; convBusy = true;
    const fontes = ['/api/cambio', 'https://open.er-api.com/v6/latest/USD'];
    let ok = false;
    for (const url of fontes) {
        try {
            const r = await fetch(url, { headers: { 'Accept': 'application/json' }, cache: 'no-store' });
            if (!r.ok) continue;
            const d = await r.json();
            if (d && d.rates && d.rates.EUR && d.rates.BRL) {
                convRates = d.rates; convRates.USD = 1; convQuando = Date.now(); ok = true;
                try { localStorage.setItem(CONV_RATES, JSON.stringify({ t: convQuando, rates: MOEDAS.reduce((a, m) => { if (convRates[m[0]]) a[m[0]] = convRates[m[0]]; return a; }, {}) })); } catch (e) {}
                break;
            }
        } catch (e) {}
    }
    convFalhou = !ok; convBusy = false;
    if (document.getElementById('telaConversor')) convDesenharResultados();
}

function abrirConversor() {
    abrirTela('telaConversor'); convMontar(); convBuscar(true);
    if (convTimer) clearInterval(convTimer);
    convTimer = setInterval(() => {
        const t = document.getElementById('telaConversor');
        if (!t || !t.classList.contains('active')) { clearInterval(convTimer); convTimer = null; return; }
        convBuscar(false);
    }, 60000);
}

function convMontar() {
    const c = document.getElementById('conversorCorpo'); if (!c) return;
    const opts = sel => MOEDAS.map(m => `<option value="${m[0]}"${m[0] === sel ? ' selected' : ''}>${m[2]} ${m[0]} — ${m[1]}</option>`).join('');
    const teclas = [['C', 'tc-fn'], ['⌫', 'tc-fn'], ['%', 'tc-fn'], ['÷', 'tc-op'], ['7'], ['8'], ['9'], ['×', 'tc-op'], ['4'], ['5'], ['6'], ['−', 'tc-op'], ['1'], ['2'], ['3'], ['+', 'tc-op'], ['(', 'tc-fn'], ['0'], [',', ''], [')', 'tc-fn'], ['=', 'tc-eq']];
    c.innerHTML = `<div class="section-card conv-card">
        <div class="conv-disp"><div id="convExpr" class="conv-expr">0</div><div id="convRes" class="conv-res"></div></div>
        <div class="conv-teclas">${teclas.map(t => `<button type="button" class="tc ${t[1] || ''}" onclick="convTecla('${t[0]}')">${t[0]}</button>`).join('')}</div>
        <label class="conv-lbl">Valor em</label>
        <select id="convBase" class="conv-sel" onchange="convTrocarBase(this.value)">${opts(convCfg.base)}</select>
        <div id="convStatus" class="conv-status"></div>
    </div>
    <div class="section-card conv-card"><label class="conv-lbl" style="margin-top:0">Convertido para</label>
        ${convCfg.alvos.map((a, i) => `<div class="conv-alvo"><select class="conv-sel conv-mini" onchange="convTrocarAlvo(${i},this.value)" aria-label="Moeda ${i + 1}">${opts(a)}</select><div id="convAlvo${i}" class="conv-val">—</div><small id="convTx${i}" class="conv-tx"></small></div>`).join('')}
    </div>
    <details class="section-card conv-card"><summary class="conv-sum">📋 Ver as 50 moedas de uma vez</summary><div id="convTodas"></div></details>
    <p class="cart-nota">Cotações buscadas a cada 60 segundos enquanto esta tela está aberta. A fonte pode atualizar uma vez por dia; é referência, não valor de operação de câmbio.</p>`;
    convDesenharExpr(); convDesenharResultados();
}
function convTecla(t) {
    if (t === 'C') convExpr = '';
    else if (t === '=') { const v = convValor(); if (isFinite(v)) convExpr = String(v).replace('.', ','); }
    else if (t === '⌫') convExpr = convExpr.slice(0, -1);
    else convExpr += t;
    if (convExpr.length > 60) convExpr = convExpr.slice(0, 60);
    convDesenharExpr(); convDesenharResultados();
}
function convValor() { const v = calcAvaliar(convExpr || '0'); return v; }
function convDesenharExpr() { const e = document.getElementById('convExpr'); if (e) e.textContent = convExpr || '0'; }
function convTrocarBase(c) { convCfg.base = c; try { localStorage.setItem(CONV_CFG, JSON.stringify(convCfg)); } catch (e) {} convDesenharResultados(); }
function convTrocarAlvo(i, c) { convCfg.alvos[i] = c; try { localStorage.setItem(CONV_CFG, JSON.stringify(convCfg)); } catch (e) {} convDesenharResultados(); }
function convDesenharResultados() {
    const v = convValor(), r = document.getElementById('convRes'); if (!r) return;
    r.textContent = isFinite(v) ? '= ' + convFmt(v, convCfg.base) + ' ' + convCfg.base : 'expressão incompleta';
    convCfg.alvos.forEach((a, i) => {
        const e = document.getElementById('convAlvo' + i), t = document.getElementById('convTx' + i); if (!e) return;
        const x = convConverter(isFinite(v) ? v : 0, convCfg.base, a);
        e.textContent = isFinite(v) && isFinite(x) ? convFmt(x, a) + ' ' + a : '—';
        const u = convConverter(1, convCfg.base, a);
        if (t) t.textContent = isFinite(u) ? '1 ' + convCfg.base + ' = ' + convFmt(u, a) + ' ' + a : '';
    });
    const st = document.getElementById('convStatus');
    if (st) {
        const h = convQuando ? new Date(convQuando).toLocaleTimeString('pt-BR') : '';
        st.textContent = !convRates ? (convBusy ? '⏳ Buscando cotações…' : '⚠️ Sem cotações. Verifique a internet.') : (convFalhou ? '⚠️ Sem conexão — usando a última cotação (' + h + ')' : '🟢 Atualizado às ' + h);
    }
    const td = document.getElementById('convTodas');
    if (td) td.innerHTML = '<div class="conv-grade">' + MOEDAS.filter(m => m[0] !== convCfg.base).map(m => { const x = convConverter(isFinite(v) ? v : 0, convCfg.base, m[0]); return `<div><span>${m[2]} ${m[0]}</span><b>${isFinite(v) && isFinite(x) ? convFmt(x, m[0]) : '—'}</b></div>`; }).join('') + '</div>';
}

// ---------- Aposentadoria ----------
const APOS_CHAVE = 'agenda_apos_entradas';
function aposFmt(v) { return (typeof jurosFmt === 'function') ? jurosFmt(v) : fmtNum(v); }
function aposNum(id) { const v = lerNumero(document.getElementById(id).value); return isFinite(v) ? v : 0; }
function abrirAposentadoria() {
    abrirTela('telaAposentadoria');
    try { const s = JSON.parse(localStorage.getItem(APOS_CHAVE) || 'null'); if (s) ['aposRenda', 'aposPatr', 'aposAporte', 'aposTaxa', 'aposAnos'].forEach(k => { if (s[k] != null && document.getElementById(k) && !document.getElementById(k).value) document.getElementById(k).value = s[k]; }); } catch (e) {}
    calcularAposentadoria();
}
function calcularAposentadoria() {
    const ids = ['aposRenda', 'aposPatr', 'aposAporte', 'aposTaxa', 'aposAnos'];
    try { const s = {}; ids.forEach(k => s[k] = document.getElementById(k).value); localStorage.setItem(APOS_CHAVE, JSON.stringify(s)); } catch (e) {}
    const renda = aposNum('aposRenda'), patr = aposNum('aposPatr'), aporte = aposNum('aposAporte'), taxa = aposNum('aposTaxa'), anos = aposNum('aposAnos');
    const out = document.getElementById('aposResultado'); if (!out) return;
    if (renda <= 0 || taxa <= 0 || taxa > 100) { out.innerHTML = '<p class="cart-nota">Preencha a renda mensal que você quer e a taxa (ao ano, acima da inflação).</p>'; return; }
    const r = calcAposentadoria({ renda, patrimonio: patr, aporte, taxaAno: taxa, anos });
    const tempo = r.meses == null ? 'mais de 100 anos' : (r.meses === 0 ? 'já atingiu' : Math.floor(r.meses / 12) + ' ano(s) e ' + (r.meses % 12) + ' mês(es)');
    out.innerHTML =
        `<div class="juros-renda" style="max-width:none"><span>🎯 Patrimônio necessário</span><b>${aposFmt(r.meta)}</b><small>para render ${aposFmt(renda)}/mês a ${fmtNum(r.im * 100, 3)}% ao mês</small></div>` +
        (anos > 0 ? `<div class="juros-detalhe">
          <div class="juros-lin"><span>Patrimônio em ${fmtNum(anos, anos % 1 ? 1 : 0)} ano(s)</span><b>${aposFmt(r.projetado)}</b></div>
          <div class="juros-lin"><span>Renda mensal projetada</span><b style="color:var(--pos)">${aposFmt(r.rendaProj)}</b></div>
          <div class="juros-lin"><span>${r.atinge ? 'Sobra' : 'Falta'} no prazo</span><b style="color:var(${r.atinge ? '--pos' : '--neg'})">${aposFmt(Math.abs(r.projetado - r.meta))}</b></div>
          <div class="juros-lin"><span>Aporte mensal necessário</span><b>${aposFmt(r.aporteNec)}</b></div>` : '<div class="juros-detalhe">') +
        `<div class="juros-lin"><span>Com seu aporte atual, chega em</span><b>${tempo}</b></div></div>`;
}
