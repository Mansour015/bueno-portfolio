-- The application stores objects as {image-id}/{filename}, which has one folder.
-- The initial policy accidentally required two folders and rejected valid uploads.
drop policy if exists "portfolio_admin_insert" on storage.objects;
create policy "portfolio_admin_insert" on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio'
  and (select public.is_admin())
  and array_length(storage.foldername(name), 1) = 1
);

drop policy if exists "portfolio_admin_update" on storage.objects;
create policy "portfolio_admin_update" on storage.objects for update to authenticated
using (bucket_id = 'portfolio' and (select public.is_admin()))
with check (
  bucket_id = 'portfolio'
  and (select public.is_admin())
  and array_length(storage.foldername(name), 1) = 1
);
