# Recall — Pricing Architecture

*Rewritten 27 August 2026 on Andy's structure. Supersedes the four-level ladder of 21 August. One system, three access configurations, one subscription with three frequencies. Every configuration profitable on its own sale. No debt, no inventory financing.*

---

> ⚠️ **SUPERSEDED IN PART — 17 Sept 2026.** Migration `057_two_ways_to_hold_it.sql` retired the
> four-tier ladder below. The product now sells **two configurations — Recall (digital, her own
> screen) and Recall Dock (media hub, keyboard, connected-card reader) — both €25/month or €275/year
> (one month free)**, with the Dock's device cost confirmed at invoice because its landed cost is not
> settled. A reader or keyboard alone becomes a package on top of Recall later, not a tier.
> The margin tables, postcard economics, stock rules and hardware sections below remain valid.
> The home service built on this pricing is `24-recall-archive-service.md`.


## The mechanism this is built around

The business model is not a subscription to storage. It is a loop:

> **Family contributes → the archive grows → the person uses it → the family sees it working → the family contributes again.**

Everything priced below exists to keep that loop turning. The postcard is what gives it a physical heartbeat: something arrives in a letterbox, the person puts it on Recall, and a digital world opens. Old-school connection, new-school access.

This matters commercially because it answers the question every investor asks silently about a memory archive: *why is anyone still paying in month eight?* An archive is finished once it is built. A loop is not.

---

## 1. Every signup carries a one-time fee

Decided 27 August 2026. The fee is not optional and not a discount lever. It brings money in **before** hardware is ordered, so growth never needs working capital, and it filters out families who will never build an archive.

Market research (`17-signup-fee-research.md`) confirms this is normal practice rather than a barrier: Dutch and Belgian home-care services charge €28–75 one-time, and Compaan charges €59 simply to come and set a tablet up.

**Internal note, never said to a family:** the fee is also what covers hosting, the first card pack and payment processing for the early years, so the monthly subscription is close to clean margin rather than paying for infrastructure. This is reasoning for our own model. It is never a promise on a pricing page, because "includes three years of storage" would be prepaid service and would create a refund argument the day someone cancels.

---

## 2. The four tiers

| | Upfront | Monthly | What arrives | Hardware |
|---|---|---|---|---|
| **Recall Archive** | **€49** | **€20** | 1 printed card / month | None — their own screen |
| **Recall Control** | **€160** *(confirmed 27 Aug — the deck showed €120 in error)* | **€20** | 1 printed card / month | The Recall Control |
| **Recall Connect** | **€200** | **€29** | 1 card / week | Control + NFC |
| **Recall Dock** | **€390** | **€35** | 1 NFC card / week | Computer, reader, control in one |

Every tier includes: the personal archive, family curation, channels, photos, video, music, stories and information, remote family updates, storage and software updates, and **a physical connection arriving in the post.**

**The monthly is pinned to the configuration, not chosen freely.** This removes the dependency problem in one move: an NFC card is inert without NFC hardware, so €35 can only ever belong to a household that owns it. It also means each hardware step unlocks a better subscription, which raises lifetime value rather than just moving a box.

**Never label a tier "with postcard."** Every tier has one. The ladder is frequency and interaction method. A "+ post" label would tell the reader the base tier has nothing arriving, which is the opposite of the argument.

### The €49 tier exists to keep a door open

A family that decides today can start today, with the screen and keyboard they already own. Without it, the cheapest way into Recall is €180 in month one, and the zero-friction path that made the whole ladder work disappears.

€49 is anchored on the market band, not on a measured conversion effect. Treat it as a priced hypothesis and watch what the first twenty families do with it. Name it for what the family receives — *setup and your first memories* — never "signup fee."

### The margin behind each subscription

| Tier | Annual subscription | Card cost / year | Gross |
|---|---|---|---|
| €20 · 12 printed @ ~€2.10 | €240 | €25 | €215 |
| €29 · 52 printed @ ~€2.10 | €348 | €109 | €239 |
| €35 · 52 NFC @ €3.20–4.30 | €420 | €166–224 | €196–254 |

**Watch the third row.** Weekly NFC is the only tier where postage moves the gross materially. Fifty cents more per item costs €26 a year there and nothing worth noticing at €20. Review it if Bpost raises rates.

### The sentence nobody else in this market says

| | First month | Over 24 months |
|---|---|---|
| enna, self-payer | €34.80 | €722 |
| Recall Control | €180.00 | **€640** |

Recall is €82 cheaper across a realistic customer lifetime and five times more expensive on the day the family decides. Quote the two-year number. Families buying for a parent with dementia are not thinking in months, and no competitor advertises a lifetime cost.

---

## 2b. À la carte — extra cards beyond the included cadence

*Decided in direction 27 Aug (owner), prices researched same day (TouchNote $4.49/card single, Moonpig $2.99, Greetz ≈€5.19 incl. stamp, enna cards €1.99–6.99 + €1 shipping).*

Every tier includes its cadence (monthly at €20, weekly above). Beyond that, extra sends are ordered any time and **invoiced together at month-end**:

