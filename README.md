# Agenda Patrimonial — README

App PWA de controlo de carteira (PM, rolagens e posições) para ações e opções.
Deploy: agendapatrimonial.vercel.app

---

## Estrutura do projeto

```
agenda-patrimonial/
├── index.html
├── style.css
├── manifest.json
├── sw.js
├── vercel.json
├── icon.png
├── api/
│   ├── preco.js
│   └── ativo.js
└── js/
    ├── estado.js
    ├── persistencia.js
    ├── rendaFixa.js
    ├── watchlist.js
    ├── precos.js
    ├── totais.js
    ├── agenda.js
    ├── grafico.js
    ├── backup.js
    ├── simulador.js
    ├── rolagem.js
    ├── juros.js
    ├── menu.js
    ├── rendimentos.js
    ├── dicionario.js
    ├── atualizar.js
    ├── ativo.js
    └── app.js
```

## Para que serve cada ficheiro

### Raiz

- **index.html** — só a marcação (HTML) da app: cabeçalho, abas (Registo,
  Carteira, Histórico, Watchlist), formulários e tabela. Carrega `style.css`
  e todos os módulos de `js/` no fim do `<body>`.
- **style.css** — todo o visual da app (cores, layout, cartões, tabela,
  estilos de impressão).
- **manifest.json** — metadados da PWA (nome, ícones, cor de tema) usados
  para "adicionar ao ecrã inicial" no telemóvel.
- **sw.js** — Service Worker: guarda os ficheiros da app em cache para
  funcionar offline. **Sempre que se cria ou renomeia um ficheiro, é preciso
  adicionar/atualizar o nome dele na lista `ASSETS` deste ficheiro e subir o
  número da versão em `CACHE_NAME` (ex: v5 → v6).**
- **vercel.json** — configuração de deploy na Vercel (garante que o `sw.js`
  nunca fica em cache desatualizado no browser).
- **icon.png** — ícone da app.

### api/

- **preco.js** — função serverless (corre no servidor da Vercel, não no
  telemóvel) que busca a cotação na Yahoo Finance e devolve ao browser.
  Existe para evitar o bloqueio de CORS que a Yahoo aplica a pedidos feitos
  diretamente do browser.
- **ativo.js** — função serverless do ecrã de detalhe do ativo. Junta numa só
  resposta: gráfico (1D 5D 1M 6M 1A 5A), indicadores, perfil, dividendos e
  notícias da Yahoo Finance. Cada secção é independente (se uma falhar as outras
  seguem; o campo `diagnostico` diz quais funcionaram). O quoteSummary exige
  cookie+crumb, que a função obtém e guarda ~30 min. Com `&parte=grafico`
  devolve só o gráfico (usado ao trocar de período).

### js/ (carregados nesta ordem no index.html — a ordem importa)

1. **estado.js** — variáveis globais partilhadas por toda a app (`agenda`,
   cache de preços, `ultimoValorRetidoPorTicker`, etc.). **Não há mais nada
   pra editar aqui manualmente** — a antiga config `POSICOES_CONSOLIDADAS`
   (ações e opções vendidas) foi removida; ambas as posições agora são
   calculadas automaticamente a partir do Histórico (ver `agenda.js`).
2. **persistencia.js** — grava/lê o histórico de operações no
   `localStorage` e trata do nome do proprietário mostrado no topo/rodapé.
3. **rendaFixa.js** — aba de Renda Fixa: adicionar, remover e calcular
   juros das posições de renda fixa.
4. **watchlist.js** — aba Watchlist: lista de tickers acompanhados, com
   preço e variação.
5. **precos.js** — ticker de preços via Yahoo Finance, símbolo OCC das
   opções e deteção do estado do mercado (NYSE/NASDAQ aberto/fechado).
6. **totais.js** — cartões de categoria na aba Carteira (Ações, Opções,
   Renda Fixa, "Tudo Junto"), saldo manual da Tastytrade e cálculo dos
   totais consolidados (IBKR + Tastytrade). As opções são **só informativas**:
   o card "Opções · Ganho Acumulado" mostra o ganho líquido do Histórico (ver
   `calcularGanhoAcumuladoOpcoes()` em `agenda.js`) e não entra em nenhuma
   soma. O Valor Geral = Ações + Cash + Renda Fixa.
7. **agenda.js** — núcleo da app: formulário de nova operação (instrumento,
   direção, campos dinâmicos), gravar/editar/excluir, filtros do histórico,
   cálculo de P&L, dias até expiração e o processamento geral da agenda.
   Inclui `calcularAcoesDetidas()` e `calcularOpcoesVendidas()` — derivam
   automaticamente do Histórico as posições reais de ações e as opções
   vendidas ainda em aberto (desde 19/12/2026 nenhum cartão/gráfico usa a
   lista de opções abertas — fica disponível para futuras telas). Inclui também
   `calcularGanhoAcumuladoOpcoes()` — soma TODO o histórico de vendas de
   CALL/PUT (abertas, fechadas ou expiradas): prémio recebido menos o prémio
   pago no fechamento (recompra), igual à coluna P&L do Histórico. Usada só
   pelo card "Opções · Ganho Acumulado" em `totais.js`.
8. **grafico.js** — gráfico de pizza da composição da carteira (aba
   Carteira). Só ações e Renda Fixa; as opções não entram.
9. **backup.js** — exportar CSV, exportar/copiar backup em texto, importar
   backup, imprimir histórico, limpar todos os dados e restaurar backup
   automático de segurança.
10. **simulador.js** — Simulador de Payoff (modal acessível pela aba Menu):
    sliders de Strike/Prémio/Preço/Quantidade, cálculo de ITM/ATM/OTM, ponto
    de equilíbrio e resultado, gráfico de payoff em canvas, e opção de
    carregar uma posição já registada na Agenda como ponto de partida.
11. **rolagem.js** — Calculadora de Rolagem de opções (acessível pela aba
    Menu, junto do Simulador e do Glossário). *Nota: este ficheiro está na
    lista `ASSETS` do `sw.js` e é carregado pela app, mas nunca tinha sido
    documentado aqui — vale revisitar com calma numa próxima conversa pra
    confirmar o que exatamente ele calcula e as funções que expõe.*
12. **app.js** — navegação entre abas (`mudarAba`) e o código de arranque
    da app (regista o Service Worker, carrega dados iniciais, arranca os
    loops de preços/totais). **Tem de ser sempre o último `<script>` a
    carregar**, porque corre assim que a página abre e depende de todas as
    funções dos outros módulos já estarem definidas.

---

## Como pedir uma atualização

Traz este ficheiro README.md junto com o(s) ficheiro(s) que quiseres
alterar (não precisa de trazer o projeto todo). Diz o que queres mudar,
que eu identifico o módulo certo a mexer.

---

## Changelog

