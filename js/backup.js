// backup.js — exportar CSV, backup mobile, importar, imprimir, limpar dados

    // ===== EXPORTAR PARA CSV/EXCEL =====
    function exportarCSV() {
        if (agenda.length === 0) { alert('Não existem dados para exportar.'); return; }
        const cabecalho = ['Data','Ativo','Instrumento','Tipo Opção','Direção','Preço/Strike','Qtd','Valor ($)','Prêmio Fechamento ($)','Data Exercício'];
        const linhasOrdenadas = [...agenda].sort((a, b) => {
            const da = a.data.split('/').reverse().join('-');
            const db = b.data.split('/').reverse().join('-');
            return da.localeCompare(db);
        });
        const linhas = linhasOrdenadas.map(op => [
            op.data,
            op.ticker,
            op.instrumento === 'ACAO' ? ((op.classe && op.classe !== 'ACAO') ? op.classe : 'AÇÃO') : 'OPÇÃO',
            op.instrumento === 'OPCAO' ? op.tipoOpcao : '',
            op.direcao,
            op.preco.toFixed(2),
            op.qtdOriginal,
            (op.direcao === 'DIVIDENDO' ? op.dividendo : op.valorEfeito).toFixed(2),
            (op.premioFechamento !== null && op.premioFechamento !== undefined) ? op.premioFechamento.toFixed(2) : '',
            op.dataExercicio ? op.dataExercicio.split('-').reverse().join('/') : ''
        ]);
        let csv = cabecalho.join(';') + '\n' + linhas.map(l => l.join(';')).join('\n');
        const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'agenda_patrimonial_' + _slugCarteira() + new Date().toISOString().split('T')[0] + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }


    // ===== BACKUP =====
    function exportarBackupMobile() {
        if (agenda.length === 0 && rendaFixa.length === 0 && watchlist.length === 0) {
            alert('Não existem dados para exportar.');
            return;
        }

        // Backup completo: junta tudo o que o app guarda separadamente
        // (antes só saía o "agenda", faltando Renda Fixa/Watchlist/Cash/Nome).
        const backupCompleto = {
            versao: 2,
            exportadoEm: new Date().toISOString(),
            agenda: agenda,
            rendaFixa: rendaFixa,
            watchlist: watchlist,
            cashTastytrade: localStorage.getItem('agenda_cash_tastytrade') || '',
            reservas: reservas,
            layout: (typeof layoutLer === 'function') ? layoutLer() : null,
            ownerName: localStorage.getItem('agenda_owner_name') || ''
        };

        const json = JSON.stringify(backupCompleto, null, 2);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'agenda_patrimonial_backup_' + _slugCarteira() + new Date().toISOString().split('T')[0] + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);

        // Mantém também o código na caixa de texto, como alternativa para copiar/colar.
        const c = document.getElementById('zonaExportacao');
        document.getElementById('txtBackup').value = json;
        c.style.display = 'block';
    }
    function copiarTextoBackup() {
        const c = document.getElementById('txtBackup'); c.select(); c.setSelectionRange(0,99999);
        try { navigator.clipboard.writeText(c.value); alert('Código copiado!'); document.getElementById('zonaExportacao').style.display='none'; }
        catch(e) { alert('Copie manualmente o texto selecionado.'); }
    }
    function importarBackup() { document.getElementById('fileInput').click(); }
    function processarArquivoBackup(event) {
        const f = event.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = function(e) {
            try {
                const d = JSON.parse(e.target.result);

                if (Array.isArray(d)) {
                    // Formato antigo: só o registro de operações (sem Renda Fixa/Watchlist/Reserva)
                    if (confirm('Backup antigo detectado (só o Registro — sem Renda Fixa/Watchlist/Reserva). O histórico atual será substituído. Continuar?')) {
                        agenda = d; agenda.forEach(i => { if(!i.id) i.id = Date.now()+Math.floor(Math.random()*1000); });
                        persistirDadosAgenda(agenda); idItemEditando = null;
                        document.getElementById('zonaExportacao').style.display='none';
                        atualizarListaFiltros('TODOS'); processarAgenda(); iniciarTickerLoop();
                        alert('Backup restaurado com sucesso!');
                    }
                } else if (d && typeof d === 'object' && Array.isArray(d.agenda)) {
                    // Formato completo (v2): Registro + Renda Fixa + Watchlist + Cash + Nome
                    if (confirm('Ao importar, TODOS os dados atuais (Registro, Renda Fixa, Watchlist, Reserva, Nome) serão substituídos pelo backup. Continuar?')) {
                        agenda = d.agenda;
                        agenda.forEach(i => { if(!i.id) i.id = Date.now()+Math.floor(Math.random()*1000); });
                        persistirDadosAgenda(agenda);

                        rendaFixa = Array.isArray(d.rendaFixa) ? d.rendaFixa : [];
                        persistirRendaFixa();

                        watchlist = Array.isArray(d.watchlist) ? d.watchlist : [];
                        persistirWatchlist();

                        // Reserva: formato novo (lista de contas) ou o antigo (um valor só, vira a conta "Reserva" em USD)
                        if (Array.isArray(d.reservas)) { reservas = d.reservas.filter(x => x && x.id); }
                        else { const v = parseNumeroFlexivel(d.cashTastytrade); reservas = v > 0 ? [{ id: Date.now(), nome: 'Reserva', valor: v, moeda: 'USD' }] : []; }
                        persistirReservas();
                        if (d.layout && Array.isArray(d.layout.ordem)) { layoutSalvar(d.layout); aplicarLayout(); }
                        if (d.ownerName) localStorage.setItem('agenda_owner_name', d.ownerName);

                        idItemEditando = null;
                        document.getElementById('zonaExportacao').style.display='none';
                        atualizarListaFiltros('TODOS'); processarAgenda(); iniciarTickerLoop();
                        carregarNomeProprietario(); carregarCashTastytrade();
                        renderizarRendaFixa();
                        if (document.getElementById('watchlistContainer')) renderizarWatchlist();
                        calcularTotaisConsolidados();
                        alert('Backup completo restaurado com sucesso!');
                    }
                } else {
                    alert('Arquivo inválido.');
                }
            } catch(e) { alert('Erro ao ler o arquivo.'); }
        };
        r.readAsText(f);
    }
    function imprimirSeguro() { if (agenda.length===0) { alert('Sem dados para imprimir.'); return; } fecharTela('telaDados'); mudarAba('historico'); setTimeout(()=>window.print(),300); }
    function limparTudo() {
        const nome = localStorage.getItem('agenda_owner_name') || "Proprietário";
        if (confirm('Tem certeza que deseja apagar todo o histórico?')) {
            if (confirm(nome + ', confirma a eliminação definitiva?')) {
                agenda = []; idItemEditando = null;
                localStorage.removeItem('agenda_operacional_data');
                document.getElementById('zonaExportacao').style.display='none';
                atualizarListaFiltros('TODOS'); processarAgenda(); iniciarTickerLoop();
                alert('Dados limpos. Backup de emergência preservado.');
            }
        }
    }
    function restaurarBackupOculto() {
        const d = localStorage.getItem('agenda_backup_seguranca');
        if (!d) { alert('Nenhum backup automático encontrado.'); return; }
        const b = JSON.parse(d);
        if (b.length === 0) { alert('Backup automático vazio.'); return; }
        if (confirm(`Encontramos ${b.length} operações em backup. Restaurar?`)) {
            agenda = b; localStorage.setItem('agenda_operacional_data', d);
            idItemEditando = null; atualizarListaFiltros('TODOS'); processarAgenda(); iniciarTickerLoop();
            alert('Histórico recuperado da Caixa Negra!');
        }
    }

    // nome da carteira aberta, seguro para nome de arquivo (a Principal não leva prefixo, como sempre)
    function _slugCarteira() { try { if (carteiraAtivaId === 'principal') return ''; return carteiraAtiva().nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') + '_'; } catch (e) { return ''; } }
