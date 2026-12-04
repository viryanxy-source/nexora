# nexora
Onde ter poder significa carregar um peso. Um universo onde os heróis não são perfeitos — eles sobrevivem. Histórias sobre força, cicatrizes e o preço de ser quem somos. Primeira obra em desenvolvimento. Em breve disponível.

## Estrutura

```
index.html                  → Redirecionamento para /index/ (mantém o GitHub Pages na raiz)
index/index.html            → O site completo (todas as telas em página única)
css/style.css               → Todo o estilo do site (inclui os temas)
js/dados.js                 → Dados centralizados (personagens, estatísticas, criador)
js/script.js                → Lógica do site (navegação, modais, favoritos, cookies, swipe do hero)
js/auth.js                  → Área de conta (login/cadastro) e favoritos na nuvem
js/tema.js                  → Temas da interface (imersivo / leitor / sepia)
js/config.js                → Chaves do Supabase (você preenche aqui)
js/splash.js                → Tela de abertura cinematográfica
supabase.sql                → Estrutura do banco (todas as tabelas + segurança)
.github/workflows/          → Keep-alive do Supabase e backup do banco
*.webp                      → Imagens otimizadas (ficam na raiz do repositório)
ideias/                     → Referências de design (21st.dev) — não são usadas pelo site
```

## Onde editar

- **Personagens, estatísticas e dados do criador:** `js/dados.js`
- **Próximo lançamento (bloco da aba Jornada):** `js/dados.js` → `proximoLancamento`
- **Textos fixos das telas:** `index/index.html`
- **Cores, fontes e layout:** `css/style.css` (as variáveis ficam no `:root` do começo do arquivo)

## Abas do site

A navegação (barra lateral no desktop, menu no mobile) tem estas abas:

| Aba | Onde fica | Observação |
|---|---|---|
| Início | `index/index.html` → `#page-home` | Hero com swipe + estatísticas |
| Jornada | `#page-history` | Livros, Cronologia e o bloco **Próximo Lançamento** |
| A Lore | `#page-lore` | Personagens, Armas, Facções |
| O Criador | `#page-creator` | Dados do autor |
| Biblioteca | `#page-library` | Leituras, Histórico e Favoritos |
| **Minha Conta** | `#page-conta` | Login, cadastro, nome de exibição e os favoritos do leitor |
| Sobre | `#page-about` | Informações do projeto |

## Temas da interface

O leitor escolhe como o site aparece. O botão circular fica **no topo da barra lateral**
(entre o logo e a navegação), há um atalho **no menu do celular** e um seletor com as
três opções na aba **Minha Conta**.

| Tema | Como é |
|---|---|
| **Imersivo** | Roxo e dourado, brilhos, partículas de fundo (padrão) |
| **Leitor** | Preto e branco, sem brilho, sem partículas, tipografia serifada para leitura |
| **Sépia** | Leitura clássica de livro |

O tema fica salvo em dois lugares: no `localStorage` (aplica na hora) e na tabela
`perfis` do Supabase (coluna `tema`), então ele acompanha o leitor entre dispositivos.
Quem não tem conta continua com o tema salvo no próprio navegador.

**Como o tema funciona por baixo dos panos:** tudo no site é dirigido por variáveis CSS
definidas em `:root` (`--accent`, `--accent-glow`, `--accent-2`, `--bg-color`…). Trocar de
tema é só sobrescrever essas variáveis em `[data-theme="leitor"]` e afins — nenhum
JavaScript por tela. Para criar um novo tema, copie um bloco desses e acrescente a
variável em `:root`.

## Hero com swipe

A tela inicial tem um carrossel com dois slides ("Bem-vindo ao Universo Nexora" e "Qual é a Inspiração?").
A barra dourada no topo da página mostra em qual slide você está — ela fica fixa no topo, acima de tudo,
e some quando você sai da aba Início. Para passar de slide:

- arraste com o mouse ou o dedo
- use as setas ← → do teclado
- clique nos pontinhos embaixo do hero

---

## Área de login (Supabase)

O login aparece em **dois lugares**: no botão de conta do topo de cada tela (que abre um modal) e
na aba **"Minha Conta"** da navegação (página completa, com login, cadastro e os favoritos do
leitor). As duas telas usam a mesma lógica (`js/auth.js`), então configurando uma vez as duas
funcionam.

