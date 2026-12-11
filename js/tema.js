/* ============================================
   NEXORA — MODOS DE LEITURA
   ------------------------------------------------------------
   O site inteiro e dirigido por variaveis de CSS (ver :root em
   css/style.css). Trocar de modo = trocar o atributo data-theme
   do <html> e sobrescrever as variaveis. Nenhum JS por tela.

   Aqui mora o CONFORTO de quem le:
     imersivo  -> brilho inteiro, particulas (padrao)
     leitor    -> sem brilho, texto nitido, tipografia de leitura
     sepia     -> leitura classica de livro

   A IDENTIDADE visual (a cor do universo) e outra coisa: mora em
   js/pele.js e no atributo data-pele. As duas escolhas sao
   independentes — o modo de leitura mexe no texto, no contraste e no
   brilho (--glow-a e --cena-brilho), mas nunca cancela a interface:
   a cor escolhida continua valendo em todos os modos.

   O modo fica salvo em duas pontas:
     - localStorage (instantaneo, mesmo sem conta)
     - tabela "perfis" do Supabase (segue o leitor entre dispositivos)

   Exposto globalmente como `Tema`.
   ============================================ */

/* Usa window. de proposito: um `const` no topo do script cria so uma
   variavel lexica e NAO vira propriedade do window. */
window.Tema = (() => {
    const CHAVE = 'nexora_tema';
    const TEMAS = ['imersivo', 'leitor', 'sepia'];
    const PADRAO = 'imersivo';
    let atual = PADRAO;
    let salvando = false;

    function nomeValido(t) {
        return TEMAS.includes(t) ? t : PADRAO;
    }

    /* Le o tema salvo no navegador (fallback: padrao). */
    function lerLocal() {
        try {
            return nomeValido(localStorage.getItem(CHAVE) || PADRAO);
        } catch (e) {
            return PADRAO;
        }
    }

    /* Aplica o tema no documento e reflete nos botoes da tela. */
    function aplicar(tema, opcoes) {
        const salvar = !opcoes || opcoes.salvar !== false;
        const novo = nomeValido(tema);

        atual = novo;
        document.documentElement.setAttribute('data-theme', novo);

        if (salvar) {
            try { localStorage.setItem(CHAVE, novo); } catch (e) { /* modo privado */ }
            sincronizarComConta(novo);
        }

        atualizarBotoes();

        /* avisa o resto do site (ex.: as particulas trocam de cor) */
        document.dispatchEvent(new CustomEvent('nexora:tema', { detail: { tema: novo } }));

        if (window.lucide) lucide.createIcons();
        return novo;
    }

    /* Alterna imersivo -> leitor -> sepia -> imersivo. */
    function alternar() {
        const i = TEMAS.indexOf(atual);
        return aplicar(TEMAS[(i + 1) % TEMAS.length]);
    }

    function atualTema() {
        return atual;
    }

    /* Guarda o tema na conta do leitor (tabela perfis). */
    function sincronizarComConta(tema) {
        if (salvando) return;
        try {
            /* Auth tambem e um `const` no topo do script: checa por typeof
               para nao estourar ReferenceError se o auth.js ainda nao carregou. */
            if (typeof Auth === 'undefined' || !Auth.isLogged || !Auth.isLogged()) return;
            const salvar = Auth.Perfil && Auth.Perfil.salvarTema;
            if (!salvar) return;
            salvando = true;
            Promise.resolve(salvar(tema)).finally(() => { salvando = false; });
        } catch (e) { /* sem conta: segue so no localStorage */ }
    }

    /* Aplica o tema que veio da conta (chamado pelo auth.js no login). */
    function aplicarDaConta(tema) {
        if (!tema) return;
        const novo = nomeValido(tema);
        if (novo === atual) return;
        aplicar(novo, { salvar: false });
        try { localStorage.setItem(CHAVE, novo); } catch (e) { /* ignora */ }
    }

    function atualizarBotoes() {
        const rotulos = {
            imersivo: 'Modo imersivo — clique para o modo leitor',
            leitor: 'Modo leitor — clique para o modo sepia',
            sepia: 'Modo sepia — clique para o modo imersivo'
        };
        const icones = { imersivo: 'sparkles', leitor: 'book-open', sepia: 'feather' };
        const texto = rotulos[atual] || 'Mudar o modo de leitura';

        document.querySelectorAll('[data-tema-btn]').forEach(b => {
            b.setAttribute('title', texto);
            b.setAttribute('aria-label', texto);
            const icone = b.querySelector('[data-lucide]');
            if (icone) icone.setAttribute('data-lucide', icones[atual] || 'sparkles');
        });

        document.querySelectorAll('[data-tema-opcao]').forEach(o => {
            const ativo = o.dataset.temaOpcao === atual;
            o.classList.toggle('ativo', ativo);
            o.setAttribute('aria-pressed', ativo ? 'true' : 'false');
        });

        if (window.lucide) lucide.createIcons();
    }

    function init() {
        /* O script inline do <head> ja aplicou o tema para nao piscar. */
        aplicar(lerLocal(), { salvar: false });

        document.querySelectorAll('[data-tema-btn]').forEach(b => {
            b.addEventListener('click', () => alternar());
        });

        document.querySelectorAll('[data-tema-opcao]').forEach(o => {
            o.addEventListener('click', () => aplicar(o.dataset.temaOpcao));
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init, aplicar, alternar, atualTema, aplicarDaConta, TEMAS, PADRAO };
})();
