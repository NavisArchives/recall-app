# Six days to submission: Tuesday 29 September to Sunday 4 October 2026

> **Deadline extended (checked 29 September).** imec's apply page now reads "Open call Sept 1 - Oct 4 (midnight)" and the application platform shows "Deadline 05 October 2026": both mean the end of Sunday 4 October. The 26 September platform disruption is over, and the application is started on the platform ("Continue"). The selection dates published before the extension (first selection 12 Oct, jury pitch 20–21 Oct, kick-off 27 Oct) may move: imec's FAQ says results come "typically three weeks after the submission deadline". This plan was first written for the old deadline and has been re-dated; the tasks are the same.

> **Done on Saturday 26 September (by Claude, in this repository and the STARTUP folder):**
> - The deck: built as `Pitch_deck_G.pptx` (unnamed, default) and `Pitch_deck_G_named.pptx`, with PDFs, in iCloud `PROJECTS/STARTUP`. The cover's monitor now shows a demo channel ("02 · Vacances en Sicile"), not our first user's. The roadmap marks "Digital launch" as IN LAUNCH, not ✓; change it only if the software is live by Thursday.
> - The script: rewritten for the 12 slides in `28-pitch-pack-v5.md`.
> - The site, **in part**: WhatComesNext moved to `/research` with the new copy, the photograph instead of a head, the fifth principle and the invitation link; the footer link; the landing question "Does Recall use artificial intelligence?". Committed (b279b59), **not deployed**.
> - **Not done, deliberately:** the RealPerson anonymisation, the /archive-service "forever" lines, the /pricing "up to 500" and NL €75 fixes, the Dock €490 text and the workspace "AI, Coming soon" button. They change pages the owner did not ask to change; they are listed as a separate task. The deploy gate below still applies: do not deploy /research without the RealPerson anonymisation.


**Target:** submit on **Saturday 3 October by 20:00 Brussels time**, with a **hard stop on Sunday 4 October at 18:00**. Sunday is for confirmation and for a failed upload or a missing file, not for new work.