### 2026-07-26 — Divisão do ficheiro único em módulos
- O `index.html` original (~1720 linhas, tudo num só ficheiro) foi dividido
  em `style.css` + 10 ficheiros `js/*.js` por funcionalidade (ver lista
  acima), mantendo toda a lógica igual — nenhuma função foi alterada, só
  reorganizada.
- Escolhida a abordagem de scripts simples (`<script src="...">`), sem
  ES modules — mais simples de manter e depurar pelo telemóvel, sem
  necessidade de servidor de build.
- `sw.js` atualizado para `CACHE_NAME = 'agenda-patrimonial-v5'` e passou a
  cachear todos os novos ficheiros (`style.css` e os 10 módulos `js/`).
- Criado este README.md.

### 2026-07-27 — Seletor de moeda de exibição (USD/EUR/BRL)
- Novo seletor **$ USD / € EUR / R$ BRL** na aba **Watch** (topo), que converte
  a exibição de valores agregados em toda a app usando câmbio ao vivo (Yahoo
  Finance, atualizado a cada 1 min). A escolha fica salva (localStorage) e
  persiste entre sessões.
- Afeta: cartões e totais da Carteira, coluna "Valor Efeito" e P&L da
  tabela, resumo "Total Aplicado" no Registo/Histórico, e os cartões da
  Renda Fixa (capital era guardado em EUR — `fmtEUR` agora reaproveita o
  conversor central, então passou a respeitar o seletor automaticamente).
- **Não converte**: preço por ação, PM e strike de opções — continuam
  sempre em USD, por serem cotações de mercado, não valores de carteira.
  Nada gravado é alterado, só a exibição.
- `js/precos.js`: novas funções `atualizarTaxasCambio()` (busca EURUSD=X e
  USDBRL=X, atualiza o cache partilhado `taxasCambio`) e `formatarMoeda(valor,
  moedaOrigem, casas)` (conversor + formatador central, usado por todos os
  módulos).
- `js/estado.js`: novas variáveis globais `moedaExibicao` e `taxasCambio`.
- `js/persistencia.js`: novas funções `selecionarMoeda()` e
  `atualizarBotoesMoeda()`.
- O card "Tudo Junto" (Carteira) passou a reaproveitar o cache partilhado de
  câmbio em vez de buscar as taxas de novo — evita pedidos duplicados à
  Yahoo.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v6'`.

### 2026-07-30 — Abas embaixo, scroll travado e "atualizado há Xs"
- **Barra de abas movida para baixo da tela** (Registo/Carteira/Histórico/Watch),
  como em apps de corretora (Interactive Brokers, TradingView). Fica sempre
  visível, ao alcance do polegar.
- **Estrutura fixa, sem "elástico" do iOS**: `html`/`body` agora travados
  (`overflow: hidden`, altura 100%). Só uma camada rola de verdade — a nova
  `.app-scroll` (contém as abas + rodapé). O cabeçalho fica sempre fixo no
  topo e a nav sempre fixa embaixo; o fundo gradiente nunca "sai" atrás mais.
  `body.html`: conteúdo das abas + `<footer>` movidos para dentro de
  `<div class="app-scroll">`; `<nav class="tabs-nav">` movida pro fim do
  `app-frame`. `js/app.js`: `mudarAba()` agora reseta `.app-scroll.scrollTop`
  pra 0 ao trocar de aba.
- **Selo "🕒 atualizado há Xs" na Watchlist**: cada ticker mostra a idade do
  preço mostrado, pra ficar óbvio quando um valor está desatualizado (foi o
  que motivou isso — Ford aparecia com 5% de diferença do TradingView).
  `js/watchlist.js`: nova função `tempoDecorrido()`, novo `atualizarSelosWatchlist()`
  (loop leve de 5s que só atualiza o texto, sem buscar preço de novo).
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v7'`.

### 2026-07-30 (correção) — Tela não preenchia a altura no iOS
- O `height: -webkit-fill-available` usado pra travar `html`/`body` tem um bug
  conhecido do iOS Safari: dentro de elemento `flex` (o `.app-frame`), ele
  encolhe pro tamanho do conteúdo em vez de preencher a tela — sobrava espaço
  preto embaixo da nav em abas com pouco conteúdo (ex: Watch com 1 ticker).
- Trocado por `100dvh` (altura dinâmica de viewport), sem esse bug.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v8'`.

### 2026-07-30 (correção 2) — Conteúdo arrastava pros lados
- O `.app-scroll` só travava o eixo vertical (`overflow-y`); o eixo horizontal
  ficou destravado (antes essa trava vinha do `body`, que passou a não ser
  mais quem contém o conteúdo visível). Resultado: dava pra arrastar a tela
  pros lados e cortava o formulário.
- Adicionado `overflow-x: hidden` ao `.app-scroll`.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v9'`.

### 2026-07-30 — Registo virou modal, botão + no topo, nova aba Menu
- **Botão + no cabeçalho** (canto superior direito, estilo TradingView) abre o
  formulário de Registo como **modal bottom-sheet** por cima da aba atual —
  não navega mais pra lugar nenhum, some ao gravar ou tocar fora/no ✕.
- **Nav de baixo mudou**: era Registo/Carteira/Histórico/Watch, agora é
  **Menu/Carteira/Histórico/Watch**. Carteira é a aba padrão ao abrir a app.
- **Nova aba Menu**: leva o seletor de moeda (USD/EUR/BRL, antes na Watch) +
  o rodapé (nome, Restaurar Emergência).
- `body.html`: bloco do formulário de Registo movido pra dentro de
  `<div class="modal-overlay" id="modalRegisto">`; `<footer>` removido,
  conteúdo migrado pra dentro da nova `<div id="aba-menu">`.
- `js/app.js`: `mudarAba()` agora usa a lista `['menu','carteira','historico','watchlist']`;
  novas funções `abrirModalRegisto()` / `fecharModalRegisto()`.
- `js/agenda.js`: editar um item da tabela agora chama `abrirModalRegisto()`
  em vez de trocar de aba; salvar com sucesso fecha o modal automaticamente.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v10'`.

### 2026-08-01 — Glossário de Opções (Fase 1)
- Novo cartão "📚 Referência" na aba Menu com botão **Glossário de Opções**
  (modal): teoria de Call/Put (definição, compra, venda) + minidicionário
  (Strike, Prémio, Lançador, Titular, Vencimento, ITM/ATM/OTM, Valor
  Intrínseco/Temporal, Volatilidade Implícita). Conteúdo estático, sem
  interatividade — inspirado num app de simulador de opções visto no Google
  AI Studio.
- `body.html`: `<div class="modal-overlay" id="modalGlossario">`.
- `js/app.js`: `abrirModalGlossario()` / `fecharModalGlossario()`.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v11'`.

### 2026-08-01 (correção definitiva) — Espaço sobrando embaixo
- Causa raiz: o `body` reservava `padding-bottom: env(safe-area-inset-bottom)`
  como margem de segurança, empurrando o cartão inteiro pra cima e sobrando
  fundo visível abaixo dele.
