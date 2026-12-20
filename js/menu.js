// menu.js — telas cheias do Menu (Calculadoras, Rendimentos, Dicionário, Suporte…)
// Cada tela é um <div class="tela-sub"> no nível do corpo da página (fora do .app-scroll),
// aberta por abrirTela('id') e fechada pela seta ← (fecharTela).

    const APP_VERSAO = 'v26';
    // E-mail de contato mostrado em Menu → Suporte. Deixe vazio para mostrar "em breve".
    const CONTATO_EMAIL = 'agendapatrimonial.app@gmail.com';
    // Telefone de contato (9 dígitos, Portugal). Deixe vazio para não mostrar.
    const CONTATO_TELEFONE = '968687184';

    function escHtml(s) {
        return String(s === null || s === undefined ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function abrirTela(id) {
        const t = document.getElementById(id);
        if (!t) return;
        t.classList.add('active');
        const corpo = t.querySelector('.tela-corpo');
        if (corpo) corpo.scrollTop = 0;
        if (id === 'telaSuporte') montarSuporte();
    }
    function fecharTela(id) {
        const t = document.getElementById(id);
        if (t) t.classList.remove('active');
    }

    function montarSuporte() {
        const v = document.getElementById('supVersao');
        if (v) v.textContent = 'Versão ' + APP_VERSAO + '.';
        const c = document.getElementById('supContato');
        if (!c) return;
        const partes = [];
        if (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(CONTATO_EMAIL)) {
            partes.push('✉️ E-mail: <a class="ativo-link" href="mailto:' + escHtml(CONTATO_EMAIL) + '?subject=Agenda%20Patrimonial%20' + APP_VERSAO + '">' + escHtml(CONTATO_EMAIL) + '</a>');
        }
        if (/^\d{9}$/.test(CONTATO_TELEFONE)) {
            const fmt = CONTATO_TELEFONE.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
            partes.push('💬 WhatsApp: <a class="ativo-link" href="https://wa.me/351' + CONTATO_TELEFONE + '?text=' + encodeURIComponent('Olá! Agenda Patrimonial ' + APP_VERSAO + ': ') + '" target="_blank" rel="noopener">' + fmt + '</a>');
            partes.push('📞 Ligar: <a class="ativo-link" href="tel:+351' + CONTATO_TELEFONE + '">' + fmt + '</a>');
        }
        c.innerHTML = partes.length ? 'Dúvidas, erros ou sugestões:<br>' + partes.join('<br>') : 'O contato será divulgado em breve.';
    }
