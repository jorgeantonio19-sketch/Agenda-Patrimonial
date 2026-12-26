// copiar.js — copiar ou mover uma linha do Histórico para outra carteira.
// Toque no ativo (ticker) da linha → escolhe a carteira de destino → Copiar ou Mover.

let copiarOpId = null, copiarDestinoId = null;

function _opPorId(id) { return agenda.find(o => o.id === id); }
function abrirCopiarMover(id) {
    const op = _opPorId(id); if (!op) return;
    copiarOpId = id; copiarDestinoId = null;
    renderizarCopiar();
    document.getElementById('modalCopiar').classList.add('active');
}
function fecharCopiar() { document.getElementById('modalCopiar').classList.remove('active'); copiarOpId = null; copiarDestinoId = null; }
function escolherDestinoCopiar(id) { copiarDestinoId = id; renderizarCopiar(); }

function _resumoOp(op) {
    const dir = op.direcao === 'DIVIDENDO' ? '💰 Dividendo' : (op.instrumento === 'OPCAO' ? (op.tipoOpcao || 'Opção') + ' ' : '') + (op.direcao === 'VENDA' ? 'Venda' : 'Compra');
    const valor = op.direcao === 'DIVIDENDO' ? op.dividendo : Math.abs(op.valorEfeito);
    return `<b>${_escC(op.ticker)}</b> · ${_escC(op.data)} · ${dir} · ${formatarNativo(valor, op.moeda)}`;
}
function renderizarCopiar() {
    const c = document.getElementById('copiarCorpo'); if (!c) return;
    const op = _opPorId(copiarOpId); if (!op) { c.innerHTML = ''; return; }
    const outras = carteiras.filter(x => x.id !== carteiraAtivaId);
    let h = `<div class="copiar-resumo">${_resumoOp(op)}</div>`;
    if (!outras.length) {
        h += '<p class="cart-nota">Só tem uma carteira. Crie outra em <b>+ → Nova carteira</b> para poder copiar ou mover.</p><button type="button" class="cart-nova" onclick="fecharCopiar(); novaCarteira()">📁 Nova carteira</button>';
    } else {
        h += '<p class="cart-nota" style="margin-top:12px">Para qual carteira?</p>' + outras.map(x => `<button type="button" class="cart-nome copiar-dest${copiarDestinoId === x.id ? ' sel' : ''}" onclick="escolherDestinoCopiar('${x.id}')">${copiarDestinoId === x.id ? '✓ ' : ''}${_escC(x.nome)}</button>`).join('')
            + `<div class="cart-bk" style="margin-top:12px"><button type="button" ${copiarDestinoId ? '' : 'disabled'} onclick="executarCopiarMover(false)">📋 Copiar</button><button type="button" ${copiarDestinoId ? '' : 'disabled'} onclick="executarCopiarMover(true)">➡️ Mover</button></div>`
            + '<p class="cart-nota"><b>Copiar</b> deixa a linha aqui e cria uma igual na outra carteira. <b>Mover</b> tira daqui.</p>';
    }
    c.innerHTML = h;
}
function _igual(a, b) { return a.ticker === b.ticker && a.data === b.data && a.direcao === b.direcao && a.instrumento === b.instrumento && a.preco === b.preco && a.qtdOriginal === b.qtdOriginal && a.valorEfeito === b.valorEfeito && a.dividendo === b.dividendo; }
// Copia (ou move) a operação; devolve {ok, msg}. Não depende de ecrã: facilita testar.
function copiarOperacaoPara(id, destinoId, mover) {
    const op = _opPorId(id), dest = carteiras.find(c => c.id === destinoId);
    if (!op || !dest || destinoId === carteiraAtivaId) return { ok: false, msg: 'Escolha uma carteira diferente.' };
    let lista = [];
    try { lista = JSON.parse(_lerDe(destinoId, 'agenda_operacional_data') || '[]'); if (!Array.isArray(lista)) lista = []; } catch (e) { lista = []; }
    const copia = JSON.parse(JSON.stringify(op));
    let novoId = Date.now() + Math.floor(Math.random() * 1000);
    while (lista.some(x => x.id === novoId)) novoId++;
    copia.id = novoId;
    lista.push(copia);
    const s = JSON.stringify(lista);
    _ls.set.call(localStorage, _chaveDe(destinoId, 'agenda_operacional_data'), s);
    _ls.set.call(localStorage, _chaveDe(destinoId, 'agenda_backup_seguranca'), s);
    if (mover) {
        agenda = agenda.filter(x => x.id !== id);
        persistirDadosAgenda(agenda);
        idItemEditando = null;
        if (typeof atualizarListaFiltros === 'function') atualizarListaFiltros('TODOS');
        if (typeof processarAgenda === 'function') processarAgenda();
        if (typeof calcularTotaisConsolidados === 'function') calcularTotaisConsolidados();
    }
    return { ok: true, msg: (mover ? 'Movida para ' : 'Copiada para ') + dest.nome + '.' };
}
function executarCopiarMover(mover) {
    const op = _opPorId(copiarOpId); if (!op || !copiarDestinoId) return;
    let dup = false;
    try { dup = (JSON.parse(_lerDe(copiarDestinoId, 'agenda_operacional_data') || '[]') || []).some(x => _igual(x, op)); } catch (e) {}
    if (dup && !confirm('Já existe uma linha igual nessa carteira. ' + (mover ? 'Mover' : 'Copiar') + ' mesmo assim?')) return;
    if (mover && !confirm('Mover esta linha para a outra carteira? Ela deixa de aparecer aqui.')) return;
    const r = copiarOperacaoPara(copiarOpId, copiarDestinoId, mover);
    fecharCopiar();
    alert(r.msg);
}
