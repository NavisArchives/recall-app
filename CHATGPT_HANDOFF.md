# Recall — complete project handoff

> ## ⚠ This is a snapshot of 6 August 2026, not a description of the product
>
> **It is deliberately frozen and deliberately out of date.** Everything below
> was true on the day it was written and has not been maintained since; the
> body is kept byte-for-byte because a historical record that gets quietly
> edited to match the present stops being a record. Read it for how the
> project got here. For what exists **now**, read `CLAUDE.md`, `README.md` and
> `docs/wireframes.md` — and where they disagree with this file, they win.
>
> **Two things below will actively mislead you, so they are named here:**
>
> 1. **It says Christine's display is French** (in the summary, in the route
>    list, and in the closing principles). **The product is English throughout
>    — display and management alike — since M28, and a French string anywhere
>    is now a bug.** This file states three times a fact that is currently the
>    definition of a defect.
> 2. **It routes the guide screen to `/steps`.** **That address does not exist
>    and never did in the shipped router; the screen is `/guides`, channel 11,
>    and Christine's screen reads GUIDES** (M212). A wrong address here does
>    not error — the catch-all sends you quietly to the home screen, which
>    reads as success and has already cost one automated sweep its trace.
>
> Its "known issues" list is stale in the same way, and one entry is worth the
> warning it gives: it flags `docs/wireframes.md` for the stale claim
> "management currently French" while this file says the display is French on
> its own first page. It also reports that no deployment configuration exists;
> the product has been live at `recall.family` since 19 August 2026.

Written: 6 August 2026 — a snapshot, never revised since. Not reviewed, not maintained.  
Repository: `/Users/elixir/Movies/RECALL`  
Branch/HEAD when written: `main` / `06659e2` (`feat(admin): the management area becomes a workspace`)

## Read this first

Recall is an NFC-triggered, television-style memory archive built for Christine, who has Alzheimer's. The product has two distinct surfaces in one React app:

1. **Christine's display** — French, dark, large type, fixed to the viewport, usable from a sofa through an HID NFC reader or two-digit keyboard input.
2. **The management workspace** — English, mouse/keyboard web app for family and carers to curate memories, people, NFC cards, missions, and archive health.

The project is no longer a prototype-only UI. It has a React frontend, Express API, Supabase persistence/storage, two-level authentication, role-based permissions, private media delivery, offline media caching, management workflows, screen-use analytics, rule-based suggestions, missions, NFC-card management, and activity logging.

The working tree was clean when this handoff was written. No application code was changed while preparing it.

## Architecture

```text
frontend/   Vite + React 18 + TypeScript + React Router + TanStack Query + Tailwind
backend/    Express 4 + TypeScript + Supabase service role + Argon2 + JWT cookies
supabase/   Base schema plus migrations 001–009
docs/       Written screen/wireframe reference (partly stale; see caveats)
```

The backend is the sole trust boundary. The browser never receives Supabase credentials and never queries Supabase directly. Database tables have RLS enabled without permissive client policies; the backend service role performs all access. Storage buckets are private. Media routes issue/cache signed content rather than exposing storage credentials.

Default local origins are frontend `http://localhost:5173` and backend `http://localhost:4000`.

## Authentication and authorization

Authentication has two levels:

- **Installation trust** at `/login`: username plus one-time-issued access code. A signed `recall_device` httpOnly cookie keeps a device trusted for roughly 30 days.
- **Person/profile selection** at `/profiles`: Christine (`role=user`) enters without a PIN; admins and co-authors use six-digit PINs. Five failed attempts lock a profile for 15 minutes. A separate signed profile cookie records who is active.

Roles are `user`, `co_author`, and `admin`.

- Christine/user can use the display.
- Co-authors can enter the management area and create/edit archive content and missions.
- Admins additionally manage contributors, permissions/privacy, NFC cards, insights, settings, deleted content, and destructive operations.
- The frontend hides or disables unavailable actions, but the backend middleware is the actual authority.

Bootstrap credentials with `backend/scripts/setup.mjs`:

```bash
cd backend
node scripts/setup.mjs installation <username>
node scripts/setup.mjs pin "<person name>"
node scripts/setup.mjs list
```

Installation secrets and PINs are generated once, Argon2id-hashed, and cannot be recovered.

## Christine's display

Routes:

- `/` — French home/welcome screen.
- `/channel/:number` — primary memory viewer with media, per-photo caption/date, contributor identity, thumbnails/dots, blurred photographic background, and wraparound wheel navigation.
- `/overview` — browse all channels.
- `/social` — people/relationships without private contact details.
- `/steps` — visual routine/guide with an overhead progress tracker.
- `/login` and `/profiles` — deliberately chromeless authentication screens.

Global numeric navigation is designed for a keyboard-emulating NFC reader:

- two digits navigate to a channel;
- `00` opens the overview;
- `10` opens people;
- `11` opens the guide;
- `98` returns home;
- `99` opens profile selection.

Reserved numbers cannot be assigned to memory channels. Fast digit entry is inferred as NFC; slower entry is recorded as keyboard. This is a heuristic, not hardware-level proof.

