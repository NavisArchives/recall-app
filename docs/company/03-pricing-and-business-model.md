# Recall — Pricing & Business Model
*Decided direction as of 18 August 2026. Review status: DRAFT — numbers to confirm with Andy.*

## The offer

- **Standard:** €399 starter kit (dock + remote + cards, pre-installed) + **€17.50/month** (band €15–20), monthly, cancel anytime.
- **Door-to-door / rental framing:** **€29–35/month all-in, nothing upfront** — the strongest kitchen-table close (matches Enna/GrandPad/Komp framing). Same economics over an 18–30 month lifetime.
- Benchmarks that support this: Compaan €299 + €12.95/mo · Komp ~€820 + ~€25/mo · personal alarms BE/NL €20–35/mo · WTP median ~€17/mo.

## The archiving-preorder model (Andy's idea — adopted)

1. Family pays €399 at signup (Bancontact QR at the kitchen table — money arrives before any parts are bought).
2. Family workspace opens same day. **2–4 weeks guided archive-filling**: "this week: 5 channels about her childhood." 10 channels minimum to ship, 20 recommended.
3. We print their personal photo-cards and pre-load the dock.
4. Dock arrives with her life already on it. **The screen is never empty on day one.**
5. Subscription starts the day the dock ships.

Why it works: zero working capital per unit, serious families self-select, and the archiving weeks produce the photos needed for card printing anyway.

## Payments (researched, decided: Mollie)

- First payment via **Bancontact QR** (or iDEAL in NL) simultaneously collects the startup fee **and creates the SEPA direct-debit mandate**.
- Mollie Subscriptions API then debits monthly automatically: €0.35/debit, ~3% failure rate, zero manual reminders.
- Annual option: bank transfer at ~10% off with **pro-rata bereavement refund promise** in writing.
- Compliance: 21% VAT on both; kitchen-table sale = off-premises contract → 14-day withdrawal + info in durable form; open-ended monthly subscription; one-click cancellation; **explicit generous bereavement policy at signup** (stop immediately + archive export).

## Churn design (the structural reality)

- Median survival post-diagnosis ~4.7y; nursing-home admission ~3.3y → model **18–30 months lifetime, LTV €270–450**.
- CAC ceiling ~€100–150 → referral channels, not paid ads.
- Extend lifetime: **archive portability to the nursing home** ("the archive moves with her") and a **memorial/keepsake tier** after death — retention nobody else offers.

## Channels (in order of leverage)

1. **Casemanagers dementie (NL)** + expertisecentra dementie (Flanders) — trusted advisors, refer repeatedly, CAC ≈ €0.
2. **Mutualiteit zorgwinkels** (CM/Goed, Helan, VNZ) + Dutch thuiszorgwinkels (Vegro, Medipoint) — already rent monthly-fee devices to this demographic.
3. Specialist shops/directories: dementie-winkel.nl, Thuisleefgids, Alzheimer Nederland webshop; Alzheimer Liga Vlaanderen as content partner.
4. Caregiver Facebook groups — founder-as-carer storytelling; harvest reviews (87% of families read reviews).
5. **Door-to-door via /owner** — only with same-day hardware install; use the rental framing.
6. Municipalities/care homes — later, from consumer traction.

## Reimbursement position

Don't chase it. Stay a non-medical wellbeing product (no "slows decline" claims → no MDR). Sell against the family's **Flemish zorgbudget (€140/month, unconditional)**: "one tenth of the zorgbudget." Institutions are referral channels, not payers. (Full reasoning in 01-market-analysis.md — the Dthera lesson.)
