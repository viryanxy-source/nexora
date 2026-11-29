# nexora
Onde ter poder significa carregar um peso. Um universo onde os heróis não são perfeitos — eles sobrevivem. Histórias sobre força, cicatrizes e o preço de ser quem somos. Primeira obra em desenvolvimento. Em breve disponível.

## Estrutura

```
index.html        → Redirecionamento para /index/ (mantém o GitHub Pages na raiz)
index/index.html  → O site completo (todas as telas em página única)
css/style.css     → Todo o estilo do site
js/dados.js       → Dados centralizados (personagens, estatísticas, criador)
js/script.js      → Lógica do site (navegação, modais, favoritos, cookies, swipe do hero)
js/auth.js        → Área de conta (login/cadastro) e favoritos na nuvem
js/config.js      → Chaves do Supabase (você preenche aqui)
js/splash.js      → Tela de abertura cinematográfica
supabase.sql      → Estrutura do banco (tabela de favoritos + segurança)
*.jpg / *.png     → Imagens (ficam na raiz do repositório)
```

## Onde editar

- **Personagens, estatísticas e dados do criador:** `js/dados.js`
- **Textos fixos das telas:** `index/index.html`
- **Cores, fontes e layout:** `css/style.css` (as variáveis ficam no `:root` do começo do arquivo)

## Hero com swipe

A tela inicial tem um carrossel com dois slides ("Bem-vindo ao Universo Nexora" e "Qual é a Inspiração?").
A barra dourada no topo da página mostra em qual slide você está — ela fica fixa no topo, acima de tudo,
e some quando você sai da aba Início. Para passar de slide:

- arraste com o mouse ou o dedo
- use as setas ← → do teclado
- clique nos pontinhos embaixo do hero

---

## Área de login (Supabase)

A área de conta é opcional. **Sem configurar nada, o site continua funcionando como antes** — os
favoritos ficam salvos no navegador (localStorage). Configurando, eles passam a ficar na nuvem e
aparecem em qualquer dispositivo em que você entrar.

### Passo 1 — criar o projeto

1. Crie uma conta em [supabase.com](https://supabase.com) (o plano grátis serve)
2. **New project** → escolha uma senha do banco → crie
3. Aguarde o projeto provisionar (1–2 minutos)

### Passo 2 — criar a tabela

No projeto, abra **SQL Editor → New query**, cole o conteúdo inteiro de `supabase.sql` e clique em **Run**.
Ele cria a tabela `favoritos` e as políticas de segurança (RLS) que garantem que cada leitor
só veja os favoritos dele.

### Passo 3 — copiar as chaves

Em **Project Settings → Data API** (ou **API**), copie:

- **Project URL** → parece `https://abcdefghijklm.supabase.co`
- **anon public key** → começa com `eyJhbGciOi...`

### Passo 4 — colar no site

Abra `js/config.js` e troque os dois valores:

```js
window.SUPABASE_CONFIG = {
    url: "https://abcdefghijklm.supabase.co",
    anonKey: "eyJhbGciOi..."
};
```

Salve, publique, e pronto. O botão de conta aparece no topo, à esquerda da logo.

### Passo 5 — (opcional) confirmar e-mail

Por padrão o Supabase pede confirmação de e-mail no cadastro. Se você quiser que o cadastro
libere o acesso na hora:

**Authentication → Sign In / Providers → Email** → desmarque **"Confirm email"**.

### Sobre segurança

- A **anon public key** é pública por design e **pode** ficar no navegador — quem protege os
  dados são as políticas de RLS do `supabase.sql`.
- A **service_role key** NÃO pode ir no `js/config.js`. Ela burla todas as políticas e daria
  acesso total ao banco. Ela só deve ser usada em servidor.

---

## Publicação

O GitHub Pages publica a raiz do repositório. Por isso o `index.html` da raiz é apenas
um redirecionamento para `index/`. Se você preferir manter o site direto na raiz, basta
movir o conteúdo de `index/index.html` para a raiz e ajustar os caminhos de
`../css/`, `../js/` e `../` das imagens.

## Imagens

As imagens continuam na raiz do repositório. Por isso, dentro de `js/` e `css/` elas são
referenciadas com `../` na frente — por exemplo `url('../mare.jpg')` no CSS e
`imagem: "../mare.jpg"` em `js/dados.js`.
