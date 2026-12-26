// dicionario.js — Menu → Dicionário do Investidor (termos + busca)

    const DICIONARIO = [
        // ----- Básico -----
        { c: 'Básico', t: 'Ação', d: 'Pequena fração do capital de uma empresa. Quem a detém é sócio e pode receber dividendos e ganhar (ou perder) com a variação do preço.', e: 'Se uma empresa tem 1 milhão de ações e você compra 1.000, passa a ser dono de 0,1% dela.' },
        { c: 'Básico', t: 'ETF', d: 'Fundo negociado em bolsa como uma ação, que normalmente replica um índice (ex.: S&P 500). Uma só compra dá exposição a muitas empresas.', e: 'Comprar 1 cota de um ETF do S&P 500 dá exposição às 500 maiores empresas dos EUA numa só compra.' },
        { c: 'Básico', t: 'FII', d: 'Fundo de Investimento Imobiliário (Brasil). Reúne dinheiro de vários investidores para comprar imóveis ou títulos imobiliários e costuma distribuir rendimentos todo mês, por cota.', e: 'Um FII que paga R$ 0,90 por cota por mês paga R$ 90 a quem tem 100 cotas.' },
        { c: 'Básico', t: 'REIT', d: 'Real Estate Investment Trust: empresa/fundo imobiliário dos EUA (e de outros países) que é obrigado a distribuir a maior parte do lucro como dividendos.', e: 'Se um REIT lucra US$ 100 milhões e distribui cerca de 90%, paga cerca de US$ 90 milhões aos acionistas.' },
        { c: 'Básico', t: 'Cota', d: 'Unidade de um fundo (FII, ETF). É o equivalente à “ação” de um fundo.', e: 'Se um fundo vale R$ 10.000 e tem 1.000 cotas, cada cota vale R$ 10.' },
        { c: 'Básico', t: 'Ticker', d: 'Código curto que identifica o ativo na bolsa (AAPL, PETR4). Ativos da B3 usam o sufixo .SA na Yahoo Finance (PETR4.SA).', e: 'AAPL é a Apple. MXRF11.SA é o FII MXRF11 na B3. VHYL.L é o ETF VHYL na bolsa de Londres.' },
        { c: 'Básico', t: 'Renda variável', d: 'Investimentos cujo retorno não é conhecido de antemão, como ações, FIIs, REITs e ETFs.', e: 'Você compra uma ação a $50. Daqui a um mês ela pode valer $45 ou $55: não dá para saber de antemão.' },
        { c: 'Básico', t: 'Renda fixa', d: 'Investimentos com regra de remuneração definida na compra (taxa prefixada ou atrelada a um índice), como títulos públicos e depósitos a prazo.', e: 'Um CDB que paga 10% ao ano: você já sabe a regra do rendimento quando aplica.' },
        { c: 'Básico', t: 'Preço médio (PM)', d: 'Média ponderada do que você pagou por cada unidade de um ativo, considerando todas as compras e vendas. Aqui é o “PM Real” do Histórico.', e: 'Comprou 10 a $10 e depois 10 a $20: o PM é $15 (sem contar custos).' },
        { c: 'Básico', t: 'Aporte', d: 'Dinheiro novo que você coloca nos investimentos.', e: 'Todo mês você coloca €200 na carteira: cada €200 é um aporte.' },
        { c: 'Básico', t: 'Diversificação', d: 'Repartir o dinheiro por vários ativos e classes para que o mau desempenho de um não pese demais no conjunto.', e: 'Em vez de pôr tudo numa ação, reparte entre ações, FIIs, ETFs e renda fixa: se uma cair 30%, o impacto no total é bem menor.' },
        { c: 'Básico', t: 'Liquidez', d: 'Facilidade de transformar o ativo em dinheiro rapidamente, sem grande perda de preço.', e: 'Uma ação grande vende-se em segundos. Um imóvel pode levar meses.' },
        { c: 'Básico', t: 'Volatilidade', d: 'Quanto o preço de um ativo sobe e desce num período. Mais volatilidade, mais incerteza (e mais risco).', e: 'Um ativo que sobe e desce 5% por dia é mais volátil do que um que se mexe 0,5%.' },
        { c: 'Básico', t: 'Juros compostos', d: 'Juros que incidem sobre o capital mais os juros já acumulados. É o efeito “bola de neve”; veja a calculadora em Menu → Calculadoras.', e: '$1.000 a 10% ao ano: no 1.º ano viram $1.100; no 2.º, os 10% incidem sobre $1.100 e viram $1.210.' },
        { c: 'Básico', t: 'Taxa efetiva', d: 'Taxa realmente aplicada num período. 12% ao ano efetivo equivale a cerca de 0,949% ao mês composto, não a 1% ao mês.', e: '1% ao mês composto dá cerca de 12,68% ao ano, e não 12%.' },
        // ----- Indicadores -----
        { c: 'Indicadores', t: 'P/L (Preço/Lucro)', d: 'Preço da ação dividido pelo lucro por ação dos últimos 12 meses. Indica, grosso modo, quantos anos de lucro o preço atual “paga”.', e: 'Preço $30 e lucro por ação $3: P/L = 10, ou seja, 10 anos de lucro.' },
        { c: 'Indicadores', t: 'P/VP (Preço/Valor Patrimonial)', d: 'Preço dividido pelo valor patrimonial por ação ou cota. Abaixo de 1, o mercado avalia a empresa/fundo por menos do que o patrimônio contabilístico.', e: 'Cota a R$ 90 e valor patrimonial de R$ 100 por cota: P/VP = 0,9.' },
        { c: 'Indicadores', t: 'LPA (Lucro por Ação)', d: 'Lucro líquido dividido pelo número de ações.', e: 'Lucro de $100 milhões e 50 milhões de ações: LPA = $2.' },
        { c: 'Indicadores', t: 'ROE', d: 'Return on Equity: lucro líquido ÷ patrimônio líquido. Mede quanto a empresa rende sobre o capital dos acionistas.', e: 'Lucro de $20 milhões sobre patrimônio líquido de $100 milhões: ROE = 20%.' },
        { c: 'Indicadores', t: 'EBITDA', d: 'Lucro antes de juros, impostos, depreciação e amortização. Aproxima a geração de caixa da operação.', e: 'A empresa vende $100 e gasta $70 na operação (sem contar depreciação, juros e impostos): EBITDA = $30.' },
        { c: 'Indicadores', t: 'Margem líquida', d: 'Lucro líquido ÷ receita. Quanto sobra de cada unidade vendida depois de todos os custos.', e: 'Receita de $200 e lucro líquido de $20: margem líquida = 10%.' },
        { c: 'Indicadores', t: 'Dívida/Patrimônio', d: 'Dívida total ÷ patrimônio líquido. Valores altos indicam mais alavancagem (e mais risco em tempos difíceis).', e: 'Dívida de $50 e patrimônio líquido de $100: Dívida/Patrimônio = 0,5.' },
        { c: 'Indicadores', t: 'Valor de mercado', d: 'Preço da ação × número de ações. É quanto o mercado avalia a empresa.', e: '10 milhões de ações a $20 cada: valor de mercado = $200 milhões.' },
        { c: 'Indicadores', t: 'Beta', d: 'Sensibilidade do ativo ao mercado. Beta 1 acompanha o índice; acima de 1 oscila mais; abaixo de 1 oscila menos.', e: 'Beta 1,5: se o índice sobe 10%, o ativo tende a subir cerca de 15% (e a cair cerca de 15% se o índice cair 10%).' },
        { c: 'Indicadores', t: 'Receita', d: 'Total vendido pela empresa no período, antes de custos e despesas.', e: 'Uma loja que vendeu 1.000 unidades a $10 teve receita de $10.000, antes de pagar qualquer custo.' },
        // ----- Dividendos -----
        { c: 'Dividendos', t: 'Dividendo', d: 'Parte do lucro paga aos acionistas ou cotistas, normalmente em dinheiro.', e: 'Você tem 100 ações e a empresa paga $0,50 por ação: você recebe $50.' },
        { c: 'Dividendos', t: 'Dividend yield', d: 'Dividendos pagos em 12 meses ÷ preço atual. É o “rendimento” do dividendo em %.', e: 'Pagou $4 por ação em 12 meses e o preço atual é $100: dividend yield = 4%.' },
        { c: 'Dividendos', t: 'Yield on cost (rendimento s/ custo)', d: 'Dividendos recebidos ÷ o que você realmente investiu (seu preço médio). Pode ser bem maior que o yield de hoje se você comprou barato.', e: 'Você comprou a $50 e hoje recebe $4 por ano: yield on cost = 8%, mesmo que o yield atual (a $100) seja 4%.' },
        { c: 'Dividendos', t: 'Payout', d: 'Percentagem do lucro distribuída em dividendos. Payout muito alto pode ser difícil de manter.', e: 'Lucro de $10 por ação e dividendos de $6: payout = 60%.' },
        { c: 'Dividendos', t: 'Data ex-dividendo', d: 'A partir desta data, quem compra a ação já não tem direito ao próximo dividendo. Para receber, é preciso ter o ativo antes dela.', e: 'Data ex = dia 10. Quem compra no dia 9 recebe o dividendo; quem compra no dia 10 já não recebe.' },
        { c: 'Dividendos', t: 'JCP', d: 'Juros sobre Capital Próprio (Brasil): forma de remunerar acionistas, com imposto retido na fonte.', e: 'A empresa declara R$ 100 de JCP: o investidor recebe esse valor com o imposto já descontado na fonte.' },
        // ----- Renda fixa (Brasil) -----
        { c: 'Renda fixa', t: 'CDI', d: 'Certificado de Depósito Interbancário: taxa dos empréstimos de um dia entre bancos no Brasil. Anda muito perto da taxa Selic e serve de referência para a renda fixa: muitos investimentos prometem render “X% do CDI”.', e: 'Num ano em que o CDI acumulou 10%, um investimento de 100% do CDI rende 10% e um de 110% do CDI rende 11% (10% × 1,10).' },
        { c: 'Renda fixa', t: 'CDB', d: 'Certificado de Depósito Bancário: você empresta dinheiro a um banco, que devolve com juros no prazo combinado. Pode ser prefixado, atrelado ao CDI ou à inflação. No Brasil o rendimento paga imposto de renda e a aplicação tem a proteção do FGC até um limite.', e: 'Você aplica R$ 10.000 num CDB de 100% do CDI por 1 ano. Com o CDI a 10% ao ano, rende cerca de R$ 1.000 antes do imposto de renda.' },
        { c: 'Renda fixa', t: 'Taxa Selic', d: 'Taxa básica de juros do Brasil, definida pelo Copom do Banco Central em reuniões a cada 6 semanas, mais ou menos. É a referência para os juros de toda a economia: quando sobe, a renda fixa rende mais e o crédito fica mais caro; quando cai, acontece o contrário.', e: 'Se a Selic está em 10% ao ano (número só de exemplo), um título que paga 100% da Selic rende cerca de 10% ao ano. O valor atual está no site do Banco Central.' },
        // ----- Opções -----
        { c: 'Opções', t: 'Opção', d: 'Contrato que dá a um lado o direito, e ao outro a obrigação, de comprar ou vender um ativo a um preço fixado (strike) até uma data (vencimento). Cada contrato nos EUA costuma cobrir 100 ações.', e: 'Um contrato de call da AAPL com strike $200 cobre 100 ações da AAPL.' },
        { c: 'Opções', t: 'Call', d: 'Opção de compra. Quem compra ganha o direito de comprar o ativo ao strike; quem vende assume a obrigação de vender se for exercido.', e: 'Compra uma call com strike $50 e paga $2 de prêmio. Se a ação for a $60 no vencimento, a call vale $10 por ação (lucro de $8).' },
        { c: 'Opções', t: 'Put', d: 'Opção de venda. Quem compra ganha o direito de vender o ativo ao strike; quem vende assume a obrigação de comprar se for exercido.', e: 'Compra uma put com strike $50 e paga $2 de prêmio. Se a ação cair a $40, a put vale $10 por ação (lucro de $8).' },
        { c: 'Opções', t: 'Strike', d: 'Preço de exercício combinado no contrato.', e: 'Call com strike $50: o direito é comprar a $50, mesmo que a ação esteja a $60.' },
        { c: 'Opções', t: 'Prêmio', d: 'Preço da opção, pago por quem compra e recebido por quem vende.', e: 'Vendeu uma put e recebeu $1,20 por ação: num contrato de 100 ações, entram $120.' },
        { c: 'Opções', t: 'Vencimento', d: 'Data em que a opção expira.', e: 'Uma opção com vencimento em 21/08 deixa de existir depois dessa data.' },
        { c: 'Opções', t: 'ITM / ATM / OTM', d: 'Dentro do dinheiro (já vale a pena exercer), no dinheiro (preço ≈ strike) e fora do dinheiro (ainda não vale a pena exercer).', e: 'Ação a $60. Call com strike $50 está ITM; com strike $60, ATM; com strike $70, OTM.' },
        { c: 'Opções', t: 'Exercício / Atribuição', d: 'Exercício é o titular usar o direito. Atribuição é o vendedor ser chamado a cumprir a obrigação.', e: 'Quem comprou a call exerce o direito. Quem vendeu recebe a atribuição e tem de entregar as 100 ações ao preço do strike.' },
        { c: 'Opções', t: 'Rolagem', d: 'Fechar uma opção e abrir outra (outro strike e/ou vencimento), normalmente para ganhar tempo ou melhorar o preço. Veja Menu → Calculadoras → Rolagem.', e: 'Sua put vendida vence em breve: você a fecha e abre outra com vencimento 1 mês depois, recebendo mais prêmio.' },
        { c: 'Opções', t: 'Valor intrínseco', d: 'Parte do prêmio que já existe se a opção estivesse sendo exercida agora (diferença entre o preço do ativo e o strike, quando positiva).', e: 'Ação a $60 e call com strike $50: valor intrínseco = $10.' },
        { c: 'Opções', t: 'Valor extrínseco (tempo)', d: 'Parte do prêmio ligada ao tempo restante e às expectativas. Diminui até zero no vencimento.', e: 'A mesma call cotada a $12 tem $10 de valor intrínseco e $2 de valor extrínseco.' },
        { c: 'Opções', t: 'Volatilidade implícita', d: 'Oscilação futura que o mercado “embute” no preço da opção. Quanto maior, mais caro tende a ser o prêmio.', e: 'Antes da divulgação de resultados de uma empresa, a volatilidade implícita costuma subir e os prêmios ficam mais caros.' },
        { c: 'Opções', t: 'Venda coberta (covered call)', d: 'Vender uma call tendo já as ações. Recebe prêmio, mas limita o ganho se o preço subir acima do strike.', e: 'Você tem 100 ações a $50, vende uma call com strike $55 e recebe $1 por ação. Se a ação passar de $55, vende a $55 (mais o prêmio) e perde o resto da subida.' },
        { c: 'Opções', t: 'Put coberta por caixa (cash-secured put)', d: 'Vender uma put mantendo o dinheiro necessário para comprar as ações ao strike. Recebe prêmio e aceita comprar mais barato se for atribuído.', e: 'Você quer comprar a $50: vende uma put com strike $50, recebe $1 por ação e reserva $5.000. Se a ação cair abaixo de $50, compra a $50 (custo efetivo de $49).' },
        { c: 'Opções', t: 'Delta', d: 'Quanto o prêmio varia, aproximadamente, para cada 1 de variação do ativo. Também serve de estimativa grosseira da probabilidade de terminar ITM.', e: 'Delta 0,30: se a ação sobe $1, o prêmio sobe cerca de $0,30. Serve também de estimativa de cerca de 30% de chance de terminar ITM.' },
        { c: 'Opções', t: 'Theta', d: 'Perda de valor da opção a cada dia que passa. Favorece quem vende opções.', e: 'Theta de -0,05: a opção perde cerca de $0,05 por dia, tudo o resto igual.' }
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
        const achados = DICIONARIO.filter(x => !q || dicNorm(x.t).includes(q) || dicNorm(x.d).includes(q) || dicNorm(x.e || '').includes(q));
        if (!achados.length) { lista.innerHTML = '<div class="vazio-msg">Nenhum termo encontrado.</div>'; return; }
        let html = '', cat = null;
        achados.forEach(x => {
            if (x.c !== cat) { cat = x.c; html += `<div class="dic-cat">${escHtml(cat)}</div>`; }
            html += `<div class="dic-termo"><b>${escHtml(x.t)}</b><div>${escHtml(x.d)}</div>${x.e ? `<div class="dic-ex"><b>Exemplo:</b> ${escHtml(x.e)}</div>` : ''}</div>`;
        });
        lista.innerHTML = html;
    }
