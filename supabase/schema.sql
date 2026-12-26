-- Esquema completo para Supabase: excursiones grupales con codigo + sincronizacion en vivo.
-- Ejecutar una sola vez en el SQL Editor del proyecto Supabase.
-- Para activar login con Google: Authentication -> Providers -> Google -> habilitar con tu Client ID y Secret de Google Cloud Console.

create table if not exists public.excursions (
  id text primary key,
  name text not null,
  code text not null unique,
  date text not null,
  created_by text not null,
  member_ids text[] not null default '{}',
  payload jsonb not null,
  updated_at bigint not null
);

create index if not exists idx_excursions_code on public.excursions (code);
create index if not exists idx_excursions_member_ids on public.excursions using gin (member_ids);

alter table public.excursions enable row level security;

-- Permisos explicitos para evitar "permission denied for table excursions"
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.excursions to authenticated;

-- Permite leer/crear/actualizar excursiones a usuarios autenticados.
drop policy if exists "excursions_auth_select" on public.excursions;
create policy "excursions_auth_select"
  on public.excursions
  for select
  to authenticated
  using (true);

drop policy if exists "excursions_auth_insert" on public.excursions;
create policy "excursions_auth_insert"
  on public.excursions
  for insert
  to authenticated
  with check (auth.uid()::text = created_by);

drop policy if exists "excursions_auth_update" on public.excursions;
create policy "excursions_auth_update"
  on public.excursions
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "excursions_auth_delete" on public.excursions;
create policy "excursions_auth_delete"
  on public.excursions
  for delete
  to authenticated
  using (auth.uid()::text = created_by);
