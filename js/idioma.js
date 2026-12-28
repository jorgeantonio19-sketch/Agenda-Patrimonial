// idioma.js — Menu → Idioma. Português (Brasil) é o idioma original do app; as outras línguas
// são aplicadas por cima, traduzindo o texto na tela (frases de um dicionário) sem mexer nos dados.
// A escolha vale para o aparelho todo (não é por carteira) e fica em 'agenda_idioma'.
// Para acrescentar uma língua: criar IDIOMA_DICIONARIOS.xx = [[pt, xx], ...] e incluir em IDIOMAS.

const IDIOMAS = [
    { id: 'pt', bandeira: '🇧🇷', nome: 'Português (Brasil)' },
    { id: 'en', bandeira: '🇺🇸', nome: 'English' }
];

let idiomaAtual = 'pt';
try { const v = localStorage.getItem('agenda_idioma'); if (v && IDIOMAS.some(i => i.id === v)) idiomaAtual = v; } catch (e) { }

// Texto fixo sempre do mesmo jeito. Chaves sem distinção de maiúsculas; a tradução copia o estilo
// (TUDO MAIÚSCULO, Primeira Maiúscula ou minúscula) de quem foi encontrado.
// Também aceita expressões regulares: [/^Faltam (\d+) dias$/, 'In $1 days'].
const IDIOMA_DICIONARIOS = {};
IDIOMA_DICIONARIOS.en = [
    // ---- navegação e topo
    ['Controle de PM, Rolagens e Posições da Carteira', 'Average Price, Rolls and Portfolio Positions'],
    ['CLIQUE PARA DIGITAR SEU NOME', 'TAP TO TYPE YOUR NAME'],
    ['Novo movimento ou nova carteira', 'New entry or new portfolio'],
    ['Novo movimento', 'New entry'], ['Nova carteira', 'New portfolio'], ['Carteiras', 'Portfolios'],
    ['Trocar de carteira', 'Switch portfolio'], ['Estado da bolsa', 'Market status'],
    ['Carteira', 'Portfolio'], ['Histórico', 'History'], ['Watch', 'Watch'], ['Menu', 'Menu'],
    ['Copiar ou mover', 'Copy or move'], ['Voltar', 'Back'], ['Fechar', 'Close'], ['Recarregar', 'Reload'],
    ['Todos os direitos reservados', 'All rights reserved'],
    // ---- formulário de movimento
    ['Registrar Movimento', 'Add Entry'], ['Instrumento', 'Instrument'],
    ['AÇÃO', 'STOCK'], ['OPÇÃO', 'OPTION'], ['RENDA FIXA', 'FIXED INCOME'], ['RESERVA', 'CASH RESERVE'],
    ['Compra (Aloca Capital)', 'Buy (Allocates Capital)'], ['Venda/Rolagem (Recebe Prêmio)', 'Sell/Roll (Receives Premium)'],
    ['Compra (Titular)', 'Buy (Holder)'], ['Venda (Lançador)', 'Sell (Writer)'],
    ['Compra de Call', 'Buying a Call'], ['Venda de Call', 'Selling a Call'], ['Compra de Put', 'Buying a Put'], ['Venda de Put', 'Selling a Put'],
    ['Compra', 'Buy'], ['Venda', 'Sell'], ['Dividendos', 'Dividends'], ['Dividendo', 'Dividend'],
    ['Ativo (Ticker)', 'Asset (Ticker)'], ['Data Op.', 'Trade Date'], ['Moeda da Operação', 'Trade Currency'],
    ['Tipo Opção', 'Option Type'], ['Direção', 'Direction'], ['Qtd. Ações (Lote)', 'Shares (Lot)'],
    ['Preço Ref. Strike ($)', 'Strike Price ($)'], ['Valor Financeiro ($)', 'Total Amount ($)'],
    ['Prêmio por Ação ($)', 'Premium per Share ($)'], ['/ação', '/share'],
    ['Data do Exercício (Expiração)', 'Exercise Date (Expiration)'],
    ['Prêmio Pago/Recebido no Fechamento (opcional)', 'Premium Paid/Received on Close (optional)'],
    ['PM do Ativo na Data ($)', 'Average Price on the Date ($)'], ['Gravar na Agenda', 'Save to Agenda'],
    ['Preencher só se já fechou/recomprou esta opção', 'Fill in only if you already closed/bought back this option'],
    ['Qtd. Ações', 'Shares'], ['Preço da Cota ($)', 'Unit Price ($)'], ['Preço da Ação ($)', 'Share Price ($)'],
    ['Prêmio Recebido ($)', 'Premium Received ($)'], ['Prêmio Rec. / Ação ($)', 'Premium Rec. / Share ($)'],
    ['Prêmio Pago ($)', 'Premium Paid ($)'], ['Prêmio Pago / Ação ($)', 'Premium Paid / Share ($)'],
    ['Indique o valor do dividendo recebido.', 'Enter the dividend amount received.'],
    ['Modo de Edição Ativo', 'Edit Mode On'], ['Preço atual', 'Current price'], ['Prêmio no Fechamento', 'Premium on Close'],
    [/Faltam (\d+) dias para a expiração/, '$1 days left until expiration'], [/Falta 1 dia para a expiração/, '1 day left until expiration'],
    [/Expirada há (\d+) dia\(s\)/, 'Expired $1 day(s) ago'],
    ['Faltam', 'Left:'], ['para a expiração', 'until expiration'],
    ['Tem certeza que deseja excluir esta operação?', 'Are you sure you want to delete this trade?'],
    // ---- renda fixa / reserva
    ['Corretora ou banco', 'Broker or bank'], ['Capital investido', 'Capital invested'],
    ['Taxa Anual — APY (%)', 'Annual Rate — APY (%)'], ['Data de Início', 'Start Date'],
    ['Adicionar Renda Fixa', 'Add Fixed Income'], ['Cancelar edição', 'Cancel editing'],
    ['As posições registradas ficam no balão', 'Registered positions are in the'], ['da Carteira (toque nele para editar ou remover).', 'card of the Portfolio (tap it to edit or remove).'],
    ['Reserva para investir', 'Cash reserve to invest'],
    ['Uma linha por corretora ou banco. O balão da Carteira mostra a soma.', 'One line per broker or bank. The Portfolio card shows the total.'],
    ['Adicionar conta', 'Add account'], ['Nova posição', 'New position'], ['Nenhuma posição de Renda Fixa registrada ainda.', 'No Fixed Income positions yet.'],
    ['Preencha corretora, capital, taxa anual (APY) e data de início corretamente.', 'Fill in broker, capital, annual rate (APY) and start date correctly.'],
    ['Salvar alterações', 'Save changes'], ['Remover esta posição de Renda Fixa?', 'Remove this Fixed Income position?'],
    ['Juros acumulados', 'Accrued interest'], ['Capital', 'Capital'], ['Início', 'Start'],
    ['Editar', 'Edit'], ['Remover', 'Remove'], ['Renda Fixa', 'Fixed Income'], ['Reserva', 'Reserve'],
    ['Adicione em + → Novo movimento → Instrumento → Reserva', 'Add it in + → New entry → Instrument → Reserve'],
    ['da reserva?', 'from the reserve?'], ['Corretora', 'Broker'],
    // ---- gráfico e balões da carteira
    ['Distribuição da Carteira', 'Portfolio Allocation'], ['Distribuição da carteira', 'Portfolio allocation'],
    ['Qtd.', 'Qty'], ['Dinheiro', 'Money'], ['Classe', 'Class'], ['Var/Fixa', 'Var/Fixed'],
    ['Escolher o que aparece', 'Choose what is shown'], ['Classes no gráfico', 'Classes in the chart'],
    ['Escolha o que aparece no gráfico. Vale só para esta carteira', 'Choose what appears in the chart. Applies only to this portfolio'],
    ['Opções (prêmios recebidos)', 'Options (premiums received)'], ['Reserva (caixa)', 'Reserve (cash)'],
    ['Opções · Ganho Acumulado', 'Options · Accumulated Gain'], ['Opções · ganho acumulado', 'Options · accumulated gain'],
    ['Prêmios recebidos − recompras · só informativo, não entra no patrimônio', 'Premiums received − buybacks · informational only, not part of net worth'],
    ['Total alocado', 'Total allocated'], ['Ações + Renda Fixa · as opções e a reserva ficam de fora', 'Stocks + Fixed Income · options and reserve are not included'],
    ['Com a reserva', 'With the reserve'], ['A obter taxas de câmbio...', 'Getting exchange rates...'],
    ['Estatística Renda Fixa', 'Fixed Income Stats'], ['Mês Passado', 'Last Month'], ['Desde Sempre', 'All Time'],
    ['Capital Investido', 'Capital Invested'], ['Taxa Média (APY)', 'Average Rate (APY)'], ['Juro Diário Estimado', 'Estimated Daily Interest'],
    ['Renda Variável', 'Variable Income'], ['aguardando preços…', 'waiting for prices…'], ['Sem dados', 'No data'],
    ['Editar minha carteira', 'Edit my portfolio'], ['Ações', 'Stocks'], ['Opções', 'Options'], ['Caixa', 'Cash'],
    ['Cores desta carteira (Estilos)', 'Colors of this portfolio (Styles)'], ['Restaurar o padrão', 'Restore default'],
    ['Horário da bolsa', 'Market hours'], ['Voltar à ordem e aos balões padrão desta carteira?', 'Restore the default order and cards of this portfolio?'],
    ['Bolsa da tarja', 'Banner exchange'],
    ['Xangai (Shanghai SE)', 'Shanghai (SSE)'], ['Tóquio (Japan Exchange)', 'Tokyo (Japan Exchange)'], ['Euronext (Paris, Amsterdã, Lisboa…)', 'Euronext (Paris, Amsterdam, Lisbon…)'], ['Shenzhen (Shenzhen SE)', 'Shenzhen (SZSE)'], ['Toronto (TMX)', 'Toronto (TMX)'], ['Taiwan (TWSE)', 'Taiwan (TWSE)'], ['Índia (BSE/NSE)', 'India (BSE/NSE)'],
    ['intervalo de almoço', 'lunch break'], ['Intervalo de almoço', 'Lunch break'], ['hora de Xangai', 'Shanghai time'], ['hora de Tóquio', 'Tokyo time'], ['hora de Paris', 'Paris time'], ['em Lisboa', 'in Lisbon'], ['hora de Hong Kong', 'Hong Kong time'], ['hora de Toronto', 'Toronto time'], ['hora de Taipé', 'Taipei time'], ['hora da Índia', 'India time'],

    // ---- histórico
    ['Ativo', 'Asset'], ['Tipo', 'Type'], ['Todos', 'All'], ['TODOS', 'ALL'], ['FIIs', 'FIIs'], ['REITs', 'REITs'], ['ETFs', 'ETFs'],
    ['Capital Alocado', 'Capital Allocated'], ['Selecione Ativo', 'Select Asset'], ['Ações Detidas', 'Shares Held'],
    ['Preço Médio Real (PM)', 'Real Average Price (AP)'], ['Múltiplos Ativos', 'Multiple Assets'],
    ['Data', 'Date'], ['Inst.', 'Inst.'], ['Dir.', 'Dir.'], ['Strike', 'Strike'], ['Preço', 'Price'], ['Qtd', 'Qty'], ['Fluxo', 'Flow'],
    ['Acum.', 'Cum.'], ['PM Real', 'Real AP'], ['Expira', 'Expires'], ['CP', 'BUY'], ['VD', 'SELL'],
    ['Adicionar Ticker', 'Add Ticker'], ['Moeda de Exibição', 'Display Currency'],
    ['Converte os valores totais da Agenda com câmbio ao vivo. Não altera o que já está gravado.', 'Converts the Agenda totals using live exchange rates. It does not change what is already saved.'],
    [/Dividendos recebidos \((.*?)\)/, 'Dividends received ($1)'], [/(\d+) pagamento\(s\)/, '$1 payment(s)'], ['pagamento(s)', 'payment(s)'],
    ['Dividendos de', 'Dividends from'], ['Dividendos recebidos', 'Dividends received'],
    ['Ganho com opções', 'Options gain'], ['Abaixo do mercado', 'Below market'],
    ['Copiar', 'Copy'], ['Mover', 'Move'], ['Escolha uma carteira diferente.', 'Choose a different portfolio.'],
    ['Movida para', 'Moved to'], ['Copiada para', 'Copied to'], ['Já existe uma linha igual nessa carteira.', 'An identical row already exists in that portfolio.'],
    ['Mover esta linha para a outra carteira? Ela deixa de aparecer aqui.', 'Move this row to the other portfolio? It will no longer appear here.'],
    // ---- menu
    ['Conversor de Moedas', 'Currency Converter'], ['Aposentadoria e Renda Passiva', 'Retirement and Passive Income'], ['Conversor, aposentadoria, juros, strike, rolagem, payoff', 'Converter, retirement, interest, strike, roll, payoff'],
    ['Valor em', 'Amount in'], ['Convertido para', 'Converted to'], ['Ver as 50 moedas de uma vez', 'See all 50 currencies at once'], ['expressão incompleta', 'incomplete expression'],
    ['Cotações buscadas a cada 60 segundos enquanto esta tela está aberta. A fonte pode atualizar uma vez por dia; é referência, não valor de operação de câmbio.', 'Rates are fetched every 60 seconds while this screen is open. The source may update once a day; this is a reference, not an exchange trade price.'],
    ['Atualizado às', 'Updated at'], ['Buscando cotações…', 'Fetching rates…'], ['Sem cotações. Verifique a internet.', 'No rates. Check your internet.'],
    ['RENDA MENSAL QUE QUER', 'DESIRED MONTHLY INCOME'], ['PATRIMÔNIO ATUAL', 'CURRENT WEALTH'], ['TAXA AO ANO (%)', 'RATE PER YEAR (%)'], ['ANOS ATÉ SE APOSENTAR', 'YEARS UNTIL RETIREMENT'],
    ['Patrimônio necessário', 'Wealth needed'], ['Renda mensal projetada', 'Projected monthly income'], ['Aporte mensal necessário', 'Monthly contribution needed'], ['Com seu aporte atual, chega em', 'With your current contribution, you get there in'],
    ['Rendimento por mês', 'Yield per month'], ['Editar gráfico pizza', 'Edit pie chart'],
    ['Calculadoras', 'Calculators'], ['Juros, strike, rolagem, payoff', 'Interest, strike, roll, payoff'],
    ['Rendimentos', 'Income'], ['Dividendos recebidos', 'Dividends received'], ['Dicionário', 'Dictionary'], ['Aprenda a investir', 'Learn to invest'],
    ['Dados e Backups', 'Data and Backups'], ['Exportar, importar, imprimir', 'Export, import, print'],
    ['Suporte', 'Support'], ['Sobre, contato, FAQ', 'About, contact, FAQ'], ['Relatórios', 'Reports'], ['Evolução do patrimônio', 'Net worth growth'],
    ['Estilos', 'Styles'], ['Cores e temas do app', 'App colors and themes'], ['Livros e Cursos', 'Books and Courses'], ['Links de afiliados', 'Affiliate links'],
    ['Idioma', 'Language'], ['Português, English', 'Portuguese, English'], ['Escolha o idioma do app.', 'Choose the app language.'],
    ['Mais idiomas em breve.', 'More languages coming soon.'], ['em breve', 'coming soon'],
    ['Idioma alterado. Recarregando…', 'Language changed. Reloading…'],
    // ---- calculadoras
    ['Juros Compostos', 'Compound Interest'], ['Distância até o Strike', 'Distance to Strike'], ['Rolagem de Opções', 'Option Roll'],
    ['Simulador de Payoff', 'Payoff Simulator'], ['CAPITAL INICIAL', 'INITIAL CAPITAL'], ['APORTE MENSAL', 'MONTHLY DEPOSIT'],
    ['TAXA (%)', 'RATE (%)'], ['ao mês', 'per month'], ['ao ano', 'per year'], ['PRAZO', 'TERM'], ['meses', 'months'], ['anos', 'years'],
    ['valor final', 'final value'], ['investido', 'invested'], ['juros', 'interest'], ['Tabela ano a ano', 'Year-by-year table'],
    ['Período', 'Period'], ['Investido', 'Invested'], ['Juros', 'Interest'], ['Total', 'Total'],
    ['Aporte no fim de cada mês. Taxa anual tratada como efetiva (equivale a ((1+taxa)^(1/12) − 1) por mês). Valores na moeda de exibição, sem câmbio. Simulação: não considera impostos nem inflação.', 'Deposit at the end of each month. Annual rate treated as effective (equals ((1+rate)^(1/12) − 1) per month). Values in the display currency, no exchange rate. Simulation: ignores taxes and inflation.'],
    ['Calculadora de Distância (Strike)', 'Distance Calculator (Strike)'], ['PREÇO ATUAL', 'CURRENT PRICE'], ['STRIKE', 'STRIKE'],
    ['Calculadora de Rolagem', 'Roll Calculator'], ['CUSTO P/ FECHAR ATUAL ($)', 'COST TO CLOSE CURRENT ($)'],
    ['PRÊMIO DA NOVA VENDA ($)', 'NEW SALE PREMIUM ($)'], ['STRIKE NOVO ($)', 'NEW STRIKE ($)'], ['DIAS ATÉ NOVO VENC.', 'DAYS TO NEW EXPIRY'],
    ['Valores fora do limite (prazo até 100 anos, taxa de 0 a 1000%).', 'Values out of range (term up to 100 years, rate from 0 to 1000%).'],
    ['Carregar posição da Agenda', 'Load position from Agenda'], ['— escolher uma opção já registrada —', '— choose an option already registered —'],
    ['Prêmio da Opção (por ação)', 'Option Premium (per share)'], ['Preço do Ativo (hoje)', 'Asset Price (today)'],
    ['Quantidade de Ações', 'Number of Shares'], ['Classificação', 'Classification'], ['Ponto de Equilíbrio', 'Break-even'],
    ['Prêmio Total Pago', 'Total Premium Paid'], ['Resultado no Preço Atual', 'Result at Current Price'],
    ['Linha verde/vermelha = lucro/prejuízo no vencimento · tracejado ciano = preço atual · tracejado amarelo = strike', 'Green/red line = profit/loss at expiration · cyan dashes = current price · yellow dashes = strike'],
    // ---- rendimentos / relatório
    ['Imprimir histórico', 'Print history'], ['Imprimir', 'Print'], ['Por mês', 'By month'], ['Por ano', 'By year'], ['Por ativo', 'By asset'], ['Previsão', 'Forecast'],
    ['Total recebido', 'Total received'], ['Média por mês', 'Monthly average'],
    ['Soma os lançamentos 💰 Dividendo do Registro, convertidos para a moeda de exibição. A média conta todos os meses desde o primeiro dividendo, inclusive os sem pagamento.', 'Adds up the 💰 Dividend entries from the Log, converted to the display currency. The average counts every month since the first dividend, including months with no payment.'],
    ['Estimativa feita com o que você já recebeu: para cada mês, repete o valor por cota que o ativo pagou nesse mesmo mês nos últimos 12 meses, multiplicado pelas cotas que você tem hoje. Dividendos podem aumentar, diminuir ou deixar de ser pagos.', 'Estimate based on what you have already received: for each month, it repeats the amount per share the asset paid in that same month over the last 12 months, multiplied by the shares you hold today. Dividends may rise, fall or stop being paid.'],
    ['PRÓXIMOS DIVIDENDOS', 'UPCOMING DIVIDENDS'], ['só 1 pagamento registrado', 'only 1 payment recorded'],
    [/previsto há (\d+) dias? · já registrou\?/, 'expected $1 day(s) ago · already logged?'], [/em (\d+) dias/, 'in $1 days'],
    ['Sem dividendos registrados para imprimir.', 'No dividends recorded to print.'],
    ['Relatório de Patrimônio', 'Net Worth Report'], ['12 meses', '12 months'], ['Tudo', 'All'], ['vs Mercado', 'vs Market'],
    ['à frente', 'ahead of'], ['atrás', 'behind'], ['Não consegui o histórico do S&P 500.', 'Could not get the S&P 500 history.'],
    ['Não consegui o histórico do IBOV.', 'Could not get the IBOV history.'], ['Sem histórico de preços para:', 'No price history for:'],
    ['Alguns meses sem cotação para:', 'Some months without a quote for:'],
    // ---- loja
    ['Indicações de livros e cursos.', 'Book and course picks.'],
    ['O livro do autor do app é publicado por conta própria; nos demais links a Agenda Patrimonial pode receber comissão, sem custo extra para você. Nada aqui é recomendação de investimento.', 'The app author’s book is self-published; on the other links Agenda Patrimonial may earn a commission at no extra cost to you. Nothing here is investment advice.'],
    ['Livros', 'Books'], ['Cursos', 'Courses'], ['Clássico sobre investir com margem de segurança.', 'A classic on investing with a margin of safety.'],
    ['Nome do curso', 'Course name'], ['Senha de editor da loja:', 'Store editor password:'],
    ['O servidor ainda não está configurado (faltam as variáveis no Vercel).', 'The server is not set up yet (variables missing on Vercel).'],
    ['Sessão de editor expirou. Segure o título de novo.', 'Editor session expired. Hold the title again.'],
    ['Não consegui salvar. Confira o link (tem de começar por https://).', 'Could not save. Check the link (it must start with https://).'],
    ['Falta o título.', 'Title is missing.'], ['O link tem de começar por https://', 'The link must start with https://'],
    // ---- renomear ticker, copiar vários ativos, aviso de preço
    ['Renomear ativo', 'Rename asset'], ['Renomear', 'Rename'], ['Ignorar', 'Ignore'], ['Ativo atual', 'Current asset'], ['Novo nome (ticker)', 'New name (ticker)'],
    ['Renomear em todas as operações', 'Rename in all trades'], ['Digite o nome novo.', 'Type the new name.'],
    ['Nome inválido. Use letras, números, ponto ou hífen.', 'Invalid name. Use letters, numbers, dot or hyphen.'],
    ['Nome inválido. Use letras, números, ponto ou hífen (ex.: JEPQ.L).', 'Invalid name. Use letters, numbers, dot or hyphen (e.g. JEPQ.L).'],
    ['O nome novo é igual ao atual.', 'The new name is the same as the current one.'], ['Escolha o ativo que quer renomear.', 'Choose the asset to rename.'],
    ['Ainda não há operações no Histórico.', 'There are no trades in the History yet.'],
    ['Dica: ativos de outras bolsas levam sufixo na Yahoo:', 'Tip: assets on other exchanges take a suffix on Yahoo:'],
    ['Londres', 'London'], ['Alemanha', 'Germany'], ['Paris', 'Paris'], ['Amsterdã', 'Amsterdam'],
    ['Para desfazer, é só renomear de volta.', 'To undo, just rename it back.'],
    ['já existe aqui: as linhas serão unidas no mesmo ativo (o preço médio passa a juntar as duas).', 'already exists here: the rows will be merged into the same asset (the average price will combine both).'],
    ['📄 Só esta linha', '📄 This row only'], ['📦 Ativos inteiros', '📦 Whole assets'],
    ['Marque os ativos. Vão todas as operações de cada um: compras, vendas, dividendos e opções.', 'Tick the assets. All trades of each one go: buys, sells, dividends and options.'],
    ['Selecionar todos', 'Select all'], ['Limpar seleção', 'Clear selection'], ['Nenhum ativo marcado.', 'No asset ticked.'],
    ['Nada para copiar.', 'Nothing to copy.'],
    ['Copiar deixa as linhas aqui e cria iguais na outra carteira. Mover tira daqui.', 'Copy keeps the rows here and creates identical ones in the other portfolio. Move takes them out of here.'],
    [/(\d+) linhas movidas para /g, '$1 rows moved to '], [/(\d+) linhas copiadas para /g, '$1 rows copied to '],
    [/(\d+) linhas agora são /g, '$1 rows are now '], [/(\d+) linha agora é /g, '$1 row is now '],
    [/Mover (\d+) linhas para a outra carteira\? Elas deixam de aparecer aqui\./g, 'Move $1 rows to the other portfolio? They will no longer appear here.'],
    [/(\d+) de (\d+) linhas já existem nessa carteira\. (Copiar|Mover) mesmo assim \(cria linhas repetidas\)\?/g, '$1 of $2 rows already exist in that portfolio. $3 anyway (creates duplicate rows)?'],
    [/cota (\S+), mas sua última operação foi a (\S+)\./g, 'trades at $1, but your last trade was at $2.'],
    ['Pode ser outro ativo com o mesmo nome. Confira o código na Yahoo (o da bolsa de Londres, por exemplo, termina em .L).', 'It may be a different asset with the same name. Check the code on Yahoo (the London one, for example, ends in .L).'],
    ['linha será alterada', 'row will be changed'], ['linhas serão alteradas', 'rows will be changed'], ['linha de', 'row of'], ['linhas de', 'rows of'],
    ['linha', 'row'], ['linhas', 'rows'], ['compras/vendas', 'buys/sells'], ['Para qual carteira?', 'Which portfolio?'],
    ['deixa as linhas aqui e cria iguais na outra carteira.', 'keeps the rows here and creates identical ones in the other portfolio.'], ['tira daqui.', 'takes them out of here.'],
    // ---- dicionário / glossário
    ['Dicionário do Investidor', 'Investor Dictionary'], ['Glossário de Opções (guia completo)', 'Options Glossary (full guide)'], ['Glossário de Opções', 'Options Glossary'],
    ['Buscar termo (ex.: P/L, strike, yield)', 'Search term (e.g. P/E, strike, yield)'], ['Buscar termo (ex.: strike, delta, call)', 'Search term (e.g. strike, delta, call)'],
    ['CALL (Opção de Compra)', 'CALL (Buy Option)'], ['PUT (Opção de Venda)', 'PUT (Sell Option)'], ['Definição', 'Definition'],
    ['Contrato que dá ao comprador (Titular) o', 'A contract that gives the buyer (Holder) the'], 
    ['— mas não a obrigação — de comprar o ativo por um preço fixado (Strike) até o vencimento. Quem vende (Lançador) assume a', '— but not the obligation — to buy the asset at a fixed price (Strike) until expiration. The seller (Writer) takes on the'],
     ['de entregar o ativo se for exercido, recebendo o Prêmio por isso.', 'to deliver the asset if exercised, receiving the Premium for it.'],
    ['Usada quando se espera', 'Used when you expect a'], 
    ['no preço do ativo. Risco limitado ao prêmio pago; ganho potencialmente ilimitado.', 'in the asset price. Risk limited to the premium paid; potentially unlimited gain.'],
    ['Recebe o prêmio na hora. Se descoberta (sem possuir o ativo), o risco é ilimitado; o ganho máximo é o prêmio recebido.', 'You receive the premium right away. If uncovered (without owning the asset), risk is unlimited; the maximum gain is the premium received.'],
    ['Contrato que dá ao comprador o', 'A contract that gives the buyer the'],
    ['de vender o ativo pelo Strike até o vencimento. O vendedor assume a', 'to sell the asset at the Strike until expiration. The seller takes on the'],
    ['de comprar o ativo se for exercido.', 'to buy the asset if exercised.'], 
    ['no preço, ou como proteção (hedge) de uma posição comprada no ativo. Risco limitado ao prêmio pago.', 'in the price, or as protection (hedge) for a long position in the asset. Risk limited to the premium paid.'],
    ['Recebe o prêmio na hora, assumindo a obrigação de comprar o ativo pelo Strike se for exercido — comum pra quem não se importa de "ser exercido" e adquirir o ativo mais barato.', 'You receive the premium right away, taking on the obligation to buy the asset at the Strike if exercised — common for those who don\'t mind "being exercised" and acquiring the asset cheaper.'],
    ['Minidicionário', 'Mini Dictionary'], ['Strike (Preço de Exercício)', 'Strike (Exercise Price)'],
    ['O preço fixado no contrato pelo qual o ativo pode ser comprado (Call) ou vendido (Put).', 'The price fixed in the contract at which the asset can be bought (Call) or sold (Put).'],
    ['Prêmio', 'Premium'], ['Valor pago pelo comprador ao vendedor para adquirir o direito da opção.', 'Amount paid by the buyer to the seller to acquire the option right.'],
    ['Lançador (Writer)', 'Writer'],  ['a opção. Recebe o prêmio e assume a obrigação.', 'the option. Receives the premium and takes on the obligation.'],
    ['Titular (Holder)', 'Holder'],  ['a opção. Paga o prêmio e detém o direito.', 'the option. Pays the premium and holds the right.'],
    ['Vencimento', 'Expiration'], ['Data limite após a qual o direito de exercício expira e a opção deixa de existir.', 'Deadline after which the right to exercise expires and the option ceases to exist.'],
    ['ITM (In the Money / Dentro do Dinheiro)', 'ITM (In the Money)'], ['Tem valor intrínseco. Numa Call, preço atual acima do Strike; numa Put, abaixo.', 'Has intrinsic value. For a Call, current price above the Strike; for a Put, below.'],
    ['ATM (At the Money / No Dinheiro)', 'ATM (At the Money)'], ['Preço do ativo igual ou muito próximo do Strike.', 'Asset price equal or very close to the Strike.'],
    ['OTM (Out of the Money / Fora do Dinheiro)', 'OTM (Out of the Money)'], ['Sem valor intrínseco, só valor temporal. Numa Call, preço atual abaixo do Strike; numa Put, acima.', 'No intrinsic value, only time value. For a Call, current price below the Strike; for a Put, above.'],
    ['Valor Intrínseco', 'Intrinsic Value'], ['Diferença real entre o preço do ativo e o Strike, se a opção fosse exercida agora (só existe se ITM).', 'Real difference between the asset price and the Strike if the option were exercised now (exists only if ITM).'],
    ['Valor Temporal (Extrínseco)', 'Time Value (Extrinsic)'], ['Parte do prêmio ligada ao tempo restante até o vencimento e à chance de a opção se tornar lucrativa.', 'Part of the premium tied to the time left until expiration and the chance of the option becoming profitable.'],
    ['Volatilidade Implícita', 'Implied Volatility'], ['Estimativa da oscilação futura do ativo embutida no preço da opção — quanto maior, mais caro tende a ser o prêmio.', 'Estimate of the asset\'s future swings built into the option price — the higher it is, the more expensive the premium tends to be.'],
    ['=direito', 'right'], ['=obrigação', 'obligation'], ['=alta', 'rise'], ['=queda', 'fall'], ['=Quem', 'The one who'], ['=vende', 'sells'], ['=compra', 'buys'], ['=símbolo', 'symbol'],
    // ---- textos da tela Editar carteira / relatório / estilos / etc.
    ['Copiar ou mover para outra carteira', 'Copy or move to another portfolio'],
    ['Ligue ou desligue cada balão.', 'Turn each card on or off.'], ['Segure um balão e arraste', 'Hold a card and drag'],
    ['para mudar a ordem. Vale só para esta carteira', 'to change the order. Applies only to this portfolio'],
    ['Versão', 'Version'], ['estimativa pelo seu histórico', 'estimate based on your history'], ['Próximos dividendos', 'Upcoming dividends'],
    ['Ainda sem previsão:', 'No forecast yet:'], ['só 1 pagamento registrado', 'only 1 payment recorded'], [/\((\d+) pagamento/, '($1 payment'],
    ['Evolução do capital investido', 'Growth of invested capital'], ['Capital investido mês a mês', 'Capital invested month by month'],
    ['⚠ Esta versão mostra o', '⚠ This version shows the'], ['custo', 'cost'],
    ['(o que você colocou e o que rendeu), não o valor de mercado. Valores convertidos ao câmbio de hoje. A Renda Fixa entra com o capital no mês de início e os juros mês a mês (APY, juro composto diário). Retorno real contra índices vem numa próxima versão.', '(what you put in and what it earned), not the market value. Values converted at today\'s exchange rate. Fixed Income enters with its capital in the start month and interest month by month (APY, daily compounding). Real return against indexes comes in a future version.'],
    ['Arraste cada barra para escolher a tonalidade. ⚪ = sem cor (cinza).', 'Drag each bar to choose the shade. ⚪ = no color (gray).'],
    ['Fundo', 'Background'], ['Cartões', 'Cards'], ['Botões', 'Buttons'], ['Destaque', 'Highlight'], ['Escuro', 'Dark'], ['Claro', 'Light'], ['Padrão', 'Default'],
    ['Clássico', 'Classic'], ['Índigo', 'Indigo'], ['Cor neutra (sem tonalidade)', 'Neutral color (no shade)'], ['Ocultar', 'Hide'],
    ['Tudo fica salvo neste aparelho. O Clássico não pode ser apagado. Só as cores mudam; o desenho das telas é o mesmo.', 'Everything is saved on this device. Classic cannot be deleted. Only the colors change; the screen design is the same.'],
    ['Restaurar estilos apagados', 'Restore deleted styles'], ['Salvar paleta', 'Save palette'], ['Minhas paletas', 'My palettes'], ['Personalizado', 'Custom'],
    [/\bseg(?= \d)/, 'Mon'], [/\bter(?= \d)/, 'Tue'], [/\bqua(?= \d)/, 'Wed'], [/\bqui(?= \d)/, 'Thu'], [/\bsex(?= \d)/, 'Fri'],
    ['/cota', '/share'], [/(\d+) contas?\b/, '$1 account(s)'], ['Aportes', 'Deposits'], ['Rendim. ÷ capital', 'Income ÷ capital'],
    ['Branca Gelo', 'Ice White'], ['Branca', 'White'], ['Preto', 'Black'], ['Ouro Executivo', 'Executive Gold'], ['Premium Verde', 'Premium Green'],
    ['Efeito vidro e neon: desligado', 'Glass and neon effect: off'], ['Efeito vidro e neon: ligado', 'Glass and neon effect: on'],
    ['Neon Azul (vidro)', 'Blue Neon (glass)'], ['Neon Roxo (vidro)', 'Purple Neon (glass)'], ['Neon Verde (vidro)', 'Green Neon (glass)'],
    ['Personalizada', 'Custom'], ['Banco', 'Bank'], ['Ligar:', 'Call:'], ['Fundo', 'Background'],
    ['Janeiro', 'January'], ['Fevereiro', 'February'], ['Março', 'March'], ['Abril', 'April'], ['Maio', 'May'], ['Junho', 'June'], ['Julho', 'July'],
    ['Agosto', 'August'], ['Setembro', 'September'], ['Outubro', 'October'], ['Novembro', 'November'], ['Dezembro', 'December'],
    ['segunda', 'Monday'], ['terça', 'Tuesday'], ['quarta', 'Wednesday'], ['quinta', 'Thursday'], ['sexta', 'Friday'], ['sábado', 'Saturday'], ['domingo', 'Sunday'],
    // ---- dados e backups
    ['Cópia de segurança', 'Backup'], ['Seus dados ficam só neste aparelho. Exporte de vez em quando para não os perder.', 'Your data stays only on this device. Export now and then so you don\'t lose it.'],
    ['Exportar', 'Export'], ['Importar', 'Import'], ['CSV/Excel', 'CSV/Excel'],
    ['Código de Segurança Gerado:', 'Generated Security Code:'], ['Copiar Código', 'Copy Code'], ['Zona de cuidado', 'Careful zone'],
    ['Restaurar Emergência', 'Emergency Restore'], ['Limpar Tudo (apaga o histórico)', 'Clear Everything (erases history)'],
    ['Não existem dados para exportar.', 'There is no data to export.'], ['Prêmio Fechamento ($)', 'Closing Premium ($)'], ['Data Exercício', 'Exercise Date'],
    ['Código copiado!', 'Code copied!'],
    ['Backup antigo detectado (só o Registro — sem Renda Fixa/Watchlist/Reserva). O histórico atual será substituído. Continuar?', 'Old backup detected (Log only — no Fixed Income/Watchlist/Reserve). The current history will be replaced. Continue?'],
    ['Backup restaurado com sucesso!', 'Backup restored successfully!'],
    ['Ao importar, TODOS os dados atuais (Registro, Renda Fixa, Watchlist, Reserva, Nome) serão substituídos pelo backup. Continuar?', 'When importing, ALL current data (Log, Fixed Income, Watchlist, Reserve, Name) will be replaced by the backup. Continue?'],
    ['Backup completo restaurado com sucesso!', 'Full backup restored successfully!'], ['Arquivo inválido.', 'Invalid file.'],
    ['Sem dados para imprimir.', 'No data to print.'], ['Tem certeza que deseja apagar todo o histórico?', 'Are you sure you want to erase the entire history?'],
    [', confirma a eliminação definitiva?', ', do you confirm the permanent deletion?'], ['Dados limpos. Backup de emergência preservado.', 'Data cleared. Emergency backup kept.'],
    ['Nenhum backup automático encontrado.', 'No automatic backup found.'], ['Backup automático vazio.', 'Automatic backup is empty.'],
    [/Encontramos (\d+) operações em backup\. Restaurar\?/, 'Found $1 trades in backup. Restore?'], ['Histórico recuperado da Caixa Negra!', 'History recovered from the Black Box!'],
    // ---- carteiras
    ['Escreva um nome para a carteira.', 'Type a name for the portfolio.'], ['Já existe uma carteira com esse nome.', 'A portfolio with that name already exists.'],
    ['Nome da nova carteira (ex.: Filhos, Reforma, Trading):', 'Name of the new portfolio (e.g. Kids, Retirement, Trading):'], ['Novo nome da carteira:', 'New portfolio name:'],
    ['Escreva um nome.', 'Type a name.'], ['A carteira Principal não pode ser apagada (só renomeada).', 'The Main portfolio cannot be deleted (only renamed).'],
    ['Isto não pode ser desfeito. Dica: exporte um backup antes.', 'This cannot be undone. Tip: export a backup first.'],
    ['Este arquivo não é um backup de "todas as carteiras".', 'This file is not an "all portfolios" backup.'],
    [/(\d+) carteira\(s\) importada\(s\) como novas\. As que já existiam não foram alteradas\./, '$1 portfolio(s) imported as new. Existing ones were not changed.'],
    ['Principal', 'Main'],
    // ---- estilos
    ['O visual original do app', 'The original look of the app'], ['Escuro profundo com vidro e teal', 'Deep dark with glass and teal'],
    ['Azul-marinho com dourado champanhe', 'Navy blue with champagne gold'], ['Azul-noite com brilho azul elétrico', 'Midnight blue with electric blue glow'],
    ['Roxo e azul translúcido', 'Translucent purple and blue'], ['Preto-esverdeado com verde vivo', 'Greenish black with vivid green'],
    ['Verde de nota de dólar com dourado', 'Dollar-bill green with gold'], ['Preto puro (ótimo em tela OLED)', 'Pure black (great on OLED screens)'],
    ['Branco azulado suave, mais confortável', 'Soft bluish white, more comfortable'], ['Roxo profundo com lilás e magenta', 'Deep purple with lilac and magenta'],
    ['Vidro escuro com brilho ciano e azul', 'Dark glass with cyan and blue glow'], ['Roxo translúcido com brilho magenta', 'Translucent purple with magenta glow'],
    ['Preto-esmeralda com brilho verde vivo', 'Emerald black with vivid green glow'], ['Você escolhe a tonalidade de cada cor', 'You choose the shade of each color'],
    ['paletas salvas. Apague uma para salvar outra.', 'saved palettes. Delete one to save another.'], ['Máximo de', 'Maximum of'],
    ['Nome da sua paleta:', 'Name of your palette:'], ['Dá para trazer de volta em "Restaurar estilos apagados".', 'You can bring it back with "Restore deleted styles".'],
    // ---- bolsas e atualização
    ['09:30–16:00 hora de Nova Iorque', '09:30–16:00 New York time'], ['10:00–17:55 (16:55 no horário de verão dos EUA), hora de Brasília', '10:00–17:55 (16:55 during US daylight saving time), Brasília time'],
    ['08:00–16:30 hora de Londres', '08:00–16:30 London time'], ['09:00–17:30 hora de Frankfurt', '09:00–17:30 Frankfurt time'],
    ['Leilão de fechamento', 'Closing auction'], ['Encerrada · pregão abre', 'Closed · market opens'], ['Encerrada', 'Closed'], ['Aberta', 'Open'],
    ['pregão abre segunda', 'market opens Monday'], ['pregão abre seg', 'market opens Mon'], ['pregão abre em', 'market opens in'], ['pregão abre', 'market opens'],
    ['fecha em', 'closes in'], ['muda em', 'changes in'], ['estim.', 'est.'], ['EUA', 'USA'], ['Brasil', 'Brazil'], ['Londres', 'London'], ['Frankfurt', 'Frankfurt'],
    ['Puxe para atualizar', 'Pull to refresh'], ['puxar para atualizar', 'pull to refresh'], ['Solte para atualizar', 'Release to refresh'], ['Atualizado às', 'Updated at'],
    [/Atualizando…?/, 'Updating…'],
    ['≈ €?? (câmbio EUR indisponível agora)', '≈ €?? (EUR rate unavailable now)'], ['≈ R$?? (câmbio BRL indisponível agora)', '≈ R$?? (BRL rate unavailable now)'],
    ['Câmbio ao vivo', 'Live exchange rate'], ['Não foi possível obter as taxas de câmbio agora — tentando de novo no próximo minuto.', 'Could not get exchange rates now — trying again in the next minute.'],
    ['Algum preço usou o último valor conhecido', 'Some price used the last known value'],
    // ---- ativo (detalhe)
    ['Valor de mercado', 'Market cap'], ['Lucro por ação', 'Earnings per share'], ['Preço / Val. patrimonial', 'Price / Book value'], ['Margem líquida', 'Net margin'],
    ['Dívida / Patrimônio', 'Debt / Equity'], ['Ações em circulação', 'Shares outstanding'], ['Próximos resultados', 'Next earnings'],
    ['Preço médio real (PM)', 'Real average price (AP)'], ['Preço atual vs PM', 'Current price vs AP'],
    ['Não consegui carregar os detalhes agora.', 'Could not load the details right now.'], ['sem conexão', 'no connection'], ['Tentar de novo', 'Try again'],
    ['Sem dados de gráfico para este período', 'No chart data for this period'],
    [/Não encontrei cotação para “(.*?)” na Yahoo, por isso não calculei o valor atual nem o resultado\. Ativos fora dos EUA e da B3 precisam do sufixo da bolsa no ticker \(ex\.: VHYL\.L = Londres, \.DE = Frankfurt, \.MI = Milão\)\. Edite o ticker no Histórico\./, 'I found no quote for “$1” on Yahoo, so I did not calculate the current value or the result. Assets outside the US and B3 need the exchange suffix in the ticker (e.g. VHYL.L = London, .DE = Frankfurt, .MI = Milan). Edit the ticker in History.'],
    ['Resultado = valor atual − capital alocado (o capital já desconta os prêmios de opções). Cálculo feito com seus registros.', 'Result = current value − capital allocated (capital already discounts option premiums). Calculated from your records.'],
    ['Esse ticker já está na watchlist.', 'That ticker is already on the watchlist.'], ['Limite de 20 tickers na watchlist (para não sobrecarregar as cotações).', 'Limit of 20 tickers on the watchlist (to avoid overloading quotes).'],
    // ---- suporte / privacidade / termos
    ['Suporte e Informações', 'Support and Information'], ['Sobre o aplicativo', 'About the app'],
    ['é um caderno digital do investidor: registra compras, vendas, opções, dividendos e renda fixa, calcula preço médio, mostra a carteira, a Watchlist e algumas calculadoras.', 'is an investor\'s digital notebook: it records purchases, sales, options, dividends and fixed income, calculates average price, and shows the portfolio, the Watchlist and a few calculators.'],
    ['Para quem foi desenvolvido', 'Who it was built for'],
    ['Para quem acompanha a própria carteira (ações, FIIs, REITs, ETFs e opções) e quer controle simples, sem criar conta e sem enviar seus dados para ninguém.', 'For people who track their own portfolio (stocks, FIIs, REITs, ETFs and options) and want simple control, without creating an account and without sending their data to anyone.'],
    ['Objetivo', 'Purpose'], ['Ser o lugar único onde o investidor vê o que tem, o que ganhou e o que aprendeu: operações, rendimentos, ferramentas de cálculo e educação financeira.', 'To be the single place where the investor sees what they own, what they earned and what they learned: trades, income, calculation tools and financial education.'],
    ['Contato', 'Contact'], ['Perguntas frequentes', 'Frequently asked questions'],
    ['Onde ficam salvos os meus dados?', 'Where is my data saved?'],
    ['Só no seu aparelho, no armazenamento do navegador/app. Não há conta nem banco de dados na nuvem. Por isso faça backup (Histórico → Exportar) de vez em quando: se apagar os dados do site no iPhone, os registros desaparecem.', 'Only on your device, in the browser/app storage. There is no account or cloud database. So make a backup (History → Export) now and then: if you clear the site data on the iPhone, the records disappear.'],
    ['Como atualizo os preços?', 'How do I update prices?'],
    ['Puxe qualquer tela para baixo, estando no topo. O app atualiza câmbio, cotações, Watchlist e Renda Fixa. Os preços também se atualizam sozinhos de minuto a minuto.', 'Pull any screen down while at the top. The app updates exchange rates, quotes, Watchlist and Fixed Income. Prices also refresh on their own every minute.'],
    ['Por que o preço pode estar atrasado?', 'Why can the price be delayed?'],
    ['As cotações vêm da Yahoo Finance, que não é fonte oficial e pode ter atraso (e, em alguns ativos, falhas). Confirme na sua corretora antes de decidir.', 'Quotes come from Yahoo Finance, which is not an official source and can be delayed (and, for some assets, have gaps). Confirm with your broker before deciding.'],
    ['Como lanço um FII, REIT ou ETF?', 'How do I enter a FII, REIT or ETF?'],
    ['Botão + → Instrumento → escolha FII, REIT ou ETF. A quantidade aceita casas decimais. Para ativos da B3 use o sufixo .SA no ticker (ex.: XPLG11.SA) e a moeda R$ BRL.', 'Button + → Instrument → choose FII, REIT or ETF. Quantity accepts decimals. For B3 assets use the .SA suffix in the ticker (e.g. XPLG11.SA) and the R$ BRL currency.'],
    ['Como registro um dividendo?', 'How do I record a dividend?'],
    ['Botão + → escolha o instrumento → botão 💰 Dividendo → ticker, data e valor recebido. O dividendo não altera cotas nem preço médio. Veja o total em Menu → Rendimentos.', 'Button + → choose the instrument → 💰 Dividend button → ticker, date and amount received. A dividend does not change shares or average price. See the total in Menu → Income.'],
    ['As calculadoras são recomendação de investimento?', 'Are the calculators investment advice?'],
    ['Não. São simulações com os números que você digita (sem impostos nem inflação). Servem para estudar cenários.', 'No. They are simulations using the numbers you type (no taxes or inflation). They are for studying scenarios.'],
    ['Política de privacidade', 'Privacy policy'], ['Seus registros ficam no seu aparelho.', 'Your records stay on your device.'],
    ['Operações, Watchlist, Renda Fixa e preferências são salvos localmente. O app não tem conta de usuário e não salva sua carteira em nenhum servidor.', 'Trades, Watchlist, Fixed Income and preferences are saved locally. The app has no user account and does not save your portfolio on any server.'],
    ['O que sai do aparelho:', 'What leaves the device:'], 
    ['para mostrar cotações, o app envia apenas o', 'to show quotes, the app sends only the'],
    ['dos ativos (ex.: AAPL) ao servidor do próprio app (Vercel), que consulta a Yahoo Finance. Se isso falhar, tenta serviços públicos de proxy (corsproxy.io, allorigins), que podem ver o símbolo consultado e seu endereço IP. As imagens das notícias vêm dos servidores da Yahoo. Não são enviadas quantidades, preços de compra nem valores da sua carteira.', 'of the assets (e.g. AAPL) to the app\'s own server (Vercel), which queries Yahoo Finance. If that fails, it tries public proxy services (corsproxy.io, allorigins), which can see the symbol queried and your IP address. News images come from Yahoo\'s servers. Quantities, purchase prices and portfolio values are not sent.'],
    ['O app não tem publicidade nem ferramentas de análise de comportamento. Se no futuro existirem links de afiliados, serão identificados como tal.', 'The app has no advertising or behavior-analytics tools. If affiliate links exist in the future, they will be identified as such.'],
    ['Apagar tudo:', 'Delete everything:'],
    ['limpe os dados do site nas configurações do navegador (no iPhone: Ajustes → Safari → Avançado → Dados de Sites). Faça backup antes se quiser salvar os registros.', 'clear the site data in the browser settings (on iPhone: Settings → Safari → Advanced → Website Data). Make a backup first if you want to keep the records.'],
    ['Última atualização: 20/12/2026.', 'Last updated: 12/20/2026.'], ['Termos de uso', 'Terms of use'],
    ['1. A Agenda Patrimonial é uma ferramenta de', '1. Agenda Patrimonial is a'], ['registro e informação', 'record-keeping and information tool'],
    ['. Não é aconselhamento financeiro, jurídico ou fiscal, nem recomendação de compra ou venda.', '. It is not financial, legal or tax advice, nor a recommendation to buy or sell.'],
    ['2. Cotações, indicadores, dividendos e notícias vêm de terceiros e podem ter atraso, erros ou lacunas. Confirme na fonte oficial antes de decidir.', '2. Quotes, indicators, dividends and news come from third parties and may be delayed, wrong or incomplete. Confirm with the official source before deciding.'],
    ['3. Cálculos e simulações dependem dos dados inseridos e não consideram impostos, taxas nem inflação, salvo indicação em contrário.', '3. Calculations and simulations depend on the data entered and do not consider taxes, fees or inflation, unless stated otherwise.'],
    ['4. O app é fornecido “como está”, sem garantias. Investir envolve risco de perda; as decisões e os resultados são da sua responsabilidade.', '4. The app is provided “as is”, without warranties. Investing involves risk of loss; decisions and results are your responsibility.'],
    ['5. Mantenha cópias de segurança (Exportar): os dados vivem só no seu aparelho. As funcionalidades podem mudar ao longo do tempo.', '5. Keep backups (Export): your data lives only on your device. Features may change over time.'],
    ['Olá! Agenda Patrimonial', 'Hello! Agenda Patrimonial'], ['Dúvidas, erros ou sugestões:', 'Questions, bugs or suggestions:'], ['O contato será divulgado em breve.', 'The contact will be announced soon.'],
    // ---- diversos
    ['Todos', 'All'], ['Cancelar', 'Cancel'], ['Salvar', 'Save'], ['Excluir', 'Delete'], ['Apagar', 'Delete'], ['Sim', 'Yes'], ['Não', 'No'],
    ['Buscar', 'Search'], ['Ex:', 'E.g.:'], ['EX:', 'E.G.:'], ['Imprimir', 'Print'],
    [/(\d+) dias?/, '$1 day(s)'], ['Hoje', 'Today'], ['Ontem', 'Yesterday'],
    ['Jan', 'Jan'], ['Fev', 'Feb'], ['Abr', 'Apr'], ['Mai', 'May'], ['Ago', 'Aug'], ['Set', 'Sep'], ['Out', 'Oct'], ['Dez', 'Dec'],
    ['Alterar nome', 'Change name'], ['Seu nome:', 'Your name:'],
    ['Agenda Patrimonial - Jorge Costa', 'Agenda Patrimonial - Jorge Costa']
];

// ---------------------------------------------------------------------------------------------
let _idiomaRegex = null, _idiomaMapa = null, _idiomaRegras = [];
const _idiomaExato = new Map();   // palavras que só valem se forem o texto inteiro do nó (entradas '=palavra')
function _idiomaEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function _idiomaPrepara() {
    const dic = IDIOMA_DICIONARIOS[idiomaAtual];
    if (!dic) return false;
    _idiomaMapa = new Map(); _idiomaRegras = [];
    const chaves = [];
    dic.forEach(par => {
        if (typeof par[0] === 'string' && par[0].charAt(0) === '=') { _idiomaExato.set(par[0].slice(1), par[1]); return; }
        if (par[0] instanceof RegExp) { _idiomaRegras.push([new RegExp(par[0].source, 'gi'), par[1]]); return; }
        const k = par[0].toLowerCase();
        if (!_idiomaMapa.has(k)) { _idiomaMapa.set(k, par[1]); chaves.push(par[0]); }
    });
    chaves.sort((a, b) => b.length - a.length);
    const L = 'A-Za-zÀ-ÿ0-9';
    _idiomaRegex = new RegExp(chaves.map(k => {
        const e = _idiomaEsc(k);
        const ini = /^[A-Za-zÀ-ÿ0-9]/.test(k) ? '(?<![' + L + '])' : '';
        const fim = /[A-Za-zÀ-ÿ0-9]$/.test(k) ? '(?![' + L + '])' : '';
        return ini + e + fim;
    }).join('|'), 'gi');
    return true;
}
function _idiomaEstilo(achado, trad) {
    const letras = achado.replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (letras.length > 1 && letras === letras.toUpperCase()) return trad.toUpperCase();
    if (trad.length > 1 && /[A-Z]/.test(trad) && trad === trad.toUpperCase() && !/\d/.test(trad) && trad.length > 3) {   // tradução toda em maiúsculas (ex.: STOCK) achada em texto normal
        const low = trad.toLowerCase();
        return letras[0] === letras[0].toLowerCase() ? low : low.charAt(0).toUpperCase() + low.slice(1);
    }
    if (letras && letras[0] === letras[0].toLowerCase() && letras[0] !== letras[0].toUpperCase()) return trad.charAt(0).toLowerCase() + trad.slice(1);
    return trad;
}
const _idiomaCache = new Map();
function traduzir(txt) {
    if (idiomaAtual === 'pt' || !_idiomaRegex || !txt) return txt;
    if (_idiomaCache.has(txt)) return _idiomaCache.get(txt);
    let r = txt;
    const ex = _idiomaExato.get(txt.trim());
    if (ex !== undefined) r = txt.replace(txt.trim(), _idiomaEstilo(txt.trim(), ex));
    else if (/[A-Za-zÀ-ÿ]{2}/.test(txt)) {
        _idiomaRegras.forEach(([re, t]) => { re.lastIndex = 0; r = r.replace(re, t); });
        _idiomaRegex.lastIndex = 0;
        r = r.replace(_idiomaRegex, m => { const t = _idiomaMapa.get(m.toLowerCase()); return t === undefined ? m : _idiomaEstilo(m, t); });
    }
    if (_idiomaCache.size > 4000) _idiomaCache.clear();
    _idiomaCache.set(txt, r);
    return r;
}

const _idiomaEscrito = new WeakMap();   // o que EU escrevi em cada nó/atributo (para nunca traduzir duas vezes)
const _IDIOMA_ATRIBUTOS = ['placeholder', 'title', 'aria-label', 'alt'];
const _IDIOMA_IGNORAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, NOSCRIPT: 1 };
function _idiomaNo(no) {
    if (!no) return;
    if (no.nodeType === 3) {
        const pai = no.parentNode;
        if (pai && (_IDIOMA_IGNORAR[pai.nodeName] || (pai.closest && pai.closest('[data-sem-traducao]')))) return;
        const v = no.nodeValue;
        if (_idiomaEscrito.get(no) === v) return;
        const t = traduzir(v);
        if (t !== v) { no.nodeValue = t; _idiomaEscrito.set(no, t); }
        return;
    }
    if (no.nodeType !== 1 || _IDIOMA_IGNORAR[no.nodeName]) return;
    if (no.closest && no.closest('[data-sem-traducao]')) return;
    _IDIOMA_ATRIBUTOS.forEach(a => _idiomaAttr(no, a));
    for (let f = no.firstChild; f; f = f.nextSibling) _idiomaNo(f);
}

