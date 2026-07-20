# Aster Academy Learning Portal

A production-oriented learning management platform for Aster Academy. It
combines familiar classroom workflows with **The Aster Learning Sky**: courses
are constellations, units are star clusters, and completed work illuminates a
student’s progress without rankings or public comparison.

The repository contains a multi-role Next.js application, a normalized
Supabase/PostgreSQL schema, row-level security policies, private storage rules,
development seed data, unit tests, browser tests, and deployment guidance.

## Current implementation

- Secure email/password login, recovery, invitation, and session-error screens
- Student dashboard, course constellations, coursework, assignment submission,
  calendar, notifications, search, grades, and preferences
- Instructor dashboard, review queue, rubric/grade return action, gradebook,
  and course creation action
- Administrator overview, user management, branding, and immutable audit log
- Server actions validated with Zod and protected by centralized permissions
- Supabase RPCs for atomic submission versioning and grading/return workflows
- Server-time late status, immutable submission events, and released-grade
  separation
- Private course-file bucket with organization-scoped storage policies
- Responsive desktop, tablet, and mobile layouts; keyboard focus; text
  equivalents for constellation graphics; reduced-motion support

The interface includes a development preview because hosted Supabase
credentials are intentionally not committed. When Supabase is configured,
protected actions use the real database and authorization policies.

## Architecture

```text
Browser
  │
  ├─ Next.js server components ── authorized reads ──┐
  ├─ Server actions / route handlers ─ mutations ────┤
  │                                                  ▼
  └─ Supabase Auth session ────────────────── PostgreSQL + RLS
                                                     │
                                                     ├─ immutable events/audit
                                                     └─ private Storage bucket
```

Authorization is defense in depth:

1. Supabase Auth establishes identity.
2. Server-side helpers verify the user role and requested permission.
3. Course membership and organization checks scope each operation.
4. PostgreSQL RLS repeats the authorization at the data boundary.
5. Security-definer RPCs perform sensitive multi-table transitions atomically.

The browser never receives the Supabase service-role key and cannot promote its
own role through a modified request. A database trigger blocks role and
organization changes unless the active actor is an administrator in the same
organization.

## Database migration

The migration at
`supabase/migrations/202607200001_initial_aster_academy.sql` creates:

- organizations and organization branding
- profiles, constrained roles, and user preferences
- courses, memberships, hashed invitations, units, and materials
- assignments, attachments, overrides, rubrics, and rubric scoring
- logical submissions, immutable versions, attachments, and events
- draft/released grades and private comments
- announcements, notifications, and immutable audit events
- indexes for membership, coursework, review queues, notifications, and audits
- authorization helper functions and atomic submit/return RPCs
- RLS policies for every application table
- a private, restricted `course-files` storage bucket

Educational records use restrictive foreign keys and archival states rather
than unsafe cascading deletion.

## Local setup

Prerequisites:

- Node.js 22 or newer
- Docker Desktop
- Supabase CLI (installed as a development dependency)

Run:

```bash
npm install
npx supabase start
npx supabase db reset
npx supabase status
```

Copy `.env.example` to `.env.local`. Replace the URL and anon key with the
values printed by `supabase status`. Keep the service-role key server-only.

Then start the portal:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Development accounts

These fictional accounts exist only after `supabase db reset`. They all use:

`AsterDemo!2026`

| Role | Email |
|---|---|
| Administrator | `admin@aster-academy.example.test` |
| Instructor | `nova.fields@aster-academy.example.test` |
| Instructor | `lila.quill@aster-academy.example.test` |
| Student | `maya.rivera@aster-academy.example.test` |
| Student | `theo.brooks@aster-academy.example.test` |
| Student | `nia.patel@aster-academy.example.test` |
| Student | `jordan.lee@aster-academy.example.test` |

Never use these credentials or the seed script in production.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs type checking, linting, unit tests, and the production
build. GitHub Actions runs the browser suite separately.

Unit coverage includes date/late calculations, role permissions, grades,
submission transitions, files, notifications, and constellation progress.
Browser coverage exercises the student dashboard, instructor review and
gradebook, administrator audit surface, and privacy-conscious recovery copy.

## Supabase production setup

