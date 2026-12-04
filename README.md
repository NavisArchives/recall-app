# Recall

NFC-triggered memory archive for dementia care. French, Dutch and English (see the project rules, Languages).

## Try it

A demo family is open to anyone with this page: the Lemaire family, whose archive is about **Christine Lemaire**, with seven channels.

- One click: open the sign-in page and press **Try the demo**. It opens the workspace as Anne Lemaire, Christine's daughter and the family's administrator.
- Or type it: email `demo@recall.family`, password `recall-demo-2026`, choose **Anne**, PIN `246810`.

What you can do: everything a family does on its own shelf — browse and preview the channels (the preview is what Christine sees on her screen), edit a channel, add a small photograph (5 MB at most), reorder and caption, missions, NFC cards, onboarding pages.

What the demo refuses, on the server, with a short "Disabled in the demo." notice: deleting anything, inviting or adding people, anything that sends email or post, passwords, PINs and roles, pairing a screen, settings, and the owner console. The family is rebuilt every night from `backend/scripts/demo/manifest.mjs`, so nothing you change lasts.

For maintainers: the backend enables the demo only when `DEMO_FAMILY_EMAIL` is set (`backend/.env.example`). Build or reset the family with

```bash
cd backend && RECALL_TARGET=<project ref> node scripts/demo/demo-family.mjs
```

which touches only the family with that email and its storage objects. Its photographs are read from `backend/scripts/demo/photos/<channel folder>/` (placeholders where a file is missing).

## Structure

```
recall/
├── frontend/   Vite + React + TypeScript (display + management UI)
├── backend/    Express + TypeScript (the only holder of credentials)
└── supabase/   schema.sql (fresh install) + migrations/
```

## Security model

The backend is the sole trust boundary:

- The browser never receives Supabase credentials and never talks to Supabase directly.
- All database tables have RLS enabled **with no permissive policies**, so anonymous clients are denied everything. Only the backend's service-role key can read or write.
- Since migration 067 the `anon` and `authenticated` roles also hold **no privileges** on anything in `public` — a second lock behind RLS — and the server checks both at boot (`security_posture_report()`, called by `schemaPreflight.ts`). A table without RLS, any policy, or any grant to those roles refuses to start in production.
- The website (`frontend/public/_headers`) sends a Content-Security-Policy that allows scripts from its own origin only and network requests to `api.recall.family` only. A new third-party origin needs a line there.
- Both storage buckets are **private**. Media is streamed to the browser through backend routes; the browser never sees a storage URL.
- Every write endpoint requires an authenticated admin session (signed, httpOnly, SameSite=Strict cookie). Anonymous writes return `401` — this is covered by tests.
- Contact details (email, phone) are only returned to an authenticated admin; the patient-facing display never receives them.
- Uploads are validated by **file signature (magic bytes)**, not the client-supplied MIME type or filename. Stored objects get server-generated UUID names.
- Scanner and keyboard input can never reach the admin UI.

## Setup

### Start the complete application

After installing the backend and frontend dependencies once, start both from
the repository root:

```bash
npm install
npm run setup
npm run dev
```

This starts the backend on http://localhost:4000 and the frontend on
http://localhost:5173. Press Ctrl+C once to stop both processes.

The project requires Node.js 22. With `nvm` installed, `nvm use` reads the
version from `.nvmrc`.

### 1. Database

In the Supabase SQL editor:

- **Existing project** → apply each new file in [`supabase/migrations/`](supabase/migrations/) in order (`backend/scripts/run-migration.mjs`).
- **New project** → there is no working path yet. [`supabase/schema.sql`](supabase/schema.sql) is from 7 Aug 2026 and holds three tables, and migration 001 expects tables that schema no longer creates, so neither route rebuilds today's database. Regenerating `schema.sql` needs a disposable Postgres to run the migrations against and `pg_dump --schema-only`; until then, treat a fresh install as unsupported.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
```

Fill in `backend/.env`:

| Variable | Where to find it |
| --- | --- |
| `SUPABASE_URL` | Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → the **secret** key (never the anon/publishable one) |
| `SESSION_SECRET` | Generate with `openssl rand -base64 48` (minimum 32 characters) |
| `CODE_PEPPER` | Generate the same way (minimum 32 characters). Keys the invitation-code and session-token hashes; the server refuses to start without it. |

```bash
npm run dev
npm test        # no network or database required
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