The display is intentionally a fixed, no-page-scroll viewport. Inner strips/lists may scroll. Management pages are allowed to scroll inside their workspace.

## Management workspace

The most recent redesign replaced the old dashboard with a persistent workspace shell in `frontend/src/layouts/AdminLayout.tsx`:

- 64px top bar with Recall identity, clock/date, “Open her screen,” and profile switcher;
- fixed 300px archive sidebar showing Christine, archive counts, archive-health score, needs-attention groups, and recent activity;
- tabbed, scrollable working area.

Current admin routes:

- `/admin` — overview: live archive snapshot and shortcuts.
- `/admin/shelf` — searchable memory/channel shelf; marks the channel currently on Christine's screen.
- `/admin/missions` — create, assign, progress, complete, and delete human curation tasks.
- `/admin/activity` — audit/activity feed.
- `/admin/christine` — Christine's profile summary.
- `/admin/create-channel` — three-step memory creation/upload flow with success state.
- `/admin/edit-channel/:id` — full channel metadata, privacy, media, captions/dates, ordering, and archive controls.
- `/admin/cards` — admin-only NFC card/object mappings.
- `/admin/insights` — admin-only usage analytics.
- `/admin/settings` — admin-only Christine/archive settings and subject photo.
- `/admin/channels/deleted` — admin-only restore or permanent deletion.
- `/admin/contributors` — admin-only people list.
- `/admin/contributors/:id` and `/edit` — contributor profile/editing.
- `/admin/create-author` — admin-only contributor creation.

Compatibility redirects remain for old paths such as `/admin/channels`, `/admin/archived`, `/admin/create-entry`, `/admin/christine/edit`, and `/admin/observations`.

## Real data features now implemented

- Channels with number/title/description/type/date/creator, covers, privacy level, archive/restore/permanent-delete lifecycle, and per-person access.
- Media upload and removal, signature-based validation, UUID storage names, per-photo captions/dates, ordering, private delivery, local cache, and startup prefetch.
- People/contributors with profile photos, contact fields, relationship/description, roles, statuses, PIN state, archive state, and optional email notification.
- Christine's profile/settings: display/full name, birth date, residence, preferred language, biography, important anchors, photo, and current screen state.
- Visual step-by-step routines with item images and ordering.
- NFC cards mapped to channels and real-world objects.
- Missions kept separate from automated suggestions; missions are human tasks with status and assignment.
- Activity log for management changes.
- Archive suggestions computed from rules, grouped into “needs attention,” with an archive-health percentage.
- Screen state: current/last channel and synchronization timestamps.
- Device sessions and channel visits: duration, media viewed, channel, and entry method.
- Insights: weekly seconds/sessions/visits/channel count, most visited, quiet channels, and entry-method distribution.

Analytics are deliberately limited to Christine's display use. Tracking is disabled while an admin or co-author is signed in. Sessions end after 30 minutes idle or on page exit; failed analytics calls never interrupt the display.

## Backend API surface

Mounted under `/api`:

- `/auth` — installation sign-in, profile list/unlock, session inspection, profile sign-out, full sign-out.
- `/people` — list/detail/create/edit, role/status, PIN reset, test email, deletion.
- `/channels` — display/admin lists and detail, create/edit, access rules, archive/restore/permanent delete.
- `/media-files` — upload, delete, reorder.
- `/media` — media/person/step-image delivery and cache stats.
- `/steps` — routines and step items.
- `/settings` — subject settings/photo and email configuration status.
- `/nfc-cards` — list/create/update/delete card mappings.
- `/missions` — list/create/update/delete missions.
- `/activity` — activity feed.
- `/screen-state` — read/update what Christine's display shows.
- `/sessions` — device sessions and channel visits.
- `/suggestions` — recomputed archive gaps and health.
- `/insights` — aggregate use/health reporting.

There is also `GET /health` outside `/api`.

Uploads are capped at 50 MB per file and 20 files per request, buffered in memory, and checked by magic bytes rather than trusting filename/MIME claims. Express also uses Helmet, credentialed origin-restricted CORS, a 100 KB JSON limit, cookies, and rate limiting.

## Database evolution

`supabase/schema.sql` contains only the early/base schema. The real current model requires migrations:

- `001_security_hardening.sql` — private storage/security path changes.
- `002_media_captions.sql` — per-media caption and taken date.
- `003_people_roles_and_archive.sql` — people model, access codes/devices, creator and archive metadata.
- `004_roles_status_and_settings.sql` — roles/status and subject settings.
- `005_two_level_auth_and_privacy.sql` — PINs, installations, privacy levels, channel access.
- `006_subject_anchors.sql` — important anchors.
- `007_nfc_and_missions.sql` — NFC cards and missions.
- `008_activity_screen_state.sql` — activity log, mission creator, current screen state.
- `009_sessions_and_suggestions.sql` — device sessions, channel visits, suggestions.

All migrations should be applied in numeric order. They can be run in Supabase SQL Editor or with `backend/scripts/run-migration.mjs` using a Supabase Management API token.

## Local setup

