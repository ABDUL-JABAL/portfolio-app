# DJABAL Portfolio — Next.js + TypeScript + GraphQL + REST + PostgreSQL

Rebuilt from the original static HTML/CSS/JS portfolio into a full-stack, type-safe app.

```
portfolio-app/
├── backend/     Express + TypeScript API (REST + GraphQL) with Prisma/PostgreSQL
├── frontend/    Next.js 14 + TypeScript (App Router) + Tailwind CSS
└── docker-compose.yml   Local PostgreSQL container
```

## Architecture

- **Frontend** — Next.js (TypeScript, App Router, Tailwind). Server components fetch
  data at request time from the backend.
- **Backend** — Express + TypeScript.
  - **REST API** (`/api/projects`, `/api/skills`, `/api/contact`) — simple CRUD for
    projects, skills, and the contact form.
  - **GraphQL API** (`/graphql`, via Apollo Server) — blog post CRUD, matching the
    dashboard from the original `Blogdashboard.html`.
- **Database** — PostgreSQL, accessed through Prisma ORM. `prisma/schema.prisma`
  defines `Project`, `Skill`, `BlogPost`, `ContactMessage`.

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL (local install, or use the included `docker-compose.yml`)

## 1. Start PostgreSQL

Option A — Docker (easiest):
```bash
cd portfolio-app
docker compose up -d
```
This starts Postgres on `localhost:5432` with user/password `postgres`/`postgres`
and database `portfolio_db`.

Option B — your own local Postgres install: just create a database called
`portfolio_db` and note your connection string.

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` if your `DATABASE_URL` differs from the default (it already matches the
Docker Compose setup above).

Create the database tables from the Prisma schema:
```bash
npm run prisma:migrate
```

Seed the database with the original portfolio's projects, skills, and a starter blog post:
```bash
npm run prisma:seed
```

Start the backend in dev mode (auto-restarts on changes):
```bash
npm run dev
```
- REST API → http://localhost:4000/api
- GraphQL API / Playground → http://localhost:4000/graphql
- Health check → http://localhost:4000/health

## 3. Frontend setup

In a second terminal:
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Open **http://localhost:3000** — the homepage fetches projects and skills from the
REST API and blog posts from the GraphQL API, server-side, on each request.

## 4. Everyday commands

| Task                              | Command (from `backend/`)         |
|------------------------------------|------------------------------------|
| Open Prisma Studio (DB GUI)        | `npm run prisma:studio`            |
| Create a new migration after schema changes | `npm run prisma:migrate`  |
| Build for production               | `npm run build && npm start`       |

| Task                              | Command (from `frontend/`)        |
|------------------------------------|------------------------------------|
| Build for production               | `npm run build && npm start`       |
| Lint                                | `npm run lint`                     |

## 5. Adding a project/skill/blog post

- **Projects & Skills** — POST to `/api/projects` or `/api/skills` (see
  `backend/src/rest/controllers`), or insert directly via Prisma Studio.
- **Blog posts** — use a GraphQL mutation against `/graphql`, e.g.:
  ```graphql
  mutation {
    createBlogPost(input: { title: "My New Post", content: "Hello world" }) {
      id
      slug
    }
  }
  ```
  The frontend's `src/lib/api.ts` already has `createBlogPost`, `updateBlogPost`,
  and `deleteBlogPost` helpers ready to wire into a dashboard UI (a TypeScript
  version of the original `Blogdashboard.html` — the next thing worth building).

## What changed vs. the original static site

- Content (hero text, skills, the 3 projects, contact info) migrated from the
  original `index.html` into the database via `prisma/seed.ts` — nothing was lost.
- Dark mode toggle, mobile nav, and the purple (`#8749f2`) theme are preserved.
- The blog + blog dashboard, previously LocalStorage-based, now persist to
  PostgreSQL through a real GraphQL API.
- Original images live in `frontend/public/assets/`.

## Next steps you may want

- Build a `/dashboard` route in the frontend (client component) that calls the
  `createBlogPost` / `updateBlogPost` / `deleteBlogPost` helpers to fully replace
  `Blogdashboard.html`.
- Add authentication (e.g. NextAuth) before exposing the dashboard publicly.
- Deploy: frontend → Vercel, backend → Railway/Render, database → managed Postgres
  (Railway, Supabase, Neon).
