# nexora
Onde ter poder significa carregar um peso. Um universo onde os heróis não são perfeitos — eles sobrevivem. Histórias sobre força, cicatrizes e o preço de ser quem somos. Primeira obra em desenvolvimento. Em breve disponível.

## Estrutura

```
index.html                  → Redirecionamento para /index/ (mantém o GitHub Pages na raiz)
index/index.html            → O site completo (todas as telas em página única)
css/style.css               → Todo o estilo do site (inclui os temas)
js/dados.js                 → Dados centralizados (personagens, estatísticas, criador)
js/script.js                → Lógica do site (navegação, modais, favoritos, cookies, swipe do hero)
js/auth.js                  → Área de conta (login/cadastro), recuperação de senha e favoritos na nuvem
js/tema.js                  → Modo de leitura (imersivo / leitor / sepia)
js/pele.js                  → Interface do universo (Nexora, Maré, Orion, Ignis)
js/config.js                → Chaves do Supabase + o endereço do site (siteUrl)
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
| Jornada | `#page-history` | Livros, Cronologia, **Próximo Lançamento** e a seção **A Lore** (Personagens, Armas, Facções) |
| O Criador | `#page-creator` | Dados do autor |
| Biblioteca | `#page-library` | Leituras, Histórico e Favoritos |
| **Minha Conta** | `#page-conta` | Um card único no estilo Marvel: login, cadastro e nome de exibição |
| **Bestiário** | `#page-bestiario` | Catálogo de criaturas em ficha rápida (nome, imagem, arco, mundo, perigo, resumo) |
| **Configurações** | `#page-settings` | Duas caixas: Modo de leitura (Imersivo, Leitor, Sépia) + Interface (Nexora, Maré, Orion, Ignis) |
| Sobre | `#page-about` | Informações do projeto |

## Modo de leitura e interface do universo

São **duas escolhas independentes**, ambas na aba **Configurações** — cada uma numa caixa
que abre e fecha no clique e mostra a escolha atual.

| | O que é | Atributo |
|---|---|---|
| **Modo de leitura** | o conforto de quem lê: texto, contraste e brilho | `data-theme` |
| **Interface** | a cor do universo: fundo, arte e brilho | `data-pele` |

A fronteira é simples: **o modo de leitura mexe no texto corrido, no contraste e no
brilho — nunca na cor da interface.** Títulos de blocos, botões e ícones continuam com a
cor da interface escolhida, nos três modos. Antes o modo Leitor e Sépia cancelavam a
interface; hoje os dois convivem.

**Modo de leitura** — o que o site já chamava de "tema":

| Modo | Como é |
|---|---|
| **Imersivo** | brilho inteiro, partículas de fundo (padrão) |
| **Leitor** | sem brilho, fundo preto, tipografia serifada para leitura |
| **Sépia** | leitura clássica de livro, com um fio de brilho |

O botão circular da barra lateral e o atalho do menu do celular saíram: agora o modo de
leitura é só nas **Configurações**.

**Interface** — a cor do site inteiro:

| Interface | Cor | Cena |
|---|---|---|
| **Nexora** | dourado e violeta | a nebulosa de sempre |
| **Maré** | ciano e azul profundo | o oceano se move |
| **Orion** | branco e dourado claro | a luz branca e angelical |
| **Ignis** | laranja e vermelho de brasa | o sol que arde, com brasas subindo |

Cada interface traz a cena do site (a camada `#fundo-universo`) e um véu próprio que
tinge a arte dos blocos (hero, blocos de números, cards grandes): em Maré a arte fica
azulada, em Ignis alaranjada, em Orion clara. Na **Nexora** o véu é transparente — o
visual de sempre.

A interface é escolhida em **Configurações → Interface**. A tela de abertura já nasce na
interface salva e mostra a frase dela.

O modo de leitura e a interface ficam salvos em dois lugares: no `localStorage` (aplica na
hora) e na tabela `perfis` do Supabase (colunas `tema` e `pele`), então acompanham o
leitor entre dispositivos. Quem não tem conta continua com a preferência salva no próprio
navegador.