A área de conta é opcional. **Sem configurar nada, o site continua funcionando como antes** — os
favoritos ficam salvos no navegador (localStorage). Configurando, eles passam a ficar na nuvem e
aparecem em qualquer dispositivo em que você entrar.

### Passo 1 — criar o projeto

1. Crie uma conta em [supabase.com](https://supabase.com) (o plano grátis serve)
2. **New project** → escolha uma senha do banco → crie
3. Aguarde o projeto provisionar (1–2 minutos)

### Passo 2 — criar a tabela

No projeto, abra **SQL Editor → New query**, cole o conteúdo inteiro de `supabase.sql` e clique em **Run**.
Ele cria duas tabelas: `favoritos` (com as políticas de segurança/RLS que garantem que cada leitor
só veja os favoritos dele) e `perfis` (o **nome de exibição** escolhido por cada leitor).

O `supabase.sql` também cria as tabelas `progresso` e `historico_leitura` (para guardar
onde o leitor parou), o catálogo `personagens` (somente leitura) e a coluna `tema` em
`perfis`. Tudo é idempotente: pode rodar de novo sem quebrar nada.

> **Rodou uma versão antiga do script?** O `GRANT` das tabelas fica no fim do arquivo — sem ele o
> site avisa `permission denied for table favoritos`. Se for o caso, rode só este bloco:
>
> ```sql
> grant usage on schema public to anon, authenticated, service_role;
> grant select, insert, update, delete on table public.favoritos to anon, authenticated, service_role;
> grant select, insert, update, delete on table public.perfis to anon, authenticated, service_role;
> ```
>
> Se mesmo assim o erro persistir, vá em **Project Settings → API → Reload schema**.

### Passo 3 — copiar as chaves

Em **Project Settings → Data API** (ou **API**), copie:

- **Project URL** → parece `https://abcdefghijklm.supabase.co`
- **anon public key** → começa com `eyJhbGciOi...`

### Passo 4a — colar no site (você mesmo)

Abra `js/config.js` e troque os dois valores:

```js
window.SUPABASE_CONFIG = {
    url: "https://abcdefghijklm.supabase.co",
    anonKey: "eyJhbGciOi..."
};
```

Salve, publique, e pronto.

### Passo 4b — ou me mande as chaves (mais fácil)

Se preferir, é só **me mandar aqui no chat a Project URL e a anon public key** que eu preencho o
`js/config.js` e já publico. A partir daí as próximas edições continuam funcionando direto no
mesmo lugar — as chaves já ficam no repositório, e nenhum outro passo é necessário.

### Passo 5 — apontar o Supabase para o site

Em **Authentication → URL Configuration**:

- **Site URL:** `https://viryanxy-source.github.io/nexora/`
- **Redirect URLs:** acrescente a mesma URL e, se um dia houver domínio próprio,
  `https://seudominio.com.br/`

Isso importa para o e-mail de confirmação: sem isso o link leva o leitor para um
`localhost` e ele não consegue voltar ao site.

### Passo 6 — (opcional) confirmar e-mail

Por padrão o Supabase pede confirmação de e-mail no cadastro. **No plano grátis isso trava o
site**: o SMTP nativo do Supabase manda pouquíssimos e-mails por hora, e o próprio cadastro passa a
responder *"email rate limit exceeded"*. Para o cadastro funcionar de imediato:

**Authentication → Sign In / Providers → Email** → desmarque **"Confirm email"**.

Aí o cadastro libera a sessão na hora e nenhum e-mail é enviado. Se um dia você quiser voltar a
exigir confirmação, o caminho é configurar um **SMTP próprio** (o **Site URL** precisa apontar
para o site, como no Passo 5).

### Nome de exibição

Cada leitor escolhe como quer ser chamado. O nome fica salvo na tabela `perfis` e aparece no avatar,
no botão do topo e na aba **Minha Conta** — dá para trocar quando quiser em
*Minha Conta → Nome de exibição*. No cadastro o campo é opcional: se ficar vazio, o site usa o
começo do e-mail (`nakmuayw@gmail.com` → "nakmuayw").

### Sobre segurança

- A **anon public key** é pública por design e **pode** ficar no navegador — quem protege os
  dados são as políticas de RLS do `supabase.sql`.
- A **service_role key** NÃO pode ir no `js/config.js`. Ela burla todas as políticas e daria
  acesso total ao banco. Ela só deve ser usada em servidor.

## Domínio próprio (de graça)

O GitHub Pages com **domínio customizado é grátis** — inclusive o certificado HTTPS (Let's
Encrypt). Só o registro do domínio em si é pago (registrador + renovação anual, tipicamente
R$ 40–80/ano para `.com.br`).

Quando você tiver o domínio:

1. Crie um arquivo `CNAME` na **raiz** do repositório com uma linha só: `seudominio.com.br`
2. No painel do registrador, crie os registros DNS:

   | Tipo | Nome | Valor |
   |---|---|---|
   | CNAME | `www` | `viryanxy-source.github.io` |
   | A | `@` | `185.199.108.153` (e mais as outras 3 do GitHub) |

3. Em **Settings → Pages → Custom domain**, escreva `seudominio.com.br` e salve
4. Marque **Enforce HTTPS** (o certificado é emitido em ~1 hora)

Pronto: o site passa a responder no seu domínio, com cadeado, sem custo de hospedagem.

---

## Publicação

O GitHub Pages publica a raiz do repositório. Por isso o `index.html` da raiz é apenas
um redirecionamento para `index/`. Se você preferir manter o site direto na raiz, basta
movir o conteúdo de `index/index.html` para a raiz e ajustar os caminhos de
`../css/`, `../js/` e `../` das imagens.

## Imagens

As imagens continuam na raiz do repositório, agora em **WebP** (com o canal alpha
preservado nos fundos, que são transparentes). Por isso, dentro de `js/` e `css/` elas são
referenciadas com `../` na frente — por exemplo `url('../mare-43.webp')` no CSS e
`imagem: "../mare-43.webp"` em `js/dados.js`.

Os arquivos foram convertidos para o tamanho real de exibição (o maior uso de um fundo
é um card de 615×310 px) e ficaram **97% mais leves**: a pasta de imagens do repositório
caiu de 29,7 MB para 815 KB, e a aba Jornada passou a pesar ~0,36 MB por visita em vez de
28,5 MB. Há também versões pequenas (`*-thumb.webp`, 160×160) para a lista de favoritos.

Se for trocar as imagens por outras no futuro, exporte em **WebP**, no tamanho da maior
tela em que a imagem aparece, e mantenha o alpha nos fundos.

## Backup e keep-alive (GitHub Actions)

Duas rotinas em `.github/workflows/` cuidam do que o plano grátis do Supabase não dá:

- **`keep-alive.yml`** — a cada 3 dias faz uma consulta leve no banco. O plano grátis
  pausa projetos sem atividade por 7 dias, e um site de leitura passa semanas sem
  ninguém entrar na conta.
- **`backup.yml`** — todo dia roda um `pg_dump` e guarda o arquivo como artifact do
  GitHub (30 dias de retenção). Para o backup funcionar, crie o segredo
  `SUPABASE_DB_URL` em **Settings → Secrets → Actions**, com a URL de conexão do banco:
  `postgresql://postgres.REFERENCIA:SENHA@aws-0-REGIAO.pooler.supabase.com:6543/postgres`
  (a URL e a senha ficam em **Supabase → Project Settings → Database**). Sem o segredo, a
  rotina apenas avisa e sai — não dá erro.

## E-mail e recuperação de senha

O cadastro hoje funciona sem confirmação de e-mail porque o SMTP embutido do Supabase
manda só **2 e-mails por hora**. Para ligar a confirmação de e-mail e a recuperação de
senha, monte um SMTP próprio gratuito (Resend entrega 3.000 e-mails/mês; Brevo, 300/dia)
e aponte em **Supabase → Authentication → SMTP**. Depois disso, em **Sign In / Providers →
E-mail**, marque “Confirm email” de novo.

## Segurança

- A lista de favoritos é montada com `createElement` + `textContent`, sem `innerHTML` com
  dado do usuário, e o botão de remover usa delegação de eventos (sem `onclick` inline).
  Antes, um nome de favorito malicioso virava HTML na conta de quem o criou.
- As políticas de RLS do `supabase.sql` garantem que cada leitor só lê e escreve os
  próprios registros, e o papel `anon` (visitante sem sessão) não tem mais permissão
  sobre as tabelas de usuário.
- A **service_role key** nunca vai para o navegador. Quem protege os dados são as
  políticas de RLS, não a chave pública.
