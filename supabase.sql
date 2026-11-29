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