1. Create a dedicated production Supabase project.
2. Link the CLI:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   ```

3. Review the pending SQL, then apply it:

   ```bash
   npx supabase db push --dry-run
   npx supabase db push
   ```

4. Do **not** run `supabase/seed.sql` in production.
5. In Supabase Auth, disable public sign-up and configure:
   - site URL: `https://learn.asteracademy.xyz`
   - redirect URL: `https://learn.asteracademy.xyz/auth/callback`
6. Set production environment variables on the host:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` only if a reviewed administrative endpoint
     requires it
   - `NEXT_PUBLIC_APP_URL=https://learn.asteracademy.xyz`
   - `NEXT_PUBLIC_DEMO_MODE=false`
7. Create the initial administrator through a controlled provisioning process,
   then verify the matching `profiles` row.
8. Exercise the unauthorized-access tests with separate student, instructor,
   and administrator sessions before accepting real student data.

## Private file handling

Files belong in the `course-files` private bucket. Paths follow:

```text
organizations/{organizationId}/courses/{courseId}/assignments/{assignmentId}/instructions/{uuid}
organizations/{organizationId}/courses/{courseId}/submissions/{studentId}/{submissionId}/{version}/{uuid}
```

Store display filenames separately from randomized object paths. Validate the
allowlist, byte limit, and file signature server-side before issuing a signed,
short-lived URL. Do not render uploaded HTML or scripts. The schema leaves a
checksum field and event hooks for a future malware-scanning service.

## Official branding asset

The official logo could not be retrieved because `asteracademy.xyz` returned
`ERR_SSL_VERSION_OR_CIPHER_MISMATCH` on 2026-07-19. No replacement logo was
invented.

Place the original SVG at:

```text
public/branding/aster-academy-logo.svg
```

Then set:

```bash
NEXT_PUBLIC_BRAND_LOGO_PATH=/branding/aster-academy-logo.svg
```

If only PNG is available, use the highest-quality transparent original at
`public/branding/aster-academy-logo.png`. Do not edit its artwork, proportions,
or colors. Add the same official file to transactional email and print
templates when those delivery adapters are enabled.

## Deployment

Build with:

```bash
npm ci
npm run check
```

Deploy the generated application through the configured host, set the production
environment variables there, and confirm the Supabase redirect URL exactly
matches the deployed origin. Never place secrets in `.openai/hosting.json`.

### `learn.asteracademy.xyz`

After the hosting provider supplies its target:

1. Create a DNS `CNAME` record named `learn` pointing to the provider hostname.
2. Do not proxy the record until the provider has issued and verified TLS,
   unless the provider explicitly requires proxying.
3. Add `learn.asteracademy.xyz` as a custom domain in the hosting provider.
4. Wait for certificate status to become active.
5. Update Supabase Auth site/redirect URLs.
6. Add a prominent “Learning Portal” link on `asteracademy.xyz` pointing to
   `https://learn.asteracademy.xyz`.
7. Verify login, password recovery, invitation redirects, signed file URLs, and
   logout on the final domain.

## Operations and maintenance

- Review audit events and inactive invitations routinely.
- Rotate secrets and signing keys according to an established schedule.
- Back up PostgreSQL and test restoration.
- Configure retention periods with educational/legal counsel before deleting
  records.
- Keep draft and released grades distinct in exports and integrations.
- Add an email provider through the existing abstraction without making email a
  dependency for core in-app workflows.
- Perform a professional privacy, accessibility, security, and legal review
  before production use with student data.

## Known limitations

- The official logo must be supplied after the marketing-site TLS problem is
  resolved.
- Production Supabase infrastructure and credentials cannot be created or
  committed by this repository.
- Common attachment previews, resumable uploads, malware scanning, outbound
  email, support impersonation, and full CSV streaming are extension points,
  not production-enabled integrations yet.
- The browser suite covers representative role surfaces; a connected Supabase
  CI environment should add the full invitation → submission → grading journey
  and direct cross-account RLS assertions.
- Formal regulatory compliance is not claimed.

Recommended next stage: connect a staging Supabase project, supply the official
brand asset, exercise every RLS policy with separate accounts, add resumable
private uploads and signed previews, then complete an accessibility and
penetration review before inviting real students.
