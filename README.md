# Paw & Pause
A calm, shared rehabilitation journal for your dog and the people supporting them.

## Stack
Next.js App Router + TypeScript, Tailwind CSS, Supabase Postgres, Vercel.

## Setup
1. Install Node.js 20 or later.
2. Extract this project and open the folder in Terminal or VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Fill in the Supabase project URL, anon/publishable key, and a long random access token.
6. Run `npm run dev` and open http://localhost:3000.

## Supabase
Run `supabase/schema.sql` in the Supabase SQL Editor. The schema enables row-level security and deliberately does not grant anonymous table access. The first app iteration uses server-side access-token validation before adding authenticated data routes.

## Important security notes
- `.env.local` must never be committed.
- Never put the Supabase service-role key in a `NEXT_PUBLIC_` variable.
- The shared access link is a bearer credential: anyone who has it can access the household app. Share it privately and rotate it if exposed.
- Owner selection (Joyee / Husband) is attribution, not authentication.
- This starter does not yet expose write APIs or connect the dashboard to persistent data. Those are the next implementation steps after the foundation is reviewed.
