// atualizar.js — "puxar para atualizar" (todas as abas) e atualizarTudo()

    // ===== ATUALIZAR TUDO =====
    // Refaz tudo o que depende de dados externos, ignorando os caches de preço:
    // câmbio, cotações das ações (Totais, Pizza, "Tudo Junto"), Watchlist, Histórico e Renda Fixa.
    // No fim ainda pergunta ao Service Worker se existe versão nova do app.
    let atualizandoTudo = false;

    async function atualizarTudo() {
        if (atualizandoTudo) return;
        atualizandoTudo = true;
        ignorarCachePrecos = true;      // precos.js: vai sempre à rede (e fura o cache da borda da Vercel)
        try {
            // 1) Câmbio primeiro: Totais, Histórico e Renda Fixa convertem moedas com ele.
            await atualizarTaxasCambio();
            atualizarBotoesMoeda();
            processarAgenda();
            renderizarRendaFixa();
            // 2) Cotações das ações e da Watchlist, em paralelo (tickers repetidos compartilham o mesmo pedido).
            await Promise.all([calcularTotaisConsolidados(), renderizarWatchlist()]);
        } catch (e) {
            console.warn('[atualizarTudo] falhou parcialmente:', e);
        } finally {
            ignorarCachePrecos = false;
            atualizandoTudo = false;
        }
        verificarNovaVersaoApp();
    }

    // Se o sw.js mudou (CACHE_NAME novo), o navegador instala a versão nova, o SW assume o
    // controle e avisa a página, que recarrega sozinha (ver app.js: mensagem SW_ATUALIZADO).
    function verificarNovaVersaoApp() {
        if (!('serviceWorker' in navigator)) return;
        navigator.serviceWorker.getRegistration()
            .then(reg => reg && reg.update())
            .catch(() => {});
    }

    // ===== PUXAR PARA ATUALIZAR =====
    // Com a aba no topo, puxar para baixo mostra "Puxe para atualizar"; passando do limite e
    // soltando, corre atualizarTudo(). Funciona em todas as abas. Não interfere com rolagem normal
    // (só arma quando a tela está no topo), com a tabela do Histórico (só quando ela também está no
    // topo) nem com o arrastar para reordenar a Watchlist.
    const PTR_LIMIAR = 64;    // px puxados (já com a resistência aplicada) para "pegar"
    const PTR_MAX = 110;      // o máximo que a tela desce
    const PTR_ALTURA = 56;    // altura da faixa do indicador (e onde a tela fica "parada" a atualizar)

    function iniciarPuxarParaAtualizar() {
        const scroller = document.querySelector('.app-scroll');
        const conteudo = document.querySelector('.tabs-content');
        if (!scroller || !conteudo || scroller._ptrPronto) return;
        scroller._ptrPronto = true;

        const ind = document.createElement('div');
        ind.className = 'ptr-ind';
        ind.setAttribute('aria-hidden', 'true');
        ind.innerHTML = '<span class="ptr-seta">↓</span><span class="ptr-texto">Puxe para atualizar</span>';
        scroller.insertBefore(ind, scroller.firstChild);
        const seta = ind.querySelector('.ptr-seta');
        const texto = ind.querySelector('.ptr-texto');

        let armado = false, puxando = false, x0 = 0, y0 = 0, dist = 0;

        const posicionar = (d, animar) => {
            const trans = animar ? 'transform 0.25s ease' : 'none';
            conteudo.style.transition = trans;
            ind.style.transition = trans;
            conteudo.style.transform = d ? `translateY(${d}px)` : '';
            ind.style.transform = `translateY(${d - PTR_ALTURA}px)`;
        };
        const reiniciarVisual = () => {
            conteudo.style.transition = ''; conteudo.style.transform = '';
            ind.style.transition = ''; ind.style.transform = '';
            ind.className = 'ptr-ind';
            seta.textContent = '↓';
            texto.textContent = 'Puxe para atualizar';
        };
        // Alguma coisa entre o dedo e a área principal ainda tem rolagem para cima? Então não é "topo".
        const rolavel = (el) => {
            for (let n = el; n && n !== scroller; n = n.parentElement) if (n.scrollTop > 0) return true;
            return scroller.scrollTop > 0;
        };

        scroller.addEventListener('touchstart', (e) => {
            armado = false; puxando = false;
            if (atualizandoTudo || e.touches.length !== 1) return;
            if (rolavel(e.target)) return;
            armado = true;
            x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dist = 0;
        }, { passive: true });

        // não-passivo de propósito: ao puxar precisamos de travar a rolagem/elástico nativos
        scroller.addEventListener('touchmove', (e) => {
            if (!armado) return;
            if (typeof wlDrag !== 'undefined' && wlDrag) { armado = false; return; } // a reordenar a Watchlist
            const t = e.touches[0];
            const dx = t.clientX - x0, dy = t.clientY - y0;
            if (!puxando) {
                // foi para cima, ou o gesto é mais horizontal que vertical: não é "puxar"
                if (dy < -6 || (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy))) { armado = false; return; }
                if (dy < 10) return;
                if (rolavel(e.target)) { armado = false; return; }
                puxando = true;
            }
            if (e.cancelable) e.preventDefault();
            dist = Math.min(PTR_MAX, Math.max(0, dy - 10) * 0.5);
            posicionar(dist, false);
            const pronto = dist >= PTR_LIMIAR;
            ind.classList.toggle('pronto', pronto);
            texto.textContent = pronto ? 'Solte para atualizar' : 'Puxe para atualizar';
        }, { passive: false });

        const soltar = async (e) => {
            if (!puxando) { armado = false; return; }
            if (e.cancelable) e.preventDefault();   // sem "clique" fantasma ao soltar
            armado = false; puxando = false;
            if (e.type === 'touchcancel' || dist < PTR_LIMIAR) {
                posicionar(0, true);
                setTimeout(reiniciarVisual, 280);
                return;
            }
            // Pegou: a tela fica "parada" a mostrar o indicador enquanto atualiza.
            posicionar(PTR_ALTURA, true);
            ind.classList.remove('pronto'); ind.classList.add('carregando');
            seta.textContent = '⟳';
            texto.textContent = 'A atualizar...';
            const inicio = Date.now();
            await atualizarTudo();
            const resto = 700 - (Date.now() - inicio);   // pelo menos 0,7s visível, para dar para ver que atualizou
            if (resto > 0) await new Promise(r => setTimeout(r, resto));
            ind.classList.remove('carregando'); ind.classList.add('ok');
            seta.textContent = '✓';
            texto.textContent = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            await new Promise(r => setTimeout(r, 600));
            posicionar(0, true);
            setTimeout(reiniciarVisual, 280);
        };
        scroller.addEventListener('touchend', soltar, { passive: false });
        scroller.addEventListener('touchcancel', soltar, { passive: false });
    }
    iniciarPuxarParaAtualizar();
