# Ideias e backlog — Nexora

> Documento vivo. Cada ideia tem um bloco de código de referência em `ideias/`.
> Fonte da auditoria: commit `882743d` de `viryanxy-source/nexora`.

---

## 1. Tema alternável pelo leitor  ⭐ IDEIA NOVA

**O que é:** o leitor escolhe a interface do site. Duas (ou três) personas:

| Tema | Sensação | O que muda |
|---|---|---|
| **Imersivo** | roxo + dourado, glow, partículas | o visual de hoje, com uma segunda cor de destaque |
| **Leitor** | preto e branco, silencioso | sem glow, sem partículas, tipografia maior, menos movimento |
| *(opcional)* **Sépia** | pergaminho | leitura clássica, para capítulo longo |

**Por que é barato de fazer:** o site já é 100% variables-driven. Tudo está em `css/style.css`:

```css
--bg-color: #0a0a0c;
--surface-color: rgba(25, 25, 30, 0.7);
--surface-border: rgba(255, 255, 255, 0.08);
--text-primary: #f0f0f0;
--text-secondary: #a0a0ab;
--gold-accent: #d4af37;
--gold-glow: rgba(212, 175, 55, 0.3);
```

Switch = um atributo no `<html>` + um bloco de override. Nada de refatorar telas.

**Plano de implementação**

1. **Renomear as variáveis** (refactor mecânico, ~100 ocorrências de `--gold-accent`):
   `--gold-accent` → `--accent`, `--gold-glow` → `--accent-glow`, e criar
   `--accent-2` (o roxo) e `--accent-2-glow`. O `sed` resolve; o site não muda de cara.
2. **Blocos de tema** no final do CSS:
   ```css
   [data-theme="imersivo"] { --accent: #d4af37; --accent-2: #7c3aed; --accent-glow: rgba(212,175,55,.3); }
   [data-theme="leitor"]    { --accent: #e5e5e5; --accent-2: #a3a3a3; --accent-glow: transparent;
                              --bg-color: #000; --surface-color: rgba(20,20,20,.92);
                              --text-primary: #fafafa; --text-secondary: #9a9a9a; }
   ```
3. **Toggle** na barra superior (ícone de lua/sol). Um botão, ~15 linhas de JS.
4. **Persistência em dois lugares:**
   - `localStorage` (`nexora_tema`) — instantâneo, como o `nexora_cookie_consent` já faz;
   - coluna `tema` na tabela `perfis` — para o tema seguir o leitor entre dispositivos,
     reaproveitando o upsert que já existe em `js/auth.js:206`.
5. **Partículas:** esconder `#particles-js` via CSS no tema leitor **e** não carregar
   `particles.js` (`index/index.html:14`) quando o tema escolhido for "leitor".
6. **Tipografia do modo leitor:** o corpo usa `Inter`; para leitura longa vale um serifado
   (`Lora` ou `EB Garamond`, ~30 KB). Recomendo carregar só no tema leitor.
7. **Acessibilidade:** respeitar `prefers-reduced-motion` e oferecer um quarto estado
   "sem movimento" independente do tema.

**Ganho concreto:** é o recurso que faz o site parecer dois produtos. Também é o que
mais aparece em print de redes sociais ("tem modo leitura?" é pergunta frequente).

---

## 2. Otimização de imagens  ✅ ASSETS PRONTOS

**Estado:** medido e convertido. Os WebP estão em
`output/nexora-assets-otimizados.zip` (10 arquivos).

| | Antes | Depois |
|---|---|---|
| 4 fundos (`fundo-*.png`) | 27,2 MB | 358 KB (WebP **com alpha preservado**) |
| 3 retratos (`.jpg`) | 2,5 MB | 435 KB (recorte 4:3) + 21 KB (thumbs 160×160) |
| **Total** | **29,7 MB** | **815 KB (−97%)** |
| Aba Jornada por visita | 28,5 MB | ~0,36 MB |

**Armadilha já verificada:** os 4 PNGs de fundo são **RGBA** (transparentes).
Converter para JPEG achata o alpha e o card fica com um retângulo preto. WebP com alpha
resolve — e foi assim que os arquivos foram gerados.

**Tamanhos escolhidos (por uso real, medido no CSS):**

| Arquivo | Onde aparece | Tamanho final | Q |
|---|---|---|---|
| `fundo-reinos.webp` | `.card-reinos::before` (`css/style.css:232`) | 1600×1067 | 72 |
| `fundo-livros.webp` | `.card-livros::before` (:229) | 1600×800 | 72 |
| `fundo-cronologia.webp` | `.card-cronologia::before` (:230) | 1400×1400 | 72 |
| `fundo-armas.webp` | `.card-armas::before` (:231) | 1400×1400 | 72 |
| `mare-43.webp` / `ananke-43.webp` | `.char-img` (400×300), `.about-visual`, `.modal-hero` | 900×675 | 78 |
| `criador-43.webp` | `.creator-photo` (400px de altura) | 900×675 | 78 |
| `*-thumb.webp` | `.fav-img` (60×60) | 160×160 | 72 |

**Ao aplicar:** trocar as referências em `css/style.css` (linhas 129, 229–232, 236, 271)
e em `js/dados.js` (`imagem` de cada personagem), depois `git rm` dos PNGs/JPGs.
O histórico do Git continua guardando os blobs antigos — o repositório só encolhe de
verdade com histórico reescrito ou repositório novo.

