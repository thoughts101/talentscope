# TalentScope

AI-assisted resume screening. Next.js (App Router) frontend + serverless API routes that call the Claude API server-side. `ANTHROPIC_API_KEY` and the database connection vars are only ever read in server-only code (API routes and `src/lib/*`) — no `"use client"` file imports them, so they never reach the browser bundle.

## Local development

1. `npm install` (runs `prisma generate` via `postinstall`)
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (a Postgres connection string) and `ANTHROPIC_API_KEY`
3. `npx prisma migrate deploy` to apply the schema
4. `npm run dev`

## Deploying to Vercel

This app is designed to deploy as-is: the UI is static/server-rendered pages, and all Claude/DB access happens in `src/app/api/**/route.ts` Route Handlers, which Vercel runs as serverless functions (pinned to the Node.js runtime via `export const runtime = "nodejs"`, since Prisma's `pg` driver adapter doesn't run on Edge).

1. **Database**: use a serverless-friendly Postgres (e.g. Supabase or Neon) — plain long-lived connections don't pool well across serverless invocations. With the Vercel↔Supabase integration installed, `POSTGRES_PRISMA_URL` (pooled, used at runtime) and `POSTGRES_URL_NON_POOLING` (direct, used for `prisma migrate deploy`) are set automatically — no manual `DATABASE_URL` copy-paste needed. `DATABASE_URL` is only a local-dev fallback (see `.env`).
2. **Environment variables**: `ANTHROPIC_API_KEY` still needs to be set manually in the Vercel project settings (available at build time too — `npm run build` runs `prisma migrate deploy` before `next build`, so schema changes ship automatically on every deploy).
3. **Function duration**: `POST /api/jobs/[jobId]/candidates` screens a batch of resumes against Claude (bounded concurrency, one retry each) and can run longer than Vercel's 10s default — it sets `export const maxDuration = 60`. Raise it further (Pro plans support up to 300s) if you expect large batches.
4. Push to your Git remote and import the repo in Vercel — no other config needed.

## Testing

`npm test` runs the PII-redaction unit tests (`src/lib/pii.test.ts`).
