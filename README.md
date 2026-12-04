# Recall

**A television for someone living with dementia.** She lays a card on a small
reader, and the channel it names opens on her own screen: photographs, a voice,
a step-by-step guide, made for her by her family. They fill it from their
phones; she never has to learn anything new.

Recall runs in production at [recall.family](https://recall.family). This is
its source code and its full development history, from the first commit in
August 2026.

![Channel 01 on her screen: an album, one photograph at a time, with who added it](screenshots/display-album.jpg)

---

## What it does

**For her.** Recall turns the screen she already knows into numbered channels.
Each channel is one thing: an album, a film, a voice message from a
grandchild, or a guide such as *Making coffee* that shows one step at a time
and never what comes next. She opens a channel by laying its card on the
reader, or by typing its two digits on a remote. Two numbers are always there:
**00** shows every channel, **10** shows the people in her life, with their
faces and one warm sentence each. She has no password, nothing to tap and
nothing to scroll; the arrows move, OK opens, and when a message ends the
screen goes home by itself.

**For the family.** A web workspace, on a laptop or a phone, where children,
grandchildren and carers add photographs, films and voice notes from wherever
they are, write the words that go with them, and see which channels she
returns to (it counts the memories she opens, and never scores her). Recall
points out what is missing (*"one photograph in Sunday lunches still has no
words"*), sends a real postcard that tells her which channel to type, and
lets the family take the whole archive with them as a ZIP with one offline
page that opens in any browser.

| Channel 00: every channel | Channel 10: the people in her life |
|---|---|
| ![Every channel as a shelf of covers](screenshots/display-every-channel.jpg) | ![Claire, "your daughter", with her portrait](screenshots/display-family.jpg) |
| **A guide: one step, nothing ahead** | **A voice message** |
| ![Making coffee, step 1 of 3](screenshots/display-guide.jpg) | ![A message from Marie, with a waveform](screenshots/display-voice-message.jpg) |

| The family workspace | The memory shelf |
|---|---|
| ![Overview: what is on her screen now, time with the archive, missions](screenshots/workspace-overview.jpg) | ![Every channel with its cover and state](screenshots/workspace-shelf.jpg) |
| **Postcards, one in every state** | **On a phone** |
| ![Cards: drafted, printing, sent, delivered, came back](screenshots/workspace-cards.jpg) | <img src="screenshots/workspace-phone.jpg" alt="The workspace on a phone" width="300"> |

The screenshots show an invented demo family on a local database.

## Try it

A demo family is open to anyone: the Lemaire family, whose archive is about
**Christine Lemaire**, with seven channels.

- One click: open the sign-in page at [recall.family](https://recall.family)
  and press **Try the demo**. It opens the workspace as Anne Lemaire,
  Christine's daughter and the family's administrator.
- Or type it: email `demo@recall.family`, password `recall-demo-2026`, choose
  **Anne**, PIN `246810`.

What you can do: everything a family does on its own shelf — browse and
preview the channels (the preview is what Christine sees on her screen), edit
a channel, add a small photograph (5 MB at most), reorder and caption,
missions, NFC cards, onboarding pages.

What the demo refuses, on the server, with a short "Disabled in the demo."
notice: deleting anything, inviting or adding people, anything that sends
email or post, passwords, PINs and roles, pairing a screen, settings, and the
owner console. The family is rebuilt every night from
`backend/scripts/demo/manifest.mjs`, so nothing you change lasts.

## The idea: a card on a reader, a channel on the TV

Recall began with one woman living with dementia, who used it at home for six
months. Voice assistants had failed her; a number on a familiar screen did
not. In her words: *"It feels just like using my own television."*

So the input is the simplest thing that could work. The reader is an ordinary
**keyboard-emulating NFC reader**: when a card touches it, it *types* the
card's digits. The display already treats two typed digits as "go to that
channel", exactly as it does for a remote. No driver, no pairing, no app and
no server are involved in a scan, and any NFC card or sticker can carry a
number. A few numbers belong to the display itself (`00` every channel, `10`
family, `98` home), and a database constraint stops content from ever
claiming them. The family's side is deliberately unreachable by scan or
keypad.

## Why it is built this way

- **One trust boundary.** The browser never holds a database credential and
  never talks to the database. The Express API is the only holder of the
  Supabase service key. Every table has row-level security switched on with
  *no* policy at all, and since migration 067 the `anon` and `authenticated`
  roles hold no privileges either; the API checks that posture every time it
  starts and refuses to run in production if a table drifts. Both storage
  buckets are private, and media is streamed through API routes.
- **Two kinds of session.** `recall_device` answers "is this a trusted
  screen?" and is renewed so her display is never interrupted.
  `recall_profile` answers "who is at the keyboard?": short for family
  members, long-lived for her. Both are signed tokens in httpOnly, SameSite=Strict
  cookies, and every protected request re-reads the person's row: the token is
  a claim, the database is the truth.
- **Tenancy you can test without a database.** Every family-scoped query must
  filter on its archive. The test suite records every query the routes issue
  (`backend/src/__tests__/support/supabaseRecorder.ts`) and fails any that
  touches a family's table without that constraint, so a new route that
  forgets is caught the day it is written.
- **Uploads are checked by their bytes**, not by the file name or the
  browser's MIME type; iPhone HEIC photos are converted; files stream to disk
  and to the socket instead of being held whole in memory.
- **Sign-in that resists guessing.** A family password locks after ten
  wrong tries, for longer each time; PINs lock too. Every typed address is
  matched exactly, never as a pattern. The platform owner signs in with a
  second factor and steps up again before an export or a print, and each of
  those leaves a row in an audit log.
- **Contact details reach an admin only**, never the display. Routes select
  explicit column lists (`backend/src/services/dto.ts`); `select("*")` is not
  allowed.
- **Her screen keeps working when the internet does not.** Reads keep a
  last-known-good copy, and a kiosk machine caches its own family's media, so
  a dropped connection shows yesterday's archive rather than an error.
- **A screen built for a sofa.** A fixed viewport that never scrolls, type
  sized to be read from several metres, one gesture everywhere, and copy
  written for her ("There is nothing on channel 85 yet."), not for a user.
- **Three languages.** The public pages and the exported archive speak
  French, Dutch and English (the workspace is English for now). The product's
  own words switch; what a family typed never does.
- **Migrations that check themselves.** Migrations end with a checklist that
  prints `OK` for each change, so "no rows returned" is never mistaken for
  success.

More detail in [SECURITY.md](SECURITY.md).

## Stack

| | |
|---|---|
| Display and workspace | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router |
| API | Node 22, Express 5, TypeScript, argon2id, signed JWT cookies, helmet, rate limits, sharp, heic-convert, archiver, nodemailer |
| Data | Supabase: Postgres with row-level security and private Storage buckets; 68 SQL migrations |
| Tests | Vitest and Supertest: 828 backend and 142 frontend tests that need no network or database, plus a staging suite against a real Postgres |
| Delivery | A static frontend and a containerised API on Cloud Run (`backend/Dockerfile`); a Tauri shell for macOS and a Raspberry Pi kiosk build (`desktop/`, `pi/`, see `docs/desktop-and-pi.md`) |

About 68,000 lines of application TypeScript and 19,000 lines of tests.

## Repository layout

```
recall/
├── frontend/          her display and the family workspace, one app
├── backend/           the API, the only holder of credentials
│   └── scripts/       operator scripts: migrations, demo and test families
├── supabase/          migrations/ (applied in order) and schema.sql
├── desktop/           Tauri v2 shell (macOS app, Pi kiosk)
├── pi/                Raspberry Pi installer and systemd units
├── tools/nfc-bridge/  optional PC/SC bridge for writing NFC cards
├── docs/              design specs and wireframes
└── screenshots/       the pictures in this README
```

Comments and commit messages cite ticket numbers (`M213`, `F35`, …) from the
project's tracker.

## Running it locally

You need Node 22 (`nvm use` reads `.nvmrc`) and a Supabase project of your
own. Every project id, URL and key in this repository is a placeholder for
yours.

```bash
npm install
npm run setup          # installs backend, frontend and desktop dependencies
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm run dev            # API on http://localhost:4000, app on http://localhost:5173
```

Fill in `backend/.env`:

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → the **secret** key (never the anon/publishable one) |
| `SESSION_SECRET` | `openssl rand -base64 48` (minimum 32 characters) |
| `CODE_PEPPER` | generated the same way; keys the invitation-code and session-token hashes |
| `EMAIL_USER`, `EMAIL_PASS` | leave empty: mail is then skipped, with a line in the log |

Apply the files in `supabase/migrations/` in order
(`backend/scripts/run-migration.mjs`). Each one prints its own `OK`
checklist.

Operator scripts that write data refuse to run until you name the project you
mean, so they cannot reach the wrong database by accident:

```bash
cd backend && RECALL_TARGET=<project ref> node scripts/demo/demo-family.mjs
```

**Tests** need neither a network nor a database:

```bash
npm --prefix backend test
npm --prefix frontend test
VITE_BACKEND_URL=https://<your API origin> npm --prefix frontend run build
```

A production build stops without `VITE_BACKEND_URL`, so it can never quietly
point at `localhost`. `scripts/verify.sh` runs the whole release gate:
typecheck, tests, lint, build, `npm audit`, and a check that no `.env` file
or key material is committed.

## Operational notes

- Set `NODE_ENV=production` in production so session cookies are marked
  `Secure`. Serve over HTTPS.
- `TRUST_PROXY_HOPS` is the number of proxies in front of the API: `1` on
  Cloud Run, set in `backend/Dockerfile`. A production API refuses to start
  without it, because at `0` every visitor shares one rate-limit bucket.
- A source deploy (`gcloud run deploy --source .` from `backend/`) uploads
  only what `backend/.gcloudignore` allows. `backend/.dockerignore` says the
  same for any other Docker build.
- Uploads are capped at 50 MB per file, 20 files and 200 MB per request, with
  at most 4 requests parsing at once. The 200 MB budget is counted **while
  parsing**, so a chunked request that declares no `Content-Length` meets the
  same limit.
- Media is served by streaming from disk or storage to the socket; nothing is
  buffered whole. Only a `RECALL_ROLE=kiosk` process keeps a local media
  cache — a shared API process retains no customer bytes.

## Licence

Designed and built by Andy Huizenga. All rights reserved — see
[LICENSE](LICENSE).
