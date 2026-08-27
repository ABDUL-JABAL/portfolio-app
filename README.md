# DJABAL Portfolio — Next.js + TypeScript + GraphQL + REST + PostgreSQL

> **Full documentation:** see [`docs/DOCUMENTATION.md`](./docs/DOCUMENTATION.md)
> for architecture, the full API reference, auth internals, andtroubleshooting.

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


### How it works

```
Browser (fetch, credentials:"include")
   │
   ▼
POST /api/auth/login  { email, password }
   │  bcrypt.compare(password, admin.passwordHash)
   │  jwt.sign({ id, email, name })
   ▼
Set-Cookie: portfolio_token=<JWT>  (httpOnly, sameSite, 7-day expiry)
```

- The **JWT** is stored in an **httpOnly cookie** — JavaScript in the browser can
  never read it (protects against XSS token theft), but it's sent automatically
  with every request to the backend.
- **REST routes**: reads (`GET /api/projects`, `GET /api/skills`) are public.
  Writes (`POST` / `PUT` / `DELETE`) run through `requireAuth` middleware
  (`backend/src/middleware/requireAuth.ts`), which verifies the cookie's JWT and
  rejects the request with `401` if it's missing or invalid.
- **GraphQL**: every request builds a `context` (`backend/src/graphql/context.ts`)
  from the same cookie. Blog *queries* (`blogPosts`, `blogPost`) don't check it;
  blog *mutations* (`createBlogPost`, `updateBlogPost`, `deleteBlogPost`) call
  `requireAdmin(ctx)` first, which throws an `UNAUTHENTICATED` GraphQL error if
  there's no valid admin in the context.
- **Contact messages**: anyone can `POST /api/contact` (send a message), but only
  an authenticated admin can `GET /api/contact` (read the inbox).
- **Frontend**: `/admin/*` pages live in a route group,
  `frontend/src/app/admin/(dashboard)/`, wrapped by a server-side layout
  (`(dashboard)/layout.tsx`) that calls `GET /api/auth/me` on every request and
  redirects to `/admin/login` if there's no valid session. A lightweight
  `middleware.ts` also blocks `/admin/*` at the edge if the cookie is missing at
  all, before the page even renders — the real verification still happens
  server-side.


## 7. What changed vs. the original static site

- Content (hero text, skills, the 3 projects, contact info) migrated from the
  original `index.html` into the database via `prisma/seed.ts` — nothing was lost.
- Dark mode toggle, mobile nav, and the purple (`#8749f2`) theme are preserved.
- The blog + blog dashboard, previously LocalStorage-based and open to anyone,
  now persist to PostgreSQL through a real GraphQL API and are **admin-only** to
  write, public to read.
- Projects, previously hardcoded in `index.html`, are now fully manageable from
  `/admin/projects` and stored in PostgreSQL.
- Original images live in `frontend/public/assets/`.