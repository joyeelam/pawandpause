# Paw & Pause secure-layer patch

Merge these files into the root of your existing project. Do not replace the existing `app/page.tsx`.

## Required local environment variables

Keep `.env.local` out of GitHub:

- `NEXT_PUBLIC_SUPABASE_URL=...`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=...` (or keep the publishable-key variable already present in your file)
- `SUPABASE_SECRET_KEY=...`
- `PAW_AND_PAUSE_ACCESS_TOKEN=...`

The secret key and access token must never have a `NEXT_PUBLIC_` prefix.

## Install dependency

Run `npm install server-only` from the project root.

## Included

- `lib/supabase-admin.ts`: server-only Supabase client.
- `lib/household-auth.ts`: validates the HttpOnly household-access cookie.
- `app/enter/[token]/route.ts`: exchanges the private link token for a cookie.
- `app/api/tasks/route.ts`: protected API to list tasks and record completions.

## Important

This is an incremental server-side foundation, not a complete production-ready access system. The household row and task seed data must exist before the Tasks API can return tasks. The dashboard UI is not yet wired to these endpoints. Do not deploy or share the access link until we finish the remaining security checks, token rotation/revocation, household initialization, and UI integration.

The token in a URL can appear in browser history and server logs. Share the link only privately, and we should replace this simple link-exchange with a one-time exchange/rotation mechanism before production use.
