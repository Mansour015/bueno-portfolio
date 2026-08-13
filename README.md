# Bueno

Bueno is a cinematic portfolio for hotel-holiday photography, with a protected content dashboard.

## Public website

The homepage reads published portfolio images and reviews from Supabase at request time. If Supabase is not configured, unavailable, or has no published images, it continues to show the local portfolio in `public/images/portfolio`. Reviews retain the honest empty state until real published reviews exist.

## Admin dashboard

Visit `/admin/login` to sign in with the administrator email and password already created in Supabase. Signed-out visitors are redirected there from `/admin`, `/admin/portfolio`, and `/admin/reviews`. Every protected page and server action checks both the Supabase session and the `profiles.role = 'admin'` record; no service-role key is used.

- `/admin` shows content totals and quick actions.
- `/admin/portfolio` uploads up to 25 JPEG, PNG, or WebP files at once (10 MB each). Title and alt text are optional; a neutral alt value is stored when it is blank. It also includes a one-time import for the current local website photographs, then lets an administrator edit, publish, order, replace, or delete all managed images. Replacing and deleting images also clean up the matching storage object.
- `/admin/reviews` manages real guest reviews, with optional source and source URL, ordering, publishing, and featured state.

Changes revalidate the public homepage immediately, so a new Netlify deployment is not required for ordinary content updates.

## Environment

Copy `.env.example` to `.env.local` and provide:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Do not commit `.env.local` or add a service-role key. Configure the same public variables in Netlify before deployment.

Apply every migration in `supabase/migrations`, including `20260813000100_fix_portfolio_storage_path_policy.sql`, `20260813000200_fix_site_content_public_read_policy.sql`, and `20260813000300_grant_site_content_access.sql`, before using portfolio uploads. They correct the existing administrator storage policy for the app's one-folder `{image-id}/{filename}` object paths and ensure the portfolio-initialization state is readable through Supabase.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
```
