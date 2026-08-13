# Bueno project guidance

## Purpose

This repository is the foundation for Bueno's photographer portfolio. Future work will add a cinematic black-and-electric-green public experience, portfolio content, and protected administration. Do not add design, database, authentication, or dashboard functionality unless explicitly requested.

## Commands

- `npm run dev` — run the development server.
- `npm run lint` — run ESLint.
- `npm run typecheck` — check TypeScript without emitting files.
- `npm run build` — create a production build.

## Conventions

- Use the Next.js App Router with TypeScript and Tailwind CSS.
- Place application code in `src/` and use the `@/*` import alias.
- Prefer small, typed components and keep secrets in ignored environment files; commit only `.env.example` when needed.
- Use npm and avoid optional production dependencies unless the task requires them.

## Verification

Before handing off code changes, run `npm run lint`, `npm run typecheck`, and `npm run build`, and fix failures caused by the change.
