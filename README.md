# Collecta API

Collecta API is the backend for an offline-first field data collection application. Administrators create collections and publish versioned JSON form schemas; field agents complete those forms on mobile devices and synchronize submissions when a connection becomes available.

## Technical overview

- **Runtime:** Node.js 24 and TypeScript
- **Framework:** NestJS 11
- **Architecture:** CQRS with commands for writes, queries for reads, and events for side effects
- **Database:** PostgreSQL with TypeORM
- **Authentication:** Passport sessions for web clients and JWT bearer tokens for mobile clients
- **Session storage:** Redis
- **Validation:** `class-validator` and NestJS validation pipes
- **Logging:** Pino through `nestjs-pino`
- **Email:** Nodemailer through `@nestjs-modules/mailer`

TypeORM synchronization is disabled. Database schema changes must be applied through migrations.

## Domain model

| Entity              | Purpose                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `Collection`        | Defines a data collection form, its status, owner, and stable slug.                                   |
| `CollectionVersion` | Stores a numbered JSONB form schema for a collection.                                                 |
| `Submission`        | Stores an agent's JSONB responses, device identifier, client timestamp, and server receipt timestamp. |
| `User`              | Represents administrators and field agents.                                                           |
| `Role`              | Provides role-based access control for users.                                                         |

Collection statuses are `draft`, `active`, and `archived`. Slugs are normalized by a TypeORM subscriber. A submission is accepted only when its collection version belongs to the selected collection. The difference between `clientCreatedAt` and `receivedAt` makes offline synchronization delay measurable.

Frontend-safe representations of the entities are available in [`src/shared/interfaces/models.interface.ts`](src/shared/interfaces/models.interface.ts). Dates in these interfaces are ISO strings because that is how they are serialized over HTTP.

## API surface

There is currently no global route prefix.

| Route group            | Main operations                                                                     | Access                     |
| ---------------------- | ----------------------------------------------------------------------------------- | -------------------------- |
| `/auth`                | Sign up, web/mobile sign in, Google authentication, profile and password management | Mixed public/authenticated |
| `/users`               | User CRUD, CSV import/export, avatar upload                                         | Administrator              |
| `/roles`               | Role CRUD                                                                           | Administrator              |
| `/collections`         | Collection CRUD and filtering                                                       | Authenticated              |
| `/collection-versions` | Form schema version CRUD and filtering                                              | Authenticated              |
| `/submissions`         | Submission CRUD and filtering                                                       | Authenticated              |
| `/stats`               | Collection, publication, submission, agent, device, and synchronization metrics     | Administrator              |

Collection, version, and submission list endpoints accept pagination parameters such as `page` and `limit`, along with module-specific filters. List responses use the tuple shape `[items, total]`.

All routes are protected by the global authentication guard unless decorated as public. Administrative routes additionally use the role guard.

## Requirements

- Node.js 24+
- pnpm
- PostgreSQL
- Redis

SMTP and Google OAuth credentials are optional unless those features are used.

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

## Local development

Install dependencies, apply existing migrations, and start the development server:

```bash
pnpm install
pnpm db:up
pnpm start:dev
```

The API listens on `PORT`, defaulting to `3000` when it is not set.

Useful commands:

```bash
pnpm build       # Compile the NestJS application
pnpm lint        # Run ESLint with automatic fixes
pnpm format      # Format TypeScript source files
pnpm db:up       # Apply pending migrations
pnpm db:down     # Revert the latest migration
pnpm db:seed     # Seed default roles and development users
```

The seed creates or updates these accounts:

- `admin@admin.com` / `admin1234`
- `user@user.com` / `user1234`
- `agent1@collecta.com` / `agent1` through `agent10@collecta.com` / `agent10`

It also loads three French collections, two schema versions per collection, and 400 deterministic submissions. Running the seed again updates the same records rather than creating duplicates.

Do not use the seeded credentials in a production environment.

## Docker

The multi-stage `Dockerfile` provides `development` and `production` targets.

```bash
docker compose -f compose.dev.yml -p collecta-backend up
docker compose -f compose.dev.yml -p collecta-backend exec api `pnpm script`
```
