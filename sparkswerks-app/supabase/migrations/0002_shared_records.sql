-- Shared business data: the price book, clients, estimates and invoices.
-- One row per record, grouped by collection, holding the record as the app keeps it.
-- Only people on the team list can read or write; only administrators can change the price book.

create schema if not exists private;

create or replace function private.team_role() returns text
  language sql stable security definer set search_path = ''
  as $$ select role from public.team_members where user_id = (select auth.uid()) $$;

revoke all on function private.team_role() from public;
grant usage on schema private to authenticated;
grant execute on function private.team_role() to authenticated;

create table public.records (
  collection text not null,
  id text not null,
  data jsonb not null,
  seq bigint generated always as identity,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (collection, id)
);

alter table public.records enable row level security;

create policy "team reads records" on public.records
  for select to authenticated
  using ((select private.team_role()) is not null);

create policy "team adds records" on public.records
  for insert to authenticated
  with check ((select private.team_role()) = 'admin' or ((select private.team_role()) is not null and collection <> 'serviceItems'));

create policy "team changes records" on public.records
  for update to authenticated
  using ((select private.team_role()) = 'admin' or ((select private.team_role()) is not null and collection <> 'serviceItems'))
  with check ((select private.team_role()) = 'admin' or ((select private.team_role()) is not null and collection <> 'serviceItems'));

create policy "team removes records" on public.records
  for delete to authenticated
  using ((select private.team_role()) = 'admin' or ((select private.team_role()) is not null and collection <> 'serviceItems'));

create or replace function public.records_touch() returns trigger
  language plpgsql set search_path = ''
  as $$ begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;

create trigger records_touch before update on public.records
  for each row execute function public.records_touch();
