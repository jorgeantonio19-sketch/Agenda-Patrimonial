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
        { c: 'Básico', t: 'Diversificação', d: 'Repartir o dinheiro por vários ativos e classes para que o mau desempenho de um não pese demais no conjunto.', e: 'Em vez de colocar tudo em uma ação, divida entre ações, FIIs, ETFs e renda fixa: se uma cair 30%, o impacto no total é bem menor.' },
        { c: 'Básico', t: 'Liquidez', d: 'Facilidade de transformar o ativo em dinheiro rapidamente, sem grande perda de preço.', e: 'Uma ação grande é vendida em segundos. Um imóvel pode levar meses.' },
        { c: 'Básico', t: 'Volatilidade', d: 'Quanto o preço de um ativo sobe e desce num período. Mais volatilidade, mais incerteza (e mais risco).', e: 'Um ativo que sobe e desce 5% por dia é mais volátil do que um que se mexe 0,5%.' },
        { c: 'Básico', t: 'Juros compostos', d: 'Juros que incidem sobre o capital mais os juros já acumulados. É o efeito “bola de neve”; veja a calculadora em Menu → Calculadoras.', e: '$1.000 a 10% ao ano: no 1º ano viram $1.100; no 2º, os 10% incidem sobre $1.100 e viram $1.210.' },
        { c: 'Básico', t: 'Taxa efetiva', d: 'Taxa realmente aplicada num período. 12% ao ano efetivo equivale a cerca de 0,949% ao mês composto, não a 1% ao mês.', e: '1% ao mês composto dá cerca de 12,68% ao ano, e não 12%.' },
        // ----- Indicadores -----
        { c: 'Indicadores', t: 'P/L (Preço/Lucro, PER)', d: 'Preço da ação dividido pelo lucro por ação dos últimos 12 meses. Indica, grosso modo, quantos anos de lucro o preço atual “paga”.', e: 'Preço $30 e lucro por ação $3: P/L = 10, ou seja, 10 anos de lucro.' },
        { c: 'Indicadores', t: 'P/VP (Preço/Valor Patrimonial)', d: 'Preço dividido pelo valor patrimonial por ação ou cota. Abaixo de 1, o mercado avalia a empresa/fundo por menos do que o patrimônio contábil.', e: 'Cota a R$ 90 e valor patrimonial de R$ 100 por cota: P/VP = 0,9.' },
        { c: 'Indicadores', t: 'LPA (Lucro por Ação)', d: 'Lucro líquido dividido pelo número de ações.', e: 'Lucro de $100 milhões e 50 milhões de ações: LPA = $2.' },
        { c: 'Indicadores', t: 'ROE', d: 'Return on Equity: lucro líquido ÷ patrimônio líquido. Mede quanto a empresa rende sobre o capital dos acionistas.', e: 'Lucro de $20 milhões sobre patrimônio líquido de $100 milhões: ROE = 20%.' },
        { c: 'Indicadores', t: 'EBITDA', d: 'Lucro antes de juros, impostos, depreciação e amortização. Aproxima a geração de caixa da operação.', e: 'A empresa vende $100 e gasta $70 na operação (sem contar depreciação, juros e impostos): EBITDA = $30.' },
        { c: 'Indicadores', t: 'Margem líquida', d: 'Lucro líquido ÷ receita. Quanto sobra de cada unidade vendida depois de todos os custos.', e: 'Receita de $200 e lucro líquido de $20: margem líquida = 10%.' },
        { c: 'Indicadores', t: 'Dívida/Patrimônio', d: 'Dívida total ÷ patrimônio líquido. Valores altos indicam mais alavancagem (e mais risco em tempos difíceis).', e: 'Dívida de $50 e patrimônio líquido de $100: Dívida/Patrimônio = 0,5.' },
        { c: 'Indicadores', t: 'Valor de mercado (capitalização)', d: 'Preço da ação × número de ações. É quanto o mercado avalia a empresa.', e: '10 milhões de ações a $20 cada: valor de mercado = $200 milhões.' },
        { c: 'Indicadores', t: 'Beta', d: 'Sensibilidade do ativo ao mercado. Beta 1 acompanha o índice; acima de 1 oscila mais; abaixo de 1 oscila menos.', e: 'Beta 1,5: se o índice sobe 10%, o ativo tende a subir cerca de 15% (e a cair cerca de 15% se o índice cair 10%).' },
        { c: 'Indicadores', t: 'Receita', d: 'Total vendido pela empresa no período, antes de custos e despesas.', e: 'Uma loja que vendeu 1.000 unidades a $10 teve receita de $10.000, antes de pagar qualquer custo.' },
        // ----- Dividendos -----
        { c: 'Dividendos', t: 'Dividendo', d: 'Parte do lucro paga aos acionistas ou cotistas, normalmente em dinheiro.', e: 'Você tem 100 ações e a empresa paga $0,50 por ação: você recebe $50.' },
        { c: 'Dividendos', t: 'Dividend yield (yield)', d: 'Dividendos pagos em 12 meses ÷ preço atual. É o “rendimento” do dividendo em %.', e: 'Pagou $4 por ação em 12 meses e o preço atual é $100: dividend yield = 4%.' },
        { c: 'Dividendos', t: 'Yield on cost (rendimento s/ custo)', d: 'Dividendos recebidos ÷ o que você realmente investiu (seu preço médio). Pode ser bem maior que o yield de hoje se você comprou barato.', e: 'Você comprou a $50 e hoje recebe $4 por ano: yield on cost = 8%, mesmo que o yield atual (a $100) seja 4%.' },
        { c: 'Dividendos', t: 'Payout', d: 'Porcentagem do lucro distribuída em dividendos. Payout muito alto pode ser difícil de manter.', e: 'Lucro de $10 por ação e dividendos de $6: payout = 60%.' },
        { c: 'Dividendos', t: 'Data ex-dividendo', d: 'A partir desta data, quem compra a ação deixa de ter direito ao próximo dividendo. Para receber, é preciso ter o ativo antes dela.', e: 'Data ex = dia 10. Quem compra no dia 9 recebe o dividendo; quem compra no dia 10 não recebe mais.' },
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
        { c: 'Opções', t: 'Exercício / Atribuição', d: 'Exercício é o titular usar o direito. Atribuição é o vendedor ser chamado a cumprir a obrigação.', e: 'Quem comprou a call exerce o direito. Quem vendeu recebe a atribuição e tem que entregar as 100 ações ao preço do strike.' },
        { c: 'Opções', t: 'Rolagem', d: 'Fechar uma opção e abrir outra (outro strike e/ou vencimento), normalmente para ganhar tempo ou melhorar o preço. Veja Menu → Calculadoras → Rolagem.', e: 'Sua put vendida vence em breve: você a fecha e abre outra com vencimento 1 mês depois, recebendo mais prêmio.' },
        { c: 'Opções', t: 'Valor intrínseco', d: 'Parte do prêmio que já existe se a opção estivesse sendo exercida agora (diferença entre o preço do ativo e o strike, quando positiva).', e: 'Ação a $60 e call com strike $50: valor intrínseco = $10.' },
        { c: 'Opções', t: 'Valor extrínseco (tempo)', d: 'Parte do prêmio ligada ao tempo restante e às expectativas. Diminui até zero no vencimento.', e: 'A mesma call cotada a $12 tem $10 de valor intrínseco e $2 de valor extrínseco.' },
        { c: 'Opções', t: 'Volatilidade implícita', d: 'Oscilação futura que o mercado “embute” no preço da opção. Quanto maior, mais caro tende a ser o prêmio.', e: 'Antes da divulgação de resultados de uma empresa, a volatilidade implícita costuma subir e os prêmios ficam mais caros.' },
        { c: 'Opções', t: 'Venda coberta (covered call)', d: 'Vender uma call tendo já as ações. Recebe prêmio, mas limita o ganho se o preço subir acima do strike.', e: 'Você tem 100 ações a $50, vende uma call com strike $55 e recebe $1 por ação. Se a ação passar de $55, vende a $55 (mais o prêmio) e perde o resto da subida.' },
        { c: 'Opções', t: 'Put coberta por caixa (cash-secured put)', d: 'Vender uma put mantendo o dinheiro necessário para comprar as ações ao strike. Recebe prêmio e aceita comprar mais barato se for atribuído.', e: 'Você quer comprar a $50: vende uma put com strike $50, recebe $1 por ação e reserva $5.000. Se a ação cair abaixo de $50, compra a $50 (custo efetivo de $49).' },
        { c: 'Opções', t: 'Delta', d: 'Quanto o prêmio varia, aproximadamente, para cada 1 de variação do ativo. Também serve de estimativa grosseira da probabilidade de terminar ITM.', e: 'Delta 0,30: se a ação sobe $1, o prêmio sobe cerca de $0,30. Serve também de estimativa de cerca de 30% de chance de terminar ITM.' },
        { c: 'Opções', t: 'Theta', d: 'Perda de valor da opção a cada dia que passa. Favorece quem vende opções.', e: 'Theta de -0,05: a opção perde cerca de $0,05 por dia, tudo o resto igual.' },
        // ===== Básico (novos) =====
        { c: 'Básico', t: 'Investimento', d: 'Aplicação de dinheiro com o objetivo de obter um retorno futuro, por valorização, por rendimentos (juros, dividendos) ou pelos dois. Sempre envolve algum grau de risco.', e: 'Comprar ações de uma empresa ou cotas de um fundo é fazer um investimento.' },
        { c: 'Básico', t: 'Poupança', d: 'Parte da renda que não é gasta e fica reservada para o futuro. É a base de qualquer plano financeiro e o primeiro passo antes de investir. (No Brasil, também é o nome de uma aplicação bancária.)', e: 'Guardar 20% do salário todos os meses.' },
        { c: 'Básico', t: 'Inflação', d: 'Aumento geral e contínuo dos preços de bens e serviços. Reduz o poder de compra do dinheiro ao longo do tempo. No Brasil é medida principalmente pelo IPCA.', e: 'Com inflação de 3% ao ano, o que custa 100 hoje custará 103 daqui a um ano; ou seja, 100 passam a comprar o equivalente a cerca de 97.' },
        { c: 'Básico', t: 'Patrimônio', d: 'Conjunto de bens e direitos de uma pessoa ou empresa. O patrimônio líquido é o que você tem (ativos) menos o que deve (passivos).', e: 'Casa + investimentos + dinheiro em conta − financiamentos = patrimônio líquido.' },
        { c: 'Básico', t: 'Ativo', d: 'Qualquer bem ou direito com valor econômico que possa gerar benefício futuro (dinheiro, ações, imóveis, valores a receber).', e: 'Uma ação e uma aplicação em renda fixa são ativos financeiros.' },
        { c: 'Básico', t: 'Passivo', d: 'Dívida ou obrigação que precisa ser paga no futuro (financiamentos, empréstimos, contas a pagar).', e: 'O financiamento do imóvel e a fatura do cartão de crédito são passivos.' },
        { c: 'Básico', t: 'Capital', d: 'Dinheiro ou recursos disponíveis para investir ou emprestar. Também é o valor principal de uma dívida (sem os juros).', e: 'Amortizar o capital do financiamento reduz os juros futuros.' },
        { c: 'Básico', t: 'Rendimento', d: 'Entrada de dinheiro vinda de trabalho, aposentadoria, aluguéis, juros, dividendos ou outras fontes.', e: 'A renda mensal inclui o salário e os juros da aplicação.' },
        { c: 'Básico', t: 'Despesa', d: 'Saída de dinheiro para pagar bens, serviços ou obrigações. Pode ser fixa (aluguel) ou variável (lazer).', e: 'Controlar as despesas é essencial para conseguir poupar.' },
        { c: 'Básico', t: 'Orçamento', d: 'Plano que prevê e controla receitas e despesas num período (mês, ano). É a ferramenta básica de organização financeira.', e: 'Montar um orçamento mensal ajuda a não gastar mais do que se ganha.' },
        { c: 'Básico', t: 'Fluxo de caixa', d: 'Movimento de entradas e saídas de dinheiro ao longo do tempo. Fluxo positivo significa que entra mais dinheiro do que sai.', e: 'Uma empresa com fluxo de caixa negativo pode ter dificuldade para pagar fornecedores.' },
        { c: 'Básico', t: 'Poder de compra', d: 'Quantidade de bens e serviços que uma quantia de dinheiro consegue comprar. É corroído pela inflação.', e: 'Se o salário não é reajustado e os preços sobem, o poder de compra diminui.' },
        { c: 'Básico', t: 'Juros', d: 'O preço do dinheiro no tempo: a remuneração paga por quem pega emprestado a quem empresta. Podem ser simples ou compostos.', e: 'Uma aplicação a 3% ao ano rende juros sobre o capital aplicado.' },
        // ===== Investimento =====
        { c: 'Investimento', t: 'Rentabilidade', d: 'Retorno obtido num investimento, normalmente em porcentagem. Pode ser nominal (sem descontar a inflação) ou real (já descontada a inflação).', e: 'Rentabilidade nominal de 5% com inflação de 2% equivale a uma rentabilidade real de cerca de 3%.' },
        { c: 'Investimento', t: 'Ganho de capital (mais-valia)', d: 'Lucro na venda de um ativo por preço maior do que o de compra. Em muitos países é tributado.', e: 'Comprou a $10 e vendeu a $15: ganho de capital de $5 por ação.' },
        { c: 'Investimento', t: 'Prejuízo na venda (menos-valia)', d: 'Perda na venda de um ativo por preço menor do que o de compra.', e: 'Vender um fundo por menos do que você pagou gera prejuízo na venda.' },
        { c: 'Investimento', t: 'Horizonte de investimento', d: 'Período durante o qual você pretende manter o investimento. Influencia a estratégia e o quanto de risco faz sentido assumir.', e: 'Quem investe para a aposentadoria daqui a 25 anos tem horizonte longo e pode aceitar mais oscilação.' },
        { c: 'Investimento', t: 'Rebalanceamento', d: 'Ajuste periódico das porcentagens de cada ativo na carteira para voltar à alocação desejada. Ajuda a manter o nível de risco escolhido.', e: 'Se as ações subiram de 60% para 75% da carteira, você vende parte delas para voltar a 60%.' },
        { c: 'Investimento', t: 'Carteira', d: 'Conjunto de investimentos que você possui (ações, fundos, renda fixa, imóveis etc.). Também chamada de portfólio.', e: 'Uma carteira bem diversificada reduz o risco do conjunto.' },
        { c: 'Investimento', t: 'Buy and hold', d: 'Estratégia de comprar e manter por muito tempo, ignorando as oscilações de curto prazo, confiando no crescimento futuro.', e: 'Comprar um ETF de índice e mantê-lo por décadas.' },
        { c: 'Investimento', t: 'DCA (preço médio em aportes regulares)', d: 'Dollar Cost Averaging: investir um valor fixo em intervalos regulares, qualquer que seja o preço, para diluir o efeito da volatilidade.', e: 'Investir 200 todo mês num ETF, com o mercado subindo ou caindo.' },
        { c: 'Investimento', t: 'Timing de mercado', d: 'Tentar comprar na baixa e vender na alta prevendo os movimentos do mercado. É muito difícil acertar de forma consistente.', e: 'Tentar acertar o fundo do mercado quase nunca rende mais do que investir com regularidade.' },
        { c: 'Investimento', t: 'Value investing', d: 'Estratégia de comprar empresas negociadas abaixo do valor que se estima que elas valem (valor intrínseco), buscando margem de segurança.', e: 'Estilo associado a Warren Buffett.' },
        { c: 'Investimento', t: 'Growth investing', d: 'Estratégia focada em empresas com grande potencial de crescimento de lucro e receita, mesmo que estejam caras.', e: 'Investir em empresas de tecnologia em rápida expansão.' },
        { c: 'Investimento', t: 'Blue chip', d: 'Ações de empresas grandes, sólidas, com histórico de estabilidade e, em geral, dividendos regulares.', e: 'Nestlé e Microsoft costumam ser citadas como blue chips.' },
        { c: 'Investimento', t: 'Small cap', d: 'Empresas de pequeno valor de mercado. Têm mais potencial de crescimento, mas também mais risco e volatilidade.', e: 'Fundos small caps investem em empresas menores.' },
        { c: 'Investimento', t: 'ROI (retorno sobre o investimento)', d: 'Return on Investment: mede o ganho ou a perda em relação ao capital aplicado. ROI = (ganho − custo) ÷ custo × 100%.', e: 'Investiu 1.000 e ganhou 200: ROI de 20%.' },
        { c: 'Investimento', t: 'Margem de segurança', d: 'Diferença entre o valor estimado de um ativo e o preço pelo qual você compra. Quanto maior, menor o risco de perda permanente.', e: 'Comprar por 35 algo que você estima valer 50 dá margem de segurança de 30%.' },
        { c: 'Investimento', t: 'Custódia', d: 'Serviço de guarda e registro dos seus ativos (ações, títulos, fundos) numa conta junto a uma instituição financeira.', e: 'Suas ações ficam em custódia na corretora.' },
        { c: 'Investimento', t: 'Corretagem', d: 'Taxa cobrada pela corretora para executar suas ordens de compra e venda.', e: 'Algumas corretoras online cobram corretagem zero em ETFs.' },
        { c: 'Investimento', t: 'Ordem a mercado e ordem limitada', d: 'Instruções enviadas à corretora para comprar ou vender. A ordem a mercado é executada na hora, ao preço disponível. A limitada só é executada se o preço chegar ao valor que você definiu.', e: 'Ordem limitada de compra a $10: só executa se o preço for $10 ou menos.' },
        { c: 'Investimento', t: 'Alocação de ativos', d: 'Decisão de como dividir o patrimônio entre classes de ativos (ações, renda fixa, imóveis, caixa) conforme objetivos, prazo e tolerância ao risco.', e: 'Alocação 60/40: 60% em ações e 40% em renda fixa.' },
        // ===== Dividendos =====
        // ===== Risco =====
        { c: 'Risco', t: 'Risco', d: 'Possibilidade de perdas ou de resultados diferentes dos esperados. Em finanças, está ligado à incerteza do retorno.', e: 'Colocar todo o dinheiro numa única ação é um risco elevado.' },
        { c: 'Risco', t: 'Gestão de risco', d: 'Processo de identificar, medir, acompanhar e controlar os riscos a que você está exposto, para proteger o capital e alcançar os objetivos.', e: 'Diversificar, usar stop-loss e manter reserva de emergência são práticas de gestão de risco.' },
        { c: 'Risco', t: 'Reserva de emergência', d: 'Dinheiro em aplicações seguras e de fácil resgate, equivalente a 3 a 12 meses de despesas, para imprevistos sem precisar vender investimentos.', e: 'Ter 6 meses de gastos numa conta de acesso imediato.' },
        { c: 'Risco', t: 'Stop-loss', d: 'Ordem de venda automática quando o preço cai até um nível definido, para limitar o prejuízo.', e: 'Comprou a $10 e colocou stop-loss em $9: se cair a $9, vende automaticamente.' },
        { c: 'Risco', t: 'Take-profit', d: 'Ordem de venda automática quando o preço chega a um ganho definido, para realizar o lucro.', e: 'Definir take-profit em +20% ajuda a não se deixar levar pela ganância.' },
        { c: 'Risco', t: 'Hedge (proteção)', d: 'Estratégia de proteção que usa instrumentos como opções ou futuros para reduzir o risco de uma posição que você já tem.', e: 'Quem tem ações e compra uma put está fazendo hedge: se a ação cair, a put ganha.' },
        { c: 'Risco', t: 'Risco de mercado', d: 'Risco de perdas por movimentos adversos nos preços (ações, juros, câmbio, matérias-primas).', e: 'Uma queda geral da bolsa afeta quase todos os investidores em ações.' },
        { c: 'Risco', t: 'Risco de crédito', d: 'Risco de quem emitiu uma dívida (empresa, governo ou pessoa) não pagar os juros ou o capital.', e: 'Títulos de empresas com classificação de risco baixa têm mais risco de crédito.' },
        { c: 'Risco', t: 'Risco de liquidez', d: 'Risco de não conseguir vender um ativo rapidamente sem aceitar um desconto grande.', e: 'Ações de empresas muito pequenas podem ter pouca liquidez.' },
        { c: 'Risco', t: 'Risco de concentração', d: 'Risco de ter dinheiro demais num único ativo, setor, país ou emissor.', e: 'Ter 70% do patrimônio em ações da empresa onde você trabalha é concentração excessiva.' },
        { c: 'Risco', t: 'Risco cambial', d: 'Risco de perdas por variações nas taxas de câmbio entre moedas.', e: 'Quem ganha em euro e investe em dólar está exposto à variação EUR/USD.' },
        { c: 'Risco', t: 'Risco operacional', d: 'Risco de perdas por falhas de processos, sistemas, pessoas ou eventos externos (fraude, erro, ataque hacker).', e: 'Uma falha no sistema da corretora pode impedir a execução de ordens.' },
        { c: 'Risco', t: 'Tolerância ao risco', d: 'Capacidade e disposição de aguentar oscilações e perdas sem mudar a estratégia por pânico.', e: 'Quem perde o sono quando a carteira cai 10% tem baixa tolerância ao risco.' },
        { c: 'Risco', t: 'Teste de estresse', d: 'Simulação de cenários extremos (crise, recessão, inflação alta) para ver como a carteira se comportaria e se as perdas seriam suportáveis.', e: 'Simular o que acontece com a carteira se a bolsa cair 40%.' },
        { c: 'Risco', t: 'Drawdown', d: 'Queda percentual do ponto mais alto ao ponto mais baixo de uma carteira ou ativo. Mostra a perda máxima sofrida.', e: 'Drawdown de 30%: a carteira chegou a valer 30% menos do que no seu máximo.' },
        { c: 'Risco', t: 'Alfa', d: 'Retorno extra de um investimento acima do esperado para o seu nível de risco (beta). Alfa positivo indica desempenho superior.', e: 'Fundo com alfa de +2% superou seu índice de referência em 2%.' },
        { c: 'Risco', t: 'Índice de Sharpe', d: 'Medida de retorno ajustado ao risco: o excesso de retorno por unidade de volatilidade. Quanto maior, melhor.', e: 'Sharpe acima de 1 costuma ser considerado bom.' },
        { c: 'Risco', t: 'Correlação', d: 'Grau em que dois ativos se movem juntos. Correlação baixa ou negativa melhora a diversificação.', e: 'Ouro e ações costumam ter correlação baixa, o que ajuda a proteger a carteira.' },
        { c: 'Risco', t: 'VaR (Value at Risk)', d: 'Estimativa estatística da perda máxima de uma carteira num período, com certo nível de confiança.', e: 'VaR diário de 10.000 com 95% de confiança: em 95% dos dias, a perda não deve passar de 10.000.' },
        { c: 'Risco', t: 'Tamanho da posição (position sizing)', d: 'Definir quanto investir em cada operação conforme o capital total e o risco que você aceita correr.', e: 'Pela regra de 1% a 2%, a perda máxima por operação fica limitada a 1% a 2% do capital.' },
        // ===== Mercados =====
        { c: 'Mercados', t: 'Bolsa de valores', d: 'Mercado organizado e regulamentado onde se compram e vendem ações e outros valores mobiliários.', e: 'A B3 é a bolsa brasileira; a Euronext Lisboa é a portuguesa.' },
        { c: 'Mercados', t: 'Índice de bolsa', d: 'Indicador que acompanha um conjunto de ações representativo de um mercado ou setor.', e: 'O Ibovespa é o principal índice brasileiro e o S&P 500 reúne as 500 maiores empresas dos EUA.' },
        { c: 'Mercados', t: 'Bull market (mercado de alta)', d: 'Mercado em tendência de alta prolongada, com otimismo geral entre os investidores.', e: 'Longa fase de alta em várias bolsas depois de 2009.' },
        { c: 'Mercados', t: 'Bear market (mercado de baixa)', d: 'Mercado em tendência de queda prolongada (normalmente mais de 20% desde o topo), com pessimismo geral.', e: 'Em 2022 várias bolsas entraram em bear market.' },
        { c: 'Mercados', t: 'Corretora', d: 'Instituição que executa ordens de compra e venda de ativos por conta dos clientes.', e: 'Abrir conta numa corretora online permite investir em bolsas do mundo todo.' },
        { c: 'Mercados', t: 'Bid / Ask (compra / venda)', d: 'Bid é o maior preço que alguém aceita pagar; Ask é o menor preço que alguém aceita para vender. A diferença é o spread.', e: 'Bid 10,00 e ask 10,05: o spread é 0,05.' },
        { c: 'Mercados', t: 'Volume', d: 'Quantidade negociada de um ativo num período. Volume alto indica mais interesse e mais liquidez.', e: 'Um pico de volume pode sinalizar mudança de tendência.' },
        { c: 'Mercados', t: 'IPO (abertura de capital)', d: 'Initial Public Offering: primeira venda de ações ao público, quando a empresa passa a ser negociada em bolsa.', e: 'O IPO de uma empresa de tecnologia atrai muitos investidores.' },
        { c: 'Mercados', t: 'Desdobramento (split)', d: 'A empresa divide as ações em mais unidades e o preço de cada uma cai na mesma proporção, sem mudar o valor total.', e: 'Split de 2 para 1: 1 ação de $100 vira 2 ações de $50.' },
        { c: 'Mercados', t: 'Venda a descoberto (short)', d: 'Vender um ativo emprestado, apostando em recomprá-lo mais barato e lucrar com a queda.', e: 'Quem faz short acredita que o preço vai cair.' },
        { c: 'Mercados', t: 'Bolha', d: 'Preços muito acima do valor real do ativo, puxados pela euforia, até estourar com quedas fortes.', e: 'A bolha das empresas ponto-com, no fim dos anos 1990.' },
        { c: 'Mercados', t: 'Correção', d: 'Queda de cerca de 10% ou mais nos preços depois de uma alta, sem necessariamente virar um mercado de baixa.', e: 'O mercado teve uma correção de 12% em três semanas.' },
        { c: 'Mercados', t: 'Suporte e resistência', d: 'Níveis de preço em que, historicamente, a demanda (suporte) ou a oferta (resistência) tendem a segurar a queda ou a alta.', e: 'A ação encontrou suporte em $20 e voltou a subir.' },
        // ===== Renda fixa =====
        { c: 'Renda fixa', t: 'Título de dívida (obrigação / debênture)', d: 'Papel em que o investidor empresta dinheiro a uma empresa ou ao governo e recebe juros periódicos e o capital de volta no vencimento. No Brasil, as dívidas de empresas costumam ser chamadas de debêntures.', e: 'Você compra um título de $1.000 que paga 5% ao ano e devolve os $1.000 em 5 anos.' },
        { c: 'Renda fixa', t: 'Tesouro Direto', d: 'Programa do Tesouro Nacional (Brasil) que vende títulos públicos a pessoas físicas pela internet. Há títulos prefixados, atrelados à Selic e à inflação.', e: 'Tesouro Selic é um título que acompanha a taxa Selic.' },
        { c: 'Renda fixa', t: 'Certificados de Aforro e Obrigações do Tesouro (Portugal)', d: 'Produtos de dívida do Estado português. Os Certificados de Aforro têm capital garantido e resgate antecipado; as Obrigações do Tesouro (OT) são negociadas em mercado e têm risco de crédito soberano.', e: 'Alternativa mais segura do que muitas aplicações bancárias, conforme as condições da emissão.' },
        { c: 'Renda fixa', t: 'Depósito a prazo (Portugal)', d: 'Aplicação em que você entrega o dinheiro ao banco por um prazo fixo e recebe juros. O capital costuma ser garantido até um limite. É parecido com o CDB no Brasil.', e: 'Depósito de 1 ano a 3% ao ano.' },
        { c: 'Renda fixa', t: 'Conta remunerada', d: 'Conta que paga juros sobre o saldo, com acesso rápido ao dinheiro.', e: 'Algumas pagam juros diários, sem prazo de bloqueio.' },
        // ===== Produtos =====
        { c: 'Produtos', t: 'Banco', d: 'Instituição financeira que recebe depósitos, concede crédito e oferece outros serviços (pagamentos, investimentos, seguros).', e: 'Abrir conta num banco permite receber o salário e fazer pagamentos.' },
        { c: 'Produtos', t: 'Fundo de investimento', d: 'Produto que reúne o dinheiro de vários investidores e aplica numa carteira de ativos gerida por profissionais.', e: 'Um fundo de ações europeias investe em dezenas de empresas do continente.' },
        { c: 'Produtos', t: 'Previdência privada (PGBL, VGBL, PPR)', d: 'Poupança de longo prazo para complementar a aposentadoria. No Brasil existem o PGBL e o VGBL, com regras fiscais diferentes; em Portugal, o PPR, com benefícios fiscais dentro de limites.', e: 'Antes de contratar, compare taxas de administração e regras de imposto.' },
        { c: 'Produtos', t: 'Fundo de pensões', d: 'Poupança coletiva para complementar a aposentadoria, gerida profissionalmente. Pode ser de contribuição definida ou de benefício definido.', e: 'Muitas empresas oferecem fundos de pensões aos funcionários.' },
        { c: 'Produtos', t: 'Seguro de vida', d: 'Contrato que garante o pagamento de um valor aos beneficiários em caso de morte (ou invalidez) da pessoa segurada.', e: 'Um seguro de vida ligado ao financiamento do imóvel protege a família se o titular falecer.' },
        { c: 'Produtos', t: 'Financiamento imobiliário', d: 'Empréstimo de longo prazo para comprar imóvel, em geral garantido pelo próprio imóvel. A taxa de juros pode ser fixa, variável ou mista.', e: 'Financiar em 30 anos com parcelas fixas, mais seguros e taxas.' },
        { c: 'Produtos', t: 'Spread bancário', d: 'Margem que o banco soma à taxa de referência para chegar à taxa que cobra no crédito. É a diferença entre o custo do dinheiro para o banco e o que ele cobra de você.', e: 'Euribor a 12 meses + spread de 1,2%.' },
        { c: 'Produtos', t: 'CET (Custo Efetivo Total)', d: 'Custo total de um crédito: juros, tarifas, seguros e demais encargos, em porcentagem ao ano. Em Portugal o equivalente é a TAEG.', e: 'Comparar o CET é a melhor forma de achar o crédito mais barato.' },
        { c: 'Produtos', t: 'Amortização', d: 'Pagamento parcial ou total do capital devido num empréstimo. Pode ser ordinária (nas parcelas) ou extraordinária (antecipada).', e: 'Amortizações extras, quando sobra dinheiro, podem economizar muitos juros.' },
        { c: 'Produtos', t: 'Solvência', d: 'Capacidade de uma pessoa, empresa ou governo cumprir as obrigações financeiras no médio e longo prazo.', e: 'Endividamento muito alto pode ameaçar a solvência.' },
        { c: 'Produtos', t: 'Crowdfunding', d: 'Financiamento coletivo: muitas pessoas colocam pequenos valores num projeto ou empresa por meio de plataformas online.', e: 'Uma startup captou 100.000 por crowdfunding de capital.' },
        { c: 'Produtos', t: 'Empréstimo entre pessoas (P2P)', d: 'Empréstimos diretos entre pessoas, ou para empresas, por plataformas online, sem banco tradicional no meio.', e: 'Pode render taxas atraentes, mas com risco de calote.' },
        { c: 'Produtos', t: 'Criptomoeda', d: 'Moeda digital descentralizada, baseada em blockchain, sem banco central por trás e com volatilidade muito alta.', e: 'Bitcoin e Ethereum são as mais conhecidas.' },
        { c: 'Produtos', t: 'Bitcoin', d: 'Primeira criptomoeda, criada em 2009. Muitos a veem como reserva de valor digital.', e: 'Costuma ser chamada de “ouro digital”.' },
        { c: 'Produtos', t: 'Stablecoin', d: 'Criptomoeda criada para manter valor estável, em geral atrelada a uma moeda como o dólar.', e: 'Quem usa stablecoins evita a volatilidade das outras criptomoedas.' },
        { c: 'Produtos', t: 'Robo-advisor', d: 'Plataforma que gere a carteira automaticamente conforme o seu perfil de risco, com custos normalmente baixos.', e: 'Torna a gestão profissional acessível a pequenos investidores.' },
        { c: 'Produtos', t: 'Cartão de crédito', d: 'Meio de pagamento que usa dinheiro emprestado pelo banco, com obrigação de pagar depois (total ou parcial).', e: 'Pagar a fatura inteira todo mês evita os juros altos do rotativo.' },
        { c: 'Produtos', t: 'Microcrédito', d: 'Pequenos empréstimos para pessoas ou negócios que normalmente não têm acesso ao crédito tradicional.', e: 'Ajuda empreendedores a começar ou ampliar pequenos negócios.' },
        // ===== Macroeconomia =====
        { c: 'Macroeconomia', t: 'PIB', d: 'Produto Interno Bruto: valor de tudo o que a economia produz em bens e serviços num período. Principal medida de crescimento econômico.', e: 'PIB crescendo 2% indica uma economia em expansão.' },
        { c: 'Macroeconomia', t: 'IPCA / IPC', d: 'Índices de preços ao consumidor: medem a variação dos preços de uma cesta de bens e serviços consumidos pelas famílias. É a principal medida de inflação (IPCA no Brasil, IPC em Portugal).', e: 'IPCA de 4% no ano significa que o custo de vida subiu cerca de 4%.' },
        { c: 'Macroeconomia', t: 'Taxa básica de juros', d: 'Taxa definida pelo banco central que influencia todas as outras taxas da economia (crédito, aplicações). No Brasil é a Selic.', e: 'O banco central sobe os juros para combater a inflação.' },
        { c: 'Macroeconomia', t: 'Banco central (BC, BCE, Fed)', d: 'Instituição responsável pela política monetária. No Brasil é o Banco Central; na zona do euro, o BCE; nos EUA, o Federal Reserve (Fed). As decisões do Fed afetam os mercados do mundo todo.', e: 'Quando o Fed sobe os juros, as bolsas do mundo costumam reagir.' },
        { c: 'Macroeconomia', t: 'Política monetária', d: 'Ações do banco central para controlar a quantidade de dinheiro e os juros, influenciando inflação e crescimento.', e: 'Política monetária restritiva sobe os juros para combater a inflação.' },
        { c: 'Macroeconomia', t: 'Política fiscal', d: 'Decisões do governo sobre gastos públicos e impostos, que afetam a atividade econômica e o déficit e a dívida do Estado.', e: 'Aumentar o investimento público é uma medida fiscal expansionista.' },
        { c: 'Macroeconomia', t: 'Deflação', d: 'Queda geral e contínua dos preços. Pode ser ruim porque leva as pessoas a adiarem compras e aumenta o peso real das dívidas.', e: 'O Japão passou longos períodos de deflação.' },
        { c: 'Macroeconomia', t: 'Estagflação', d: 'Situação rara em que há estagnação (pouco crescimento ou recessão) junto com inflação alta.', e: 'A crise do petróleo dos anos 1970 gerou estagflação em vários países.' },
        { c: 'Macroeconomia', t: 'Recessão', d: 'Retração da atividade econômica por pelo menos dois trimestres seguidos (definição técnica comum): queda do PIB, do emprego e do investimento.', e: 'A pandemia de 2020 causou uma recessão global rápida e profunda.' },
        { c: 'Macroeconomia', t: 'Dívida pública', d: 'Total das obrigações do governo por empréstimos. Costuma ser medida como porcentagem do PIB.', e: 'Dívida de 100% do PIB: o país deve o equivalente a tudo o que produz em um ano.' },
        { c: 'Macroeconomia', t: 'Déficit público', d: 'Situação em que o governo gasta mais do que arrecada num período. O contrário é o superávit.', e: 'Déficit alto obriga o governo a se endividar mais.' },
        { c: 'Macroeconomia', t: 'Taxa de desemprego', d: 'Porcentagem da população ativa que está sem trabalho, mas disponível e procurando emprego.', e: 'Desemprego baixo costuma indicar uma economia saudável.' },
        { c: 'Macroeconomia', t: 'Euribor', d: 'Taxa média a que os bancos da zona do euro emprestam uns aos outros. Serve de referência para muitos financiamentos imobiliários na Europa.', e: 'A Euribor a 12 meses é muito usada nos financiamentos em Portugal.' },
        { c: 'Macroeconomia', t: 'Risco-país (spread soberano)', d: 'Diferença entre a taxa dos títulos de um país e a de um país considerado mais seguro. Mostra o risco que o mercado enxerga naquele país.', e: 'Quanto maior o risco-país, mais juros o governo precisa pagar para se financiar.' },
        { c: 'Macroeconomia', t: 'Quantitative easing (QE)', d: 'Política em que o banco central compra ativos em grande escala para injetar dinheiro na economia e baixar os juros de longo prazo.', e: 'O BCE usou QE depois da crise da dívida na Europa.' },
        { c: 'Macroeconomia', t: 'Ciclo econômico', d: 'Oscilações da atividade econômica entre períodos de expansão e de retração (recessão).', e: 'Investidores tentam adaptar a carteira às fases do ciclo.' },
        // ===== Finanças pessoais =====
        { c: 'Finanças pessoais', t: 'Educação financeira', d: 'Conhecimentos e habilidades para tomar boas decisões sobre poupança, investimento, crédito e uso do dinheiro.', e: 'Quanto mais cedo se aprende, melhor.' },
        { c: 'Finanças pessoais', t: 'Independência financeira', d: 'Quando os rendimentos passivos cobrem todas as despesas e trabalhar passa a ser opcional.', e: 'É o objetivo central do movimento FIRE.' },
        { c: 'Finanças pessoais', t: 'FIRE', d: 'Financial Independence, Retire Early: poupar e investir de forma agressiva para se aposentar muito cedo.', e: 'Muitos seguidores poupam 50% ou mais da renda.' },
        { c: 'Finanças pessoais', t: 'Renda passiva', d: 'Dinheiro que entra com pouco ou nenhum trabalho contínuo (dividendos, juros, aluguéis, royalties).', e: 'Dividendos de uma carteira de ações são renda passiva.' },
        { c: 'Finanças pessoais', t: 'Custo de oportunidade', d: 'O que você deixa de ganhar ao escolher uma opção em vez de outra.', e: 'Gastar 1.000 num celular é deixar de investir esse dinheiro.' },
        { c: 'Finanças pessoais', t: 'Endividamento', d: 'Situação de ter dívidas. O nível de endividamento precisa ser sustentável em relação à renda.', e: 'As parcelas dos empréstimos não deveriam passar de 30% a 40% da renda.' },
        { c: 'Finanças pessoais', t: 'Comprometimento de renda (taxa de esforço)', d: 'Porcentagem da renda mensal que vai para parcelas de crédito. Mostra se o endividamento é sustentável.', e: 'Comprometimento de 25% é considerado confortável.' },
        { c: 'Finanças pessoais', t: 'Score de crédito', d: 'Pontuação que avalia a chance de você pagar suas dívidas em dia, com base no seu histórico financeiro.', e: 'Um bom score ajuda a conseguir crédito com condições melhores.' },
        { c: 'Finanças pessoais', t: 'Orçamento 50/30/20', d: 'Regra prática: 50% da renda para necessidades, 30% para desejos e 20% para poupança e investimentos.', e: 'Ajuda a equilibrar o presente e o futuro.' },
        { c: 'Finanças pessoais', t: 'Pague-se primeiro', d: 'Princípio de poupar ou investir uma parte da renda assim que ela entra, antes de gastar o resto.', e: 'Transferir 15% do salário para os investimentos no dia do pagamento.' },
        { c: 'Finanças pessoais', t: 'Dívida boa vs. dívida ruim', d: 'Dívida boa financia algo que pode valorizar ou gerar renda (imóvel, estudo, negócio). Dívida ruim financia consumo que perde valor.', e: 'Financiamento de imóvel costuma ser visto como dívida boa; compras de lazer no cartão, como dívida ruim.' },
        { c: 'Finanças pessoais', t: 'Seguro', d: 'Contrato de transferência de risco: você paga um prêmio para receber uma indenização se acontecer um evento coberto (acidente, doença, roubo).', e: 'Seguro de saúde e de vida protegem o seu patrimônio de imprevistos.' },
        { c: 'Finanças pessoais', t: 'Testamento', d: 'Documento legal que define como os bens de uma pessoa serão repartidos depois da sua morte.', e: 'Fazer testamento evita conflitos na família e garante que a vontade seja respeitada.' },
        { c: 'Finanças pessoais', t: 'Planejamento sucessório', d: 'Conjunto de medidas (testamento, doações, seguros, holdings familiares) para transmitir o patrimônio de forma eficiente e com menor custo fiscal.', e: 'Deve ser feito em vida, com orientação especializada.' },
        { c: 'Finanças pessoais', t: 'Imposto sobre ganhos de capital', d: 'Tributo sobre o lucro na venda de ativos (ações, imóveis etc.). As regras, as alíquotas e as isenções variam de país para país e mudam com o tempo: confira a regra vigente onde você paga impostos.', e: 'Com uma alíquota de 15% (só um exemplo), um lucro de 2.000 geraria 300 de imposto.' },
        { c: 'Finanças pessoais', t: 'Imposto de renda (IR / IRS)', d: 'Imposto sobre os rendimentos anuais de pessoas físicas. No Brasil é o IR; em Portugal, o IRS. Costuma ser progressivo: quem ganha mais paga alíquota maior.', e: 'As faixas do imposto definem a alíquota de cada nível de renda.' },
        { c: 'Finanças pessoais', t: 'Benefício fiscal', d: 'Redução ou isenção de imposto dada pelo governo para incentivar certos comportamentos (poupança, previdência, doações).', e: 'Contribuições para previdência privada podem gerar benefício fiscal, dentro de limites.' },
        { c: 'Finanças pessoais', t: 'Inflação pessoal', d: 'Aumento do custo de vida específico de cada pessoa ou família, que pode ser diferente da inflação oficial conforme os hábitos de consumo.', e: 'Quem gasta muito com moradia e energia pode ter inflação pessoal acima da média.' },
        { c: 'Finanças pessoais', t: 'Custo de vida', d: 'Valor necessário para manter certo padrão de vida (moradia, alimentação, transporte, saúde, lazer) num determinado lugar.', e: 'O custo de vida numa capital costuma ser bem maior do que no interior.' },
        { c: 'Finanças pessoais', t: 'Aposentadoria', d: 'Fase da vida em que se deixa de trabalhar para viver de benefícios, poupança e investimentos acumulados.', e: 'Planejar a aposentadoria com décadas de antecedência aumenta muito a chance de aproveitá-la com tranquilidade.' },
        { c: 'Finanças pessoais', t: 'Previdência pública (INSS / Segurança Social)', d: 'Benefício pago pelo sistema público de aposentadorias e pensões (INSS no Brasil, Segurança Social em Portugal). Sozinho, raramente mantém o padrão de vida da época de trabalho.', e: 'Por isso muita gente complementa com previdência privada e investimentos.' },
        { c: 'Finanças pessoais', t: 'Capital humano', d: 'Conhecimentos, habilidades, experiência e saúde que determinam a sua capacidade de gerar renda.', e: 'Investir em formação é investir no capital humano.' },
        { c: 'Finanças pessoais', t: 'Mentalidade de escassez vs. abundância', d: 'A mentalidade de escassez se concentra no medo de faltar; a de abundância, em criar, investir e fazer os recursos crescerem.', e: 'Mudar de escassez para abundância muda as decisões financeiras.' }
    ];


    // ===== GLOSSÁRIO DE OPÇÕES (mesmo formato do Dicionário: termo, categoria, definição e exemplo) =====
    const GLOSSARIO_OPCOES = [
        // ----- Fundamentos -----
        { c: 'Fundamentos', t: 'Opção', d: 'Contrato que dá a um lado o direito, e ao outro a obrigação, de comprar ou vender um ativo a um preço fixado (Strike) até uma data (vencimento). Cada contrato nos EUA costuma cobrir 100 ações.', e: 'Um contrato de call da AAPL com strike $200 cobre 100 ações da AAPL.' },
        { c: 'Fundamentos', t: 'Call (Opção de Compra)', d: 'Contrato que dá ao comprador (Titular) o direito, mas não a obrigação, de comprar o ativo pelo preço fixado (Strike) até o vencimento. Quem vende (Lançador) assume a obrigação de entregar o ativo se for exercido, e recebe o Prêmio por isso.', e: 'Call com strike $50: o direito é comprar a $50, mesmo que a ação esteja a $60.' },
        { c: 'Fundamentos', t: 'Put (Opção de Venda)', d: 'Contrato que dá ao comprador o direito de vender o ativo pelo Strike até o vencimento. O vendedor assume a obrigação de comprar o ativo se for exercido.', e: 'Put com strike $50: o direito é vender a $50, mesmo que a ação tenha caído para $40.' },
        { c: 'Fundamentos', t: 'Strike (Preço de Exercício)', d: 'O preço fixado no contrato pelo qual o ativo pode ser comprado (Call) ou vendido (Put).', e: 'Call com strike $50: o direito é comprar a $50.' },
        { c: 'Fundamentos', t: 'Prêmio', d: 'Valor pago pelo comprador ao vendedor para adquirir o direito da opção.', e: 'Vendeu uma put e recebeu $1,20 por ação: num contrato de 100 ações, entram $120.' },
        { c: 'Fundamentos', t: 'Vencimento', d: 'Data limite após a qual o direito de exercício expira e a opção deixa de existir.', e: 'Uma opção com vencimento em 21/08 deixa de existir depois dessa data.' },
        { c: 'Fundamentos', t: 'Titular (Holder)', d: 'Quem compra a opção. Paga o prêmio e detém o direito.', e: 'Quem comprou a call é o titular: pode exercer o direito de comprar ao strike.' },
        { c: 'Fundamentos', t: 'Lançador (Writer)', d: 'Quem vende a opção. Recebe o prêmio e assume a obrigação.', e: 'Quem vendeu a put é o lançador: recebe o prêmio e, se for exercido, tem que comprar ao strike.' },
        // ----- Compra e venda -----
        { c: 'Compra e venda', t: 'Compra de Call', d: 'Usada quando se espera alta no preço do ativo. O risco é limitado ao prêmio pago; o ganho é, em tese, ilimitado.', e: 'Ação a $50. Você compra uma call com strike $50 e paga $2 de prêmio. Se a ação for a $60, a call vale $10 (lucro de $8 por ação). Se ficar abaixo de $50, você perde os $2.' },
        { c: 'Compra e venda', t: 'Venda de Call', d: 'Recebe o prêmio na hora. Se for descoberta (sem possuir o ativo), o risco é ilimitado; o ganho máximo é o prêmio recebido.', e: 'Você vende uma call com strike $55 sem ter as ações e recebe $1. Se a ação disparar para $70, a perda é de $15 − $1 = $14 por ação.' },
        { c: 'Compra e venda', t: 'Compra de Put', d: 'Usada quando se espera queda no preço, ou como proteção (hedge) de uma posição comprada no ativo. O risco é limitado ao prêmio pago.', e: 'Você tem ações a $50 e compra uma put com strike $45 por $1. Se a ação cair para $30, a put vale $15 e compensa boa parte da queda.' },
        { c: 'Compra e venda', t: 'Venda de Put', d: 'Recebe o prêmio na hora e assume a obrigação de comprar o ativo pelo Strike se for exercido. É comum entre quem não se importa de ser exercido e adquirir o ativo mais barato.', e: 'Você vende uma put com strike $50 e recebe $1,50. Se a ação terminar acima de $50, você fica com o prêmio. Se cair a $40, compra a $50 (custo efetivo de $48,50).' },
        // ----- Valor da opção -----
        { c: 'Valor da opção', t: 'ITM (In the Money / Dentro do Dinheiro)', d: 'Tem valor intrínseco. Numa Call, preço atual acima do Strike; numa Put, abaixo.', e: 'Ação a $60: call com strike $50 está ITM; put com strike $70 também está ITM.' },
        { c: 'Valor da opção', t: 'ATM (At the Money / No Dinheiro)', d: 'Preço do ativo igual ou muito próximo do Strike.', e: 'Ação a $60: call ou put com strike $60 estão ATM.' },
        { c: 'Valor da opção', t: 'OTM (Out of the Money / Fora do Dinheiro)', d: 'Sem valor intrínseco, só valor temporal. Numa Call, preço atual abaixo do Strike; numa Put, acima.', e: 'Ação a $60: call com strike $70 está OTM; put com strike $50 também está OTM.' },
        { c: 'Valor da opção', t: 'Valor Intrínseco', d: 'Diferença real entre o preço do ativo e o Strike, se a opção fosse exercida agora (só existe se estiver ITM).', e: 'Ação a $60 e call com strike $50: valor intrínseco = $10.' },
        { c: 'Valor da opção', t: 'Valor Temporal (Extrínseco)', d: 'Parte do prêmio ligada ao tempo restante até o vencimento e à chance de a opção se tornar lucrativa. Diminui até zero no vencimento.', e: 'A mesma call cotada a $12 tem $10 de valor intrínseco e $2 de valor temporal.' },
        { c: 'Valor da opção', t: 'Volatilidade Implícita', d: 'Estimativa da oscilação futura do ativo embutida no preço da opção. Quanto maior, mais caro tende a ser o prêmio.', e: 'Antes da divulgação de resultados de uma empresa, a volatilidade implícita costuma subir e os prêmios ficam mais caros.' },
        // ----- Estratégias -----
        { c: 'Estratégias', t: 'Venda coberta (covered call)', d: 'Vender uma call tendo já as ações. Recebe prêmio, mas limita o ganho se o preço subir acima do strike.', e: 'Você tem 100 ações a $50, vende uma call com strike $55 e recebe $1 por ação. Se a ação passar de $55, vende a $55 (mais o prêmio) e perde o resto da subida.' },
        { c: 'Estratégias', t: 'Put coberta por caixa (cash-secured put)', d: 'Vender uma put mantendo o dinheiro necessário para comprar as ações ao strike. Recebe prêmio e aceita comprar mais barato se for atribuído.', e: 'Você quer comprar a $50: vende uma put com strike $50, recebe $1 por ação e reserva $5.000. Se a ação cair abaixo de $50, compra a $50 (custo efetivo de $49).' },
        { c: 'Estratégias', t: 'Exercício e Atribuição', d: 'Exercício é o titular usar o direito. Atribuição é o vendedor ser chamado a cumprir a obrigação.', e: 'Quem comprou a call exerce o direito. Quem vendeu recebe a atribuição e tem que entregar as 100 ações ao preço do strike.' },
        { c: 'Estratégias', t: 'Rolagem', d: 'Fechar uma opção e abrir outra (outro strike e/ou vencimento), normalmente para ganhar tempo ou melhorar o preço. Veja Menu → Calculadoras → Rolagem.', e: 'Sua put vendida vence em breve: você a fecha e abre outra com vencimento 1 mês depois, recebendo mais prêmio.' },
        // ----- Gregas -----
        { c: 'Gregas', t: 'Delta', d: 'Quanto o prêmio varia, aproximadamente, para cada 1 de variação do ativo. Também serve de estimativa grosseira da probabilidade de terminar ITM.', e: 'Delta 0,30: se a ação sobe $1, o prêmio sobe cerca de $0,30, e há cerca de 30% de chance de terminar ITM.' },
        { c: 'Gregas', t: 'Theta', d: 'Perda de valor da opção a cada dia que passa. Favorece quem vende opções.', e: 'Theta de −0,05: a opção perde cerca de $0,05 por dia, tudo o resto igual.' }
    ];
    const GL_CATS = ['Fundamentos', 'Compra e venda', 'Valor da opção', 'Estratégias', 'Gregas'];
    let glCatAtual = 'Todos';

    function dicNorm(s) {
        return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    // Cartão no formato do modelo: termo (dourado) + categoria (verde) + definição + exemplo (barra azul)
    function dicCartao(x, classe) {
        return `<div class="${classe}"><div class="dic-topo"><span class="dic-t">${escHtml(x.t)}</span><span class="dic-tag">${escHtml(x.c)}</span></div>` +
            `<div class="dic-def">${escHtml(x.d)}</div>` +
            (x.e ? `<div class="dic-ex"><b>Exemplo:</b> ${escHtml(x.e)}</div>` : '') + `</div>`;
    }
    function dicChipsHtml(cats, atual, fn) {
        return ['Todos', ...cats].map(c =>
            `<button type="button" class="dic-chip${c === atual ? ' on' : ''}" onclick="${fn}('${c}')">${escHtml(c)}</button>`).join('');
    }
    function dicFiltrar(lista, cat, q) {
        return lista
            .filter(x => (cat === 'Todos' || x.c === cat) &&
                (!q || dicNorm(x.t).includes(q) || dicNorm(x.d).includes(q) || dicNorm(x.e || '').includes(q)))
            .sort((a, b) => a.t.localeCompare(b.t, 'pt-BR'));
    }
    function dicContagem(n) { return n + (n === 1 ? ' termo' : ' termos'); }

    // ===== DICIONÁRIO DO INVESTIDOR =====
    // Ordem das categorias nos botões de filtro
    const DIC_CATS = ['Básico', 'Investimento', 'Indicadores', 'Dividendos', 'Opções', 'Renda fixa', 'Risco', 'Mercados', 'Produtos', 'Macroeconomia', 'Finanças pessoais'];
    let dicCatAtual = 'Todos';

    function abrirDicionario() {
        abrirTela('telaDicionario');
        renderizarDicionario();
    }

    function dicEscolherCat(c) {
        dicCatAtual = c;
        renderizarDicionario();
    }

    function renderizarDicionario() {
        const caixa = document.getElementById('dicBusca');
        const q = dicNorm(caixa ? caixa.value.trim() : '');
        const lista = document.getElementById('dicLista');
        const chips = document.getElementById('dicCats');
        if (chips) chips.innerHTML = dicChipsHtml(DIC_CATS, dicCatAtual, 'dicEscolherCat');
        const achados = dicFiltrar(DICIONARIO, dicCatAtual, q);
        const n = document.getElementById('dicN');
        if (n) n.textContent = dicContagem(achados.length);
        if (!achados.length) { lista.innerHTML = '<div class="vazio-msg">Nenhum termo encontrado.</div>'; return; }
        lista.innerHTML = achados.map(x => dicCartao(x, 'dic-termo')).join('');
    }

    // ===== GLOSSÁRIO DE OPÇÕES (janela por cima do Dicionário) =====
    function glEscolherCat(c) {
        glCatAtual = c;
        renderizarGlossario();
    }

    function renderizarGlossario() {
        const caixa = document.getElementById('glBusca');
        const q = dicNorm(caixa ? caixa.value.trim() : '');
        const lista = document.getElementById('glLista');
        const chips = document.getElementById('glCats');
        if (!lista) return;
        if (chips) chips.innerHTML = dicChipsHtml(GL_CATS, glCatAtual, 'glEscolherCat');
        const achados = dicFiltrar(GLOSSARIO_OPCOES, glCatAtual, q);
        const n = document.getElementById('glN');
        if (n) n.textContent = dicContagem(achados.length);
        if (!achados.length) { lista.innerHTML = '<div class="vazio-msg">Nenhum termo encontrado.</div>'; return; }
        lista.innerHTML = achados.map(x => dicCartao(x, 'gl-termo')).join('');
    }
