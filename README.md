# MMD Construction — Website, Admin Portal & Customer Portal

Production website for MMD Construction (ICI general contractor, GTA). Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Motion, MongoDB Atlas + Mongoose.

## What's included

| Area | Routes |
|---|---|
| Public site | `/`, `/about`, `/services` (`#general-contracting`, `#project-management`, `#design-build`), `/contact`, `/privacy-policy`, `/terms` |
| Admin Portal | `/admin/login`, `/admin`, `/admin/pages`, `/admin/services`, `/admin/projects`, `/admin/media`, `/admin/inquiries`, `/admin/customers`, `/admin/customer-projects`, `/admin/documents`, `/admin/messages`, `/admin/settings`, `/admin/profile` |
| Customer Portal | `/portal/login`, `/portal`, `/portal/projects`, `/portal/projects/[id]`, `/portal/documents`, `/portal/messages`, `/portal/profile`, `/portal/reset-password` |

## Setup

```bash
npm install
cp .env.example .env.local      # then fill in values
npm run seed                    # idempotent: company info, page content, 3 services, unpublished demo projects
npm run create-admin -- --email you@mmdconstruction.ca --name "Full Name"   # prompts for a password (min 12 chars)
npm run dev
```

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `SESSION_SECRET` | Yes | 32+ random characters (`openssl rand -hex 32`) |
| `APP_URL` | Yes | Public URL, e.g. `https://www.mmdconstruction.ca` (used for canonical URLs, sitemap, email links) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | No | Enables email (inquiry alerts, invitations, password resets, message alerts) |
| `ADMIN_NOTIFICATION_EMAIL` | No | Receives new-inquiry and customer-message alerts |

Without SMTP, everything still works: inquiries save to the database, and customer invitation/reset links are shown to the admin to share securely.

## Commands

```bash
npm run dev          # development
npm run build        # production build
npm run start        # run production build
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run seed         # seed database (safe to re-run; never overwrites)
npm run create-admin # create first admin / reset an admin password (--reset)
```

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add the environment variables above (Production + Preview).
3. In MongoDB Atlas, allow Vercel's network access (or `0.0.0.0/0` with a strong DB user password).
4. Deploy, then run `npm run seed` and `npm run create-admin` once against the production database (locally with the production `MONGODB_URI`).

## Architecture notes

- **Content management:** pages use structured fields (`src/config/page-fields.ts`), not raw HTML. The admin can edit text, images, section visibility, homepage section order, and SEO.
- **Caching:** public content is read through `'use cache'` functions tagged per content type (`src/lib/content.ts`). Admin saves invalidate only the affected tag/path (`src/lib/cache.ts`). Dashboards and private data are never cached (`Cache-Control: private, no-store`).
- **Public images:** uploaded via `LocalImageField` → `POST /api/upload` → stored in MongoDB (`StoredUpload`) → served from `/api/uploads/<folder>/<file>` with immutable caching. Large images are compressed in the browser to stay under Vercel's request limit. Replaced images are deleted only after the record saves and nothing else references them.
- **Private files:** project photos and documents (up to 25 MB) upload in 3 MB chunks to MongoDB and are only served through `/api/private-files/[id]` after session and project-membership checks.
- **Security:** bcrypt hashing, HTTP-only `SameSite=Lax` session cookies (hashed tokens in DB), server-side role and project authorization on every API, CSRF (origin check + custom header), MongoDB-backed rate limiting, Zod validation, file signature checks, audit log, honeypot + timing spam protection, single-use expiring invite/reset tokens. Admin and portal routes are `noindex`.

## Before launch (client items)

- [ ] **Upload the original logo** in Admin → Settings → Branding. A clearly marked placeholder is in use until then (`public/images/brand/logo-placeholder*.svg`). Regenerate `src/app/icon.svg` from the original MMD symbol.
- [ ] **Replace stock imagery** with real project photos. Demo portfolio records are seeded **unpublished** and labelled "Sample"; the homepage shows labelled sample cards until a real project is published.
- [ ] **Review the Privacy Policy and Terms** (Admin → Settings → Policies), then tick "reviewed" to remove the draft notice.
- [ ] Confirm whether Mike Fedrigoni's direct contact details may be shown publicly (hidden by default).
- [ ] Add social media links if desired (icons only appear when links are set).
