# nexora
Onde ter poder significa carregar um peso. Um universo onde os heróis não são perfeitos — eles sobrevivem. Histórias sobre força, cicatrizes e o preço de ser quem somos. Primeira obra em desenvolvimento. Em breve disponível.

## Estrutura

```
index.html        → Redirecionamento para /index/ (mantém o GitHub Pages na raiz)
index/index.html  → O site completo (todas as telas em página única)
css/style.css     → Todo o estilo do site
js/dados.js       → Dados centralizados (personagens, estatísticas, criador)
js/script.js      → Lógica do site (navegação, modais, favoritos, cookies, swipe do hero)
js/splash.js      → Tela de abertura cinematográfica
*.jpg / *.png     → Imagens (ficam na raiz do repositório)
```

## Onde editar

- **Personagens, estatísticas e dados do criador:** `js/dados.js`
- **Textos fixos das telas:** `index/index.html`
- **Cores, fontes e layout:** `css/style.css` (as variáveis ficam no `:root` do começo do arquivo)

## Hero com swipe

A tela inicial tem um carrossel com dois slides ("Bem-vindo ao Universo Nexora" e "Qual é a Inspiração?").
A barra dourada no topo do hero mostra em qual slide você está. Para passar de slide:

- arraste com o mouse ou o dedo
- use as setas ← → do teclado
- clique nos pontinhos embaixo do hero

## Imagens

As imagens continuam na raiz do repositório. Por isso, dentro de `js/` e `css/` elas são
referenciadas com `../` na frente — por exemplo `url('../mare.jpg')` no CSS e
`imagem: "../mare.jpg"` em `js/dados.js`.

## Publicação

O GitHub Pages publica a raiz do repositório. Por isso o `index.html` da raiz é apenas
um redirecionamento para `index/`. Se você preferir manter o site direto na raiz, basta
movir o conteúdo de `index/index.html` para a raiz e ajustar os caminhos de
`../css/`, `../js/` e `../` das imagens.