## Tuesday 29 September: unblock
| Time | Task |
|---|---|
| 10:00-10:30 | Open the application on the platform ("Continue"). Copy every question and word limit into one working file. |
| 10:30-11:00 | Optional: **email Belgium@imecistart.com** (text below), or book a call via https://content.imecistart.com/meetings/calendarimecistart/book-a-call-with-us |
| 11:00-11:30 | Call Serge (our first user's family). Set a visit before Friday 12:00 to sign the consent page covering name, face, quotes, the slide-1 channel photo, and the attribution of the "phone calls" quote. The page states that no AI speaks from her archive without separate consent. Nothing waits on this: the unnamed variant is the default. |
| 11:30-12:00 | Send letter-of-intent emails (list and text below). Deadline for replies: Friday 16:00. |
| 12:00-12:45 | Call Víctor. Get written confirmation of co-founder commitment, equity and **IP assignment and vesting at incorporation**. Scope Telephone v0: hook switch and pulse dial on GPIO, digits into the keypad path, offline dial-a-channel, no speech recognition. Parts list today; working by 16 October. Confirm he can join the jury pitch (20-21 Oct unless imec moves it) in person or on screen. |
| 14:00-14:45 | **IP, first moves.** Email Erasmus Hogeschool Brussel (the programme and the mentor, Hilko Van Hauthem), asking what the school's regulation says about rights in the 2024 thesis and for written confirmation that they rest with the student. Send Sandeep a short IP-assignment and confidentiality agreement covering all Recall work, with a line confirming no code from his own startup was reused; ask him to sign by Friday. Check git history for how much of the 2024 prototype survives in today's codebase. |
| 14:45-15:15 | Decide the BV seat from where Andy actually lives and runs Recall (Brussels or Flanders). Write it into the company-details text. |
| 15:15-17:30 | Paste the revised answer bank §1-§14 into the working file. Trim to the form's real limits. |
| 17:30-18:30 | Apply the retired-lines table to pack 23 (script, Q3, Q8, Q9, Q12, Q18) and to the VLAIO draft (369,000 becomes 215,000; 313,000 becomes 300,000; Track 4 becomes "no cameras; no microphone live unless the handset is lifted"). Freeze the canonical-facts sheet. |

**Email to imec (optional, send as written):**
> Subject: Autumn 2026 call: four short questions (Recall)
>
> Hello,
> We are preparing our imec.istart Belgium application for Recall, a personal life archive for people living with dementia, for the 4 October deadline. Four short questions:
> 1. Recall is not incorporated yet. If we are selected, we will incorporate a Belgian BV before the programme starts and assign all Recall IP to it. Can you confirm that is the right way to apply?
> 2. Does living-lab and research spend count inside the 30% product-development limit?
> 3. Please confirm the exact cutoff time on 4 October.
> 4. Do the first-selection, jury-pitch and kick-off dates move with the extension?
> Thank you,
> Andy Huizenga, andy@recall.family

## Who to email for letters of intent (Tuesday 11:30)
Ask each for a short signed paragraph stating that they are in conversation with Recall and intend to explore a named next step. No commitment of money. Anything not received by Friday 16:00 is written as "in conversation" or "planned next step", never as a partner.

| To | Ask |
|---|---|
| Sanne Broeder (In4care), replying on the 25 Aug introduction thread | Status of the LiCalab introduction; In4care's interest in a Pilots Table |
| Ingrid Adriaensen (LiCalab), via the same thread, and Glenn Weyers, glenn.weyers@thomasmore.be | Intent to scope a 10-20 household living-lab trajectory; a price indication; whether part could be co-funded outside the €100k |
| Flanders AI EDIH, edih@imec.be | Intent to scope a feasibility study of paced conversation for older speakers |
| KU Leuven Centre for Biomedical Ethics and Law (Chris Gastmans), via the KU Leuven contact page | Intent to advise on consent and ethics for the study |
| Expertisecentrum Dementie Vlaanderen, info@dementie.be (and Broes for Brussels) | Letter of support for the family-facing archive. Mention their Kodak Memory Shots work: we show only what the family put there |
| VIVES ZorgLab Brugge, Nathalie Van Rumbeke | Interest in the "Stay@home with dementia" link |
| Alzheimer Liga Vlaanderen, via alzheimerliga.be | Letter of support (same Memory Shots note) |

**LOI email (adapt the named step):**
> Subject: Recall: a short letter of intent for our imec.istart application
>
> Hello [name],
> Recall is a personal life archive for people living with dementia: the family fills it remotely and the person opens it with a number on a familiar screen. We are applying to imec.istart by 3 October. Would you be willing to send two or three signed sentences saying that we are in conversation and that you intend to explore [a living-lab trajectory / a feasibility study / ethics advice] with us? No commitment is implied. If a letter is not possible this week, a one-line email confirming we are in conversation is enough.
> Thank you,
> Andy Huizenga, andy@recall.family

## Wednesday 30 September: deck and site
| Time | Task |
|---|---|
| 09:00-11:00 | Done: slide 04 (evidence strip, therapy card, thesis-wording quote, anonymised attributions) and the slide 01 photo swap; no Level 2 tag on the cover. Review it. |
| 11:00-12:00 | Done: new slide 05 (What comes next) from the slide 03 columns and the slide 02 chain. Review it. |
| 12:00-13:00 | Done: new slide 07 (Competition), seven rows, cells only from dossier facts. Review it. |
| 14:00-15:00 | Done: slides 06 (dementia only), 08, 09, 10, 11 and 12, in G-unnamed and G-named. Review them. |
| 15:00-16:00 | Done: the script. Time it aloud twice: about 480 words, Level 2 at about 90. |
| 16:00-18:00 | Site, the part still open: RealPerson anonymised with the thesis quote and "her family"; /archive-service "forever" lines replaced and the included month and waived setup added; /pricing "up to 500"; NL /pricing €75 restored; Dock €490 replaced; "AI, Coming soon" button removed (the separate task). Typecheck, commit, `git push`. Do not deploy unless the production pipeline is confirmed working; if only part can ship, ship the anonymisation alone. |

## Thursday 1 October: entity, people, video, summary
| Time | Task |
|---|---|
| 09:00-10:00 | Accountant or notary: prepare the BV for incorporation right after selection, before the programme starts; confirm the seat. Put the IP assignment (from Andy into the BV) in the incorporation file. **Clock question:** look Andy up in the KBO/BCE register. Has any Belgian entity in his name since about 2024 started the two-year clock (imec's c.2020 rule, VLAIO starterssteun)? |
| 10:00-11:00 | imec call or reply, if any: adjust the entity wording to imec's answer. If imec says the proof of concept is not enough, ask about the 10-week Launch Program. |
| 11:00-12:00 | Hajar reads the design principles and slide 05. She has a veto on any line she would not say to a family. |
| 12:00-14:30 | Shoot the 90-second prototype video with Andy's own family demo archive: problem (15 s); a number typed and the channel opening (30 s); a card on the dock (15 s); the family adding a photo from a phone (15 s); one sentence of Level 2 as research over the slide 05 drawing (15 s). Unpolished is fine. |
| 14:30-15:30 | Edit and upload it as unlisted. |
| 15:30-16:30 | **Team CVs:** one page each for Andy, Víctor, Hajar and Sandeep, each shared with that person's permission. |
| 16:30-17:30 | Two-page executive summary: thesis, problem, Level 1 proof, Level 2 research question and thresholds, business, team, IP and FTO actions, ask. |
| 17:30-18:30 | **Production truth check:** is the software live, has any email left production, has any family been invoiced? Choose Traction version A or B. Mark the roadmap "Digital launch" ✓ only if live. |

## Friday 2 October: check
| Time | Task |
|---|---|
| 09:00-11:00 | Claim audit across deck, summary, answers, video, CVs and captions. Prices must be identical everywhere. None of: therapy, slows decline, reduces loneliness, "a year", "ten channels", "daily", 369,000, nurse, forever, "voice and AI failed completely", "secured containers", "data never leaves", blended €28, €29.90 for enna, "family pays from month one", "profitable per unit" as a fact, "invoiced through", "older adults who can use a telephone", "nobody else", "pacing data we have". |
| 11:00-12:00 | Read the twelve jury questions aloud; fix any answer that no longer matches. Write the true source of Andy's living costs into the Q8 notes (starterssteun only if its conditions and the clock question are clear). Check whether Sandeep's signed IP assignment and the school's reply have arrived; set Q11's bracket accordingly. |
| **12:00** | **Consent decision.** Signed and counter-signed page in hand means G-named; otherwise G-unnamed. No exceptions. |
| 13:00-14:00 | Export `Recall-imec-2026-autumn.pdf` (deck), the executive summary PDF, the milestones-and-budget one-pager (with the thresholds and the 30%-cap fallback), and the team CVs. |
| 14:00-17:00 | Fill the form on the platform, except the attachments. Add only letters of intent actually received by 16:00. |

## Saturday 3 October: submit
| Time | Task |
|---|---|
| 10:00-12:00 | Last read of every answer against the canonical-facts sheet. Upload the attachments and the video link. |
| **12:00-20:00** | **Submit.** Screenshot the confirmation. If the platform fails, email everything to Belgium@imecistart.com with the video link and say so. |
| 20:00-21:30 | File the submitted PDFs as the single source of truth; record the submission in [12-action-checklist](docs/company/12-action-checklist.md). Send the **correction email** to Start it @KBC (six months and 15 channels; the current €25 offer; the narrowed voice finding). The 500 Global Eurasia application was denied (owner, 26 Sep), so nothing goes to 500. |

## Sunday 4 October: confirmation only
| Time | Task |
|---|---|
| 09:00 | Confirm receipt. If there is none, resubmit or email Belgium@imecistart.com before 12:00. |
| 12:00-18:00 | Resolve any route issue with Belgium@imecistart.com. **Nothing new goes to imec after 18:00.** |
| Afternoon | Start KBC preparation (three-minute cut; Level 2 at about 15%). Chase the school's IP reply and Sandeep's signature. |

## What NOT to do
- Do not name our first user with surname, age "66", birth date or face in anything submitted or public without the signed page. Do not use her channel in the cover photo. Do not use the altered quote wording.
- Do not say "voice assistants and AI failed her completely", and do not add wake words, timeouts or "cut her off" to the 2024 record.
- Do not call Level 2 built, available, "coming soon" or priced; do not demo a live conversation to the jury; do not give Level 2 more than about 20% of the pitch or put it on the cover.
- Do not put the research section on the landing page without the owner's written override of DOC 11 and DOC 20.
- Do not widen the market beyond dementia in any text or slide.
- Do not write "data never leaves the home" or "secured containers", and do not pitch the data boundary as the product.
- Do not put founder salary or runway in the €100k; do not exceed 30% product development.
- Do not claim deeptech, a Belgian HQ that does not exist, "Recall BV" as an incorporated company, or that the company owns its IP before the deeds are signed.
- Do not say the family pays from month one, or state "profitable per unit" as a fact.
- Do not name LiCalab, KU Leuven or any partner as a partner without written confirmation.
- Do not make therapeutic, diagnostic or loneliness claims. Do not cite inTouch's dementia-risk figure except as the line we never cross. Do not propose integrating imec's agitation-sensing research.
- Do not use 369,000, "a year / ten channels", "daily use", enna €29.90, blended €28, the four tiers, Dock €490 or the €850 archive day in the application.
- Do not cite Meela as live, Lifted as an AI companion, or Tuya Doova as Doro's.
- Do not name VLAIO as the funder of the Dock's industrial design.
- Do not deploy the site if the pipeline is unconfirmed; never deploy the research section without the RealPerson anonymisation in the same deploy.
- Do not start new builds (voice pipeline, avatar, AI features, display push path) before submission.
- Do not leave submission to Sunday.
