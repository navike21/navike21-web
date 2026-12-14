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

## Database and first administrator

1. Create a Neon database (Vercel → Storage → Neon) and copy `DATABASE_URL` into `.env.local`.
2. Fill `SESSION_SECRET` (`openssl rand -base64 48`) and the SMTP variables.
3. Apply the migrations: `pnpm db:migrate`.
4. Create the first administrator: `pnpm admin:create "Full Name" you@navike21.com` (asks for the password).

After a schema change, `pnpm db:generate` writes a new migration to `drizzle/`.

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
