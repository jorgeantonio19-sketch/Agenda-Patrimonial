// copiar.js — copiar ou mover operações do Histórico para outra carteira.
// Toque no ativo (ticker) da linha → escolhe "Só esta linha" ou "Ativos inteiros" (vários de uma vez)
// → escolhe a carteira de destino → Copiar ou Mover.

let copiarOpId = null, copiarDestinoId = null;
let copiarModo = 'linha';          // 'linha' | 'ativos'
let copiarSel = new Set();         // tickers marcados no modo 'ativos'
let copiarTickersLista = [];       // tickers mostrados (o toque usa o índice, nunca o texto)

function _opPorId(id) { return agenda.find(o => o.id === id); }
function abrirCopiarMover(id) {
    const op = _opPorId(id); if (!op) return;
    copiarOpId = id; copiarDestinoId = null; copiarModo = 'linha';
    copiarSel = new Set([op.ticker]);
    renderizarCopiar();
    document.getElementById('modalCopiar').classList.add('active');
}
function fecharCopiar() { document.getElementById('modalCopiar').classList.remove('active'); copiarOpId = null; copiarDestinoId = null; copiarSel = new Set(); }
function escolherDestinoCopiar(id) { copiarDestinoId = id; renderizarCopiar(); }
function copiarEscolherModo(m) { copiarModo = m; renderizarCopiar(); }
function copiarAlternarAtivo(i) {
    const t = copiarTickersLista[i]; if (t === undefined) return;
    if (copiarSel.has(t)) copiarSel.delete(t); else copiarSel.add(t);
    renderizarCopiar();
}
function copiarMarcarTodos(marcar) {
    copiarSel = marcar ? new Set(copiarTickersLista) : new Set();
    renderizarCopiar();
}

// Ids das operações que serão copiadas/movidas, conforme o modo.
function copiarIdsSelecionados() {
    if (copiarModo === 'linha') return _opPorId(copiarOpId) ? [copiarOpId] : [];
    return agenda.filter(o => copiarSel.has(o.ticker)).map(o => o.id);
}

