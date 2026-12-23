// loja.js — Menu → Livros e Cursos: SÓ links de afiliado (o app não vende nada).
// COMO ADICIONAR: copie um bloco dentro de LOJA_ITENS, preencha e salve. Exemplo (apague os // para usar):
//   { tipo: 'livro', titulo: 'O Investidor Inteligente', autor: 'Benjamin Graham', descricao: 'Clássico sobre investir com margem de segurança.', link: 'https://SEU-LINK-DE-AFILIADO', imagem: '' },
//   { tipo: 'curso', titulo: 'Nome do curso', autor: 'Quem ensina', descricao: 'Uma linha sobre o curso.', link: 'https://SEU-LINK-DE-AFILIADO', imagem: '' },
// tipo: 'livro' ou 'curso' | imagem: URL da capa (opcional; sem ela aparece o emoji) | link: o seu link de afiliado.

    const LOJA_ITENS = [
    ];

    let lojaFiltro = 'TODOS';   // TODOS | livro | curso

    function abrirLoja() { abrirTela('telaLoja'); renderizarLoja(); }
    function lojaAba(f) { lojaFiltro = f; renderizarLoja(); }

    function renderizarLoja() {
        [['TODOS', 'lojaAbaTODOS'], ['livro', 'lojaAbaLivro'], ['curso', 'lojaAbaCurso']].forEach(([k, id]) => {
            const b = document.getElementById(id); if (b) b.classList.toggle('active', k === lojaFiltro);
        });
        const el = document.getElementById('lojaCorpo');
        if (!el) return;
        const itens = LOJA_ITENS.filter(i => i && i.titulo && /^https?:\/\//i.test(i.link || '') && (lojaFiltro === 'TODOS' || i.tipo === lojaFiltro));
        if (!itens.length) {
            el.innerHTML = '<div class="vazio-msg">' + (LOJA_ITENS.length ? 'Nada nesta categoria ainda.' : 'Em breve: livros e cursos escolhidos a dedo.') + '</div>';
            return;
        }
        el.innerHTML = itens.map(i => {
            const capa = /^https?:\/\//i.test(i.imagem || '')
                ? `<img src="${escHtml(i.imagem)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
                : (i.tipo === 'curso' ? '🎓' : '📘');
            return `<div class="loja-item"><div class="loja-capa">${capa}</div><div class="loja-info">
                <b>${escHtml(i.titulo)}</b>${i.autor ? `<small>${escHtml(i.autor)}</small>` : ''}
                ${i.descricao ? `<p>${escHtml(i.descricao)}</p>` : ''}
                <a class="loja-btn" href="${escHtml(i.link)}" target="_blank" rel="noopener noreferrer sponsored">Ver na loja ↗</a></div></div>`;
        }).join('');
    }
