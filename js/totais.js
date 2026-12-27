// totais.js — cartões de categoria, cash Tastytrade e totais consolidados

    // ===== CARTÕES DE CATEGORIA (aba Carteira) =====
    let ultimoValorAplicado = 0;
    // Já não é usado: as opções agora são só informativas e não entram em nenhuma soma.
    // A variável continua declarada só por compatibilidade com outros módulos.
    let ultimoValorRetido = 0;
    let ultimoGanhoOpcoes = 0;   // ganho acumulado LÍQUIDO das opções (USD) — só informativo
    let ultimoCapitalRF = 0, ultimoJurosRF = 0;
    let avisosPreco = [];        // [{ticker, preco, ref, moeda}] — ver renderizarAvisoPreco()
    let totaisProntos = false;   // vira true após a 1ª cotação das ações (evita mostrar um Valor Geral parcial)

    // Ganho/prejuízo com sinal explícito ("+$12.00" / "-$3.50"), na moeda de exibição escolhida.
    function formatarGanhoUSD(valor) {
        return (valor >= 0 ? '+' : '-') + formatarMoeda(Math.abs(valor), 'USD');
    }

    function atualizarCategoriasCarteira() {
        const elA = document.getElementById('catAcoesValor');
        if (!elA) return; // seção ainda não está no DOM

        // Renda fixa convertida para USD (para somar com as ações antes de formatar na moeda escolhida).
        const capitalRFemUSD = taxasCambio.EURUSD ? (ultimoCapitalRF * taxasCambio.EURUSD) : ultimoCapitalRF;

        document.getElementById('catAcoesValor').textContent = formatarMoeda(ultimoValorAplicado, 'USD');

        // Opções: só informativo (ganho acumulado). Não entra em nenhuma soma do patrimônio.
        const elOpcoes = document.getElementById('catOpcoesValor');
        elOpcoes.textContent = formatarGanhoUSD(ultimoGanhoOpcoes);
        elOpcoes.style.color = ultimoGanhoOpcoes >= 0 ? '' : 'var(--neg)';

        document.getElementById('catRendaFixaValor').textContent = fmtEUR(ultimoCapitalRF);

        // Reserva para investir (soma das contas, em USD; formatada na moeda de exibição)
        if (typeof atualizarBalaoReserva === 'function') atualizarBalaoReserva();

        // Valor Geral (Ações + Reserva + Renda Fixa): só para o cálculo interno (relatórios).
        const elGeral = document.getElementById('totalValorGeral');
        if (elGeral && totaisProntos) {
            const valorGeral = ultimoValorAplicado + obterCashTastytrade() + capitalRFemUSD;
            elGeral.innerText = formatarMoeda(valorGeral, 'USD');
        }

        atualizarTudoJunto();
        if (typeof desenharPizza === 'function') desenharPizza();
    }

    // ===== TOTAL ALOCADO (Ações + Renda Fixa, convertido para $/€/R$ com câmbio real) =====
    // Opções ficam de fora (só informativas) e a Reserva também (dinheiro ainda não alocado):
    // se houver reserva, mostra-se uma linha à parte "Com a reserva".
    async function atualizarTudoJunto() {
        const el = document.getElementById('tjValorUSD');
        if (!el) return; // seção ainda não está no DOM

        // Usa o cache partilhado (atualizado por atualizarTaxasCambio no arranque/loop)
        // em vez de pedir de novo à Yahoo — evita duplicar pedidos.
        const taxaEurUsd = taxasCambio.EURUSD;
        const taxaUsdBrl = taxasCambio.USDBRL;

        const cash = obterCashTastytrade();
        const rendaFixaEmUSD = taxaEurUsd ? (ultimoCapitalRF * taxaEurUsd) : ultimoCapitalRF;
        const totalUSD = ultimoValorAplicado + rendaFixaEmUSD;

        const elEur = document.getElementById('tjValorEUR');
        const elBrl = document.getElementById('tjValorBRL');
        const elTaxa = document.getElementById('tjTaxaInfo');

        // Valor principal na moeda da carteira (Menu → Moeda de exibição); as outras duas vêm em "≈".
        // Sem câmbio (app acabou de abrir) cai para dólar, como o resto do app.
        const fmtEm = (m, usd) => m === 'EUR' ? (taxaEurUsd ? '€' + fmtNum(usd / taxaEurUsd) : null)
            : m === 'BRL' ? (taxaUsdBrl ? 'R$' + fmtNum(usd * taxaUsdBrl) : null)
            : '$' + fmtNum(usd);
        const principal = (taxaEurUsd && taxaUsdBrl) ? moedaExibicao : 'USD';
        el.textContent = fmtEm(principal, totalUSD);
        const indisp = { EUR: '≈ €?? (câmbio EUR indisponível agora)', BRL: '≈ R$?? (câmbio BRL indisponível agora)', USD: '≈ $??' };
        [elEur, elBrl].forEach((slot, k) => {
            const m = ['USD', 'EUR', 'BRL'].filter(x => x !== principal)[k];
            const v = fmtEm(m, totalUSD);
            slot.textContent = v ? '≈ ' + v : indisp[m];
        });

        const elCom = document.getElementById('tjComReserva');
        if (elCom) {
            if (cash > 0) { elCom.style.display = ''; elCom.textContent = 'Com a reserva: ' + formatarMoeda(totalUSD + cash, 'USD'); }
            else elCom.style.display = 'none';
        }

        elTaxa.textContent = (taxaEurUsd && taxaUsdBrl)
            ? `Câmbio ao vivo: 1€ = $${fmtNum(taxaEurUsd, 4)} · $1 = R$${fmtNum(taxaUsdBrl, 4)}`
            : 'Não foi possível obter as taxas de câmbio agora — tentando de novo no próximo minuto.';
    }



    // A Reserva para investir (antes "cash Tastytrade", um campo só) agora é uma lista de contas: ver reserva.js.

    // ===== TOTAIS CONSOLIDADOS (IBKR + TASTYTRADE) =====
    async function calcularTotaisConsolidados() {
        const elAplicado = document.getElementById('totalValorAplicado');
        const elGanho = document.getElementById('totalGanhoOpcoes');
        const elGeral = document.getElementById('totalValorGeral');
        const elAtualizado = document.getElementById('totaisUltimaAtualizacao');
        if (!elAplicado || !elGanho || !elGeral) return;

        // Só as ações precisam de cotação. As opções são apenas informativas: o ganho
        // acumulado sai direto do Histórico, sem pedir nenhum preço de opção à Yahoo
        // (menos pedidos a cada minuto). Posições vindas de calcularAcoesDetidas() (agenda.js).
        const acoesAtuais = calcularAcoesDetidas();
        const resultadosAcoes = await Promise.all(acoesAtuais.map(pos => buscarPrecoYahoo(pos.ticker)));

        // Valor Aplicado (Ações): quantidade x preço atual
        let valorAplicado = 0;
        let falhaAcao = false;
        const avisos = [];   // cotação muito diferente da última operação: o ticker pode ser outro ativo
        acoesAtuais.forEach((pos, i) => {
            const dados = resultadosAcoes[i];
            if (dados && dados.preco) {
                valorAplicado += converterParaUSD(dados.preco * pos.qtd, pos.moeda || 'USD');
                const ref = precoUltimaOperacao(pos.ticker);
                if (ref > 0) {
                    const razao = dados.preco / ref;
                    if (razao >= 1.6 || razao <= 0.6) avisos.push({ ticker: pos.ticker, preco: dados.preco, ref, moeda: pos.moeda || 'USD' });
                }
            } else {
                falhaAcao = true;   // sem cotação: usa o preço da última operação para não sumir dos totais
                valorAplicado += converterParaUSD(precoUltimaOperacao(pos.ticker) * pos.qtd, pos.moeda || 'USD');
            }
        });

        elAplicado.innerText = formatarMoeda(valorAplicado, 'USD');
        avisosPreco = avisos;
        renderizarAvisoPreco();

        // Opções · Ganho Acumulado (líquido): prêmios recebidos nas vendas de CALL/PUT
        // menos o que foi pago nas recompras (Prêmio de Fechamento). Só informativo —
        // não soma nem subtrai do Valor Geral.
        const ganhoOpcoes = calcularGanhoAcumuladoOpcoes();
        elGanho.innerText = formatarGanhoUSD(ganhoOpcoes);
        elGanho.style.color = ganhoOpcoes >= 0 ? 'var(--gold2)' : 'var(--neg)';

        if (elAtualizado) {
            const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            const aviso = falhaAcao ? ' · ⚠️ Algum preço usou o último valor conhecido' : '';
            elAtualizado.innerText = `Atualizado às ${hora}${aviso}`;
        }

        ultimoValorAplicado = valorAplicado;
        ultimoGanhoOpcoes = ganhoOpcoes;
        totaisProntos = true;
        // Atualiza os cartões de categoria, o Valor Geral (Ações + Cash + Renda Fixa), o Tudo Junto e a pizza.
        if (typeof atualizarCategoriasCarteira === 'function') atualizarCategoriasCarteira();
    }

    function iniciarTotaisLoop() {
        if (totaisLoop) clearInterval(totaisLoop);
        calcularTotaisConsolidados();
        totaisLoop = setInterval(calcularTotaisConsolidados, 60000);
    }

    // Ticker rotativo removido — os preços em tempo real agora vivem só na aba WATCHLIST.


    // ===== AVISO: cotação muito diferente do que você pagou =====
    // Ex.: o app busca "JEPQ" (ETF dos EUA, ~$55) mas o seu é o JEPQ de Londres (~$25, ticker JEPQ.L).
    // O aviso some para sempre num ativo se você tocar em "Ignorar" (ex.: ação que realmente dobrou).
    function _avisoIgnorados() {
        try { const l = JSON.parse(localStorage.getItem('agenda_aviso_ignorados') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
    }
    function avisoIgnorar(i) {
        const a = avisosPreco[i]; if (!a) return;
        const l = _avisoIgnorados(); if (l.indexOf(a.ticker) === -1) l.push(a.ticker);
        try { localStorage.setItem('agenda_aviso_ignorados', JSON.stringify(l)); } catch (e) {}
        renderizarAvisoPreco();
    }
    function renderizarAvisoPreco() {
        const box = document.getElementById('avisoPrecoBox'); if (!box) return;
        const ign = _avisoIgnorados();
        const lista = avisosPreco.filter(a => ign.indexOf(a.ticker) === -1);
        if (!lista.length) { box.hidden = true; box.innerHTML = ''; return; }
        box.hidden = false;
        box.innerHTML = lista.map(a => {
            const i = avisosPreco.indexOf(a), sm = simboloMoeda(a.moeda);
            return `<div class="aviso-preco-lin"><div>⚠️ <b>${_escC(a.ticker)}</b> cota ${sm}${fmtNum(a.preco)}, mas sua última operação foi a ${sm}${fmtNum(a.ref)}. ` +
                `Pode ser outro ativo com o mesmo nome. Confira o código na Yahoo (o da bolsa de Londres, por exemplo, termina em .L).</div>` +
                `<div class="aviso-preco-bt"><button type="button" onclick="abrirRenomear(avisosPreco[${i}].ticker)">✏️ Renomear</button>` +
                `<button type="button" onclick="avisoIgnorar(${i})">Ignorar</button></div></div>`;
        }).join('');
    }
