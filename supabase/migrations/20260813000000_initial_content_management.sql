-- Bueno content-management foundation. Storage objects in the `portfolio`
-- bucket use the path: {image-id}/{filename}.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_role_check check (role = 'admin')
);

create table if not exists public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  title text,
  alt_text text not null,
  category text,
  storage_path text not null unique,
  width integer,
  height integer,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null,
  review_text text not null,
  source text,
  source_url text,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.set_updated_at() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists portfolio_images_set_updated_at on public.portfolio_images;
create trigger portfolio_images_set_updated_at before update on public.portfolio_images for each row execute function public.set_updated_at();
drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at before update on public.reviews for each row execute function public.set_updated_at();
drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at before update on public.site_content for each row execute function public.set_updated_at();

create index if not exists portfolio_images_published_sort_order_idx on public.portfolio_images (is_published, sort_order);
create index if not exists portfolio_images_category_idx on public.portfolio_images (category);
create index if not exists portfolio_images_featured_idx on public.portfolio_images (is_featured) where is_featured;
create index if not exists reviews_published_sort_order_idx on public.reviews (is_published, sort_order);
create index if not exists reviews_featured_idx on public.reviews (is_featured) where is_featured;

alter table public.profiles enable row level security;
alter table public.portfolio_images enable row level security;
alter table public.reviews enable row level security;
alter table public.site_content enable row level security;

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "portfolio_images_public_read_published" on public.portfolio_images;
create policy "portfolio_images_public_read_published" on public.portfolio_images for select to anon, authenticated using (is_published);
drop policy if exists "portfolio_images_admin_write" on public.portfolio_images;
create policy "portfolio_images_admin_write" on public.portfolio_images for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "reviews_public_read_published" on public.reviews;
create policy "reviews_public_read_published" on public.reviews for select to anon, authenticated using (is_published);
drop policy if exists "reviews_admin_write" on public.reviews;
create policy "reviews_admin_write" on public.reviews for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
-- Keys beginning with an underscore are reserved for internal content and remain private.
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content for select to anon, authenticated using (key not like '\_%' escape '\\');
drop policy if exists "site_content_admin_write" on public.site_content;
create policy "site_content_admin_write" on public.site_content for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_public_read" on storage.objects;
create policy "portfolio_public_read" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio');
drop policy if exists "portfolio_admin_insert" on storage.objects;
create policy "portfolio_admin_insert" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and (select public.is_admin()) and array_length(storage.foldername(name), 1) = 2);
drop policy if exists "portfolio_admin_update" on storage.objects;
create policy "portfolio_admin_update" on storage.objects for update to authenticated using (bucket_id = 'portfolio' and (select public.is_admin())) with check (bucket_id = 'portfolio' and (select public.is_admin()) and array_length(storage.foldername(name), 1) = 2);
drop policy if exists "portfolio_admin_delete" on storage.objects;
create policy "portfolio_admin_delete" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and (select public.is_admin()));
