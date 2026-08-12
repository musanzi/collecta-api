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
    tests/
    index.ts
  queries/
    handlers/
    impl/
    tests/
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
JWT_AUTH_TOKEN_EXPIRERS_IN=1d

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

## Available scripts

```bash
pnpm start          # run Nest once
pnpm start:dev      # run Nest in watch mode
pnpm start:debug    # run Nest with the debugger in watch mode
pnpm build          # compile the application to dist/
pnpm start:prod     # run the compiled application
pnpm lint           # run ESLint and apply safe fixes
pnpm format         # format TypeScript source files
pnpm test           # run unit tests
pnpm test:watch     # run unit tests in watch mode
pnpm test:cov       # run tests with coverage
pnpm test:debug     # run Jest with the Node inspector
pnpm db:up          # apply existing migrations
pnpm db:down        # revert the last migration
pnpm db:seed        # seed local roles and users
```

TypeORM loads compiled entities and migrations from `dist`, so run `pnpm build` before database commands. Database synchronization is disabled. Migration files are not generated automatically.

## API foundation

The following authentication and administration routes form the existing API foundation while the Collecta domain modules are implemented. Protected routes require authentication; administration routes require the `admin` role.

### Authentication

- `POST /auth/signup` — public
- `POST /auth/signin` — public
- `GET /auth/signin/google` — public Google sign-in entry point
- `GET /auth/google/redirect` — public Google callback
- `POST /auth/signout`
- `GET /auth/me`
- `PATCH /auth/me/update`
- `PATCH /auth/password/update`
- `POST /auth/password/forgot` — public
- `POST /auth/password/reset` — public

### Users

- `POST /users` — admin
- `GET /users` — admin; supports `q`, `page`, and `limit`
- `POST /users/import/csv` — admin; multipart field `file`
- `GET /users/export/csv` — admin; supports `q`, `page`, and `limit`
- `POST /users/profile/avatar` — authenticated; multipart field `avatar`
- `GET /users/:email` — admin
- `PATCH /users/:id` — admin
- `DELETE /users/:id` — admin

### Roles and statistics

- `POST /roles` — admin
- `GET /roles` — admin; supports `q`, `page`, and `limit`
- `GET /roles/:id` — admin
- `PATCH /roles/:id` — admin
- `DELETE /roles/:id` — admin
- `GET /stats` — admin; returns current user and role totals

## Non-functional requirements

- Remain usable on entry-level Android devices and poor networks.
- Encrypt sensitive mobile data at rest and require HTTPS in transit.
- Capture explicit beneficiary consent and define a retention policy.
- Preserve collection capability during backend outages.
- Paginate and index server-side data from the beginning.
- Audit who created or changed data, what changed, and when.
- Back up PostgreSQL regularly and test restoration procedures.
- Keep payloads compact and treat attachments separately from structured data.

## Delivery roadmap

1. Validate assumptions, volumes, offline duration, mobile technology, languages, and the API contract.
2. Design the data model, generic criteria model, versioning, synchronization protocol, and conflict policy.
3. Implement the NestJS API and administration application while mobile development proceeds in parallel.
4. Integrate and test synchronization under slow, intermittent, duplicated, and reordered requests.
5. Run a limited field pilot, adjust collection ergonomics and criteria, then deploy iteratively.

The offline synchronization protocol is the highest-risk part of the project and should be designed and tested before the broader feature set is treated as stable.

## Open product decisions

- How long can an agent typically remain offline: hours, days, or weeks?
- Is French sufficient for the first release, or must multilingual support ship in the MVP?
- What are the expected numbers of agents, beneficiaries, submissions, and attachments?
- Which conflict classes can be resolved automatically, and which always require supervisor review?
- Which AI provider or self-hosted model will perform assisted review, at what cost and latency?
- What consent, retention, deletion, and legal requirements apply in the DRC and partner jurisdictions?
