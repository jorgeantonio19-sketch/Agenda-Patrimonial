// juros.js — Calculadora de Juros Compostos (aba Menu)
// Capital inicial + aporte mensal, taxa ao mês ou ao ano, prazo em meses ou anos.
// Convenção: o aporte entra no FIM de cada mês (depois de os juros do mês serem somados).
// Taxa anual é tratada como taxa EFETIVA: i_mensal = (1 + i_anual)^(1/12) − 1.

    const JUROS_CHAVE = 'agenda_juros_entradas';
    let jurosTaxaTipo = 'ANO';     // 'MES' | 'ANO'
    let jurosPrazoTipo = 'ANO';    // 'MES' | 'ANO'
    let jurosUltimo = null;        // última simulação (para o gráfico poder redesenhar)

    function jurosNum(id) {
        const v = lerNumero(document.getElementById(id).value);
        return isFinite(v) ? v : 0;
    }

    // Formata na moeda de exibição escolhida no Menu (sem converter: os números são os que o usuário digitou)
    function jurosFmt(v) {
        const m = (typeof moedaExibicao !== 'undefined') ? moedaExibicao : 'USD';
                const sim = m === 'EUR' ? '€' : (m === 'BRL' ? 'R$' : '$');
        return sim + fmtNum(v);
    }
    function jurosPct(v, casas) {
        return fmtNum(v, casas) + '%';
    }

    // Núcleo puro (testável): devolve a série mês a mês.
    function simularJurosCompostos(capital, aporte, taxaPct, taxaTipo, prazo, prazoTipo) {
        const meses = Math.round(prazoTipo === 'ANO' ? prazo * 12 : prazo);
        const taxa = taxaPct / 100;
        const im = taxaTipo === 'ANO' ? Math.pow(1 + taxa, 1 / 12) - 1 : taxa;
        const ia = taxaTipo === 'ANO' ? taxa : Math.pow(1 + taxa, 12) - 1;
        const serie = [{ mes: 0, investido: capital, total: capital }];
        let saldo = capital, investido = capital;
        for (let m = 1; m <= meses; m++) {
            saldo = saldo * (1 + im) + aporte;
            investido += aporte;
            serie.push({ mes: m, investido, total: saldo });
        }
        return { meses, im, ia, serie };
    }

    function jurosDefinirTaxa(t) { jurosTaxaTipo = t; calcularJuros(); }
    function jurosDefinirPrazo(t) { jurosPrazoTipo = t; calcularJuros(); }

    function calcularJuros() {
        const capital = Math.max(0, jurosNum('jurosCapital'));
        const aporte = Math.max(0, jurosNum('jurosAporte'));
        const taxa = jurosNum('jurosTaxa');
        const prazo = Math.max(0, jurosNum('jurosPrazo'));

        document.getElementById('jurosTaxaMes').classList.toggle('active', jurosTaxaTipo === 'MES');
        document.getElementById('jurosTaxaAno').classList.toggle('active', jurosTaxaTipo === 'ANO');
        document.getElementById('jurosPrazoMes').classList.toggle('active', jurosPrazoTipo === 'MES');
        document.getElementById('jurosPrazoAno').classList.toggle('active', jurosPrazoTipo === 'ANO');
        try { localStorage.setItem(JUROS_CHAVE, JSON.stringify({ capital: document.getElementById('jurosCapital').value, aporte: document.getElementById('jurosAporte').value, taxa: document.getElementById('jurosTaxa').value, prazo: document.getElementById('jurosPrazo').value, taxaTipo: jurosTaxaTipo, prazoTipo: jurosPrazoTipo })); } catch (e) {}

        const res = document.getElementById('jurosResultado');
        const det = document.getElementById('jurosDetalhe');
        const graf = document.getElementById('jurosGraficoWrap');
        const tab = document.getElementById('jurosTabelaWrap');
        const meses = Math.round(jurosPrazoTipo === 'ANO' ? prazo * 12 : prazo);

        if (meses < 1 || (capital === 0 && aporte === 0)) {
            { const rm0 = document.getElementById('jurosRendaMes'); if (rm0) rm0.style.display = 'none'; } res.textContent = '—'; det.innerHTML = 'Preencha capital (ou aporte), taxa e prazo.';
            graf.style.display = 'none'; tab.style.display = 'none'; jurosUltimo = null;
            return;
        }
        if (meses > 1200 || taxa < 0 || taxa > 1000) {
            { const rm1 = document.getElementById('jurosRendaMes'); if (rm1) rm1.style.display = 'none'; } res.textContent = '—'; det.innerHTML = 'Valores fora do limite (prazo até 100 anos, taxa de 0 a 1000%).';
            graf.style.display = 'none'; tab.style.display = 'none'; jurosUltimo = null;
            return;
        }

        const r = simularJurosCompostos(capital, aporte, taxa, jurosTaxaTipo, prazo, jurosPrazoTipo);
        const fim = r.serie[r.serie.length - 1];
        const juros = fim.total - fim.investido;
        jurosUltimo = r;

        res.textContent = jurosFmt(fim.total);
        const rm = document.getElementById('jurosRendaMes');
        if (rm) { rm.style.display = 'block'; rm.innerHTML = '<span>💸 Rendimento por mês</span><b>' + jurosFmt(fim.total * r.im) + '</b><small>valor final × ' + jurosPct(r.im * 100, 3) + ' ao mês</small>'; }
        det.innerHTML =
            `<div class="juros-lin"><span>Total investido</span><b>${jurosFmt(fim.investido)}</b></div>` +
            `<div class="juros-lin"><span>Juros ganhos</span><b style="color:var(--pos);">${jurosFmt(juros)}</b></div>` +
            `<div class="juros-lin"><span>Retorno sobre o investido</span><b>${fim.investido > 0 ? jurosPct(juros / fim.investido * 100, 1) : '—'}</b></div>` +
            `<div class="juros-lin"><span>Taxa equivalente</span><b>${jurosPct(r.im * 100, 3)} ao mês · ${jurosPct(r.ia * 100, 2)} ao ano</b></div>` +
            `<div class="juros-lin"><span>Prazo</span><b>${Math.floor(meses / 12)} ano(s) e ${meses % 12} mês(es)</b></div>`;

        // tabela ano a ano (+ linha final se o prazo não for múltiplo de 12)
        const linhas = [];
        for (let m = 12; m <= meses; m += 12) linhas.push(r.serie[m]);
        if (meses % 12 !== 0) linhas.push(fim);
        document.getElementById('jurosTabelaCorpo').innerHTML = linhas.map(p => {
            const rot = p.mes % 12 === 0 ? 'Ano ' + (p.mes / 12) : 'Mês ' + p.mes;
            return `<tr><td>${rot}</td><td>${jurosFmt(p.investido)}</td><td style="color:var(--pos);">${jurosFmt(p.total - p.investido)}</td><td><b>${jurosFmt(p.total)}</b></td></tr>`;
        }).join('');

        graf.style.display = 'block'; tab.style.display = 'block';
        desenharGraficoJuros();
    }

    function desenharGraficoJuros() {
        const cv = document.getElementById('jurosCanvas');
        if (!cv || !jurosUltimo) return;
        const dpr = window.devicePixelRatio || 1;
        const W = cv.clientWidth, H = cv.clientHeight;
        if (!W || !H) return;
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        const ctx = cv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const s = jurosUltimo.serie, n = s.length - 1;
        const max = Math.max(...s.map(p => p.total)) || 1;
        const px = 6, py = 8;
        const X = (m) => px + (W - 2 * px) * (n === 0 ? 0 : m / n);
        const Y = (v) => py + (H - 2 * py) * (1 - v / max);

        // área dos juros (entre investido e total)
        ctx.beginPath();
        s.forEach((p, i) => i ? ctx.lineTo(X(p.mes), Y(p.total)) : ctx.moveTo(X(p.mes), Y(p.total)));
        for (let i = n; i >= 0; i--) ctx.lineTo(X(s[i].mes), Y(s[i].investido));
        ctx.closePath(); ctx.fillStyle = 'rgba(52,211,153,0.25)'; ctx.fill();
        // área investido
        ctx.beginPath();
        s.forEach((p, i) => i ? ctx.lineTo(X(p.mes), Y(p.investido)) : ctx.moveTo(X(p.mes), Y(p.investido)));
        ctx.lineTo(X(n), H - py); ctx.lineTo(X(0), H - py); ctx.closePath();
        ctx.fillStyle = 'rgba(59,130,246,0.25)'; ctx.fill();
        // linhas
        const linha = (chave, cor) => { ctx.beginPath(); s.forEach((p, i) => i ? ctx.lineTo(X(p.mes), Y(p[chave])) : ctx.moveTo(X(p.mes), Y(p[chave]))); ctx.strokeStyle = cor; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(); };
        linha('investido', '#60a5fa'); linha('total', '#34d399');
    }

    function iniciarJuros() {
        if (!document.getElementById('jurosCapital')) return;
        try {
            const salvo = JSON.parse(localStorage.getItem(JUROS_CHAVE) || 'null');
            if (salvo) {
                document.getElementById('jurosCapital').value = salvo.capital ? fmtCampoValor(lerNumero(salvo.capital)) : '';
                document.getElementById('jurosAporte').value = salvo.aporte ? fmtCampoValor(lerNumero(salvo.aporte)) : '';
                document.getElementById('jurosTaxa').value = salvo.taxa ? fmtCampoValor(lerNumero(salvo.taxa)) : '';
                document.getElementById('jurosPrazo').value = salvo.prazo ? fmtCampoValor(lerNumero(salvo.prazo), 0) : '';
                if (salvo.taxaTipo === 'MES' || salvo.taxaTipo === 'ANO') jurosTaxaTipo = salvo.taxaTipo;
                if (salvo.prazoTipo === 'MES' || salvo.prazoTipo === 'ANO') jurosPrazoTipo = salvo.prazoTipo;
            }
        } catch (e) {}
        calcularJuros();
        window.addEventListener('resize', desenharGraficoJuros);
        // O cartão está na aba Menu (escondida ao arrancar): redesenha o gráfico quando ficar visível
        if (window.ResizeObserver) new ResizeObserver(() => desenharGraficoJuros()).observe(document.getElementById('jurosCanvas'));
    }
    iniciarJuros();
