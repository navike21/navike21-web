# Modules

Each folder here is one business capability of navike21.com (screaming architecture).
Inside each module the code follows light clean-architecture layers.

```
src/modules/<module>/
  domain/          entities, rules, errors and ports (pure TypeScript)
  application/     use cases: receive ports as parameters, return a Result
  infrastructure/  adapters: Drizzle repositories, Nodemailer, Vercel Blob
  presentation/    Server Actions, components, hooks and Zod form schemas
  composition.ts   wires adapters into use cases (no DI container)
  index.ts         the only file other modules and src/app may import
```

## Rules

- Dependencies point inward: presentation → application → domain ← infrastructure.
- `domain` never imports Next.js, React, Zod or Drizzle (enforced by Oxlint).
- `domain`, `application` and `infrastructure` start with `import 'server-only'`.
- Writes always go through a use case. Public pages read through simple module queries.
- Never import another module's internal files, only its `index.ts` (enforced by Oxlint).
- `src/app` only holds routes; it imports from `@modules/<module>` and `@shared/*`.

## Planned modules

| Module         | Covers                                               |
| -------------- | ---------------------------------------------------- |
| `auth`         | Login, sessions, password recovery, login attempts   |
| `users`        | Admin and editor accounts, roles, invitations        |
| `projects`     | Projects and case study sections                     |
| `media`        | Image library on Vercel Blob                         |
| `services`     | The four services and their detail pages             |
| `site-content` | Editable texts of each public page                   |
| `clients`      | Client logos                                         |
| `testimonials` | Testimonials                                         |
| `contact`      | Contact form, inbox and SMTP notifications           |
| `subscribers`  | Newsletter subscribers and export                    |
| `settings`     | Contact data, schedule, social links and default SEO |
