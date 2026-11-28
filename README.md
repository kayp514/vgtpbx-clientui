# vgtpbx

A multi-tenant cloud PBX sold as SaaS. Every customer is a separate domain on **one shared FreeSWITCH** instance, with their data in **one shared PostgreSQL database**, where every PBX row belongs to a `pbx_domains` row. Identity lives in **Firebase Identity Platform**, with **one Firebase tenant per customer**. Customers sign in once on a shared auth app and land on their own organization at `<org>.app.ternsecure.com`.

The design is in the spike: [Auth redirect path, org, Prisma](https://lifesprintcare.atlassian.net/wiki/spaces/ICII/pages/16941058).

> The GitHub repo is still named `vgtpbx-clientui`. Renaming it to `vgtpbx` is [VGT-43](https://lifesprintcare.atlassian.net/browse/VGT-43).

## Layout

```text
vgtpbx/
├── apps/
│   ├── vgtpbx-clientui/   customer app: <org>.app.ternsecure.com, FreeSWITCH config routes
│   └── auth/              auth app: auth.app.ternsecure.com, no database access
├── packages/
│   └── db/                @vgtpbx/db: Prisma schema, migrations, seed, client
├── turbo.json
└── pnpm-workspace.yaml    apps/*, packages/*
```

| Folder | Package | README |
| --- | --- | --- |
| `apps/vgtpbx-clientui` | `@vgtpbx/clientui` | [Customer app](apps/vgtpbx-clientui/README.md) |
| `apps/auth` | `auth` | [Auth app](apps/auth/README.md) |
| `packages/db` | `@vgtpbx/db` | [Database package](packages/db/README.md) |

## How the apps fit together

1. A user opens `https://acme.app.ternsecure.com/extensions` without a session.
2. The customer app's proxy redirects to `https://auth.app.ternsecure.com/sign-in?redirect_url=<that URL>&org_id=<acme's Firebase tenant ID>`.
3. The auth app signs the user in against that tenant. `/api/auth` sets the session cookie on `.app.ternsecure.com`.
4. The auth app redirects to `redirect_url`. The browser sends the cookie to `acme.app.ternsecure.com`.
5. The customer app's proxy verifies the cookie and checks that the user is a member or guest of the org. Server pages and actions check again.

Several steps are not built yet. Some wait on TernSecure SDK changes (redirect allow-list, cookie domain, per-request tenant). The others wait on the host-based access check (VGT-14, VGT-16, VGT-55). See spike sections 5.2 to 5.5.

## Prerequisites

- **Node 20.** `engines.node` is `^20`.
- **pnpm 10.** `packageManager` pins `pnpm@10.10.0`. Run `corepack enable` to get the pinned version.
- **PostgreSQL** for the PBX database.
- **A Firebase project with Identity Platform** (multi-tenancy enabled) and a service account for the Admin SDK.

## Install and run

```bash
pnpm install
pnpm db:generate   # generate the Prisma client into packages/db/generated
pnpm dev           # start every app
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | `turbo dev`: both apps at once |
| `pnpm build` | `turbo build` |
| `pnpm lint` | `turbo lint` |
| `pnpm typecheck` | `turbo typecheck` |
| `pnpm db:generate` | `turbo db:generate`: Prisma client |

To run a single app, filter by package name:

```bash
pnpm --filter @vgtpbx/clientui dev   # customer app, http://localhost:3000
pnpm --filter auth dev               # auth app, http://localhost:5001
```

## Database

The schema, migrations and seed live in [`packages/db/prisma`](packages/db/README.md):

```bash
pnpm --filter @vgtpbx/db db:migrate   # prisma migrate dev
pnpm --filter @vgtpbx/db db:seed      # seed roles, default domain, switch defaults
```

Only the customer app connects to the database. The auth app has no database access.

## Environment

Every app and package has its own `.env`, copied from its `.env.example`. `.env` files are git-ignored. Never put secrets in a README or an example file.

| Where | Needs |
| --- | --- |
| `apps/vgtpbx-clientui/.env` | Database URL, Firebase Admin, Firebase client config, sign-in URLs, root domain, switch services |
| `apps/auth/.env` | Firebase Admin, Firebase client config, its own sign-in URLs, root domain. No database URL. |
| `packages/db/.env` | `DATABASE_URL` for the Prisma CLI (`db:migrate`, `db:seed`) |

Each app's README lists its variables.

## Local subdomains

In development the apps run on `localhost:3000` (customer) and `localhost:5001` (auth), and the org comes from the `/[slug]` path. Running them behind org subdomains with HTTPS, so the shared session cookie can be tested, is [VGT-20](https://lifesprintcare.atlassian.net/browse/VGT-20).

## Turborepo

`turbo.json` defines the tasks `build`, `dev`, `lint`, `typecheck` and `db:generate`:

- `build` and `typecheck` depend on `^db:generate`, so the Prisma client in `@vgtpbx/db` is generated before any app that uses it is built or type-checked.
- `db:generate` is cached on `prisma/schema.prisma` and `prisma.config.ts`.
- `dev` is persistent and never cached.

## Planned, not created yet

No empty packages are created for these:

- `apps/admin`: platform admin app (switch-wide settings, staff access).
- `apps/esl-server`: FreeSWITCH event socket service.
- `infra/`: switch deployment as code. It stays outside the pnpm workspace unless it is TypeScript.
- A mobile app, which will use the `@vgtpbx/db` types.

## Conventions

- **Jira:** project [VGT](https://lifesprintcare.atlassian.net/browse/VGT).
- **Branches:** `feature/VGT-<n>-short-description`.
- **Commits:** start with the story key, for example `VGT-46 extract Prisma into packages/db`.
