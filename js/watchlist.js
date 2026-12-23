// watchlist.js — módulo da Watchlist

    // ===== WATCHLIST =====
    let watchlist = JSON.parse(localStorage.getItem('agenda_watchlist')) || [];
    let watchlistLoop = null;
    // Último resultado conhecido de cada ticker (objeto de preço, ou null = "sem dados").
    // Serve para redesenhar a lista na hora (ao reordenar, apagar ou a cada refresh) sem voltar
    // ao "A carregar..." enquanto a cotação nova não chega.
    let wlCache = {};

    function persistirWatchlist() {
        localStorage.setItem('agenda_watchlist', JSON.stringify(watchlist));
    }

    function corAvatarTicker(ticker) {
        const cores = ['#f59e0b','#34d399','#60a5fa','#f87171','#c084fc','#22d3ee','#fb923c','#a3e635'];
        let hash = 0;
        for (let i = 0; i < ticker.length; i++) hash = ticker.charCodeAt(i) + ((hash << 5) - hash);
        return cores[Math.abs(hash) % cores.length];
    }

    // Texto curto tipo "agora", "23s", "2min" — usado no selo de frescor do preço.
    function tempoDecorrido(ts) {
        const seg = Math.floor((Date.now() - ts) / 1000);
        if (seg < 5) return 'agora';
        if (seg < 60) return seg + 's';
        const min = Math.floor(seg / 60);
        return min + 'min';
    }

    function adicionarTickerWatchlist() {
        const input = document.getElementById('wlNovoTicker');
        const ticker = input.value.toUpperCase().trim();
        if (!ticker) return;
        if (watchlist.includes(ticker)) { alert('Esse ticker já está na watchlist.'); return; }
        if (watchlist.length >= 20) { alert('Limite de 20 tickers na watchlist (para não sobrecarregar as cotações).'); return; }
        watchlist.push(ticker);
        persistirWatchlist();
        input.value = '';
        renderizarWatchlist();
    }

    function removerTickerWatchlist(ticker) {
        watchlist = watchlist.filter(t => t !== ticker);
        delete wlCache[ticker];
        persistirWatchlist();
        desenharWatchlist(); // não precisa buscar preços de novo só por apagar uma linha
    }

    // Tira o ticker da posição atual e põe na posição `novoIdx`. A ordem fica gravada
    // (localStorage) e já vai no backup, porque o backup guarda o array `watchlist` inteiro.
    function moverTickerParaIndice(ticker, novoIdx) {
        const i = watchlist.indexOf(ticker);
        if (i === -1) return;
        novoIdx = Math.max(0, Math.min(watchlist.length - 1, novoIdx));
        if (i !== novoIdx) {
            watchlist.splice(i, 1);
            watchlist.splice(novoIdx, 0, ticker);
            persistirWatchlist();
        }
        desenharWatchlist();
        // Pisca a linha que mexeu, para o olho conseguir acompanhar para onde ela foi.
        const el = document.getElementById('wlLinha_' + ticker);
        if (el && i !== novoIdx) {
            el.classList.add('wl-movido');
            setTimeout(() => el.classList.remove('wl-movido'), 900);
        }
    }

    function linhaWatchlistHTML(ticker, dados) {
        const cor = corAvatarTicker(ticker);
        const letra = ticker.charAt(0);
        let precoHtml, variacaoHtml = '', selo = '';

        if (dados === undefined) {
            precoHtml = '<span style="font-size:11px;color:var(--tx3);">A carregar...</span>';
        } else if (dados === null) {
            precoHtml = '<span style="font-size:11px;color:var(--tx3);">Sem dados</span>';
        } else {
            const sobe = dados.variacao >= 0;
            const corVar = sobe ? '#34d399' : '#f87171';
            const sinal = sobe ? '+' : '';
            precoHtml = dados.preco.toFixed(2);
            variacaoHtml = `<div class="wl-variacao" style="color:${corVar};">${sinal}${dados.variacaoAbs.toFixed(2)} ${sinal}${dados.variacao.toFixed(2)}%</div>`;
            selo = `<div class="wl-ts" data-ts="${dados.ts}">🕒 ${tempoDecorrido(dados.ts)}</div>`;
        }

        return `
            <div class="wl-row" id="wlLinha_${ticker}">
                <div class="wl-avatar" style="background-color:${cor};">${letra}</div>
                <div class="wl-info">
                    <div class="wl-ticker">${ticker}</div>
                    <div class="wl-nome">Watchlist</div>
                </div>
                <div class="wl-preco-col">
                    <div class="wl-preco">${precoHtml}</div>
                    ${variacaoHtml}
                    ${selo}
                </div>
                <button class="wl-del" onclick="removerTickerWatchlist('${ticker}')">✕</button>
            </div>`;
    }

    // Desenha a lista inteira a partir da ordem atual + último preço conhecido (cache).
    // Tickers ainda sem cache aparecem como "A carregar...". Não faz nenhum pedido de rede.
    function desenharWatchlist() {
        const container = document.getElementById('watchlistContainer');
        if (!container) return;
        if (wlDrag) return; // com um arrasto em curso, não mexer no DOM (o fim do arrasto redesenha)

        if (watchlist.length === 0) {
            container.innerHTML = '<div class="rf-empty">Nenhum ativo na watchlist. Adicione um ticker acima.</div>';
            return;
        }
        container.innerHTML = watchlist.map(t => linhaWatchlistHTML(t, wlCache[t])).join('')
            + (watchlist.length > 1 ? '<div class="wl-dica">☝️ Segure um ativo e arraste para reordenar</div>' : '');
    }

    async function renderizarWatchlist() {
        const container = document.getElementById('watchlistContainer');
        if (!container) return;

        // Mostra a lista já com o último preço conhecido (ou "a carregar"), depois vai atualizando linha a linha
        desenharWatchlist();
        if (watchlist.length === 0) return;

        // Todos os pedidos disparados ao mesmo tempo (antes era um ticker de cada vez em fila,
        // por isso a fila inteira ficava presa em "A carregar..." se um deles fosse lento).
        // Cada linha atualiza-se sozinha assim que o SEU preço chega, sem esperar pelas outras.
        // A função só termina quando TODAS chegaram (o "puxar para atualizar" espera por isso).
        await Promise.all(watchlist.map(async (ticker) => {
            const dados = await buscarPrecoYahoo(ticker);
            if (!watchlist.includes(ticker)) return; // apagado enquanto a cotação vinha a caminho
            wlCache[ticker] = dados;
            if (wlDrag) return; // a meio de um arrasto: guarda no cache; o redesenho final já usa o preço novo
            const el = document.getElementById('wlLinha_' + ticker);
            if (el) el.outerHTML = linhaWatchlistHTML(ticker, dados);
        }));
    }

    // Só atualiza o texto do selo (não busca preço de novo) — roda mais rápido
    // que o refresh de preços pra o "há Xs" ficar sempre correto na tela.
    function atualizarSelosWatchlist() {
        document.querySelectorAll('.wl-ts').forEach(el => {
            const ts = parseInt(el.getAttribute('data-ts'), 10);
            if (ts) el.textContent = '🕒 ' + tempoDecorrido(ts);
        });
    }

    // ===== REORDENAR: SEGURAR E ARRASTAR =====
    // Segurar ~0,35s numa linha "pega" nela; arrastar para cima/baixo move; soltar grava a nova
    // ordem. Um toque rápido ou uma rolagem normal NÃO ativam o arrasto (a lista continua a rolar
    // como sempre). Perto da borda de cima/baixo da tela a lista rola sozinha durante o arrasto.
    const WL_SEGURAR_MS = 350;      // tempo a segurar até a linha "levantar"
    const WL_TOLERANCIA_PX = 8;     // quanto o dedo pode mexer nesse tempo (mais que isso = rolagem)
    let wlDrag = null;              // estado do arrasto em curso (null = nenhum)
    let wlTimerSegurar = null;
    let wlToque = null;             // posição do toque inicial, antes de o arrasto começar

    function wlIniciarArrasto(row) {
        const container = document.getElementById('watchlistContainer');
        const linhas = Array.from(container.querySelectorAll('.wl-row'));
        const from = linhas.indexOf(row);
        if (from === -1 || !wlToque) return;
        const scroller = container.closest('.app-scroll');
        wlDrag = {
            ticker: row.id.replace('wlLinha_', ''),
            row, linhas, from, to: from,
            scroller,
            startY: wlToque.y, lastY: wlToque.y,
            startScroll: scroller ? scroller.scrollTop : 0,
            maxScroll: scroller ? Math.max(0, scroller.scrollHeight - scroller.clientHeight) : 0, // limite real, medido antes de mexer em qualquer linha
            tops: linhas.map(l => l.offsetTop),
            alturas: linhas.map(l => l.offsetHeight),
            raf: null, terminando: false
        };
        wlToque = null;
        row.classList.add('wl-arrastando');
        linhas.forEach(l => { if (l !== row) l.style.transition = 'transform 0.15s ease'; });
        if (navigator.vibrate) navigator.vibrate(12); // vibração curta onde o aparelho suportar
        wlAtualizarArrasto();
        wlDrag.raf = requestAnimationFrame(wlAutoRolar);
    }

    // Move a linha "levantada" com o dedo e desliza as outras para abrir o buraco no sítio certo.
    function wlAtualizarArrasto() {
        const d = wlDrag;
        if (!d) return;
        const rolou = d.scroller ? d.scroller.scrollTop - d.startScroll : 0;
        // A linha não sai do "miolo" da lista (primeira/última posição). Sem este limite a linha
        // esticava a área rolável e a lista continuava a rolar para além do fim.
        const ultimo = d.linhas.length - 1;
        const minDy = d.tops[0] - d.tops[d.from];
        const maxDy = (d.tops[ultimo] + d.alturas[ultimo]) - (d.tops[d.from] + d.alturas[d.from]);
        const dy = Math.max(minDy, Math.min(maxDy, (d.lastY - d.startY) + rolou));
        d.row.style.transform = `translateY(${dy}px) scale(1.02)`;

        const centro = d.tops[d.from] + dy + d.alturas[d.from] / 2;
        let to = d.from;
        d.linhas.forEach((_, i) => {
            if (i === d.from) return;
            const c = d.tops[i] + d.alturas[i] / 2;
            // "<=" e ">=" (e não "<" / ">"): com a linha encostada na 1ª/última posição os centros
            // coincidem, e mesmo assim ela tem de poder assentar no topo ou no fim da lista.
            if (i > d.from && c <= centro) to = Math.max(to, i);
            if (i < d.from && c >= centro) to = Math.min(to, i);
        });
        d.to = to;

        const h = d.alturas[d.from];
        d.linhas.forEach((l, i) => {
            if (i === d.from) return;
            let desloc = 0;
            if (d.from < to && i > d.from && i <= to) desloc = -h;
            else if (d.from > to && i >= to && i < d.from) desloc = h;
            l.style.transform = desloc ? `translateY(${desloc}px)` : '';
        });
    }

    // Perto do topo/rodapé da área rolável, a lista rola sozinha (mais depressa quanto mais perto da borda).
    function wlAutoRolar() {
        const d = wlDrag;
        if (!d || d.terminando) return;
        if (d.scroller) {
            const r = d.scroller.getBoundingClientRect();
            const zona = 70, max = 14;
            let vel = 0;
            if (d.lastY < r.top + zona) vel = -max * (1 - Math.max(0, d.lastY - r.top) / zona);
            else if (d.lastY > r.bottom - zona) vel = max * (1 - Math.max(0, r.bottom - d.lastY) / zona);
            if (vel) {
                const antes = d.scroller.scrollTop;
                d.scroller.scrollTop = Math.max(0, Math.min(d.maxScroll, antes + vel));
                if (d.scroller.scrollTop !== antes) wlAtualizarArrasto();
            }
        }
        d.raf = requestAnimationFrame(wlAutoRolar);
    }

    // Soltou: a linha "assenta" no buraco e só então a nova ordem é gravada e a lista redesenhada.
    function wlTerminarArrasto(cancelar) {
        const d = wlDrag;
        if (!d || d.terminando) return;
        d.terminando = true;
        cancelAnimationFrame(d.raf);
        const to = cancelar ? d.from : d.to;
        let alvo = 0;
        if (to > d.from) for (let i = d.from + 1; i <= to; i++) alvo += d.alturas[i];
        else if (to < d.from) for (let i = to; i < d.from; i++) alvo -= d.alturas[i];
        d.row.style.transition = 'transform 0.15s ease';
        d.row.style.transform = `translateY(${alvo}px)`;
        setTimeout(() => {
            wlDrag = null;
            if (to !== d.from) moverTickerParaIndice(d.ticker, to);
            else desenharWatchlist();
        }, 170);
    }

    function iniciarArrastoWatchlist() {
        const c = document.getElementById('watchlistContainer');
        if (!c || c._arrastoPronto) return;
        c._arrastoPronto = true;

        c.addEventListener('touchstart', (e) => {
            if (wlDrag || e.touches.length !== 1) return;
            if (e.target.closest('.wl-del')) return;          // o ✕ de apagar não arrasta
            const row = e.target.closest('.wl-row');
            if (!row) return;
            const t = e.touches[0];
            wlToque = { x: t.clientX, y: t.clientY };
            clearTimeout(wlTimerSegurar);
            wlTimerSegurar = setTimeout(() => { if (wlToque) wlIniciarArrasto(row); }, WL_SEGURAR_MS);
        }, { passive: true });

        // não-passivo de propósito: durante o arrasto precisamos de travar a rolagem da página
        c.addEventListener('touchmove', (e) => {
            const t = e.touches[0];
            if (wlDrag) {
                if (e.cancelable) e.preventDefault();
                wlDrag.lastY = t.clientY;
                wlAtualizarArrasto();
                return;
            }
            if (wlToque && (Math.abs(t.clientX - wlToque.x) > WL_TOLERANCIA_PX || Math.abs(t.clientY - wlToque.y) > WL_TOLERANCIA_PX)) {
                clearTimeout(wlTimerSegurar);   // o dedo mexeu antes do tempo: é rolagem normal
                wlToque = null;
            }
        }, { passive: false });

        const fim = (e) => {
            clearTimeout(wlTimerSegurar);
            wlToque = null;
            if (wlDrag && !wlDrag.terminando) {
                if (e.cancelable) e.preventDefault(); // evita o "clique" fantasma depois de arrastar
                wlTerminarArrasto(e.type === 'touchcancel');
            }
        };
        c.addEventListener('touchend', fim, { passive: false });
        c.addEventListener('touchcancel', fim, { passive: false });
        c.addEventListener('contextmenu', (e) => e.preventDefault()); // sem menu do sistema ao segurar

        // toque simples numa linha: abre o detalhe do ativo (ver ativo.js)
        c.addEventListener('click', (e) => {
            if (e.target.closest('.wl-del')) return;
            const row = e.target.closest('.wl-row');
            if (!row || row.classList.contains('wl-arrastando')) return;
            if (typeof abrirDetalheAtivo === 'function') abrirDetalheAtivo(row.id.replace('wlLinha_', ''));
        });
    }
    iniciarArrastoWatchlist();

    function iniciarWatchlistLoop() {
        if (watchlistLoop) clearInterval(watchlistLoop);
        renderizarWatchlist();
        watchlistLoop = setInterval(renderizarWatchlist, 60000);
        if (!window._agendaSeloLoop) window._agendaSeloLoop = setInterval(atualizarSelosWatchlist, 5000);
    }
