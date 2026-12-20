// api/ativo.js
// Função serverless do Vercel — junta numa só resposta tudo o que a Yahoo Finance
// sabe sobre um ativo: gráfico, indicadores, perfil, dividendos e notícias.
// Cada secção é independente: se uma falhar, as outras continuam (ver "diagnostico").
//
// Uso: /api/ativo?symbol=AAPL                      (tudo, gráfico 1 mês)
//      /api/ativo?symbol=AAPL&range=1y&parte=grafico   (só o gráfico, resposta leve)

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const RANGES = {
    '1d': '5m', '5d': '30m', '1mo': '1d', '6mo': '1d', '1y': '1d', '5y': '1wk'
};

// ===== fetch com limite de tempo =====
async function pedir(url, opcoes = {}, ms = 6000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms);
    try {
        return await fetch(url, {
            ...opcoes,
            signal: ctl.signal,
            headers: { 'User-Agent': UA, 'Accept': 'application/json,text/plain,*/*', ...(opcoes.headers || {}) }
        });
    } finally {
        clearTimeout(timer);
    }
}

async function pedirJson(url, opcoes, ms) {
    const r = await pedir(url, opcoes, ms);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
}

// ===== sessão (cookie + crumb) — a Yahoo exige isto só para o quoteSummary =====
let sessao = null; // { cookie, crumb, ts }

async function obterSessao(forcar) {
    if (!forcar && sessao && Date.now() - sessao.ts < 30 * 60 * 1000) return sessao;

    const r1 = await pedir('https://fc.yahoo.com/', { redirect: 'manual' });
    let cookies = [];
    if (r1.headers.getSetCookie) cookies = r1.headers.getSetCookie();
    else {
        const c = r1.headers.get('set-cookie');
        if (c) cookies = c.split(/,(?=\s*[A-Za-z0-9_]+=)/);
    }
    const cookie = cookies.map(c => c.split(';')[0]).filter(Boolean).join('; ');
    if (!cookie) throw new Error('sem cookie');

    const r2 = await pedir('https://query1.finance.yahoo.com/v1/test/getcrumb', { headers: { Cookie: cookie } });
    if (!r2.ok) throw new Error('crumb HTTP ' + r2.status);
    const crumb = (await r2.text()).trim();
    if (!crumb || crumb.length > 50 || crumb.includes('<')) throw new Error('crumb inválido');

    sessao = { cookie, crumb, ts: Date.now() };
    return sessao;
}

// ===== utilitários =====
const raw = (v) => (v && typeof v === 'object' && 'raw' in v) ? v.raw : (v === undefined ? null : v);
const num = (v) => { v = raw(v); return (typeof v === 'number' && isFinite(v)) ? v : null; };

// ===== A) gráfico =====
async function buscarGrafico(symbol, range) {
    const interval = RANGES[range];
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
    const data = await pedirJson(url);
    const result = data.chart && data.chart.result && data.chart.result[0];
    if (!result) throw new Error('sem resultado');
    const meta = result.meta || {};
    const ts = result.timestamp || [];
    const closes = (result.indicators && result.indicators.quote && result.indicators.quote[0] && result.indicators.quote[0].close) || [];
    const pontos = [];
    for (let i = 0; i < ts.length; i++) {
        if (typeof closes[i] === 'number' && isFinite(closes[i])) pontos.push([ts[i], closes[i]]);
    }
    return { meta, pontos };
}