**Como funciona por baixo dos panos:** tudo no site é dirigido por variáveis CSS
definidas em `:root` (`--accent`, `--accent-glow`, `--accent-2`, `--bg-color`…). O modo
de leitura sobrescreve as variáveis de texto e brilho (`--glow-a`, `--cena-brilho`) em
`[data-theme="leitor"]` e afins; a interface é a mesma coisa, com o CSS gerado em tempo de
execução por `js/pele.js` a partir de `js/dados.js` — uma regra `[data-pele="id"]` por
interface, valendo em **todos** os modos. Nenhum JavaScript por tela.

### Criar uma interface nova

As interfaces ficam em `js/dados.js`. Para criar uma, é só acrescentar um objeto:

```js
{
    id: "ignis",
    nome: "Ignis",
    resumo: "Fogo e sol: a chama que atravessa a maré.",
    icone: "flame",
    accent: "#ff8a3d",
    accent2: "#b91c1c",
    frase: "A maré que arde é a que nunca para.",
    cena: "sol",
    fundo: "radial-gradient(110% 80% at 50% 108%, rgba(255,138,61,.40), transparent 62%), linear-gradient(180deg, #140703 0%, #2a0f05 55%, #0b0402 100%)",
    veu: "rgba(255, 120, 40, .30)"
}
```

- `accent` / `accent2`: a paleta. O CSS das cores é **gerado em tempo de execução**
  (`js/pele.js`), então não se mexe em `css/style.css` para criar uma interface nova;
- `fundo`: a cena do site e da tela de abertura (uma url ou um gradiente);
- `veu`: a cor que tinge a arte dos blocos;
- `cena`: o nome da cena — fica no atributo `data-cena` do `<html>`.

O movimento próprio de cada cena (o oceano da Maré, a luz da Orion, o sol da Ignis) é CSS
puro em `css/style.css` — para uma cena com o próprio cenário, acrescente um bloco
`[data-pele="seu-id"]`.

## Hero com swipe

A tela inicial tem um carrossel com dois slides ("Bem-vindo ao Universo Nexora" e "Qual é a Inspiração?").
A barra dourada no topo da página mostra em qual slide você está — ela fica fixa no topo, acima de tudo,
e some quando você sai da aba Início. Para passar de slide:

- arraste com o mouse ou o dedo
- use as setas ← → do teclado
- clique nos pontinhos embaixo do hero

---

## Área de login (Supabase)

O login aparece em **dois lugares**: no botão de conta da barra lateral (ou do menu do celular,
que abre um modal) e na aba **"Minha Conta"** da navegação (página completa, com login, cadastro
e nome de exibição). As duas telas usam a mesma lógica (`js/auth.js`), então configurando uma vez as
duas funcionam. Os **favoritos** ficam só na aba **Biblioteca**.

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
onde o leitor parou), o catálogo `personagens` (somente leitura) e as colunas `tema`
(modo de leitura) e `pele` (aparência do universo) em `perfis`. Tudo é idempotente: pode
rodar de novo sem quebrar nada.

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
    anonKey: "eyJhbGciOi...",
    siteUrl: "https://viryanxy-source.github.io/nexora/"
};
```

O `siteUrl` é o endereço do site no Supabase. É ele que faz o e-mail de confirmação e o
link de recuperação de senha voltarem para o site certo — se estiver vazio ou errado, o
leitor cai num `localhost` e não consegue entrar. Troque pelo seu domínio quando tiver.

Salve, publique, e pronto.

### Passo 4b — ou me mande as chaves (mais fácil)

Se preferir, é só **me mandar aqui no chat a Project URL e a anon public key** que eu preencho o
`js/config.js` e já publico. A partir daí as próximas edições continuam funcionando direto no
mesmo lugar — as chaves já ficam no repositório, e nenhum outro passo é necessário.

### Passo 5 — apontar o Supabase para o site

Em **Authentication → URL Configuration**:

- **Site URL:** `https://viryanxy-source.github.io/nexora/`
- **Redirect URLs:** acrescente a mesma URL, a versão com subpasta
  `https://viryanxy-source.github.io/nexora/index/` e, se um dia houver domínio próprio,
  `https://seudominio.com.br/`

Isso importa para o e-mail de confirmação e para o link de recuperação de senha: sem isso
o link leva o leitor para um `localhost` e ele não consegue voltar ao site. O mesmo
endereço precisa estar no `siteUrl` do `js/config.js`.

### Passo 6 — confirmar e-mail

