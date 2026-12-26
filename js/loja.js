// loja.js — Menu → Livros e Cursos: SÓ links de afiliado (o app não vende nada).
// Os links agora ficam no servidor (api/loja.js) e são editados DENTRO do app: segure o dedo no título «Livros e Cursos» → senha de editor.
// LOJA_ITENS abaixo é só um plano B (usado se o servidor não responder). COMO ADICIONAR aqui: copie um bloco dentro de LOJA_ITENS, preencha e salve. Exemplo (apague os // para usar):
//   { tipo: 'livro', titulo: 'O Investidor Inteligente', autor: 'Benjamin Graham', descricao: 'Clássico sobre investir com margem de segurança.', link: 'https://SEU-LINK-DE-AFILIADO', imagem: '' },
//   { tipo: 'curso', titulo: 'Nome do curso', autor: 'Quem ensina', descricao: 'Uma linha sobre o curso.', link: 'https://SEU-LINK-DE-AFILIADO', imagem: '' },
// tipo: 'livro' ou 'curso' | imagem: URL da capa (opcional; sem ela aparece o emoji) | link: seu link de afiliado.

    const LOJA_ITENS = [
    ];

    // Itens fixos (sempre aparecem primeiro, sem depender do servidor): o livro do autor do app.
    const LOJA_FIXOS = [
        { tipo: 'livro', titulo: 'Dinheiro Sem Fronteiras', autor: 'Jorge Costa', descricao: 'Livro do autor do app. O manual de educação financeira para transformar hábitos em riqueza real.', link: 'https://www.amazon.com.br/dp/B0HXTFGHVR', imagem: '/capa-dinheiro-sem-fronteiras.jpg' }
    ];

    let lojaFiltro = 'TODOS';   // TODOS | livro | curso
    const LOJA_CACHE = 'agenda_loja_cache';
    let lojaRemota = null;      // lista vinda do servidor (null = ainda não carregou)
    let lojaChave = '';         // senha de editor (só nesta sessão; nunca vai para o código nem para o localStorage)
    try { lojaChave = sessionStorage.getItem('agenda_loja_key') || ''; } catch (e) {}

    function lojaLista() {
        if (lojaRemota) return lojaRemota;
        try { const c = JSON.parse(localStorage.getItem(LOJA_CACHE) || 'null'); if (Array.isArray(c) && c.length) return c; } catch (e) {}
        return LOJA_ITENS;
    }
    async function carregarLojaRemota() {
        try {
            const r = await fetch('/api/loja', { cache: 'no-store' });
            if (!r.ok) return;
            const d = await r.json();
            if (d && Array.isArray(d.itens)) { lojaRemota = d.itens; try { localStorage.setItem(LOJA_CACHE, JSON.stringify(d.itens)); } catch (e) {} }
        } catch (e) {}
    }
    async function abrirLoja() { abrirTela('telaLoja'); renderizarLoja(); await carregarLojaRemota(); renderizarLoja(); }
    function lojaAba(f) { lojaFiltro = f; renderizarLoja(); }

    // ---- modo editor (só o dono): segure o dedo no título ----
    let lojaPressTimer = null;
    function lojaIniciarPress() { lojaPressTimer = setTimeout(lojaPedirSenha, 900); }
    function lojaCancelarPress() { clearTimeout(lojaPressTimer); }
    async function lojaChamar(corpo, chave) {
        const r = await fetch('/api/loja', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': chave }, body: JSON.stringify(corpo) });
        let d = {}; try { d = await r.json(); } catch (e) {}
        return { status: r.status, d };
    }
    async function lojaPedirSenha() {
        if (lojaChave) { lojaChave = ''; try { sessionStorage.removeItem('agenda_loja_key'); } catch (e) {} renderizarLoja(); return; }
        const k = prompt('Senha de editor da loja:'); if (!k) return;
        const r = await lojaChamar({ verificar: true }, k);
        if (r.status === 200) { lojaChave = k; try { sessionStorage.setItem('agenda_loja_key', k); } catch (e) {} await carregarLojaRemota(); renderizarLoja(); }
        else if (r.status === 503) alert('O servidor ainda não está configurado (faltam as variáveis no Vercel).');
        else alert('Senha incorreta.');
    }
    async function lojaGuardar(itens) {
        const r = await lojaChamar({ itens }, lojaChave);
        if (r.status === 200 && r.d.itens) { lojaRemota = r.d.itens; try { localStorage.setItem(LOJA_CACHE, JSON.stringify(r.d.itens)); } catch (e) {} renderizarLoja(); return true; }
        if (r.status === 401) { lojaChave = ''; try { sessionStorage.removeItem('agenda_loja_key'); } catch (e) {} alert('Sessão de editor expirou. Segure o título de novo.'); }
        else alert('Não consegui salvar. Confira o link (tem de começar por https://).');
        renderizarLoja(); return false;
    }
    async function lojaAdicionar() {
        const v = (id) => (document.getElementById(id) || {}).value || '';
        const item = { tipo: v('lojaFTipo') === 'curso' ? 'curso' : 'livro', titulo: v('lojaFTitulo').trim(), autor: v('lojaFAutor').trim(), descricao: v('lojaFDesc').trim(), link: v('lojaFLink').trim(), imagem: v('lojaFImg').trim() };
        if (!item.titulo) { alert('Falta o título.'); return; }
        if (!/^https?:\/\//i.test(item.link)) { alert('O link tem de começar por https://'); return; }
        const ok = await lojaGuardar([...(lojaRemota || []), item]);
        if (ok) ['lojaFTitulo', 'lojaFAutor', 'lojaFDesc', 'lojaFLink', 'lojaFImg'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
    }
    async function lojaRemover(n) {
        if (!confirm('Remover este item?')) return;
        const l = [...(lojaRemota || [])]; l.splice(n, 1); await lojaGuardar(l);
    }
    async function lojaMover(n, d) {
        const l = [...(lojaRemota || [])], m = n + d; if (m < 0 || m >= l.length) return;
        [l[n], l[m]] = [l[m], l[n]]; await lojaGuardar(l);
    }
    function lojaEditorHtml() {
        const lista = (lojaRemota || []).map((i, n) => `<div class="loja-ed-it"><span>${i.tipo === 'curso' ? '🎓' : '📘'} ${escHtml(i.titulo)}</span><span><button type="button" onclick="lojaMover(${n},-1)">↑</button><button type="button" onclick="lojaMover(${n},1)">↓</button><button type="button" onclick="lojaRemover(${n})">✕</button></span></div>`).join('');
        return `<div class="loja-ed"><b>✏️ Modo editor</b><small>Segure o dedo no título para sair.</small>
            <select id="lojaFTipo"><option value="livro">Livro</option><option value="curso">Curso</option></select>
            <input id="lojaFTitulo" placeholder="Título" maxlength="120"><input id="lojaFAutor" placeholder="Autor / quem ensina" maxlength="80">
            <input id="lojaFDesc" placeholder="Uma linha de descrição" maxlength="240"><input id="lojaFLink" type="url" inputmode="url" placeholder="Seu link de afiliado (https://…)">
            <input id="lojaFImg" type="url" inputmode="url" placeholder="Link da capa (opcional)">
            <button type="button" class="loja-btn" onclick="lojaAdicionar()">Adicionar</button>${lista ? '<div class="loja-ed-lista">' + lista + '</div>' : ''}</div>`;
    }

    function renderizarLoja() {
        [['TODOS', 'lojaAbaTODOS'], ['livro', 'lojaAbaLivro'], ['curso', 'lojaAbaCurso']].forEach(([k, id]) => {
            const b = document.getElementById(id); if (b) b.classList.toggle('active', k === lojaFiltro);
        });
        const el = document.getElementById('lojaCorpo');
        if (!el) return;
        const todos = [...LOJA_FIXOS, ...lojaLista()];
        const itens = todos.filter(i => i && i.titulo && /^https?:\/\//i.test(i.link || '') && (lojaFiltro === 'TODOS' || i.tipo === lojaFiltro));
        const editor = lojaChave ? lojaEditorHtml() : '';
        if (!itens.length) {
            el.innerHTML = editor + '<div class="vazio-msg">' + (todos.length ? 'Nada nesta categoria ainda.' : 'Em breve: livros e cursos escolhidos a dedo.') + '</div>';
            return;
        }
        el.innerHTML = editor + itens.map(i => {
            const capa = /^(https?:\/\/|\/[^\/])/i.test(i.imagem || '')
                ? `<img src="${escHtml(i.imagem)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
                : (i.tipo === 'curso' ? '🎓' : '📘');
            return `<div class="loja-item"><div class="loja-capa">${capa}</div><div class="loja-info">
                <b>${escHtml(i.titulo)}</b>${i.autor ? `<small>${escHtml(i.autor)}</small>` : ''}
                ${i.descricao ? `<p>${escHtml(i.descricao)}</p>` : ''}
                <a class="loja-btn" href="${escHtml(i.link)}" target="_blank" rel="noopener noreferrer sponsored">Ver na loja ↗</a></div></div>`;
        }).join('');
    }
