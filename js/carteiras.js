// carteiras.js — várias carteiras. CARREGAR PRIMEIRO (no <head>, antes de estado.js).
// Cada carteira tem o seu Histórico (operações e dividendos), Renda Fixa, Reserva e moeda de exibição.
// Watchlist, estilos, nome do proprietário e bolsa são únicos para todas.
// A carteira "Principal" usa exatamente as chaves de sempre (nada é migrado). As outras usam as mesmas
// chaves com o sufixo "__<id>". O mapeamento é feito aqui, em getItem/setItem/removeItem, para que
// os restantes ficheiros continuem a ler e gravar como sempre.

const CART_REG = 'agenda_carteiras', CART_ATIVA = 'agenda_carteira_ativa';
const CART_CHAVES = ['agenda_operacional_data', 'agenda_backup_seguranca', 'agenda_moeda_exibicao', 'agenda_renda_fixa', 'agenda_cash_tastytrade',
    'agenda_reservas', 'agenda_layout', 'agendaSkin', 'agendaSkinCustom'];   // as três últimas: balões e cor (skin) de cada carteira
const _ls = { get: Storage.prototype.getItem, set: Storage.prototype.setItem, rem: Storage.prototype.removeItem };

function _regLer() {
    try {
        const a = JSON.parse(_ls.get.call(localStorage, CART_REG) || 'null');
        if (Array.isArray(a) && a.length && a.every(c => c && typeof c.id === 'string' && typeof c.nome === 'string')) {
            if (!a.some(c => c.id === 'principal')) a.unshift({ id: 'principal', nome: 'Principal' });
            return a;
        }
    } catch (e) {}
    return [{ id: 'principal', nome: 'Principal' }];
}
let carteiras = _regLer();
let carteiraAtivaId = (function () {
    let id = 'principal';
    try { id = _ls.get.call(localStorage, CART_ATIVA) || 'principal'; } catch (e) {}
    return carteiras.some(c => c.id === id) ? id : 'principal';
})();

function _mapear(k) { return (carteiraAtivaId !== 'principal' && CART_CHAVES.indexOf(k) >= 0) ? k + '__' + carteiraAtivaId : k; }
Storage.prototype.getItem = function (k) { return _ls.get.call(this, this === localStorage ? _mapear(k) : k); };
Storage.prototype.setItem = function (k, v) { return _ls.set.call(this, this === localStorage ? _mapear(k) : k, v); };
Storage.prototype.removeItem = function (k) { return _ls.rem.call(this, this === localStorage ? _mapear(k) : k); };