// ===== B) dividendos (últimos anos) =====
async function buscarDividendos(symbol) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1mo&range=5y&events=div`;
    const data = await pedirJson(url);
    const result = data.chart && data.chart.result && data.chart.result[0];
    const divs = result && result.events && result.events.dividends;
    if (!divs) return [];
    return Object.values(divs)
        .map(d => ({ ts: d.date, valor: d.amount }))
        .filter(d => typeof d.valor === 'number' && d.ts)
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 10);
}

// ===== C) indicadores + perfil =====
async function buscarResumo(symbol) {
    const modulos = 'price,summaryDetail,defaultKeyStatistics,financialData,assetProfile,calendarEvents';
    const montar = (s) => `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=${modulos}&crumb=${encodeURIComponent(s.crumb)}`;

    let s = await obterSessao(false);
    let r = await pedir(montar(s), { headers: { Cookie: s.cookie } });
    if (r.status === 401 || r.status === 403) {          // crumb expirou: renova e tenta uma vez mais
        s = await obterSessao(true);
        r = await pedir(montar(s), { headers: { Cookie: s.cookie } });
    }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const data = await r.json();
    const q = data.quoteSummary && data.quoteSummary.result && data.quoteSummary.result[0];
    if (!q) throw new Error('sem resultado');
    return q;
}

// ===== D) notícias =====
async function buscarNoticias(symbol) {
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&quotesCount=0&newsCount=10&listsCount=0`;
    const data = await pedirJson(url);
    return (data.news || []).map(n => {
        let imagem = null;
        const res = n.thumbnail && n.thumbnail.resolutions;
        if (res && res.length) imagem = (res[res.length - 1] || res[0]).url || null;
        return {
            titulo: n.title || '',
            fonte: n.publisher || '',
            link: n.link || '',
            ts: n.providerPublishTime || null,
            imagem
        };
    }).filter(n => n.titulo);
}

