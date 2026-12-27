// numeros.js — formato único de números: 1.000,00 (ponto nos milhares, vírgula nos decimais)
// e leitura tolerante: aceita 1.000,00 · 1000,00 · 1000 · 1,000.00 · 1000.5 e reescreve na forma correta.

// "2.096,50" · "2,096.50" · "2096,5" · "R$ 1.000" → número. Vazio/ inválido → 0 (ou NaN se vazioNaN).
function lerNumero(str, vazioNaN) {
    if (typeof str === 'number') return isFinite(str) ? str : 0;
    let s = String(str === null || str === undefined ? '' : str).replace(/[^\d.,\-+]/g, '');
    const neg = s.charAt(0) === '-';
    s = s.replace(/[-+]/g, '');
    if (s === '' || !/\d/.test(s)) return vazioNaN ? NaN : 0;
    const temV = s.includes(','), temP = s.includes('.');
    if (temV && temP) {
        // o símbolo mais perto do fim é o decimal; o outro é aba de milhares
        s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    } else if (temV || temP) {
        const sep = temV ? ',' : '.', p = s.split(sep);
        if (p.length > 2) s = p.join('');                                   // repetido ("12.345.678") = milhares
        else if (p[1].length === 3 && p[0] !== '' && Number(p[0]) !== 0) s = p.join('');   // "2.096" = 2096 ; "0.125" continua decimal
        else s = p.join('.');
    }
    const v = parseFloat(s);
    return isNaN(v) ? (vazioNaN ? NaN : 0) : (neg ? -v : v);
}

// Preço (por cota): "23.500" ou "23,500" com um só separador e 3 casas é 23,5 (decimal), não 23500.
// Em campos de preço ninguém compra 1 cota por 23 mil; o caso comum é digitar o ponto do teclado como decimal.
function lerPreco(str, vazioNaN) {
    const t = String(str === null || str === undefined ? '' : str).trim();
    if (/^\d{1,3}[.,]\d{3}$/.test(t) && Number(t.slice(0, t.search(/[.,]/))) !== 0) return parseFloat(t.replace(',', '.'));
    return lerNumero(t, vazioNaN);
}

// Número para mostrar: 1.234,50. casas = nº fixo de decimais (padrão 2).
function fmtNum(v, casas) {
    v = Number(v);
    if (!isFinite(v)) return '—';
    casas = casas === undefined ? 2 : casas;
    return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

// Texto para dentro de um campo: mínimo `min` decimais (padrão 2), mantém até 6 se o valor os tiver.
function fmtCampoValor(v, min) {
    v = Number(v);
    if (!isFinite(v)) return '';
    min = min === undefined ? 2 : min;
    const casas = Math.min(6, Math.max(min, ((String(Math.round(v * 1e6) / 1e6).split('.')[1]) || '').length));
    return fmtNum(v, casas);
}

// Ao sair de um campo .num-fmt reescreve o que foi digitado na forma correta (1.000,00).
function formatarCampo(el) {
    if (!el || !el.value || !el.value.trim()) return;
    const v = el.dataset.preco ? lerPreco(el.value, true) : lerNumero(el.value, true);
    if (isNaN(v)) return;
    const min = el.dataset.min !== undefined ? Number(el.dataset.min) : 2;
    const novo = fmtCampoValor(v, min);
    if (novo !== el.value) { el.value = novo; el.dispatchEvent(new Event('input', { bubbles: true })); }
}
document.addEventListener('focusout', e => { if (e.target && e.target.classList && e.target.classList.contains('num-fmt')) formatarCampo(e.target); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('num-fmt')) formatarCampo(e.target); });