A confirmação de e-mail está **ligada** no projeto (Authentication → Sign In / Providers →
Email → "Confirm email"), com um SMTP próprio do Brevo apontado para o projeto. Isso
significa que um cadastro novo só entra depois de confirmar o e-mail — e o e-mail só sai
se a chave SMTP do Brevo estiver correta (veja **E-mail, confirmação de conta e recuperação
de senha**).

Se você ainda não tiver o SMTP resolvido, **desmarque "Confirm email"** por enquanto: o
cadastro volta a liberar a sessão na hora e nenhum e-mail é enviado.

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

## Arte do elenco (Supabase Storage)

As ilustrações grandes (render 3D, arte 2D a bico de pena, capas) **não vão para o
repositório**. Ficam no **Storage do Supabase**, num bucket público chamado `arte`, e o
site aponta direto para lá — o repositório GitHub continua guardando só o site.

| Onde | Grátis | Limite |
|---|---|---|
| **Supabase Storage** | 1 GB de arquivo | 5 GB/mês de saída (egress) |
| Cloudinary | 25 créditos/mês | 1 crédito = 1 GB de banda **ou** 1 GB de storage **ou** 1.000 transformações |
| GitHub Pages | site ≤ 1 GB | 100 GB/mês (limite suave) |

Recomendo **Supabase Storage** enquanto o acervo couber em 1 GB: é o mesmo projeto do login,
não exige conta nova e o pipeline (`scripts/preparar_arte.py`) já sobe lá. Se a banda de saída
começar a apertar, o Cloudinary passa a ser a saída: 25 GB/mês de banda, AVIF/WebP automático
e resize on-the-fly — e o resto do site não muda, porque `urlImagemSegura()` já aceita
qualquer `https://`.

### Publicar uma arte nova

```bash
# o PNG/JPG original fica na sua máquina, nunca no repo
export SUPABASE_KEY="<chave sb_secret_...>"
python3 scripts/preparar_arte.py /caminho/da/pasta
```

O script cria o bucket se preciso, gera **3 larguras (1600 / 1200 / 900) em AVIF (q55) e
WebP (q72)**, sobe tudo com `x-upsert` (reenviar a mesma arte substitui no lugar) e imprime um
manifesto JSON com as URLs públicas e o tamanho de cada arquivo. Os originais **não** sobem —
só as versões otimizadas.

### Usar no site

```html
<picture>
  <source type="image/avif"
          srcset="https://…/arte/elenco-3d-1600.avif 1600w,
                  https://…/arte/elenco-3d-900.avif 900w"
          sizes="(max-width: 700px) 100vw, 1200px">
  <img src="https://…/arte/elenco-3d-1600.webp" alt="O elenco do Nexora"
       loading="lazy" width="1600" height="890">
</picture>
```

O navegador pega o AVIF (menor) quando suporta e cai para o WebP nos outros.

### Medidas reais (3 artes de exemplo)

| Arte | Original | 1600px AVIF | 1600px WebP | 900px AVIF |
|---|---|---|---|---|
| Elenco 3D com moldura (PNG 2752×1536) | 551 KB | 148 KB | 202 KB | 51 KB |
| Elenco traço 2D (JPG 2240×1120) | 758 KB | 328 KB | 503 KB | 114 KB |
| Elenco 3D sem moldura (PNG 1774×887) | 311 KB | 185 KB | 281 KB | 72 KB |

O traço 2D é o caso mais pesado: linha fina e muito detalhe não comprimem. Nesses casos,
pense em servir o 900px na galeria e o 1600px só na página de abertura.

## Backup e keep-alive (GitHub Actions)

Duas rotinas em `.github/workflows/` cuidam do que o plano grátis do Supabase não dá:

- **`keep-alive.yml`** — a cada 3 dias faz uma consulta leve no banco. O plano grátis
  pausa projetos sem atividade por 7 dias, e um site de leitura passa semanas sem
  ninguém entrar na conta.
