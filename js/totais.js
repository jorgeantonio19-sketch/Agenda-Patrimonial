// totais.js — cartões de categoria, cash Tastytrade e totais consolidados

    // ===== CARTÕES DE CATEGORIA (aba Carteira) =====
    let ultimoValorAplicado = 0;
    // Já não é usado: as opções agora são só informativas e não entram em nenhuma soma.
    // A variável continua declarada só por compatibilidade com outros módulos.
    let ultimoValorRetido = 0;
    let ultimoGanhoOpcoes = 0;   // ganho acumulado LÍQUIDO das opções (USD) — só informativo
    let ultimoCapitalRF = 0, ultimoJurosRF = 0;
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

        el.textContent = '$' + fmtNum(totalUSD);

        const elEur = document.getElementById('tjValorEUR');
        const elBrl = document.getElementById('tjValorBRL');
        const elTaxa = document.getElementById('tjTaxaInfo');

        elEur.textContent = taxaEurUsd
            ? '≈ €' + fmtNum(totalUSD / taxaEurUsd)
            : '≈ €?? (câmbio EUR indisponível agora)';

        elBrl.textContent = taxaUsdBrl
            ? '≈ R$' + fmtNum(totalUSD * taxaUsdBrl)
            : '≈ R$?? (câmbio BRL indisponível agora)';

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
        acoesAtuais.forEach((pos, i) => {
            const dados = resultadosAcoes[i];
            if (dados && dados.preco) valorAplicado += converterParaUSD(dados.preco * pos.qtd, pos.moeda || 'USD');
            else {
                falhaAcao = true;   // sem cotação: usa o preço da última operação para não sumir dos totais
                valorAplicado += converterParaUSD(precoUltimaOperacao(pos.ticker) * pos.qtd, pos.moeda || 'USD');
            }
        });

        elAplicado.innerText = formatarMoeda(valorAplicado, 'USD');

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
