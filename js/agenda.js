// agenda.js — núcleo: instrumento, formulário, gravar, editar, filtrar, P&L, processar

    // ===== MOEDA DA OPERAÇÃO (formulário de Registro) =====
    let formMoedaSelecionada = 'USD';
    function formSetMoeda(m) {
        formMoedaSelecionada = m;
        ['USD','EUR','BRL'].forEach(k => {
            document.getElementById('formMoeda' + k).classList.toggle('active', k === m);
        });
    }

    // ===== INSTRUMENTO =====
    function toggleInstrumentoPopup(event) {
        if (event) event.stopPropagation();
        const popup = document.getElementById('popupInstrumento');
        popup.style.display = (popup.style.display === 'flex') ? 'none' : 'flex';
    }
    // Tipos do Registro. FII e REIT são salvos como instrumento 'ACAO' + campo `classe`
    // (assim posições, totais e pizza continuam a tratá-los como renda variável).
    const TIPOS_INSTRUMENTO = {
        ACAO:  { txt: '📊 AÇÃO',  trig: 'btn-trigger-acao',  pop: 'popBtnAcao',  ativo: 'active-acao' },
        OPCAO: { txt: '🎲 OPÇÃO', trig: 'btn-trigger-opcao', pop: 'popBtnOpcao', ativo: 'active-opcao' },
        FII:   { txt: '🏢 FII',   trig: 'btn-trigger-fii',   pop: 'popBtnFii',   ativo: 'active-fii' },
        REIT:  { txt: '🏙️ REIT',  trig: 'btn-trigger-reit',  pop: 'popBtnReit',  ativo: 'active-reit' },
        ETF:   { txt: '🧺 ETF',   trig: 'btn-trigger-etf',   pop: 'popBtnEtf',   ativo: 'active-etf' }
    };
    function classeDoItem(op) { return op.classe || 'ACAO'; }
    // ticker -> classe ('ACAO' | 'FII' | 'REIT' | 'ETF'), pela operação mais recente de cada ativo
    function classePorTicker() {
        const mapa = {};
        [...agenda].sort((x, y) => {
            const dx = x.data.split('/').reverse().join('-'), dy = y.data.split('/').reverse().join('-');
            return dx !== dy ? (dx < dy ? -1 : 1) : x.id - y.id;
        }).forEach(op => { if (op.instrumento === 'ACAO') mapa[op.ticker] = classeDoItem(op); });
        return mapa;
    }
    // Quantidade com casas decimais: arredonda a 6 casas para não acumular erro de vírgula flutuante
    function arredQtd(n) { return Math.round((Number(n) || 0) * 1e6) / 1e6; }
    function fmtQtd(n) { return String(arredQtd(n)); }

    // Qual formulário aparece no Novo movimento: 'MOV' (ação/opção/FII/REIT/ETF), 'RF' (Renda Fixa) ou 'RESERVA'
    function mostrarFormulario(qual) {
        const mov = document.getElementById('secFormMovimento'), rf = document.getElementById('secFormRF'), rs = document.getElementById('secFormReserva');
        if (mov) mov.style.display = qual === 'MOV' ? '' : 'none';
        if (rf) rf.style.display = qual === 'RF' ? '' : 'none';
        if (rs) rs.style.display = qual === 'RESERVA' ? '' : 'none';
        document.getElementById('popupInstrumento').style.display = 'none';
        if (qual === 'MOV') return;
        const trigger = document.getElementById('idBtnInstrumentoTrigger');
        trigger.classList.remove('btn-trigger-padrao', ...Object.values(TIPOS_INSTRUMENTO).map(t => t.trig));
        trigger.classList.add('btn-trigger-padrao');
        trigger.innerHTML = qual === 'RF' ? '💰 RENDA FIXA' : '💵 RESERVA';
        if (qual === 'RESERVA' && typeof renderizarFormReserva === 'function') renderizarFormReserva();
    }
    // Ao fechar o Novo movimento volta ao formulário de movimento (e ao instrumento que estava)
    function restaurarFormularioMovimento() {
        const rf = document.getElementById('secFormRF'), rs = document.getElementById('secFormReserva');
        if ((rf && rf.style.display !== 'none') || (rs && rs.style.display !== 'none')) {
            if (typeof cancelarEdicaoRendaFixa === 'function') cancelarEdicaoRendaFixa();
            selecionarInstrumento(document.getElementById('instrumento').value || 'ACAO');
        }
    }

    function selecionarInstrumento(tipo) {
        mostrarFormulario('MOV');
        document.getElementById('instrumento').value = tipo;
        localStorage.setItem('agenda_instrumento_ativo', tipo);
        const trigger = document.getElementById('idBtnInstrumentoTrigger');
        trigger.classList.remove('btn-trigger-padrao', ...Object.values(TIPOS_INSTRUMENTO).map(t => t.trig));
        Object.values(TIPOS_INSTRUMENTO).forEach(t => { const b = document.getElementById(t.pop); if (b) b.classList.remove(t.ativo); });
        const cfg = TIPOS_INSTRUMENTO[tipo];
        if (cfg) {
            const b = document.getElementById(cfg.pop); if (b) b.classList.add(cfg.ativo);
            trigger.innerHTML = cfg.txt; trigger.classList.add(cfg.trig);
        } else {
            trigger.innerHTML = "🎸 Instrumento"; trigger.classList.add('btn-trigger-padrao');
        }
        document.getElementById('popupInstrumento').style.display = 'none';
        toggleOptionFields();
    }

    // ===== ANIMAIS =====
    function setDirecaoPorAnimal(d) {
        document.getElementById('direcao').value = d;
        atualizarEstiloDirecao(); ajustarLabelsDinamicos();
    }
    function atualizarEstiloDirecao() {
        const dir = document.getElementById('direcao').value;
        const sel = document.getElementById('direcao');
        const bt = document.getElementById('btnTouro');
        const bu = document.getElementById('btnUrso');
        const bd = document.getElementById('btnDiv');
        bt.classList.toggle('active', dir === 'COMPRA');
        bu.classList.toggle('active', dir === 'VENDA');
        if (bd) bd.classList.toggle('active', dir === 'DIVIDENDO');
        sel.className = "direcao-balao " + (dir === 'VENDA' ? "direcao-venda" : "direcao-compra");
        aplicarModoDividendo();
    }
    // No modo Dividendo só interessa a data, o ativo e o valor recebido: esconde cotas/preço/PM.
    function aplicarModoDividendo() {
        const inst = document.getElementById('instrumento').value;
        const div = inst !== 'OPCAO' && document.getElementById('direcao').value === 'DIVIDENDO';
        document.getElementById('containerQtd').style.display = div ? 'none' : '';
        document.getElementById('containerPrecoRef').style.display = div ? 'none' : '';
        if (inst !== 'OPCAO') document.getElementById('containerPrecoMedioData').style.display = div ? 'none' : 'flex';
    }

    // ===== PRÊMIO =====
    function calcularPremioUnitarioDinamico() {
        if (document.getElementById('instrumento').value !== 'OPCAO') return;
        const qtd = lerNumero(document.getElementById('qtdAcoes').value);
        const fin = lerNumero(document.getElementById('valorFinanceiro').value);
        const box = document.getElementById('boxPremioUnitario');
        box.innerText = (qtd > 0 && fin >= 0) ? `${simboloMoeda(formMoedaSelecionada)}${fmtNum(fin/qtd)} /ação` : `${simboloMoeda(formMoedaSelecionada)}0,00 /ação`;
    }

    // ===== CAMPOS DINÂMICOS =====
    function toggleOptionFields() {
        const inst = document.getElementById('instrumento').value;
        const ccp = document.getElementById('containerCallPut');
        const cpmd = document.getElementById('containerPrecoMedioData');
        const cvo = document.getElementById('containerVagaOpcao');
        const cf = document.getElementById('containerFinanceiro');
        const cd = document.getElementById('containerDirecao');
        const cde = document.getElementById('containerDataExercicio');
        const cpf = document.getElementById('containerPremioFechamento');
        const so = document.getElementById('tipoOpcao');
        // Botão 💰 Dividendo e opções da Direção dependem do instrumento
        const bd = document.getElementById('btnDiv');
        if (bd) bd.style.display = inst === 'OPCAO' ? 'none' : '';
        const selDir = document.getElementById('direcao');
        const dirAtual = selDir.value;
        selDir.innerHTML = inst === 'OPCAO'
            ? '<option value="VENDA">Venda/Rolagem (Recebe Prêmio)</option><option value="COMPRA">Compra (Aloca Capital)</option>'
            : '<option value="COMPRA">Compra (Aloca Capital)</option><option value="VENDA">Venda (Realiza Capital)</option><option value="DIVIDENDO">Dividendo (Recebido)</option>';
        selDir.value = [...selDir.options].some(o => o.value === dirAtual) ? dirAtual : (inst === 'OPCAO' ? 'VENDA' : 'COMPRA');
        if (inst !== 'OPCAO') {
            ccp.style.display='none'; cvo.style.display='none'; cpmd.style.display='flex'; so.disabled=true;
            cde.style.display='none'; cpf.style.display='none';
            cd.classList.add('span-full'); cf.classList.add('span-full');
            if (!idItemEditando) document.getElementById('direcao').value = 'COMPRA';
        } else {
            ccp.style.display='flex'; cpmd.style.display='none'; cvo.style.display='flex'; so.disabled=false;
            cde.style.display='flex'; cpf.style.display='flex';
            cd.classList.remove('span-full'); cf.classList.remove('span-full');
            if (!idItemEditando) document.getElementById('direcao').value = 'VENDA';
            calcularPremioUnitarioDinamico();
        }
        atualizarEstiloDirecao(); ajustarLabelsDinamicos();
    }

    // ===== DATA DO EXERCÍCIO (DIAS RESTANTES) =====
    function atualizarDiasExercicio() {
        const val = document.getElementById('dataExercicio').value;
        const info = document.getElementById('infoDiasExercicio');
        if (!val) { info.innerText = ''; return; }
        const hoje = new Date(); hoje.setHours(0,0,0,0);
        const dExp = new Date(val + 'T00:00:00');
        const diffDias = Math.round((dExp - hoje) / 86400000);
        if (diffDias > 1) info.innerHTML = `⏳ Faltam <b style="color:var(--pos);">${diffDias} dias</b> para a expiração`;
        else if (diffDias === 1) info.innerHTML = `⏳ Falta <b style="color:var(--gold2);">1 dia</b> para a expiração`;
        else if (diffDias === 0) info.innerHTML = `⚠️ <b style="color:var(--gold2);">Expira hoje!</b>`;
        else info.innerHTML = `🔴 <b style="color:var(--neg);">Expirada há ${Math.abs(diffDias)} dia(s)</b>`;
    }
    function ajustarLabelsDinamicos() {
        const inst = document.getElementById('instrumento').value;
        const dir = document.getElementById('direcao').value;
        const lf = document.getElementById('labelFinanceiro');
        const ifin = document.getElementById('valorFinanceiro');
        const lp = document.getElementById('labelPrecoRef');
        const lv = document.getElementById('labelVagaDinamica');
        const lq = document.getElementById('labelQtd');
        if (inst !== 'OPCAO') {
            const ehFundo = inst === 'FII' || inst === 'REIT' || inst === 'ETF';
            lq.innerText = ehFundo ? "Cotas" : "Qtd. Ações";
            lp.innerText = ehFundo ? "Preço da Cota ($)" : "Preço da Ação ($)";
            if (dir === 'DIVIDENDO') { lf.innerText = "Dividendo Recebido ($)"; ifin.style.color = "var(--pos)"; }
            else { lf.innerText = "Valor Financeiro ($)"; ifin.style.color = "var(--tx)"; }
        }
        else {
            lq.innerText = "Qtd. Ações (Lote)";
            lp.innerText="Preço Ref. Strike ($)";
            if (dir === 'VENDA') { lf.innerText="Prêmio Recebido ($)"; lv.innerText="Prêmio Rec. / Ação ($)"; ifin.style.color="var(--pos)"; }
            else { lf.innerText="Prêmio Pago ($)"; lv.innerText="Prêmio Pago / Ação ($)"; ifin.style.color="var(--neg)"; }
        }
    }


    // ===== GRAVAR =====
    document.getElementById('agendaForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const ticker = document.getElementById('ativo').value.toUpperCase().trim();
        const dataRaw = document.getElementById('dataOp').value;
        const dataFormatada = dataRaw.split('-').reverse().join('/');
        const direcao = document.getElementById('direcao').value;
        const tipoSel = document.getElementById('instrumento').value;   // ACAO | OPCAO | FII | REIT
        const instrumento = tipoSel === 'OPCAO' ? 'OPCAO' : 'ACAO';
        const classe = (tipoSel === 'FII' || tipoSel === 'REIT' || tipoSel === 'ETF') ? tipoSel : 'ACAO';
        const ehDividendo = instrumento === 'ACAO' && direcao === 'DIVIDENDO';
        const tipoOpcao = instrumento === 'OPCAO' ? document.getElementById('tipoOpcao').value : 'N/A';
        const preco = lerNumero(document.getElementById('precoAtivo').value);
        const qtd = arredQtd(lerNumero(document.getElementById('qtdAcoes').value));
        const valorBruto = lerNumero(document.getElementById('valorFinanceiro').value);
        const precoMedioData = (instrumento === 'ACAO' && !ehDividendo) ? lerNumero(document.getElementById('precoMedioData').value) : 0;
        const dataExercicio = instrumento === 'OPCAO' ? document.getElementById('dataExercicio').value : '';
        const premioFechamentoRaw = instrumento === 'OPCAO' ? document.getElementById('premioFechamento').value : '';
        const premioFechamento = premioFechamentoRaw.trim() !== '' ? lerNumero(premioFechamentoRaw) : null;

        if (ehDividendo && !(valorBruto > 0)) { alert('Indique o valor do dividendo recebido.'); return; }
        let valorEfeito = 0, qtdEfeito = 0, dividendo = 0;
        let precoGravar = preco, qtdGravar = qtd;
        if (ehDividendo) {
            // Dividendo não mexe em cotas nem em preço médio: só regista o valor recebido
            dividendo = valorBruto; precoGravar = 0; qtdGravar = 0;
        } else if (instrumento === 'OPCAO') {
            valorEfeito = (direcao === 'VENDA') ? -valorBruto : valorBruto; qtdEfeito = 0;
        } else {
            if (direcao === 'COMPRA') { valorEfeito = valorBruto; qtdEfeito = qtd; }
            else { valorEfeito = -valorBruto; qtdEfeito = -qtd; }
        }

        if (idItemEditando !== null) {
            const idx = agenda.findIndex(i => i.id === idItemEditando);
            if (idx !== -1) {
                agenda[idx] = { ...agenda[idx], ticker, data: dataFormatada, direcao, instrumento, classe, dividendo, tipoOpcao, preco: precoGravar, qtdOriginal: qtdGravar, qtdEfeito, valorEfeito, precoMedioData, dataExercicio, premioFechamento, moeda: formMoedaSelecionada };
            }
            idItemEditando = null;
            document.getElementById('btnSubmitForm').innerText = "Gravar na Agenda";
            document.getElementById('btnSubmitForm').classList.remove('btn-edit-mode');
            document.getElementById('tituloFormulario').innerText = "✍️ Registrar Movimento";
        } else {
            agenda.push({ id: Date.now() + Math.floor(Math.random()*1000), ticker, data: dataFormatada, direcao, instrumento, classe, dividendo, tipoOpcao, preco: precoGravar, qtdOriginal: qtdGravar, qtdEfeito, valorEfeito, precoMedioData, dataExercicio, premioFechamento, moeda: formMoedaSelecionada });
        }

        persistirDadosAgenda(agenda);
        document.getElementById('zonaExportacao').style.display = 'none';
        atualizarListaFiltros();
        processarAgenda();
        document.getElementById('agendaForm').reset();
        formSetMoeda('USD');

        // Data automática após reset
        document.getElementById('dataOp').value = new Date().toISOString().split('T')[0];
        document.getElementById('infoDiasExercicio').innerText = '';

        // Botão instrumento volta ao padrão
        const trigBtn = document.getElementById('idBtnInstrumentoTrigger');
        trigBtn.classList.remove('btn-trigger-acao','btn-trigger-opcao');
        trigBtn.classList.add('btn-trigger-padrao');
        trigBtn.innerHTML = '🎸 Instrumento';

        iniciarTickerLoop();
        fecharModalRegisto();
    });

    // ===== EDIÇÃO =====
    function prepararEdicao(idUnico) {
        const item = agenda.find(op => op.id === idUnico);
        if (!item) return;
        idItemEditando = item.id;
        formSetMoeda(item.moeda || 'USD');
        const partes = item.data.split('/');
        if (partes.length === 3) document.getElementById('dataOp').value = `${partes[2]}-${partes[1]}-${partes[0]}`;
        document.getElementById('ativo').value = item.ticker;
        selecionarInstrumento(item.instrumento === 'OPCAO' ? 'OPCAO' : classeDoItem(item));
        if (item.instrumento === 'OPCAO') {
            document.getElementById('tipoOpcao').value = item.tipoOpcao;
            document.getElementById('dataExercicio').value = item.dataExercicio || '';
            document.getElementById('premioFechamento').value = (item.premioFechamento !== null && item.premioFechamento !== undefined) ? fmtCampoValor(item.premioFechamento) : '';
            atualizarDiasExercicio();
        } else document.getElementById('precoMedioData').value = fmtCampoValor(item.precoMedioData || 0, 3);
        document.getElementById('direcao').value = item.direcao;
        document.getElementById('precoAtivo').value = fmtCampoValor(item.preco);
        document.getElementById('qtdAcoes').value = fmtCampoValor(item.qtdOriginal, 0);
        document.getElementById('valorFinanceiro').value = fmtCampoValor(item.direcao === 'DIVIDENDO' ? item.dividendo : Math.abs(item.valorEfeito));
        atualizarEstiloDirecao(); ajustarLabelsDinamicos();
        if (item.instrumento === 'OPCAO') calcularPremioUnitarioDinamico();
        document.getElementById('tituloFormulario').innerText = "✏️ Modo de Edição Ativo";
        document.getElementById('btnSubmitForm').innerText = "Atualizar Movimento";
        document.getElementById('btnSubmitForm').classList.add('btn-edit-mode');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        abrirModalRegisto();
    }

    function excluirItem(idUnico) {
        if (confirm('Tem certeza que deseja excluir esta operação?')) {
            agenda = agenda.filter(i => i.id !== idUnico);
            persistirDadosAgenda(agenda);
            if (idItemEditando === idUnico) {
                idItemEditando = null;
                document.getElementById('agendaForm').reset();
                document.getElementById('dataOp').value = new Date().toISOString().split('T')[0];
                document.getElementById('btnSubmitForm').innerText = "Gravar na Agenda";
                document.getElementById('btnSubmitForm').classList.remove('btn-edit-mode');
                document.getElementById('tituloFormulario').innerText = "✍️ Registrar Movimento";
            }
            document.getElementById('zonaExportacao').style.display = 'none';
            atualizarListaFiltros(); processarAgenda(); iniciarTickerLoop();
        }
    }

    // ===== FILTROS =====
    function atualizarListaFiltros(forcar = '') {
        const sel = document.getElementById('filtroAtivo');
        const anterior = forcar || sel.value || 'TODOS';
        const tickers = ['TODOS', ...new Set(agenda.map(i => i.ticker))];
        sel.innerHTML = '';
        tickers.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t; opt.innerText = t;
            if (t === anterior) opt.selected = true;
            sel.appendChild(opt);
        });
    }

    document.getElementById('filtroAtivo').addEventListener('change', function() {
        processarAgenda(); desenharPizza();
    });

    // Formata um valor NA MOEDA DO PRÓPRIO ATIVO (sem converter para a moeda de exibição).
    // Usado no Histórico, para PM, preço, fluxo e capital ficarem todos na mesma moeda (R$ para B3, $ para EUA, € ...).
    function formatarNativo(valor, moeda, casas) {
        casas = (casas === undefined) ? 2 : casas;
        return simboloMoeda(moeda || 'USD') + fmtNum(valor, casas);
    }

    // Símbolo que a Yahoo entende: ativos da B3 (moeda BRL) precisam do sufixo .SA
    function tickerYahooDoAtivo(ticker, moeda) {
        if (moeda === 'BRL' && ticker.indexOf('.') === -1) return ticker + '.SA';
        return ticker;
    }

    // Preço atual do ativo filtrado: mostra dentro do retângulo "Ativo" e a variação sobre o PM no cartão do PM
    let precoAtivoPedido = 0;
    async function atualizarPrecoAtivoFiltrado() {
        const el = document.getElementById('precoAtualAtivo');
        const elVar = document.getElementById('resumoPMvar');
        if (!el) return;
        const filtro = document.getElementById('filtroAtivo').value || 'TODOS';
        if (filtro === 'TODOS') { el.textContent = ''; if (elVar) elVar.textContent = ''; return; }
        const moeda = (agenda.find(i => i.ticker === filtro) || {}).moeda || 'USD';
        const meu = ++precoAtivoPedido;
        el.style.color = 'var(--tx2)'; el.textContent = '…';
        let dados = null;
        try { dados = await buscarPrecoYahoo(tickerYahooDoAtivo(filtro, moeda)); } catch (e) {}
        if (!dados && moeda === 'BRL') { try { dados = await buscarPrecoYahoo(filtro); } catch (e) {} }
        if (meu !== precoAtivoPedido) return; // o filtro mudou enquanto esperava
        if (!dados || !dados.preco) { el.style.color = 'var(--tx3)'; el.textContent = '—'; if (elVar) elVar.textContent = ''; return; }
        el.style.color = dados.variacao > 0 ? 'var(--pos)' : (dados.variacao < 0 ? 'var(--neg)' : 'var(--tx5)');
        el.textContent = formatarNativo(dados.preco, moeda);
        el.title = 'Preço atual' + (dados.variacao ? ' (' + (dados.variacao > 0 ? '+' : '') + fmtNum(dados.variacao) + '% no dia)' : '');
        const pm = parseFloat(el.dataset.pm || '0');
        if (elVar) {
            if (pm > 0) {
                const v = (dados.preco / pm - 1) * 100;
                elVar.style.color = v >= 0 ? 'var(--pos)' : 'var(--neg)';
                elVar.textContent = (v >= 0 ? '▲ +' : '▼ ') + fmtNum(v, 1) + '% atual vs PM';
            } else { elVar.textContent = ''; }
        }
    }
    setInterval(() => {
        const aba = document.getElementById('aba-historico');
        if (aba && aba.classList.contains('active') && !document.hidden) atualizarPrecoAtivoFiltrado();
    }, 60000);

    // ===== P&L REALIZADO (SÓ QUANDO PRÊMIO DE FECHAMENTO FOI PREENCHIDO) =====
    function gerarCelulaPnL(op) {
        if (op.instrumento !== 'OPCAO' || op.premioFechamento === null || op.premioFechamento === undefined || isNaN(op.premioFechamento)) {
            return '<td style="color:#475569;">—</td>';
        }
        const valorBruto = Math.abs(op.valorEfeito);
        const pnl = op.direcao === 'VENDA' ? (valorBruto - op.premioFechamento) : (op.premioFechamento - valorBruto);
        const cor = pnl >= 0 ? '#34d399' : '#f87171';
        const sinal = pnl >= 0 ? '+' : '-';
        return `<td style="color:${cor};font-weight:700;">${sinal}${formatarNativo(Math.abs(pnl), op.moeda)}</td>`;
    }

    // ===== CÉLULA DE EXPIRAÇÃO (SÓ OPÇÕES) =====
    function gerarCelulaExercicio(op) {
        if (op.instrumento !== 'OPCAO' || !op.dataExercicio) return '<td style="color:#475569;">—</td>';
        const hoje = new Date(); hoje.setHours(0,0,0,0);
        const dExp = new Date(op.dataExercicio + 'T00:00:00');
        const diffDias = Math.round((dExp - hoje) / 86400000);
        const dataDisplay = op.dataExercicio.split('-').reverse().join('/').substring(0,5);
        let cor;
        if (diffDias < 0) cor = '#f87171';
        else if (diffDias <= 3) cor = '#f87171';
        else if (diffDias <= 10) cor = '#fbbf24';
        else cor = '#34d399';
        const txt = diffDias < 0 ? `${dataDisplay} (exp.)` : `${dataDisplay} (${diffDias}d)`;
        return `<td style="color:${cor};font-weight:700;white-space:nowrap;">${txt}</td>`;
    }


    // ===== ALERTA DE OPÇÕES PRÓXIMAS DA EXPIRAÇÃO (≤3 dias) =====
    function atualizarAlertaExpiracao() {
        const alertaEl = document.getElementById('alertaExpiracao');
        if (!alertaEl) return;
        const hoje = new Date(); hoje.setHours(0,0,0,0);
        const proximas = agenda.filter(op => {
            if (op.instrumento !== 'OPCAO' || !op.dataExercicio) return false;
            const dExp = new Date(op.dataExercicio + 'T00:00:00');
            const diff = Math.round((dExp - hoje) / 86400000);
            return diff >= 0 && diff <= 3;
        }).sort((a,b) => a.dataExercicio.localeCompare(b.dataExercicio));

        if (proximas.length === 0) { alertaEl.style.display = 'none'; alertaEl.innerHTML = ''; return; }

        const itens = proximas.map(op => {
            const dExp = new Date(op.dataExercicio + 'T00:00:00');
            const diff = Math.round((dExp - hoje) / 86400000);
            const txtDias = diff === 0 ? 'HOJE' : (diff === 1 ? '1 dia' : `${diff} dias`);
            return `<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px;">
                <span><b style="color:var(--gold2);">${op.ticker}</b> ${op.tipoOpcao} · strike $${fmtNum(op.preco)}</span>
                <span style="color:var(--neg);font-weight:700;">${txtDias}</span>
            </div>`;
        }).join('');

        alertaEl.innerHTML = `<div style="font-weight:800;color:var(--neg);font-size:12px;margin-bottom:4px;">⚠️ OPÇÕES PRÓXIMAS DA EXPIRAÇÃO</div>${itens}`;
        alertaEl.style.display = 'block';
    }

    // ===== POSIÇÕES DE AÇÕES — derivadas automaticamente do Histórico =====
    // Substitui a antiga lista manual: soma qtdEfeito de todas as operações tipo
    // AÇÃO por ticker, na ordem cronológica. Se der zero ou negativo, a posição
    // já foi encerrada e não aparece. Roda de novo sempre que chamada — nunca
    // fica desatualizada quando um item é adicionado, editado ou apagado.
    // Sem cotação (Yahoo não achou o ticker, ex.: ativo fora dos EUA sem sufixo): usa o preço da última
    // compra/venda do Histórico, para o ativo não sumir da pizza nem dos totais. Devolve 0 se nunca houve operação.
    function precoUltimaOperacao(ticker) {
        let melhor = null, dm = '';
        agenda.forEach(op => {
            if (op.ticker !== ticker || op.instrumento !== 'ACAO' || !(op.preco > 0) || op.direcao === 'DIVIDENDO') return;
            const d = op.data.split('/').reverse().join('-');
            if (!melhor || d > dm || (d === dm && op.id > melhor.id)) { melhor = op; dm = d; }
        });
        return melhor ? melhor.preco : 0;
    }
    function calcularAcoesDetidas() {
        const posicoes = {};
        const ordenada = [...agenda].sort((a, b) => {
            const da = a.data.split('/').reverse().join('-');
            const db = b.data.split('/').reverse().join('-');
            if (da !== db) return da < db ? -1 : 1;
            return a.id - b.id;
        });
        ordenada.forEach(op => {
            if (op.instrumento !== 'ACAO') return;
            if (!posicoes[op.ticker]) posicoes[op.ticker] = { qtd: 0, moeda: op.moeda || 'USD' };
            posicoes[op.ticker].qtd = arredQtd(posicoes[op.ticker].qtd + op.qtdEfeito);
            posicoes[op.ticker].moeda = op.moeda || 'USD';
        });
        return Object.keys(posicoes)
            .filter(t => posicoes[t].qtd > 0)
            .map(t => ({ ticker: t, qtd: posicoes[t].qtd, moeda: posicoes[t].moeda }));
    }

    // ===== OPÇÕES VENDIDAS EM ABERTO — derivadas automaticamente do Histórico =====
    // Substitui a antiga lista manual POSICOES_CONSOLIDADAS.opcoesVendidas (estado.js).
    // (Hoje nenhum cartão/gráfico usa esta lista — as opções passaram a ser só informativas.
    // Fica disponível para futuras telas, ex: lista de posições abertas.)
    // Considera "aberta" uma venda de opção que: ainda não tem prêmio de fechamento
    // registrado (não foi recomprada/rolada) E ainda não passou da data de exercício.
    // Roda de novo sempre que chamada — nunca fica desatualizada quando um item é
    // adicionado, editado (ex: preencher o prêmio de fechamento) ou apagado.
    function calcularOpcoesVendidas() {
        const hoje = new Date(); hoje.setHours(0,0,0,0);
        return agenda
            .filter(op =>
                op.instrumento === 'OPCAO' &&
                op.direcao === 'VENDA' &&
                (op.premioFechamento === null || op.premioFechamento === undefined) &&
                op.dataExercicio &&
                new Date(op.dataExercicio + 'T00:00:00') >= hoje
            )
            .map(op => ({
                ticker: op.ticker,
                strike: op.preco,
                tipo: op.tipoOpcao === 'CALL' ? 'C' : 'P',
                vencimento: op.dataExercicio,
                contratos: op.qtdOriginal / 100,
                moeda: op.moeda || 'USD'
            }));
    }

    // ===== GANHO ACUMULADO (LÍQUIDO) DAS OPÇÕES — TODO o histórico de vendas de CALL/PUT =====
    // Soma TODA venda de opção já registrada (aberta, fechada ou expirada):
    //     prêmio recebido  −  prêmio pago na recompra (campo "Prêmio no Fechamento", se houver)
    // É a mesma conta da coluna P&L do Histórico (ver gerarCelulaPnL), só que somada de tudo.
    // Opções ainda abertas ou expiradas sem recompra contam o prêmio inteiro; rolagens descontam
    // o que custou fechar a anterior. O resultado pode ser negativo (rolagem feita com prejuízo).
    // Só informativo: não entra em nenhuma soma do patrimônio.
    // Cada operação é convertida pra USD conforme sua própria moeda (op.moeda), pra não
    // misturar BRL/EUR com USD.
    function calcularGanhoAcumuladoOpcoes() {
        return agenda
            .filter(op => op.instrumento === 'OPCAO' && op.direcao === 'VENDA')
            .reduce((total, op) => {
                const recebido = Math.abs(op.valorEfeito);
                const temFechamento = op.premioFechamento !== null && op.premioFechamento !== undefined && !isNaN(op.premioFechamento);
                const recompra = temFechamento ? op.premioFechamento : 0;
                return total + converterParaUSD(recebido - recompra, op.moeda || 'USD');
            }, 0);
    }

    // ===== SUA POSIÇÃO NUM ATIVO (usada na ficha do ativo) =====
    // Aceita o ticker do app ("BBAS3") ou o símbolo da Yahoo ("BBAS3.SA"). Tudo na moeda do próprio ativo.
    // Mesmas contas do Histórico: capital = soma dos valorEfeito (já desconta prêmios de opções) e PM = capital ÷ cotas.
    function tickerDaAgenda(simbolo) {
        const s = String(simbolo || '').toUpperCase(), base = s.replace(/\.SA$/, '');
        const achado = agenda.find(i => { const t = String(i.ticker).toUpperCase(); return t === s || t.replace(/\.SA$/, '') === base; });
        return achado ? achado.ticker : null;
    }
    function resumoPosicaoAtivo(simbolo) {
        const ticker = tickerDaAgenda(simbolo);
        if (!ticker) return null;
        const ops = agenda.filter(i => i.ticker === ticker);
        const moeda = (ops[0] && ops[0].moeda) || 'USD';
        const qtd = arredQtd(ops.reduce((s, i) => s + (i.qtdEfeito || 0), 0));
        const din = ops.reduce((s, i) => s + (i.valorEfeito || 0), 0);
        const divs = ops.filter(i => i.direcao === 'DIVIDENDO');
        const opcoes = ops.filter(i => i.instrumento === 'OPCAO' && i.direcao === 'VENDA');
        const ganhoOpcoes = opcoes.reduce((s, i) => {
            const fech = (i.premioFechamento !== null && i.premioFechamento !== undefined && !isNaN(i.premioFechamento)) ? i.premioFechamento : 0;
            return s + (Math.abs(i.valorEfeito) - fech);
        }, 0);
        return {
            ticker, moeda, qtd, capital: din, pm: qtd > 0 ? din / qtd : 0,
            dividendos: divs.reduce((s, i) => s + (i.dividendo || 0), 0), nDividendos: divs.length,
            ganhoOpcoes, nOpcoes: opcoes.length
        };
    }

    // ===== DIVIDENDOS RECEBIDOS (informativo) =====
    // Soma as operações "Dividendo". Com um ativo filtrado: valor na moeda do ativo + rendimento
    // acumulado sobre o capital alocado. Com "TODOS": total convertido para USD.
    function atualizarResumoDividendos(filtro, capitalAlocado, moedaAtivo) {
        const el = document.getElementById('resumoDividendos');
        if (!el) return;
        const divs = agenda.filter(op => op.direcao === 'DIVIDENDO' && (filtro === 'TODOS' || op.ticker === filtro));
        if (!divs.length) { el.style.display = 'none'; return; }
        let texto;
        if (filtro === 'TODOS') {
            const totalUSD = divs.reduce((s, op) => s + converterParaUSD(op.dividendo || 0, op.moeda || 'USD'), 0);
            texto = `💰 Dividendos recebidos (todos): <b>${formatarMoeda(totalUSD, 'USD')}</b> · ${divs.length} pagamento(s)`;
        } else {
            const total = divs.reduce((s, op) => s + (op.dividendo || 0), 0);
            const rend = capitalAlocado > 0 ? ` · rendimento s/ custo: <b>${fmtNum(total / capitalAlocado * 100)}%</b>` : '';
            texto = `💰 Dividendos de ${filtro}: <b>${formatarNativo(total, moedaAtivo)}</b> · ${divs.length} pagamento(s)${rend}`;
        }
        el.innerHTML = texto;
        el.style.display = 'block';
    }

    // ===== PROCESSAR AGENDA =====
    function processarAgenda() {
        const filtro = document.getElementById('filtroAtivo').value || 'TODOS';
        const filtroTipoEl = document.getElementById('filtroTipo');
        const filtroTipo = filtroTipoEl ? filtroTipoEl.value : 'TODOS';
        document.getElementById('badgeAtivo').innerText = filtro;
        const corpo = document.getElementById('tabelaCorpo');
        corpo.innerHTML = '';
        let dineroPorAtivo = {}, acoesPorAtivo = {};

        // Ordena cronologicamente (mais antiga primeiro) para calcular os acumulados corretamente,
        // mesmo que uma operação com data antiga seja inserida depois de outras mais recentes.
        const agendaOrdenada = [...agenda].sort((a, b) => {
            const da = a.data.split('/').reverse().join('-');
            const db = b.data.split('/').reverse().join('-');
            if (da !== db) return da < db ? -1 : 1;
            return a.id - b.id;
        });

        let linhasHTML = [];
        agendaOrdenada.forEach(op => {
            const t = op.ticker;
            if (!dineroPorAtivo[t]) { dineroPorAtivo[t] = 0; acoesPorAtivo[t] = 0; }
            dineroPorAtivo[t] += op.valorEfeito;
            acoesPorAtivo[t] = arredQtd(acoesPorAtivo[t] + op.qtdEfeito);
            const pmEvo = acoesPorAtivo[t] > 0 ? (dineroPorAtivo[t] / acoesPorAtivo[t]) : 0;
            const passaFiltroAtivo = (filtro === 'TODOS' || t === filtro);
            const passaFiltroTipo = (filtroTipo === 'TODOS')
                || (filtroTipo === 'ACAO' && op.instrumento === 'ACAO' && classeDoItem(op) === 'ACAO')
                || (filtroTipo === 'FII' && op.instrumento === 'ACAO' && classeDoItem(op) === 'FII')
                || (filtroTipo === 'REIT' && op.instrumento === 'ACAO' && classeDoItem(op) === 'REIT')
                || (filtroTipo === 'ETF' && op.instrumento === 'ACAO' && classeDoItem(op) === 'ETF')
                || (filtroTipo === 'DIV' && op.direcao === 'DIVIDENDO')
                || (filtroTipo === 'CALL' && op.instrumento === 'OPCAO' && op.tipoOpcao === 'CALL')
                || (filtroTipo === 'PUT' && op.instrumento === 'OPCAO' && op.tipoOpcao === 'PUT');
            if (passaFiltroAtivo && passaFiltroTipo) {
                const ehDiv = op.direcao === 'DIVIDENDO';
                const corValor = (ehDiv || op.valorEfeito < 0) ? 'text-green' : '';
                const sinal = (ehDiv || op.valorEfeito < 0) ? '+' : '-';
                const cls = classeDoItem(op);
                let badgeCls = ehDiv ? 'badge-div' : (op.instrumento === 'ACAO' ? (cls === 'FII' ? 'badge-fii' : cls === 'REIT' ? 'badge-reit' : cls === 'ETF' ? 'badge-etf' : 'badge-acao') : (op.tipoOpcao === 'PUT' ? 'badge-put' : 'badge-call'));
                let badgeTxt = ehDiv ? 'DIV ' + cls.replace('ACAO', 'AÇÃO') : (op.instrumento === 'ACAO' ? (cls === 'ACAO' ? 'AÇÃO' : cls) : op.tipoOpcao);
                let dirTxt = ehDiv ? '<span class="text-green">💰</span>' : (op.direcao === 'VENDA' ? '<span class="text-green">VD</span>' : '<span class="text-blue">CP</span>');
                let pmExib = op.instrumento === 'ACAO' && op.precoMedioData ? op.precoMedioData : pmEvo;
                const valorFluxo = ehDiv ? op.dividendo : Math.abs(op.valorEfeito);
                const sm = simboloMoeda(op.moeda);
                // STRIKE: só para opções. PREÇO: ação = preço da operação; opção = prêmio por ação; dividendo = valor por cota.
                const refTxt = (op.instrumento === 'OPCAO' && !ehDiv) ? `${sm}${fmtNum(op.preco)}` : '—';
                let precoTxt = '—';
                if (ehDiv) precoTxt = acoesPorAtivo[t] > 0 ? `${sm}${fmtNum(op.dividendo / acoesPorAtivo[t], 3)}<span style="font-size:8px;color:var(--tx3);">/cota</span>` : '—';
                else if (op.instrumento === 'OPCAO') precoTxt = op.qtdOriginal > 0 ? `${sm}${fmtNum(Math.abs(op.valorEfeito) / op.qtdOriginal)}` : '—';
                else precoTxt = `${sm}${fmtNum(op.preco)}`;
                linhasHTML.push(`<tr>
                    <td style="padding-left:8px;color:var(--tx3);">${op.data.substring(0,5)}</td>
                    <td class="text-amber tk-mv" onclick="abrirCopiarMover(${op.id})" title="Copiar ou mover para outra carteira"><b>${op.ticker}</b></td>
                    <td><span class="badge ${badgeCls}">${badgeTxt}</span></td>
                    <td>${dirTxt}</td>
                    <td>${refTxt}</td>
                    <td>${precoTxt}</td>
                    <td>${ehDiv ? '—' : fmtQtd(op.qtdOriginal)}</td>
                    <td class="${corValor}">${sinal}${formatarNativo(valorFluxo, op.moeda)}</td>
                    <td style="color:${acoesPorAtivo[t]>0?'var(--gold2)':'var(--tx3)'};font-weight:600;">${fmtQtd(acoesPorAtivo[t])}</td>
                    <td class="text-green" style="font-weight:700;">${simboloMoeda(op.moeda)}${fmtNum(pmExib, 3)}</td>
                    ${gerarCelulaExercicio(op)}
                    ${gerarCelulaPnL(op)}
                    <td class="col-acao" style="text-align:center;white-space:nowrap;">
                        <button onclick="prepararEdicao(${op.id})" class="btn-action btn-edit">Editar</button>
                        <button onclick="excluirItem(${op.id})" class="btn-action btn-delete">X</button>
                    </td></tr>`);
            }
        });
        // Exibe sempre as datas mais recentes no topo
        corpo.innerHTML = linhasHTML.reverse().join('');
        atualizarAlertaExpiracao();
        if (filtro === 'TODOS') {
            let total = 0; Object.keys(acoesPorAtivo).forEach(k => total += acoesPorAtivo[k]);
            document.getElementById('resumoTotalAplicado').innerText = "Selecione Ativo";
            document.getElementById('resumoTotalAplicado').style.color = "var(--tx2)";
            document.getElementById('resumoCapitalConv').textContent = '';
            document.getElementById('precoAtualAtivo').dataset.pm = '0';
            document.getElementById('resumoTotalAcoes').innerText = fmtQtd(total);
            document.getElementById('resumoPM').innerText = "Múltiplos Ativos";
            document.getElementById('resumoPM').style.color = "var(--tx2)";
            atualizarResumoDividendos('TODOS', 0, 'USD');
        } else {
            const din = dineroPorAtivo[filtro] || 0;
            const acoes = acoesPorAtivo[filtro] || 0;
            const pm = acoes > 0 ? (din / acoes) : 0;
            const moedaAtivo = (agenda.find(i => i.ticker === filtro) || {}).moeda || 'USD';
            document.getElementById('resumoTotalAplicado').innerText = formatarNativo(Math.max(0,din), moedaAtivo);
            // se o ativo não está na moeda de exibição, mostra o equivalente convertido em letra pequena
            document.getElementById('resumoCapitalConv').textContent = (moedaAtivo !== moedaExibicao && taxasCambio.EURUSD && taxasCambio.USDBRL && din > 0)
                ? '≈ ' + formatarMoeda(din, moedaAtivo) : '';
            document.getElementById('precoAtualAtivo').dataset.pm = String(pm);
            document.getElementById('resumoTotalAplicado').style.color = "var(--pos)";
            document.getElementById('resumoTotalAcoes').innerText = fmtQtd(acoes);
            document.getElementById('resumoPM').innerText = `${simboloMoeda(moedaAtivo)}${fmtNum(pm, 3)}`;
            document.getElementById('resumoPM').style.color = "var(--pos)";
            atualizarResumoDividendos(filtro, din, moedaAtivo);
        }
        atualizarPrecoAtivoFiltrado();
    }
