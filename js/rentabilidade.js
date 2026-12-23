// rentabilidade.js — Relatórios → "vs Mercado": retorno da carteira (TWR e TIR) contra S&P 500 e IBOV.
// Método (mensal, em USD ao câmbio de hoje — o app não guarda câmbio histórico):
//   Valor do mês  = ações/FIIs/REITs/ETFs (cotas × fecho mensal Yahoo) + Renda Fixa acumulada + rendimentos já recebidos (dividendos + opções)
//   Fluxo do mês  = compras − vendas de ações + capital novo da Renda Fixa
//   Retorno do mês (Dietz modificado) = (Vfim − Vini − Fluxo) / (Vini + Fluxo/2)   → TWR = produto dos meses
//   TIR = taxa que iguala os aportes (a meio de cada mês) ao valor final, anualizada.

    const histMensal = {};   // símbolo -> { ts, dados: {idx: fecho} }
    let rentPedido = 0;

    function idxMes(ano, mes0) { return ano * 12 + mes0; }

    async function buscarHistoricoMensal(simbolo) {
        const c = histMensal[simbolo];
        if (c && (Date.now() - c.ts) < 6 * 3600 * 1000) return c.dados;
        const yahoo = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?interval=1mo&range=max`;
        const fontes = [
            `/api/preco?symbol=${encodeURIComponent(simbolo)}&range=max&interval=1mo`,
            `https://corsproxy.io/?url=${encodeURIComponent(yahoo)}`,
            yahoo
        ];
        for (const url of fontes) {
            try {
                const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
                if (!res.ok) continue;
                const dados = interpretarHistoricoMensal(await res.json());
                if (!dados) continue;
                histMensal[simbolo] = { ts: Date.now(), dados };
                return dados;
            } catch (e) { continue; }
        }
        return null;
    }

    // resposta Yahoo (chart) -> { idx: fecho do mês }
    function interpretarHistoricoMensal(json) {
        const r = json && json.chart && json.chart.result && json.chart.result[0];
        if (!r || !r.timestamp) return null;
        const q = r.indicators && r.indicators.quote && r.indicators.quote[0];
        const fechos = q && q.close;
        if (!fechos) return null;
        const out = {};
        r.timestamp.forEach((t, i) => {
            const v = fechos[i];
            if (v === null || v === undefined || isNaN(v)) return;
            const d = new Date(t * 1000);
            out[idxMes(d.getUTCFullYear(), d.getUTCMonth())] = v;
        });
        return Object.keys(out).length ? out : null;
    }

    // fecho do mês idx, ou o último conhecido antes dele (null se não há nenhum)
    function fechoAte(mapa, idx) {
        if (!mapa) return null;
        if (mapa[idx] !== undefined) return mapa[idx];
        let melhor = null;
        for (const k in mapa) { const n = +k; if (n < idx && (melhor === null || n > melhor)) melhor = n; }
        return melhor === null ? null : mapa[melhor];
    }

    // símbolos Yahoo que a carteira precisa (ações/FIIs/REITs/ETFs com operações)
    function simbolosRentabilidade() {
        const set = {};
        agenda.forEach(op => {
            if (op.instrumento === 'ACAO' && op.direcao !== 'DIVIDENDO' && op.ticker) set[tickerYahooDoAtivo(op.ticker, op.moeda || 'USD')] = 1;
        });
        return Object.keys(set);
    }

    // TIR mensal: Σ F_i·(1+g)^(T−t_i) = Vfinal  (bisseção)
    function resolverTIRMensal(fluxos, T, vFinal) {
        const f = (g) => fluxos.reduce((s, x) => s + x.valor * Math.pow(1 + g, T - x.t), 0) - vFinal;
        let lo = -0.95, hi = 1.0;
        if (f(lo) * f(hi) > 0) return null;
        for (let i = 0; i < 200; i++) {
            const mid = (lo + hi) / 2;
            if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid;
        }
        return (lo + hi) / 2;
    }

    // ---------- cálculo puro (testável) ----------
    // hist = { ativos: {simbolo: {idx: fecho}}, spx: {idx: fecho}|null, ibov: {idx: fecho}|null }
    function calcularRentabilidade(hoje, hist) {
        hoje = hoje || new Date();
        hist = hist || { ativos: {} };
        const mesAtual = idxMes(hoje.getFullYear(), hoje.getMonth());
        const fluxo = {}, caixaMes = {}, qtdMes = {}, custoMes = {};   // por mês
        const meta = {};                                                // ticker -> {simb, moeda}
        const somar = (o, k, v) => { o[k] = (o[k] || 0) + v; };

        agenda.forEach(op => {
            const p = String(op.data).split('/');
            if (!(+p[2]) || !(+p[1])) return;
            const idx = idxMes(+p[2], +p[1] - 1);
            const moeda = op.moeda || 'USD';
            if (op.direcao === 'DIVIDENDO') {
                somar(caixaMes, idx, converterParaUSD(op.dividendo || 0, moeda));
            } else if (op.instrumento === 'ACAO') {
                somar(fluxo, idx, converterParaUSD(op.valorEfeito || 0, moeda));
                meta[op.ticker] = { simb: tickerYahooDoAtivo(op.ticker, moeda), moeda };
                (qtdMes[op.ticker] = qtdMes[op.ticker] || {});
                somar(qtdMes[op.ticker], idx, op.qtdEfeito || 0);
                (custoMes[op.ticker] = custoMes[op.ticker] || {});
                somar(custoMes[op.ticker], idx, converterParaUSD(op.valorEfeito || 0, moeda));
            } else if (op.instrumento === 'OPCAO' && op.direcao === 'VENDA') {
                const fech = (op.premioFechamento !== null && op.premioFechamento !== undefined && !isNaN(op.premioFechamento)) ? op.premioFechamento : 0;
                somar(caixaMes, idx, converterParaUSD(Math.abs(op.valorEfeito || 0) - fech, moeda));
            }
        });

        const rf = (typeof rendaFixa !== 'undefined' && Array.isArray(rendaFixa)) ? rendaFixa.filter(pos => pos.dataInicio && pos.capital > 0) : [];
        rf.forEach(pos => {
            const [a, m] = pos.dataInicio.split('-').map(Number);
            if (!a || !m) return;
            const ini = idxMes(a, m - 1);
            if (ini <= mesAtual) somar(fluxo, ini, converterParaUSD(pos.capital, 'EUR'));
        });

        const chaves = Object.keys(fluxo).map(Number).concat(Object.keys(caixaMes).map(Number));
        if (!chaves.length) return null;
        const primeiro = Math.min(...chaves);
        if (primeiro > mesAtual) return null;

        const semPreco = {};
        const valorFimMes = (idx) => {
            let v = 0;
            Object.keys(meta).forEach(t => {
                let qtd = 0, custo = 0;
                for (const k in qtdMes[t]) if (+k <= idx) qtd += qtdMes[t][k];
                for (const k in custoMes[t]) if (+k <= idx) custo += custoMes[t][k];
                if (Math.abs(qtd) < 1e-9) return;
                const f = fechoAte(hist.ativos[meta[t].simb], idx);
                if (f === null) { semPreco[t] = 1; v += custo; }   // sem cotação: fica pelo custo (retorno 0 nesse ativo)
                else v += converterParaUSD(qtd * f, meta[t].moeda);
            });
            rf.forEach(pos => {
                const [a, m] = pos.dataInicio.split('-').map(Number);
                if (idxMes(a, m - 1) > idx) return;
                let fim = new Date(Math.floor(idx / 12), (idx % 12) + 1, 1);
                if (fim > hoje) fim = hoje;
                v += converterParaUSD(valorRendaFixaNaData(pos, fim), 'EUR');
            });
            let cx = 0;
            for (const k in caixaMes) if (+k <= idx) cx += caixaMes[k];
            return v + cx;
        };

        const baseSpx = hist.spx ? (fechoAte(hist.spx, primeiro - 1) ?? hist.spx[primeiro] ?? null) : null;
        const baseIbov = hist.ibov ? (fechoAte(hist.ibov, primeiro - 1) ?? hist.ibov[primeiro] ?? null) : null;

        const pontos = [{ idx: primeiro - 1, ano: Math.floor((primeiro - 1) / 12), mes: ((primeiro - 1) % 12 + 12) % 12 + 1, twr: 0, spx: baseSpx ? 0 : null, ibov: baseIbov ? 0 : null }];
        let vAnt = 0, acum = 1, aportado = 0;
        const fluxosTIR = [];
        let vFim = 0;
        for (let idx = primeiro; idx <= mesAtual; idx++) {
            const F = fluxo[idx] || 0;
            const V = valorFimMes(idx);
            const den = vAnt + F * (vAnt > 1e-9 ? 0.5 : 1);   // 1.º mês: o aporte já estava investido
            const r = den > 1e-9 ? (V - vAnt - F) / den : 0;
            acum *= (1 + r);
            aportado += F;
            if (F) fluxosTIR.push({ t: idx - primeiro + 0.5, valor: F });
            const fs = hist.spx ? fechoAte(hist.spx, idx) : null, fi = hist.ibov ? fechoAte(hist.ibov, idx) : null;
            pontos.push({
                idx, ano: Math.floor(idx / 12), mes: (idx % 12) + 1, twr: (acum - 1) * 100,
                spx: (baseSpx && fs !== null) ? (fs / baseSpx - 1) * 100 : null,
                ibov: (baseIbov && fi !== null) ? (fi / baseIbov - 1) * 100 : null
            });
            vAnt = V; vFim = V;
        }
        const diasMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
        const T = (mesAtual - primeiro) + hoje.getDate() / diasMes;
        const g = T > 0 ? resolverTIRMensal(fluxosTIR, T, vFim) : null;
        const ult = pontos[pontos.length - 1];
        return {
            pontos, meses: mesAtual - primeiro + 1, valorFinal: vFim, aportado,
            twr: ult.twr, spx: ult.spx, ibov: ult.ibov,
            tirAnual: g === null ? null : (Math.pow(1 + g, 12) - 1) * 100,
            semPreco: Object.keys(semPreco)
        };
    }

    // ---------- tela ----------
    async function renderizarRentabilidade(corpo) {
        const meu = ++rentPedido;
        if (!agenda.length && !(typeof rendaFixa !== 'undefined' && rendaFixa.length)) {
            corpo.innerHTML = '<div class="vazio-msg">Ainda não há dados para comparar.<br>Registe compras (botão <b>+</b>) ou uma posição de Renda Fixa.</div>';
            return;
        }
        corpo.innerHTML = '<div class="vazio-msg">⏳ A carregar o histórico de preços…</div>';
        const simbolos = simbolosRentabilidade();
        const [spx, ibov, ...lista] = await Promise.all([buscarHistoricoMensal('^GSPC'), buscarHistoricoMensal('^BVSP'), ...simbolos.map(buscarHistoricoMensal)]);
        if (meu !== rentPedido || relAba !== 'MERC') return;   // o utilizador mudou de aba entretanto
        const ativos = {}; const falhou = [];
        simbolos.forEach((s, i) => { if (lista[i]) ativos[s] = lista[i]; else falhou.push(s); });
        corpo.innerHTML = htmlRentabilidade(calcularRentabilidade(new Date(), { ativos, spx, ibov }), { spx: !!spx, ibov: !!ibov, falhou });
    }

    function htmlRentabilidade(r, status) {
        if (!r) return '<div class="vazio-msg">Ainda não há dados para comparar.</div>';
        const pc = (v) => v === null || v === undefined ? '—' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',') + '%';
        const cor = (v) => v === null ? '#94a3b8' : (v >= 0 ? '#34d399' : '#f87171');
        const usd = (v) => formatarMoeda(v, 'USD');
        const cards = (nome, v, extra) => `<div><small>${nome}</small><b style="color:${cor(v)};">${pc(v)}</b>${extra ? `<small>${extra}</small>` : ''}</div>`;
        let html = `<div class="rel-tot">${cards('Carteira (TWR)', r.twr)}${cards('S&P 500', r.spx)}${cards('IBOV', r.ibov)}</div>`;
        const dif = (v) => v === null ? '' : `${r.twr - v >= 0 ? 'à frente' : 'atrás'} do ${v === r.spx ? 'S&P 500' : 'IBOV'} ${Math.abs(r.twr - v).toFixed(1).replace('.', ',')} p.p.`;
        html += `<div class="rend-lin"><div>Sua TIR (retorno do seu dinheiro)<small>${r.meses < 12 ? 'Anualizada — com menos de 12 meses é só indicativa' : 'Anualizada, considera quando você aportou'}</small></div><b style="color:${cor(r.tirAnual)}">${pc(r.tirAnual)}</b></div>`;
        const d = [dif(r.spx), dif(r.ibov)].filter(Boolean);
        if (d.length) html += `<div class="rend-lin"><div>Resumo<small>${d.join(' · ')}</small></div><b></b></div>`;

        // ----- gráfico de linhas
        const P = r.pontos, n = P.length;
        const vals = [].concat(...P.map(p => [p.twr, p.spx, p.ibov])).filter(v => v !== null && v !== undefined);
        let mn = Math.min(0, ...vals), mx = Math.max(0, ...vals);
        if (mx - mn < 1) { mx += 0.5; mn -= 0.5; }
        const pad = (mx - mn) * 0.08; mn -= pad; mx += pad;
        const X = (i) => 34 + (n > 1 ? i / (n - 1) : 0) * 306, Y = (v) => 10 + (1 - (v - mn) / (mx - mn)) * 130;
        const linha = (chave, corL, esp) => {
            const pts = P.map((p, i) => p[chave] === null || p[chave] === undefined ? null : `${X(i).toFixed(1)},${Y(p[chave]).toFixed(1)}`).filter(Boolean);
            return pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="${corL}" stroke-width="${esp}" stroke-linejoin="round" stroke-linecap="round"/>` : '';
        };
        let svg = `<line x1="34" x2="340" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#334155" stroke-dasharray="3 3"/>`;
        [mn + pad, 0, mx - pad].forEach(v => { svg += `<text x="30" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#64748b">${v.toFixed(0)}%</text>`; });
        svg += linha('ibov', '#a78bfa', 1.6) + linha('spx', '#fbbf24', 1.6) + linha('twr', '#38bdf8', 2.8);
        const passo = Math.max(1, Math.ceil(n / 6));
        P.forEach((p, i) => { if (i % passo === 0 || i === n - 1) svg += `<text x="${X(i).toFixed(1)}" y="158" text-anchor="middle" font-size="9" fill="#64748b">${NOMES_MES[p.mes - 1].slice(0, 3)}${n > 13 ? ' ' + String(p.ano).slice(2) : ''}</text>`; });
        html += `<div class="rel-sec">Retorno acumulado</div>
            <div class="rel-leg"><span><i style="background:var(--info)"></i>Carteira</span><span><i style="background:var(--gold2)"></i>S&amp;P 500</span><span><i style="background:#a78bfa"></i>IBOV</span></div>
            <svg class="rel-svg" viewBox="0 0 360 166" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Retorno acumulado da carteira contra S&P 500 e IBOV">${svg}</svg>`;

        html += `<div class="rend-lin"><div>Valor da carteira hoje<small>Aportado líquido ${usd(r.aportado)} · ${r.meses} ${r.meses === 1 ? 'mês' : 'meses'}</small></div><b>${usd(r.valorFinal)}</b></div>`;

        const av = [];
        if (!status.spx) av.push('Não consegui o histórico do S&P 500.');
        if (!status.ibov) av.push('Não consegui o histórico do IBOV.');
        if (status.falhou.length) av.push('Sem histórico de preços para: ' + status.falhou.map(escHtml).join(', ') + ' (ficam pelo custo).');
        if (r.semPreco.length && !status.falhou.length) av.push('Alguns meses sem cotação para: ' + r.semPreco.map(escHtml).join(', ') + ' (ficam pelo custo).');
        if (av.length) html += `<div class="prev-aviso">⚠ ${av.join(' ')} Tente de novo com internet.</div>`;
        html += `<div class="prev-aviso">ℹ️ <b>TWR</b> mede a qualidade das suas escolhas, sem efeito dos aportes. <b>TIR</b> mede o retorno do seu dinheiro, com a data de cada aporte. Cálculo mensal (fecho do mês, Yahoo), em USD ao câmbio de hoje; o S&amp;P 500 e o IBOV são índices de preço, sem dividendos. A carteira inclui dividendos, opções e Renda Fixa. Não é recomendação de investimento.</div>`;
        return html;
    }
