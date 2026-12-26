// grafico.js — gráfico de pizza da carteira

    // ===== GRÁFICO DE PIZZA =====
    // Paleta com cores bem distintas (sem repetir nas primeiras 15 fatias). Renda Fixa e Caixa têm cor fixa.
    const CORES = ['#f59e0b','#38bdf8','#f87171','#a78bfa','#fb923c','#e879f9','#60a5fa','#facc15','#2dd4bf','#f472b6','#818cf8','#a3e635','#fda4af','#67e8f9','#c084fc'];
    const CORES_FIXAS = { 'Renda Fixa': '#34d399', 'Caixa': '#94a3b8' };
    function corDaFatia(nome, i) {
        if (CORES_FIXAS[nome]) return CORES_FIXAS[nome];
        return i < CORES.length ? CORES[i] : 'hsl(' + ((i * 47) % 360) + ',65%,62%)';
    }
    let pizzaSelNome = null;      // fatia destacada (toque na fatia ou na legenda); null = a maior
    let pizzaGeom = null;         // geometria da última pintura, para saber em que fatia o toque caiu
    const MAPA_BTN_PIZZA = { quantidade: 'btnModoQtd', dinheiro: 'btnModoValor', tipo: 'btnModoTipo', classe: 'btnModoClasse' };
    let modoPizza = localStorage.getItem('agenda_pizza_modo') || 'dinheiro';

    function mudarModoPizza(modo) {
        modoPizza = modo;
        pizzaSelNome = null;
        localStorage.setItem('agenda_pizza_modo', modo);
        desenharPizza();
    }

    function desenharPizza() {
        const canvas = document.getElementById('pizzaCanvas');
        const legenda = document.getElementById('pizzaLegenda');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        document.querySelectorAll('.pizza-modo-btn').forEach(b => b.classList.remove('active'));
        const btnAtivo = document.getElementById(MAPA_BTN_PIZZA[modoPizza]);
        if (btnAtivo) btnAtivo.classList.add('active');

        const capitalRFeur = rendaFixa.reduce((s,p) => s + rfCapEUR(p), 0);
        // A Renda Fixa está em EUR; as ações em USD. Converte (quando a taxa já chegou) para as fatias
        // serem comparáveis — mesma conta de atualizarCategoriasCarteira() em totais.js.
        const capitalRF = taxasCambio.EURUSD ? capitalRFeur * taxasCambio.EURUSD : capitalRFeur;
        let dados = [];
        const oc = (id) => (typeof pizzaClasseOculta === 'function') && pizzaClasseOculta(id);
        const clsT = classePorTicker();
        const tickerOculto = (tk) => oc(clsT[tk] || 'ACAO');

        if (modoPizza === 'quantidade') {
            // Fatia por ticker, só com as ações detidas. As opções não entram: são apenas
            // informativas (ganho acumulado) e não fazem parte do patrimônio.
            const porTicker = {};
            calcularAcoesDetidas().forEach(pos => {
                if (pos.qtd > 0) porTicker[pos.ticker] = (porTicker[pos.ticker] || 0) + pos.qtd;
            });
            Object.keys(porTicker).forEach(ticker => {
                if (tickerOculto(ticker)) return;
                if (porTicker[ticker] > 0) dados.push({ nome: ticker, valor: porTicker[ticker] });
            });
            if (capitalRFeur > 0 && !oc('RF')) dados.push({ nome: 'Renda Fixa', valor: capitalRFeur });

        } else if (modoPizza === 'dinheiro') {
            // Fatia por ticker: valor de mercado das ações (preço em cache × quantidade).
            // As opções não entram (só informativas). Renda Fixa entra como fatia única separada.
            const porTicker = {};
            calcularAcoesDetidas().forEach(pos => {
                const dp = cachePrecos[pos.ticker];
                const pr = (dp && dp.preco) ? dp.preco : precoUltimaOperacao(pos.ticker);
                if (pr) {
                    const valor = converterParaUSD(pr * pos.qtd, pos.moeda || 'USD');
                    if (valor > 0) porTicker[pos.ticker] = (porTicker[pos.ticker] || 0) + valor;
                }
            });
            Object.keys(porTicker).forEach(ticker => {
                if (tickerOculto(ticker)) return;
                if (porTicker[ticker] > 0) dados.push({ nome: ticker, valor: porTicker[ticker] });
            });
            if (capitalRF > 0 && !oc('RF')) dados.push({ nome: 'Renda Fixa', valor: capitalRF });
            const ganhoOp = (typeof calcularGanhoAcumuladoOpcoes === 'function') ? calcularGanhoAcumuladoOpcoes() : 0;
            if (ganhoOp > 0 && !oc('OPCAO')) dados.push({ nome: 'Opções', valor: ganhoOp });

        } else if (modoPizza === 'classe') {
            // Diversificação: valor de mercado somado por classe (Ações, FIIs, REITs, ETFs)
            // + Renda Fixa + Caixa (reserva livre da Tastytrade).
            const NOMES = { ACAO: 'Ações', FII: 'FIIs', REIT: 'REITs', ETF: 'ETFs' };
            const classes = classePorTicker();
            const porClasse = {};
            calcularAcoesDetidas().forEach(pos => {
                const dp = cachePrecos[pos.ticker];
                const pr = (dp && dp.preco) ? dp.preco : precoUltimaOperacao(pos.ticker);
                if (pr) {
                    const valor = converterParaUSD(pr * pos.qtd, pos.moeda || 'USD');
                    const cl = classes[pos.ticker] || 'ACAO';
                    if (valor > 0) porClasse[cl] = (porClasse[cl] || 0) + valor;
                }
            });
            ['ACAO', 'FII', 'REIT', 'ETF'].forEach(cl => { if (porClasse[cl] > 0 && !oc(cl)) dados.push({ nome: NOMES[cl], valor: porClasse[cl] }); });
            if (capitalRF > 0 && !oc('RF')) dados.push({ nome: 'Renda Fixa', valor: capitalRF });
            const caixa = (typeof obterCashTastytrade === 'function') ? obterCashTastytrade() : 0;
            if (caixa > 0 && !oc('CAIXA')) dados.push({ nome: 'Caixa', valor: caixa });
            const ganhoOp = (typeof calcularGanhoAcumuladoOpcoes === 'function') ? calcularGanhoAcumuladoOpcoes() : 0;
            if (ganhoOp > 0 && !oc('OPCAO')) dados.push({ nome: 'Opções', valor: ganhoOp });

        } else if (modoPizza === 'tipo') {
            // Só 2 fatias: Renda Variável (Ações) vs Renda Fixa
            const rendaVariavel = ultimoValorAplicado || 0;
            if (rendaVariavel > 0 && !['ACAO','ETF','FII','REIT'].every(oc)) dados.push({ nome: 'Renda Variável', valor: rendaVariavel });
            if (capitalRF > 0 && !oc('RF')) dados.push({ nome: 'Renda Fixa', valor: capitalRF });
        }

        // Canvas nítido em telas retina: tamanho CSS fixo, resolução x devicePixelRatio
        const TAM = 180, dpr = window.devicePixelRatio || 1;
        if (canvas.width !== TAM * dpr) { canvas.width = TAM * dpr; canvas.height = TAM * dpr; canvas.style.width = TAM + 'px'; canvas.style.height = TAM + 'px'; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, TAM, TAM);
        legenda.innerHTML = '';
        const FONTE = '-apple-system, "Segoe UI", sans-serif';
        const cx = TAM / 2, cy = TAM / 2, R = 82, r = 52;

        if (dados.length === 0) {
            pizzaGeom = null;
            ctx.strokeStyle = corCss('--ln'); ctx.lineWidth = R - r; ctx.beginPath(); ctx.arc(cx, cy, (R + r) / 2, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#475569'; ctx.font = '600 12px ' + FONTE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('Sem dados', cx, cy - (modoPizza === 'dinheiro' ? 6 : 0));
            if (modoPizza === 'dinheiro') { ctx.font = '10px ' + FONTE; ctx.fillText('aguardando preços…', cx, cy + 10); }
            return;
        }

        // Fatias da maior para a menor (legenda e cores seguem essa ordem)
        dados.sort((a, b) => b.valor - a.valor);
        const total = dados.reduce((s, d) => s + d.valor, 0);
        dados.forEach((d, i) => { d.cor = corDaFatia(d.nome, i); d.pct = d.valor / total * 100; });
        let selIdx = dados.findIndex(d => d.nome === pizzaSelNome);
        if (selIdx < 0) selIdx = 0;

        let angulo = -Math.PI / 2;
        const arcos = [];
        dados.forEach((d, i) => {
            const fatia = (d.valor / total) * Math.PI * 2;
            const ini = angulo, fim = angulo + fatia;
            const sel = (i === selIdx);
            const Rf = sel ? R + 4 : R;
            ctx.beginPath(); ctx.arc(cx, cy, Rf, ini, fim); ctx.arc(cx, cy, r, fim, ini, true); ctx.closePath();
            ctx.fillStyle = d.cor; ctx.globalAlpha = sel ? 1 : 0.9; ctx.fill(); ctx.globalAlpha = 1;
            ctx.strokeStyle = '#0b1329'; ctx.lineWidth = 2; ctx.stroke();
            arcos.push([ini, fim]);
            angulo = fim;
        });
        pizzaGeom = { cx, cy, R, r, TAM, arcos, nomes: dados.map(d => d.nome) };

        // Centro: porcentagem, nome e (quando faz sentido) o valor da fatia selecionada
        const sd = dados[selIdx];
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = corCss('--tx'); ctx.font = '800 22px ' + FONTE;
        ctx.fillText(fmtNum(sd.pct, 1) + '%', cx, cy - 10);
        ctx.fillStyle = sd.cor; ctx.font = '700 11px ' + FONTE;
        let nomeTxt = sd.nome;
        while (nomeTxt.length > 3 && ctx.measureText(nomeTxt).width > 2 * r - 14) nomeTxt = nomeTxt.slice(0, -2) + '…';
        ctx.fillText(nomeTxt, cx, cy + 7);
        if (modoPizza !== 'quantidade') {
            ctx.fillStyle = corCss('--tx2'); ctx.font = '600 10px ' + FONTE;
            ctx.fillText(formatarMoeda(sd.valor, 'USD', 0), cx, cy + 22);
        }

        // Legenda: do maior para o menor, com barrinha proporcional e % à direita. Toque = destaca a fatia.
        const maior = dados[0].valor;
        dados.forEach((d, i) => {
            const larg = Math.max(2, d.valor / maior * 100);
            legenda.innerHTML += `<div class="legend-item${i === selIdx ? ' sel' : ''}" data-nome="${d.nome.replace(/"/g, '&quot;')}"><div class="legend-dot" style="background:${d.cor}"></div><span class="legend-label">${d.nome}</span><span class="legend-bar"><i style="width:${larg.toFixed(1)}%;background:${d.cor}"></i></span><span class="legend-pct">${fmtNum(d.pct, 1)}%</span></div>`;
        });
    }

    // Toque na legenda ou na própria fatia: destaca e mostra os dados dela no centro
    function selecionarFatiaPizza(nome) { pizzaSelNome = nome; desenharPizza(); }
    document.addEventListener('click', function (e) {
        const item = e.target.closest && e.target.closest('#pizzaLegenda .legend-item');
        if (item) { selecionarFatiaPizza(item.dataset.nome); return; }
        const cv = e.target.id === 'pizzaCanvas' ? e.target : null;
        if (!cv || !pizzaGeom) return;
        const rect = cv.getBoundingClientRect();
        const x = (e.clientX - rect.left) * pizzaGeom.TAM / rect.width - pizzaGeom.cx;
        const y = (e.clientY - rect.top) * pizzaGeom.TAM / rect.height - pizzaGeom.cy;
        const dist = Math.sqrt(x * x + y * y);
        if (dist < pizzaGeom.r - 4 || dist > pizzaGeom.R + 8) return;
        let ang = Math.atan2(y, x); if (ang < -Math.PI / 2) ang += Math.PI * 2;
        const i = pizzaGeom.arcos.findIndex(a => ang >= a[0] && ang < a[1]);
        if (i >= 0) selecionarFatiaPizza(pizzaGeom.nomes[i]);
    });
