const DADOS = {
    estatisticas: {
        mundos: 3,
        personagens: 2,
        livros: 0,
        progresso: 15
    },
    proximoLancamento: {
        titulo: "Nenhum lançamento pendente no momento.",
        descricao: "O criador está tecendo novas histórias."
    },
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