**Fila extra de peso (fora das imagens):** a home pesa 0,59 MB — 393 KB são 5 fotos do
Unsplash, 72 KB de fontes (Inter com 4 pesos + Cinzel com 2) e 47 KB do `supabase-js`
(carregado só quando alguém usa a conta).

---

## 3. Componentes do 21st.dev  📦 REFERÊNCIA

**Aviso importante:** os dois componentes são **React + Tailwind + TypeScript** com
`framer-motion` e `lucide-react`. O Nexora é HTML/CSS/JS puro, sem build. **Nada disso
roda no site como está** — o valor é como referência de design e de estrutura, para portar
manualmente. O `framer-motion` vira transição CSS; o `lucide-react` vira o `lucide`
que o site já carrega via unpkg (`index/index.html:13`).

### 3.1 Animated Profile Card — ✅ completo

- Fonte: https://21st.dev/@iamsatish4564/components/animated-profile-card (MIT)
- Arquivo: `ideias/01-animated-profile-card.tsx`
- **O que é:** card de perfil com imagem de capa, avatar sobreposto, botão de favoritar
  (ícone que preenche), linha de ferramentas, 3 estatísticas (rating / duração / preço)
  e botão de ação principal.
- **Como portar:** é literalmente o card de personagem do site, mais rico. Serve para a
  aba **A Lore**: o card de "Maré" e "Ananke" (`js/dados.js`) hoje é um card simples com
  imagem e descrição. Com esse padrão vira ficha de personagem com capa, retrato, um
  "adorado" (o coração que já existe) e atributos.
- Dependências: `lucide-react` → `lucide`; `framer-motion` → CSS transitions.

### 3.2 Onboarding Stepper — ⚠️ estava truncado no PDF, recuperado

- Fonte: https://21st.dev/@emiralbayrak038/components/onboarding-stepper (MIT, publicado 27/11/2026)
- Arquivo: `ideias/02-onboarding-stepper.tsx`
- **O que é:** wizard de 4 passos (Conta → Workspace → Convites → Concluído) com
  indicadores que morpham de número para check, conector que preenche entre passos,
  painéis que deslizam na direção do avanço, validação de campo com shake, tela final
  de sucesso com avatar stack e "Restart".
- **Como portar:** o padrão de *stepper com conector animado* é exatamente o que a
  **Jornada** do site precisa: Livros → Cronologia → Próximo Lançamento. E o padrão de
  *validação com shake + mensagem de erro inline* serve para o cadastro.
- **Estado do código:** o PDF (22 páginas) terminava no meio do `<motion.span initial=`
  da tela final. Faltavam a tela de sucesso, a barra de navegação (Back / Skip / Continue)
  e o fechamento do arquivo. **Essa parte foi recuperada do bundle público de preview do
  componente no 21st.dev**, não do PDF. Sem ela o arquivo não compilaria.

### 3.3 O que o PDF realmente tinha

| # | Componente | Páginas | Situação |
|---|---|---|---|
| 1 | Animated Profile Card | 1–5 | ✅ completo (componente + `demo.tsx` + deps + guidelines) |
| 2 | Animated Profile Card | 6–11 | ⚠️ **duplicata** do #1 (só muda a quebra de linha) |
| 3 | Onboarding Stepper | 12–22 | ⚠️ truncado — final recuperado do bundle |

O "código 2" e o "código 1" são o mesmo componente. Então há **2 componentes únicos**, e
só 1 deles estava íntegro no PDF.

---

## 4. Correções de segurança e operação (da auditoria)

| # | Item | Onde | Effort |
|---|---|---|---|
| 1 | **XSS armazenado** — `innerHTML` sem escape nos favoritos | `js/script.js:259` | ~1 h |
| 2 | **Política de privacidade contradiz o site** (diz "não coleta dados") | `index/index.html:399` | ~40 min |
| 3 | **Recuperação de senha inexistente** (confirmação de e-mail desligada; SMTP nativo = 2 e-mails/h) | `js/auth.js:145` | ~1 h |
| 4 | **Favoritos duplicam o personagem** (dado envelhece no banco) | `supabase.sql:20` | ~1 h |
| 5 | **Origem compartilhada** — `viryanxy-source.github.io` serve FISICLUB e Nexora no mesmo localStorage | README | domínio |
| 6 | **Backup + keep-alive** (projeto pausa em 7 dias; plano grátis não tem backup) | — | ~1 h |
| 7 | **Tabelas `progresso` e `historico_leitura`** (faltam para o leitor) | `supabase.sql` | ~2 h |

O SQL das tabelas que faltam já está pronto no relatório da auditoria.

---

## 5. Ordem sugerida

1. **XSS** (`script.js:259`) — 1 h, fecha uma falha real.
2. **Imagens** — assets prontos, 1 h de troca de referências.
3. **Política de privacidade** — 40 min, risco jurídico.
4. **Tema alternável** — 2 h, é o pedido acima.
5. **E-mail real (Resend)** — 1 h, habilita recuperação de senha.
6. **Tabelas de progresso + leitor** — 2 h cada.
7. **Fichas de personagem no estilo do Animated Profile Card** — 3 h.
8. **Jornada no estilo do Onboarding Stepper** — 3 h.