function _chaveDe(id, k) { return id === 'principal' ? k : k + '__' + id; }
function _lerDe(id, k) { try { return _ls.get.call(localStorage, _chaveDe(id, k)); } catch (e) { return null; } }
function _regSalvar() { try { _ls.set.call(localStorage, CART_REG, JSON.stringify(carteiras)); } catch (e) {} }
function _escC(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function carteiraAtiva() { return carteiras.find(c => c.id === carteiraAtivaId) || carteiras[0]; }
function _nomeLimpo(n) { return String(n === null || n === undefined ? '' : n).replace(/\s+/g, ' ').trim().slice(0, 30); }
function _nomeExiste(n, ignorarId) { const x = n.toLowerCase(); return carteiras.some(c => c.id !== ignorarId && c.nome.toLowerCase() === x); }
function _contarOps(id) { try { const a = JSON.parse(_lerDe(id, 'agenda_operacional_data') || '[]'); return Array.isArray(a) ? a.length : 0; } catch (e) { return 0; } }

function trocarCarteira(id) {
    if (!carteiras.some(c => c.id === id)) return;
    if (id === carteiraAtivaId) { fecharCarteiras(); return; }
    try { _ls.set.call(localStorage, CART_ATIVA, id); } catch (e) {}
    location.reload();
}
function criarCarteira(nome) {
    nome = _nomeLimpo(nome);
    if (!nome) return { erro: 'Escreva um nome para a carteira.' };
    if (_nomeExiste(nome)) return { erro: 'Já existe uma carteira com esse nome.' };
    const id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
    carteiras.push({ id, nome }); _regSalvar();
    // a carteira nova começa com a mesma cor (skin) da que está aberta; depois cada uma segue o seu caminho
    ['agendaSkin', 'agendaSkinCustom'].forEach(k => { const v = _lerDe(carteiraAtivaId, k); if (v !== null && v !== undefined) { try { _ls.set.call(localStorage, _chaveDe(id, k), v); } catch (e) {} } });
    return { id };
}
function novaCarteira() {
    fecharMaisPop();
    const nome = prompt('Nome da nova carteira (ex.: Filhos, Reforma, Trading):', '');
    if (nome === null) return;
    const r = criarCarteira(nome);
    if (r.erro) { alert(r.erro); return; }
    trocarCarteira(r.id);
}
function renomearCarteira(id) {
    const c = carteiras.find(x => x.id === id); if (!c) return;
    const nome = prompt('Novo nome da carteira:', c.nome); if (nome === null) return;
    const n = _nomeLimpo(nome);
    if (!n) { alert('Escreva um nome.'); return; }
    if (_nomeExiste(n, id)) { alert('Já existe uma carteira com esse nome.'); return; }
    c.nome = n; _regSalvar(); atualizarChipCarteira(); renderizarCarteiras();
}
function apagarCarteira(id) {
    if (id === 'principal') { alert('A carteira Principal não pode ser apagada (só renomeada).'); return; }
    const c = carteiras.find(x => x.id === id); if (!c) return;
    const n = _contarOps(id);
    if (!confirm('Apagar a carteira "' + c.nome + '" e TODOS os seus dados (' + n + ' operações, Renda Fixa e Reserva)?\n\nIsto não pode ser desfeito. Dica: exporte um backup antes.')) return;
    CART_CHAVES.forEach(k => { try { _ls.rem.call(localStorage, _chaveDe(id, k)); } catch (e) {} });
    carteiras = carteiras.filter(x => x.id !== id); _regSalvar();
    if (id === carteiraAtivaId) { try { _ls.set.call(localStorage, CART_ATIVA, 'principal'); } catch (e) {} location.reload(); return; }
    renderizarCarteiras();
}

// ===== Backup de todas as carteiras num só ficheiro =====
function exportarTodasCarteiras() {
    const lista = carteiras.map(c => {
        const j = (k, pad) => { try { const v = _lerDe(c.id, k); return v ? JSON.parse(v) : pad; } catch (e) { return pad; } };
        return { nome: c.nome, agenda: j('agenda_operacional_data', []), rendaFixa: j('agenda_renda_fixa', []), cashTastytrade: _lerDe(c.id, 'agenda_cash_tastytrade') || '', reservas: j('agenda_reservas', null), layout: j('agenda_layout', null), skin: _lerDe(c.id, 'agendaSkin') || '', skinCustom: j('agendaSkinCustom', null), moedaExibicao: _lerDe(c.id, 'agenda_moeda_exibicao') || 'USD' };
    });
    const dados = { versao: 3, tipo: 'todas-as-carteiras', exportadoEm: new Date().toISOString(), carteiras: lista };
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'agenda_patrimonial_todas_as_carteiras_' + new Date().toISOString().split('T')[0] + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
}
// Importa criando carteiras NOVAS (nunca sobrescreve as que já existem)
function importarTodasCarteiras(ev) {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
        try {
            const d = JSON.parse(r.result);
            if (!d || d.tipo !== 'todas-as-carteiras' || !Array.isArray(d.carteiras)) { alert('Este ficheiro não é um backup de "todas as carteiras".'); return; }
            let n = 0;
            d.carteiras.forEach(c => {
                let nome = _nomeLimpo(c.nome) || 'Importada';
                let base = nome, i = 2; while (_nomeExiste(nome)) nome = (base + ' ' + i++).slice(0, 30);
                const id = 'c' + Date.now().toString(36) + n + Math.floor(Math.random() * 46656).toString(36);
                carteiras.push({ id, nome });
                _ls.set.call(localStorage, _chaveDe(id, 'agenda_operacional_data'), JSON.stringify(Array.isArray(c.agenda) ? c.agenda : []));
                _ls.set.call(localStorage, _chaveDe(id, 'agenda_renda_fixa'), JSON.stringify(Array.isArray(c.rendaFixa) ? c.rendaFixa : []));
                if (c.cashTastytrade) _ls.set.call(localStorage, _chaveDe(id, 'agenda_cash_tastytrade'), String(c.cashTastytrade));
                if (Array.isArray(c.reservas)) _ls.set.call(localStorage, _chaveDe(id, 'agenda_reservas'), JSON.stringify(c.reservas));
                if (c.layout && Array.isArray(c.layout.ordem)) _ls.set.call(localStorage, _chaveDe(id, 'agenda_layout'), JSON.stringify(c.layout));
                if (typeof c.skin === 'string' && c.skin) _ls.set.call(localStorage, _chaveDe(id, 'agendaSkin'), c.skin);
                if (c.skinCustom && typeof c.skinCustom === 'object') _ls.set.call(localStorage, _chaveDe(id, 'agendaSkinCustom'), JSON.stringify(c.skinCustom));
                if (['USD', 'EUR', 'BRL'].indexOf(c.moedaExibicao) >= 0) _ls.set.call(localStorage, _chaveDe(id, 'agenda_moeda_exibicao'), c.moedaExibicao);
                n++;
            });
            _regSalvar(); renderizarCarteiras();
            alert(n + ' carteira(s) importada(s) como novas. As que já existiam não foram alteradas.');
        } catch (e) { alert('Ficheiro inválido.'); }
        ev.target.value = '';
    };
    r.readAsText(f);
}

