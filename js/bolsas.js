// bolsas.js — tarja "bolsa aberta / encerrada" sob o título.
// Estado: usa o marketState REAL da Yahoo (cachePrecos, com feriados) quando há um preço recente;
// senão calcula pelo horário oficial e marca "est." (estimativa: feriados não considerados, salvo 25/12 e 1/1).
// Horários (verificados): EUA 09:30–16:00 ET (pré 04:00, pós até 20:00) · B3 10:00–16:55 (horário de verão dos EUA)
// ou 10:00–17:55 (inverno), leilão de fecho até 18:00 · Londres 08:00–16:30 (leilão até 16:35; 12:30 em 24 e 31/12)
// · Frankfurt/Xetra 09:00–17:30 CET (leilão até 17:35).
const BOLSAS = {
    EUA: { nome: 'EUA', longo: 'EUA (NYSE/Nasdaq)', tz: 'America/New_York', info: '09:30–16:00 hora de Nova Iorque' },
    SHA: { nome: 'Xangai', longo: 'Xangai (Shanghai SE)', tz: 'Asia/Shanghai', info: '09:30–11:30 e 13:00–15:00, hora de Xangai (intervalo de almoço)', sess: [[570, 690], [780, 900]], fer: [[1, 1]] },
    TYO: { nome: 'Tóquio', longo: 'Tóquio (Japan Exchange)', tz: 'Asia/Tokyo', info: '09:00–11:30 e 12:30–15:30, hora de Tóquio (intervalo de almoço)', sess: [[540, 690], [750, 930]], fer: [[12, 31], [1, 1], [1, 2], [1, 3]] },
    EUR: { nome: 'Euronext', longo: 'Euronext (Paris, Amsterdã, Lisboa…)', tz: 'Europe/Paris', info: '09:00–17:30 hora de Paris (08:00–16:30 em Lisboa)', sess: [[540, 1050]], leilao: 5 },
    SHE: { nome: 'Shenzhen', longo: 'Shenzhen (Shenzhen SE)', tz: 'Asia/Shanghai', info: '09:30–11:30 e 13:00–15:00, hora de Xangai (intervalo de almoço)', sess: [[570, 690], [780, 900]], fer: [[1, 1]] },
    HKG: { nome: 'Hong Kong', longo: 'Hong Kong (HKEX)', tz: 'Asia/Hong_Kong', info: '09:30–12:00 e 13:00–16:00, hora de Hong Kong (intervalo de almoço)', sess: [[570, 720], [780, 960]], leilao: 10, fer: [[12, 25], [12, 26], [1, 1]] },
    TOR: { nome: 'Toronto', longo: 'Toronto (TMX)', tz: 'America/Toronto', info: '09:30–16:00 hora de Toronto', sess: [[570, 960]] },
    TWN: { nome: 'Taiwan', longo: 'Taiwan (TWSE)', tz: 'Asia/Taipei', info: '09:00–13:30 hora de Taipé', sess: [[540, 810]], fer: [[1, 1]] },
    IND: { nome: 'Índia', longo: 'Índia (BSE/NSE)', tz: 'Asia/Kolkata', info: '09:15–15:30 hora da Índia', sess: [[555, 930]], fer: [[12, 25], [1, 1]] },
    B3:  { nome: 'B3', longo: 'B3 (Brasil)', tz: 'America/Sao_Paulo', info: '10:00–17:55 (16:55 no horário de verão dos EUA), hora de Brasília' },
    LON: { nome: 'Londres', longo: 'Londres (LSE)', tz: 'Europe/London', info: '08:00–16:30 hora de Londres' },
    FRA: { nome: 'Frankfurt', longo: 'Frankfurt (Xetra)', tz: 'Europe/Berlin', info: '09:00–17:30 hora de Frankfurt' }
};
const BOLSA_CHAVE = 'agendaBolsa';
let bolsaEscolhida = 'EUA';
try { const b = localStorage.getItem(BOLSA_CHAVE); if (b && BOLSAS[b]) bolsaEscolhida = b; } catch (e) {}

