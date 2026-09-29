# Security review, 29 September 2026: the 17-item checklist

The owner sent a checklist from a short video ("don't let my vibe-coded site
get hacked"). This review checks Recall against every item on it.

**Method.** Eight auditors worked from the code at `91e7f85`, plus the
uncommitted archive-service work in the tree. One of them made about 25
read-only requests to recall.family and api.recall.family (GET, HEAD and
OPTIONS only; no sign-in attempts, no bursts). Every finding then went to a
separate verifier told to refute it. Every "done" claim went to a skeptic
told to break it. Only what survived is listed here, at the verifier's
severity. No code was changed.

## Status: fixed the same day

Every finding below was fixed on 29 Sept in the commit that adds this line,
except two: `schema.sql` still cannot rebuild the database (there is no local
Postgres to regenerate it from), and Cloudflare Turnstile needs a site key only
the owner can create. Reviewers then tried to break each fix, and the 17 real
issues they found were fixed as well. Backend: 788 tests pass (555 before).
The frontend typecheck, lint (0 errors) and build pass.

**Before deploying, the owner must:**
1. Apply migrations `064_sign_in_hardening`, `065_owner_audit`,
   `066_mail_throttle` and `067_revoke_default_grants`, in that order and
   after 063. Each ends with a checklist that must print OK. The backend
   refuses to start without the 064 and 066 functions.
2. Set `TRUST_PROXY_HOPS` in the Cloud Run console to 1, or remove it (the
   image now sets 1).
3. After deploying, open /owner → Security and set up two-step sign-in.
4. Roll the old publishable key in the Supabase dashboard, give the laptop its
   own key, and revoke the `sbp_` management token.
5. Delete the old source zips in the Cloud Run source bucket (they contain
   the fixture credential), turn on Dependabot in GitHub, and delete
   `frontend/public/.DS_Store` in the main checkout.
6. Check the live headers and walk the display, uploads, voice recording and
   the owner's payment QR once in a real browser, because the new CSP is
   enforced.

**What changes for families:** pairing a screen now needs an admin's PIN,
and the family gets an email when it happens. A person promoted from "user"
gets a PIN. Ten wrong passwords lock the family password for 15 minutes,
doubling for each further lock. A second request from the same address no
longer overwrites the first.

## Verdict

Recall is in better shape than the video assumes. The browser never holds a
database key. Every table is locked behind row-level security. Passwords and
PINs are hashed with argon2id. CORS is exact. No dotfile, source map or
stack trace is reachable in production. There is one real defect to fix
**before email is switched on in production** (M233/M236):

**Password recovery can be sent to the wrong person.** `/api/family/recover`
finds the family with a pattern match (`.ilike`), not an exact match. It then
mails the reset link to the address *the caller typed*, not to the one on
file. `_` in an address matches any character. So someone who registers
`jan_peeters@outlook.com` could receive the reset link for
`jan.peeters@outlook.com` and take over that family's password. The owner's
own account is in the same table, with the same exposure. Today this is
latent only because production has no mail credentials (M233): no email has
ever left production. The moment M236 turns mail on, it is live.

The second priority is that the family and owner passwords have no
per-account lockout and no second factor. The owner password alone opens
cross-family export.

## The checklist

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Remove unused packages | **Gap** | 8 frontend runtime packages never reach the bundle, including `@supabase/supabase-js` and `socket.io-client` (`frontend/package.json`). Backend ships `@types/nodemailer` as a runtime dependency. |
| 2 | Add rate limiting | Partly | Global 300/min (`app.ts:114`), sign-in 20 per 15 min (`family.ts:55`), public forms 30 per 15 min (`onboarding.ts:61`). All per IP and in memory. No per-account or per-recipient limit. |
| 3 | Check user access | Partly | Role and status are re-read on every request (`middleware/auth.ts:658-678, 766-786`). No cross-family access found. Inside a family, three leaks remain (findings 5, 6 and 8). |
| 4 | Hide my API keys | Done, 2 leftovers | No key in the live bundles, the repo, the image or 704 commits of history. Leftovers: an old publishable key in history that was never rotated, and a 1-hour signed Supabase URL on the owner print page. |
| 5 | Proper authentication | Partly | httpOnly SameSite=Strict JWT cookies, row re-read per request, constant-time dummy hashes. Defects: recovery (finding 1), no per-account lockout (finding 3). |
| 6 | Update dependencies | Partly | 0 high advisories (there were 3 on 17 Sept). 1 moderate (`ip-address` via express-rate-limit; the vulnerable code is not called). No automated monitoring. The README claims "None open". |
| 7 | Sanitize my forms | Partly | Type checks exist. Email lookups treat input as a pattern (finding 1). No schema validation, and several fields have no length cap. Public forms can overwrite another person's request. |
| 8 | Protect against XSS | Partly | No XSS sink in `frontend/src` (no `dangerouslySetInnerHTML`, `innerHTML`, `eval`), and React escapes by default. The website still has no script CSP. |
| 9 | Debug mode | Partly | `NODE_ENV=production`, generic JSON errors, no source maps, no dev routes live. But raw mail-server errors reach family admins, and email subjects with names go to the logs. |
| 10 | Check my env variables | Partly | The server refuses to start without the session secret, pepper and Supabase keys, and there are no unsafe defaults (`config/env.ts:10-61`). But the laptop's `.env` holds the production service-role key. |
| 11 | Check for exposed files | **Done** | 13 dotfile paths on recall.family return the app shell; the API returns 404. No `.map` files ship. |
| 12 | Protect admin routes | Partly | Owner and admin routes are enforced on the server (`owner.ts:51`, `requirePlatformOwner`). The owner account is one password, with no lockout and no second factor. |
| 13 | Secure API endpoints | Partly | Every write needs a session, and every archive query is scoped. Public forms upsert by email, so anyone can overwrite someone else's request. |
| 14 | Check CORS settings | **Done** | Only `https://recall.family` is allowed, with credentials. Tested live: `Origin: https://evil.example` got no allow header. An Origin check backs it up. |
| 15 | Add security headers | Partly | API: full helmet set. Website: HSTS, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy. Missing: a script and connect CSP (open since 17 Sept). |
| 16 | Secure DB access | **Done**, hardening open | RLS on every table with no policies, private buckets, no browser Supabase client, no `select("*")`. Open: default grants to `anon`/`authenticated` are never revoked, and nothing checks RLS at runtime. |
| 17 | Hash passwords | **Done** | argon2id for passwords, PINs and install secrets. Lookup tokens are keyed HMACs. PINs are not peppered (finding 11). |

## Confirmed findings, most severe first

All of these are in committed code unless marked *uncommitted*.

### 1. Medium, high once mail is on: password recovery goes to the typed address
`backend/src/routes/family.ts:836-852`. The route runs
`.ilike("email", normalised).maybeSingle()`, then
`sendFamilyRecoveryEmail(normalised, …)`. postgrest-js passes the value as
a raw pattern, and `EMAIL_SHAPE` (`family.ts:64`) accepts `_`, `%` and `*`.
The same pattern lookup is also used at `family.ts:95` (login), `:307`
(pair-screen), `:426` (replace-screen), `onboarding.ts:368`, `auth.ts:59`
and `owner.ts:491, 519`.
**Fix:** always mail the stored `family.email`, as `/replace-screen` already
does (`family.ts:469`). Replace every identity lookup with exact equality on a
lower-cased column (`.eq`), or escape `\ % _` and reject `*`. Add a test:
`/recover` with `j_n@x.com` against a stored `jan@x.com` mints no token.

### 2. Medium: the public forms can make Recall mail any address
`onboarding.ts` `/verify-email/send` and `/founding/request` mail any
address, and include a caller-supplied name with no length cap. The only
limit is 30 requests per 15 minutes per IP, in memory. That is about 2,900 a
day per IP, and it could get the Gmail account suspended, which invitations
and recovery depend on. This is latent until mail is on.
**Fix:** a per-recipient limit held in the database (for example 3 an hour),
a global daily cap below the mail quota, and a fixed greeting instead of the
submitted name. Consider Cloudflare Turnstile.

### 3. Medium: no per-account limit on family or owner passwords
`family.ts:55-62`. `/login`, `/pair-screen` and `/replace-screen` share a
budget of 20 attempts per 15 minutes per IP, per Cloud Run instance. PINs
have a database lockout; passwords do not.
**Fix:** a database-backed failure counter per family with back-off, like
`record_pin_failure`.

### 4. Medium: the owner account is one password in front of every family's export
`owner.ts:51` plus `/api/family/login`. There is no second factor, no
re-authentication before export, and no audit row per export.
**Fix:** a passkey or TOTP for the owner, fresh re-authentication for export
and print, and one audit row per export.

### 5. Medium: private channels leak to co-authors through summary endpoints
Channel privacy (`services/channelVisibility.ts`) is applied in
`channels.ts`, `media.ts` and search. It is not applied in streams, insights,
activity, suggestions, missions or NFC-card payloads. Those show titles,
descriptions and captions of channels restricted to "the subject and admins
only". This is item 2 of the 17 Sept review, and it is partly fixed.
**Fix:** filter those services through `readableChannelIds` once per
request, and add tests for a co-author without a grant.

### 6. Medium: the family password alone can pair a display that reads everything
`family.ts:295-365`. `/pair-screen` checks only email and password, then
issues a trusted device cookie and the subject's profile with no PIN. That
reads every private channel and survives a password reset
(`auth.ts:478-501`). Every co-author knows the password. The slot is free
whenever no browser screen is paired, which is always true for a household
with only Recall hardware.
**Fix:** require an admin PIN or the emailed replacement step to pair, and
email the family whenever a screen is paired.

### 7. Medium: a promoted profile with no PIN opens without one
`people.ts:313-343` changes `role` but never sets a PIN. A "user" created
without a PIN and promoted to co-author or admin can then be opened on any
paired device without a PIN.
**Fix:** unlock refuses any role other than `user` when `pin_hash` is null,
and promotion issues a PIN.

### 8. Medium: a co-author gets the admins' private note about themselves
`people.ts:262`. `PATCH /api/people/:id` on yourself returns
`PERSON_ADMIN_COLUMNS`, including `admin_note` and `last_seen_at`. The GET
route already picks `PERSON_SELF_COLUMNS` for this case.
**Fix:** pick the column set by role in the PATCH too.

### Low
9. **Public requests overwrite each other.** `/founding/request` upserts on
   email and resets `status` to `pending`, which undoes the owner's
   "invited" or "dismissed". The new `/archive-service/request` does the same
   to phone, location and note (*uncommitted*). Fix: insert-only, or never
   overwrite from a public route.
10. **The website CSP is only `frame-ancestors`** (`frontend/public/_headers:12`).
    Open since 17 Sept. Fix: ship a Report-Only policy (`default-src 'self';
    connect-src 'self' https://api.recall.family; object-src 'none';
    base-uri 'none'` …), walk the app, then enforce it. Remove the
    comment-only inline script in `index.html` first.
11. **PINs are not peppered** (`services/pins.ts:26-28`). A leaked `people`
    table gives up every six-digit PIN offline in hours. Fix: argon2's
    `secret` option, or HMAC the PIN with `CODE_PEPPER`, then re-hash on the
    next unlock.
12. **PIN lockout never escalates.** 5 tries per 15 minutes, forever: about
    480 a day per profile, and no alert. Fix: double the lock each time, and
    notify an admin.
13. **Mail errors and a test route reach admins.** `email.ts:108, 120-126`
    return raw nodemailer text and the env-variable names. `POST
    /people/test-email` accepts any `to`. Fix: one generic sentence to
    clients; limit the test route to the caller's own address.
14. **Names in logs.** `email.ts:92, 115` log subjects such as "Invitation
    request: name <address>". Fix: log a template id.
15. **The proxy hop count lives only in the Cloud Run console.** At the
    code's default of 0, every client shares one rate-limit bucket. Fix:
    `ENV TRUST_PROXY_HOPS=1` in the Dockerfile.
16. **Laptop and production share keys.** `backend/.env` holds the production
    service-role key, and `.env.local` an account-wide `sbp_` management
    token, both `-rw-r--r--`. Fix: `chmod 600`, a laptop-only key, and a
    short-lived management token only when migrating.
17. **The fixture credential goes to Cloud Build.** `backend/.gcloudignore`
    does not exclude `.scratch-family.json`. Fix: add it, or switch to an
    allowlist. M99 retires the fixture anyway.
18. **The old publishable key was never rotated** (commit `d4681f7`, in
    pushed history). Fix: roll it in the Supabase dashboard (nothing reads
    it), and delete the `VITE_SUPABASE_*` types.
19. **The owner print route signs a 1-hour Supabase URL** and skips the
    archive filter (`owner.ts:716-731`). It is not exploitable, because of
    the composite foreign key. Fix: stream the photo through the backend.
20. **The export template treats `$'` and `$&` in family text as patterns**
    (`archiveExport.ts:588-593`), which can break the exported page. It is
    not script injection. Fix: `.replace(re, () => json)`.
21. **JWT verify does not pin `HS256` or bind the token type**
    (`middleware/auth.ts`). Not exploitable today with jsonwebtoken 9.
22. **The installation sign-in route is still mounted.** It skips the
    dummy hash for unknown usernames, so timing shows which usernames exist.
23. **Default table grants are not revoked, and nothing checks RLS at
    runtime.** `schema.sql` cannot rebuild the database (open since 17 Sept).
24. **The owner-cannot-read-media test hits a route that does not exist**
    (`platformOwner.test.ts:108`), so it passes whatever the guards do.
25. **Dependency hygiene.** Update `ip-address` (moderate; not reachable).
    Remove the unused packages. Add Dependabot or a monthly `npm audit`, and
    correct the README.
26. **The API sends `Cross-Origin-Resource-Policy: cross-origin`**; `same-site`
    is enough.

## Checked and fine

- No secret in the live bundles (`index-ME3v-xY9.js`, `vendor-Dto9xf5e.js`).
  None of the seven backend secret values appears in any of the 704 commits.
  The Dockerfile copies no `.env`, and production reads from Secret Manager.
- The frontend reads only `VITE_BACKEND_URL`. `vite.config.ts:29-40` fails a
  production build that points at localhost.
- Live: `.env`, `.git/*`, `package.json` and `.map` return the app shell or
  404, never a file. `/health` returns only `{"ok":true}`.
- CORS: no origin reflection. A foreign `Origin` gets no allow header.
- RLS on every table, no `create policy` anywhere, both buckets private,
  `SECURITY DEFINER` functions pinned and revoked, no `select("*")` in routes.
- argon2id everywhere, dummy-hash timing on `/login` and `/pair-screen`, and
  the same answer whether or not an address exists on `/recover`.
- Uploads are checked by magic bytes, and no XSS sink exists in the frontend.

Refuted by the verifiers: "`/api/auth/session` reports a remembered profile
as signed in" and "a co-author can relink any family card".

## The 17 September review

| Item | Now |
|---|---|
| 1 Signup request crashes the process | Fixed (Express 5.2.1, type check, regression test) |
| 2 Private channels via other endpoints | **Partly**: channels, media and search fixed; summary endpoints open (finding 5) |
| 4 Revoked device keeps writing | Fixed (`middleware/auth.ts:766-786`) |
| 5 Demoted admin keeps private reads | Fixed (`auth.ts:658-678`) |
| 6 High-severity dependency advisories | Fixed (multer 2.4.0, sharp 0.35.4, nodemailer 10.0.10) |
| 7 Remembered profile reactivates itself | Fixed (`routes/auth.ts:180`) |
| 8 Sign-out reports false success | Fixed (503 on failed revoke) |
| 10 Desktop photo batches rejected | Fixed (`upload.ts:51-54`) |
| Website CSP | **Open** (finding 10) |
| Rate limits process-local; owner MFA | **Open** (findings 3, 4) |
| Kiosk role needs the service-role key | **Open**, conditional (no kiosk backend ships) |
| Fresh install from `schema.sql`; runtime RLS check | **Open** (finding 23) |

Items 3 and 9 (frontend cache and hook order) were not in scope for this
checklist and were not re-checked.

## Limits

- No authenticated testing against production, and no load or rate-limit
  testing. Only read-only requests.
- Production mail settings were taken from M233's listing of the Cloud Run
  environment, not re-read.
- No review of Cloudflare or Google Cloud account settings: who has access,
  2FA on those accounts, and billing alerts.
