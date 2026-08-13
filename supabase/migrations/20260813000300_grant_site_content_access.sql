-- PostgREST needs table privileges in addition to RLS policies.
-- Keep writes restricted by the existing admin-only RLS policy.
grant usage on schema public to anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;
