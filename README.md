# Recall

NFC-triggered memory archive for dementia care. French-language UI.

## Structure

```
recall/
├── frontend/   Vite + React + TypeScript
├── backend/    Express + TypeScript + Socket.io
└── supabase/   schema.sql — run once in the Supabase SQL editor
```

## Setup

### 1. Database

Open the Supabase project's SQL editor and run [`supabase/schema.sql`](supabase/schema.sql) once. It creates all five tables, enables RLS with public-read policies, and creates the `channel-media` and `profile-pictures` storage buckets.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env` and fill in `SUPABASE_SERVICE_ROLE_KEY` (Supabase dashboard → Project Settings → API → `service_role` secret key — **not** the anon key). Everything else has a working default. SMTP is optional in dev: if left blank, verification codes are printed to the console instead of emailed.

```bash
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # already points at the Supabase project + local backend
npm install
npm run dev
```

Open http://localhost:5173.

## Key behaviour

- **NFC**: the backend reads block 4 of a scanned tag and emits `tagNumber` over Socket.io; the frontend navigates to the matching channel. `nfc-pcsc` is an optional dependency — if no PC/SC reader/daemon is present, NFC is silently disabled and only the keyboard/UI paths work. Disable it explicitly with `NFC_ENABLED=false` in `backend/.env`.
- **Keyboard input**: typing two digits anywhere shows a full-screen overlay with the number, then navigates.
- **Special channels**: `00` → overview, `98` → home, `99` → admin, `10` → social, `11` → steps. Everything else → `/channel/NN`.
- **Dark mode**: press Enter twice within 500ms to toggle. In dark mode, a blurred background image (the current channel's thumbnail, or the currently-viewed photo/video) fills the page.
- **Admin**: `/admin`, `/admin/create-author`, `/admin/create-entry` are gated by a password (default `admin`, set via `ADMIN_PASSWORD` in `backend/.env`).

## Notes

- `npm audit` flags `react-router-dom` for a CSRF issue that only affects RSC/framework-mode server actions. This app uses plain client-side `BrowserRouter`, which isn't exposed to that code path.
- Uploads (`Multer`, memory storage) stream straight to Supabase Storage — nothing is written to local disk on the backend.
