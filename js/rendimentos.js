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
        ['MES', 'ANO', 'ATIVO'].forEach(k => { const b = document.getElementById('rendAba' + k); if (b) b.classList.toggle('active', k === rendAba); });
        const divs = coletarDividendos();
        const lista = document.getElementById('rendLista');
        const elTotal = document.getElementById('rendTotal');
        const elMedia = document.getElementById('rendMedia');

        if (!divs.length) {
            elTotal.textContent = '—'; elMedia.textContent = '—';
            lista.innerHTML = '<div class="vazio-msg">Ainda não há dividendos registados.<br>Use o botão <b>+</b> → Instrumento → <b>💰 Dividendo</b> para lançar o primeiro.</div>';
            return;
        }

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
                html += `<div class="rend-lin"><div>${NOMES_MES[mes - 1]}<small>${rendAtivos(arr).map(escHtml).join(' · ')}</small></div><b>+${rendUSD(rendSoma(arr))}</b></div>`;
            });
        } else if (rendAba === 'ANO') {
            const anos = [...new Set(divs.map(d => d.ano))].sort((a, b) => b - a);
            anos.forEach(ano => {
                const arr = divs.filter(d => d.ano === ano);
                html += `<div class="rend-lin"><div>${ano}<small>${arr.length} pagamento(s) · ${rendAtivos(arr).length} ativo(s)</small></div><b>+${rendUSD(rendSoma(arr))}</b></div>`;
            });
        } else {
            const ativos = rendAtivos(divs).map(t => ({ t, arr: divs.filter(d => d.ticker === t) }));
            ativos.forEach(a => { a.tot = rendSoma(a.arr); });
            ativos.sort((x, y) => y.tot - x.tot);
            ativos.forEach(a => {
                const ult = a.arr.reduce((m, d) => (d.ano * 10000 + d.mes * 100 + d.dia > m.k ? { k: d.ano * 10000 + d.mes * 100 + d.dia, d } : m), { k: 0, d: null }).d;
                const dd = ult ? `${String(ult.dia).padStart(2, '0')}/${String(ult.mes).padStart(2, '0')}/${ult.ano}` : '';
                const cl = a.arr[0].classe === 'ACAO' ? 'Ação' : a.arr[0].classe;
                const pct = total > 0 ? (a.tot / total * 100).toFixed(1) : '0.0';
                html += `<div class="rend-lin"><div>${escHtml(a.t)} <span style="color:#64748b;font-size:11px;">${escHtml(cl)}</span><small>${a.arr.length} pagamento(s) · último em ${dd} · ${pct}% do total</small></div><b>+${rendUSD(a.tot)}</b></div>`;
            });
        }
        lista.innerHTML = html;
    }
