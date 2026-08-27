# DJABAL Portfolio — Full Project Documentation

A full-stack, type-safe personal portfolio: **Next.js + TypeScript** frontend,
**Express + TypeScript** backend exposing both a **REST API** and a **GraphQL
API**, backed by **PostgreSQL** through **Prisma ORM**, with **JWT cookie
authentication** so only the site owner (admin) can create, edit, or delete
content. Visitors can only view.

> For a quick "get it running" guide, see the root [`README.md`](../README.md).
> This document is the deep-dive reference — architecture, data model, full
> API reference, auth internals, and a troubleshooting log of real issues hit
> while building this project.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [Folder Structure](#4-folder-structure)
5. [Database Schema](#5-database-schema)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [REST API Reference](#7-rest-api-reference)
8. [GraphQL API Reference](#8-graphql-api-reference)
9. [Frontend Structure](#9-frontend-structure)
10. [Environment Variables](#10-environment-variables)
11. [Setup & Installation](#11-setup--installation)
12. [Deployment](#12-deployment)
13. [Troubleshooting Log](#13-troubleshooting-log)
14. [Presentation Guide](#14-presentation-guide)
15. [Roadmap](#15-roadmap)

---

## 1. Project Overview

This project began as a static HTML/CSS/JS portfolio site and was rebuilt into
a full-stack application so content (projects, skills, blog posts) can be
managed dynamically from a database instead of being hardcoded in HTML.

**Two audiences:**

| Role | Can do |
|---|---|
| **Visitor** (anyone) | View projects, skills, and published blog posts. Submit the contact form. |
| **Admin** (site owner, logged in) | Create/edit/delete projects, skills, and blog posts. Read contact messages. |

---

## 2. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend framework | Next.js 14 (App Router) | Server components fetch data at request time — content updates without a rebuild |
| Language | TypeScript (both frontend & backend) | Catch data-shape mistakes at compile time across the whole stack |
| Styling | Tailwind CSS | Fast, consistent styling matching the original design |
| Backend framework | Express | Simple, well-understood routing and middleware |
| API styles | REST (projects, skills, contact, auth) + GraphQL via Apollo Server (blog) | Demonstrates both patterns; GraphQL suits the blog's flexible read/write shape |
| ORM | Prisma | Type-safe database access, migrations, and a schema that doubles as documentation |
| Database | PostgreSQL | Relational, production-grade, free tier available on most hosts |
| Auth | JWT in an httpOnly cookie, password hashed with Node's built-in `scrypt` | Stateless verification, no session table, no native-binding install issues |

---

## 3. Architecture

```
┌─────────────────────┐        REST (fetch)        ┌──────────────────────┐
│                      │ ─────────────────────────► │                      │
│   Next.js Frontend   │   /api/projects             │   Express Backend    │
│   (TypeScript)       │   /api/skills                │   (TypeScript)      │
│   localhost:3000     │   /api/contact                │   localhost:4000   │
│                      │   /api/auth/*                   │                  │
│                      │ ◄───────────────────────────── │                  │
│                      │        GraphQL (fetch)          │                  │
│                      │ ─────────────────────────►      │  Apollo Server   │
│                      │   /graphql                       │  (blog CRUD)    │
│                      │ ◄─────────────────────────       │                  │
└─────────────────────┘                              └──────────┬───────────┘
                                                                  │ Prisma
                                                                  ▼
                                                        ┌──────────────────┐
                                                        │   PostgreSQL     │
                                                        │   portfolio_db   │
                                                        └──────────────────┘
```

- The **public homepage** (`/`) is a Next.js **server component** — it fetches
  projects/skills (REST) and published blog posts (GraphQL) at request time,
  server-side, before sending HTML to the browser.
- The **admin dashboard** (`/admin/*`) is a set of **client components** that
  call the same REST/GraphQL endpoints, but with `credentials: "include"` so
  the auth cookie is sent — and they hit the *write* endpoints (POST/PUT/DELETE
  and GraphQL mutations) that public visitors can't use.

---

## 4. Folder Structure

```
portfolio-app/
├── docker-compose.yml          # Local PostgreSQL container
├── README.md                   # Quick-start guide
├── docs/
│   └── DOCUMENTATION.md        # ← you are here
│
├── backend/
│   ├── .env.example            # Template for local secrets
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma       # Single source of truth for the data model
│   │   ├── seed.ts             # Populates admin account + starter content
│   │   └── migrations/         # Auto-generated SQL migration history
│   └── src/
│       ├── index.ts            # App entry point — wires Express + Apollo
│       ├── config/
│       │   ├── db.ts           # Prisma client singleton
│       │   ├── auth.ts         # JWT sign/verify helpers, cookie name
│       │   └── password.ts     # scrypt hashPassword()/verifyPassword()
│       ├── middleware/
│       │   ├── requireAuth.ts  # Express middleware — blocks unauthenticated writes
│       │   └── errorHandler.ts
│       ├── rest/
│       │   ├── routes/         # projects, skills, contact, auth
│       │   └── controllers/    # business logic for each REST route
│       └── graphql/
│           ├── context.ts      # Builds { admin } context, requireAdmin() guard
│           ├── typeDefs/blog.ts
│           └── resolvers/blog.ts
│
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── middleware.ts           # Edge-level guard for /admin/* routes
    ├── public/assets/          # Original portfolio images
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx        # Public homepage (server component)
        │   └── admin/
        │       ├── login/page.tsx           # Unguarded — the login form
        │       └── (dashboard)/             # Route group — everything here is guarded
        │           ├── layout.tsx           # Checks session, redirects if not logged in
        │           ├── page.tsx             # Dashboard landing
        │           ├── projects/page.tsx    # Projects CRUD UI
        │           ├── blog/page.tsx        # Blog CRUD UI
        │           └── messages/page.tsx    # Contact inbox (read-only)
        ├── components/
        │   ├── Navbar.tsx, Hero.tsx, Education.tsx, Projects.tsx,
        │   │   Blog.tsx, Contact.tsx, ContactForm.tsx, Footer.tsx
        │   └── admin/LogoutButton.tsx
        ├── lib/api.ts           # All REST + GraphQL fetch calls live here
        └── types/index.ts       # Shared TypeScript interfaces
```

> **Why `(dashboard)` has parentheses:** in Next.js App Router, a folder
> wrapped in parentheses is a *route group* — it organizes files and lets you
> apply a shared `layout.tsx` without adding a segment to the URL. So
> `/admin/(dashboard)/projects/page.tsx` is still reachable at `/admin/projects`,
> but only `/admin/login` sits *outside* that group, so the login page itself
> isn't guarded by the layout that requires you to already be logged in
> (which would otherwise be a redirect loop).

---

## 5. Database Schema

Defined in `backend/prisma/schema.prisma`. Five models:

| Model | Purpose | Key fields |
|---|---|---|
| `Admin` | The one site-owner account | `email` (unique), `passwordHash`, `name` |
| `Project` | Portfolio projects shown publicly | `title`, `description`, `imageUrl`, `techStack[]`, `githubUrl`, `liveUrl`, `order` |
| `Skill` | Skill bars on the homepage | `name`, `percentage`, `category`, `order` |
| `BlogPost` | Blog posts (managed via GraphQL) | `title`, `slug` (unique), `content`, `excerpt`, `published`, `date` |
| `ContactMessage` | Submissions from the contact form | `name`, `email`, `subject`, `message`, `read` |

Simple ER relationship: all five models are independent (no foreign keys
between them) — this is intentionally a flat schema since nothing in this
portfolio needs relational joins yet (see [Roadmap](#15-roadmap) for where
that could grow, e.g. tagging blog posts).

To inspect the live data visually: `npm run prisma:studio` from `backend/`
opens Prisma Studio, a GUI for browsing/editing rows directly.

---

## 6. Authentication & Authorization

**Goal:** public read access, admin-only write access, without a session
table or a third-party auth provider.

### Flow

1. Admin submits email + password to `POST /api/auth/login`.
2. Backend looks up the `Admin` row by email, then verifies the password with
   `verifyPassword()` (`backend/src/config/password.ts`) — this hashes the
   submitted password with `scrypt` using the *stored* salt and compares the
   result to the stored hash using a timing-safe comparison.
3. On success, the backend signs a JWT (`{ id, email, name }`) and sets it as
   an **httpOnly cookie** named `portfolio_token`.
4. Every subsequent request from the browser automatically includes that
   cookie (frontend fetch calls use `credentials: "include"`).
5. Protected endpoints check the cookie:
   - **REST**: `requireAuth` middleware (`backend/src/middleware/requireAuth.ts`)
     verifies the JWT and attaches `req.admin`, or returns `401`.
   - **GraphQL**: every request builds a `context` object
     (`backend/src/graphql/context.ts`) from the same cookie. Mutations call
     `requireAdmin(ctx)` first, which throws an `UNAUTHENTICATED` GraphQL
     error if there's no valid admin.
6. On the frontend, `/admin/*` pages (except `/admin/login`) are wrapped by a
   server-side layout that calls `GET /api/auth/me` on every request and
   redirects to `/admin/login` if that fails. `frontend/middleware.ts` adds a
   fast edge-level check (cookie presence only) as defense in depth.

### Why httpOnly cookie + scrypt (not localStorage + bcrypt)

- **httpOnly cookie**: JavaScript in the browser can never read it — protects
  the token from theft via XSS. It's sent automatically by the browser, so
  the frontend never has to manually attach an `Authorization` header.
- **scrypt (Node's built-in `crypto` module)**: avoids an external native
  dependency. `bcrypt`/`bcryptjs` work too, but early in this project a real
  bug came from the seed script hashing with one method while the login
  controller verified with another — see the
  [Troubleshooting Log](#13-troubleshooting-log). Consolidating both into one
  shared `password.ts` module (`hashPassword()` / `verifyPassword()`) is the
  fix, and it's the kind of "single source of truth" detail worth calling out
  in a presentation.

### Public vs. admin-only, by endpoint

| Endpoint | Public? |
|---|---|
| `GET /api/projects`, `GET /api/skills` | ✅ Public |
| `POST/PUT/DELETE /api/projects`, `/api/skills` | 🔒 Admin only |
| `POST /api/contact` (send a message) | ✅ Public |
| `GET /api/contact`, `PATCH /api/contact/:id/read` | 🔒 Admin only |
| GraphQL `blogPosts`, `blogPost` (queries) | ✅ Public |
| GraphQL `createBlogPost`, `updateBlogPost`, `deleteBlogPost` (mutations) | 🔒 Admin only |
| `POST /api/auth/login`, `POST /api/auth/logout` | ✅ Public (that's the point) |
| `GET /api/auth/me` | 🔒 Requires a valid cookie (used to check "am I logged in") |

---

## 7. REST API Reference

Base URL: `http://localhost:4000/api`

### Auth

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/auth/login` | — | `{ email, password }` | `{ id, email, name }` + sets cookie |
| POST | `/auth/logout` | — | — | `{ message }` + clears cookie |
| GET | `/auth/me` | 🔒 | — | `{ id, email, name }` |

### Projects

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/projects` | — | — | `Project[]` |
| GET | `/projects/:id` | — | — | `Project` |
| POST | `/projects` | 🔒 | `{ title, description, imageUrl?, techStack?, githubUrl?, liveUrl?, order? }` | `Project` (201) |
| PUT | `/projects/:id` | 🔒 | any subset of the above | `Project` |
| DELETE | `/projects/:id` | 🔒 | — | 204 No Content |

### Skills

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/skills` | — | — | `Skill[]` |
| POST | `/skills` | 🔒 | `{ name, percentage, category?, order? }` | `Skill` (201) |
| PUT | `/skills/:id` | 🔒 | any subset | `Skill` |
| DELETE | `/skills/:id` | 🔒 | — | 204 No Content |

### Contact

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/contact` | — | `{ name, email, subject?, message }` | `{ message, contact }` (201) |
| GET | `/contact` | 🔒 | — | `ContactMessage[]` |
| PATCH | `/contact/:id/read` | 🔒 | — | `ContactMessage` |

---

## 8. GraphQL API Reference

Endpoint: `http://localhost:4000/graphql`

```graphql
type BlogPost {
  id: ID!
  title: String!
  slug: String!
  content: String!
  excerpt: String
  published: Boolean!
  date: String!
  createdAt: String!
  updatedAt: String!
}

type Query {
  blogPosts(published: Boolean): [BlogPost!]!   # public
  blogPost(id: ID, slug: String): BlogPost      # public
}

type Mutation {
  createBlogPost(input: CreateBlogPostInput!): BlogPost!   # 🔒 admin
  updateBlogPost(id: ID!, input: UpdateBlogPostInput!): BlogPost!  # 🔒 admin
  deleteBlogPost(id: ID!): Boolean!             # 🔒 admin
}
```

**Example — fetch published posts:**
```graphql
query {
  blogPosts(published: true) {
    id
    title
    excerpt
    date
  }
}
```

**Example — create a post (requires the admin cookie):**
```graphql
mutation {
  createBlogPost(input: { title: "New Post", content: "Hello world" }) {
    id
    slug
  }
}
```

Slugs are auto-generated from the title (and de-duplicated with a timestamp
suffix if a collision occurs) — see `slugify()` in
`backend/src/graphql/resolvers/blog.ts`.

---

## 9. Frontend Structure

| Page | Route | Rendered as | Data source |
|---|---|---|---|
| Homepage | `/` | Server component | REST (projects, skills) + GraphQL (published posts) |
| Admin login | `/admin/login` | Client component | `POST /api/auth/login` |
| Admin dashboard | `/admin` | Server component (auth check) | `GET /api/auth/me` |
| Manage projects | `/admin/projects` | Client component | REST CRUD |
| Manage blog | `/admin/blog` | Client component | GraphQL CRUD |
| View messages | `/admin/messages` | Client component | REST (read-only) |

All fetch logic is centralized in `frontend/src/lib/api.ts` — every component
imports typed functions from there rather than calling `fetch()` directly.
This is the single place to change if the backend URL or API shape changes.

---

## 10. Environment Variables

### Backend (`backend/.env`, based on `.env.example`)

| Variable | Purpose | Example |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | `postgresql://postgres:postgres@localhost:5432/portfolio_db?schema=public` |
| `PORT` | Backend server port | `4000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_URL` | Frontend origin, for CORS | `http://localhost:3000` |
| `JWT_SECRET` | Signs admin session tokens — **use a long random string** | — |
| `ADMIN_EMAIL` | Seeded admin login email | `admin@djabal.dev` |
| `ADMIN_PASSWORD` | Seeded admin login password — **change before seeding** | — |
| `CONTACT_EMAIL` | Reserved for future email-forwarding of contact messages | — |

### Frontend (`frontend/.env.local`, based on `.env.local.example`)

| Variable | Purpose | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend REST base URL | `http://localhost:4000` |
| `NEXT_PUBLIC_GRAPHQL_URL` | Backend GraphQL endpoint | `http://localhost:4000/graphql` |

---

## 11. Setup & Installation

```powershell
# 1. Start PostgreSQL
docker compose up -d

# 2. Backend
cd backend
npm install
copy .env.example .env      # then edit JWT_SECRET / ADMIN_PASSWORD
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev

# 3. Frontend (new terminal)
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Visit `http://localhost:3000` for the public site, `http://localhost:3000/admin/login`
to sign in as admin.

---

## 12. Deployment

| Piece | Suggested host | Notes |
|---|---|---|
| Frontend | Vercel | Native Next.js support; set `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_GRAPHQL_URL` to your deployed backend |
| Backend | Railway / Render | Set all backend env vars above as real secrets — never commit `.env` |
| Database | Railway / Supabase / Neon (managed Postgres) | Update `DATABASE_URL` accordingly; run `npx prisma migrate deploy` (not `migrate dev`) in production |

In production, also set `NODE_ENV=production` so the auth cookie is issued
with `secure: true; sameSite: "none"` (required for cross-site cookies over
HTTPS when frontend and backend are on different domains).

---

## 13. Troubleshooting Log

Real issues hit while building this project — kept here because they're
useful both as a reference and as presentation material (showing you
understand *why* something broke, not just that it now works).

| Symptom | Cause | Fix |
|---|---|---|
| `Cannot find module '@apollo/server/express4'` | Apollo Server 4 moved its Express integration to a separate package | Install `@as-integrations/express4`, import `expressMiddleware` from there instead |
| `Cannot find module '.../@prisma/client/runtime/library.js'` | `@prisma/client` is a stub until generated | Run `npx prisma generate` (also happens automatically as part of `npx prisma migrate dev`) |
| Login always fails with correct credentials | `seed.ts` hashed the admin password with `scrypt`, but `auth.controller.ts` verified with `bcrypt.compare()` — different hash formats never match | Consolidated both into one shared `backend/src/config/password.ts` (`hashPassword`/`verifyPassword`), both using `scrypt`, so there's one source of truth |
| `(prisma as any).admin` workaround in seed script | Symptom of `npx prisma generate` not having been re-run after adding the `Admin` model to `schema.prisma` | Run `prisma generate`/`migrate dev` after any schema change; the workaround can then be removed since the client actually has `.admin` |

---

## 14. Presentation Guide

Suggested live-demo flow:

1. **Show the public site** (`/`) — everything loads from the database, not
   hardcoded HTML. Open the Network tab briefly to show the REST/GraphQL calls.
2. **Try `/admin` in an incognito window** — show it redirects to
   `/admin/login`, proving it's actually protected server-side, not just a
   hidden link.
3. **Log in**, create a project live, switch to the public site, refresh — the
   new project appears immediately with no rebuild or redeploy.
4. **Create a blog post** — point out this goes through GraphQL, not REST;
   show the `/graphql` request in DevTools.
5. **Show the `portfolio_token` cookie** in DevTools → Application → Cookies —
   note it's marked `HttpOnly`, and try (and fail) to read it via
   `document.cookie` in the console. This is a concrete, visible security
   property that's easy to demonstrate live.
6. **Walk through `schema.prisma`** as the single source of truth for the data
   model, and `requireAuth.ts` / `graphql/context.ts` as the two enforcement
   points for "public read, admin write."

---

## 15. Roadmap

Ideas for extending this project further:

- Image upload (Cloudinary/S3) instead of typing an image path by hand.
- Tags/categories on blog posts (would introduce the project's first
  relational join).
- Pagination on the blog admin list.
- Rate-limiting on `/api/auth/login` and `/api/contact` to reduce abuse.
- Multiple admin accounts with roles, if this ever needs more than one editor.