- Removido esse padding do `body`; agora é a própria `.tabs-nav` que "sangra"
  até a borda física da tela (margem negativa cancelando o padding do
  `.app-frame`) e absorve a área de segurança com padding interno próprio.
  `.app-frame` e `.tabs-nav` ficaram com cantos retos embaixo (só arredondados
  no topo), já que agora tocam a borda real da tela.

### 2026-08-01 — Simulador de Payoff (Fase 2)
- Novo módulo **`js/simulador.js`** e modal `modalSimulador`, acessível pela
  aba Menu junto do Glossário.
- Sliders pra Strike, Prémio, Preço do Ativo e Quantidade; toggles de
  Tipo (CALL/PUT) e Direção (Compra/Venda).
- Calcula ao vivo: Classificação (ITM/ATM/OTM), Ponto de Equilíbrio, Prémio
  Total (pago ou recebido, conforme a direção) e Resultado no Preço Atual.
- Gráfico de payoff desenhado em `<canvas>` (sem lib externa, mesmo estilo do
  gráfico de pizza): curva colorida verde/vermelho por lucro/prejuízo,
  tracejado amarelo no strike, tracejado ciano no preço atual.
- **Carregar posição da Agenda**: se já existir alguma opção registada, um
  seletor no topo do modal deixa escolher uma e pré-preenche os sliders com
  os valores reais (strike = preço gravado, prémio calculado a partir do
  valor total ÷ quantidade).
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v12'`.

### 2026-08-02 — 4 ajustes: Renda Fixa, calculadora, texto didático, Menu à direita
1. **Renda Fixa mostra os dois valores**: como o capital é sempre guardado em
   EUR, ao ver com o seletor noutra moeda o valor convertido agora vem
   acompanhado do original entre parênteses — ex: `$3,209.12 (€2,784.00)`.
   Não era bug de cálculo, só faltava deixar claro que era conversão.
   `js/rendaFixa.js`: `fmtEUR()` ajustada.
2. **Calculadora de Distância (Strike)** nova, na aba Menu: digita Preço
   Atual e Strike, mostra a % de distância entre os dois (quanto o ativo
   precisa subir/cair pra chegar no strike). `js/simulador.js`:
   `calcularDistanciaStrike()`.
3. **Texto explicativo no Simulador de Payoff**: abaixo do gráfico, uma frase
   dinâmica conforme Call/Put e Compra/Venda explica em português simples o
   que acontece acima/abaixo do ponto de equilíbrio. `js/simulador.js`:
   `simAtualizarExplicacao()`.
4. **Menu movido pro lado direito** da nav de baixo (era o primeiro botão,
   agora é o último: Carteira, Histórico, Watch, Menu).
   `js/app.js`: lista de `mudarAba()` reordenada.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v13'`.

### 2026-08-02 — Moeda por operação (preparação pra B3)
- Novo seletor **Moeda da Operação (USD/EUR/BRL)** no formulário de Registo,
  logo abaixo de Ativo/Data. Cada operação grava sua própria moeda (`moeda`
  no objeto do item), permitindo registar ativos da B3 (ex: PETR4.SA) em
  Real sem misturar com o resto da Agenda em dólar.
- Itens antigos (sem o campo `moeda`) continuam a funcionar normalmente —
  tratados como USD por padrão (`op.moeda || 'USD'`) em todo o código.
- Tabela do Histórico/Registo: coluna Preço, PM e Valor Efeito agora mostram
  o símbolo/conversão certos conforme a moeda de cada operação. P&L
  realizado idem. Resumo "Total Aplicado" por ativo também usa a moeda
  daquele ticker (todas as operações de um mesmo ticker são sempre na mesma
  moeda, então não há mistura dentro do resumo por ativo).
- `js/precos.js`: novo helper `simboloMoeda(m)` (símbolo puro, sem
  converter — usado em preços por ação/PM); `formatarMoeda()` passou a
  aceitar `'BRL'` como moeda de origem também (antes só USD/EUR).
- `js/agenda.js`: `formSetMoeda()`, estado `formMoedaSelecionada`; gravar,
  editar e o preview do prémio por ação respeitam a moeda escolhida.
- **Pendente pra quando Jorge começar a operar na B3 de fato**: os cartões
  de totais consolidados da Carteira (Ações/Opções/Geral) ainda somam a
  partir de `POSICOES_CONSOLIDADAS` (config fixa em `estado.js`, separada da
  Agenda) — precisa de ajuste manual nessa config quando houver posições
  reais em BRL pra entrarem nos totais corretamente.

### 2026-08-02 — Ativos da B3 no gráfico e nos totais
- Causa do gráfico "não achar" PETR4.SA/BBAS3.SA: o gráfico de pizza e os
  Totais Consolidados usam a config `POSICOES_CONSOLIDADAS` (editada à mão em
  `estado.js`), separada dos lançamentos da Agenda — não é derivada
  automaticamente do Histórico. Adicionadas as duas posições que já
  apareciam no Histórico (`PETR4.SA` qtd 100, `BBAS3.SA` qtd 45, ambas
  `moeda: 'BRL'`).
- **Bug de verdade corrigido**: essas somas tratavam todo preço como se
  fosse dólar — um ativo da B3 (preço em BRL) entraria direto na soma sem
  converter, inflando o total. Agora cada posição é convertida pra USD antes
  de somar (`converterParaUSD()`, novo helper em `js/precos.js`), usando o
  campo `moeda` de cada posição (padrão USD se omitido).
- **Lembrete pra Jorge**: ao abrir/fechar uma posição real na B3 (ou em
  qualquer corretora fora da Agenda), a atualização em `POSICOES_CONSOLIDADAS`
  (`js/estado.js`) continua manual — é só editar a lista com o ticker,
  quantidade e `moeda: 'BRL'`.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v15'`.

### 2026-08-02 — Ações agora 100% automáticas (adicionar/editar/apagar reflete sozinho)
- **Problema reportado**: apagar um ativo do Histórico não o tirava do
  gráfico/totais, porque essa parte vinha de uma config manual separada.
- **Resolvido pra Ações**: nova função `calcularAcoesDetidas()` em
  `js/agenda.js` — soma `qtdEfeito` de todas as operações tipo `ACAO` por
  ticker, em ordem cronológica, e devolve só quem ainda tem posição aberta
  (qtd > 0), com a moeda certa. Roda toda vez que é chamada, então nunca
  fica desatualizada.
- `js/totais.js` e `js/grafico.js`: trocado `POSICOES_CONSOLIDADAS.acoes`
  por `calcularAcoesDetidas()` — os totais e o gráfico agora refletem
  automaticamente qualquer adição, edição ou exclusão no Histórico.
- `js/estado.js`: `POSICOES_CONSOLIDADAS` perdeu a chave `acoes` (não existe
  mais, não precisa editar nada ali pra ações). Ficou só `opcoesVendidas`.
