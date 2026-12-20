// dicionario.js — Menu → Dicionário do Investidor (termos + busca)

    const DICIONARIO = [
        // ----- Básico -----
        { c: 'Básico', t: 'Ação', d: 'Pequena fração do capital de uma empresa. Quem a detém é sócio e pode receber dividendos e ganhar (ou perder) com a variação do preço.' },
        { c: 'Básico', t: 'ETF', d: 'Fundo negociado em bolsa como uma ação, que normalmente replica um índice (ex.: S&P 500). Uma só compra dá exposição a muitas empresas.' },
        { c: 'Básico', t: 'FII', d: 'Fundo de Investimento Imobiliário (Brasil). Reúne dinheiro de vários investidores para comprar imóveis ou títulos imobiliários e costuma distribuir rendimentos todo mês, por cota.' },
        { c: 'Básico', t: 'REIT', d: 'Real Estate Investment Trust: empresa/fundo imobiliário dos EUA (e de outros países) que é obrigado a distribuir a maior parte do lucro como dividendos.' },
        { c: 'Básico', t: 'Cota', d: 'Unidade de um fundo (FII, ETF). É o equivalente à “ação” de um fundo.' },
        { c: 'Básico', t: 'Ticker', d: 'Código curto que identifica o ativo na bolsa (AAPL, PETR4). Ativos da B3 usam o sufixo .SA na Yahoo Finance (PETR4.SA).' },
        { c: 'Básico', t: 'Renda variável', d: 'Investimentos cujo retorno não é conhecido de antemão, como ações, FIIs, REITs e ETFs.' },
        { c: 'Básico', t: 'Renda fixa', d: 'Investimentos com regra de remuneração definida na compra (taxa prefixada ou atrelada a um índice), como títulos públicos e depósitos a prazo.' },
        { c: 'Básico', t: 'Preço médio (PM)', d: 'Média ponderada do que você pagou por cada unidade de um ativo, considerando todas as compras e vendas. Aqui é o “PM Real” do Histórico.' },
        { c: 'Básico', t: 'Aporte', d: 'Dinheiro novo que você coloca nos investimentos.' },
        { c: 'Básico', t: 'Diversificação', d: 'Repartir o dinheiro por vários ativos e classes para que o mau desempenho de um não pese demais no conjunto.' },
        { c: 'Básico', t: 'Liquidez', d: 'Facilidade de transformar o ativo em dinheiro rapidamente, sem grande perda de preço.' },
        { c: 'Básico', t: 'Volatilidade', d: 'Quanto o preço de um ativo sobe e desce num período. Mais volatilidade, mais incerteza (e mais risco).' },
        { c: 'Básico', t: 'Juros compostos', d: 'Juros que incidem sobre o capital mais os juros já acumulados. É o efeito “bola de neve”; veja a calculadora em Menu → Calculadoras.' },
        { c: 'Básico', t: 'Taxa efetiva', d: 'Taxa realmente aplicada num período. 12% ao ano efetivo equivale a cerca de 0,949% ao mês composto, não a 1% ao mês.' },
        // ----- Indicadores -----
        { c: 'Indicadores', t: 'P/L (Preço/Lucro)', d: 'Preço da ação dividido pelo lucro por ação dos últimos 12 meses. Indica, grosso modo, quantos anos de lucro o preço atual “paga”.' },
        { c: 'Indicadores', t: 'P/VP (Preço/Valor Patrimonial)', d: 'Preço dividido pelo valor patrimonial por ação ou cota. Abaixo de 1, o mercado avalia a empresa/fundo por menos do que o património contabilístico.' },
        { c: 'Indicadores', t: 'LPA (Lucro por Ação)', d: 'Lucro líquido dividido pelo número de ações.' },
        { c: 'Indicadores', t: 'ROE', d: 'Return on Equity: lucro líquido ÷ património líquido. Mede quanto a empresa rende sobre o capital dos acionistas.' },
        { c: 'Indicadores', t: 'EBITDA', d: 'Lucro antes de juros, impostos, depreciação e amortização. Aproxima a geração de caixa da operação.' },
        { c: 'Indicadores', t: 'Margem líquida', d: 'Lucro líquido ÷ receita. Quanto sobra de cada unidade vendida depois de todos os custos.' },
        { c: 'Indicadores', t: 'Dívida/Património', d: 'Dívida total ÷ património líquido. Valores altos indicam mais alavancagem (e mais risco em tempos difíceis).' },
        { c: 'Indicadores', t: 'Valor de mercado', d: 'Preço da ação × número de ações. É quanto o mercado avalia a empresa.' },
        { c: 'Indicadores', t: 'Beta', d: 'Sensibilidade do ativo ao mercado. Beta 1 acompanha o índice; acima de 1 oscila mais; abaixo de 1 oscila menos.' },
        { c: 'Indicadores', t: 'Receita', d: 'Total vendido pela empresa no período, antes de custos e despesas.' },
        // ----- Dividendos -----
        { c: 'Dividendos', t: 'Dividendo', d: 'Parte do lucro paga aos acionistas ou cotistas, normalmente em dinheiro.' },
        { c: 'Dividendos', t: 'Dividend yield', d: 'Dividendos pagos em 12 meses ÷ preço atual. É o “rendimento” do dividendo em %.' },
        { c: 'Dividendos', t: 'Yield on cost (rendimento s/ custo)', d: 'Dividendos recebidos ÷ o que você realmente investiu (seu preço médio). Pode ser bem maior que o yield de hoje se você comprou barato.' },
        { c: 'Dividendos', t: 'Payout', d: 'Percentagem do lucro distribuída em dividendos. Payout muito alto pode ser difícil de manter.' },
        { c: 'Dividendos', t: 'Data ex-dividendo', d: 'A partir desta data, quem compra a ação já não tem direito ao próximo dividendo. Para receber, é preciso ter o ativo antes dela.' },
        { c: 'Dividendos', t: 'JCP', d: 'Juros sobre Capital Próprio (Brasil): forma de remunerar acionistas, com imposto retido na fonte.' },
        // ----- Opções -----
        { c: 'Opções', t: 'Opção', d: 'Contrato que dá a um lado o direito, e ao outro a obrigação, de comprar ou vender um ativo a um preço fixado (strike) até uma data (vencimento). Cada contrato nos EUA costuma cobrir 100 ações.' },
        { c: 'Opções', t: 'Call', d: 'Opção de compra. Quem compra ganha o direito de comprar o ativo ao strike; quem vende assume a obrigação de vender se for exercido.' },
        { c: 'Opções', t: 'Put', d: 'Opção de venda. Quem compra ganha o direito de vender o ativo ao strike; quem vende assume a obrigação de comprar se for exercido.' },
        { c: 'Opções', t: 'Strike', d: 'Preço de exercício combinado no contrato.' },
        { c: 'Opções', t: 'Prémio', d: 'Preço da opção, pago por quem compra e recebido por quem vende.' },
        { c: 'Opções', t: 'Vencimento', d: 'Data em que a opção expira.' },
        { c: 'Opções', t: 'ITM / ATM / OTM', d: 'Dentro do dinheiro (já vale a pena exercer), no dinheiro (preço ≈ strike) e fora do dinheiro (ainda não vale a pena exercer).' },
        { c: 'Opções', t: 'Exercício / Atribuição', d: 'Exercício é o titular usar o direito. Atribuição é o vendedor ser chamado a cumprir a obrigação.' },
        { c: 'Opções', t: 'Rolagem', d: 'Fechar uma opção e abrir outra (outro strike e/ou vencimento), normalmente para ganhar tempo ou melhorar o preço. Veja Menu → Calculadoras → Rolagem.' },
        { c: 'Opções', t: 'Valor intrínseco', d: 'Parte do prémio que já existe se a opção estivesse a ser exercida agora (diferença entre o preço do ativo e o strike, quando positiva).' },
        { c: 'Opções', t: 'Valor extrínseco (tempo)', d: 'Parte do prémio ligada ao tempo restante e às expectativas. Diminui até zero no vencimento.' },
        { c: 'Opções', t: 'Volatilidade implícita', d: 'Oscilação futura que o mercado “embute” no preço da opção. Quanto maior, mais caro tende a ser o prémio.' },
        { c: 'Opções', t: 'Venda coberta (covered call)', d: 'Vender uma call tendo já as ações. Recebe prémio, mas limita o ganho se o preço subir acima do strike.' },
        { c: 'Opções', t: 'Put coberta por caixa (cash-secured put)', d: 'Vender uma put mantendo o dinheiro necessário para comprar as ações ao strike. Recebe prémio e aceita comprar mais barato se for atribuído.' },
        { c: 'Opções', t: 'Delta', d: 'Quanto o prémio varia, aproximadamente, para cada 1 de variação do ativo. Também serve de estimativa grosseira da probabilidade de terminar ITM.' },
        { c: 'Opções', t: 'Theta', d: 'Perda de valor da opção a cada dia que passa. Favorece quem vende opções.' }
    ];

    function dicNorm(s) {
        return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function abrirDicionario() {
        abrirTela('telaDicionario');
        renderizarDicionario();
    }

    function renderizarDicionario() {
        const caixa = document.getElementById('dicBusca');
        const q = dicNorm(caixa ? caixa.value.trim() : '');
        const lista = document.getElementById('dicLista');
        const achados = DICIONARIO.filter(x => !q || dicNorm(x.t).includes(q) || dicNorm(x.d).includes(q));
        if (!achados.length) { lista.innerHTML = '<div class="vazio-msg">Nenhum termo encontrado.</div>'; return; }
        let html = '', cat = null;
        achados.forEach(x => {
            if (x.c !== cat) { cat = x.c; html += `<div class="dic-cat">${escHtml(cat)}</div>`; }
            html += `<div class="dic-termo"><b>${escHtml(x.t)}</b><div>${escHtml(x.d)}</div></div>`;
        });
        lista.innerHTML = html;
    }
