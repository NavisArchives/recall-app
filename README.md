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
| `ADMIN_PASSWORD` | Choose a strong password. No default exists — the server refuses to start without it. |
| `SESSION_SECRET` | Generate with `openssl rand -base64 48` (minimum 32 characters) |

```bash
npm run dev
npm test        # 21 tests, no network or database required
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
- **Reserved numbers**: `00` → overview, `10` → social, `11` → steps, `98` → home. These cannot be assigned to a content channel (enforced by a database constraint). Admin is deliberately unreachable by scan or keypad — navigate to `/admin` directly.
- **Dark mode**: press Enter twice within 500 ms.
- **Admin**: `/admin` and its sub-pages, gated by a server-verified session.

## Known advisories

**`react-router` — [GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2), high, accepted.**
Reviewed 2026-08-06; re-check monthly with `npm audit --omit=dev`.

`npm audit` reports two high-severity findings against the installed
`react-router-dom@7.18.2`. They are **not** fixable by upgrading: the vulnerable
range is `7.12.0 – 8.2.0` with no patched release above it, and `npm audit fix
--force` resolves them by *downgrading* to `7.11.0`, a breaking change.

The advisory is an **RSC-mode** CSRF bypass. This frontend is a Vite SPA using
client-side `BrowserRouter` and `Routes`/`Route` only — no React Server
Components, no data-router server mode, no `@react-router/serve`. Verify before
trusting that claim:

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
- Uploads are capped at 50 MB per file and 20 files per request; files are buffered in memory, so raise these only alongside a memory budget.