Backend environment (`backend/.env`):

```dotenv
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173
NODE_ENV=development
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
SESSION_SECRET=<at least 32 characters>
EMAIL_USER=...       # optional
EMAIL_PASS=...       # optional Gmail app password
EMAIL_FROM=...       # optional
```

Frontend environment (`frontend/.env`):

```dotenv
VITE_BACKEND_URL=http://localhost:4000
```

Commands:

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

Production checks:

```bash
cd backend && npm run build && npm test
cd frontend && npm run build
```

## Verification at this handoff

- Backend TypeScript production build: **passes**.
- Frontend TypeScript + Vite production build: **passes** (1,670 modules; output about 356 KB JS / 103 KB gzip).
- Test suite contains **41 tests**: 16 pure validation tests passed in the restricted review environment; 25 Supertest cases could not run because the sandbox forbids binding `0.0.0.0` (`EPERM`). This is an environment failure, not evidence of application assertion failures. Re-run `npm test` in a normal local shell.
- Git working tree was clean before this handoff file was added.

## Known stale or risky areas

1. **README fresh-install instructions are incomplete.** Running only `supabase/schema.sql` does not create the current database. Apply migrations 001–009 afterward (or produce a consolidated schema before deployment).
2. **`docs/wireframes.md` predates the latest admin workspace.** Its display principles remain valuable, but statements such as “management currently French” and “overview not yet built” are stale. The management workspace is now English and the weak display screens were redesigned.
3. **`backend/scripts/seed.mjs` is outdated.** It still expects the removed `/api/admin/login`, `/api/authors`, and `ADMIN_PASSWORD` flow. Do not rely on it until adapted to installation/profile auth and `/api/people`.
4. **Automated test coverage is concentrated on validation/auth boundaries.** The new missions, cards, activity, suggestions, sessions, insights, and workspace UI need dedicated endpoint/component/E2E tests.
5. **No deployment configuration is present.** Production still needs an HTTPS hosting plan, `NODE_ENV=production`, secure origins/URLs, secret provisioning, Supabase migration execution, and likely kiosk startup configuration.
6. **No live database/browser smoke test was performed during this recap.** Builds were static; Supabase-backed behavior requires valid local secrets and migrated data.

## Design intent that must not be lost

- This is an assistive memory object, not a generic photo CMS.
- Christine must never need to learn navigation or remember credentials.
- Her display stays French, calm, dark, large, fixed, and keyboard/NFC-first.
- Family management stays English, information-dense, role-aware, and usable as a normal web workspace.
- Contact details must never leak to Christine's display endpoints.
- Admin UI is never reachable through scanner/number shortcuts.
- Private media and server-only Supabase credentials are non-negotiable.
- Missions (human commitments) and suggestions (automatic archive-health rules) are intentionally separate concepts.
- Usage analytics measure interaction with memories, not Christine as a person, and must never interfere with playback.

## Recommended next work

The safest order is:

1. Consolidate or document the full fresh-install database path and update README.
2. Repair/replace the stale seed script for the two-level auth model.
3. Run all 41 backend tests outside the restricted sandbox and add API tests for migrations 007–009 features.
4. Start frontend + backend against a fully migrated Supabase project and perform a role-by-role browser smoke test.
5. Add E2E coverage for installation sign-in, profile unlock/lockout, channel creation/editing, NFC mapping, archive/restore/delete, session tracking, and permission boundaries.
6. Only then prepare production hosting/kiosk configuration.

## High-value files for the next ChatGPT session

- `README.md` — original architecture/security/setup overview, but see stale warnings.
- `frontend/src/App.tsx` — definitive route and permission map.
- `frontend/src/layouts/AdminLayout.tsx` — current management shell.
- `frontend/src/components/admin/Sidebar.tsx` — archive identity/health/activity summary.
- `frontend/src/hooks/useAdminData.ts` — current management data contracts.
- `frontend/src/lib/sessionTracker.ts` — display analytics semantics.
- `frontend/src/context/AuthContext.tsx` — client authentication state and roles.
- `backend/src/app.ts` — definitive API router map and middleware.
- `backend/src/middleware/auth.ts` — server authorization rules.
- `backend/src/routes/` — endpoint behavior.
- `backend/src/services/suggestions.ts` — archive-health rules.
- `backend/src/services/mediaCache.ts` and `prefetch.ts` — offline/private media behavior.
- `supabase/migrations/001_*.sql` through `009_*.sql` — actual current data model.
- `docs/wireframes.md` — detailed display design language; admin portion is historical.

## Copy/paste continuation prompt

> Continue work on Recall in `/Users/elixir/Movies/RECALL`. First read `CHATGPT_HANDOFF.md`, then inspect the specific files relevant to my request. Treat `frontend/src/App.tsx`, `backend/src/app.ts`, and migrations 001–009 as more authoritative than the older README/wireframes. Preserve the two-audience design, server-only Supabase security model, two-level authentication, role boundaries, private media, and the deliberate distinction between missions and automated suggestions. Check `git status` before editing, do not overwrite unrelated work, and verify changes with the appropriate backend/frontend build and tests.