function _resumoOp(op) {
    const dir = op.direcao === 'DIVIDENDO' ? '💰 Dividendo' : (op.instrumento === 'OPCAO' ? (op.tipoOpcao || 'Opção') + ' ' : '') + (op.direcao === 'VENDA' ? 'Venda' : 'Compra');
    const valor = op.direcao === 'DIVIDENDO' ? op.dividendo : Math.abs(op.valorEfeito);
    return `<b>${_escC(op.ticker)}</b> · ${_escC(op.data)} · ${dir} · ${formatarNativo(valor, op.moeda)}`;
}
function renderizarCopiar() {
    const c = document.getElementById('copiarCorpo'); if (!c) return;
    const op = _opPorId(copiarOpId); if (!op) { c.innerHTML = ''; return; }
    const outras = carteiras.filter(x => x.id !== carteiraAtivaId);
    let h = `<div class="seg3"><button type="button" class="${copiarModo === 'linha' ? 'active' : ''}" onclick="copiarEscolherModo('linha')">📄 Só esta linha</button>` +
        `<button type="button" class="${copiarModo === 'ativos' ? 'active' : ''}" onclick="copiarEscolherModo('ativos')">📦 Ativos inteiros</button></div>`;
    if (copiarModo === 'linha') {
        h += `<div class="copiar-resumo">${_resumoOp(op)}</div>`;
    } else {
        copiarTickersLista = [...new Set(agenda.map(o => o.ticker))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
        const todos = copiarTickersLista.length > 0 && copiarTickersLista.every(t => copiarSel.has(t));
        h += '<p class="cart-nota" style="margin-top:0">Marque os ativos. Vão todas as operações de cada um: compras, vendas, dividendos e opções.</p>' +
            `<button type="button" class="copiar-todos" onclick="copiarMarcarTodos(${todos ? 'false' : 'true'})">${todos ? 'Limpar seleção' : 'Selecionar todos'}</button>` +
            '<div class="copiar-ativos">' + copiarTickersLista.map((t, i) => {
                const n = agenda.filter(o => o.ticker === t).length, on = copiarSel.has(t);
                return `<button type="button" class="copiar-ativo${on ? ' sel' : ''}" onclick="copiarAlternarAtivo(${i})"><span>${on ? '☑' : '☐'} <b>${_escC(t)}</b></span><small>${n} ${n === 1 ? 'linha' : 'linhas'}</small></button>`;
            }).join('') + '</div>';
        const ids = copiarIdsSelecionados();
        h += `<div class="copiar-resumo" style="margin-top:10px">${ids.length ? `<b>${ids.length}</b> ${ids.length === 1 ? 'linha' : 'linhas'} de <b>${copiarSel.size}</b> ${copiarSel.size === 1 ? 'ativo' : 'ativos'}` : 'Nenhum ativo marcado.'}</div>`;
    }
    const pronto = !!copiarDestinoId && copiarIdsSelecionados().length > 0;
    if (!outras.length) {
        h += '<p class="cart-nota">Só tem uma carteira. Crie outra em <b>+ → Nova carteira</b> para poder copiar ou mover.</p><button type="button" class="cart-nova" onclick="fecharCopiar(); novaCarteira()">📁 Nova carteira</button>';
    } else {
        h += '<p class="cart-nota" style="margin-top:12px">Para qual carteira?</p>' + outras.map(x => `<button type="button" class="cart-nome copiar-dest${copiarDestinoId === x.id ? ' sel' : ''}" onclick="escolherDestinoCopiar('${x.id}')">${copiarDestinoId === x.id ? '✓ ' : ''}${_escC(x.nome)}</button>`).join('')
            + `<div class="cart-bk" style="margin-top:12px"><button type="button" ${pronto ? '' : 'disabled'} onclick="executarCopiarMover(false)">📋 Copiar</button><button type="button" ${pronto ? '' : 'disabled'} onclick="executarCopiarMover(true)">➡️ Mover</button></div>`
            + '<p class="cart-nota"><b>Copiar</b> deixa as linhas aqui e cria iguais na outra carteira. <b>Mover</b> tira daqui.</p>';
    }
    c.innerHTML = h;
}
function _igual(a, b) { return a.ticker === b.ticker && a.data === b.data && a.direcao === b.direcao && a.instrumento === b.instrumento && a.preco === b.preco && a.qtdOriginal === b.qtdOriginal && a.valorEfeito === b.valorEfeito && a.dividendo === b.dividendo; }
function _listaDestino(destinoId) {
    try { const l = JSON.parse(_lerDe(destinoId, 'agenda_operacional_data') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
}
// Copia (ou move) várias operações de uma vez; devolve {ok, n, msg}. Não depende de tela: facilita testar.
function copiarOperacoesPara(ids, destinoId, mover) {
    const dest = carteiras.find(c => c.id === destinoId);
    if (!dest || destinoId === carteiraAtivaId) return { ok: false, n: 0, msg: 'Escolha uma carteira diferente.' };
    const ops = agenda.filter(o => ids.indexOf(o.id) !== -1);     // mantém a ordem original
    if (!ops.length) return { ok: false, n: 0, msg: 'Nada para copiar.' };
    const lista = _listaDestino(destinoId);
    const usados = new Set(lista.map(x => x.id));
    let proximo = Date.now() + Math.floor(Math.random() * 1000);
    ops.forEach(op => {
        const copia = JSON.parse(JSON.stringify(op));
        while (usados.has(proximo)) proximo++;
        copia.id = proximo; usados.add(proximo);
        lista.push(copia);
    });
    const s = JSON.stringify(lista);
    _ls.set.call(localStorage, _chaveDe(destinoId, 'agenda_operacional_data'), s);
    _ls.set.call(localStorage, _chaveDe(destinoId, 'agenda_backup_seguranca'), s);
    if (mover) {
        agenda = agenda.filter(x => ids.indexOf(x.id) === -1);
        persistirDadosAgenda(agenda);
        idItemEditando = null;
        if (typeof atualizarListaFiltros === 'function') atualizarListaFiltros('TODOS');
        if (typeof processarAgenda === 'function') processarAgenda();
        if (typeof calcularTotaisConsolidados === 'function') calcularTotaisConsolidados();
    }
    const n = ops.length;
    const msg = n === 1 ? (mover ? 'Movida para ' : 'Copiada para ') + dest.nome + '.'
        : n + (mover ? ' linhas movidas para ' : ' linhas copiadas para ') + dest.nome + '.';
    return { ok: true, n, msg };
}
// Mantida por compatibilidade: uma operação só.
function copiarOperacaoPara(id, destinoId, mover) {
    if (!_opPorId(id)) return { ok: false, msg: 'Escolha uma carteira diferente.' };
    return copiarOperacoesPara([id], destinoId, mover);
}
function executarCopiarMover(mover) {
    const ids = copiarIdsSelecionados(); if (!ids.length || !copiarDestinoId) return;
    const ops = agenda.filter(o => ids.indexOf(o.id) !== -1);
    const existentes = _listaDestino(copiarDestinoId);
    const dups = ops.filter(op => existentes.some(x => _igual(x, op))).length;
    const verbo = mover ? 'Mover' : 'Copiar';
    if (dups) {
        const txt = ops.length === 1 ? 'Já existe uma linha igual nessa carteira. ' + verbo + ' mesmo assim?'
            : dups + ' de ' + ops.length + ' linhas já existem nessa carteira. ' + verbo + ' mesmo assim (cria linhas repetidas)?';
        if (!confirm(txt)) return;
    }
    if (mover) {
        const txt = ops.length === 1 ? 'Mover esta linha para a outra carteira? Ela deixa de aparecer aqui.'
            : 'Mover ' + ops.length + ' linhas para a outra carteira? Elas deixam de aparecer aqui.';
        if (!confirm(txt)) return;
    }
    const r = copiarOperacoesPara(ids, copiarDestinoId, mover);
    fecharCopiar();
    alert(r.msg);
}