## Key behaviour

- **NFC**: the reader is expected to be a **keyboard-emulating (HID)** device — it types the tag's digits, which the display handles like typed input. No driver, daemon, or backend involvement.
- **Keyboard input**: two digits anywhere shows a full-screen overlay, then navigates.
- **Reserved numbers**: `00` → overview, `10` → social, `98` → home. These cannot be assigned to a content channel (enforced by a database constraint). Admin is deliberately unreachable by scan or keypad — navigate to `/admin` directly.
- **Dark mode**: press Enter twice within 500 ms.
- **Admin**: `/admin` and its sub-pages, gated by a server-verified session.

## Known advisories

**None open (2026-09-29).** `npm audit` reports 0 vulnerabilities in both
`backend/` and `frontend/`, for the full tree and for `--omit=dev`. The last
one closed was a moderate in `ip-address` (≤10.5.0, via `express-rate-limit`;
[GHSA-rpw4-54j3-4h4q](https://github.com/advisories/GHSA-rpw4-54j3-4h4q),
[GHSA-2vr4-cq9g-pvrc](https://github.com/advisories/GHSA-2vr4-cq9g-pvrc)),
taken to 10.7.2. The functions it concerned were never called here.

Nobody has to remember to look: `.github/dependabot.yml` checks both packages
weekly, and `scripts/verify.sh` fails on any moderate advisory in what ships
(`--omit=dev`) and on any high one anywhere. Update this section when an
advisory is accepted rather than fixed, with the reason and the date.

**`react-router` — [GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2), resolved.**
Accepted 2026-08-06 as unreachable (an RSC-mode CSRF bypass; this frontend is
a Vite SPA using client-side `BrowserRouter` only); as of 2026-08-10 the
advisory is no longer reported against the installed `react-router-dom@7.18.2`
at all. The unreachability claim can still be verified:

```bash
cd frontend && grep -rnE "createBrowserRouter|RouterProvider|unstable_|\<rsc\>|RSC" src/
```

An empty result means the vulnerable code path is not reachable here. If that
grep ever returns something, this decision is void — upgrade or downgrade
before shipping. (It matches `rsc` as a whole word only: the earlier bare
`rsc` also matched Dutch copy such as "verschijnen" and "verschil", so it was
never empty and proved nothing.)

## Operational notes

- **Rotate the service-role key** if it has ever been copied into an archive, shared, or synced to cloud storage. Supabase dashboard → Project Settings → API → roll the secret key, then update `backend/.env`.
- `.env` files and archive formats (`*.zip`, `*.tar.gz`, …) are gitignored, since archives commonly capture `.env` alongside source.
- Set `NODE_ENV=production` in production so session cookies are marked `Secure`. Serve over HTTPS.
- `TRUST_PROXY_HOPS` is the number of proxies in front of the API: `1` on Cloud Run, set in `backend/Dockerfile`. A production `api` refuses to start without it, because at `0` every visitor shares one rate-limit bucket.
- A source deploy (`gcloud run deploy --source .` from `backend/`) uploads only what `backend/.gcloudignore` allows: the Dockerfile, the two package files, `tsconfig.json`, `src/` without its tests, and `build/`. `backend/.dockerignore` says the same for any other Docker build. A new `COPY` in the Dockerfile needs a line in both. Check with `gcloud meta list-files-for-upload`.
- Uploads are capped at 50 MB per file, 20 files and 200 MB per request, with at most 4 requests parsing at once. Bytes stream to a temporary file under `.cache/uploads` and are removed when the response ends — the process holds one file at a time, not a request. The 200 MB budget is counted **while parsing**, so a chunked request that declares no `Content-Length` meets the same limit. Raise these alongside a disk budget, and note the concurrency cap is per process.
- Media is served by streaming from disk or storage to the socket; nothing is buffered whole. Only a `RECALL_ROLE=kiosk` process keeps a local media cache — a shared `api` process retains no customer bytes.