- **Opções vendidas continuam manuais por enquanto**: juntar
  rolagens/fechamentos parciais por strike+vencimento automaticamente é mais
  complexo (a Agenda registra cada movimento separado, não "contratos
  abertos"); fica pra uma etapa futura se fizer sentido.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v16'`.

### 2026-09-09 — Opções vendidas também 100% automáticas (fim da POSICOES_CONSOLIDADAS)
- **Bug reportado**: uma PUT vendida de BBAS3 não aparecia no gráfico de
  pizza, enquanto uma PUT de Ford já expirada (14/08) continuava a aparecer,
  ocupando fatia da carteira à toa. Causa: `POSICOES_CONSOLIDADAS.opcoesVendidas`
  (config manual em `estado.js`) tinha o F esquecido lá de um teste antigo, e o
  BBAS3 nunca tinha sido adicionado à mão.
- **Resolvido**: nova função `calcularOpcoesVendidas()` em `js/agenda.js` —
  filtra o Histórico por `instrumento === 'OPCAO'`, `direcao === 'VENDA'`,
  sem prémio de fechamento preenchido (ainda não foi recomprada/rolada) e
  com data de exercício ainda não passada. Mesmo padrão de
  `calcularAcoesDetidas()`: roda de novo sempre que chamada, nunca fica
  desatualizada.
- `js/grafico.js` e `js/totais.js`: trocado `POSICOES_CONSOLIDADAS.opcoesVendidas`
  por `calcularOpcoesVendidas()` (3 ocorrências ao todo).
- `js/estado.js`: `POSICOES_CONSOLIDADAS` removida por completo — não sobra
  nenhuma config manual de posições. Abrir, fechar ou rolar uma opção
  vendida agora só precisa do Registo normal (incluindo o campo "Prémio
  Pago/Recebido no Fechamento" pra marcar como encerrada).
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v20'` (nota: o changelog deste
  README tinha ficado desatualizado — a versão real em produção já estava em
  v19, não v16; se houver mais alterações não documentadas entre v16 e v19,
  vale a pena revisitar este ficheiro com calma numa próxima conversa).

### 2026-09-14 — Card "Prémio Total Recebido (Histórico)"
- **Pedido**: mostrar quanto já foi ganho, no total, com vendas de CALL/PUT
  — diferente do card "Valor Retido (Opções)", que só mostra o valor de
  recompra das posições ainda **em aberto** hoje.
- Nova função **`calcularPremioTotalOpcoes()`** em `js/agenda.js`: soma
  `Math.abs(op.valorEfeito)` de toda operação `instrumento === 'OPCAO'` e
  `direcao === 'VENDA'` do Histórico (aberta, fechada ou expirada),
  convertendo cada uma pra USD conforme `op.moeda`.
- `js/totais.js`: `calcularTotaisConsolidados()` agora também preenche o
  novo elemento `totalPremioHistorico` com o valor de
  `calcularPremioTotalOpcoes()`.
- `index.html`: novo `.totais-card` com `id="totalPremioHistorico"` dentro
  do `.totais-grid`, mesmo estilo (âmbar) do card "Valor Retido". **Nota de
  layout**: o grid é 2 colunas; com 3 cards pequenos + 1 grande (Valor
  Geral), sobra um espaço vazio ao lado do 3º card — funcional, mas
  visualmente não é perfeito; ajuste de CSS pendente se Jorge quiser.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v21'`.
- **Gap de documentação encontrado e corrigido** (não relacionado a esta
  mudança): `js/rolagem.js` (Calculadora de Rolagem) estava na lista
  `ASSETS` do `sw.js` e é carregado pela app, mas nunca tinha sido
  documentado neste README nem estava na árvore de pastas — adicionado
  agora, mas o conteúdo exato do ficheiro (funções que expõe) ainda precisa
  ser confirmado numa próxima conversa.

### 2026-12-19 — Opções informativas, título fixo no Histórico e reordenar a Watch
- **Opções só informativas**: o card "Valor Retido (Opções)" e o card "Prémio
  Total Recebido (Histórico)" foram fundidos num só, **"Opções · Ganho
  Acumulado"** (borda tracejada = informativo), que mostra o ganho **líquido**:
  prémios recebidos nas vendas de CALL/PUT − prémio pago no fechamento
  (recompra/rolagem). Pode ficar negativo. Mesma conta da coluna P&L do
  Histórico, somada de tudo.
  - `js/agenda.js`: `calcularPremioTotalOpcoes()` virou
    `calcularGanhoAcumuladoOpcoes()` (agora desconta `premioFechamento`).
  - `js/totais.js`: reescrito. **Valor Geral = Ações + Cash + Renda Fixa**
    (antes era Ações − Retido + Cash, sem Renda Fixa). **Total Geral Alocado =
    Ações + Renda Fixa** (opções fora). Passou a diferir do "Tudo Junto" só
    pelo Cash. A app **deixou de pedir preços de opções** à Yahoo a cada minuto.
    O Valor Geral agora também acompanha mudanças na Renda Fixa na hora.
    `ultimoValorRetido` continua declarado mas já não é usado.
  - `js/grafico.js`: as opções saem dos 3 modos da pizza (Quantidade, Dinheiro,
    Var. vs Fixa).
  - `index.html`: cards ajustados, ids `totalValorRetido` e
    `totalPremioHistorico` substituídos por `totalGanhoOpcoes`; removido o
    `<body>` duplicado.
- **Título fixo no Histórico** (`style.css`): a tabela rola por dentro
  (`.table-wrapper` com `max-height`) e o `thead` fica `sticky`. A altura vem de
  `100cqh` — o `.app-scroll` virou `container-type: size`; navegadores sem
  `cqh` usam uma altura de reserva. Na impressão tudo isso é desligado.
- **Reordenar a Watch** (`js/watchlist.js`, `style.css`): botões ▲▼ à esquerda de
  cada linha. A ordem fica no localStorage e no backup (o backup já guardava o
  array inteiro). Novo `wlCache` guarda o último preço de cada ticker: mover ou
  apagar uma linha redesenha na hora, e o refresh de 1 min já não volta para
  "A carregar...". Novas funções `moverTickerWatchlist()` e `desenharWatchlist()`.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v22'`.

### 2026-12-19 (2) — Sem "elástico" no Histórico e Watch reordenada arrastando
- **Elástico do iOS no Histórico** (`style.css`): a tabela com rolagem interna
  esticava ao puxar nas bordas e deixava um buraco em branco. `.table-wrapper`
  passou de `overscroll-behavior: contain` para **`none`**, que desliga o
  "bounce" também na própria tabela (Safari 16+).
- **Watch: segurar e arrastar** (`js/watchlist.js`, `style.css`): os botões ▲▼
  saíram. Segurar ~0,35 s numa linha "levanta-a"; arrastar para cima/baixo move;
  soltar grava a ordem (localStorage + backup). Um toque rápido ou uma rolagem
  normal não ativam o arrasto, e o ✕ de apagar não arrasta. Perto da borda de
  cima/baixo a lista rola sozinha. Durante o arrasto o refresh de preços não
  mexe no DOM (só atualiza o cache). Novas funções: `moverTickerParaIndice()`,
  `iniciarArrastoWatchlist()` e as auxiliares `wlIniciarArrasto()`,
  `wlAtualizarArrasto()`, `wlAutoRolar()`, `wlTerminarArrasto()`. Constantes
  `WL_SEGURAR_MS` (350) e `WL_TOLERANCIA_PX` (8) ajustam a sensibilidade.
  `moverTickerWatchlist()` (▲▼) foi removida.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v23'`.

## v24

- **Puxar para atualizar em todas as abas** (`js/atualizar.js`, novo): puxar o
  ecrã para baixo, estando no topo, atualiza a app inteira — câmbio, cotações
  (Totais, Pizza, Tudo Junto), Watchlist, Histórico e Renda Fixa — e ainda
  pergunta ao Service Worker se há versão nova. Mostra "Puxe para atualizar" →
  "Solte para atualizar" → "A atualizar…" → "Atualizado às HH:MM". Não dispara
  se a página ou a tabela do Histórico estiver rolada, nem durante o arrasto de
  um ativo na Watch. Constantes `PTR_LIMIAR` (64), `PTR_MAX` (110).
  Função reutilizável: `atualizarTudo()`.
- **precos.js**: `buscarPrecoYahoo()` agora partilha pedidos iguais em voo e,
  durante `atualizarTudo()` (`ignorarCachePrecos`), ignora o cache de 60 s e
  acrescenta `&_=` ao `/api/preco` para furar o cache da borda da Vercel.
- **watchlist.js**: `renderizarWatchlist()` passa a esperar todas as cotações
  (para o "puxar" saber quando acabou). Toque numa linha abre o detalhe.
- **Detalhe do ativo** (`js/ativo.js` + `api/ativo.js`, novos; modal em
  `index.html`): cotação, gráfico com arrastar-dedo para ver preço/data,
  barra das 52 semanas, indicadores (valor de mercado, P/L, dividendos, beta,
  margens, caixa…), consenso dos analistas, dividendos recentes, perfil e
  notícias. Preços na moeda do próprio ativo. Linha cinzenta no fim mostra
  o diagnóstico (`gráfico ✓ · indicadores ✗ …`). Se a API falhar, mostra o
  preço que a Watch já tem e o botão "Tentar de novo".
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v24'` + `atualizar.js` e
  `ativo.js` na lista `ASSETS`.

## v25

- **FII e REIT como instrumentos** (`js/agenda.js`, `index.html`, `style.css`): o
  botão Instrumento do Registo ganhou 🏢 FII e 🏙️ REIT. Internamente são gravados
  como `instrumento: 'ACAO'` + novo campo `classe: 'FII' | 'REIT'` (itens antigos
  sem `classe` contam como AÇÃO). Por isso posições, totais e pizza continuam a
  tratá-los como renda variável, sem mexer em mais nada. No Histórico têm selo
  próprio (FII verde, REIT roxo) e o rótulo da quantidade passa a "Cotas".
  Filtro por tipo: novas opções Apenas FIIs / REITs / Dividendos (e "Apenas Ações"
  agora exclui FII/REIT). Ativos da B3 usam o sufixo `.SA` (ex.: `XPLG11.SA`).
- **Dividendos** (nova direção 💰 Dividendo, para Ação, FII e REIT): grava só o
  valor recebido (`dividendo`); `valorEfeito` e `qtdEfeito` ficam 0, por isso não
  alteram cotas, capital alocado nem preço médio. No Histórico a linha mostra o
  selo "DIV FII", o valor recebido (+) e, na coluna Ref., o dividendo por cota.
  Por baixo dos widgets aparece o resumo: com um ativo filtrado, total recebido +
  rendimento acumulado sobre o capital alocado; com "TODOS", o total em USD.
  `calcularAcoesDetidas()` e `processarAgenda()` não mudaram de lógica.
- **Quantidade com casas decimais** (Registo): o campo aceita 21.17 (antes
  `parseInt` cortava para 21). As somas são arredondadas a 6 casas
  (`arredQtd()`) para que 0,1 + 0,2 − 0,3 dê exatamente 0 e não deixe "posição
  fantasma". Dica: já podes corrigir os lançamentos aproximados do pie de REITs.
- **Calculadora de Juros Compostos** (`js/juros.js`, novo; cartão na aba Menu):
  capital inicial, aporte mensal, taxa ao mês/ao ano e prazo em meses/anos.
  Mostra valor final, total investido, juros, retorno %, taxa equivalente,
  gráfico (investido x juros) e tabela ano a ano. Aporte no fim do mês; taxa
  anual tratada como efetiva. Guarda as últimas entradas no aparelho.
  Função pura testável: `simularJurosCompostos()`.
- **CSV**: coluna Instrumento mostra FII/REIT e os dividendos saem com o valor recebido.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v25'` + `juros.js` em `ASSETS`.

## v26 — Fase 1 do projeto "centro de controle do investidor"

- **Menu em cartões** (`index.html`, `style.css`, `js/menu.js`, novo): a aba Menu
  ficou com a moeda de exibição, uma grade de cartões (Calculadoras, Rendimentos,
  Dicionário, Suporte; Relatórios e Livros e Cursos aparecem "em breve") e o rodapé.
  Cada cartão abre uma **tela cheia** (`.tela-sub`, com ← para voltar) por
  `abrirTela(id)` / `fecharTela(id)`. As telas ficam no nível do corpo da página (não
  dentro do `.app-scroll`) porque o "puxar para atualizar" aplica `transform` ao
  conteúdo e isso quebraria elementos `position: fixed`. Modais (z-index 1000) abrem
  por cima das telas (900).
- **Calculadoras**: lista com Juros Compostos, Distância até o Strike, Rolagem e
  Simulador de Payoff. Os blocos antigos foram movidos para telas próprias com os
  **mesmos ids**, por isso `calcularJuros()`, `calcularDistanciaStrike()` e
  `calcularRolagem()` continuam iguais. O gráfico de juros redesenha-se sozinho ao
  abrir a tela (ResizeObserver).
- **Rendimentos** (`js/rendimentos.js`, novo): abas Por mês / Por ano / Por ativo,
  total recebido e média mensal (conta todos os meses desde o 1º dividendo, inclusive
  os vazios). Soma em USD e mostra na moeda de exibição.
- **Dicionário do Investidor** (`js/dicionario.js`, novo): ~45 termos em 4 categorias
  (Básico, Indicadores, Dividendos, Opções) com busca sem acentos. Mantém o botão para
  o Glossário de Opções antigo. Para acrescentar termos, edite o array `DICIONARIO`.
- **Suporte e informações**: sobre, para quem, objetivo, contato, 6 perguntas
  frequentes, política de privacidade e termos. O e-mail de contato vem da constante
  `CONTATO_EMAIL` no topo de `js/menu.js` (vazia = mostra "em breve"). `APP_VERSAO`
  também está lá. *Os textos de privacidade e termos descrevem o que a app faz hoje;
  convém revê-los se o comportamento mudar.*
- **ETF** como novo instrumento (mesmo mecanismo de FII/REIT: `instrumento: 'ACAO'` +
  `classe: 'ETF'`), com selo, filtro "Apenas ETFs" e rótulo "Cotas".
- **Diversificação por classe**: novo modo 🧩 Classe na pizza da Carteira — Ações,
  FIIs, REITs, ETFs, Renda Fixa e Caixa (reserva da Tastytrade). Nova função
  `classePorTicker()` em `agenda.js`.
- **Correção na pizza**: a Renda Fixa (em EUR) passou a ser convertida para USD nos
  modos Dinheiro, Var/Fixa e Classe, igual ao que os totais já faziam. Antes o valor
  em euros era somado cru ao das ações em dólares.
- `sw.js` → `CACHE_NAME = 'agenda-patrimonial-v26'` + `menu.js`, `rendimentos.js` e
  `dicionario.js` em `ASSETS`.

### Acrescentado ao pacote v26

- **Contato** (`js/menu.js`): `CONTATO_EMAIL` e `CONTATO_TELEFONE` (WhatsApp, 968 687 184) em Menu → Suporte,
  com links `mailto:`, `wa.me/351…` e `tel:+351…`. Telefone vazio = não aparece.
- **Filtros no Histórico**: "Ativo" e "Tipo" saíram da Carteira e foram para o topo do Histórico (lado a lado),
  junto com o resumo do ativo filtrado (Capital Alocado, Ações Detidas, PM, dividendos). O Histórico virou uma
  coluna: filtros e resumo em cima, tabela ocupando o resto da altura (cabeçalho continua fixo).
- **Menu → Dados e Backups** (`telaDados`): Exportar, Importar, CSV/Excel, Imprimir histórico, código de
  segurança gerado, Restaurar Emergência e Limpar Tudo ("zona de cuidado"). Saíram da Carteira e do rodapé do Menu.
  `imprimirSeguro()` fecha a tela e imprime o Histórico (filtros ficam fora da impressão).
- `APP_VERSAO = 'v26'`, `CACHE_NAME = 'agenda-patrimonial-v26'`.

## v27

- **Moedas do Histórico coerentes** (`js/agenda.js`): com um ativo filtrado, Capital Alocado, PM, Ref., Fluxo, P&L e
  resumo de dividendos ficam TODOS na moeda do próprio ativo (R$ para B3, $ para EUA, € ...). Antes o capital e o fluxo
  eram convertidos para a moeda de exibição e o PM/Ref. não. Quando o ativo não está na moeda de exibição, o cartão
  do Capital mostra o equivalente convertido em letra pequena ("≈ $161.06"). Novo `formatarNativo()`.
- **Preço atual dentro do retângulo "Ativo"** (`#precoAtualAtivo`): aparece à direita do ticker, verde/vermelho pela
  variação do dia, e atualiza a cada 60 s e no "puxar para atualizar". Ativos em BRL sem ponto no ticker são pedidos
  à Yahoo com o sufixo `.SA` (`tickerYahooDoAtivo()`). O cartão do PM ganhou a linha "▲ +x% atual vs PM".
- **Gráfico de pizza renovado** (`js/grafico.js`): donut nítido (retina) com a fatia selecionada no centro (% , nome e
  valor); fatias e legenda ordenadas da maior para a menor; cores todas distintas (Renda Fixa verde e Caixa cinza fixas);
  legenda em linhas com barrinha proporcional; toque numa fatia ou na legenda destaca a fatia.
- `APP_VERSAO = 'v27'`, `CACHE_NAME = 'agenda-patrimonial-v27'`.

## v28

- **Rendimentos → aba Previsão** (`js/rendimentos.js`): estimativa de dividendos dos próximos 12 meses. De cada pagamento
  passado tira o valor por cota (recebido ÷ cotas que tinha na data) e, para cada mês futuro, repete o que o ativo pagou
  nesse mesmo mês nos últimos 12 meses × cotas de hoje. Ativos já vendidos ou sem pagamento nos últimos 12 meses ficam de
  fora; ativos com menos de 12 meses de histórico aparecem com aviso "histórico curto". Valores na moeda de exibição.
  Função pura `calcularPrevisaoDividendos(hoje)` (testável). Aviso fixo de que é só uma estimativa.
- `APP_VERSAO = 'v28'`, `CACHE_NAME = 'agenda-patrimonial-v28'`.

## v29

- **Ficha do ativo → bloco "Sua posição"** (`js/ativo.js` + `resumoPosicaoAtivo()` em `js/agenda.js`): no detalhe que abre
  ao tocar no Watch, se o ativo existe no Histórico mostra cotas, PM real, capital alocado, valor atual, resultado (R$ e %),
  preço atual vs PM, dividendos recebidos e ganho com opções — tudo na moeda do ativo e com as mesmas contas do Histórico.
  Aceita o ticker do app ("BBAS3") ou o símbolo da Yahoo ("BBAS3.SA"). Ativo sem registos não mostra o bloco.
  Se a moeda da cotação for diferente da dos registos, não calcula o resultado e avisa.
- `APP_VERSAO = 'v29'`, `CACHE_NAME = 'agenda-patrimonial-v29'`.

## v30

- **Menu → Relatórios** (`js/relatorio.js`, novo; o card deixou de ser "em breve"): resumo (capital investido, rendimentos,
  rendimentos ÷ capital), evolução do capital investido mês a mês (barras SVG), aportes × rendimentos por mês e totais por
  ano; abas "12 meses" / "Tudo". **Aporte** = compras − vendas de ações + capital novo da Renda Fixa (mês de início).
  **Rendimentos** = dividendos + ganho das opções vendidas + juros da Renda Fixa (APY, juro composto diário via
  `valorRendaFixaNaData`). Mostra CUSTO, não valor de mercado; câmbio de hoje. Função pura `calcularRelatorioPatrimonio(hoje)`.
- `sw.js`: `relatorio.js` entra no `ASSETS`. `APP_VERSAO = 'v30'`, `CACHE_NAME = 'agenda-patrimonial-v30'`.


## v31

- **Topo das telas do Menu**: tirado o espaço duplicado acima do título (a moldura do app já fica abaixo da barra de status;
  `.tela-topo` somava a área segura de novo). O botão de voltar fica na altura do cabeçalho principal.
- **Relatórios → aba "vs Mercado"** (`js/rentabilidade.js`, novo): retorno acumulado da carteira (**TWR**, Dietz modificado mensal)
  contra **S&P 500** e **IBOV**, mais a **TIR** anualizada (retorno do seu dinheiro, com a data de cada aporte). Valor do mês =
  cotas × fecho mensal Yahoo + Renda Fixa + dividendos e opções já recebidos. Ativo sem histórico fica pelo custo e é avisado.
  Em USD ao câmbio de hoje; índices sem dividendos.
- **api/preco.js**: aceita `range` e `interval` opcionais (lista fechada). Sem eles, funciona exatamente como antes.
- **Menu → Livros e Cursos** (`js/loja.js`, novo): só links de afiliado, com aviso fixo. Para adicionar um item, copie o bloco
  de exemplo no topo de `js/loja.js` para dentro de `LOJA_ITENS`. Só links http(s) aparecem; títulos são escapados.
- `sw.js`: cache v31, com `rentabilidade.js` e `loja.js`.


## v32

- **Dicionário**: novos termos **CDI**, **CDB** e **Taxa Selic** (categoria "Renda fixa") e um **exemplo com números** em todos os
  termos (caixa azul "Exemplo:"). A busca também procura dentro dos exemplos. Nos termos de taxas não vai o valor atual, que muda.
- **Tela de início**: se o app ficar mais de 60 s em segundo plano, ao voltar ele abre na **Carteira** (fecha telas do Menu e a ficha
  do ativo). Não interrompe um registo em andamento. O tempo é `INICIO_APOS_SEGUNDOS` em `js/app.js`.
- **Ficha do ativo**: se a Yahoo não tem cotação para o ticker, a ficha explica e lembra o sufixo da bolsa (ex.: `VHYL.L`).
- **Anotado para a v33 (ainda NÃO feito) — várias carteiras**: tela principal = Carteira; Watchlist e Histórico únicos para todas
  as carteiras (cada operação ganha o campo "carteira" e o Histórico filtra por ela); moeda de exibição independente por carteira;
  dados atuais viram a "Carteira principal" sem apagar nada; backup antes de publicar. Falta desenhar e aprovar.

## v33
- **Tarja da bolsa** sob o título (todas as abas): aberta / pré / leilão / encerrada + contagem ("fecha em 6h"). Toque para escolher EUA, B3, Londres ou Frankfurt. Ao filtrar um ativo no Histórico, segue a bolsa dele (.SA → B3, .L → Londres, .DE → Frankfurt). Estado real da Yahoo (com feriados) quando disponível; senão horário oficial, marcado "est.".
- **Menu → Estilos**: 4 skins só de cores (Clássico, Glass Premium, Ouro Executivo, Índigo), guardadas no aparelho. Cores do app passaram a variáveis CSS (`:root` em style.css); novas skins = novo bloco em `SKINS` (js/estilos.js).
- Novos ficheiros: js/estilos.js (carregado no `<head>`), js/bolsas.js.

## v34
- **"Reserva para investir"** substitui "Cash / Saldo Tastytrade" (e "IBKR + Tastytrade" nos totais). Os dados guardados não mudam (mesma chave interna).
- **Skins**: 11 no total (+ Moderno Escuro, Glassmorphism, Premium Verde, Verde Dinheiro, Preto, Branca, Branca Gelo). O gráfico de pizza lê as cores da skin (`corCss`).
- **Links da loja editáveis no app** (para o app público): `api/loja.js` guarda a lista no servidor (Redis/Upstash). Segure o dedo ~1 s no título «Livros e Cursos» → senha de editor → adicionar/mover/remover. A senha vive só no Vercel (`LOJA_ADMIN_KEY`), nunca no código.
  - Configuração única no Vercel: Storage → Marketplace → Upstash Redis (grátis) ligado ao projeto (cria `KV_REST_API_URL` e `KV_REST_API_TOKEN`) + variável `LOJA_ADMIN_KEY` (senha longa) → Redeploy.
  - Se o servidor falhar, o app mostra a última lista guardada no aparelho (ou o plano B `LOJA_ITENS` em js/loja.js).
- **Skin Personalizada** (Menu → Estilos, primeiro cartão): 4 barras de tonalidade (Fundo, Cartões, Botões, Destaque), botão ⚪ para cinza neutro, modo Escuro/Claro e "Padrão". Textos e cores derivadas são ajustados automaticamente para manter contraste legível (≥ 4,5, testado em 216 combinações).
- **Minhas paletas**: «💾 Guardar a minha paleta atual» (até 12, com nome) e ✕ para apagar. **Apagar estilos**: ✕ em cada estilo do app (menos o Clássico) e «↺ Restaurar estilos apagados».
- **Vidro + neon**: 3 estilos novos (Neon Azul, Neon Roxo, Neon Verde) e, na Personalizada, o botão «✨ Efeito vidro e neon». Efeito em CSS por `html[data-fx]` (cartões translúcidos com desfoque, contornos e brilhos). Cache do service worker: v34c.

### v34 (d) — Rendimentos
- "Por mês": cada ativo em sua linha, com dia do pagamento e valor recebido.
- Aviso "Próximos dividendos" (só na tela Rendimentos): estimativa pelo histórico de cada ativo (precisa de 2+ meses de pagamento). Verde até 9 dias, amarelo 10–20, vermelho acima de 20. Atrasado: cinza "previsto há N dias".

### v34 (e) — Rendimentos
- Aba "Por ano": cada ativo em sua linha (total do ano e nº de pagamentos).
- Aviso "Próximos dividendos" com botão ✕ para ocultar; fica um atalho "Mostrar próximos dividendos" (guardado em localStorage `agendaRendProxOculto`).

### v34 (f) — Números, Strike e impressão de Rendimentos
- Formato único em todo o app: **1.000,00** (ponto nos milhares, vírgula nos decimais), em $, € e R$, percentagens e câmbio. Novo `js/numeros.js` (`fmtNum`, `lerNumero`).
- Campos de valor (Registo, Juros Compostos, Reserva, Renda Fixa) aceitam 1.000,00 · 1000,00 · 1000 · 1,000.00 e, ao sair do campo, reescrevem na forma correta.
- Coluna "Ref." do Histórico → "Strike".
- Rendimentos: botão 🖨️ Imprimir (relatório com Por mês + Por ano + Por ativo; sem o aviso de próximos dividendos).
- `rendaFixa.js` alterado (formato e leitura do APY).

### v35 — Carteiras (a partir daqui todas as entregas são v35)
- Botão **+** abre dois botões: **📝 Novo movimento** e **📁 Nova carteira**. Etiqueta **📁 Nome ▾** ao lado do nome do proprietário abre a lista (trocar, ✏️ renomear, 🗑️ apagar, exportar/importar todas).
- Cada carteira tem o seu Histórico, Renda Fixa, Reserva e moeda de exibição. Watchlist, estilos, nome e bolsa são comuns.
- A carteira **Principal** usa as chaves de sempre (sem migração); as outras usam as mesmas chaves com sufixo `__<id>` (ver `js/carteiras.js`, que tem de carregar primeiro).
- Semáforo dos próximos dividendos com cores fixas (verde/amarelo/vermelho), independentes do tema.
- Tarja da bolsa: mostra a abertura do **pregão** na hora do aparelho; "estim." no lugar de "est.".
- `sw.js`: o nome do cache agora é `agenda-patrimonial-v35-N` (N sobe a cada entrega; só serve para o iPhone baixar os ficheiros novos).

## v35 — balões, reserva em lista, editar minha carteira (2ª entrega)
- **Carteira** agora só lê: balões Total alocado, Distribuição, Ações, Opções, Renda Fixa, Reserva e Estatística Renda Fixa. "Total alocado" = Ações + Renda Fixa (linha "Com a reserva" à parte).
- **Reserva** é uma lista de contas (banco/corretora, valor, moeda): + → Novo movimento → Instrumento → Reserva. O valor antigo virou a conta "Reserva".
- **Renda Fixa** é registada em Novo movimento → Instrumento; a lista (editar/remover) fica no Histórico.
- **Editar minha carteira** (fim da aba Carteira): ligar/desligar e arrastar balões, horário da bolsa, cores. Layout e cor são por carteira.
- **Copiar/Mover**: toque no ativo de uma linha do Histórico e escolha a carteira de destino.
- Backups (JSON e "todas as carteiras") levam `reservas`, `layout` e cor.
- Cache do service worker: `agenda-patrimonial-v35-2`.

## v35 — 3ª entrega
- Renda Fixa: o balão da Carteira abre a tela **Renda Fixa** (lista, editar, remover, nova posição). Cada posição tem moeda (EUR/USD/BRL); valores aparecem na moeda da carteira e a moeda original, pequena, só quando é diferente.
- Histórico: nova coluna **Preço** (ação = preço, opção = prêmio por ação, dividendo = por cota); **Strike** só para opções.
- Pizza: botão "Escolher o que aparece" (Ações, ETFs, FIIs, REITs, Renda Fixa, Reserva), salvo por carteira.
- Textos revisados para português do Brasil. Cache do service worker: `agenda-patrimonial-v35-3`.

## v35 — 4ª entrega
- **Menu → Idioma**: Português (Brasil) e English. A escolha vale para o aparelho todo (`agenda_idioma`). O inglês é aplicado por `js/idioma.js` (dicionário de frases sobre o texto da tela, inclusive alert/confirm e textos do gráfico). O Dicionário do Investidor continua só em português. Para acrescentar uma língua: `IDIOMA_DICIONARIOS.xx` + `IDIOMAS`.
- **Pizza**: nova classe "Opções (prêmios recebidos)" (desligada por padrão).
- **Topo**: nome e carteira viram dois botões iguais.
- Cache do service worker: `agenda-patrimonial-v35-4`.

## v35-5, v35-6 e v35-7
- v35-5: ativo sem cotação do Yahoo usa o preço da última operação na pizza e no Total alocado (`precoUltimaOperacao`).
- v35-6: livro "Dinheiro Sem Fronteiras" fixo em Livros e Cursos (`LOJA_FIXOS`, capa na raiz).
- v35-7: Dicionário e Glossário de Opções no mesmo modelo (busca com lupa, categorias em pílulas, cartão com termo, categoria, definição e exemplo). O glossário agora vem de `GLOSSARIO_OPCOES` em `js/dicionario.js`. Novo aviso de afiliados em Livros e Cursos (com tradução em `js/idioma.js`). Conteúdo todo em português do Brasil.

## v35-8
- **Renomear ticker** (`js/renomear.js`): no Histórico, botão ✏️ Renomear ao lado de "Ativo". Troca o nome em todas as operações do ativo de uma vez (ex.: JEPQ → JEPQ.L). Avisa se o nome novo já existe (une os dois).
- **Aviso de preço fora do normal** (`js/totais.js`): se a cotação ficar 60% acima ou 40% abaixo do preço da última operação, aparece um aviso na Carteira com ✏️ Renomear e Ignorar (o "ignorar" fica guardado em `agenda_aviso_ignorados`, vale para todas as carteiras).
- **Copiar/Mover vários ativos** (`js/copiar.js`): o modal ganhou as abas "Só esta linha" e "Ativos inteiros", com marcação de vários ativos e "Selecionar todos". Vão todas as operações de cada ativo.

## v35-9
- **Total alocado** agora mostra o valor principal na moeda da carteira (Menu → Moeda de exibição); as outras duas moedas ficam nas linhas "≈".
- Saíram do Histórico a faixa "Dividendos recebidos" (os dividendos continuam em Menu → Rendimentos) e o botão ✏️ Renomear. O Renomear continua disponível pelo aviso de preço na Carteira.

## v35-10
- Botão da pizza agora está em Editar minha carteira → "🥧 Editar gráfico pizza".
- Histórico: dividendos só aparecem nos filtros Todos e Dividendos (não em Ações/FII/REIT/ETF).
- Juros Compostos: novo balão "Rendimento por mês" (valor final × taxa mensal equivalente).
- Estilos: cada cartão usa as cores da própria paleta; barras de cor vão de preto a branco, com primárias mais largas.
- Cabeçalho: nome e carteira no mesmo alinhamento.
- Novas calculadoras: 💱 Conversor de Moedas (calculadora completa, 50 moedas, atualiza a cada 60 s; usa o novo api/cambio.js) e 🏖️ Aposentadoria e Renda Passiva.
- Ordem de publicação: api/cambio.js → js/ (calculadoras.js novo, agenda, estilos, idioma, juros, layout) → index.html, style.css → sw.js por último.

## v35-11
- Campos de preço (Preço da cota e PM do ativo na data): "23.500" passa a ser lido como 23,5 (antes virava 23.500). Ao editar, um PM claramente absurdo (100x o preço) volta vazio para redigitar.

## v35-12
- Impressão do Histórico: a tabela agora cabe na largura da folha (A4 deitado), sem cortar PM REAL, EXPIRA e P&L.

## v35-13
- Estilos: pontas das barras agora dão preto puro e branco puro (fundo e cartões; o modo claro/escuro acompanha e o texto se ajusta). Destaque na ponta branca fica branco. Botões continuam em cinza nas pontas (texto branco precisa de contraste). Bolinhas de prévia mostram a cor escolhida na barra.
- Impressão do Histórico: sem quebrar números no meio; cabe em folha em pé ou deitada.

## v35-14
- Impressão do Histórico: letra menor para caber em qualquer folha sem quebrar números, colunas numéricas alinhadas à direita e ajuste automático de escala se a tabela ainda passar da largura (js/layout.js).

## v35-15
- Bolsas (tarja): agora 12 — EUA (NYSE/Nasdaq), Xangai, Tóquio, Euronext, Shenzhen, Hong Kong, Toronto, Taiwan, Índia, B3, Londres e Frankfurt. Asiáticas com intervalo de almoço; sufixos Yahoo (.SS .SZ .T .HK .TO .TW .NS/.BO .PA/.AS/.LS…) apontam para a bolsa certa. Horários por tabela, "estim." (feriados locais não considerados, só os principais).

## v35-16
- Impressão do Histórico: removido o ajuste automático de escala (js/layout.js), que encolhia demais a tabela no iPhone; cabeçalho da tabela repete em cada página.
