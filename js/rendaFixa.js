// rendaFixa.js — módulo de Renda Fixa

    // ===== RENDA FIXA =====
    // Interpreta valores digitados tanto no formato PT/EU (ponto = milhares, vírgula = decimal,
    // ex: "2.096,50") como no formato americano (vírgula = milhares, ponto = decimal, ex:
    // "2,096.50", como aparece nas apps de corretoras dos EUA) — sem depender do type="number"
    // do navegador, que só entende "." como decimal e distorcia valores como "2.096" ou "2,096".
    function parseNumeroFlexivel(str) {
        if (str === null || str === undefined) return 0;
        let s = String(str).trim();
        if (s === '') return 0;

        const temVirgula = s.includes(',');
        const temPonto = s.includes('.');

        if (temVirgula && temPonto) {
            // Os dois símbolos aparecem: o que estiver mais perto do fim é o decimal,
            // o outro é sempre aba de milhares (funciona em PT "2.096,50" e US "2,096.50")
            if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
                s = s.replace(/\./g, '').replace(',', '.');
            } else {
                s = s.replace(/,/g, '');
            }
        } else if (temVirgula || temPonto) {
            const sep = temVirgula ? ',' : '.';
            const partes = s.split(sep);
            if (partes.length > 2) {
                // Símbolo repetido (ex: "12.345.678"): só pode ser aba de milhares
                s = partes.join('');
            } else if (partes[1].length === 3) {
                // Uma única ocorrência com 3 dígitos a seguir = milhares (ex: "2.096" ou "2,096" = 2096)
                s = partes.join('');
            } else {
                // 1 ou 2 dígitos a seguir = decimal normal (ex: "12.50" ou "12,50" = 12,50)
                s = partes.join('.');
            }
        }

        const v = parseFloat(s);
        return isNaN(v) ? 0 : v;
    }

    let rendaFixa = JSON.parse(localStorage.getItem('agenda_renda_fixa')) || [];

    function persistirRendaFixa() {
        localStorage.setItem('agenda_renda_fixa', JSON.stringify(rendaFixa));
    }

    // Valor em EUR -> mostrado só na moeda da carteira (moedaExibicao). As moedas originais
    // aparecem pequenas, separadas (ver rfOrig), só quando diferem da moeda da carteira.
    function fmtEUR(v) { return formatarMoeda(v || 0, 'EUR'); }
    function rfOrig(valor, moeda) {   // texto pequeno com o valor na moeda original, ou '' se for a moeda da carteira
        moeda = moeda || 'EUR';
        if (moeda === moedaExibicao) return '';
        return '<small class="rf-orig">' + ({ EUR: '€', USD: '$', BRL: 'R$' }[moeda] || '') + fmtNum(valor) + '</small>';
    }
    // Capital de uma posição convertido para EUR (cada posição pode estar em EUR, USD ou BRL; sem câmbio, fica como está)
    function rfCapEUR(pos) {
        const m = pos.moeda || 'EUR', v = pos.capital || 0;
        if (m === 'EUR' || !taxasCambio.EURUSD) return v;
        if (m === 'USD') return v / taxasCambio.EURUSD;
        if (m === 'BRL' && taxasCambio.USDBRL) return v / taxasCambio.USDBRL / taxasCambio.EURUSD;
        return v;
    }
    function rfFatorNaData(pos, dataRef) {   // quanto o capital cresceu (juro composto diário)
        const inicio = new Date(pos.dataInicio + 'T00:00:00');
        const dias = Math.max(0, (dataRef - inicio) / 86400000);
        return Math.pow(Math.pow(1 + (pos.apy / 100), 1 / 365), dias);
    }

    // Valor acumulado (capital + juros) de uma posição numa data específica, com juro composto diário
    function valorRendaFixaNaData(pos, dataRef) {   // devolve sempre em EUR
        return rfCapEUR(pos) * rfFatorNaData(pos, dataRef);
    }

    let rfEditandoId = null;
    function adicionarRendaFixa() {
        const corretora = document.getElementById('rfCorretora').value.trim();
        const capital = parseNumeroFlexivel(document.getElementById('rfCapital').value);
        const apy = parseNumeroFlexivel(document.getElementById('rfApy').value);
        const dataInicio = document.getElementById('rfDataInicio').value;
        const moeda = (document.getElementById('rfMoeda') || {}).value || 'EUR';

        if (!corretora || !capital || capital <= 0 || !apy || apy < 0 || !dataInicio) {
            alert('Preencha corretora, capital, taxa anual (APY) e data de início corretamente.');
            return;
        }

        if (rfEditandoId !== null) {
            const pos = rendaFixa.find(p => p.id === rfEditandoId);
            if (pos) { pos.corretora = corretora; pos.capital = capital; pos.apy = apy; pos.dataInicio = dataInicio; pos.moeda = moeda; }
        } else {
            rendaFixa.push({ id: Date.now(), corretora, capital, apy, dataInicio, moeda });
        }
        persistirRendaFixa();
        limparFormRendaFixa();
        renderizarRendaFixa();
        if (typeof fecharModalRegisto === 'function') fecharModalRegisto();
    }
    function limparFormRendaFixa() {
        rfEditandoId = null;
        ['rfCorretora', 'rfCapital', 'rfApy', 'rfDataInicio'].forEach(id => { document.getElementById(id).value = ''; });
        const mo = document.getElementById('rfMoeda'); if (mo) mo.value = (typeof moedaExibicao !== 'undefined' ? moedaExibicao : 'EUR');
        const b = document.getElementById('rfBtnSalvar'); if (b) b.textContent = '➕ Adicionar Renda Fixa';
        const c = document.getElementById('rfBtnCancelar'); if (c) c.style.display = 'none';
        const t = document.getElementById('rfTituloForm'); if (t) t.textContent = '💰 Renda Fixa';
    }
    function cancelarEdicaoRendaFixa() { limparFormRendaFixa(); }
    // ✏️ na tela Renda Fixa: abre o Novo movimento na Renda Fixa com os dados da posição
    function editarRendaFixa(id) {
        const pos = rendaFixa.find(p => p.id === id); if (!pos) return;
        rfEditandoId = id;
        if (typeof abrirModalRegisto === 'function') abrirModalRegisto();
        if (typeof mostrarFormulario === 'function') mostrarFormulario('RF');
        document.getElementById('rfCorretora').value = pos.corretora;
        document.getElementById('rfCapital').value = fmtCampoValor(pos.capital);
        document.getElementById('rfApy').value = fmtCampoValor(pos.apy);
        document.getElementById('rfDataInicio').value = pos.dataInicio;
        document.getElementById('rfMoeda').value = pos.moeda || 'EUR';
        document.getElementById('rfBtnSalvar').textContent = '💾 Salvar alterações';
        document.getElementById('rfBtnCancelar').style.display = '';
        document.getElementById('rfTituloForm').textContent = '✏️ Editar Renda Fixa';
    }

    function removerRendaFixa(id) {
        if (!confirm('Remover esta posição de Renda Fixa?')) return;
        rendaFixa = rendaFixa.filter(p => p.id !== id);
        persistirRendaFixa();
        renderizarRendaFixa();
    }

    function renderizarRendaFixa() {
        const lista = document.getElementById('rfListaContainer');
        if (!lista) return; // seção ainda não está no DOM

        const hoje = new Date();
        hoje.setHours(0,0,0,0);

        let capitalTotal = 0, valorAtualTotal = 0, valorMesPassado = 0;
        const umMesAtras = new Date(hoje); umMesAtras.setMonth(umMesAtras.getMonth() - 1);

        lista.innerHTML = '';
        if (rendaFixa.length === 0) {
            lista.innerHTML = '<div class="rf-empty">Nenhuma posição de Renda Fixa registrada ainda.</div>';
        } else {
            rendaFixa.slice().sort((a,b) => new Date(b.dataInicio) - new Date(a.dataInicio)).forEach(pos => {
                const moPos = pos.moeda || 'EUR';
                const jurosOrig = pos.capital * (rfFatorNaData(pos, hoje) - 1);   // na moeda da posição
                const div = document.createElement('div');
                div.className = 'rf-item';
                div.innerHTML = `
                    <div class="rf-item-top">
                        <span class="rf-item-corretora">🏦 ${escHtml(pos.corretora)}</span>
                        <span class="rf-item-apy">${fmtNum(pos.apy)}% APY</span>
                    </div>
                    <div class="rf-item-row"><span>Capital</span><span>${formatarMoeda(pos.capital, moPos)} ${rfOrig(pos.capital, moPos)}</span></div>
                    <div class="rf-item-row"><span>Início</span><span>${new Date(pos.dataInicio+'T00:00:00').toLocaleDateString('pt-BR')}</span></div>
                    <div class="rf-item-row"><span>Juros acumulados</span><span class="rf-item-juros">+${formatarMoeda(jurosOrig, moPos)} ${rfOrig(jurosOrig, moPos)}</span></div>
                    <div class="rf-item-row" style="margin-top:6px;"><span></span><span><button type="button" class="rf-ed-btn" onclick="editarRendaFixa(${pos.id})">✏️ Editar</button> <button type="button" class="rf-del-btn" onclick="removerRendaFixa(${pos.id})">🗑️ Remover</button></span></div>
                `;
                lista.appendChild(div);
            });
        }

        rendaFixa.forEach(pos => {
            capitalTotal += rfCapEUR(pos);
            valorAtualTotal += valorRendaFixaNaData(pos, hoje);
            valorMesPassado += valorRendaFixaNaData(pos, umMesAtras);
        });

        const jurosTotal = valorAtualTotal - capitalTotal;
        const lucroMes = valorAtualTotal - valorMesPassado;
        const taxaMedia = capitalTotal > 0
            ? rendaFixa.reduce((s,p) => s + p.apy * rfCapEUR(p), 0) / capitalTotal
            : 0;
        const jurosDiarios = rendaFixa.reduce((s,p) => {
            const taxaDiaria = Math.pow(1 + (p.apy/100), 1/365) - 1;
            return s + valorRendaFixaNaData(p, hoje) * taxaDiaria;
        }, 0);

        document.getElementById('rfLucroMes').textContent = fmtEUR(Math.max(0, lucroMes));
        document.getElementById('rfLucroTotal').textContent = fmtEUR(Math.max(0, jurosTotal));
        document.getElementById('rfCapitalTotal').textContent = fmtEUR(capitalTotal);
        document.getElementById('rfTaxaMedia').textContent = fmtNum(taxaMedia) + '%';
        document.getElementById('rfJuroDiario').textContent = formatarMoeda(jurosDiarios, 'EUR', 3);

        // Balão Renda Fixa: moedas originais (pequenas) só se alguma diferir da moeda da carteira
        const subRF = document.getElementById('catRendaFixaSub');
        if (subRF) {
            const porMoeda = {};
            rendaFixa.forEach(p => { const m = p.moeda || 'EUR'; porMoeda[m] = (porMoeda[m] || 0) + p.capital; });
            const ms = Object.keys(porMoeda);
            subRF.innerHTML = ms.some(m => m !== moedaExibicao) ? ms.filter(m => m !== moedaExibicao).map(m => rfOrig(porMoeda[m], m)).join(' ') : '';
        }
        // A Renda Fixa e as Ações/Opções entram no cartão geral de categorias.
        ultimoCapitalRF = capitalTotal;
        ultimoJurosRF = jurosTotal;
        atualizarCategoriasCarteira();
    }

    function abrirRendaFixa() { renderizarRendaFixa(); abrirTela('telaRendaFixa'); }
    function novaRendaFixa() {
        limparFormRendaFixa();
        if (typeof abrirModalRegisto === 'function') abrirModalRegisto();
        if (typeof mostrarFormulario === 'function') mostrarFormulario('RF');
    }
