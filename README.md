# Job Crawler & Aggregation API

A backend-focused starter that ingests jobs from permitted RSS/Atom feeds, normalizes records, prevents duplicate inserts, stores data in PostgreSQL, and exposes searchable REST endpoints. Redis + BullMQ run background and recurring crawls.

## Architecture

`RSS/Atom feeds -> BullMQ worker -> normalize + hash -> PostgreSQL -> Express REST API`

## Requirements

- Node.js 22+
- Docker Desktop (recommended), or PostgreSQL 16 and Redis 7 installed locally

## Run locally

1. Copy `.env.example` to `.env`.
2. Start infrastructure: `docker compose up -d postgres redis`
3. Install dependencies: `npm install`
4. Generate Prisma client: `npm run db:generate`
5. Create tables: `npm run db:migrate`
6. Start API in terminal 1: `npm run dev`
7. Start worker in terminal 2: `npm run dev:worker`

API: `http://localhost:4000`

Alternatively run the full stack with `docker compose up --build` after creating `.env`. The compose API service applies migrations on startup.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/v1/jobs` | Search and paginate jobs |
| GET | `/api/v1/jobs/:id` | Get one job |
| POST | `/api/v1/admin/crawl` | Queue a crawl now |
| GET | `/api/v1/admin/crawl-runs` | View crawl history |

Search example:
`GET /api/v1/jobs?q=python&location=remote&page=1&limit=20&sort=newest`

Admin calls require `x-api-key: <API_KEY>` when `API_KEY` is configured.

Trigger crawl:
```bash
curl -X POST http://localhost:4000/api/v1/admin/crawl \
  -H "x-api-key: replace-with-a-long-random-secret"
```

## Add sources

Set `JOB_FEEDS` to comma-separated RSS/Atom URLs that you are authorized to access. The included example feed is a starting point; verify its current feed terms and availability before use. Do not bypass logins, paywalls, CAPTCHAs, robots restrictions, or a site's terms. Prefer official APIs, RSS feeds, or licensed datasets. Add a source-specific adapter if a feed exposes company/location fields differently.

## Data model and duplicate handling

- `Job.url` is unique.
- `Job.contentHash` is unique and based on normalized title, company, and URL.
- A database unique constraint is the final defense against concurrent duplicate ingestion.
- `CrawlRun` records counts, status, timing, and failure details.

## Production hardening checklist

- Use managed PostgreSQL and Redis with TLS, backups, and private networking.
- Set a strong `API_KEY`; replace it with user authentication / role-based authorization for a public product.
- Add per-source rate limits, request timeouts, allowlists, and source-specific compliance checks.
- Add structured logs, metrics, tracing, alerting, and dead-letter handling.
- Add migrations to CI/CD and automated integration tests against disposable services.
- Add relevance ranking, saved searches, alerts, and source attribution before exposing to end users.
- Deploy API and worker as separate services; configure secrets in the hosting provider, not in Git.

## Project structure

```text
src/
  app.ts                 Express app and middleware
  server.ts              HTTP server lifecycle
  worker.ts              BullMQ background worker
  queue.ts               Redis queue
  routes/                Jobs and admin endpoints
  services/              Feed ingestion and normalization
  middleware/             API key protection
  lib/                    Hash utilities
prisma/schema.prisma      PostgreSQL schema
tests/                    Unit tests
```

## Useful commands

```bash
npm test
npm run build
npm run db:migrate
```

This is a deployable starter project, not a hosted/live deployment. Configure a compliant source and hosting environment before presenting it as production-live.