const _fmtBolsa = {};
function partesNaBolsa(tz, data) {
    if (!_fmtBolsa[tz]) _fmtBolsa[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', weekday: 'short', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', timeZoneName: 'short' });
    const p = {}; _fmtBolsa[tz].formatToParts(data).forEach(x => { p[x.type] = x.value; });
    return { dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + (+p.minute), mes: +p.month, dia: +p.day, tzn: p.timeZoneName };
}
// Estado pelo horário: 'REGULAR' | 'PRE' | 'POST' | 'CLOSED'  (POST = pós-mercado ou leilão de fecho)
function estadoPorHorario(id, data) {
    const b = BOLSAS[id], t = partesNaBolsa(b.tz, data);
    if (t.dow === 0 || t.dow === 6) return 'CLOSED';
    const fer = b.fer || [[12, 25], [1, 1]];
    if (fer.some(f => f[0] === t.mes && f[1] === t.dia)) return 'CLOSED';
    const m = t.min, h = (a, mm) => a * 60 + (mm || 0);
    if (b.sess) { // bolsas por tabela de sessões (com intervalo de almoço e leilão de fecho)
        const fim = b.sess[b.sess.length - 1][1];
        if (b.sess.some(x => m >= x[0] && m < x[1])) return 'REGULAR';
        if (b.leilao && m >= fim && m < fim + b.leilao) return 'POST';
        return b.sess.length > 1 && m > b.sess[0][1] && m < b.sess[1][0] ? 'BREAK' : 'CLOSED';
    }
    if (id === 'EUA') return m >= h(9, 30) && m < h(16) ? 'REGULAR' : m >= h(4) && m < h(9, 30) ? 'PRE' : m >= h(16) && m < h(20) ? 'POST' : 'CLOSED';
    if (id === 'B3') {
        const verao = /DT/.test(partesNaBolsa('America/New_York', data).tzn); // EDT = horário de verão dos EUA
        const fecho = verao ? h(16, 55) : h(17, 55);
        return m >= h(10) && m < fecho ? 'REGULAR' : m >= fecho && m < h(18) ? 'POST' : 'CLOSED';
    }
    if (id === 'LON') {
        const cedo = t.mes === 12 && (t.dia === 24 || t.dia === 31), fecho = cedo ? h(12, 30) : h(16, 30);
        return m >= h(8) && m < fecho ? 'REGULAR' : m >= fecho && m < fecho + 5 ? 'POST' : 'CLOSED';
    }
    return m >= h(9) && m < h(17, 30) ? 'REGULAR' : m >= h(17, 30) && m < h(17, 35) ? 'POST' : 'CLOSED';
}
// Próxima mudança de estado pelo horário: devolve {quando: Date, para: estado} ou null
function proximaMudanca(id, agora) {
    const atual = estadoPorHorario(id, agora), passo = 5 * 60000;
    for (let t = agora.getTime() + passo; t < agora.getTime() + 8 * 86400000; t += passo) {
        if (estadoPorHorario(id, new Date(t)) !== atual) {
            let a = t - passo;
            while (a < t && estadoPorHorario(id, new Date(a)) === atual) a += 60000;
            return { quando: new Date(a), para: estadoPorHorario(id, new Date(a)) };
        }
    }
    return null;
}
// Que bolsa tem este ticker? (sufixo Yahoo; sem sufixo: BRL → B3, senão EUA)
function bolsaDoTicker(ticker, moeda) {
    const t = String(ticker || '').toUpperCase();
    if (/\.SA$/.test(t)) return 'B3';
    if (/\.L$/.test(t)) return 'LON';
    if (/\.(DE|F)$/.test(t)) return 'FRA';
    if (/\.SS$/.test(t)) return 'SHA';
    if (/\.SZ$/.test(t)) return 'SHE';
    if (/\.T$/.test(t)) return 'TYO';
    if (/\.HK$/.test(t)) return 'HKG';
    if (/\.(TO|V)$/.test(t)) return 'TOR';
    if (/\.(TW|TWO)$/.test(t)) return 'TWN';
    if (/\.(BO|NS)$/.test(t)) return 'IND';
    if (/\.(PA|AS|BR|LS|MI|IR|OL)$/.test(t)) return 'EUR';
    if (t.indexOf('.') === -1 && moeda === 'BRL') return 'B3';
    return 'EUA';
}
function bolsaDoFiltro() {
    const sel = document.getElementById('filtroAtivo'), f = sel && sel.value;
    if (!f || f === 'TODOS') return null;
    const op = (typeof agenda !== 'undefined' ? agenda : []).find(i => i.ticker === f);
    return bolsaDoTicker(f, op && op.moeda);
}
// Estado real da Yahoo (com feriados) para a bolsa, se houver um preço recente de um ativo dela
function estadoYahooDaBolsa(id) {
    if (typeof cachePrecos === 'undefined') return null;
    const cand = [];
    (typeof agenda !== 'undefined' ? agenda : []).forEach(i => cand.push(typeof tickerYahooDoAtivo === 'function' ? tickerYahooDoAtivo(i.ticker, i.moeda) : i.ticker));
    (typeof watchlist !== 'undefined' ? watchlist : []).forEach(w => cand.push(typeof w === 'string' ? w : (w && (w.ticker || w.symbol))));
    for (const tk of cand) {
        const c = tk && cachePrecos[tk];
        if (c && c.estadoReal && Date.now() - c.ts < 10 * 60000 && bolsaDoTicker(tk, tk.indexOf('.') === -1 ? 'USD' : '') === id) {
            const s = { REGULAR: 'REGULAR', PRE: 'PRE', PREPRE: 'PRE', POST: 'POST', POSTPOST: 'POST', CLOSED: 'CLOSED' }[c.marketState];
            if (s) return s;
        }
    }
    return null;
}
function duracaoCurta(ms) {
    const mi = Math.max(1, Math.round(ms / 60000));
    if (mi < 60) return mi + ' min';
    const hh = Math.floor(mi / 60), r = mi % 60;
    return hh + 'h' + (r ? String(r).padStart(2, '0') : '');
}
function textoTarja(id, agora) {
    const b = BOLSAS[id], hor = estadoPorHorario(id, agora), yah = estadoYahooDaBolsa(id);
    const est = yah || hor, estimativa = !yah;
    const rotulo = { REGULAR: 'Aberta', PRE: 'Pré-mercado', POST: (id === 'EUA' ? 'Pós-mercado' : 'Leilão de fechamento'), CLOSED: 'Encerrada', BREAK: 'Intervalo de almoço' }[est];
    let extra = '';
    if (est === hor) { // contagem só quando coerente com o horário
        const pm = proximaMudanca(id, agora);
        if (pm) {
            const ms = pm.quando - agora;
            const dia = (d) => d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            // quando é o pré-mercado que vem a seguir, o que interessa é a abertura do pregão (hora local do aparelho)
            let alvo = pm.quando;
            if (est !== 'REGULAR' && pm.para !== 'REGULAR') { for (let t = pm.quando.getTime(); t < agora.getTime() + 8 * 86400000; t += 60000) { if (estadoPorHorario(id, new Date(t)) === 'REGULAR') { alvo = new Date(t); break; } } }
            const msA = alvo - agora;
            if (est === 'REGULAR') extra = 'fecha em ' + duracaoCurta(ms);
            else if (est === 'POST' && est !== 'BREAK') extra = 'muda em ' + duracaoCurta(ms);
            else if (msA < 24 * 3600000) extra = 'pregão abre em ' + duracaoCurta(msA);
            else extra = 'pregão abre ' + dia(alvo);
        }
    }
    const classe = est === 'REGULAR' ? 'aberta' : est === 'CLOSED' ? 'fechada' : (est === 'PRE' || est === 'BREAK') ? 'pre' : 'pos';
    return { classe, html: `<span class="tb-dot"></span><b>${b.nome}</b><span>${rotulo}${extra ? ' · ' + extra : ''}</span>${estimativa ? '<span class="tb-est">estim.</span>' : ''}` };
}
function atualizarTarja() {
    const el = document.getElementById('tarjaBolsa'); if (!el) return;
    const id = bolsaDoFiltro() || bolsaEscolhida;
    const r = textoTarja(id, new Date());
    el.className = 'tarja-bolsa ' + r.classe;
    el.innerHTML = r.html;
}
function renderizarEscolhaBolsa() {
    const c = document.getElementById('bolsaCorpo'); if (!c) return;
    c.innerHTML = Object.keys(BOLSAS).map(id => `<button type="button" class="bolsa-op${id === bolsaEscolhida ? ' sel' : ''}" onclick="escolherBolsa('${id}')"><span>${BOLSAS[id].longo}<small>${BOLSAS[id].info}</small></span><span>${id === bolsaEscolhida ? '✓' : ''}</span></button>`).join('')
        + '<p style="font-size:11px;color:var(--tx3);margin-top:6px;line-height:1.5;">Quando filtra um ativo no Histórico, a tarja passa a mostrar a bolsa dele. “estim.” = estimado pelo horário oficial, na hora do seu aparelho (feriados não considerados); sem “estim.” = estado confirmado pela Yahoo.</p>';
}
function abrirEscolhaBolsa() { renderizarEscolhaBolsa(); abrirTela('telaBolsa'); }
function escolherBolsa(id) {
    if (!BOLSAS[id]) return;
    bolsaEscolhida = id;
    try { localStorage.setItem(BOLSA_CHAVE, id); } catch (e) {}
    atualizarTarja(); fecharTela('telaBolsa');
}
(function () {
    atualizarTarja();
    setInterval(atualizarTarja, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarTarja(); });
    const f = document.getElementById('filtroAtivo'); if (f) f.addEventListener('change', atualizarTarja);
})();