| | Price | Landed cost | Gross |
|---|---|---|---|
| **Extra printed postcard** | **€3.99** | ~€2.10 | ~€1.90 |
| **Extra connected card** (Connect/Dock households only) | **€7.95** | €3.20–4.30 | €3.65–4.75 |

**Why €3.99 printed:** dead-centre of the market (TouchNote's single-card price, above Moonpig, below Greetz) for a card that is more personal than any of them. Keep the ritual affordable — the printed card is the loop's heartbeat, not the profit centre.

**Why €7.95 connected, not €5–6:** at €5 the margin is €0.70–1.80, thin enough that one postage rise eats it. And the comparison holds: enna sells *generic* command cards at €5.99–6.99 plus shipping; a Recall connected card is paired to one person's own channel and is a keepsake. Premium object, premium price. If a luxury line is wanted later (thicker stock, gift envelope), €9.95 is the slot — test it, don't presume it.

**Guardrail:** connected extras are only offerable to households with NFC hardware (Connect/Dock) — same dependency rule as the €35 tier.

**Not decided, flagged:** "one order a week included" for every tier would collapse the €29 tier's reason to exist and add ~€84/year of cost to the €20 tier. Current inclusion stands (monthly at base, weekly above) unless the owner explicitly re-decides it.

## 3. The hardware — one system, three ways in

Not three products. **Three configurations, each superseding the last.** The Dock already contains the Control and the reader, so a customer never owns two of these at once. Nothing is ever sold "together."

### 01 · THE RECALL CONTROL — €99

The entry point. A configured Recall control for the screen the person already owns.

- Large physical buttons, high contrast
- Channel numbers
- Navigation, Home, Volume
- One clearly marked power key, physically separated from the number block so it can never be hit while dialling
- Printed visual guide

Plugs in by USB to a PC, laptop, mini-PC or TV box. Plain HID, no driver anywhere.

**Landed cost €25–30 at 50 units. Roughly 3.3–4× at €99.**

**The €12 problem, and it is real.** A buyer can search "numeric keypad" and find one for €12. So it is never sold as a keypad. It is *the Recall Control*: a ready-to-use interface designed around cognitive accessibility, configured, labelled and tested, with the guide. The page must make that difference visible in the first sentence, not in the small print.

### 02 · CONTROL + NFC — €149

The simpler upgrade. Everything in 01, plus card access: place a Recall card and its channel opens.

**Never sold standalone.** On its own an NFC reader is a box that does nothing — no way to reach the screen, no way to navigate. Sold alone it produces one support ticket per unit: *"I plugged it in and nothing happened."*

**Landed cost: Control €25–30 plus reader €25–35 ≈ €50–65. Roughly 2.3–3× at €149.**

### 03 · THE RECALL DOCK — €399

The complete experience. Computer, NFC reader and control in one dedicated object. Works with a compatible display. The dock becomes the physical home of Recall.

**Landed cost €150–200. Roughly 2–2.7× at €399.**

---

## ⚠️ One thing still to fix

**The margin rate on the Dock.** At €390 against €150–200 landed the Dock runs at roughly 2–2.6×, against 5–6× on the Control and 3–4× on Connect. It is still the weakest step, and production cost is not yet decided. €350 would make it worse — 1.75–2.3× — so €390 is the floor, not the target. Settle the real production cost before this number goes on a page.

**Already fixed by the 27 August numbers:** the margin rate now rises correctly through the first two steps, which it did not under the €99 / €149 structure.

## 4. Do not sell the screen

The line is: **works with the screen you already own.** And separately, for families who need one, Recall recommends compatible displays.

Never manufacture, stock or ship them. Margins on displays are around five percent, and reselling one means inheriting warranty, returns and shipping on a fifteen-kilo object. Recommending costs nothing and carries no risk.

---

## 5. When to commit to stock

Unchanged, and stricter than before.

- **Build to order** until one configuration sells repeatedly to people we do not know.
- No batch manufacturing until **ten to twenty strangers have paid** and **at least five are still using it after ninety days**. Not friends, not family, not accelerator contacts.
- Buy a batch only when paid orders already cover most of it *and* the unit cost falls enough at that volume to matter.
- **One exception: Controls.** At €8–10 each, holding twenty risks €200. That is not inventory, it is a shelf.

---

## 6. Care organisations — later

Unchanged in substance, deliberately unpriced here. Care organisations approve equipment from a capital line more easily than a subscription, so the shape is a one-time installation fee plus a per-site or per-client licence. Aim at €150–250 installation and €199 per site per month, or €40–80 per client per month in Dutch home care.

**What never to do:** carry their hardware logistics, warranty and servicing. That is precisely what put the largest company in dementia technology into negative equity.

Not touched until the family product works.

---

## What this architecture does to the risks

- **No debt, no inventory trap.** The €20 tier needs no hardware at all. Every configuration is built to order.
- **Profitable on every sale.** Each configuration carries its own markup; the subscription is not subsidising the box.
- **A reason to come back.** The loop, with the postcard as its heartbeat.
- **No single payer.** Families at every tier, organisations later, one platform underneath.