function _idiomaAttr(el, a) {
    if (!el.hasAttribute(a)) return;
    const v = el.getAttribute(a), mem = _idiomaEscrito.get(el) || {};
    if (mem[a] === v) return;
    const t = traduzir(v);
    if (t !== v) { el.setAttribute(a, t); mem[a] = t; _idiomaEscrito.set(el, mem); }
}
function aplicarIdioma() {
    if (idiomaAtual === 'pt') return;
    if (!_idiomaPrepara()) return;
    document.documentElement.lang = idiomaAtual;
    document.title = traduzir(document.title);
    document.querySelectorAll('[data-so-en]').forEach(e => { e.hidden = false; });
    _idiomaNo(document.body);
    new MutationObserver(muts => {
        muts.forEach(m => {
            if (m.type === 'characterData') _idiomaNo(m.target);
            else if (m.type === 'attributes') _idiomaAttr(m.target, m.attributeName);
            else m.addedNodes.forEach(_idiomaNo);
        });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: _IDIOMA_ATRIBUTOS });
}

// Mensagens de alert/confirm/prompt e textos desenhados no canvas (pizza, gráficos) também são traduzidos
if (idiomaAtual !== 'pt') {
    _idiomaPrepara();
    ['alert', 'confirm', 'prompt'].forEach(fn => {
        const orig = window[fn].bind(window);
        window[fn] = function (msg, def) { return fn === 'prompt' ? orig(traduzir(String(msg)), def) : orig(traduzir(String(msg))); };
    });
    const ft = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { return ft.call(this, typeof t === 'string' ? traduzir(t) : t, ...r); };
    document.addEventListener('DOMContentLoaded', aplicarIdioma);
}

// ---------------------------------------------------------------------------------------------
function abrirIdioma() { renderizarIdioma(); abrirTela('telaIdioma'); }
function renderizarIdioma() {
    const c = document.getElementById('idiomaCorpo'); if (!c) return;
    c.innerHTML = IDIOMAS.map(i => `<button type="button" data-sem-traducao class="idioma-op${i.id === idiomaAtual ? ' on' : ''}" onclick="escolherIdioma('${i.id}')"><span class="idioma-flag">${i.bandeira}</span><b>${i.nome}</b><span class="idioma-ck">${i.id === idiomaAtual ? '✓' : ''}</span></button>`).join('')
        + '<p class="cart-nota">Mais idiomas em breve.</p>';
}
function escolherIdioma(id) {
    if (id === idiomaAtual) return;
    try { localStorage.setItem('agenda_idioma', id); } catch (e) { }
    location.reload();
}
