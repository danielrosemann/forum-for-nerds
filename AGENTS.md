# Agent Rules (forum-for-nerds)

## Roadmap for the implementing agent

In order, each a committable unit:

1. **Boot the base.** ✅ Built: minimal app renders a board index from
   the database, seed inserts demo content (idempotent). Install,
   typecheck and `next build` verified; `db push`/seed/rendering with
   data still need a first run on a machine that can download Prisma
   engines — see [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md).
2. **Forum core.** Categories, threads (pin/lock/trending), nested comments,
   votes with uniqueness enforced.
3. **Blog.** Workflow states, slugs, Markdown/MDX rendering, featured posts.
4. **Admin.** Dashboard, post create/edit, pin/lock, user roles.
5. **Auth hardening.** NextAuth roles `user | mod | admin`; anonymous-auth
   concepts from the Convex era stay dead.
6. **Prune and clean.** Drop unused scaffold deps, verify no secrets, no
   nested `.git` dirs, no `venv`/`node_modules` in the tree.
7. **Delete the donors.** Remove `Blog, CMS & Community Platforms/` only
   after steps 1–6 are verified working.
