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
        if (!elA) return; // secção ainda não está no DOM

        // Renda fixa convertida para USD (para somar com as ações antes de formatar na moeda escolhida).
        const capitalRFemUSD = taxasCambio.EURUSD ? (ultimoCapitalRF * taxasCambio.EURUSD) : ultimoCapitalRF;

        document.getElementById('catAcoesValor').textContent = formatarMoeda(ultimoValorAplicado, 'USD');

        // Opções: só informativo (ganho acumulado). Não entra em nenhuma soma do património.
        const elOpcoes = document.getElementById('catOpcoesValor');
        elOpcoes.textContent = formatarGanhoUSD(ultimoGanhoOpcoes);
        elOpcoes.style.color = ultimoGanhoOpcoes >= 0 ? '' : 'var(--neg)';

        document.getElementById('catRendaFixaValor').textContent = fmtEUR(ultimoCapitalRF);

        // Total geral alocado = Ações + Renda Fixa (as opções ficam de fora de propósito).
        const totalAlocado = ultimoValorAplicado + capitalRFemUSD;
        document.getElementById('catGeralAlocado').textContent = formatarMoeda(totalAlocado, 'USD');

        const lucroEl = document.getElementById('catGeralLucro');
        const sinal = ultimoJurosRF >= 0 ? '+' : '';
        lucroEl.textContent = sinal + fmtEUR(ultimoJurosRF);
        lucroEl.style.color = ultimoJurosRF >= 0 ? 'var(--pos)' : 'var(--neg)';

        // Valor Geral (Património Líquido) = Ações + Cash Tastytrade + Renda Fixa.
        // Calculado aqui (e não só em calcularTotaisConsolidados) para acompanhar também
        // as mudanças de Renda Fixa, que chegam fora do ciclo de 1 minuto dos totais.
        const elGeral = document.getElementById('totalValorGeral');
        if (elGeral && totaisProntos) {
            const valorGeral = ultimoValorAplicado + obterCashTastytrade() + capitalRFemUSD;
            elGeral.innerText = formatarMoeda(valorGeral, 'USD');
        }

        atualizarTudoJunto();
        if (typeof desenharPizza === 'function') desenharPizza();
    }

    // ===== TUDO JUNTO (Cash + Ações + Renda Fixa, convertido para $/€/R$ com câmbio real) =====
    // Opções fica de fora de propósito: é só informativo (ganho acumulado) e a garantia retida
    // já está contabilizada dentro do Cash/margem da conta.
    async function atualizarTudoJunto() {
        const el = document.getElementById('tjValorUSD');
        if (!el) return; // secção ainda não está no DOM

        // Usa o cache partilhado (atualizado por atualizarTaxasCambio no arranque/loop)
        // em vez de pedir de novo à Yahoo — evita duplicar pedidos.
        const taxaEurUsd = taxasCambio.EURUSD;
        const taxaUsdBrl = taxasCambio.USDBRL;

        const cash = obterCashTastytrade();
        const rendaFixaEmUSD = taxaEurUsd ? (ultimoCapitalRF * taxaEurUsd) : ultimoCapitalRF;
        const totalUSD = cash + ultimoValorAplicado + rendaFixaEmUSD;

        el.textContent = '$' + totalUSD.toFixed(2);

        const elEur = document.getElementById('tjValorEUR');
        const elBrl = document.getElementById('tjValorBRL');
        const elTaxa = document.getElementById('tjTaxaInfo');

        elEur.textContent = taxaEurUsd
            ? '≈ ' + fmtEUR(totalUSD / taxaEurUsd)
            : '≈ €?? (câmbio EUR indisponível agora)';

        elBrl.textContent = taxaUsdBrl
            ? '≈ R$' + (totalUSD * taxaUsdBrl).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : '≈ R$?? (câmbio BRL indisponível agora)';

        elTaxa.textContent = (taxaEurUsd && taxaUsdBrl)
            ? `Câmbio ao vivo: 1€ = $${taxaEurUsd.toFixed(4)} · $1 = R$${taxaUsdBrl.toFixed(4)}`
            : 'Não foi possível obter as taxas de câmbio agora — a tentar de novo no próximo minuto.';
    }



    // ===== CASH TASTYTRADE (SALDO MANUAL, SEM API PÚBLICA) =====
    function carregarCashTastytrade() {
        const v = localStorage.getItem('agenda_cash_tastytrade');
        const el = document.getElementById('cashTastytrade');
        if (el) el.value = v !== null ? v : '';
    }
    function salvarCashTastytrade() {
        const el = document.getElementById('cashTastytrade');
        if (!el) return;
        localStorage.setItem('agenda_cash_tastytrade', el.value || '0');
        calcularTotaisConsolidados();
    }
    function obterCashTastytrade() {
        return parseNumeroFlexivel(localStorage.getItem('agenda_cash_tastytrade'));
    }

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
            else falhaAcao = true;
        });

        elAplicado.innerText = formatarMoeda(valorAplicado, 'USD');

        // Opções · Ganho Acumulado (líquido): prémios recebidos nas vendas de CALL/PUT
        // menos o que foi pago nas recompras (Prémio de Fechamento). Só informativo —
        // não soma nem subtrai do Valor Geral.
        const ganhoOpcoes = calcularGanhoAcumuladoOpcoes();
        elGanho.innerText = formatarGanhoUSD(ganhoOpcoes);
        elGanho.style.color = ganhoOpcoes >= 0 ? 'var(--gold2)' : 'var(--neg)';

        if (elAtualizado) {
            const hora = new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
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
