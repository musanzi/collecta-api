# Collecta API

Collecta is an offline-first field data collection platform for environments with weak, intermittent, or unavailable connectivity. Field agents collect beneficiary data on mobile devices, continue working without a network, and synchronize safely when connectivity returns. Based on the collected data, Collecta suggests active calls for projects or programs for which a beneficiary may be eligible.

This repository is the Collecta backend API. It is the server-side source of truth for project calls, configurable forms, beneficiary submissions, synchronization, eligibility evaluations, human review, AI-assisted analysis, audit history, users, and reporting.

## Product capabilities

Collecta provides:

- Configurable data-collection forms driven by versioned JSON schemas.
- Automatic local drafts and validation on the mobile application.
- Offline-safe, incremental, bidirectional synchronization.
- Idempotent submission uploads, duplicate detection, and explicit conflict handling.
- Project calls with structured and versioned eligibility criteria.
- Explainable eligibility scoring and ranked project suggestions.
- Submission correction, review, approval, rejection, and complete audit history.
- Asynchronous AI-assisted quality and risk analysis with human decisions.
- User, role, territory, and agent-assignment management.
- Collection dashboards, maps, filters, reports, and data exports.
- Secure authentication designed for field agents who may remain offline for several days.

## MVP scope

The Collecta MVP consists of three clients/services:

1. A mobile application for offline field collection, local drafts, validation, suggestions, and a visible synchronization queue.
2. This NestJS API for authentication, configuration, submissions, synchronization, eligibility evaluation, review workflows, and audit records.
3. An Angular administration application for form and project configuration, user management, dashboards, submission review, exports, and maps.

The mobile application is maintained separately and consumes this API over HTTP. PostgreSQL is the server-side source of truth; the mobile application owns its encrypted local database and synchronization queue.

Real-time push notifications and local-language translations are outside the initial MVP. The architecture should nevertheless remain ready for internationalization.

## Users and responsibilities

| Role                        | Primary client | Responsibilities                                                                                                    |
| --------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Field agent                 | Mobile         | Capture beneficiary data offline, complete forms, inspect suggestions, and synchronize records.                     |
| Supervisor / coordinator    | Web            | Monitor collection progress, review AI-assisted findings, validate records, or return them to agents with comments. |
| Administrator               | Web            | Manage users and roles, publish project calls, configure forms, and define eligibility criteria.                    |
| Funder / partner (optional) | Web or export  | View read-only aggregate reports and impact statistics.                                                             |

Field agents are the primary and most frequent users. Mobile performance, resilient offline behavior, and fast data entry take priority over administration-interface convenience.

## Core domain workflows

### Offline collection and synchronization

- Forms are represented by versioned JSON schemas so a new project call does not require a mobile release.
- Supported field types should include text, number, date, single or multiple choice, checkbox, geolocation, photo, and optionally signature.
- Mobile drafts are saved automatically and validated locally before entering the synchronization queue.
- Records use client-generated UUIDs and timestamps to support multiple offline creations safely.
- Push operations are idempotent. Retrying a partially failed synchronization must not create duplicates.
- Synchronization is incremental and transfers deltas instead of complete datasets where practical.
- Exact and likely duplicate beneficiaries are flagged for review or merge; they are not silently duplicated.
- Concurrent edits produce an auditable conflict for supervisor review rather than silently applying last-write-wins.
- Structured data synchronizes before large attachments, which may be deferred on slow or expensive networks.
- The mobile client exposes clear states such as local draft, pending, synchronized, conflict, and error.

### Project eligibility suggestions

A project call has a name, description, validity period, status (`draft`, `published`, `closed`, or `archived`), a form schema, and structured eligibility criteria.

Criteria are typed—numeric, categorical, geographic, boolean, or date-based—and use explicit operators such as equality, threshold, list membership, or geographic radius. When a submission is completed, the rule engine evaluates all active project calls and returns ranked matches.

Every result must be explainable: the response records matched and unmatched criteria, not only a score. The evaluation also records the exact criteria version used so later rule changes do not alter the meaning of an offline evaluation.

### Assisted submission review

