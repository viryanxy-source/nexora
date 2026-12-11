-- ============================================================
-- NEXORA — SETUP DO SUPABASE
-- Cole este arquivo inteiro no SQL Editor do seu projeto:
--   Supabase > SQL Editor > New query > cole > Run
-- Ele pode ser rodado mais de uma vez sem quebrar nada.
-- ============================================================

-- ------------------------------------------------------------
-- 0. Permissões das tabelas
--    O SQL Editor não aplica os grants padrão do painel:
--    sem estas linhas o site recebe "permission denied for table".
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- ------------------------------------------------------------
-- 1. Tabela de favoritos
-- ------------------------------------------------------------
create table if not exists public.favoritos (
    id            uuid primary key default gen_random_uuid(),
    user_id       uuid not null references auth.users(id) on delete cascade,
    personagem_id text not null,
    nome          text not null,
    descricao     text,
    imagem        text,
    created_at    timestamptz not null default now(),
    unique (user_id, personagem_id)
);

comment on table public.favoritos is 'Personagens favoritados de cada leitor do Nexora.';

create index if not exists favoritos_user_id_idx on public.favoritos (user_id);

-- ------------------------------------------------------------
-- 2. Segurança: cada leitor só enxerga os próprios favoritos
-- ------------------------------------------------------------
alter table public.favoritos enable row level security;

drop policy if exists "favoritos: ler os proprios" on public.favoritos;
drop policy if exists "favoritos: inserir os proprios" on public.favoritos;
drop policy if exists "favoritos: atualizar os proprios" on public.favoritos;
drop policy if exists "favoritos: apagar os proprios" on public.favoritos;

create policy "favoritos: ler os proprios"
    on public.favoritos for select
    using (auth.uid() = user_id);

create policy "favoritos: inserir os proprios"
    on public.favoritos for insert
    with check (auth.uid() = user_id);

create policy "favoritos: atualizar os proprios"
    on public.favoritos for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "favoritos: apagar os proprios"
    on public.favoritos for delete
    using (auth.uid() = user_id);

