// relatorio.js — Menu → Relatórios: evolução do capital investido, aportes × rendimentos por mês e por ano.
// v1: mostra CUSTO (o que você colocou e o que rendeu), não o valor de mercado. Tudo convertido para USD ao câmbio de
// hoje (o app não guarda câmbio histórico) e mostrado na moeda de exibição.

    let relAba = '12';   // '12' = últimos 12 meses | 'TUDO'

    function abrirRelatorio() {
        abrirTela('telaRelatorio');
        renderizarRelatorio();
    }
    function relatorioAba(a) {
        relAba = a;
        renderizarRelatorio();
    }

    // ---------- cálculo puro (testável) ----------
    // Aporte do mês   = compras − vendas de ações + capital novo da Renda Fixa (no mês do início)
    // Rendimentos     = dividendos + ganho das opções vendidas (prémio − recompra, no mês da venda)
    //                   + juros da Renda Fixa do mês (juro composto diário pelo APY, via valorRendaFixaNaData)
    function calcularRelatorioPatrimonio(hoje) {
        hoje = hoje || new Date();
        const mesAtual = hoje.getFullYear() * 12 + hoje.getMonth();
        const mapa = {};
        const mes = (idx) => mapa[idx] || (mapa[idx] = { idx, aportes: 0, divs: 0, opcoes: 0, jurosRF: 0 });

        agenda.forEach(op => {
            const p = String(op.data).split('/');
            if (!(+p[2]) || !(+p[1])) return;
            const idx = (+p[2]) * 12 + (+p[1] - 1);
            const moeda = op.moeda || 'USD';
            if (op.direcao === 'DIVIDENDO') {
                mes(idx).divs += converterParaUSD(op.dividendo || 0, moeda);
            } else if (op.instrumento === 'ACAO') {
                mes(idx).aportes += converterParaUSD(op.valorEfeito || 0, moeda);
            } else if (op.instrumento === 'OPCAO' && op.direcao === 'VENDA') {
                const fech = (op.premioFechamento !== null && op.premioFechamento !== undefined && !isNaN(op.premioFechamento)) ? op.premioFechamento : 0;
                mes(idx).opcoes += converterParaUSD(Math.abs(op.valorEfeito || 0) - fech, moeda);
            }
        });

        const rf = (typeof rendaFixa !== 'undefined' && Array.isArray(rendaFixa)) ? rendaFixa : [];
        rf.forEach(pos => {
            if (!pos.dataInicio || !(pos.capital > 0) || typeof valorRendaFixaNaData !== 'function') return;
            const [a, m] = pos.dataInicio.split('-').map(Number);
            const ini = a * 12 + (m - 1);
            if (!a || !m || ini > mesAtual) return;
            mes(ini).aportes += converterParaUSD(pos.capital, 'EUR');
            for (let idx = ini; idx <= mesAtual; idx++) {
                const ano = Math.floor(idx / 12), mm = idx % 12;
                const inicioMes = new Date(ano, mm, 1);
                let fimMes = new Date(ano, mm + 1, 1);
                if (fimMes > hoje) fimMes = hoje;
                mes(idx).jurosRF += converterParaUSD(valorRendaFixaNaData(pos, fimMes) - valorRendaFixaNaData(pos, inicioMes), 'EUR');
            }
        });

        const chaves = Object.keys(mapa).map(Number);
        if (!chaves.length) return { meses: [], totais: { capital: 0, divs: 0, opcoes: 0, jurosRF: 0, rend: 0 }, anos: [] };
        const primeiro = Math.min(...chaves), ultimo = Math.max(mesAtual, ...chaves);
        const meses = [];
        let capital = 0;
        for (let idx = primeiro; idx <= ultimo; idx++) {
            const m = mes(idx);
            m.ano = Math.floor(idx / 12); m.mes = (idx % 12) + 1;
            m.rend = m.divs + m.opcoes + m.jurosRF;
            capital += m.aportes; m.capitalAcum = capital;
            meses.push(m);
        }
        const soma = (k) => meses.reduce((s, m) => s + m[k], 0);
        const totais = { capital, divs: soma('divs'), opcoes: soma('opcoes'), jurosRF: soma('jurosRF'), rend: soma('rend') };
        const anos = [...new Set(meses.map(m => m.ano))].map(ano => {
            const arr = meses.filter(m => m.ano === ano);
            return { ano, aportes: arr.reduce((s, m) => s + m.aportes, 0), rend: arr.reduce((s, m) => s + m.rend, 0) };
        });
        return { meses, totais, anos };
    }

    // ---------- tela ----------
    function renderizarRelatorio() {
        ['12', 'TUDO', 'MERC'].forEach(k => { const b = document.getElementById('relAba' + k); if (b) b.classList.toggle('active', k === relAba); });
        const corpo = document.getElementById('relCorpo');
        if (relAba === 'MERC') { renderizarRentabilidade(corpo); return; }
        const r = calcularRelatorioPatrimonio();
        if (!r.meses.length) {
            corpo.innerHTML = '<div class="vazio-msg">Ainda não há dados para o relatório.<br>Registe compras, dividendos ou opções (botão <b>+</b>) ou uma posição de Renda Fixa.</div>';
            return;
        }
        const usd = (v) => formatarMoeda(v, 'USD');
        const sinal = (v) => (v < 0 ? '−' : '') + usd(Math.abs(v));
        const janela = relAba === '12' ? r.meses.slice(-12) : r.meses;
        const t = r.totais;
        const pct = t.capital > 0 ? (t.rend / t.capital * 100).toFixed(1) + '%' : '—';

        let html = `<div class="rel-tot">
            <div><small>Capital investido</small><b>${sinal(t.capital)}</b></div>
            <div><small>Rendimentos</small><b style="color:var(--pos);">${sinal(t.rend)}</b></div>
            <div><small>Rendim. ÷ capital</small><b style="color:var(--gold2);">${pct}</b></div></div>
            <div class="rel-leg"><span><i class="dv"></i>Dividendos ${usd(t.divs)}</span><span><i class="op"></i>Opções ${sinal(t.opcoes)}</span><span><i class="rf"></i>Renda Fixa ${usd(t.jurosRF)}</span></div>`;

        // ----- evolução do capital investido (barras SVG, acumulado)
        const maxCap = Math.max(1, ...janela.map(m => m.capitalAcum));
        const n = janela.length, larg = 340 / n, bw = Math.max(3, Math.min(26, larg * 0.7));
        let svg = '';
        janela.forEach((m, i) => {
            const h = Math.max(0, m.capitalAcum / maxCap * 104);
            const x = 10 + i * larg + (larg - bw) / 2, y = 120 - h;
            svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${i === n - 1 ? '#38bdf8' : '#2563eb'}" opacity="${i === n - 1 ? 1 : 0.8}"/>`;
            if (n <= 14 || i % 2 === 0 || i === n - 1) svg += `<text x="${(x + bw / 2).toFixed(1)}" y="140" text-anchor="middle" font-size="9" fill="#64748b">${NOMES_MES[m.mes - 1].slice(0, 3)}</text>`;
        });
        svg += `<text x="350" y="10" text-anchor="end" font-size="10" font-weight="700" fill="#e2e8f0">${usd(janela[n - 1].capitalAcum)}</text>`;
        html += `<div class="rel-sec">Evolução do capital investido</div><svg class="rel-svg" viewBox="0 0 360 148" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Capital investido mês a mês">${svg}</svg>`;

        // ----- aportes × rendimentos por mês (mais recente primeiro; meses sem movimento ficam de fora)
        const maxAp = Math.max(1, ...janela.map(m => Math.max(0, m.aportes)));
        const maxRe = Math.max(1, ...janela.map(m => Math.max(0, m.rend)));
        html += '<div class="rel-sec">Aportes × rendimentos por mês</div>';
        let linhas = '';
        janela.slice().reverse().forEach(m => {
            if (Math.abs(m.aportes) < 0.005 && Math.abs(m.rend) < 0.005) return;
            const w = (v) => Math.max(0, v / maxRe * 100).toFixed(1) + '%';
            linhas += `<div class="rel-mes">
                <div class="rel-mes-topo"><span>${NOMES_MES[m.mes - 1]} ${m.ano}</span></div>
                <div class="rel-linha"><small>Aportes</small><span class="rel-barra"><i class="ap" style="width:${Math.max(0, m.aportes / maxAp * 100).toFixed(1)}%"></i></span><b>${sinal(m.aportes)}</b></div>
                <div class="rel-linha"><small>Rendimentos</small><span class="rel-barra"><i class="dv" style="width:${w(m.divs)}"></i><i class="op" style="width:${w(Math.max(0, m.opcoes))}"></i><i class="rf" style="width:${w(m.jurosRF)}"></i></span><b style="color:var(--pos);">${sinal(m.rend)}</b></div>
            </div>`;
        });
        html += linhas || '<div class="vazio-msg">Sem movimentos neste período.</div>';

        // ----- totais por ano
        html += '<div class="rel-sec">Totais por ano</div>' + r.anos.slice().reverse().map(a =>
            `<div class="rend-lin"><div>${a.ano}<small>Aportes ${sinal(a.aportes)} · Rendimentos ${sinal(a.rend)}</small></div><b>${a.aportes > 0 ? (a.rend / a.aportes * 100).toFixed(1) + '%' : '—'}</b></div>`).join('');

        html += `<div class="prev-aviso">⚠ Esta versão mostra o <b>custo</b> (o que você colocou e o que rendeu), não o valor de mercado. Valores convertidos ao câmbio de hoje. A Renda Fixa entra com o capital no mês de início e os juros mês a mês (APY, juro composto diário). Retorno real contra índices vem numa próxima versão.</div>`;
        corpo.innerHTML = html;
    }
