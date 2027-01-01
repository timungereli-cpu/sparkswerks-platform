-- Shared storage for worksheet photos and receipts. Private: only people on the team list.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict (id) do nothing;

create policy "team reads photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (select private.team_role()) is not null);
create policy "team adds photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (select private.team_role()) is not null);
create policy "team replaces photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (select private.team_role()) is not null)
  with check (bucket_id = 'photos' and (select private.team_role()) is not null);
create policy "team removes photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (select private.team_role()) is not null);
