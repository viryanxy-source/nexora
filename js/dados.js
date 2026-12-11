const DADOS = {
    estatisticas: {
        mundos: 3,
        personagens: 2,
        livros: 0,
        progresso: 15
    },
    proximoLancamento: {
        titulo: "O próximo capítulo do Nexora",
        descricao: "O relógio do universo começa a contar.",
        /* Data e hora do lancamento (ISO, fuso de Sao Paulo). */
        data: "2027-01-01T19:00:00-03:00"
    },
    /* As interfaces do universo — a "pele" do site.
       Cada pele traz a paleta (accent/accent2) e a frase de abertura.
       Para criar uma pele nova basta acrescentar um objeto aqui: o CSS
       das cores e gerado em tempo de execucao (js/pele.js), entao
       nada mais precisa ser alterado no resto do site. */
    peles: [
        {
            id: "padrao",
            nome: "Nexora",
            resumo: "Dourado e violeta — o universo como ele e.",
            icone: "sparkles",
            accent: "#d4af37",
            accent2: "#7c3aed",
            frase: "Onde os heróis não são perfeitos; eles sobrevivem."
        },
        {
            id: "mare",
            nome: "Maré",
            resumo: "Agua profunda, corrente e silencio.",
            icone: "waves",
            accent: "#38bdf8",
            accent2: "#1e40af",
            frase: "Debaixo de cada mundo, a mesma maré."
        },
        {
            id: "orion",
            nome: "Orion",
            resumo: "Sangue angelical: luz branca e silencio.",
            icone: "sun",
            accent: "#fdf6e9",
            accent2: "#ffd98a",
            frase: "Nem toda luz precisa ser pedida."
        }
    ],
    criador: {
        nome: "Victor Ryan Severino de Morais",
        idade: 19,
        funcao: "Autor e Criador do Universo Nexora",
        historia: "Olá, sou Victor, criador de Nexora. Tenho 19 anos e, após múltiplos acontecimentos em minha vida — tentativas, perdas e desilusões —, decidi usar a escrita e a criatividade como o meu refúgio. Nexora é um reflexo direto da minha mente. Eu coloco um pedaço de mim em cada personagem, em cada mundo. Tudo isso nasceu do amor. Aproveitem a jornada."
    },
    personagens: [
        {
            id: "mare",
            nome: "Maré",
            descricao: "A entidade primordial, personificação da água nos infinitos universos.",
            imagem: "../mare-43.webp"
        },
        {
            id: "ananke",
            nome: "Ananke",
            descricao: "A personificação da realidade, tecendo os fios do destino.",
            imagem: "../ananke-43.webp"
        }
    ],
    /* Bestiario: as criaturas do universo em ficha rapida.
       campos: nome, imagem, resumo, arco, mundo, perigo e a classe do
       selo de perigo (baixo, medio, alto, critico).
       Para adicionar uma criatura e so colocar outro objeto aqui. */
    bestiario: [
        {
            id: "mare",
            nome: "Maré",
            imagem: "../mare-43.webp",
            resumo: "A entidade primordial, personificação da água nos infinitos universos.",
            arco: "Origem",
            mundo: "Todos os universos",
            perigo: "Absoluto",
            classe: "critico"
        },
        {
            id: "ananke",
            nome: "Ananke",
            imagem: "../ananke-43.webp",
            resumo: "A personificação da realidade, tecendo os fios do destino.",
            arco: "Origem",
            mundo: "Todos os universos",
            perigo: "Alto",
            classe: "alto"
        }
    ]
};