// ===== Interface =====
function atualizarChipCarteira() {
    const el = document.getElementById('carteiraChip'); if (!el) return;
    el.innerHTML = '📁 ' + _escC(carteiraAtiva().nome) + ' ▾';
}
function renderizarCarteiras() {
    const c = document.getElementById('carteirasCorpo'); if (!c) return;
    c.innerHTML = carteiras.map(x => {
        const ativa = x.id === carteiraAtivaId, n = _contarOps(x.id);
        return `<div class="cart-lin${ativa ? ' sel' : ''}"><button type="button" class="cart-nome" onclick="trocarCarteira('${x.id}')"><span>${ativa ? '✓ ' : ''}${_escC(x.nome)}<small>${n} operação(ões)${ativa ? ' · aberta agora' : ''}</small></span></button>`
            + `<button type="button" class="cart-ic" aria-label="Renomear" onclick="renomearCarteira('${x.id}')">✏️</button>`
            + (x.id === 'principal' ? '<span class="cart-ic cart-ic-off"></span>' : `<button type="button" class="cart-ic" aria-label="Apagar" onclick="apagarCarteira('${x.id}')">🗑️</button>`) + '</div>';
    }).join('')
        + '<button type="button" class="cart-nova" onclick="novaCarteira()">📁 Nova carteira</button>'
        + '<div class="cart-bk"><button type="button" onclick="exportarTodasCarteiras()">💾 Exportar todas</button><button type="button" onclick="document.getElementById(\'cartImp\').click()">📥 Importar todas</button><input type="file" id="cartImp" accept=".json,application/json" style="display:none" onchange="importarTodasCarteiras(event)"></div>'
        + '<p class="cart-nota">Cada carteira tem o seu Histórico, Renda Fixa, Reserva e moeda. A Watchlist e os estilos são comuns. Ao trocar de carteira o app recarrega.</p>';
}
function abrirCarteiras() { fecharMaisPop(); renderizarCarteiras(); document.getElementById('modalCarteiras').classList.add('active'); }
function fecharCarteiras() { const m = document.getElementById('modalCarteiras'); if (m) m.classList.remove('active'); }
function abrirMaisPop() { const p = document.getElementById('maisPop'); if (p) p.classList.toggle('active'); }
function fecharMaisPop() { const p = document.getElementById('maisPop'); if (p) p.classList.remove('active'); }
function maisNovoMovimento() { fecharMaisPop(); abrirModalRegisto(); }
document.addEventListener('DOMContentLoaded', atualizarChipCarteira);
document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('#maisPop, .btn-add-fab')) fecharMaisPop(); });
