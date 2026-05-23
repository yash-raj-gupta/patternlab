# Practice Platform

Pattern-first DSA / system-design / behavioral practice tracker. Phase 1 MVP.

Built with **Next.js 15 + Clerk + Supabase + Drizzle + Tailwind v4** (glassmorphism UI).

---

## Quick start (~15 minutes)

You need accounts on **Clerk** (auth) and **Supabase** (database). Both have free tiers that comfortably cover MVP traffic.

### 1. Install dependencies

```bash
cd practice-platform
pnpm install        # or npm install / yarn install
```

If you don't have pnpm: `npm install -g pnpm`.

### 2. Create a Clerk application

1. Go to <https://dashboard.clerk.com>, click **+ Create application**.
2. Name it (e.g. `patternlab`). Enable at minimum **Email** and **Google** sign-in.
3. After creation, click **API Keys** in the left sidebar.
4. Copy the values into `.env.local` (see step 4):
   - `Publishable key` → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `Secret key` → `CLERK_SECRET_KEY`

> No webhook setup needed for MVP — profiles are created lazily on first authenticated request.

### 3. Create a Supabase project

1. Go to <https://supabase.com/dashboard>, click **New project**.
2. Pick a region close to you (e.g. `ap-south-1` for India).
3. Set a strong database password — **save it somewhere**, you'll need it.
4. Wait ~2 minutes for the project to provision.
5. Go to **Project Settings → Database → Connection string**.
6. Copy the **Transaction** pooler connection string (port `6543`) into `DATABASE_URL`.
7. Copy the **Session** pooler connection string (port `5432`) into `DIRECT_URL`.
   Replace `[YOUR-PASSWORD]` with the password from step 3 in both.

### 4. Configure environment

```bash
cp .env.example .env.local
```

Open `.env.local` and paste the values from steps 2 and 3. The file should look like:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

DATABASE_URL=postgresql://postgres.xxx:PWD@aws-0-region.pooler.supabase.com:6543/postgres
DIRECT_URL=postgresql://postgres.xxx:PWD@aws-0-region.pooler.supabase.com:5432/postgres
```

### 5. Push the schema

```bash
pnpm db:push
```

This applies the Drizzle schema to your Supabase database. You'll see ~7 tables created.

### 6. Seed the data

```bash
pnpm seed
```

This inserts:
- 16 **patterns** (Arrays & Hashing → Bit Manipulation)
- 129 **problems** (the full Neetcode 150 schedule)
- 1 **collection** (`neetcode-150`) wiring problems to weeks 1-12

If `../google-prep/dsa-prep/` exists alongside this repo, the seed will also load each pattern's full markdown content as `long_desc_md`. Otherwise it stores just the short descriptions.

### 7. Run it

```bash
pnpm dev
```

Open <http://localhost:3000>. Sign up, click "Start practicing →", click any problem, hit "Start new attempt", and watch the timer roll.

---

## What you have

| Route | Description |
|---|---|
| `/` | Landing page |
| `/sign-in`, `/sign-up` | Clerk-hosted auth (glassmorphic-themed) |
| `/dashboard` | Heatmap, streak, pattern coverage, recent attempts |
| `/problems` | Filterable catalog (pattern, difficulty, status) |
| `/problems/[slug]` | Problem detail + your attempts + Start button |
| `/attempts/[id]` | Live timer + finish form (status, language, notes, code) |
| `/settings` | Profile (username, bio, target role, timezone) |
| `/patterns` | All patterns with problem counts |
| `/patterns/[slug]` | Pattern detail with full markdown editorial |
| `/u/[username]` | Public read-only profile (heatmap + coverage + stats) |

---

## Project layout

```
practice-platform/
├── app/                            # Next.js App Router
│   ├── (authed)/                   # protected routes (Clerk middleware)
│   ├── (public)/                   # unauth-friendly pages
│   ├── actions/                    # server actions (attempts, profile)
│   ├── sign-in/, sign-up/
│   ├── globals.css                 # glassmorphism theme
│   ├── layout.tsx
│   └── page.tsx
├── components/                     # GlassCard, Timer, Heatmap, Nav, etc.
├── db/
│   ├── schema.ts                   # Drizzle tables (P1 set: 6 tables)
│   ├── client.ts                   # Postgres connection + Drizzle
│   └── queries/                    # typed read helpers
├── lib/                            # utils, auth, formatters, markdown
├── seed/
│   ├── patterns.json               # 16 patterns
│   ├── problems.json               # 129 Neetcode problems
│   └── seed.ts
├── middleware.ts                   # Clerk route protection
└── drizzle.config.ts
```

---

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Run dev server with Turbopack |
| `pnpm build` | Production build |
| `pnpm start` | Run production build |
| `pnpm typecheck` | TS check (no emit) |
| `pnpm lint` | ESLint |
| `pnpm db:push` | Push Drizzle schema to DB (use during dev) |
| `pnpm db:generate` | Generate SQL migration from schema diff |
| `pnpm db:studio` | Open Drizzle Studio (GUI for browsing data) |
| `pnpm seed` | Re-run seed (idempotent) |

---

## Deploying to Vercel

1. Push this repo to GitHub.
2. Go to <https://vercel.com/new>, import the repo.
3. **Set environment variables** (the four from `.env.local`).
4. Set the **build command** to `pnpm build` and **install** to `pnpm install`.
5. Deploy. Once live, copy the URL.
6. In Clerk dashboard, go to **Domains** → add your Vercel URL as a production domain.

> First deploy, the DB and Clerk are already configured from local — just point Vercel at them.

---

## What's next (Phase 2)

Spaced repetition (`reviews` table), multi-pattern tagging, denormalized `user_problem_state`, and a "due today" widget on the dashboard. See [`platform-plan.md`](../google-prep/platform-plan.md) §8.

---

## Troubleshooting

**`pnpm db:push` fails with `permission denied for schema public`**
→ Check that `DIRECT_URL` is set correctly with the **session pooler** (port 5432), not the transaction pooler.

**Sign-in works but I land on `/dashboard` and get an error**
→ The `bootstrapProfile` function couldn't insert into `profiles`. Verify the schema is pushed (`pnpm db:push`) and `DATABASE_URL` is correct.

**Heatmap shows nothing**
→ The `daily_activity` table only fills when you finish an attempt. Start an attempt, click Finish, then refresh `/dashboard`.

**Pattern pages have no markdown content**
→ The seed script looks for `../google-prep/dsa-prep/*.md` relative to this repo. If those files aren't there (or this repo lives somewhere else), `long_desc_md` stays null. You can run the seed again after copying the files in.

**Want to use Bun / npm / yarn instead of pnpm**
→ Should work — replace every `pnpm` with `bun` / `npm run` / `yarn`. The `--turbopack` flag is Next-specific, not pnpm-specific.

---

## License

MIT (or whatever you prefer when you publish).
