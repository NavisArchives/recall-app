**Recall — security and production-readiness review, 17 September 2026**

**Assessment: remediation required before security/reliability sign-off.** The public website and API responded during this review, but the source contains reproducible access-control failures and an unauthenticated process-crash path. Passing the existing tests does not establish that these cases are safe. This is feedback only; no application source, dependencies, database, or deployment was changed.

The review covered authentication and recovery, profile/device/family sessions, tenant and channel permissions, uploads and media delivery, caches, onboarding, owner operations, export generation, database migration definitions, frontend session/query handling, dependency lockfiles, and release checks. The initial checkout was `22529cc0f4b9b3b6c73785357c9909a459695cdb`; another session committed an existing sign-in-page change during the review, leaving HEAD at `3d3c144a5de79108c31ba245e23a5970ca0ff9d9`. The source used for the isolated checks was compared with the working tree and matched at the end of testing. The deployed revision was not established.

**Evidence and limits**

- Both frontend and backend TypeScript checks and builds passed. The frontend build was explicitly pointed at `https://api.recall.family`; building did not deploy anything.
- All 544 existing backend tests and all 141 frontend tests passed. Database behaviour in the normal backend suite is mocked.
- Nine additional route probes in an isolated `/tmp` copy reproduced the behaviours described below. These probes intentionally assert the vulnerable behaviour; their passing means the reproduction succeeded, not that the application is secure. Separate local probes reproduced the signup process crash and the query-cache reuse mechanism.
- Frontend lint failed: **10 errors and 63 warnings**. One error identifies the production owner-dashboard hook defect below; other errors include Node-script lint configuration and a development-gallery component.
- Current npm audit results: backend **8 affected package entries: 3 high, 5 moderate**; frontend **3: 1 high, 2 moderate**. These are package counts, not eight independently exploitable application vulnerabilities.
- Four ordinary, unauthenticated live reads returned: website `200`, API `/health` `200`, `/api/people` `401`, and `/api/owner/families` `404`. Website HSTS, frame protection and nosniff were present. API CORS named the intended frontend and allowed credentials. No malicious requests were sent to production.
- A limited pattern scan over tracked text files found no matches for the tested private-key, Supabase secret/management-token, GitHub-token and AWS-key patterns. This was not an exhaustive secret-history audit, and is not evidence that no secret has ever been exposed.
- No authenticated production walkthrough, real-database integration suite, load test, backup restoration, hosting-IAM inspection or deployed dependency-image inspection was performed. The findings establish source behaviour; production exposure depends on which revision and configuration are deployed.

**1. HIGH — A public signup request can terminate the backend process**

Location: [backend/src/routes/onboarding.ts:377](/Users/elixir/Movies/RECALL/backend/src/routes/onboarding.ts:377), [backend/src/app.ts:29](/Users/elixir/Movies/RECALL/backend/src/app.ts:29), [backend/package-lock.json:2897](/Users/elixir/Movies/RECALL/backend/package-lock.json:2897).

The signup route casts `subject.full_name` to a string and calls `.trim()` without checking its runtime type. A syntactically valid JSON request containing a numeric full name reaches this expression before the receipt or founding invitation is checked. The async handler rejects, and the installed Express 4 version does not automatically forward that rejection to the error middleware.

Evidence: one request against an isolated local process caused `TypeError: subject?.full_name?.trim is not a function` and process exit code 1. No authentication, valid invitation, or database connection was necessary. This was observed with local Node 20.7.0; the repository's container targets Node 22. The exact deployed process was not tested.

