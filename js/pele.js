/* ============================================
   NEXORA — PELE DO UNIVERSO (a interface)
   ------------------------------------------------------------
   A "pele" e a identidade visual do universo: a cor de tudo,
   a cena do fundo e o veu que tinge a arte dos blocos.

   Ela e independente do "modo de leitura" (js/tema.js), que cuida
   do conforto de quem le — contraste, brilho e tipografia. O modo
   de leitura NAO cancela a interface: os dois valem ao mesmo tempo.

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

    /* #d4af37 -> "212 175 55" — os canais separados, que o CSS usa em
       rgb(var(--accent-rgb) / var(--glow-a)). O brilho (--glow-a) vem
       do modo de leitura: por isso a cor da interface nunca some. */
    function rgbCanais(hex) {
        let h = String(hex || '').trim().replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        const n = parseInt(h, 16);
        if (isNaN(n)) return '212 175 55';
        return ((n >> 16) & 255) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255);
    }

    /* Gera o CSS de cada interface: uma regra por pele, valendo em
       TODOS os modos de leitura. O modo de leitura so ajusta o
       brilho (--glow-a) e o quanto a cena aparece (--cena-brilho). */
    function gerarCss() {
        const regras = lista().map(function (p) {
            const decl = [
                '--accent-rgb: ' + rgbCanais(p.accent) + ';',
                '--accent-2-rgb: ' + rgbCanais(p.accent2) + ';',
                '--accent: ' + p.accent + ';',
                '--accent-2: ' + p.accent2 + ';',
                '--accent-glow: rgb(var(--accent-rgb) / var(--glow-a));',
                '--accent-soft: rgb(var(--accent-rgb) / .1);',
                '--accent-soft-2: rgb(var(--accent-rgb) / .2);',
                '--accent-mid: rgb(var(--accent-rgb) / .5);',
                '--accent-strong: rgb(var(--accent-rgb) / .9);',
                '--accent-2-glow: rgb(var(--accent-2-rgb) / .35);',
                '--fundo-img: ' + (p.fundo || 'none') + ';',
                '--interface-veu: ' + (p.veu || 'transparent') + ';'
            ].join(' ');
            return '[data-pele="' + p.id + '"] { ' + decl + ' }';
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

        const dados = porId(novo);

        atual = novo;
        document.documentElement.setAttribute('data-pele', novo);
        /* a cena (planeta, oceano, luz, sol...) fica disponivel no CSS */
        document.documentElement.setAttribute('data-cena', (dados && dados.cena) || '');

        if (salvar) {
            try { localStorage.setItem(CHAVE, novo); } catch (e) { /* modo privado */ }
            sincronizarComConta(novo);
        }

        atualizarCaixas();
        document.dispatchEvent(new CustomEvent('nexora:pele', { detail: { pele: novo, dados: dados } }));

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
            faixa.style.boxShadow = '0 0 12px ' + rgba(p.accent, 0.25);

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
