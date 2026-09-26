# Recall at imec.istart, autumn 2026: the strategy (truth-first)

> **Status, 26 September 2026 (afternoon).** This strategy was produced by a research run of about 110 agents: seven external research passes with sceptical re-checks, six readings of the company documents and code, three independent strategies (jury-first, truth-first, research-first) scored by two judges, then a synthesis revised after a completeness review. Truth-first won (76, against 71 and 67). imec's rules on the use of funds, the attachments, the deadline and foreign companies were then re-read on imec's own Belgium page.
>
> **Already done:** the /research page and the landing question (commit b279b59); Pitch_deck_G (unnamed, the default) and Pitch_deck_G_named in the iCloud STARTUP folder, built to §5 and to `28-pitch-pack-v5.md`; the answer bank in `27`; the plan in `29`.
>
> **Where this departs from the owner's brief, and why:** Level 2 is presented as the research question at about 20% of the pitch, not as the whole thesis, because imec's first gate is a working proof of concept and Level 2 has none (§1). The talking face on the dock is dropped: no study has tested avatars with people living with dementia, it would cost $30–110 a month per household, and a face invites the deception and deep-fake questions the AI Act now asks (§7, §8). The dock answers with her own photographs instead. Both can be reopened if the living lab gives reason to.


*Written Saturday 26 September 2026 for Andy (founder), Víctor, Hajar and Sandeep. The call closes Wednesday 30 September. Submit by **Tuesday 29 September at 20:00**, with a hard stop at 23:00 that evening, because the strictest reading of "midnight" is 00:00 on 30 September ([imec.istart apply page](https://www.imecistart.com/en/apply)). Internal sources are linked to `docs/company/`. External facts are the ones the dossier verified or sourced. Anything marked* target *or* decision *is a recommendation, not a fact.*

**Where this report goes beyond the dossier.** Three facts were checked in the repository on 26 Sep and supersede the dossier:
- The Level 2 section for families now lives on its own page, **/research** (commit b279b59, 26 Sep), linked from the footer and from a new "Does Recall use artificial intelligence?" question on the landing page, whose answer starts with "No". It is not on the landing page, per DOC 09, 11 and 20; moving it there is one line and the owner's call. Its copy follows §7: no date, no face, "it always says it is a computer".
- `backend/src/routes/search.ts` (M104) is a read-only, archive-scoped retrieval route with provenance.
- The backend has no LLM dependency. This answers open question 14: no language model runs in the product.

---

## 1. Executive answer (one page)

**What to do.** Apply to imec.istart this week as **one company, Recall**, with this order of argument:

1. **Level 1 is the front page and the proof.** A personal archive the family builds remotely, opened by the person with a number, a remote or a card on a familiar screen. A woman living with dementia used it at home for six months with 15 personalised channels. There are no paying customers yet, and we say so in the first line of Traction.
2. **Level 2 is the research question, and it is labelled that way everywhere.** Can the same archive answer her through objects she already knows (a telephone, a radio, the dock), with the conversation started, paced and ended by her? It gets one new slide, one roadmap row and one card in the ask: **at most 20% of the spoken pitch**, the top of the 15-20% band agreed in [09-vision-and-roadmap](docs/company/09-vision-and-roadmap.md). It is never on the cover and never priced as a product.
3. **The 2024 finding is narrowed, not defended.** "Voice assistants and AI failed her completely" becomes: *two command-based voice assistants failed her; familiar keys on a familiar screen passed.* The narrowing is the story. It explains why Level 2 starts from a handset she lifts and a dial she turns, not a smart speaker.

**A note on the founder's framing.** The brief asks for Level 2 to be the startup thesis presented to imec. DOC 09 agreed the opposite: vision at 15-20% of any pitch, "never the front page", and Level 2 funded only after Level 1 produces data. This report keeps that agreement, because imec's first gate is a working proof of concept and Level 2 has none. Making Level 2 the thesis would be an explicit reversal of DOC 09. That is the founder's call to make in writing, and this report recommends against it for this call.

**The nine decisions.**

| # | Decision | Why |
|---|---|---|
| 1 | Level 1 first; Level 2 as research, at most 20% of pitch time | imec rejects ideas without a working proof of concept, and it also scores "technological inventiveness". An archive plus a keypad alone risks the me-too exclusion next to enna ([imec.istart apply](https://www.imecistart.com/en/apply); dossier §12.1-12.2). 20% stays inside DOC 09 |
| 2 | **Dementia first, and only dementia until families pay.** No "older adults who can use a telephone" market line anywhere | Standing decision ([14-strategy-status-and-options](docs/company/14-strategy-status-and-options.md) §4). Startup Genome traces 74% of failures to premature broadening |
| 3 | **The telephone is a number input before it talks.** Dial 02 and channel 02 opens, with no AI | The display already treats typed digits as input, so the dial is Level 1 hardware. It is also the live jury demo that cannot fail |
| 4 | **The dialled channel bounds the conversation.** Retrieval is limited to the channel she dials, so every answer traces to something her family put there | This turns "one company" into a technical claim: every channel a family builds for Level 1 is a bounded context Level 2 can be limited to |
| 5 | **The radio is the first Level 2 pilot. No microphone.** Stories are prepared in advance and approved by the family | It needs no speech recognition and keeps VLAIO Track 4 intact. The talking telephone is the study. The dock answers with her own photographs, **never a synthetic face** |
| 6 | **The €100k follows imec's rules.** No founder salary, product development at 27%, Dock tooling excluded until families pay | The imec FAQ caps product development at 30% and forbids founder salaries from the initial €100k (dossier §1.6). The old plan put about €50k into founder runway ([13-application-answers](docs/company/13-application-answers.md)) |
| 7 | **Christine is not named with her surname, age or face in anything submitted** unless the signed consent page is in hand by Tuesday 12:00. Two deck variants are built | Only verbal consent exists (19 Aug). [DOC 19](docs/company/19-launch-readiness-checklist.md): "face or name appears nowhere public without the signed consent page" |
| 8 | **The Georgian entity is disclosed, not argued, and no attempt is wasted.** If imec says Georgia is an "other region" (Belgian HQ and VAT number needed *before* applying), do not submit. A project may be submitted at most twice, so an inadmissible file now plus a January file would use both attempts. Move to the January 2027 call with the BV founded; put October into Start it @KBC | The foreign-company rule is verified; how Georgia is classified is not. The two-submission rule is in the c.2020 manual and the FAQ (ask imec whether an inadmissible file counts). The January deadline conflicts (apply page 1-30 Jan, FAQ 28 Feb): plan on 30 Jan. If imec says the proof of concept is not enough, the 10-week **Launch Program** is the fallback |
| 9 | **All Recall IP goes into the BV before the investment.** Written confirmation from Erasmus Hogeschool Brussel on the 2024 thesis; assignment deeds from Andy and the Georgian registration, Sandeep (contractor) and Víctor (co-founder) | imec invests only "once the company is established and IP negotiations are complete", and scores "an idea of the actions needed on FTO and IPR" (§9) |

**Today, before anything else.**
- Email **Belgium@imecistart.com**. The Open Call platform shows a "Temporary Service Disruption" with no restoration estimate. Ask for:
  - the submission route;
  - how Georgia is classified, and whether a BV in formation can apply;
  - whether an inadmissible or withdrawn file counts toward the two-submission limit;
  - the January 2027 deadline (30 Jan or 28 Feb);
  - whether living-lab and research spend counts inside the 30% product-development cap;
  - the form's questions and word limits;
  - the exact cutoff time.
- Try **platform.imecistart.com** (formerly Innovatrix). It renders a "Welcome back to the new imec.istart platform" password-reset page, so it may still work while `/en/apply-autumn2026` is down. Andy resets his own password there if he has an account.
- Book a call at the [imec.istart calendar](https://content.imecistart.com/meetings/calendarimecistart/book-a-call-with-us).

**The one-liner.**
> Recall is a personal life archive for people living with dementia: the family builds it remotely, and the person opens any part of it with a single number on a familiar screen. We are now researching whether the same archive can answer her back through objects she already knows, paced by her and not by the machine.

---

## 2. The programme: imec.istart facts that matter (verified)

| Fact | Detail | Status |
|---|---|---|
| Call window | Belgium autumn call runs 1 to 30 Sep 2026, "(midnight)". The FAQ says "11:59 pm GMT+1", but Belgium is on CEST, so the latest safe reading is before 23:59 Brussels time (21:59 UTC) on 30 Sep. The strictest reading of "midnight" is 00:00 on 30 Sep, so we submit on 29 Sep | VERIFIED ([apply](https://www.imecistart.com/en/apply)) |
| Platform | `/en/apply-autumn2026` shows a service-disruption notice and names Belgium@imecistart.com. `platform.imecistart.com` renders a password-reset landing page. No extension has been published | VERIFIED (corrected) |
| Timeline | First selection 12 Oct · jury pitch 20-21 Oct · kick-off 27 Oct. No clash with Start it @KBC (pitch 14-15 Oct, selection 16 Oct, kick-off 28 Oct) | VERIFIED ([startit-x.com](https://startit-x.com)) |
| Team | "At least 2 co-founders, of which at least 1 is willing to commit full-time upon acceptance". Andy is full-time and Víctor is confirmed co-founder (16 Sep, part-time) | VERIFIED |
| Eligibility | Tech product, working proof of concept, complementary team, Belgian HQ (softened by the FAQ). "I have great idea! Is that enough? No" | VERIFIED |
| Launch Program | 10 weeks, for founders without a full proof of concept or a full team. Our fallback if the jury finds the PoC too thin | SOURCED |
| Foreign companies | Europe/USA/Canada must show a Belgian link. "Other regions" need the HQ moved and a Belgian VAT number *before applying*. Georgia is not classified. Unincorporated companies may apply, but investment happens only once the company exists and IP negotiations are complete | VERIFIED; the "conditional loan" and "two weeks to sign" claims are DROPPED |
| Attempts | "A project can be submitted at most twice" (c.2020 manual; the FAQ also says two applications are allowed and feedback is always given) | SOURCED (medium; ask imec) |
| Calls per year | 1-30 Sep; January (apply page 1-30 Jan, FAQ 28 Feb: CONFLICT, plan on 30 Jan); May 1-31 | VERIFIED |
| Company age | The c.2020 manual says under 2 years old at submission. The age of the Georgian registration is not recorded | SOURCED (medium) |
| Deal | €100k convertible loan, 20% discount, cap €2.5M (non-deeptech, about 4%) or €5M (deeptech), board observer, up to €300k with follow-on. The investment cannot be declined | SOURCED (imec news, 13 Apr 2026) |
| Use of funds | At most 30% on product development; **no founder salaries** from the initial €100k; employee salaries allowed | SOURCED (FAQ) |
| Programme | 12 months (18 for deeptech); quarterly weeks in Ghent or Antwerp; English; free desk up to 3 seats including BeCentral Brussels; Investor Day 24 Nov 2026 | SOURCED |
| Package | FAQ: executive summary, pitch deck, short prototype video. The c.2020 manual adds a **team presentation with CVs**, an executive summary of at most 2 pages, a pitch of at most 12 slides **including Competition**, a milestones-and-budget document, and a video of 1-2 minutes that "does not have to be professional footage" | SOURCED |
| Odds | Spring 2026: 9 of 107 selected (about 8%). Summer 2026: 9 of 140 (about 6%) | SOURCED |

**Recall's position:** we apply as **non-deeptech** and accept the €2.5M cap. Claiming deeptech without deep tech is what this jury punishes.

---

## 3. What imec selects for, and the portfolio comparables

**Criteria** (manual and pitch-prep page):
- IDEA: technological inventiveness, clear need, at least one strong differentiator.
- TEAM: committed, able to deliver the technology, coachable.
- STATUS: proof of concept, an idea of the actions needed on FTO and IPR, break-even in 2-3 years, €1M sales in 3 years and €10M long term. The explicit carve-out: "projects with a high societal impact are always eligible, even if they do not score particularly high on the last two financial criteria".

**What recent cohorts and investors reward:**
- "AI not as a buzzword, but as a practical engine" (Autumn 2025).
- "stop building AI for everyone, start building it for someone" (Summer 2026).
- Defensibility through proprietary data (Holland Capital, Investor Day 17 Jun 2026).
- Robby Wauters warns that too many buzzwords set off "the alarm in my head".

**How each framing scores:**

| Framing | Proof of concept | Inventiveness | Differentiator | Proprietary data | Verdict |
|---|---|---|---|---|---|
| Level 1 only | Passes | Weak (web app plus keyboard-emulating reader; enna ships a card mechanic to about 15,000 users) | Moderate | Yes | Risk of "me-too consumer service" |
| Level 2 only | Fails (not built) | Strong | Strong | None | Rejected as an idea |
| **Level 1 as proof, Level 2 as the research question** | Passes | Passes | Strong | Yes | **The only framing that scores on every line** |

**Portfolio comparables** (381 startups; 87 HealthTech; only 4 HealthTech+Consumer; **no dementia, companion or senior conversational-AI company**):

| Company | Year | What | Status | What we say |
|---|---|---|---|---|
| **SoulCenter** | Spring 2020 | Families supplied life stories to care-home staff; families free, homes paid | imec lists "Exit"; the founder says 250+ homes used it but "the business model never quite closed" | "Your closest precedent, with the payer reversed: the family pays us, not the care home, and setup is paid before we build. Honestly, no family has paid yet, and the first month comes with the home service or the yearly plan. And the archive is opened by the person herself, not by staff." Expect "who pays?" and answer it first. |
| **HelloMyDear** | 2013 | Family story capture and books, €15/yr | Stopped | "An archive for the family to look at. Ours is built for the person who can no longer navigate, with an object in her house that opens it." |
| **KOIOS** | 2023 | Parkinson's, on devices people own: "a wellness solution... not a medical device" | Active, €1M seed | Our regulatory template. |
| **Moonbird** | 2019 | Consumer breathing device (wellbeing) | €1.5M raised with imec.istart | Consumer wellbeing hardware can work here. |
| **Pronect** | Spring 2026 | Voice-first AI for guards | Active | "You backed voice for professionals who can learn it. Ours is for people who cannot learn anything new, which is why we start from a telephone and not a voice command." |
| **Caven** | Summer 2026 | Meeting AI, "sensitive data never leaving the EU" | Active | The data boundary is valued here. Ours is per family, stated honestly, and it is a line in the pitch, not the product (§4, data-vault trap). |
| **INCLUSYS** | imec.istart Germany, Aug 2026 | Tools for autism, ADHD and dementia | Active | A peer in imec's network, not a competitor. Mention it; don't lean on it. |
| Cerebro / Ceriter | 2025 / 2022 | Pre-revenue selection; moved away from medical claims | Active | Internal reassurance only. Do not cite to the jury. |

---

## 4. Level 1 and Level 2 as one company

**The thesis.** Recall is one company with one asset: the archive a family builds for someone living with dementia.
- **Level 1 exists and is what we sell.** Numbered channels of photographs, films, recorded voices, people and routines, opened on a familiar screen with a number, the arrows of a remote, or a card on a flat dock.
- **Level 2 is the research question only that archive makes possible:** can it answer back through a telephone she lifts, a radio she turns and the dock she already has, paced by her and not by the machine?
- **The bridge is concrete.** The rotary dial produces digits, and digits already open channels. So the first Recall telephone is Level 1 hardware. Level 2 adds conversation *inside the dialled channel*, so every channel a family builds is a bounded context the AI is limited to.
- **Revenue and evidence.** Every family that pays for Level 1 is both the market proof and the ground truth that Level 2 speaks from. "The archive we build for someone at seventy is the context layer that serves them at ninety" ([23-pitch-pack-v4](docs/company/23-pitch-pack-v4.md), Q20).

**The data-vault trap, named.** DOC 14 records "personal data vaults as a product" as a confirmed trap: digi.me liquidated in 2026, HealthVault and Google Health closed, Solid pivoted to enterprise, and Flanders gives citizens a free vault through Athumi. So the per-family boundary is hygiene, not the product. We never sell the boundary and never make it the differentiator. The archive is the product; the boundary is how we keep it. The dead legacy-AI companies (StoryFile, HereAfter AI, Eternos) are the other half of the same warning: they sold conversation to the bereaved. We serve the living person, and Level 1 pays on its own.

**Names.** One brand, Recall ([14](docs/company/14-strategy-status-and-options.md) §4). Bridge ID and LifeOS stay out of every imec material.

| Thing | Name | Status label |
|---|---|---|
| The research programme | **Paced by the person** | `LEVEL 2 · RESEARCH · NOT BUILT` |
| (a) Rotary telephone | **The Recall telephone** | v0: dial-a-channel, no AI (Level 1). Study: paced conversation inside the dialled channel |
| (b) Dock / TV | **The Recall dock**, answering with her own photographs | Stage 03, only if the telephone study passes. No synthetic face. Two prerequisites below |
| (c) Radio | **The Recall radio** | First Level 2 pilot: family-approved stories, no microphone |
| Data boundary | "Her archive stays hers" | Design principle (never "data never leaves the home", never "secured containers") |

**What "SEE" needs before it can exist** (T-L2-8, T-tech-5). Two work items, both stage 03 and unfunded in this €100k:
1. **A push path to the display.** Nothing in the product can change the display remotely today. The Ask page's "Play on Christine's screen" button is a placeholder. It needs a new backend route, archive-scoped and authenticated as her trusted device, built first as a Level 1 feature for the family side.
2. **A screen that is on.** On the family TV, Recall is one HDMI input and "an off TV shows nothing" ([07-hardware-architecture](docs/company/07-hardware-architecture.md)). HDMI-CEC wake differs per TV brand and is an open bench item.
- If either fails, the telephone answers audio-only and nothing is lost.

Deck display words: **DIAL. / TURN. / SEE.** Words never used in the application: companion, avatar, digital twin, chatbot, "talk to your loved ones", "AI that knows everything", therapy, slows decline, reduces loneliness.

**The research question (verbatim for imec, VLAIO and imec.icon):**
> Can a spoken conversation grounded only in a family-built archive be started, paced and ended entirely by a person living with dementia through a familiar physical object (lifting a handset, dialling a channel, hanging up), without the failure points that made 2024 voice assistants fail her: multi-step confirmation, intolerance of full or incomplete sentences, and missed interjections?

**Work packages** (they map onto the four VLAIO tracks in [18-vlaio-reply-brief](docs/company/18-vlaio-reply-brief.md)):
1. **Hearing her.** Word error of EU-hostable speech models (Mistral Voxtral Realtime covers French and Dutch, Apache 2.0) against a hosted baseline, on consented recordings of older Belgian French and Dutch speakers. No evaluation of Flemish or older NL/FR speech exists.
2. **Waiting for her.** End-of-turn rules: the default of about 800 ms against 1.5 s or more, "low eagerness" semantic VAD, and turns marked by the client (handset).
3. **Staying inside her world.** Retrieval limited to the dialled channel. "That isn't in your archive" instead of invention.
4. **Which way in, at which stage.** Telephone against number, card and arrow keys: sessions she starts herself, repairs, abandoned calls, fall-back to dialling.

**Pre-registered go/no-go thresholds** (research targets, published before the study, decided at the Q3 2027 review):
- Machine interruptions: below 5% of her turns cut off by the system.
- Grounding: 100% of factual statements link to an archive item.
- Latency: first audio within 1.5 s after her turn ends.
- Speech: a care partner judges the answers relevant in at least 80% of turns; otherwise fall back to dial-and-listen.
- Voluntary use: the handset is lifted unprompted at least weekly in 3 of 5 households over 8 weeks.
- Safety: any answer that suggests an action outside the archive stops the study for that household (the Hyodol case, §6).
- Floor: Level 1 use does not drop.
- Cost: measured AI cost per household sits below the price of the tier it would be sold in, with margin.

**What exists today, stated precisely** (repository checked 26 Sep):
- **No language model runs in the product.** The backend has no LLM dependency.
- `backend/src/routes/search.ts` (M104) is a read-only, archive-scoped retrieval route with provenance: "Never a write, never a navigation, never a change to her screen."
- The family-side Ask page matches captions and "will not claim a corpus it does not have".
- The "Play on Christine's screen" button is a placeholder: nothing in the product can change the display remotely yet.
- Say "retrieval exists; generation is the research".

---

## 5. Reconciling the voice-assistant finding: the exact words

### 5.1 What was recorded in 2024, and nothing more
From [10-thesis-history](docs/company/10-thesis-history.md), four input methods on the same task:
- **Apple Voice Control failed:** the multi-step confirmation confused her, and she spoke to it in full sentences.
- **Google Assistant failed:** it could not hear her interjections, and her incomplete sentences confused it.
- **The trackpad failed:** the pressure-click was too hard to feel.
- **Arrow keys passed:** "C'est comme si j'utilisais ma télévision."

The document then generalised to "voice/AI interfaces demonstrably failed". That goes further than what was tested: a command assistant was never compared with a conversation. We say this ourselves before a juror does. **Do not add wake words, timeouts or "cut her off" to the 2024 record; they are not in it.**

### 5.2 Failure point, design answer, outside evidence

| Recorded 2024 failure | Level 2 design answer | Outside evidence |
|---|---|---|
| Multi-step confirmation (Apple) | No confirmations, ever. Nothing she says triggers an action; it only talks about her archive | Rigid cue-and-response dialogue limited Google Home use with MCI dyads (Zubatiy, CHI 2021 / CSCW 2023) |
| She spoke in full sentences (Apple) | Open sentences are the input; there is no command grammar | People with cognitive impairment "struggle with recalling keywords and stating prompts" ([Salai et al. 2022](https://doi.org/10.3389/frdem.2022.1049464)) |
| Incomplete sentences and interjections (Google) | Fragments accepted; a short answer from the channel, or "that isn't in your archive". Recognition on her speech is measured first (WP1) | Higher word error for the dementia group (Cohn et al., [CHI 2026](https://doi.org/10.1145/3772318.3791581)); standard Whisper fails on dementia speech (WhisperD, Interspeech 2025) |
| (General, not recorded in 2024) The machine decides when her turn ends | Her turn ends when she stops: the handset marks the turn, or the slowest end-of-speech setting | Carers: assistants are "very fast talkers and need to slow down" (Salai 2022); acceptability depends on latency, turn-taking and controllability (Satake et al., Int Psychogeriatr 2026) |
| Unfamiliar device | A telephone and a radio are practised gestures, like the remote that passed | [07-hardware-architecture](docs/company/07-hardware-architecture.md): "a 50-year practiced gesture" |
| What passed: familiar keys, her own content | Level 1 stays underneath every object: dial a number and the channel plays | "Multimodal redundancy matters more than improving automatic speech recognition" ([Healthcare 2026 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC13410334/)). In [Stara et al. 2021](https://doi.org/10.2196/25891), 20 people with dementia used touch 55,442 times against 853 successful voice interactions, **but 52,008 of those touches were games**, so the ratio overstates any rejection of voice. The usable finding is qualitative: recognition problems hurt trust and intention to use |

**Evidence that conversation can go further than commands:** open LLM conversation gave sessions of up to about 54 minutes against 0 to 5.5 minutes for a scripted version, *for people who could still hold a two-way conversation* ([Sheehy et al. 2024](https://doi.org/10.3390/jcm13185574)). **The honest gap:** no study tests a handset or a radio dial for AI conversation in dementia, and there is no voice-only RCT.

### 5.3 Spoken to the jury (about 45 seconds; replaces the slide-4 line)
> "In 2024 I tested four ways in with our first user. Apple's voice assistant asked her to confirm in steps while she talked to it in full sentences. Google's couldn't follow her interjections and half sentences. The trackpad failed too. The arrow keys worked, and she said it was like her television. Since then I have said 'voice failed her.' That was too broad. What failed was the command model. What worked was a familiar object and a number. A telephone is both: you lift it, you dial, and it can wait for you. So the first Recall telephone just dials channels. Nobody has tested a conversation paced by the person with people living with dementia. That is our research question, and until it passes in homes, Recall stays keys and cards."

### 5.4 Lines to retire

| Where | Retire | Replace with |
|---|---|---|
| Script slide 4 ([23](docs/company/23-pitch-pack-v4.md)) | "voice assistants and AI failed her completely. A number on a familiar screen did not." | "Two voice assistants failed her: one asked for confirmations in steps, the other couldn't follow her half sentences. Familiar keys on a familiar screen did not fail." |
| Q&A 8 | "...We follow the evidence, not the trend." | "We tested it. Two command-based assistants failed her: step-by-step confirmations, and no patience for full or half sentences. Familiar keys worked. That tells us *what* failed, so our research starts from a telephone she lifts and hangs up herself, and the first version only dials channels. We follow the evidence, including where it showed we had drawn it too broadly." |
| Q&A 9 | "On the roadmap, honestly labelled: not built yet..." | "Not built. It's Stage 02 on the roadmap: a paced-conversation study in the living lab, and the first thing we measure is whether speech recognition understands her at all." |
| Q&A 12 | "about 3,000 families at a blended €28/mo" | "about 3,300 families at €25 a month: a target, not a forecast" |
| [13](docs/company/13-application-answers.md) §5 | "voice assistants and AI interfaces failed, a number on a familiar screen succeeded" | See the answer bank (Traction) |
| [18](docs/company/18-vlaio-reply-brief.md) Q2 and Track 4 | "a counterintuitive finding"; "no cameras, no microphones" | "Command-based assistants failed; familiar keys passed; person-paced conversation is untested." Track 4 becomes "no cameras; no microphone live unless the handset is lifted" (the hook switch cuts it in hardware) |
| Start it @KBC filing | "voice and AI interfaces failed"; "a year / ten channels"; €399 kit | Cannot be edited. Send a correction email before 14 Oct; keep Q&A 8 ready |
| 500 Global filing | "voice and AI interfaces failed"; "a year / ten channels"; Archive €149/yr; "roughly 70% complete" | Cannot be edited. Send the same correction email, and answer their two expected follow-ups: **which entity they would invest in** (the Belgian BV once incorporated; an IE has no shares) and **a 30-second video** (cut from the 90-second imec video) |

---

## 6. The AI-companion landscape and Recall's white space

| Name | Form | Population | Price | Status | What to say / not say |
|---|---|---|---|---|---|
| **enna** (Munich) | Locked tablet on a dock, NFC command cards | Older adults, care grades, DE/AT | €39.90/mo self-pay, €9.90 with care grade, €4.90 shipping ([enna.care](https://enna.care)) | About 15,000 users end-2023; no AI on pricing page | The closest mechanic and the likeliest fast follower into AI. "Their cards open generic content; ours open her life." **Recomputed 24 months:** enna about €962.50 self-pay (€39.90 × 24 + €4.90), tablet included; Recall €675 (€75 setup + 24 × €25) on a screen the family already owns. Say "less than enna over two years, on the screen you already have"; never "cheaper" without the tablet caveat. Retire €29.90, "€82 cheaper" and "loses on month one" |
| **Kodak Memory Shots** (Belgium) | Free web tool: generative AI reconstructs images of memories people describe | People with dementia and families | Free | Kodak Benelux with Stichting Alzheimer Onderzoek, Expertisecentrum Dementie Vlaanderen, Alzheimer Liga Vlaanderen and Baluchon; about 70% of Belgian treatment centres in one campaign | **The Belgian dementia-AI precedent, and a partner network.** It shows Belgian dementia organisations will stand behind a careful AI project. It generates new images; we show only what the family put there and never generate a face. The same organisations are our channel (§10) |
| **ElliQ** (Intuition Robotics) | Proactive tabletop robot | Older adults; a 2022 post says not for *advanced* dementia | $249 + $39-59/mo | About $85M equity; Washington State statewide offering under Medicaid programmes, with eligibility criteria and yearly caps | "Proactive: it starts the conversation. She starts ours." Never "first full reimbursement" or "no cap" |
| **Tessa** (Tessa.Care, Rotterdam) | Small speaking robot; asks short questions and hears answers | Early, middle and late dementia | Only through care providers | Conditional Dutch Zvw route via insurer contract | The Benelux precedent. Never "it only speaks" |
| **inTouch** (Prague) | Daily AI phone calls placed to the person | Seniors | €29.90/mo EU | Active | The European price reference. It calls her; she does not start it. It advertises "26% lower dementia risk", the line we never cross |
| **CareYaya QuikTok** (US) | LLM phone companion with memory | Older adults | **Free** (waitlist) | Johns Hopkins AI & Technology Collaboratory, AARP AgeTech, NIH | **Pressure on any paid Level 2 tier.** Conversation alone will not be paid for when it is free. A Level 2 tier is sellable only if what it adds (her archive, her pace, her object) is what families pay for, and the study must show that |
| **Sensi.AI** (Israel/US) | Passive in-home audio monitoring for home-care agencies | Home care | - | $45M Series C (Oct 2025), over $98M in total | Shows investor appetite for eldercare AI. It listens and monitors: the opposite of our no-monitoring rule. Never a comparable for Recall's design |
| **Media4Care** (Germany) | Rented dementia-activation tablet | Care homes, home care, families | About €29.90-39.90/mo | Active | Another no-AI screen at enna's price level |
| **Hyodol** (Korea) | Companion doll | Seniors incl. dementia | Paid by local governments | 12,000+ units; reported harm: a person with dementia walked to a creek after the doll suggested it | Our stop rule |
| **Wick Voices** (UK, 2022) | Rotary phone plays about 300 oral-history clips by dialled number, offline | Day centres | - | - | The closest precedent for "dial and hear the past"; generic history, not hers |
| **rotary-gpt (2023), Pollux Labs (2023, 2025)** | Hobby ChatGPT rotary phones | - | - | - | "The hardware is a weekend build and not our moat" |
| **Relish / One Button Radio** | Dementia radio, buttons and playlists | Dementia | $159.99 | - | No personal stories |
| **StoryFile, HereAfter AI, Eternos** | Legacy AI for the bereaved | - | - | Chapter 11 / shutdown / abandoned | "Grief products died. We serve the living person, and the archive pays on its own" |
| **Alexa Together, Kraydel** | Voice caregiving; TV companion | - | $19.99/mo | Discontinued; in liquidation | Big tech left voice-first caregiving |
| **Lenovo "Liv"** | Photorealistic avatar, generic advice | Dementia | - | Proof of concept | The nearest "AI with a face": generic, not her archive. We chose no synthetic face |

**Do not cite:** Meela as live (meela.ai now shows only "Meela Rides", medium confidence); Lifted (a care provider); Tuya Doova as Doro's; Soul Machines' receivership (unverified).

**The white space.** No player found combines four things: (a) people already living with dementia, (b) grounding in an archive the family builds, (c) an old familiar object whose start and choice are physical and deterministic, (d) an honest EU data boundary.
- **Level 1 already has (a), (b) and (c):** the number, the remote and the card on a familiar screen, started by her.
- **It has the storage half of (d):** each archive isolated, every query filtered by archive, anonymous access denied. Confirm the hosting region before saying "EU".
- **What Level 2 researches** is whether conversation can be added without losing (c) and (d).
- Say it that way. Do not say "nobody else does this": the competitor search was cut short, so "none found" is only as strong as that search.

---

## 7. Evidence, regulation and ethics as design principles

1. **She starts it; she ends it.** No proactive calls, reminders or nudges. Hanging up ends everything. *Basis:* [AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) Art. 5(1)(b), in force since 2 Feb 2025; Commission guidelines C(2025) 5052 cover older people with reduced cognitive capacity.
2. **It says it is a computer, in speech, every time.** Opening line in her language, for example: "Bonjour, ici Recall, la voix de votre archive. Je suis un ordinateur, pas une personne." Repeated in long calls, whenever she asks or seems confused. *Basis:* Art. 50(1) applies since 2 Aug 2026; guidelines C(2026) 5054 say the "obvious" exception cannot be relied on for elderly or cognitively impaired audiences and that voice needs a spoken statement at the start. 69.3% of respondents were uncomfortable with letting a person believe a companion is human (Berridge 2023).
3. **No replica of a real person.** No cloned voice and no generated face, living or dead. Family voices play as their own announced recordings. Generated speech uses a named, clearly synthetic voice and is machine-marked (Art. 50(2)). The dock answers with her own photographs. *Basis:* Art. 50(4) deep-fake rules cover a person's voice; ElevenLabs' Instant Voice Clone needs only self-declared consent, so the safeguard has to be ours.
4. **Only her own world.** Answers come only from the dialled channel, or "that isn't in your archive". It never suggests an action, and never asks "do you remember" ("that is a test and it can hurt", [24-recall-archive-service](docs/company/24-recall-archive-service.md)). Radio stories are approved by the family before they air.
5. **No medical purpose, ever.** No detection, monitoring, scoring or prediction from voice or interaction; no emotion recognition. *Basis:* MDCG 2019-11 rev.1 names "dementia detection functionality" added to a voice system as medical device software, and intended purpose includes "promotional or sales materials" ([EU guidance](https://health.ec.europa.eu/medical-devices-sector/new-regulations/guidance-mdcg-endorsed-documents-and-other-guidance_en)). Emotion recognition is Annex III high-risk. Wording: "Recall is a wellbeing product; we make no therapeutic claims." This is also why imec's own dementia research (agitation sensing, §10) is cited as imec's context and never as something Recall builds.
6. **The microphone is live only while the handset is lifted,** cut by the hook switch in hardware. No cameras in any Level 2 device.
7. **Her archive stays hers, and we claim only what is true.** Each family's archive and index are isolated (every query is filtered by archive; RLS denies anonymous access). Inference is stateless and zero-retention on EU or attested infrastructure. No family's data trains a model. **Never claim "data never leaves the home" or "secured containers"**: fluent NL/FR conversation on hardware under about $400 cannot honestly support it. The boundary is a principle, not a product (§4).
8. **Engagement is not the metric.** No streaks or session targets. The guidance names "unhealthy attachment and dependency".
9. **Consent is layered, and her "no" wins.** GDPR Art. 9 explicit consent from her, or where she lacks capacity a documented representative following the Belgian patient-rights order as a *model* (mandate holder, administrator, partner, adult child), confirmed by a Belgian lawyer. A DPIA before any household (all WP248 criteria are met). Her assent at each use. An AI speaking from our first user's archive needs its own separate consent; until then bench work uses Andy's own family archive.
10. **Level 1 is never removed.** "An adaptive system that quietly narrows someone's world is a failure, not a feature" ([18](docs/company/18-vlaio-reply-brief.md)).
11. **A commercial pilot is not research.** Art. 2(6) exempts only pure R&D, so the living lab gets full Art. 50 compliance.
12. **Connected devices get a full product-compliance review before any unit leaves the lab.** DOC 07's "no new radio" assumption fails for a Wi-Fi telephone or radio. The review covers:
    - CE, including the Radio Equipment Directive and its cybersecurity rules;
    - the Cyber Resilience Act;
    - GPSR (applies since 13 Dec 2024);
    - RoHS;
    - Recall as the **producer** for WEEE/Recupel, batteries and packaging EPR ([14](docs/company/14-strategy-status-and-options.md), corrected 26 Aug).

    RED cybersecurity and the CRA are not yet researched. The compliance line in the deck is "CE, RED, CRA, GPSR, WEEE, GDPR", never "CE, GPSR, GDPR" alone.

**The evidence base, used honestly.** Reminiscence effects are small and inconsistent ([Cochrane, Woods 2018](https://doi.org/10.1002/14651858.CD001120.pub3)); the digital reminiscence meta-analysis found no AI intervention (Tran et al., BMC Neurology 2026). So deck slide 4's "REMINISCENCE THERAPY / A proven approach" becomes "REMINISCENCE WORK / Used by families and care professionals".

---

## 8. Technical feasibility and cost of the three devices

All three can be built with today's parts. The hard problem is recognising older, dementia-affected French and Flemish speech, not the hardware.

| | Telephone | Dock "face" | Radio |
|---|---|---|---|
| Build | Refurbished rotary phone; Pi (4/5) or ESP32 thin client; hook switch on GPIO; pulse dial read at 10 pulses/s (a digit takes up to about 1 s) | Existing Pi 5 dock showing her photographs from the dialled channel during a call. Needs a push path to the display and a TV that wakes (§4) | Dial position selects a channel; plays family recordings; generated bridge narration prepared in advance |
| Parts | About $50-110 per phone | Pi 5 16GB now $305 (was $120); 8GB about $175 | Similar to the phone, no mic |
| Speech in | Voxtral Realtime $0.006/min (FR, NL, Apache 2.0, EU); gpt-4o-transcribe $0.006/min; Gemini Live about $0.005/min in, with activityStart/End so the handset can mark turns | Same as phone | None |
| Speech out | Azure nl-BE (Dena, Arnaud) and fr-BE (Charline, Gerard) neural voices; Chatterbox (MIT) with PerTh watermark | Same | Same, generated once |
| Running cost (estimate, not sourced) | About **$10-40 per household per month** at 20 min/day | A synthetic avatar would add **$30-110/month** (Tavus $0.32-0.37/min over plan; Anam $0.11-0.16/min; Beyond Presence €0.0875-0.175/min). Showing her own photographs adds nothing | About **$0.07 per 5-minute story**, once |
| On-device? | Not honestly. AI HAT+ 2 is now $200 and the Pi CPU beats it on generation; Jetson Orin Nano Super is now $399; a dedicated L4 GPU per family is about €577/month | - | Yes: prepared audio plays offline |
| Main risk | Recognition of dementia speech; no Flemish or older NL/FR evaluation exists | No avatar evidence with dementia; off TV shows nothing | Low |

**Consequence for pricing.**
- The telephone does not fit inside the €25 subscription. The references are enna €39.90, inTouch €29.90 and ElliQ $39-59 + $249.
- A free LLM phone companion (CareYaya QuikTok) caps what anyone will pay for conversation alone. So Level 2 becomes a separate tier **only if** the study shows families value her archive at her pace over free talk, and it is **priced above its measured AI cost, never below**. If neither holds, Level 2 stays research, or waits until costs fall enough to sit inside the €25.
- The radio fits inside €25.
- The synthetic face is dropped.

**Affordability of €25 (context, not reimbursement).**
- In Flanders, the *zorgbudget voor zwaar zorgbehoevenden* pays €140 a month, freely spendable. It needs a BelRAI score of at least 13, 5 years' residence in Flanders or Brussels, and affiliation with Vlaamse sociale bescherming.
- The *zorgbudget voor ouderen met een zorgnood* pays up to €754 a month, from 66, income-tested.
- €25 is under a fifth of the first. Say "money many families already receive and spend freely", never "reimbursed".
- mHealthBelgium stays closed to Recall because it needs a medical-device CE.

**Pricing facts to settle (T-biz-2, T-biz-5).**
- **Archive service, canonical for imec:** the site's €450 for a half-day at home, up to 500 photographs, with the first month of Recall and the €75 setup included (as /pricing says).
- DOC 24 also planned €850 for a full day and €450 for a four-hour morning. The €850 day is not on the site and does not go into the application. Decide before the 25 Oct sales push whether it goes on the site.
- "One month free" means two things: the yearly plan (€275 = 11 × €25), and the first month after the home service. Neither is revenue yet.

---

## 9. IP ownership and freedom to operate (new)

imec invests only "once the company is established and IP negotiations are complete", and scores "an idea of the actions needed on FTO and IPR". Recall's IP has five origins. None is assigned to the future BV yet.

| Origin | What it covers | Risk | Action | By |
|---|---|---|---|---|
| **2024 bachelor thesis**, Erasmus Hogeschool Brussel (Multimedia & Creative Technology, mentor Hilko Van Hauthem) | The concept, the 2024 prototype, the magazine, the channel paradigm | School regulations may claim rights in student work or require notice | Read the school's education and examination regulation on IP. Ask the programme for written confirmation that the rights rest with the student. The current codebase appears to be a rebuild on a different stack (2024: SQLite, Contentful, Socket.IO, Heroku; now Express and Supabase); confirm from git history before relying on it | Email Sat; answer by the jury day |
| **Andy and the Georgian registration** | Current code, designs, brand, domain | Recorded as an IE (DOC 06, 19, 20) and as a "company" (DOC 08). An IE has no shares, so nothing can be invested into it | At incorporation, assign all IP held by Andy personally or through the registration to the BV (contribution in kind or assignment deed, via the notary). Write in the application exactly what the registration certificate says | Notary, Q4 2026 |
| **Sandeep Singh Rayat** (contracted backend developer, runs his own startup) | Backend code | Without a written assignment, a contractor may keep copyright in his work | Written IP assignment of all Recall work product plus confidentiality, and a statement that no code from his own startup was reused | Sign before submission if possible, before the CLA at the latest |
| **Víctor Díaz Tejeiro Ruiz** (part-time co-founder, Spain) | Hardware interface, Telephone v0 firmware | Equity and IP both unformalised | Co-founder agreement at incorporation: IP assignment and vesting | BV incorporation |
| **Hajar Lamri Saifi** (care adviser) | Design input, care rules | Low | Confidentiality and a contribution clause in her adviser agreement | Q4 2026 |

**What is not company IP:** a family's archive content belongs to the family, as the terms must say. Our first user's photographs and words are hers. Bought parts (FLIRC, JustID) and open-source components need a licence inventory, and the models we would use are Apache 2.0 or MIT.

**Freedom to operate.**
- The flat, buttonless dock is designed around enna's pending EP4302169A1 (a recessed slot plus two buttons). An FTO letter (about €1-2k) comes before the first commercial unit.
- Rotary-phone AI has public prior art (tcz/rotary-gpt and Pollux Labs, 2023), so Level 2 hardware is neither patentable nor ours to block. Defensibility is the family-built archive, the care design and, if the study runs, its data.
- **Not in the dossier and worth a cheap check:** a trademark search for "Recall" in the relevant classes. The word is common in software.

---

## 10. Partners and next steps in Flanders

**No partner has written a letter of intent.** Say "in conversation with" unless written confirmation arrives before submission.

| Partner | Role | Contact / timing |
|---|---|---|
| **LiCalab** (Thomas More; 900 citizens, 300 care professionals) | 10-20 household living lab (usually paid) | Warm intro via In4care (Sanne Broeder) to Ingrid Adriaensen and Glenn Weyers (glenn.weyers@thomasmore.be); outcome unknown |
| **In4care** | imec.istart health partner; Pilots Tables €500; ENTR. FUTURE. HEALTH., 4 Dec 2026 | [in4care.be](https://in4care.be) |
| **imec.istart Limburg** (BioVille, Diepenbeek) and **Jessa** (imec.istart health partner) | Health anchor inside imec's network | Via the imec team after selection. Jessa's memory clinic works with KU Leuven e-Media Lab on MCI; avoid its biomarker line |
| **imec's own dementia research** (Chris Van Hoof, Nick Van Helleputte, with UPC KU Leuven geriatric psychiatry: agitation sensing, Innov Aging 2022 and 2024, JMIR Form Res 2025) | A citable imec link for "why imec" | It is sensing and detection, which is medical-claim territory for Recall. Cite it as imec's context; never propose integrating it |
| **Flanders AI EDIH** (imec) | AI feasibility study, AI Act workshops | edih@imec.be |
| **KU Leuven CBEL** (Gastmans, Vandemeulebroucke) | Ethics of care robots; consent partner | Via KU Leuven |
| **VIVES ZorgLab Brugge** | "Stay@home with dementia" | Nathalie Van Rumbeke |
| **Expertisecentrum Dementie Vlaanderen** (incl. Broes, Brussels) | Channel to families; a partner in Kodak Memory Shots | info@dementie.be ([dementie.be](https://www.dementie.be)) |
| **Alzheimer Liga Vlaanderen** | Family groups; possible letter of support; a partner in Kodak Memory Shots | [alzheimerliga.be](https://www.alzheimerliga.be) |
| **UGent IDLab-imec** | Solid-based homecare data | Candidate technical partner (for architecture, not a vault product) |
| **imec.icon** | Cooperative research (about 2 years) | Abstract 12 Nov 2026, pitch 2 Dec; start-up eligibility unconfirmed |
| **VLAIO ontwikkelingsproject** (Kjell Vandenhoudt) | The Level 2 research layer only | Needs a Flemish operating seat. Permanently open; 25% base, up to 50%; valorisation in Flanders at least 10× the subsidy |
| **VLAIO innovatieve starterssteun** | €50,000 fixed | Conditions below. Remaining 2026 pitch days: 5, 6, 8 Oct; 9, 10, 12 Nov; 7, 8, 10 Dec |
| **Horizon Europe STAYHLTH-01** | SME partner in a university-led consortium | Deadline 13 Apr 2027 |
| **Innoviris** (Brussels) | - | All programmes suspended in 2026 |

**A dossier conflict on industrial design, flagged.** DOC 07 counts on a VLAIO ontwikkelingsproject covering 45-50% of the Dock's industrial design. DOC 18, the later adviser-facing brief, excludes industrial design from that project, together with finishing the platform, the NL/FR release, marketing and founder salary. Plan on DOC 18: the Dock's design is **not** VLAIO-funded. The roadmap says "production dock after paying families" with no funder named.

**Starterssteun is not a safe source of Andy's living costs.** Its verified conditions:
- a small enterprise with legal personality, **under 2 years old** at application, with a Flemish operating seat ("in oprichting" allowed);
- **€5,000 equity** (plus subordinated loans) within 4 months of approval;
- effort of **at least one person-year or €70,000**, over a project of 6-12 months;
- an aim of **5 FTE by year 5**;
- application **only through one selected VLAIO partner**, with a pitch of 15 minutes plus 30 minutes of Q&A;
- **one award and two applications** at most.

Two further questions hang over it:
- **DOC 12's clock question:** has any Belgian entity in Andy's name, from about 2024, already started the two-year clock? Check the KBO/BCE register on Monday.
- **Scale:** 5 FTE by year 5 sits uneasily with DOC 14's "never a venture-scale one".

Until both are answered, Q8 must not name it as the living-cost source.

**The seat decides the money.** Where Andy actually lives and runs Recall (Brussels or Flanders) sets whether VLAIO is open. With Innoviris suspended, a Brussels seat leaves imec, imec.icon and EU routes only.

**Next steps after submission:**
- Start it @KBC pitch 14-15 Oct, with Level 2 at about 15%.
- Telephone v0 on the bench for the imec jury 20-21 Oct (decline the Flanders AI Forum booth on 20 Oct).
- `/research` page live.
- VLAIO call.
- IP assignments signed.
- imec.icon abstract by 12 Nov, if eligible.

---

## 11. The hardest jury questions, with answers

**1. "Your own pitch said voice assistants and AI failed her completely. Now you pitch an AI telephone?"**
> "I said it too broadly. Apple's assistant failed on step-by-step confirmations while she spoke in full sentences, and Google's couldn't follow her interjections and half sentences. Familiar keys worked. So the first Recall telephone only dials channels: dial 02, channel 02 opens. The conversation is a study inside the living lab, with pre-registered go/no-go thresholds, and the first thing we measure is whether speech recognition understands her at all."

**2. "One user, no paying customers, a hardware demo. What are we investing in?"**
> "A working product, a team that lived with it in a real home, and a specific next proof: that strangers pay. The problem and the interaction are validated; adoption by strangers is not. The money buys founding families, 10 paying by Q1 2027, and a 10-20 household living lab. No batch manufacturing until 10-20 strangers have paid and at least 5 still use it after 90 days. On price: €25 a month is under a fifth of the €140 care budget that heavily care-dependent people in Flanders can already spend freely. That's not reimbursement; it's why the price is realistic."

**3. "ChatGPT in a rotary phone is a hobby project. enna could add AI tomorrow. What's defensible?"**
> "Agreed on the hardware; we cite the hobby builds ourselves. What's defensible today is the archive a family builds around one person, which grows every month, and the care rules: she starts it, it says it's a computer, it speaks only from the channel she dialled. If the study runs, it will also produce pacing and recognition data on older Flemish and French speakers. Nobody has that yet, including us. enna's cards open generic content. If they add AI, it has nothing personal to answer from."

**4. "An AI call may cost $10-40 a month. You charge €25. How does this pay?"**
> "Today it doesn't, and we won't sell it until it does. It isn't in the €25. And free AI phone companions already exist, so we will never charge for conversation as such. If families pay extra, it will be for her archive at her pace, and the study tests whether that's worth paying for. The radio comes first, because a family-approved story costs about seven cents, once."

**5. "Isn't an AI listening to someone with dementia a medical device?"**
> "It becomes one the moment it detects, monitors or predicts, and EU guidance names dementia detection from voice explicitly. So we build none of that: no scoring, no monitoring, no emotion recognition, no health claim in any sales material. Like KOIOS in your portfolio, it's a wellbeing product. inTouch's '26% lower dementia risk' is the sentence we will never write."

**6. "Who consents for her, and have you got consent for the woman in your deck?"**
> "Her consent so far is verbal, which is why you don't see her surname or face [or: which she has now signed, with her family]. For Level 2, consent is layered: a documented representative following the Belgian patient-rights order as our model, confirmed by a lawyer; a DPIA; her own assent every time: she lifts the handset or she doesn't. Her archive is not in any AI demo; we use my own family's."

**7. "You're a Georgian entity. Why are you eligible?"**
> "The registration is where I was as a traveller. It has no revenue, and as an individual-entrepreneur registration it has no shares, so your loan could only go into the Belgian BV. I live and work in [Brussels / Flanders: the true seat], and the BV is being founded there. We asked your team on 26 September how Georgia is classified and followed your answer. No investment or programme starts before the BV exists and holds the IP, which is your rule anyway."

**8. "Your old plan used half the money for founder runway."**
> "We rebuilt it to your rules: no founder salary, product development at 27%. The rest is validation, compliance and reaching families. The Dock's tooling isn't in the ask; it waits for paying families."

(Living costs: say only the true source. If there is no honest one, say "I've planned twelve months on [savings / the home archive service], and the budget doesn't depend on paying me." Name VLAIO starterssteun only if the clock question is answered and its conditions are met, §10.)

**9. "€1M in three years? Your own documents say this is never venture-scale."**
> "€1M a year is about 3,300 families at €25, around 1.5% of Belgium's 215,000, before the Netherlands. That's a target, not a forecast, and the first gate is ten strangers paying. We stay in dementia until families pay: premature broadening is where most young companies die. We apply under your societal-impact criterion and say so."

**10. "SoulCenter was in our portfolio and the business model never closed."**
> "SoulCenter was free for families and paid by care homes. We reverse that: the family pays us, setup is paid before we build, no inventory, no debt. To be precise, no family has paid yet, and the first month comes with the home service or the yearly plan. Care organisations recommend us but don't pay us. And we serve the person, who opens her own archive. We'd welcome an introduction to Frederik Vincx before the jury day."

**11. "Who owns the IP? This started as a student thesis."**
> "Today I do, and the BV will before you invest: that's your rule too. [We have written confirmation from Erasmus Hogeschool Brussel / We've asked the school for written confirmation.] At incorporation I assign everything, personally and from the Georgian registration, to the BV. Sandeep and Víctor sign assignment agreements. The dock is designed around enna's pending patent, and the FTO letter comes before the first unit."

**12. "Kodak did dementia AI in Belgium for free. Why pay you?"**
> "Memory Shots reached about 70% of treatment centres with Alzheimer Liga Vlaanderen and the Expertisecentrum. That's proof Belgian dementia organisations will stand behind a careful AI project. It generates new images of memories people describe. We do the opposite: only what the family put there, no generated faces, opened by the person herself, every day. That network is who we want to work with."

**How will you know Level 2 failed?** Point to the pre-registered thresholds (§4): interruptions below 5%, 100% grounded facts, first audio within 1.5 s, voluntary lifts, the Hyodol stop rule, Level 1 use holding, cost below price.

---

## 12. Risks and honest limits

- **Admissibility.** If Georgia is an "other region", a Belgian VAT number is needed before applying and cannot exist by 30 Sep. The strategy then defers to January 2027 (plan on 30 Jan) without submitting now, to keep both permitted attempts.
- **Submission route.** The platform is down. Without a reply from Belgium@imecistart.com or a working platform.imecistart.com, an emailed submission may not be accepted.
- **Deadline reading.** "Midnight" may mean 00:00 on 30 Sep. Submitting by 20:00 on 29 Sep covers every reading.
- **Proof of concept is contestable.** As of 17 Sep no email had left production and migrations 044-058 were undeployed. If nothing is live by Monday, Traction says "in launch". If the jury finds the PoC too thin, the Launch Program is the fallback.
- **IP.** No assignment exists yet: thesis, founder, contractor and co-founder (§9). imec will not invest until it does.
- **Two facts must be true on the day:** launch status, and the source of Andy's living costs. If no honest answer exists for the second, the no-founder-salary budget is weak, and starterssteun is not a safe answer (§10).
- **Consent.** Anonymising our first user removes the strongest human proof point. The public site still names and pictures her until a deploy removes it, and deploys have been held since 21 Aug.
- **Speech recognition** on older, dementia-affected French and Flemish speech is unmeasured and may fail. Level 2 then narrows to dial-and-listen and the radio.
- **Cost and free competition.** $10-40 a month may never fit a price families pay, and free AI phone companions exist. Level 2 may stay research.
- **The dock "SEE".** It needs a push path to the display that does not exist, and a TV that is on. Both are unfunded stage 03 items.
- **The 30% cap.** If imec counts living-lab spend as product development, product development reaches €43k. The re-cut (answer bank §11) shrinks the lab to 10 households and trims the release.
- **Regulatory unknowns.** RED cybersecurity and the CRA for connected devices; producer duties (WEEE/Recupel, batteries, packaging EPR); whether voice recordings are biometric data. EU zero-retention and confidential-compute providers are sourced, not verified.
- **Team.** No speech/ML researcher; a part-time co-founder in Spain; imec.icon eligibility unconfirmed.
- **Filed inconsistencies.** KBC and 500 Global carry "a year / ten channels", old prices and "voice and AI interfaces failed". 500 Global expects an entity answer and a 30-second video.
- **Dossier conflicts left open:** industrial design and VLAIO (DOC 07 vs 18); archive service €850/€450 (DOC 24 vs site); Georgian "IE" vs "company".
- **Overload.** KBC (14-15 Oct), the imec jury (20-21 Oct), the home-service sales push to 25 Oct and mandatory imec attendance if both accelerators accept.
- **enna** is the likeliest fast follower into AI.
- **Limits of this report.** The imec form's real questions and word limits are unknown (the answer bank uses Recall's own targets). The competitor search for AI rotary phones or "radio of your past" was cut short. Medium-confidence items (Meela pivot, HereAfter shutdown, jury composition, 18-month CLA maturity, the two-submission rule, the under-two-years rule) must not be stated as fact.