**What I would change:** validate request bodies at the boundary with runtime schemas, including nested fields; route every async rejection to the error handler using a consistent wrapper or a tested Express 5 migration. Add a regression that sends malformed nested data, expects `400`, then confirms a second request still succeeds. Catching this one `.trim()` alone would leave the broader async-error problem. Express documents automatic Promise rejection forwarding as an Express 5 behaviour: [official error-handling guide](https://expressjs.com/en/guide/error-handling/).

**2. HIGH — Private channel content is accessible through alternate endpoints**

Locations: [backend/src/routes/channels.ts:151](/Users/elixir/Movies/RECALL/backend/src/routes/channels.ts:151), [backend/src/routes/media.ts:236](/Users/elixir/Movies/RECALL/backend/src/routes/media.ts:236), [backend/src/services/archiveSearch.ts:225](/Users/elixir/Movies/RECALL/backend/src/services/archiveSearch.ts:225). Compare the correct permission check at [channels.ts:343](/Users/elixir/Movies/RECALL/backend/src/routes/channels.ts:343).

The editor-detail endpoint applies channel privacy and selected-person grants. The numbered display route, raw media route, and archive search do not apply the same policy. `requireDevice` also accepts an elevated remote family session, so naming an endpoint as a display endpoint does not restrict it to the trusted display.

Evidence: for the same co-author and private channel, `/api/channels/detail/:id` returned `404`, while `/api/channels/12` returned `200` with its title and caption. Search returned the private text; the media endpoint served dummy private bytes without querying channel permissions. These tests used mocked storage/database responses and genuine application routing.

This is a **within-family permission bypass**, not demonstrated access to unrelated families. Guessable two-digit channel numbers make discovery straightforward. Card, mission, activity and stream payloads also merit the same privacy review because several embed channel information without a per-viewer policy.

**What I would change:** centralise a channel-visibility predicate and apply it to all content reads, search results and media delivery. Explicitly distinguish a trusted subject display from a remote member. Keep caching after the authorization decision and test every read path as admin, creator, granted co-author, ungranted co-author, and display. This is the object-level authorization problem described in [OWASP API1](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/).

**3. HIGH — Frontend cached data survives changes of family or profile**

Locations: [frontend/src/main.tsx:15](/Users/elixir/Movies/RECALL/frontend/src/main.tsx:15), [frontend/src/hooks/useAdminData.ts:166](/Users/elixir/Movies/RECALL/frontend/src/hooks/useAdminData.ts:166), [frontend/src/context/AuthContext.tsx:189](/Users/elixir/Movies/RECALL/frontend/src/context/AuthContext.tsx:189), [frontend/src/pages/admin/ContributorProfilePage.tsx:151](/Users/elixir/Movies/RECALL/frontend/src/pages/admin/ContributorProfilePage.tsx:151).

One application-wide QueryClient caches keys such as `['people']`, `['channels']` and `['person', id]`. These keys do not identify the family or current reader. Login, logout and profile changes refresh authentication but do not clear/cancel the protected query cache. Fresh data can therefore be reused under a different identity without a request to the backend. Contributor details are displayed based on fields present in the payload, so cached admin-only contact fields can remain visible after changing to a co-author.

Evidence: a local probe using the installed QueryClient and the application's 30-second freshness configuration returned the previous identity's contact data to the next observer and made **zero** new fetches. The cache mechanism and missing lifecycle reset were verified; the complete browser account-switch sequence was not automated. This affects successive identities using the same running browser tab, not separate browsers remotely.

**What I would change:** cancel in-flight queries and clear protected data on identity changes; include archive and viewer/session identity in protected keys, or recreate the provider per authenticated identity. Clear identity-specific recent-search/display state as appropriate. Add same-tab family-switch and admin-to-co-author regressions. Query keys define cache identity: [TanStack guidance](https://tanstack.com/query/v4/docs/framework/react/guides/query-keys).

**4. HIGH — Revoking a device does not revoke its management writes**

Location: [backend/src/middleware/auth.ts:713](/Users/elixir/Movies/RECALL/backend/src/middleware/auth.ts:713).

The device/profile branch of `requireRole` verifies the cookie and reloads the person, but never reloads the installation to check `revoked_at`. The stricter installation verification exists in `requireDevice`, which these write routes do not invoke.

Evidence: a revoked installation received `401` when reading settings, but the same device/profile cookies successfully changed a person's visibility (`200`). The write executed without any installation query.

**What I would change:** require a live, archive-matching installation for every management request using a device/profile pair. Share the verifier with display access, while keeping offline display allowances explicitly unavailable to management. Test replay of copied cookies after retiring, replacing and signing out a device. The attacker would need an existing valid cookie pair; this is a revocation bypass, not anonymous access.

**5. HIGH — Demoted or deactivated device admins retain private read privileges**

Locations: [backend/src/middleware/auth.ts:612](/Users/elixir/Movies/RECALL/backend/src/middleware/auth.ts:612), [backend/src/routes/people.ts:34](/Users/elixir/Movies/RECALL/backend/src/routes/people.ts:34), [backend/src/routes/settings.ts:59](/Users/elixir/Movies/RECALL/backend/src/routes/settings.ts:59).

`actingProfile` checks the JWT and family cutoff but returns the role stored in the device-profile token without re-reading the person's current role/status. Read routes trust that result when selecting admin-only contact details, notes and delivery addresses. Write authorization does reload the person, creating inconsistent permissions.

Evidence: with a valid old admin token and the current person changed to co-author, deactivated, or remembered, the people read still selected `admin_note` and `contact_number` in the admin column set and returned `200`.

**What I would change:** resolve current role, active status, archive membership and deletion state before granting privileged reads. Treat the JWT as identity evidence, not current authorization. Keep the limited anonymous display payload separate. The exposure lasts while the old JWT remains usable unless another cutoff invalidates it.

**6. HIGH — Current production dependency versions have high-severity advisories**

Locations: [backend/package-lock.json:3701](/Users/elixir/Movies/RECALL/backend/package-lock.json:3701), [backend/package-lock.json:4192](/Users/elixir/Movies/RECALL/backend/package-lock.json:4192), [backend/package-lock.json:3768](/Users/elixir/Movies/RECALL/backend/package-lock.json:3768).

The lockfile contains `multer 2.2.0`, `sharp 0.34.5`, and `nodemailer 9.0.4`, all flagged high by the current npm audit. Multer's maintainer documents a crafted multipart-field process crash affecting versions below 2.3.0: [maintainer advisory](https://github.com/expressjs/multer/security/advisories/GHSA-wc9g-mqfw-jrwm). Recall authenticates uploads before Multer, which reduces exposure to authorized uploaders; the advisory's generic unauthenticated wording must not be applied unchanged to this application. Other Multer advisories have different prerequisites, including one concerning async `fileFilter`, which this application does not configure.

Sharp processes uploaded images for thumbnails and has native-library advisories: [maintainer advisory](https://github.com/lovell/sharp/security/advisories/GHSA-f88m-g3jw-g9cj). Exploitability of every reported image format and Nodemailer advisory was not established. The frontend's high `js-yaml` finding is in development tooling, not evidence of an executable vulnerability in the shipped static UI; Vitest findings are also development dependencies.

**What I would change:** upgrade the affected packages to versions clear of the current advisories, regenerate lockfiles deliberately, and retest malformed uploads, HEIC conversion, thumbnails and email. Do not run a blind force-fix: the audit proposes a version-range change for Sharp. Rebuild the production image so installed code actually changes. Add automated dependency checks; the README's older zero-vulnerability claim is no longer current.

**7. MEDIUM — A remembered profile can reactivate itself through the kiosk unlock route**

Location: [backend/src/routes/auth.ts:180](/Users/elixir/Movies/RECALL/backend/src/routes/auth.ts:180), [backend/src/routes/auth.ts:225](/Users/elixir/Movies/RECALL/backend/src/routes/auth.ts:225).

Unlock refuses `deactivated`, but not `remembered`. A successful PIN check then unconditionally sets `status: 'active'`. This defeats the stated rule that a remembered profile cannot sign in.

Evidence: a remembered admin with a real Argon2 PIN hash unlocked successfully, received a profile cookie, and issued an update restoring active status. It requires an authorized device/context and the profile's PIN where one exists.

**What I would change:** use one explicit allowed-status rule across both unlock paths, and keep account reactivation as a separate administrator operation. Test both deactivated and remembered states at login as well as on subsequent protected requests.

**8. MEDIUM — Sign-out can report success when server-side revocation failed**

Locations: [backend/src/routes/auth.ts:358](/Users/elixir/Movies/RECALL/backend/src/routes/auth.ts:358), [backend/src/routes/auth.ts:375](/Users/elixir/Movies/RECALL/backend/src/routes/auth.ts:375), [backend/src/services/familyAuth.ts:296](/Users/elixir/Movies/RECALL/backend/src/services/familyAuth.ts:296), [backend/src/routes/family.ts:696](/Users/elixir/Movies/RECALL/backend/src/routes/family.ts:696).

Device revocation and individual family-session revocation ignore Supabase's returned error. Profile sign-out also ignores the boolean result from `demoteSession`. Some paths therefore clear a local cookie and announce success while the server-side credential remains valid; a failed family demotion can leave that same browser elevated.

Evidence: injecting an installation-revocation database failure still produced `200 {ok:true}`. The family paths were confirmed by source inspection. Separately, local profile sign-out only clears its JWT cookie; a copied profile token remains valid alongside a valid device token until expiry/cutoff.

**What I would change:** make revocation helpers return checked results, avoid claiming successful server revocation when it failed, and add a server-side session identifier/version for revocable device-profile sessions. Preserve the trusted display while invalidating management identity. [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) calls for server-side invalidation on logout.

**9. HIGH reliability — Owner dashboard violates React's hook ordering**

Location: [frontend/src/pages/owner/OwnerDashboard.tsx:1020](/Users/elixir/Movies/RECALL/frontend/src/pages/owner/OwnerDashboard.tsx:1020), with the conditional hook at [line 1040](/Users/elixir/Movies/RECALL/frontend/src/pages/owner/OwnerDashboard.tsx:1040).

The component returns early while the families request is pending or failed, then calls `useWorkspaceTheme()` only once data succeeds. That hook contains state/effect hooks. An ordinary pending-to-success transition therefore changes the hook sequence and can crash the page. No production route error boundary was found to contain this failure; the development gallery has its own boundary.

Evidence: the production component fails `react-hooks/rules-of-hooks` in lint; source inspection confirms the transition. This was not reproduced in an authenticated live browser. It remains a concrete code defect, not merely stylistic advice: [React rules](https://react.dev/reference/rules/rules-of-hooks).

**What I would change:** move all hooks before conditional returns, test a delayed successful owner response and error recovery, and add route-level error containment. Make lint a required deployment check.

**10. MEDIUM reliability — Normal desktop photo batches are rejected**

Locations: [backend/src/middleware/upload.ts:105](/Users/elixir/Movies/RECALL/backend/src/middleware/upload.ts:105), [frontend/src/pages/AdminUpload.tsx:486](/Users/elixir/Movies/RECALL/frontend/src/pages/AdminUpload.tsx:486), [frontend/src/pages/admin/EditChannel.tsx:590](/Users/elixir/Movies/RECALL/frontend/src/pages/admin/EditChannel.tsx:590).

The parser permits 20 files but only 20 text fields. Desktop creation sends five metadata fields for each photo plus `channel_id`; **four photos require 21 text fields**, even when the metadata is blank. Desktop editing sends two fields per new file, so ten photos likewise require 21 fields. The mobile uploader sends files individually and does not share this batch failure.

Evidence: a local four-file request using the desktop form's exact field layout returned `413 {error:'Upload refused.'}` before image validation. The files were tiny; the failure is metadata count, not byte size. Desktop creation has already created the channel before this upload fails.

**What I would change:** align bounded field/part limits with the supported file count or send one validated metadata document per request; keep byte/concurrency limits. Test the actual form contract at 1, 4, 10 and 20 files, and ensure retries reuse the already-created channel.

**Additional security improvements and conditional risks**

- **Legacy owner authorization fallback:** [middleware/auth.ts:829](/Users/elixir/Movies/RECALL/backend/src/middleware/auth.ts:829) accepts an archive-bearing profile JWT alone if the associated family has `platform_owner=true`, without checking current profile status or logout/password cutoff. An isolated legacy-data fixture reproduced this. The current grant script deliberately creates an owner with `archive_id=null`, so this is conditional on legacy/misconfigured owner data, not a demonstrated bypass of the intended production owner account. Remove the fallback and accept only a verified owner session.
- **Owner-account protection:** [routes/family.ts:112](/Users/elixir/Movies/RECALL/backend/src/routes/family.ts:112) uses the owner password as the whole credential. The owner can now export complete archives at [routes/owner.ts:967](/Users/elixir/Movies/RECALL/backend/src/routes/owner.ts:967). Add MFA/passkeys and recent reauthentication for bulk export and other sensitive owner actions; log these actions without logging archive contents or secrets. Old comments describing an owner who can never read content no longer describe the export feature.
- **Website CSP is incomplete for script protection:** [frontend/public/_headers:15](/Users/elixir/Movies/RECALL/frontend/public/_headers:15) and the live response contain only `frame-ancestors 'none'` as CSP. That prevents framing but sets no script-execution or connection restrictions. Introduce a tested, initially report-only policy covering script sources, connections, objects, base URLs and forms, accommodating the application's required blob media. This is defence in depth; no stored-XSS exploit was established. [OWASP CSP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html).
- **Rate limits are process-local:** [app.ts:114](/Users/elixir/Movies/RECALL/backend/src/app.ts:114) and [routes/family.ts:55](/Users/elixir/Movies/RECALL/backend/src/routes/family.ts:55) use the default in-memory store. Counters multiply across replicas and reset on restart. Add shared/gateway limits and account/recipient-aware limits for password attempts, recovery and email verification; verify the actual trusted-proxy configuration and origin-bypass paths. Existing PIN and invitation database controls should be retained. Production gateway protections were not inspected.
- **Thumbnail memory is not bounded by the cache cap:** [routes/media.ts:162](/Users/elixir/Movies/RECALL/backend/src/routes/media.ts:162) collects original image streams into whole buffers before resizing. The 64 MB cache cap limits retained entries, not simultaneous decode/buffer work; the 4-request upload gate does not limit these reads. Use bounded image-processing concurrency, decoded-pixel limits and stream/operation timeouts; load-test with large accepted images. No production stress test was performed.
- **Kiosk credentials need an explicit deployment boundary:** [config/env.ts:62](/Users/elixir/Movies/RECALL/backend/src/config/env.ts:62) and [config/supabase.ts:7](/Users/elixir/Movies/RECALL/backend/src/config/supabase.ts:7) use a service-role credential for this backend, including kiosk mode. If a customer-controlled kiosk receives the shared production service-role key, its physical owner could extract a credential that bypasses RLS across families. Do not ship that shared key: use an archive-scoped device credential and a server-side sync API. This is a conditional deployment risk, not a claim that currently deployed browser-only screens contain the key.

- **Offline kiosk startup conflicts with the preflight:** [server.ts:39](/Users/elixir/Movies/RECALL/backend/src/server.ts:39) runs database checks before listening, and [schemaPreflight.ts:117](/Users/elixir/Movies/RECALL/backend/src/services/schemaPreflight.ts:117) refuses startup unless development/test is explicitly selected. It does not distinguish a production kiosk with a validated local cache from the shared cloud API. A database outage can therefore prevent a production kiosk from starting at all, even when its media is cached. Separate a confirmed schema mismatch from temporary connectivity failure and define a tested, limited cached-start path for kiosks. This is confirmed control-flow analysis, not a physical-device outage test.

**Release assurance still needed**

The existing suite has valuable protections for tenant scoping, uploads, recovery and privacy, but its mocks do not implement PostgreSQL filtering/constraints and cannot prove installed RLS or RPC privileges. One concrete false-positive test is [platformOwner.test.ts:112](/Users/elixir/Movies/RECALL/backend/src/__tests__/platformOwner.test.ts:112): it requests `/api/media/file/:id`, while the real route is `/api/media/:id/file`; its refusal can therefore be an unrelated `404`. Exercise actual registered routes with an authorized success control and forbidden-user control.

The release script [scripts/verify.sh](/Users/elixir/Movies/RECALL/scripts/verify.sh) would not pass today because audit and lint fail. Require the gate in the deployment path. Add the missing adversarial cases above and a small browser suite for login, profile switching, owner loading, uploads and sign-out. The existing development galleries and source-scanning tests do not replace these end-to-end transitions.

The fresh-install instructions also lag the application: [supabase/schema.sql](/Users/elixir/Movies/RECALL/supabase/schema.sql) defines the old core, while today's application depends on the later migrations. [Migration 038](/Users/elixir/Movies/RECALL/supabase/migrations/038_database_enforces_tenancy.sql:122) deliberately reports some constraint failures without aborting the whole migration, and the startup preflight checks column selections, not all tenant constraints/RLS/function grants. Verify the installed database state explicitly and demonstrate a clean rebuild in a disposable project. Do not run the destructive staging suite against production.

Before giving a production sign-off, verify the deployed revision/dependency versions, actual database policies and grants, credential handling, owner-account protections, monitoring/alerts, and a successful restoration of both database records and storage objects. `/health` currently proves that the HTTP process answers, not that storage, email or all database operations work. Those are outstanding verification tasks, not findings that these services are currently broken.

**Recommended order:** address the public crash immediately; then channel visibility, identity-cache isolation and session revocation/current-role checks; update vulnerable runtime packages; fix owner loading and normal upload batches; finish logout/status edge cases; then pass the release gate and verify the live configuration. The application has useful security foundations—private buckets, server-side credentials, scoped data access, Argon2, opaque family sessions, origin checks and upload limits—but the confirmed gaps prevent an honest “ready and secure” sign-off today.

Temporary reproduction evidence is available locally at `/tmp/recall-security-review/backend/src/__tests__/audit-reproductions.test.ts`, `/tmp/recall-security-crash.log`, `/tmp/recall-security-cache.log`, `/tmp/recall-security-reproductions.log`, `/tmp/recall-security-backend-audit.json`, and `/tmp/recall-security-frontend-audit.json`. These contain synthetic test data, not customer records.