After synchronization, the server queues a non-blocking analysis that may check field consistency, implausible values, semantic duplicates, and other quality or risk signals. The result includes explanations and the model/prompt version used.

AI output is advisory. It must never approve, reject, or return a beneficiary record automatically. A supervisor makes the final decision, and that action is recorded in the audit history.

## Technical direction

| Concern                  | Direction                                                                   |
| ------------------------ | --------------------------------------------------------------------------- |
| API                      | NestJS with REST/OpenAPI contracts                                          |
| Application architecture | CQRS with commands, queries, and domain events                              |
| Server persistence       | PostgreSQL and TypeORM                                                      |
| Mobile persistence       | Encrypted SQLite or an equivalent offline database, owned by the mobile app |
| Authentication           | Access and refresh tokens suitable for multi-day offline sessions           |
| Background work          | Asynchronous jobs for AI review and other non-blocking processing           |
| Deployment               | Docker Compose behind HTTPS/Caddy on the existing VPS                       |
| Admin client             | Angular with Angular Material                                               |

The API is maintained as a standalone NestJS service. A strict OpenAPI contract and generated DTOs provide the integration boundary for the separately maintained mobile and administration applications.

## Module conventions

New Collecta features follow CQRS and use barrel exports. A module should use this layout as applicable:

```text
src/modules/<feature>/
  commands/
    handlers/
    impl/
    index.ts
  queries/
    handlers/
    impl/
    index.ts
  events/
  controllers/
  dto/
  entities/
  helpers/
  interfaces/
  <feature>.module.ts
```

Queries handle reads whenever possible. Commands handle state changes, and events handle resulting side effects. Reusable types belong in `interfaces`; do not define them directly in controllers, commands, queries, or events. Each folder exposes its public API through `index.ts` barrel files.

Domain modules include project calls, form schemas, eligibility criteria, submissions, synchronization, reviews, AI analyses, audit history, reporting, users, and roles.

## Requirements

- Node.js 24+
- pnpm
- PostgreSQL
- Redis
- Docker and Docker Compose (optional)

## Local setup

Install dependencies and create an environment file:

```bash
pnpm install
cp .env.example .env
```

For an API running directly on the host, configure PostgreSQL and Redis with host addresses:

```env
PORT=8000
REDIS_URL=redis://localhost:6379

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=collecta
DB_PASSWORD=change-me
DB_NAME=collecta

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=
MAIL_PASSWORD=

SESSION_SECRET=replace-with-a-long-random-value
SESSION_MAX_AGE=86400000

JWT_SECRET=replace-with-a-long-random-value
JWT_TOKEN_EXPIRES_IN=1d
JWT_AUTH_SECRET=replace-with-a-different-long-random-value
JWT_AUTH_TOKEN_EXPIRES_IN=30d

GOOGLE_CLIENT_ID=
GOOGLE_SECRET=
GOOGLE_REDIRECT_URI=
FRONTEND_URI=
```

Build, apply the existing database migrations, optionally seed development accounts, and start the API:

```bash
pnpm build
pnpm db:up
pnpm db:seed
pnpm start:dev
```

The API listens on `PORT`, or port `3000` when it is not set.

Development seed accounts:

- `admin@admin.com` / `admin1234`
- `user@user.com` / `user1234`

The seed script refuses to run when `NODE_ENV=production`.

## Docker setup

For Docker Compose, use service names instead of host addresses in `.env`:

```env
DB_HOST=db
REDIS_URL=redis://redis:6379
```

Start the development stack:

```bash
docker compose -f compose.dev.yml -p collecta-backend up --build
```

The stack contains the API, PostgreSQL, Redis, and Adminer. The API is available at `http://localhost:$PORT`; Adminer is available at `http://localhost:8080`.

Apply existing migrations and seed data inside the development container:

```bash
docker compose -f compose.dev.yml -p collecta-backend exec api pnpm build
docker compose -f compose.dev.yml -p collecta-backend exec api pnpm db:up
docker compose -f compose.dev.yml -p collecta-backend exec api pnpm db:seed
```

Start the production-style stack with:

```bash
docker compose -f compose.prod.yml -p collecta-backend up --build
```
