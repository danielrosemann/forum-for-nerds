# Development

Roadmap step 1 ("Boot the base") is built: minimal Next.js app
(`app/page.tsx` board index reading live counts), Prisma schema, and an
idempotent seed. Steps 2–7 are still open.

## Local dev (SQLite)

1. Copy `.env.example` to `.env`.
2. `npm install`
3. `npm run db:push` — creates `dev.db` from the schema.
4. `npm run db:seed` — demo users (admin/mod/user), one thread per
   category (Hosting, Minecraft/ShadowUnity, AI, Off-Topic), one
   published post. Safe to re-run; it inserts nothing twice.
5. `npm run dev` and open http://localhost:3000.

## Prod (MariaDB) — known limit

`docker-compose.yml` ships app + MariaDB 10.5 and a `Dockerfile` exists,
but the Prisma datasource provider is hard-coded to `sqlite` in
`prisma/schema.prisma`. Prisma providers cannot be switched by
`DATABASE_URL` alone, so prod needs the provider changed to `mysql`
(and migrations generated) before the compose stack actually boots
against MariaDB. That is deliberately not done yet: one schema cannot
serve both providers, and SQLite dev is the working path today.

## Notes from booting the base

- `Thread.tags` was `String[]`; SQLite has no scalar lists in Prisma,
  so `db push` would have failed. It is now a comma-separated `String`.
- `@auth/prisma-adapter@^3` does not exist (latest is 2.x, for
  Auth.js v5) and does not pair with `next-auth` v4; the dependency is
  `@next-auth/prisma-adapter@^1.0.7` until auth (step 5) decides v4 vs v5.
- `next` was pinned to 15.3.5, which npm flags for CVE-2025-66478;
  bumped to the patched 15.5 line.
- Verified in the build VM: `npm install`, `tsc --noEmit`, `next build`
  green. Not verified there: `prisma db push` / seed / rendering with
  data, because the VM cannot download Prisma engines
  (binaries.prisma.sh unreachable). First real check is step 3–5 above.

## Where ported logic lives

- Data model: [prisma/schema.prisma](../prisma/schema.prisma).
- Donor checklist: [docs/ARCHIVE.md](./ARCHIVE.md).
- Next ports, in order: forum core (threads, nested comments, votes),
  blog workflow (`draft → scheduled → published → archived`),
  admin panel, auth hardening (NextAuth roles `user | mod | admin`).
