# navike21-web

Public website and content manager of [navike21.com](https://navike21.com), built as a single Next.js app deployed on Vercel.

## Stack

- Node.js 26 LTS, pnpm 12, TypeScript 7
- Next.js 16 (App Router), React 19, Tailwind CSS 4 with the Figma design tokens
- Oxlint (type-aware) and Oxfmt
- Vitest, Testing Library and happy-dom
- Lefthook and commitlint (Conventional Commits)

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Environments

Production data never leaves production: each environment has its own Neon
database, its own Vercel Blob store and its own Google Analytics property.
Production files are never copied to QA or development.

| Environment | Vercel      | Neon database          | Blob store                 | Google Analytics |
| ----------- | ----------- | ---------------------- | -------------------------- | ---------------- |
| Production  | Production  | `neon-amethyst-bridge` | `navike21-blob`            | navike21         |
| QA          | Preview     | `navike21-qa`          | `navike21-blob-qa`         | navike21 QA      |
| Development | Development | `navike21-desarrollo`  | `navike21-blob-desarrollo` | none             |

Each Blob store is public, in `iad1`, and connected with a read-write token
(`BLOB_READ_WRITE_TOKEN`), which browser uploads need. The three stores share
the Hobby quota (1 GB and 2,000 advanced operations a month); going over it
turns Blob off for 30 days in every environment, production included, so keep
QA uploads small.

### Status screens

An administrator picks what the public site shows in the gestor, under
Ajustes → Estado del sitio: `live`, `coming_soon` (the countdown) or
`maintenance` (503, with an optional return time). Each environment keeps its
own status in its own database, with a history of who changed it. The proxy
caches the status for 30 seconds and refreshes it in the background.

`SITE_MODE` (and `SITE_MAINTENANCE_UNTIL`) is the fallback: it decides while
nobody has saved a status in that environment, or when the database does not
answer. While a status screen is up, every public address leads to it except
the privacy policy and `/presentacion`; the gestor always works.

In QA and development, the gestor's switch «Ver la web sin pantalla de
estado» sets a cookie that shows the site as if it were `live`, in that
browser only. Production ignores the cookie and never shows the switch.

### Site settings

Ajustes in the gestor (administrators only) also keeps the contact details,
opening hours, social links and default SEO: title, description and the image
seen when a link is shared. Public pages read them on every request. Until
someone saves them in an environment, or when the database does not answer,
the site uses the defaults in `src/modules/settings/domain/siteSettings.ts`.
«Avisos de mensajes nuevos a» comes before `CONTACT_INBOX_EMAIL`. The privacy
policy keeps its own email, since it is a legal text.

QA is the preview deployment Vercel builds for every pull request. `release`
is only a git branch name, not an environment.

## Database and first administrator

1. Link the project and pull the development variables:
   `vercel link` and `vercel env pull .env.local`. `DATABASE_URL` then points
   to `navike21-desarrollo`, never to production.
2. Fill `SESSION_SECRET` (`openssl rand -base64 48`) and the SMTP variables if
   the pull left them empty.
3. Apply the migrations: `pnpm db:migrate`.
4. Create the first administrator: `pnpm admin:create "Full Name" you@navike21.com` (asks for the password).

After a schema change, `pnpm db:generate` writes a new migration to `drizzle/`.
Apply it to each database in order: development, QA, then production when the
change ships.

## Scripts

| Script           | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Start the dev server                        |
| `pnpm build`     | Production build                            |
| `pnpm typecheck` | Generate route types and run `tsc`          |
| `pnpm lint`      | Oxlint with type-aware rules                |
| `pnpm format`    | Format with Oxfmt (`format:check` in CI)    |
| `pnpm test`      | Run tests (`test:coverage` for LCOV)        |
| `pnpm knip`      | Find unused files, exports and dependencies |
| `pnpm validate`  | Everything above except the build           |

## Structure

```
src/
  app/        routes only: (site)/ public website, admin/ content manager
  modules/    business modules, see src/modules/README.md
  shared/     domain (Result), infrastructure (config), ui, styles
```

## Git workflow

- `main` is production and `develop` is integration. Feature branches start from `develop`.
- Pull requests target `develop` and are squash merged.
- Commits follow Conventional Commits, checked by commitlint on `commit-msg`.

## CI

- `ci.yml`: typecheck, lint, format, knip, tests with coverage and build, then SonarCloud.
- `deploy.yml`: Vercel preview for pull requests to `develop` and pushes to `develop`; production on `main`.
