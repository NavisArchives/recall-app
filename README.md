# Recall

NFC-triggered memory archive for dementia care. French-language UI.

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
- Both storage buckets are **private**. Media is served through short-lived signed URLs (1 hour) minted per request.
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

- **New project** → run [`supabase/schema.sql`](supabase/schema.sql).
- **Existing project created with the original schema** → run [`supabase/migrations/001_security_hardening.sql`](supabase/migrations/001_security_hardening.sql).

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

**None open.** Re-check monthly with `npm audit --audit-level=high` in both
`backend/` and `frontend/`; both reported 0 vulnerabilities on 2026-08-10,
after upgrading `nanoid` past
[GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8).

**`react-router` — [GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2), resolved.**
Accepted 2026-08-06 as unreachable (an RSC-mode CSRF bypass; this frontend is
a Vite SPA using client-side `BrowserRouter` only); as of 2026-08-10 the
advisory is no longer reported against the installed `react-router-dom@7.18.2`
at all. The unreachability claim can still be verified:

```bash
cd frontend && grep -rn "createBrowserRouter\|RouterProvider\|unstable_\|rsc" src/
```

An empty result means the vulnerable code path is not reachable here. If that
grep ever returns something, this decision is void — upgrade or downgrade
before shipping.

## Operational notes

- **Rotate the service-role key** if it has ever been copied into an archive, shared, or synced to cloud storage. Supabase dashboard → Project Settings → API → roll the secret key, then update `backend/.env`.
- `.env` files and archive formats (`*.zip`, `*.tar.gz`, …) are gitignored, since archives commonly capture `.env` alongside source.
- Set `NODE_ENV=production` in production so session cookies are marked `Secure`. Serve over HTTPS.
- Uploads are capped at 50 MB per file, 20 files and 200 MB per request, with at most 4 requests parsing at once. Bytes stream to a temporary file under `.cache/uploads` and are removed when the response ends — the process holds one file at a time, not a request. The 200 MB budget is counted **while parsing**, so a chunked request that declares no `Content-Length` meets the same limit. Raise these alongside a disk budget, and note the concurrency cap is per process.
- Media is served by streaming from disk or storage to the socket; nothing is buffered whole. Only a `RECALL_ROLE=kiosk` process keeps a local media cache — a shared `api` process retains no customer bytes.
