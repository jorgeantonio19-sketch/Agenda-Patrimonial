// rendimentos.js — Menu → Rendimentos: dividendos recebidos (lançamentos "💰 Dividendo")
// Abas: Por mês | Por ano | Por ativo. Valores convertidos para a moeda de exibição.

    let rendAba = 'MES';
    const NOMES_MES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

    function abrirRendimentos() {
        abrirTela('telaRendimentos');
        renderizarRendimentos();
    }
    function rendimentosAba(a) {
        rendAba = a;
        renderizarRendimentos();
    }

    // Lista simples de pagamentos, já com o valor em USD (base para somar moedas diferentes)
    function coletarDividendos() {
        return agenda.filter(op => op.direcao === 'DIVIDENDO').map(op => {
            const p = String(op.data).split('/');
            const valor = Number(op.dividendo) || 0;
            const moeda = op.moeda || 'USD';
            return { ticker: op.ticker, classe: classeDoItem(op), dia: +p[0], mes: +p[1], ano: +p[2], valor, moeda, usd: converterParaUSD(valor, moeda) };
        }).filter(d => d.ano && d.mes);
    }

    const rendUSD = (v) => formatarMoeda(v, 'USD');
    const rendSoma = (arr) => arr.reduce((s, d) => s + d.usd, 0);
    const rendAtivos = (arr) => [...new Set(arr.map(d => d.ticker))];

    function renderizarRendimentos() {
        ['MES', 'ANO', 'ATIVO', 'PREV'].forEach(k => { const b = document.getElementById('rendAba' + k); if (b) b.classList.toggle('active', k === rendAba); });
        const divs = coletarDividendos();
        renderizarProximosDividendos();
        const lista = document.getElementById('rendLista');
        const elTotal = document.getElementById('rendTotal');
        const elMedia = document.getElementById('rendMedia');
        const prev = (rendAba === 'PREV');
        document.getElementById('rendTotalLbl').textContent = prev ? 'Estimativa 12 meses' : 'Total recebido';
        document.getElementById('rendRodape').textContent = prev
            ? 'Estimativa feita com o que você já recebeu: para cada mês, repete o valor por cota que o ativo pagou nesse mesmo mês nos últimos 12 meses, multiplicado pelas cotas que você tem hoje. Dividendos podem aumentar, diminuir ou deixar de ser pagos.'
            : 'Soma os lançamentos 💰 Dividendo do Registro, convertidos para a moeda de exibição. A média conta todos os meses desde o primeiro dividendo, inclusive os sem pagamento.';

        if (!divs.length) {
            elTotal.textContent = '—'; elMedia.textContent = '—';
            lista.innerHTML = '<div class="vazio-msg">Ainda não há dividendos registrados.<br>Use o botão <b>+</b> → Instrumento → <b>💰 Dividendo</b> para lançar o primeiro.</div>';
            return;
        }

        if (prev) { renderizarPrevisaoDividendos(lista, elTotal, elMedia); return; }

        // Total e média mensal (conta todos os meses entre o 1º dividendo e hoje, inclusive os vazios)
        const total = rendSoma(divs);
        const idx = (d) => d.ano * 12 + (d.mes - 1);
        const primeiro = Math.min(...divs.map(idx));
        const hoje = new Date();
        const ultimo = Math.max(hoje.getFullYear() * 12 + hoje.getMonth(), ...divs.map(idx));
        const nMeses = Math.max(1, ultimo - primeiro + 1);
        elTotal.textContent = rendUSD(total);
        elMedia.textContent = rendUSD(total / nMeses);

        let html = '';
        if (rendAba === 'MES') {
            const porMes = {};
            divs.forEach(d => { (porMes[d.ano * 100 + d.mes] = porMes[d.ano * 100 + d.mes] || []).push(d); });
            const chaves = Object.keys(porMes).map(Number).sort((a, b) => b - a);
            let anoAtual = null;
            chaves.forEach(k => {
                const ano = Math.floor(k / 100), mes = k % 100;
                if (ano !== anoAtual) {
                    anoAtual = ano;
                    const totAno = rendSoma(divs.filter(d => d.ano === ano));
                    html += `<div class="rend-ano"><span>${ano}</span><span>${rendUSD(totAno)}</span></div>`;
                }
                const arr = porMes[k];
                // um ativo por linha: valor total que pagou no mês (+ dia(s) do pagamento), do mais recente para o mais antigo
                const porAtivo = rendAtivos(arr).map(t => {
                    const a = arr.filter(d => d.ticker === t), dias = a.map(d => d.dia).sort((x, y) => y - x);
                    return { t, usd: rendSoma(a), ult: dias[0], dias };
                }).sort((x, y) => y.ult - x.ult || y.usd - x.usd);
                const mm = String(mes).padStart(2, '0');
                const subs = porAtivo.map(a => `<div class="rend-sub"><span>${escHtml(a.t)}<small>${a.dias.map(d => String(d).padStart(2, '0') + '/' + mm).join(' · ')}</small></span><b>+${rendUSD(a.usd)}</b></div>`).join('');
                html += `<div class="rend-mes"><div class="rend-lin rend-cab"><div>${NOMES_MES[mes - 1]}<small>${porAtivo.length} ativo(s)</small></div><b>+${rendUSD(rendSoma(arr))}</b></div>${subs}</div>`;
            });
        } else if (rendAba === 'ANO') {
            const anos = [...new Set(divs.map(d => d.ano))].sort((a, b) => b - a);
            anos.forEach(ano => {
                const arr = divs.filter(d => d.ano === ano);
                // um ativo por linha: total que pagou no ano (maior primeiro) + nº de pagamentos
                const subs = rendAtivos(arr).map(t => { const a = arr.filter(d => d.ticker === t); return { t, n: a.length, usd: rendSoma(a) }; })
                    .sort((x, y) => y.usd - x.usd)
                    .map(a => `<div class="rend-sub"><span>${escHtml(a.t)}<small>${a.n} pagamento(s)</small></span><b>+${rendUSD(a.usd)}</b></div>`).join('');
                html += `<div class="rend-mes"><div class="rend-lin rend-cab"><div>${ano}<small>${arr.length} pagamento(s) · ${rendAtivos(arr).length} ativo(s)</small></div><b>+${rendUSD(rendSoma(arr))}</b></div>${subs}</div>`;
            });
        } else {
            const ativos = rendAtivos(divs).map(t => ({ t, arr: divs.filter(d => d.ticker === t) }));
            ativos.forEach(a => { a.tot = rendSoma(a.arr); });
            ativos.sort((x, y) => y.tot - x.tot);
            ativos.forEach(a => {
                const ult = a.arr.reduce((m, d) => (d.ano * 10000 + d.mes * 100 + d.dia > m.k ? { k: d.ano * 10000 + d.mes * 100 + d.dia, d } : m), { k: 0, d: null }).d;
                const dd = ult ? `${String(ult.dia).padStart(2, '0')}/${String(ult.mes).padStart(2, '0')}/${ult.ano}` : '';
                const cl = a.arr[0].classe === 'ACAO' ? 'Ação' : a.arr[0].classe;
                const pct = total > 0 ? fmtNum(a.tot / total * 100, 1) : '0,0';
                html += `<div class="rend-lin"><div>${escHtml(a.t)} <span style="color:var(--tx3);font-size:11px;">${escHtml(cl)}</span><small>${a.arr.length} pagamento(s) · último em ${dd} · ${pct}% do total</small></div><b>+${rendUSD(a.tot)}</b></div>`;
            });
        }
        lista.innerHTML = html;
    }

    // ===== PREVISÃO DOS PRÓXIMOS 12 MESES =====
    // Para cada pagamento passado calcula o valor POR COTA (recebido ÷ cotas que o usuário tinha na data).
    // Cada mês dos próximos 12 repete o que o ativo pagou nesse mesmo mês nos últimos 12 meses × cotas de hoje.
    // Devolve { meses: [{ano, mes, itens: [{ticker, usd}], total}], curtos: [{ticker, meses}], totalUSD }
    function calcularPrevisaoDividendos(hoje) {
        hoje = hoje || new Date();
        const mesAtual = hoje.getFullYear() * 12 + hoje.getMonth();
        const chaveData = (op) => op.data.split('/').reverse().join('-');
        const ordenada = [...agenda].sort((a, b) => { const x = chaveData(a), y = chaveData(b); return x !== y ? (x < y ? -1 : 1) : a.id - b.id; });

        // cotas do usuário no momento de cada dividendo
        const qtdCorrente = {}, pagamentos = [];
        ordenada.forEach(op => {
            if (op.instrumento === 'ACAO' && op.direcao !== 'DIVIDENDO') qtdCorrente[op.ticker] = arredQtd((qtdCorrente[op.ticker] || 0) + (op.qtdEfeito || 0));
            if (op.direcao === 'DIVIDENDO') {
                const p = String(op.data).split('/');
                const idx = (+p[2]) * 12 + (+p[1] - 1);
                const qtd = qtdCorrente[op.ticker] || 0;
                if (qtd > 0 && op.dividendo > 0) pagamentos.push({ ticker: op.ticker, idx, porCota: op.dividendo / qtd, moeda: op.moeda || 'USD' });
            }
        });

        const qtdHoje = {};
        calcularAcoesDetidas().forEach(pos => { qtdHoje[pos.ticker] = pos.qtd; });

        const meses = [];
        for (let k = 1; k <= 12; k++) {
            const idx = mesAtual + k;
            meses.push({ ano: Math.floor(idx / 12), mes: (idx % 12) + 1, idx, itens: [], total: 0 });
        }
        const primeiroPorAtivo = {};
        pagamentos.forEach(pg => { primeiroPorAtivo[pg.ticker] = Math.min(primeiroPorAtivo[pg.ticker] === undefined ? Infinity : primeiroPorAtivo[pg.ticker], pg.idx); });

        pagamentos.forEach(pg => {
            if (pg.idx < mesAtual - 11 || pg.idx > mesAtual) return;   // só a janela dos últimos 12 meses
            if (!(qtdHoje[pg.ticker] > 0)) return;                      // já não tem o ativo
            const alvo = meses[pg.idx + 12 - (mesAtual + 1)];
            const usd = converterParaUSD(pg.porCota * qtdHoje[pg.ticker], pg.moeda);
            const it = alvo.itens.find(i => i.ticker === pg.ticker);
            if (it) it.usd += usd; else alvo.itens.push({ ticker: pg.ticker, usd });
            alvo.total += usd;
        });

        const ativosPrevistos = new Set();
        meses.forEach(m => m.itens.forEach(i => ativosPrevistos.add(i.ticker)));
        const curtos = [...ativosPrevistos].map(t => ({ ticker: t, meses: mesAtual - primeiroPorAtivo[t] + 1 })).filter(a => a.meses < 12);
        return { meses, curtos, totalUSD: meses.reduce((s, m) => s + m.total, 0) };
    }

    function renderizarPrevisaoDividendos(lista, elTotal, elMedia) {
        const r = calcularPrevisaoDividendos();
        if (r.totalUSD <= 0) {
            elTotal.textContent = '—'; elMedia.textContent = '—';
            lista.innerHTML = '<div class="vazio-msg">Ainda não há dados para estimar.<br>A previsão usa os dividendos que você recebeu nos <b>últimos 12 meses</b> dos ativos que ainda tem na carteira.</div>';
            return;
        }
        elTotal.textContent = rendUSD(r.totalUSD);
        elMedia.textContent = rendUSD(r.totalUSD / 12);
        const maior = Math.max(...r.meses.map(m => m.total));
        let html = '', anoAtual = null;
        r.meses.forEach(m => {
            if (m.ano !== anoAtual) { anoAtual = m.ano; html += `<div class="rend-ano"><span>${m.ano}</span><span>${rendUSD(r.meses.filter(x => x.ano === m.ano).reduce((s, x) => s + x.total, 0))}</span></div>`; }
            if (m.total <= 0) {
                html += `<div class="rend-lin prev-vazio"><div>${NOMES_MES[m.mes - 1]}</div><b>—</b></div>`;
                return;
            }
            const nomes = m.itens.sort((a, b) => b.usd - a.usd).map(i => escHtml(i.ticker)).join(' · ');
            html += `<div class="rend-lin"><div>${NOMES_MES[m.mes - 1]}<small>${nomes}</small><span class="prev-bar"><i style="width:${Math.max(3, m.total / maior * 100).toFixed(1)}%"></i></span></div><b>≈ ${rendUSD(m.total)}</b></div>`;
        });
        html += '<div class="prev-aviso">⚠ É uma estimativa baseada no que você recebeu. Os dividendos podem mudar.</div>';
        if (r.curtos.length) {
            html += '<div class="prev-aviso">Histórico curto (previsão parcial): ' + r.curtos.map(a => escHtml(a.ticker) + ' (' + a.meses + (a.meses === 1 ? ' mês' : ' meses') + ')').join(', ') + '.</div>';
        }
        lista.innerHTML = html;
    }

    // ===== AVISO "PRÓXIMOS DIVIDENDOS" (só aparece nesta tela) =====
    // Para cada ativo que ainda tem: olha o intervalo entre os pagamentos já registrados (mensal, trimestral, semestral ou anual)
    // e projeta o próximo pagamento (mesmo dia do mês, no ciclo seguinte). Valor estimado = último valor por cota × cotas de hoje.
    // Cor: até 9 dias = verde · 10 a 20 dias = amarelo · mais de 20 dias = vermelho.
    const _addMeses = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1, 12), ult = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(d.getDate(), ult)); return x; };
    function proximosDividendos(hoje) {
        hoje = hoje || new Date();
        const h0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 12);
        const chave = (op) => op.data.split('/').reverse().join('-');
        const ordenada = [...agenda].sort((a, b) => { const x = chave(a), y = chave(b); return x !== y ? (x < y ? -1 : 1) : a.id - b.id; });
        const qtdCorr = {}, porAtivo = {};
        ordenada.forEach(op => {
            if (op.instrumento === 'ACAO' && op.direcao !== 'DIVIDENDO') qtdCorr[op.ticker] = arredQtd((qtdCorr[op.ticker] || 0) + (op.qtdEfeito || 0));
            if (op.direcao === 'DIVIDENDO' && op.dividendo > 0) {
                const p = String(op.data).split('/'), qtd = qtdCorr[op.ticker] || 0;
                if (!(qtd > 0)) return;
                const mesIdx = (+p[2]) * 12 + (+p[1] - 1), data = new Date(+p[2], +p[1] - 1, +p[0], 12);
                const a = (porAtivo[op.ticker] = porAtivo[op.ticker] || { meses: {} });
                const m = (a.meses[mesIdx] = a.meses[mesIdx] || { data, porCota: 0, moeda: op.moeda || 'USD' });
                m.porCota += op.dividendo / qtd; if (data > m.data) m.data = data;
            }
        });
        const qtdHoje = {}; calcularAcoesDetidas().forEach(pos => { qtdHoje[pos.ticker] = pos.qtd; });
        const proximos = [], semBase = [];
        Object.keys(porAtivo).forEach(t => {
            if (!(qtdHoje[t] > 0)) return;
            const idxs = Object.keys(porAtivo[t].meses).map(Number).sort((a, b) => a - b), ms = idxs.map(i => porAtivo[t].meses[i]);
            if (ms.length < 2) { semBase.push({ ticker: t, motivo: 'só 1 pagamento registrado' }); return; }
            const difs = idxs.slice(1).map((v, i) => v - idxs[i]).sort((a, b) => a - b), mediana = difs[Math.floor(difs.length / 2)];
            if ([1, 3, 6, 12].indexOf(mediana) < 0) { semBase.push({ ticker: t, motivo: 'pagamentos irregulares' }); return; }
            const ult = ms[ms.length - 1];
            let prox = _addMeses(ult.data, mediana);
            while ((prox - h0) / 86400000 < -10) prox = _addMeses(prox, mediana);   // ciclo já antigo: assume que não foi registrado e avança
            const dias = Math.round((prox - h0) / 86400000);
            proximos.push({ ticker: t, data: prox, dias, usd: converterParaUSD(ult.porCota * qtdHoje[t], ult.moeda), cada: mediana });
        });
        proximos.sort((a, b) => a.dias - b.dias || a.ticker.localeCompare(b.ticker));
        return { proximos, semBase };
    }
    const _corProx = (dias) => dias < 0 ? 'c' : dias < 10 ? 'v' : dias <= 20 ? 'a' : 'r';
    function renderizarProximosDividendos() {
        const el = document.getElementById('rendProx'); if (!el) return;
        let oculto = false; try { oculto = localStorage.getItem('agendaRendProxOculto') === '1'; } catch (e) {}
        const { proximos, semBase } = proximosDividendos(new Date());
        if (!proximos.length && !semBase.length) { el.innerHTML = ''; return; }
        if (oculto) { el.innerHTML = '<button type="button" class="rp-mostrar" onclick="ocultarProximosDividendos(false)">📅 Mostrar próximos dividendos</button>'; return; }
        const quando = (d) => d < 0 ? `previsto há ${-d} dia${d === -1 ? '' : 's'} · já registrou?` : d === 0 ? 'hoje' : d === 1 ? 'amanhã' : `em ${d} dias`;
        let h = '<div class="rend-prox"><div class="rp-tit"><span>📅 Próximos dividendos<small>estimativa pelo seu histórico</small></span><button type="button" class="rp-x" aria-label="Ocultar" onclick="ocultarProximosDividendos(true)">✕</button></div>';
        h += proximos.slice(0, 6).map(p => {
            const dd = String(p.data.getDate()).padStart(2, '0') + '/' + String(p.data.getMonth() + 1).padStart(2, '0');
            return `<div class="rp-lin rp-${_corProx(p.dias)}"><span class="rp-dot"></span><span class="rp-t">${escHtml(p.ticker)}<small>≈ ${dd} · ${quando(p.dias)}</small></span><b>≈ ${rendUSD(p.usd)}</b></div>`;
        }).join('');
        if (proximos.length > 6) h += `<div class="prev-aviso">+ ${proximos.length - 6} ativo(s) com pagamento mais distante.</div>`;
        if (proximos.length) h += '<div class="rp-leg"><span class="rp-v">● até 9 dias</span><span class="rp-a">● 10 a 20</span><span class="rp-r">● mais de 20</span></div>';
        if (semBase.length) h += '<div class="prev-aviso">Ainda sem previsão: ' + semBase.map(x => escHtml(x.ticker) + ' (' + x.motivo + ')').join(', ') + '.</div>';
        el.innerHTML = h + '</div>';
    }

    function ocultarProximosDividendos(ocultar) {
        try { localStorage.setItem('agendaRendProxOculto', ocultar ? '1' : '0'); } catch (e) {}
        renderizarProximosDividendos();
    }

    // ===== IMPRESSÃO: relatório com Por mês + Por ano + Por ativo (sem o aviso de próximos dividendos) =====
    function imprimirRendimentos() {
        const antes = rendAba, partes = {};
        let total = '', media = '', lblTotal = '';
        ['MES', 'ANO', 'ATIVO'].forEach(k => {
            rendAba = k; renderizarRendimentos();
            partes[k] = document.getElementById('rendLista').innerHTML;
            if (k === 'MES') { total = document.getElementById('rendTotal').textContent; media = document.getElementById('rendMedia').textContent; lblTotal = document.getElementById('rendTotalLbl').textContent; }
        });
        rendAba = antes; renderizarRendimentos();
        if (!partes.MES || !partes.MES.trim()) { alert('Sem dividendos registrados para imprimir.'); return; }
        let el = document.getElementById('printRend');
        if (!el) { el = document.createElement('div'); el.id = 'printRend'; document.body.appendChild(el); }
        const hoje = new Date().toLocaleDateString('pt-BR');
        el.innerHTML = `<h1>💰 Rendimentos — dividendos recebidos</h1><p class="pr-sub">Agenda Patrimonial · emitido em ${hoje}</p>
            <div class="pr-tot"><div><small>${lblTotal}</small><b>${total}</b></div><div><small>Média por mês</small><b>${media}</b></div></div>
            <h2>Por mês</h2>${partes.MES}<h2>Por ano</h2>${partes.ANO}<h2>Por ativo</h2>${partes.ATIVO}`;
        const limpar = () => { document.documentElement.classList.remove('print-rend'); window.removeEventListener('afterprint', limpar); };
        window.addEventListener('afterprint', limpar);
        document.documentElement.classList.add('print-rend');
        setTimeout(() => window.print(), 250);
    }
