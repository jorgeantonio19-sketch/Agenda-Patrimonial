// renomear.js — troca o nome (ticker) de um ativo em TODAS as operações do Histórico de uma vez.
// Útil quando o código na Yahoo é diferente do que você usou (ex.: JEPQ → JEPQ.L, o da bolsa de Londres).

function normalizarTicker(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }
function tickerValido(t) { return /^[A-Z0-9][A-Z0-9.\-^=]{0,19}$/.test(t); }

// Troca o ticker em todas as operações. Devolve {ok, n, msg, uniu}. Não depende de tela: facilita testar.
function renomearTicker(antigo, novo) {
    novo = normalizarTicker(novo);
    if (!antigo || !agenda.some(o => o.ticker === antigo)) return { ok: false, n: 0, msg: 'Escolha o ativo que quer renomear.' };
    if (!tickerValido(novo)) return { ok: false, n: 0, msg: 'Nome inválido. Use letras, números, ponto ou hífen (ex.: JEPQ.L).' };
    if (novo === antigo) return { ok: false, n: 0, msg: 'O nome novo é igual ao atual.' };
    const uniu = agenda.some(o => o.ticker === novo);
    let n = 0;
    agenda.forEach(o => { if (o.ticker === antigo) { o.ticker = novo; n++; } });
    persistirDadosAgenda(agenda);
    idItemEditando = null;
    if (typeof atualizarListaFiltros === 'function') atualizarListaFiltros(novo);
    if (typeof processarAgenda === 'function') processarAgenda();
    if (typeof iniciarTickerLoop === 'function') iniciarTickerLoop();
    if (typeof calcularTotaisConsolidados === 'function') calcularTotaisConsolidados();
    if (typeof desenharPizza === 'function') desenharPizza();
    return { ok: true, n, uniu, msg: n + (n === 1 ? ' linha agora é ' : ' linhas agora são ') + novo + '.' };
}

let renomearAntigo = '';
function renomearTickersLista() { return [...new Set(agenda.map(o => o.ticker))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR')); }

function abrirRenomear(pre) {
    const lista = renomearTickersLista();
    if (!lista.length) { alert('Ainda não há operações no Histórico.'); return; }
    if (!pre) { const f = document.getElementById('filtroAtivo'); pre = f && f.value !== 'TODOS' ? f.value : lista[0]; }
    renomearAntigo = lista.indexOf(pre) !== -1 ? pre : lista[0];
    renderizarRenomear();
    document.getElementById('modalRenomear').classList.add('active');
}
function fecharRenomear() { document.getElementById('modalRenomear').classList.remove('active'); }

function renderizarRenomear() {
    const c = document.getElementById('renomearCorpo'); if (!c) return;
    const lista = renomearTickersLista();
    const novoAntes = document.getElementById('renNovo') ? document.getElementById('renNovo').value : '';
    c.innerHTML =
        '<label class="ren-lbl">Ativo atual</label>' +
        '<select id="renAntigo" onchange="renomearAntigo = this.value; renomearAtualizar()">' +
        lista.map(t => { const n = agenda.filter(o => o.ticker === t).length; return `<option value="${_escC(t)}"${t === renomearAntigo ? ' selected' : ''}>${_escC(t)} · ${n} ${n === 1 ? 'linha' : 'linhas'}</option>`; }).join('') +
        '</select>' +
        '<label class="ren-lbl">Novo nome (ticker)</label>' +
        `<input type="text" id="renNovo" placeholder="Ex.: JEPQ.L" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase; font-weight:700; color:var(--gold2);" oninput="renomearAtualizar()" value="${_escC(novoAntes)}">` +
        '<div id="renPrev" class="copiar-resumo" style="margin-top:12px"></div>' +
        '<p class="cart-nota">Dica: ativos de outras bolsas levam sufixo na Yahoo: <b>.L</b> Londres, <b>.SA</b> B3 (Brasil), <b>.DE</b> Alemanha, <b>.PA</b> Paris, <b>.AS</b> Amsterdã.</p>' +
        '<div class="cart-bk"><button type="button" id="renBtn" disabled onclick="executarRenomear()">✏️ Renomear em todas as operações</button></div>';
    renomearAtualizar();
}

function renomearAtualizar() {
    const prev = document.getElementById('renPrev'), btn = document.getElementById('renBtn'), inp = document.getElementById('renNovo');
    if (!prev || !btn || !inp) return;
    const novo = normalizarTicker(inp.value);
    const ops = agenda.filter(o => o.ticker === renomearAntigo);
    const dividendos = ops.filter(o => o.direcao === 'DIVIDENDO').length;
    const opcoes = ops.filter(o => o.instrumento === 'OPCAO' && o.direcao !== 'DIVIDENDO').length;
    const movs = ops.length - dividendos - opcoes;
    const partes = [];
    if (movs) partes.push(movs + (movs === 1 ? ' compra/venda' : ' compras/vendas'));
    if (dividendos) partes.push(dividendos + (dividendos === 1 ? ' dividendo' : ' dividendos'));
    if (opcoes) partes.push(opcoes + (opcoes === 1 ? ' opção' : ' opções'));
    let h = `<b>${ops.length}</b> ${ops.length === 1 ? 'linha será alterada' : 'linhas serão alteradas'}` + (partes.length ? ': ' + partes.join(', ') + '.' : '.');
    let ok = false;
    if (!novo) h += '<br><span style="color:var(--tx3)">Digite o nome novo.</span>';
    else if (!tickerValido(novo)) h += '<br><span style="color:var(--neg)">Nome inválido. Use letras, números, ponto ou hífen.</span>';
    else if (novo === renomearAntigo) h += '<br><span style="color:var(--neg)">O nome novo é igual ao atual.</span>';
    else {
        ok = true;
        h += `<br><b>${_escC(renomearAntigo)}</b> → <b style="color:var(--gold2)">${_escC(novo)}</b>`;
        if (agenda.some(o => o.ticker === novo)) h += `<br><span style="color:var(--gold2)">⚠️ ${_escC(novo)} já existe aqui: as linhas serão unidas no mesmo ativo (o preço médio passa a juntar as duas).</span>`;
    }
    prev.innerHTML = h;
    btn.disabled = !ok;
}

function executarRenomear() {
    const inp = document.getElementById('renNovo'); if (!inp) return;
    const novo = normalizarTicker(inp.value);
    const n = agenda.filter(o => o.ticker === renomearAntigo).length;
    const unir = agenda.some(o => o.ticker === novo);
    if (!confirm('Renomear ' + renomearAntigo + ' para ' + novo + ' em ' + n + (n === 1 ? ' linha' : ' linhas') + (unir ? ', unindo com o ' + novo + ' que já existe' : '') + '?\nPara desfazer, é só renomear de volta.')) return;
    const r = renomearTicker(renomearAntigo, novo);
    fecharRenomear();
    alert(r.msg);
}
