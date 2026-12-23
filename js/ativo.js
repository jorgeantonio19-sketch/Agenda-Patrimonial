// ativo.js — ecrã de detalhe de um ativo (toque numa linha da Watchlist)
// Mostra: cotação, gráfico (1D 5D 1M 6M 1A 5A), intervalo 52 semanas, indicadores,
// dividendos, perfil da empresa e notícias. Dados vêm de /api/ativo (Yahoo Finance).

    let ativoTicker = null;
    let ativoPedido = 0;          // identifica o pedido mais recente (ignora respostas atrasadas)
    let ativoDados = null;        // resposta completa
    let ativoRange = '1mo';
    let ativoGraficos = {};       // cache dos gráficos por período
    let ativoPontosAtuais = [];
    let ativoMoeda = 'USD';

    const ATIVO_PERIODOS = [['1d', '1D'], ['5d', '5D'], ['1mo', '1M'], ['6mo', '6M'], ['1y', '1A'], ['5y', '5A']];

    // ---------- utilitários ----------
    function ativoEsc(s) {
        return String(s === null || s === undefined ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function ativoSimbolo(m) { return m === 'EUR' ? '€' : (m === 'BRL' ? 'R$' : (m === 'GBP' ? '£' : (m === 'USD' || !m ? '$' : m + ' '))); }
    function ativoPreco(v, moeda, casas) {
        if (v === null || v === undefined || isNaN(v)) return '—';
        casas = casas === undefined ? 2 : casas;
        return ativoSimbolo(moeda || ativoMoeda) + Number(v).toLocaleString('en-US', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    }
    function ativoNum(v, casas) {
        if (v === null || v === undefined || isNaN(v)) return '—';
        return Number(v).toLocaleString('pt-PT', { minimumFractionDigits: casas || 0, maximumFractionDigits: casas === undefined ? 2 : casas });
    }
    function ativoCompacto(v, moeda) {
        if (v === null || v === undefined || isNaN(v)) return '—';
        const a = Math.abs(v), s = v < 0 ? '-' : '';
        const pre = moeda ? ativoSimbolo(moeda) : '';
        const f = (x, suf) => s + pre + x.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) + ' ' + suf;
        if (a >= 1e12) return f(a / 1e12, 'tri');
        if (a >= 1e9) return f(a / 1e9, 'bi');
        if (a >= 1e6) return f(a / 1e6, 'mi');
        if (a >= 1e3) return f(a / 1e3, 'mil');
        return s + pre + a.toLocaleString('pt-PT', { maximumFractionDigits: 2 });
    }
    function ativoPct(v, casas) {   // v já em %
        if (v === null || v === undefined || isNaN(v)) return '—';
        return Number(v).toLocaleString('pt-PT', { minimumFractionDigits: casas === undefined ? 2 : casas, maximumFractionDigits: casas === undefined ? 2 : casas }) + '%';
    }
    function ativoData(ts, comHora) {
        if (!ts) return '—';
        const d = new Date(ts * 1000);
        const dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0'), mi = String(d.getMinutes()).padStart(2, '0');
        return comHora ? `${dd}/${mm} ${hh}:${mi}` : `${dd}/${mm}/${d.getFullYear()}`;
    }
    function ativoHa(ts) {
        if (!ts) return '';
        const seg = Math.max(0, Date.now() / 1000 - ts);
        if (seg < 3600) return 'há ' + Math.max(1, Math.round(seg / 60)) + ' min';
        if (seg < 86400) return 'há ' + Math.round(seg / 3600) + ' h';
        return 'há ' + Math.round(seg / 86400) + ' d';
    }
    function ativoEstadoMercado(m) {
        return ({ REGULAR: 'Mercado aberto', PRE: 'Pré-mercado', POST: 'Pós-mercado', PREPRE: 'Pré-mercado', POSTPOST: 'Pós-mercado', CLOSED: 'Mercado fechado' })[m] || '';
    }
    const ativoRecomendacoes = { strong_buy: 'Compra forte', buy: 'Compra', hold: 'Manter', underperform: 'Abaixo do mercado', sell: 'Venda', none: '—' };

    // ---------- abrir / fechar ----------
    function abrirDetalheAtivo(ticker) {
        ativoTicker = ticker;
        ativoDados = null;
        ativoGraficos = {};
        ativoRange = '1mo';
        const modal = document.getElementById('modalAtivo');
        if (!modal) return;
        document.getElementById('ativoTitulo').textContent = '📊 ' + ticker;
        modal.classList.add('active');
        const corpo = document.getElementById('ativoCorpo');
        if (corpo) corpo.scrollTop = 0;
        carregarDetalheAtivo();
    }

    function fecharDetalheAtivo() {
        ativoPedido++;   // invalida respostas em voo
        const modal = document.getElementById('modalAtivo');
        if (modal) modal.classList.remove('active');
        ativoTicker = null;
    }

    function recarregarDetalheAtivo() {
        if (!ativoTicker) return;
        ativoGraficos = {};
        carregarDetalheAtivo();
    }

    // ---------- carregar ----------
    async function carregarDetalheAtivo() {
        const meu = ++ativoPedido;
        const ticker = ativoTicker;
        const corpo = document.getElementById('ativoCorpo');
        const btn = document.getElementById('ativoRefresh');
        if (btn) btn.classList.add('girando');
        if (!ativoDados) corpo.innerHTML = '<div class="ativo-vazio">A carregar informação…</div>';

        let dados = null, erro = null;
        try {
            const r = await fetch(`/api/ativo?symbol=${encodeURIComponent(ticker)}&range=${ativoRange}&_=${Date.now()}`);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            dados = await r.json();
        } catch (e) { erro = e; }

        if (meu !== ativoPedido) return;     // fechou ou pediu outro ativo entretanto
        if (btn) btn.classList.remove('girando');

        if (!dados) {
            await ativoMostrarFallback(ticker, erro, meu);
            return;
        }
        ativoDados = dados;
        ativoMoeda = dados.moeda || 'USD';
        if (dados.grafico) ativoGraficos[ativoRange] = dados.grafico;
        ativoDesenhar();
    }

    // Sem /api/ativo (ex.: a testar fora do Vercel): mostra pelo menos o preço que a Watchlist já tem.
    async function ativoMostrarFallback(ticker, erro, meu) {
        const corpo = document.getElementById('ativoCorpo');
        let basico = null;
        try { basico = (typeof wlCache !== 'undefined' && wlCache[ticker]) || (typeof buscarPrecoYahoo === 'function' ? await buscarPrecoYahoo(ticker) : null); } catch (e) {}
        if (meu !== ativoPedido) return;
        const sobe = basico && basico.variacao >= 0;
        corpo.innerHTML = `
            ${basico ? `<div class="ativo-topo"><div class="ativo-preco">${basico.preco.toFixed(2)}</div>
                <div class="ativo-var" style="color:${sobe ? 'var(--pos)' : 'var(--neg)'};">${sobe ? '+' : ''}${basico.variacaoAbs.toFixed(2)} (${sobe ? '+' : ''}${basico.variacao.toFixed(2)}%)</div></div>` : ''}
            <div class="ativo-erro">
                <div>Não consegui carregar os detalhes agora.</div>
                <div class="ativo-mini">${ativoEsc(erro && erro.message || 'sem ligação')}</div>
                <button class="ativo-btn" onclick="recarregarDetalheAtivo()">Tentar de novo</button>
            </div>`;
    }

    // ---------- desenhar ----------
    function ativoDesenhar() {
        const d = ativoDados;
        const corpo = document.getElementById('ativoCorpo');
        const m = ativoMoeda;
        const c = d.cotacao;
        let html = '';

        // topo
        document.getElementById('ativoTitulo').textContent = '📊 ' + d.symbol;
        html += `<div class="ativo-nome">${ativoEsc(d.nome)}</div>
                 <div class="ativo-mini">${ativoEsc([d.bolsa, d.moeda, d.tipo].filter(Boolean).join(' · '))}</div>`;
        if (c) {
            const sobe = (c.variacao || 0) >= 0;
            const cor = sobe ? '#34d399' : '#f87171';
            const sg = sobe ? '+' : '';
            html += `<div class="ativo-topo">
                        <div class="ativo-preco">${ativoPreco(c.preco, m)}</div>
                        <div class="ativo-var" style="color:${cor};">${c.variacao !== null ? sg + ativoNum(c.variacao, 2) + ' (' + sg + ativoNum(c.variacaoPct, 2) + '%)' : ''}</div>
                     </div>
                     <div class="ativo-mini">${ativoEsc(ativoEstadoMercado(c.mercado))}${c.ts ? ' · atualizado ' + ativoData(c.ts, true) : ''}</div>`;
        }

        // gráfico
        html += `<div class="ativo-periodos">${ATIVO_PERIODOS.map(([k, t]) =>
            `<button class="ativo-per${k === ativoRange ? ' ativa' : ''}" onclick="ativoMudarPeriodo('${k}')">${t}</button>`).join('')}</div>
                 <div class="ativo-grafico-wrap">
                    <div class="ativo-scrub" id="ativoScrub">&nbsp;</div>
                    <canvas id="ativoCanvas" class="ativo-canvas"></canvas>
                 </div>`;

        // sua posição (dados do próprio app; só aparece se o ativo está no Histórico)
        html += ativoPosicaoHtml(d.symbol, c ? c.preco : null, m);

        // dia
        if (c) {
            html += `<div class="ativo-secao">Hoje</div><div class="ativo-grade">
                ${ativoLinha('Abertura', ativoPreco(c.abertura, m))}
                ${ativoLinha('Fecho anterior', ativoPreco(c.anterior, m))}
                ${ativoLinha('Máxima do dia', ativoPreco(c.maxDia, m))}
                ${ativoLinha('Mínima do dia', ativoPreco(c.minDia, m))}
                ${ativoLinha('Volume', ativoCompacto(c.volume))}
                ${d.indicadores ? ativoLinha('Volume médio', ativoCompacto(d.indicadores.mediaVolume)) : ''}
            </div>`;
            // 52 semanas
            if (c.max52 && c.min52 && c.max52 > c.min52) {
                const pos = Math.min(100, Math.max(0, (c.preco - c.min52) / (c.max52 - c.min52) * 100));
                html += `<div class="ativo-secao">Intervalo de 52 semanas</div>
                    <div class="ativo-52"><div class="ativo-52-barra"><div class="ativo-52-ponto" style="left:${pos}%"></div></div>
                    <div class="ativo-52-nums"><span>${ativoPreco(c.min52, m)}</span><span>${ativoPreco(c.max52, m)}</span></div></div>`;
            }
        }

        // indicadores
        const i = d.indicadores;
        if (i) {
            const itens = [
                ['Valor de mercado', ativoCompacto(i.valorMercado, m)],
                ['P/L (lucro)', i.pl !== null ? ativoNum(i.pl, 2) : '—'],
                ['P/L futuro', i.plFuturo !== null ? ativoNum(i.plFuturo, 2) : '—'],
                ['Lucro por ação', ativoPreco(i.lpa, m)],
                ['Dividendo anual', i.dividendoAnual !== null ? ativoPreco(i.dividendoAnual, m) : '—'],
                ['Dividend yield', i.yield !== null ? ativoPct(i.yield * 100) : '—'],
                ['Payout', i.payout !== null ? ativoPct(i.payout * 100, 1) : '—'],
                ['Beta', i.beta !== null ? ativoNum(i.beta, 2) : '—'],
                ['Preço / Val. patrimonial', i.precoValorPatrimonial !== null ? ativoNum(i.precoValorPatrimonial, 2) : '—'],
                ['Receita', ativoCompacto(i.receita, m)],
                ['Margem líquida', i.margemLiquida !== null ? ativoPct(i.margemLiquida * 100, 1) : '—'],
                ['ROE', i.roe !== null ? ativoPct(i.roe * 100, 1) : '—'],
                ['Dívida / Património', i.dividaPatrimonio !== null ? ativoNum(i.dividaPatrimonio, 1) + '%' : '—'],
                ['Caixa', ativoCompacto(i.caixa, m)],
                ['Ações em circulação', ativoCompacto(i.acoesEmCirculacao)],
                ['Próximos resultados', i.proximosResultados ? ativoData(i.proximosResultados) : '—'],
                ['Data ex-dividendo', i.exDividendo ? ativoData(i.exDividendo) : '—']
            ].filter(x => x[1] !== '—');
            if (itens.length) html += `<div class="ativo-secao">Indicadores</div><div class="ativo-grade">${itens.map(x => ativoLinha(x[0], x[1])).join('')}</div>`;

            if (i.recomendacao || i.precoAlvo) {
                html += `<div class="ativo-secao">Analistas</div><div class="ativo-grade">
                    ${i.recomendacao ? ativoLinha('Consenso', ativoEsc(ativoRecomendacoes[i.recomendacao] || i.recomendacao)) : ''}
                    ${i.precoAlvo ? ativoLinha('Preço-alvo médio', ativoPreco(i.precoAlvo, m)) : ''}
                    ${i.precoAlvoMin ? ativoLinha('Alvo mínimo', ativoPreco(i.precoAlvoMin, m)) : ''}
                    ${i.precoAlvoMax ? ativoLinha('Alvo máximo', ativoPreco(i.precoAlvoMax, m)) : ''}
                    ${i.nAnalistas ? ativoLinha('Nº de analistas', ativoNum(i.nAnalistas, 0)) : ''}
                </div>`;
            }
        }

        // dividendos
        if (d.dividendos && d.dividendos.length) {
            html += `<div class="ativo-secao">Dividendos recentes</div><div class="ativo-grade">
                ${d.dividendos.map(x => ativoLinha(ativoData(x.ts), ativoPreco(x.valor, m, 4))).join('')}</div>`;
        }

        // perfil
        const p = d.perfil;
        if (p && (p.setor || p.industria || p.descricao)) {
            html += `<div class="ativo-secao">Sobre a empresa</div><div class="ativo-grade">
                ${p.setor ? ativoLinha('Setor', ativoEsc(p.setor)) : ''}
                ${p.industria ? ativoLinha('Indústria', ativoEsc(p.industria)) : ''}
                ${p.pais ? ativoLinha('País', ativoEsc(p.pais)) : ''}
                ${p.funcionarios ? ativoLinha('Funcionários', ativoNum(p.funcionarios, 0)) : ''}
                ${p.site && /^https?:\/\//i.test(p.site) ? ativoLinha('Site', `<a class="ativo-link" href="${ativoEsc(p.site)}" target="_blank" rel="noopener noreferrer">${ativoEsc(p.site.replace(/^https?:\/\/(www\.)?/i, ''))}</a>`) : ''}
            </div>
            ${p.descricao ? `<div class="ativo-desc" id="ativoDesc">${ativoEsc(p.descricao)}</div><button class="ativo-btn ativo-btn-leve" onclick="document.getElementById('ativoDesc').classList.toggle('aberta'); this.textContent = document.getElementById('ativoDesc').classList.contains('aberta') ? 'Mostrar menos' : 'Ler mais';">Ler mais</button>` : ''}`;
        }

        // notícias
        if (d.noticias && d.noticias.length) {
            html += `<div class="ativo-secao">Notícias recentes</div>` + d.noticias.map(n => {
                const ok = /^https?:\/\//i.test(n.link || '');
                const img = n.imagem && /^https?:\/\//i.test(n.imagem) ? `<img class="ativo-nt-img" src="${ativoEsc(n.imagem)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
                const corpoN = `${img}<div class="ativo-nt-txt"><div class="ativo-nt-tit">${ativoEsc(n.titulo)}</div>
                    <div class="ativo-mini">${ativoEsc(n.fonte)}${n.ts ? ' · ' + ativoHa(n.ts) : ''}</div></div>`;
                return ok ? `<a class="ativo-nt" href="${ativoEsc(n.link)}" target="_blank" rel="noopener noreferrer">${corpoN}</a>`
                          : `<div class="ativo-nt">${corpoN}</div>`;
            }).join('');
        } else if (d.diagnostico && d.diagnostico.noticias) {
            html += `<div class="ativo-secao">Notícias recentes</div><div class="ativo-vazio">Sem notícias de momento.</div>`;
        }

        // diagnóstico (rodapé discreto)
        const dg = d.diagnostico || {};
        const marca = (v) => v === true ? '✓' : (v === false ? '✗' : '–');
        html += `<div class="ativo-diag">gráfico ${marca(dg.grafico)} · indicadores ${marca(dg.indicadores)} · notícias ${marca(dg.noticias)} · dividendos ${marca(dg.dividendos)} — fonte: Yahoo Finance, pode ter atraso</div>`;

        corpo.innerHTML = html;
        ativoDesenharGrafico();
        ativoLigarScrub();
    }

    function ativoPosicaoHtml(simbolo, precoAtual, moedaYahoo) {
        if (typeof resumoPosicaoAtivo !== 'function') return '';
        const r = resumoPosicaoAtivo(simbolo);
        if (!r) return '';
        const mo = r.moeda;
        const verde = (t) => `<span style="color:var(--pos);">${t}</span>`, verm = (t) => `<span style="color:var(--neg);">${t}</span>`;
        const sinal = (v, t) => v >= 0 ? verde('+' + t) : verm('-' + t);
        let linhas = '';
        if (r.qtd > 0) {
            linhas += ativoLinha('Cotas', fmtQtd(r.qtd).replace('.', ','));
            linhas += ativoLinha('Preço médio real (PM)', ativoPreco(r.pm, mo, 3));
            linhas += ativoLinha('Capital alocado', ativoPreco(Math.max(0, r.capital), mo));
            if (precoAtual && moedaYahoo === mo) {
                const valor = precoAtual * r.qtd, res = valor - r.capital;
                linhas += ativoLinha('Valor atual', ativoPreco(valor, mo));
                const pct = r.capital > 0 ? ' (' + (res >= 0 ? '+' : '-') + ativoNum(Math.abs(res / r.capital * 100), 1) + '%)' : '';
                linhas += ativoLinha('Resultado', sinal(res, ativoPreco(Math.abs(res), mo) + pct));
                const vs = r.pm > 0 ? (precoAtual / r.pm - 1) * 100 : null;
                if (vs !== null) linhas += ativoLinha('Preço atual vs PM', vs >= 0 ? verde('▲ +' + ativoNum(vs, 1) + '%') : verm('▼ ' + ativoNum(vs, 1) + '%'));
            }
        } else {
            linhas += ativoLinha('Posição', 'encerrada (0 cotas)');
        }
        if (r.nDividendos) linhas += ativoLinha('Dividendos recebidos', verde(ativoPreco(r.dividendos, mo)) + ` · ${r.nDividendos} pag.`);
        if (r.nOpcoes) linhas += ativoLinha('Ganho com opções', sinal(r.ganhoOpcoes, ativoPreco(Math.abs(r.ganhoOpcoes), mo)) + ` · ${r.nOpcoes} venda(s)`);
        const nota = (r.qtd > 0 && !precoAtual)
            ? 'Não encontrei cotação para “' + ativoEsc(r.ticker) + '” na Yahoo, por isso não calculei o valor atual nem o resultado. Ativos fora dos EUA e da B3 precisam do sufixo da bolsa no ticker (ex.: VHYL.L = Londres, .DE = Frankfurt, .MI = Milão). Edite o ticker no Histórico.'
            : (r.qtd > 0 && precoAtual && moedaYahoo !== mo)
            ? 'A moeda da cotação (' + ativoEsc(moedaYahoo) + ') é diferente da moeda dos seus registos (' + ativoEsc(mo) + '), por isso não calculei o resultado.'
            : 'Resultado = valor atual − capital alocado (o capital já desconta os prémios de opções). Cálculo feito com os seus registos.';
        return `<div class="ativo-secao">Sua posição</div><div class="ativo-grade">${linhas}</div><div class="ativo-mini" style="margin-top:6px;">${nota}</div>`;
    }

    function ativoLinha(rotulo, valor) {
        return `<div class="ativo-lin"><span>${rotulo}</span><span>${valor}</span></div>`;
    }

    // ---------- gráfico ----------
    async function ativoMudarPeriodo(range) {
        if (range === ativoRange || !ativoTicker) return;
        ativoRange = range;
        document.querySelectorAll('.ativo-per').forEach(b => b.classList.toggle('ativa', b.getAttribute('onclick').includes("'" + range + "'")));
        if (ativoGraficos[range]) { ativoDesenharGrafico(); return; }
        const meu = ativoPedido, ticker = ativoTicker;
        const cv = document.getElementById('ativoCanvas');
        if (cv) cv.style.opacity = '0.35';
        try {
            const r = await fetch(`/api/ativo?symbol=${encodeURIComponent(ticker)}&range=${range}&parte=grafico&_=${Date.now()}`);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const j = await r.json();
            if (meu !== ativoPedido || ticker !== ativoTicker || range !== ativoRange) return;
            if (j.grafico) ativoGraficos[range] = j.grafico;
        } catch (e) { /* fica sem dados: o gráfico mostra a mensagem */ }
        if (meu !== ativoPedido || range !== ativoRange) return;
        ativoDesenharGrafico();
    }

    function ativoDesenharGrafico() {
        const cv = document.getElementById('ativoCanvas');
        if (!cv) return;
        cv.style.opacity = '1';
        const g = ativoGraficos[ativoRange];
        const pts = g && g.pontos || [];
        ativoPontosAtuais = pts;
        const dpr = window.devicePixelRatio || 1;
        const W = cv.clientWidth, H = cv.clientHeight;
        if (!W || !H) return;
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        const ctx = cv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const scrub = document.getElementById('ativoScrub');
        if (scrub) scrub.innerHTML = '&nbsp;';

        if (pts.length < 2) {
            ctx.fillStyle = '#64748b'; ctx.font = '13px -apple-system, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Sem dados de gráfico para este período', W / 2, H / 2);
            cv._geo = null;
            return;
        }
        const base = (ativoRange === '1d' && g.anterior) ? g.anterior : pts[0][1];
        const ult = pts[pts.length - 1][1];
        const cor = ult >= base ? '#34d399' : '#f87171';
        let min = Infinity, max = -Infinity;
        pts.forEach(p => { if (p[1] < min) min = p[1]; if (p[1] > max) max = p[1]; });
        if (ativoRange === '1d' && g.anterior) { min = Math.min(min, g.anterior); max = Math.max(max, g.anterior); }
        if (max === min) { max += 1; min -= 1; }
        const pad = (max - min) * 0.08; min -= pad; max += pad;
        const mx = 4, my = 6;
        const x = (i) => mx + (W - 2 * mx) * (i / (pts.length - 1));
        const y = (v) => my + (H - 2 * my) * (1 - (v - min) / (max - min));

        // linha de referência (fecho anterior no 1D)
        if (ativoRange === '1d' && g.anterior) {
            ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(0, y(g.anterior)); ctx.lineTo(W, y(g.anterior)); ctx.stroke(); ctx.setLineDash([]);
        }
        // área
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, cor === '#34d399' ? 'rgba(52,211,153,0.28)' : 'rgba(248,113,113,0.28)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath(); ctx.moveTo(x(0), y(pts[0][1]));
        pts.forEach((p, i) => ctx.lineTo(x(i), y(p[1])));
        ctx.lineTo(x(pts.length - 1), H); ctx.lineTo(x(0), H); ctx.closePath();
        ctx.fillStyle = grad; ctx.fill();
        // linha
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(x(i), y(p[1])) : ctx.moveTo(x(i), y(p[1])));
        ctx.strokeStyle = cor; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();

        cv._geo = { W, H, pts, x, y, cor, base };
        // resumo do período
        const varP = (ult - pts[0][1]) / pts[0][1] * 100;
        if (scrub) scrub.innerHTML = `<span style="color:${varP >= 0 ? 'var(--pos)' : 'var(--neg)'}">${varP >= 0 ? '+' : ''}${ativoNum(varP, 2)}% no período</span>`;
    }

    function ativoLigarScrub() {
        const cv = document.getElementById('ativoCanvas');
        if (!cv || cv._scrubPronto) return;
        cv._scrubPronto = true;
        const mover = (e) => {
            const geo = cv._geo; if (!geo) return;
            const r = cv.getBoundingClientRect();
            const px = Math.min(geo.W, Math.max(0, e.clientX - r.left));
            const i = Math.round((px - 4) / (geo.W - 8) * (geo.pts.length - 1));
            const k = Math.min(geo.pts.length - 1, Math.max(0, i));
            ativoDesenharGrafico();
            const g2 = cv._geo; const ctx = cv.getContext('2d');
            const p = g2.pts[k], xx = g2.x(k), yy = g2.y(p[1]);
            ctx.strokeStyle = 'rgba(226,232,240,0.6)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, g2.H); ctx.stroke();
            ctx.fillStyle = g2.cor; ctx.beginPath(); ctx.arc(xx, yy, 4, 0, Math.PI * 2); ctx.fill();
            const sc = document.getElementById('ativoScrub');
            if (sc) sc.textContent = `${ativoPreco(p[1], ativoMoeda)} · ${ativoData(p[0], ativoRange === '1d' || ativoRange === '5d')}`;
        };
        cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv._ativo = true; mover(e); });
        cv.addEventListener('pointermove', (e) => { if (cv._ativo) mover(e); });
        const fim = () => { if (cv._ativo) { cv._ativo = false; ativoDesenharGrafico(); } };
        cv.addEventListener('pointerup', fim);
        cv.addEventListener('pointercancel', fim);
    }

    window.addEventListener('resize', () => { if (document.getElementById('modalAtivo') && document.getElementById('modalAtivo').classList.contains('active')) ativoDesenharGrafico(); });
