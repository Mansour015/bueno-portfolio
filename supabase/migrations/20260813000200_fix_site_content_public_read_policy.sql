-- Use an unambiguous expression for public, non-internal content keys.
-- This replaces the escaped LIKE policy used by the initial migration.
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content
for select to anon, authenticated
using (left(key, 1) <> '_');
