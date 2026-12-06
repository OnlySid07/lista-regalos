-- =====================================================================
--  Listas de regalos - esquema para Supabase
--  Dashboard de Supabase > SQL Editor > New query > pegar > Run
-- =====================================================================

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  emoji text,
  created_at timestamptz not null default now()
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  title text not null,
  url text,
  price numeric,
  note text,
  image_url text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists gifts_member_id_idx on public.gifts (member_id);

-- ---------------------------------------------------------------------
--  Row Level Security
--  La app se conecta con la anon key, asi que se abren las tablas para que
--  cualquiera con el link pueda leer y editar la lista de su familia.
-- ---------------------------------------------------------------------
alter table public.members enable row level security;
alter table public.gifts enable row level security;

drop policy if exists "members_select" on public.members;
create policy "members_select" on public.members for select using (true);

drop policy if exists "members_insert" on public.members;
create policy "members_insert" on public.members for insert with check (true);

drop policy if exists "members_update" on public.members;
create policy "members_update" on public.members for update using (true) with check (true);

drop policy if exists "members_delete" on public.members;
create policy "members_delete" on public.members for delete using (true);

drop policy if exists "gifts_select" on public.gifts;
create policy "gifts_select" on public.gifts for select using (true);

drop policy if exists "gifts_insert" on public.gifts;
create policy "gifts_insert" on public.gifts for insert with check (true);

drop policy if exists "gifts_update" on public.gifts;
create policy "gifts_update" on public.gifts for update using (true) with check (true);

drop policy if exists "gifts_delete" on public.gifts;
create policy "gifts_delete" on public.gifts for delete using (true);