export default async function handler(req, res) {
    const symbol = String(req.query.symbol || '').trim();
    let range = String(req.query.range || '1mo');
    const soGrafico = req.query.parte === 'grafico';

    res.setHeader('Access-Control-Allow-Origin', '*');

    if (!/^[A-Za-z0-9.^=\-]{1,20}$/.test(symbol)) {
        res.status(400).json({ error: 'Parâmetro "symbol" inválido ou em falta. Ex: /api/ativo?symbol=AAPL' });
        return;
    }
    if (!RANGES[range]) range = '1mo';

    try {
        const tarefas = soGrafico
            ? [buscarGrafico(symbol, range)]
            : [buscarGrafico(symbol, range), buscarResumo(symbol), buscarNoticias(symbol), buscarDividendos(symbol)];
        const r = await Promise.allSettled(tarefas);

        const [rGraf, rResumo, rNoticias, rDivs] = r;
        const diag = {
            grafico: rGraf.status === 'fulfilled',
            indicadores: soGrafico ? undefined : rResumo.status === 'fulfilled',
            noticias: soGrafico ? undefined : rNoticias.status === 'fulfilled',
            dividendos: soGrafico ? undefined : rDivs.status === 'fulfilled'
        };
        const erros = {};
        if (rGraf.status === 'rejected') erros.grafico = String(rGraf.reason && rGraf.reason.message || rGraf.reason);
        if (!soGrafico) {
            if (rResumo.status === 'rejected') erros.indicadores = String(rResumo.reason && rResumo.reason.message || rResumo.reason);
            if (rNoticias.status === 'rejected') erros.noticias = String(rNoticias.reason && rNoticias.reason.message || rNoticias.reason);
            if (rDivs.status === 'rejected') erros.dividendos = String(rDivs.reason && rDivs.reason.message || rDivs.reason);
        }

        const algumOk = r.some(x => x.status === 'fulfilled');
        if (!algumOk) {
            res.status(502).json({ error: 'Yahoo Finance indisponível.', erros });
            return;
        }

        const out = { symbol, diagnostico: diag, erros };

        // ---- gráfico + cotação ----
        let meta = {};
        if (rGraf.status === 'fulfilled') {
            meta = rGraf.value.meta;
            out.grafico = { range, pontos: rGraf.value.pontos, anterior: num(meta.chartPreviousClose) ?? num(meta.previousClose) };
        }

        // ---- resumo (preço, indicadores, perfil) ----
        const q = rResumo && rResumo.status === 'fulfilled' ? rResumo.value : null;
        const price = (q && q.price) || {};
        const sd = (q && q.summaryDetail) || {};
        const ks = (q && q.defaultKeyStatistics) || {};
        const fd = (q && q.financialData) || {};
        const ap = (q && q.assetProfile) || {};
        const ce = (q && q.calendarEvents) || {};

        const precoAtual = num(meta.regularMarketPrice) ?? num(price.regularMarketPrice);
        const anterior = num(meta.chartPreviousClose) ?? num(price.regularMarketPreviousClose) ?? num(meta.previousClose);
        out.nome = meta.longName || meta.shortName || raw(price.longName) || raw(price.shortName) || symbol;
        out.bolsa = meta.fullExchangeName || meta.exchangeName || raw(price.exchangeName) || null;
        out.moeda = meta.currency || raw(price.currency) || 'USD';
        out.tipo = meta.instrumentType || raw(price.quoteType) || null;

        if (precoAtual !== null) {
            out.cotacao = {
                preco: precoAtual,
                anterior,
                variacao: anterior ? precoAtual - anterior : null,
                variacaoPct: anterior ? (precoAtual - anterior) / anterior * 100 : null,
                abertura: num(sd.open),
                maxDia: num(meta.regularMarketDayHigh) ?? num(sd.dayHigh),
                minDia: num(meta.regularMarketDayLow) ?? num(sd.dayLow),
                volume: num(meta.regularMarketVolume) ?? num(sd.volume),
                mercado: meta.marketState || raw(price.marketState) || null,
                ts: num(meta.regularMarketTime),
                max52: num(meta.fiftyTwoWeekHigh) ?? num(sd.fiftyTwoWeekHigh),
                min52: num(meta.fiftyTwoWeekLow) ?? num(sd.fiftyTwoWeekLow)
            };
        }

        if (q) {
            out.indicadores = {
                valorMercado: num(price.marketCap) ?? num(sd.marketCap),
                pl: num(sd.trailingPE),
                plFuturo: num(sd.forwardPE) ?? num(ks.forwardPE),
                lpa: num(ks.trailingEps),
                dividendoAnual: num(sd.dividendRate),
                yield: num(sd.dividendYield) ?? num(sd.trailingAnnualDividendYield),
                payout: num(sd.payoutRatio),
                beta: num(sd.beta) ?? num(ks.beta),
                precoValorPatrimonial: num(ks.priceToBook),
                valorPatrimonialPorAcao: num(ks.bookValue),
                receita: num(fd.totalRevenue),
                margemLiquida: num(fd.profitMargins) ?? num(ks.profitMargins),
                roe: num(fd.returnOnEquity),
                dividaPatrimonio: num(fd.debtToEquity),
                caixa: num(fd.totalCash),
                recomendacao: raw(fd.recommendationKey),
                precoAlvo: num(fd.targetMeanPrice),
                precoAlvoMax: num(fd.targetHighPrice),
                precoAlvoMin: num(fd.targetLowPrice),
                nAnalistas: num(fd.numberOfAnalystOpinions),
                mediaVolume: num(sd.averageVolume),
                acoesEmCirculacao: num(ks.sharesOutstanding),
                proximosResultados: (ce.earnings && ce.earnings.earningsDate && ce.earnings.earningsDate[0]) ? num(ce.earnings.earningsDate[0]) : null,
                exDividendo: num(sd.exDividendDate) ?? num(ce.exDividendDate)
            };
            out.perfil = {
                setor: ap.sector || null,
                industria: ap.industry || null,
                pais: ap.country || null,
                cidade: ap.city || null,
                site: ap.website || null,
                funcionarios: num(ap.fullTimeEmployees),
                descricao: ap.longBusinessSummary || null
            };
        }

        if (rDivs && rDivs.status === 'fulfilled') out.dividendos = rDivs.value;
        if (rNoticias && rNoticias.status === 'fulfilled') out.noticias = rNoticias.value;

        res.setHeader('Cache-Control', soGrafico ? 's-maxage=30, stale-while-revalidate=60' : 's-maxage=60, stale-while-revalidate=120');
        res.status(200).json(out);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao obter dados do ativo.', detalhe: String(err) });
    }
}