- **`backup.yml`** — todo dia salva um **dump lógico** do banco (schema + dados das 5
  tabelas + a lista de contas) e guarda o arquivo como artifact do GitHub (30 dias de
  retenção). Para o backup funcionar, crie o segredo `SUPABASE_PAT` em
  **Settings → Secrets → Actions**, com um Personal Access Token do Supabase (começa com
  `sbp_`) que tenha acesso a este projeto. Sem o segredo, a rotina apenas avisa e sai —
  não dá erro.

  O dump sai pela Management API (`POST /database/query`) em vez de `pg_dump`, porque o
  pooler deste projeto não resolve o tenant pela convenção usual e o host direto do
  Postgres só responde em IPv6. O schema vem do próprio `supabase.sql` do repo, então o
  artifact é um arquivo de restauração completo: `psql -f backup.sql`.

  Dica: use um PAT **escopado só neste projeto** — ele fica guardado nos segredos do repo
  e roda todo dia sem fazer mais nada.

## E-mail, confirmação de conta e recuperação de senha

### O que já está pronto no site

- O botão **"Esqueci minha senha"** existe no modal de login e na aba **Minha Conta**.
- Ao pedir a recuperação, o site envia o link do Supabase para o e-mail informado e
  mostra *"Enviamos o link de recuperacao para ..."*.
- Ao voltar pelo link, o site abre o modal **"Nova senha"** e o leitor grava a senha nova
  sem precisar sair e entrar de novo.
- O botão **"Confirm email"** do painel do Supabase está **ligado**: quem se cadastra
  agora precisa confirmar o e-mail antes de entrar.

Tudo isso depende do SMTP. Sem servidor de e-mail configurado, o Supabase não sai nenhum
e-mail e o link de recuperação nunca chega.

### SMTP do Brevo (até 300 e-mails/dia no plano grátis)

O projeto já está com o SMTP do Brevo apontado em **Authentication → SMTP** (host
`smtp-relay.brevo.com`, porta `587`, remetente `viryanxy@gmail.com`, nome do remetente
"Nexora") e a chave SMTP também já está lá. **Falta só uma trava no Brevo**, e é ela que
impede qualquer e-mail de sair.

#### A trava: "Activate for SMTP keys"

No Brevo, **Settings (engrenagem) → SMTP & API → aba SMTP**, existe a opção
**"Activate for SMTP keys"**. Ligada, ela restringe a chave SMTP somente aos IPs
listados em **Security → Authorized IPs**. O IP do relay do Supabase não está nessa
lista, então todo envio morre com `525 5.7.1 Unauthorized IP address` e o Supabase
responde *500 "Error sending confirmation email"*.

Por padrão o Brevo **não** bloqueia IPs desconhecidos — essa trava foi ativada na conta.
A correção é desligá-la em **Settings → Security → Authorized IPs** (a restrição das
chaves de API é separada, pode ficar como está). Só vale ligar de volta se você tiver
um servidor de e-mail com IP fixo — no caso do Supabase os IPs não são estáveis, então
ela deve ficar desligada.

#### Checklist no painel do Brevo

1. **Senders, Domains & Dedicated IPs** → confirme que `viryanxy@gmail.com` está
   verificado. Sem isso o e-mail sai como spam ou é recusado.
2. **Settings → SMTP & API → SMTP** → copie a chave atual (começa com `xsmtpsib-`) e
   confira que está **toda minúscula**: uma letra maiúscula no começo faz o Brevo
   responder `535 Authentication failed`.
3. **Settings → Security → Authorized IPs** → desligue **"Activate for SMTP keys"**.
4. No Supabase, **Authentication → SMTP → SMTP Password** → cole a chave e salve.
5. Teste em **Authentication → SMTP → Send test email**.

### Se o SMTP ainda não estiver pronto

Com o SMTP quebrado, um cadastro novo cria a conta mas **não consegue confirmar o e-mail**
(e o link de recuperação não sai). As contas já existentes continuam entrando normalmente.
Para destravar o cadastro enquanto isso, em **Authentication → Sign In / Providers →
Email**, desmarque **"Confirm email"**: o cadastro libera a sessão na hora e nenhum e-mail
passa a ser necessário.

## Segurança

- A lista de favoritos é montada com `createElement` + `textContent`, sem `innerHTML` com
  dado do usuário, e o botão de remover usa delegação de eventos (sem `onclick` inline).
  Antes, um nome de favorito malicioso virava HTML na conta de quem o criou.
- As políticas de RLS do `supabase.sql` garantem que cada leitor só lê e escreve os
  próprios registros, e o papel `anon` (visitante sem sessão) não tem mais permissão
  sobre as tabelas de usuário.
- A **service_role key** nunca vai para o navegador. Quem protege os dados são as
  políticas de RLS, não a chave pública.
