/* ============================================
   NEXORA — PELE DO UNIVERSO (aparencia)
   ------------------------------------------------------------
   A "pele" e a identidade visual do universo: a cor de tudo.
   Ela e independente do "modo de leitura" (js/tema.js), que cuida
   do conforto de quem le — contraste, brilho e tipografia.

   As peles vivem em js/dados.js. O CSS das cores e gerado em tempo
   de execucao a partir dos dados, entao criar uma pele nova e so
   acrescentar um objeto la.

   A pele fica guardada em duas pontas:
     - localStorage (instantaneo, mesmo sem conta)
     - tabela "perfis" do Supabase (segue o leitor entre dispositivos)

   Exposto globalmente como `Pele`.
   ============================================ */
window.Pele = (() => {
    const CHAVE = 'nexora_pele';
    const PADRAO = 'padrao';
    let atual = PADRAO;
    let salvando = false;

    function lista() {
        if (typeof DADOS === 'undefined' || !Array.isArray(DADOS.peles)) return [];
        return DADOS.peles;
    }

    function porId(id) {
        return lista().find(function (p) { return p.id === id; }) || null;
    }

    function idValido(id) {
        return porId(id) ? id : PADRAO;
    }

    /* #d4af37 -> rgba(212, 175, 55, .3) */
    function rgba(hex, alfa) {
        let h = String(hex || '').trim().replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        const n = parseInt(h, 16);
        if (isNaN(n)) return 'rgba(212, 175, 55, ' + alfa + ')';
        return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + alfa + ')';
    }

    /* Gera o CSS das cores: uma regra por pele, sempre presa ao modo
       imersivo — no modo leitor e sepia a leitura fica neutra. */
    function gerarCss() {
        const regras = lista().map(function (p) {
            const decl = [
                '--accent: ' + p.accent + ';',
                '--accent-glow: ' + rgba(p.accent, 0.3) + ';',
                '--accent-soft: ' + rgba(p.accent, 0.1) + ';',
                '--accent-soft-2: ' + rgba(p.accent, 0.2) + ';',
                '--accent-mid: ' + rgba(p.accent, 0.5) + ';',
                '--accent-strong: ' + rgba(p.accent, 0.9) + ';',
                '--accent-2: ' + p.accent2 + ';',
                '--accent-2-glow: ' + rgba(p.accent2, 0.35) + ';'
            ].join(' ');
            return '[data-theme="imersivo"][data-pele="' + p.id + '"] { ' + decl + ' }';
        }).join('\n');

        let tag = document.getElementById('pele-vars');
        if (!tag) {
            tag = document.createElement('style');
            tag.id = 'pele-vars';
            document.head.appendChild(tag);
        }
        tag.textContent = regras;
    }

    function lerLocal() {
        try {
            return idValido(localStorage.getItem(CHAVE) || PADRAO);
        } catch (e) {
            return PADRAO;
        }
    }

    /* true quando o leitor ja escolheu uma pele (a escolha fica salva). */
    function temPeleSalva() {
        try { return !!localStorage.getItem(CHAVE); } catch (e) { return false; }
    }

    function aplicar(id, opcoes) {
        const salvar = !opcoes || opcoes.salvar !== false;
        const novo = idValido(id);

        atual = novo;
        document.documentElement.setAttribute('data-pele', novo);

        if (salvar) {
            try { localStorage.setItem(CHAVE, novo); } catch (e) { /* modo privado */ }
            sincronizarComConta(novo);
        }

        atualizarCaixas();
        document.dispatchEvent(new CustomEvent('nexora:pele', { detail: { pele: novo, dados: porId(novo) } }));

        if (window.lucide) lucide.createIcons();
        return novo;
    }

    /* Guarda a pele na conta do leitor (tabela perfis). */
    function sincronizarComConta(pele) {
        if (salvando) return;
        try {
            if (typeof Auth === 'undefined' || !Auth.isLogged || !Auth.isLogged()) return;
            const salvar = Auth.Perfil && Auth.Perfil.salvarPele;
            if (!salvar) return;
            salvando = true;
            Promise.resolve(salvar(pele)).finally(function () { salvando = false; });
        } catch (e) { /* sem conta: segue so no localStorage */ }
    }

    /* Aplica a pele que veio da conta (chamado pelo auth.js no login). */
    function aplicarDaConta(pele) {
        if (!pele) return;
        const novo = idValido(pele);
        if (novo === atual) return;
        aplicar(novo, { salvar: false });
        try { localStorage.setItem(CHAVE, novo); } catch (e) { /* ignora */ }
    }

    function atualPele() {
        return atual;
    }

    /* --- As caixas de aparencia na aba Configuracoes --- */
    function montarCaixas() {
        const grade = document.getElementById('pele-grade');
        if (!grade) return;
        grade.innerHTML = '';
        lista().forEach(function (p) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'pele-opcao';
            b.setAttribute('data-pele-opcao', p.id);
            b.setAttribute('aria-pressed', 'false');

            const faixa = document.createElement('span');
            faixa.className = 'pele-faixa';
            faixa.style.background = 'linear-gradient(90deg, ' + p.accent + ' 0 50%, ' + p.accent2 + ' 50% 100%)';

            const nome = document.createElement('strong');
            nome.textContent = p.nome;

            const desc = document.createElement('span');
            desc.className = 'pele-desc';
            desc.textContent = p.resumo;

            b.appendChild(faixa);
            b.appendChild(nome);
            b.appendChild(desc);
            b.addEventListener('click', function () { aplicar(p.id); });
            grade.appendChild(b);
        });
        atualizarCaixas();
    }

    function atualizarCaixas() {
        document.querySelectorAll('[data-pele-opcao]').forEach(function (b) {
            const ativo = b.dataset.peleOpcao === atual;
            b.classList.toggle('ativo', ativo);
            b.setAttribute('aria-pressed', ativo ? 'true' : 'false');
        });
    }

    function init() {
        gerarCss();
        montarCaixas();
        aplicar(lerLocal(), { salvar: false });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init, aplicar, aplicarDaConta, atualPele, lista, porId, temPeleSalva, PADRAO };
})();
