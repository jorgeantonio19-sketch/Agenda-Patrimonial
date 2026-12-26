// reserva.js — Reserva para investir: lista de contas (corretoras/bancos), cada uma com valor e moeda.
// Antes era um campo único ("cash Tastytrade"); o valor antigo vira a primeira conta ("Reserva", em USD).

    function _lerReservas() {
        try {
            const a = JSON.parse(localStorage.getItem('agenda_reservas') || 'null');
            if (Array.isArray(a)) return a.filter(x => x && x.id && typeof x.nome === 'string');
        } catch (e) {}
        const v = (typeof parseNumeroFlexivel === 'function') ? parseNumeroFlexivel(localStorage.getItem('agenda_cash_tastytrade')) : 0;
        if (v > 0) {
            const lista = [{ id: Date.now(), nome: 'Reserva', valor: v, moeda: 'USD' }];
            try { localStorage.setItem('agenda_reservas', JSON.stringify(lista)); } catch (e) {}
            return lista;
        }
        return [];
    }
    let reservas = _lerReservas();

    function persistirReservas() {
        try { localStorage.setItem('agenda_reservas', JSON.stringify(reservas)); } catch (e) {}
    }
    // Soma de todas as contas, em USD (as outras moedas são convertidas com o câmbio ao vivo)
    function obterCashTastytrade() {
        return reservas.reduce((s, c) => s + converterParaUSD(Number(c.valor) || 0, c.moeda || 'USD'), 0);
    }
    function carregarCashTastytrade() {   // nome antigo, mantido: recarrega da memória e redesenha
        reservas = _lerReservas();
        renderizarFormReserva(); atualizarBalaoReserva();
    }

    // ----- Balão da Carteira (só leitura) -----
    function atualizarBalaoReserva() {
        const el = document.getElementById('catReservaValor'); if (!el) return;
        el.textContent = formatarMoeda(obterCashTastytrade(), 'USD');
        const sub = document.getElementById('catReservaSub');
        if (sub) sub.textContent = reservas.length ? reservas.length + (reservas.length === 1 ? ' conta' : ' contas') : 'Adicione em + → Novo movimento → Instrumento → Reserva';
    }

    // ----- Formulário (Novo movimento → Instrumento → 💵 Reserva) -----
    function renderizarFormReserva() {
        const box = document.getElementById('reservaLista'); if (!box) return;
        const esc = (typeof escHtml === 'function') ? escHtml : (x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
        box.innerHTML = reservas.length ? reservas.map(c => `<div class="res-lin" data-id="${c.id}">
            <input type="text" class="res-nome" value="${esc(c.nome)}" placeholder="Corretora ou banco" onchange="editarContaReserva(${c.id}, 'nome', this.value)">
            <div class="res-v">
                <input type="text" inputmode="decimal" class="num-fmt res-valor" value="${fmtCampoValor(c.valor)}" placeholder="0,00" onchange="editarContaReserva(${c.id}, 'valor', this.value)">
                <select class="res-moeda" onchange="editarContaReserva(${c.id}, 'moeda', this.value)">${['USD', 'EUR', 'BRL'].map(m => `<option value="${m}"${(c.moeda || 'USD') === m ? ' selected' : ''}>${m === 'USD' ? '$ USD' : m === 'EUR' ? '€ EUR' : 'R$ BRL'}</option>`).join('')}</select>
                <button type="button" class="res-x" aria-label="Remover conta" onclick="removerContaReserva(${c.id})">🗑️</button>
            </div></div>`).join('') : '<div class="rf-empty">Nenhuma conta ainda. Toque em “Adicionar conta”.</div>';
        const t = document.getElementById('reservaTotal');
        if (t) t.textContent = reservas.length ? 'Total: ' + formatarMoeda(obterCashTastytrade(), 'USD') : '';
    }
    function adicionarContaReserva() {
        reservas.push({ id: Date.now() + Math.floor(Math.random() * 1000), nome: '', valor: 0, moeda: 'USD' });
        persistirReservas(); renderizarFormReserva(); atualizarBalaoReserva();
        const nomes = document.querySelectorAll('#reservaLista .res-nome'); if (nomes.length) nomes[nomes.length - 1].focus();
    }
    function editarContaReserva(id, campo, valor) {
        const c = reservas.find(x => x.id === id); if (!c) return;
        if (campo === 'nome') c.nome = String(valor).trim().slice(0, 40);
        else if (campo === 'valor') c.valor = Math.max(0, lerNumero(valor));
        else if (campo === 'moeda' && ['USD', 'EUR', 'BRL'].indexOf(valor) >= 0) c.moeda = valor;
        persistirReservas(); atualizarBalaoReserva();
        // Não redesenha a lista (senão o campo que a pessoa acabou de tocar some); só atualiza o total
        const t = document.getElementById('reservaTotal');
        if (t) t.textContent = 'Total: ' + formatarMoeda(obterCashTastytrade(), 'USD');
        if (typeof calcularTotaisConsolidados === 'function') calcularTotaisConsolidados();
    }
    function removerContaReserva(id) {
        const c = reservas.find(x => x.id === id); if (!c) return;
        if (!confirm('Remover a conta "' + (c.nome || 'sem nome') + '" da reserva?')) return;
        reservas = reservas.filter(x => x.id !== id);
        persistirReservas(); renderizarFormReserva(); atualizarBalaoReserva();
        if (typeof calcularTotaisConsolidados === 'function') calcularTotaisConsolidados();
    }
