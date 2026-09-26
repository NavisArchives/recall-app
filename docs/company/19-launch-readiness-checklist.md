# Launch Readiness — Manual Inspection Checklist

*Written 27 Aug 2026. Target: launch in ~2 weeks (≈10 September). This is Andy's walk-through list — every item is something to SEE with your own eyes, as a stranger would. Build work that falls out of it becomes missions; this document is the inspection, not the backlog (that is `20-product-backlog.md`).*

**The rule for this whole list: do it as a stranger.** New browser profile, no cookies, phone in hand. The moment you use knowledge a new family would not have, the test is void.

---

## A. Blockers found by code scan (fix before anything below matters)

- [ ] **Transactional email sends in production.** No email has ever left production (M233). Test with a real outside address: request-invite confirmation, founding invite, password reset. All three arrive, render on a phone, and don't land in spam.
- [ ] **Migrations 044–046 actually run against production.** The 21 Aug deploy hold said 044/045 unrun; 046 has since appeared. Verify with the recall-db agent what production is missing, run them, lift or restate the hold.
- [ ] **Scratch fixture family retired from production** (M99). Their PINs travel in pushed git history (M187). No test family, no test PINs, no demo archive reachable once a stranger can sign in.
- [ ] **Payment: DECIDED — manual invoices.** Write the exact script: Andy approves → invoice sent (from what template, with what company details) → paid → activated. Decide what happens at 7 days unpaid. Integrated checkout waits for the BV + Mollie.

## B. First contact — the landing and invite flow

- [ ] Open recall.family cold on a phone. Within 10 seconds: do you know what this is, who it is for, and what it costs? (Pricing is currently nowhere — decide where it lives.)
- [ ] The four-tier offer is visible somewhere a family can find: €49 software-only / €160 Control / €200 Connect / €390 Dock, each "then €X/month". Postcards described as included, monthly at base.
- [ ] Every card mention says **postcards / Recall cards** — the word NFC appears only as the "connected" option on the ordering page, never as the product. (Today the UI says "NFC Cards" in 21 places.)
- [ ] Request-invite form: submit as a stranger. What happens? You get an email (see A), and Andy gets notified — verify both ends.
- [ ] Typos, tone, and language pass on every public page — **in BOTH languages (decided: English + Dutch at launch).** Every inspection walk in this document happens twice, once per language.
- [ ] Photos/names: Christine's face or name appears nowhere public without the signed consent page.

## C. Onboarding — walk the whole path as a new family

- [ ] Accept a founding invite from the email link on a phone. Every step to a created account works without help.
- [ ] Create the archive, add a person, build the first channel with 5 photos and a video. Time it. If it takes you more than 20 minutes, a stranger gives up.
- [ ] Upload edge cases: HEIC photo from an iPhone, 40MB video, a PDF, a file that is secretly the wrong type (magic-bytes check should refuse it politely).
- [ ] Invite a second family member (co-author). Their whole path works too.
- [ ] Password reset, from "forgot" to signed back in, on a phone.
- [ ] Sign in on the display device: device session survives a reboot; channel number entry opens the right channel; reserved numbers (00/10/98/99) behave.
- [ ] The kiosk never scrolls, on the actual screen size a family would use.

## D. The workspace — every admin page, as a fresh family (not Christine's data)

- [ ] Overview, Channels (create/edit/delete/restore), Cards, Contributors, Invite, Insights, Activity, Settings, My Info, Shelf, Ask — open each with a NEW family's empty archive. Empty states make sense, nothing says "Christine", nothing errors.
- [ ] Insights page with near-zero data: does it look broken or gracefully sparse?
- [ ] Every page on a phone width. Family admins will run this from their phone.
- [ ] French string hunt one more time — a French string anywhere is a bug (M28); grep is a false-negative machine, so look at rendered pages, not just source.

## E. Trust, legal, money

- [ ] Privacy policy + terms of service exist, linked in footer, and honestly describe: what data, where stored (Supabase/EU?), who can see it, deletion on request, the postcard address use.
- [ ] Cookie situation: if only essential cookies, say so; no banner needed is itself a decision to verify.
- [ ] Company identity on the site: who is the seller (Recall is not yet incorporated; the Belgian BV is founded before the imec programme starts. Open question for the accountant: which entity is the seller before the BV exists), contact address, support email that a human reads.
- [ ] The price a family pays matches the deck and the applications (€160 Control confirmed).
- [ ] Refund/cancel wording: monthly, cancel anytime, bereavement policy stated (stop immediately, export the archive).
- [ ] VAT question parked with the accountant: selling B2C in Belgium before the BV exists. Open question for the accountant: which entity invoices before the BV exists, how VAT works before incorporation, and into which Belgian (SEPA) account families pay. (Ask in the BV meeting; do not improvise.)

## F. Operations — the day after launch

- [ ] Error monitoring: when a stranger hits a 500 at 21:00, how do you find out? (Right now: you don't.)
- [ ] Backups: verify a restore actually works once, before there is data you can't lose.
- [ ] Backend deploy path (api.recall.family plan) tested end to end; frontend and backend ship as one piece per the standing rule.
- [ ] Uptime check on the display path specifically — her screen failing silently is the worst failure mode.
- [ ] Support loop: where do bug reports land, who answers, what is the promise (24h?).
- [ ] Load sanity: 10 families uploading simultaneously will not fall over (one evening's test).

## G. Security invariants spot-check (run the recall-security agent, then verify by hand)

- [ ] Anonymous requests to every API route → 401, never data.
- [ ] Supabase keys reachable only from backend; browser network tab shows zero Supabase calls.
- [ ] A co-author of family A cannot see family B (two test archives, try).
- [ ] Contact details never reach the display DTOs.
- [ ] Uploads validated by magic bytes; 50MB/20-file limits hold.

---

## The order I would do this in

Week 1: Section A entirely + payment decision + naming rename (NFC→postcards) + pricing/ordering page + B and C walks with fixes.
Week 2: D sweep, E legal pages, F ops, G security pass, then one full stranger-walk end to end on the final build.

**Definition of launched:** a family Andy has never met can go from the landing page to a paid archive with one channel and one scheduled postcard, without Andy touching anything except approving the invite.
