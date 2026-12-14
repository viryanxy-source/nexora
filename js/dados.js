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
       Cada pele traz a paleta (accent/accent2), a frase de abertura,
       a cena do fundo (fundo), o nome da cena (cena) e o veu que
       tinge a arte dos blocos (veu).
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
            frase: "Onde os heróis não são perfeitos; eles sobrevivem.",
            cena: "planeta",
            fundo: "url('https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1600&fm=webp&auto=format&fit=crop')",
            veu: "rgba(212, 175, 55, 0)"
        },
        {
            id: "mare",
            nome: "Maré",
            resumo: "Agua profunda, corrente e silencio.",
            icone: "waves",
            accent: "#38bdf8",
            accent2: "#1e40af",
            frase: "Debaixo de cada mundo, a mesma maré.",
            cena: "oceano",
            fundo: "radial-gradient(130% 90% at 50% 115%, rgba(56,189,248,.34), transparent 62%), radial-gradient(90% 70% at 16% 106%, rgba(14,165,233,.30), transparent 66%), linear-gradient(180deg, #020814 0%, #05182b 52%, #01070f 100%)",
            veu: "rgba(24, 96, 170, .34)"
        },
        {
            id: "orion",
            nome: "Orion",
            resumo: "Sangue angelical: luz branca e silencio.",
            icone: "sun",
            accent: "#fdf6e9",
            accent2: "#ffd98a",
            frase: "Nem toda luz precisa ser pedida.",
            cena: "luz",
            fundo: "radial-gradient(60% 45% at 50% 34%, rgba(255,255,255,.26), transparent 70%), radial-gradient(40% 30% at 50% 30%, rgba(255,217,138,.16), transparent 72%), linear-gradient(180deg, #0f0f12 0%, #191712 58%, #08080a 100%)",
            veu: "rgba(255, 246, 233, .20)"
        },
        {
            id: "ignis",
            nome: "Ignis",
            resumo: "Fogo e sol: a chama que atravessa a maré.",
            icone: "flame",
            accent: "#ff8a3d",
            accent2: "#b91c1c",
            frase: "A maré que arde é a que nunca para.",
            cena: "sol",
            fundo: "radial-gradient(110% 80% at 50% 108%, rgba(255,138,61,.40), transparent 62%), radial-gradient(80% 60% at 16% 100%, rgba(185,28,28,.34), transparent 64%), linear-gradient(180deg, #140703 0%, #2a0f05 55%, #0b0402 100%)",
            veu: "rgba(255, 120, 40, .30)"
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
            arte: "mare",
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
    /* Bestiario misterioso: blocos por categoria. Demônios e Anjos ficam
       selados até o autor entregar ilustrações e a Bíblia Nexora.
       Exércitos pertence a Facções, não ao Bestiário. */
    bestiarioCategorias: [
        { id: "entidades", nome: "Entidades", selado: false },
        { id: "demonios", nome: "Demônios", selado: true },
        { id: "anjos", nome: "Anjos", selado: true }
    ],
    bestiario: [
        { id: "mare", categoria: "entidades", nome: "Maré", arte: "mare", resumo: "Entidade da água. Não é simplesmente uma pessoa que controla água.", arco: "Origem", mundo: "Todos os universos", perigo: "Absoluto", classe: "critico" },
        { id: "vida", categoria: "entidades", nome: "Vida", arte: "vida", resumo: "Entidade da vida. Irmã mais velha de Maré." },
        { id: "ananke", categoria: "entidades", nome: "Ananke", imagem: "../ananke-43.webp", resumo: "Entidade da lei e do equilíbrio. Sua Palavra tem caráter de lei.", arco: "Origem", mundo: "Todos os universos", perigo: "Alto", classe: "alto" },
        { id: "fysi", categoria: "entidades", nome: "Fysi", arte: "fysi", resumo: "Deusa da natureza em Nexora. Segue ordens e obedece às entidades cegamente: se dizem 'Mata, pega, vai', ela vai." },
        { id: "fysi-2d", categoria: "entidades", nome: "Fysi", arte: "fysi-2d", resumo: "Deusa da natureza em Nexora. Segue ordens e obedece às entidades cegamente: se dizem 'Mata, pega, vai', ela vai." },
        { id: "yin-yang", categoria: "entidades", nome: "Yin-Yang", arte: "yin-yang", resumo: "Entidade ligada a Vazio e Ananke. Sua função e sua vontade ainda não foram definidas." },
        { id: "selada-2", categoria: "entidades", arte: "selada-2", selada: true }
    ]
};