-- ============================================================
-- 3. Perfil do leitor (nome de exibição)
--    O nome que cada leitor escolhe para aparecer no site.
-- ============================================================
create table if not exists public.perfis (
    id            uuid primary key references auth.users(id) on delete cascade,
    nome          text not null default '',
    criado_em     timestamptz not null default now(),
    atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Nome de exibição escolhido por cada leitor do Nexora.';

alter table public.perfis enable row level security;

drop policy if exists "perfis: ler o proprio" on public.perfis;
drop policy if exists "perfis: inserir o proprio" on public.perfis;
drop policy if exists "perfis: atualizar o proprio" on public.perfis;

create policy "perfis: ler o proprio"
    on public.perfis for select
    using (auth.uid() = id);

create policy "perfis: inserir o proprio"
    on public.perfis for insert
    with check (auth.uid() = id);

create policy "perfis: atualizar o proprio"
    on public.perfis for update
    using (auth.uid() = id)
    with check (auth.uid() = id);

-- ------------------------------------------------------------
-- 4. Permissões das tabelas (o GRANT fica no fim para existir
--    logo depois de cada create table)
-- ------------------------------------------------------------
grant select, insert, update, delete on table public.favoritos to anon, authenticated, service_role;
grant select, insert, update, delete on table public.perfis to anon, authenticated, service_role;



-- ============================================================
-- 5. A interface do leitor
--    O modo de leitura (imersivo / leitor / sepia) e a aparencia do
--    universo (padrao / mare / orion) ficam na conta,
--    para acompanhar o leitor em qualquer dispositivo.
-- ============================================================
alter table public.perfis add column if not exists tema text not null default 'imersivo';

comment on column public.perfis.tema is 'Modo de leitura escolhido pelo leitor: imersivo, leitor ou sepia.';

-- 5b. A aparencia do universo (a "pele" do site)
--    A cor de tudo: padrao (dourado e violeta), mare (agua) ou orion (luz).
alter table public.perfis add column if not exists pele text not null default 'padrao';

comment on column public.perfis.pele is 'Aparencia do universo escolhida pelo leitor: padrao, mare ou orion.';

-- ============================================================
-- 6. Progresso de leitura
--    Uma linha por leitor e por livro: e o ponto onde ele parou.
--    O upsert usa onConflict 'user_id,livro_id'.
-- ============================================================
create table if not exists public.progresso (
    id             uuid primary key default gen_random_uuid(),
    user_id        uuid not null references auth.users(id) on delete cascade,
    livro_id       text not null,
    capitulo_id    text,
    pagina         int not null default 0,
    total_paginas  int,
    atualizado_em  timestamptz not null default now(),
    unique (user_id, livro_id)
);

comment on table public.progresso is 'Último ponto lido de cada leitor em cada livro.';

create index if not exists progresso_user_id_idx on public.progresso (user_id);

alter table public.progresso enable row level security;

drop policy if exists "progresso: ler os proprios" on public.progresso;
drop policy if exists "progresso: inserir os proprios" on public.progresso;
drop policy if exists "progresso: atualizar os proprios" on public.progresso;
create policy "progresso: ler os proprios"
    on public.progresso for select
    using (auth.uid() = user_id);
create policy "progresso: inserir os proprios"
    on public.progresso for insert
    with check (auth.uid() = user_id);
create policy "progresso: atualizar os proprios"
    on public.progresso for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- ============================================================
-- 7. Historico de leitura
--    Eventos de leitura (append-only), para a aba "Historico".
-- ============================================================
create table if not exists public.historico_leitura (
    id          uuid primary key default gen_random_uuid(),
    user_id     uuid not null references auth.users(id) on delete cascade,
    livro_id    text not null,
    capitulo_id text,
    pagina      int not null default 0,
    lido_em     timestamptz not null default now()
);

comment on table public.historico_leitura is 'Eventos de leitura de cada leitor, do mais novo para o mais antigo.';

create index if not exists historico_user_data_idx on public.historico_leitura (user_id, lido_em desc);

alter table public.historico_leitura enable row level security;

drop policy if exists "historico: ler os proprios" on public.historico_leitura;
drop policy if exists "historico: inserir os proprios" on public.historico_leitura;
create policy "historico: ler os proprios"
    on public.historico_leitura for select
    using (auth.uid() = user_id);
create policy "historico: inserir os proprios"
    on public.historico_leitura for insert
    with check (auth.uid() = user_id);

-- ============================================================
-- 8. Catalogo do universo (somente leitura)
--    Personagens, armas e artefatos. E o autor que escreve aqui
--    (pelo painel do Supabase ou por service_role); o site so le.
--    Os favoritos guardam o id e apontam para esta tabela, em vez de
--    copiar nome/descricao/imagem para dentro da linha do favorito.
-- ============================================================
create table if not exists public.personagens (
    id          text primary key,
    nome        text not null,
    descricao   text,
    imagem      text,
    tipo        text not null default 'personagem',
    atributos   jsonb not null default '{}'::jsonb,
    criado_em   timestamptz not null default now()
);

comment on table public.personagens is 'Catalogo do universo: personagens, armas e artefatos. Escrita somente pelo autor.';

alter table public.personagens enable row level security;

drop policy if exists "personagens: leitura publica" on public.personagens;
create policy "personagens: leitura publica"
    on public.personagens for select
    using (true);

-- ============================================================
-- 9. Permissoes
--    O papel anon (visitante sem sessao) nao precisa tocar em nada
--    disso: o site so usa o banco quando o leitor esta com sessao,
--    e nesse caso a role enviada e 'authenticated'.
-- ============================================================
grant select, insert, update, delete on table public.progresso to authenticated, service_role;
grant select, insert, update, delete on table public.historico_leitura to authenticated, service_role;
grant select on table public.personagens to anon, authenticated, service_role;

revoke all on table public.favoritos from anon;
revoke all on table public.perfis from anon;
revoke all on table public.progresso from anon;
revoke all on table public.historico_leitura from anon;
