# Recall — Origin & Thesis History (2024)
*Compiled 18 August 2026 from the SCHOOL/RECALL archive (68-page magazine, 33-slide defense deck, research folder). Review status: DRAFT — Andy to confirm details.*

## The origin story (the founder-story slide, ready to use)

April 2022: Andy moves into his apartment in Brussels. The upstairs neighbor invites him up the same day: *"Bienvenue dans le bâtiment, vous passez boire un café demain vers 12h."* That neighbor is **Christine Degraeve**, 74, a former **color consultant** whose clients included the Belgian senate, a royal house, and major architects; earlier in life she ran a bar for lesbian women and a gallery for alternative art. She has Alzheimer's-type dementia.

They become close friends — coffee every two or three days, for over a year. Andy watches her decline first-hand and writes the sentence the whole company grows from:

> *"I began to know her stories better than she did; I became, as it were, a **human archive** of her past."*

He makes her situation his 2024 bachelor thesis (Multimedia & Creative Technology, Erasmus Hogeschool Brussel; mentor Hilko Van Hauthem): first "The Memory Wall," then "The Memory Table," finally **Recall**.

## The moment that created the product

Usability tests with Christine herself, four input methods, same task:
- **Apple Voice Control — failed** (multi-step confirm confused her; she spoke to it in full sentences).
- **Google Assistant — failed** (couldn't hear her interjections; her incomplete sentences confused it).
- **Trackpad — failed** (pressure-click too hard to feel).
- **Arrow keys — passed, smoothly.** Christine: *"C'est comme si j'utilisais ma télévision."* — "It's as if I were using my television."

That one sentence produced the TV-channel paradigm — channel numbers, remote, cards — that the product still runs on. (Reserved channels 00/98/99 date from the thesis.)

A second documented moment: after music was added, Christine **danced for the first time in eight months** on hearing her favorite song.

## What was validated (honest numbers for any deck)

- **1 real user**; the product itself was **used by her for six months, with 15 personalised channels** (owner-corrected 27 Aug 2026 — the friendship and visits ran longer than the product use; do not conflate the two into "a year of testing").
- **2 expert interviews**: Ramon (neuropsychology + caretaker) — endorsed the low-learning-curve approach; Hajar Lamri Saifi (certified care assistant, Dutch *zorgkundige*, eight years in a Belgian care home including dementia wards — **not** a nurse; do not translate the title that way) — *"I love it… it would fill a void in dementia care."*
- **4 input-method test sessions** with the real user; voice/AI interfaces demonstrably failed with a real dementia patient in 2024.
- **10 real content channels** built for Christine (Geraldine, MaGallery, MonParcours, MonArt, Suzanne, JulienClerq, François, MonEntourage, MonPetitDej…).
- Working end-to-end prototype 2024: NFC (ACR122U + suction-cup tags on household objects), React, Node/Express/Socket.IO/SQLite, Contentful CMS for remote family uploads, Heroku; memory films shot on Sony Alpha 6700.
- 3 personas, 5-phase customer journey, MoSCoW, market/competitor/target-group/functional analyses, 19-source literature study, trilingual paper manual.

## The jury's five criticisms (all five implemented — and one to keep answering)

1. No family/carer access → became the admin upload zone → today's family workspace.
2. Navigation too complicated → became the TV-channel model.
3. **Over-reliance on one user (n=1)** → the criticism an investor will repeat; the answer then was general research woven in; the answer now is the living-lab pilot (LiCalab).
4. Sloppy magazine → fixed (mockups, sitemap, wireframes, maintenance docs added).
5. Content monotony → the four "snackable" content types: video, photo album, instructions, contacts — still the product's content types.

## Design lineage (for the "why is this defensible" conversation)

Thesis mind map → four content pillars (Social, Habits, Past, Entertainment) → channels; rejected on evidence: apps, voice assistants, touchscreens, Kinect ("Sometimes, less is more"); chosen on evidence: familiarity — TV remote + physical objects, backed by the visual-long-term-memory and procedural-memory literature. The 2026 hardware decisions (HID reader, big-button remote, flat card dock) are the same findings, productionized.

## Visual assets for the pitch deck (in RECALLMAGAZINE copy.pdf, by sheet)

- **Cover portrait** of Christine under the RECALL masthead (sheet 1) — ready title slide.
- **Her hand holding one photo over a table of scattered photos** (sheet 5) — THE problem image.
- Christine laughing on a southern-France terrace (sheet 6); with Geraldine against the red wall she painted (sheet 7); in Bruges with bicycle (sheet 13); with the dog Hecto (sheet 17); armchair at home (sheets 18/19); white-knit editorial portrait (sheet 21); three-generation family photo (sheet 22); red flow diagram HOME→NFC→HERINNERING (sheet 28); rain-soaked boardwalk closing image (sheet 31).
- Brand DNA: signal red (~#E2231A) on white, heavy caps headlines ending in a full stop, analog 35mm photography, French marginalia in Christine's voice.
- Rendered previews: scratchpad page_01.png … page_31.png (this session).

## Two cautions

1. **Consent:** Christine is named, pictured, and quoted throughout the thesis. Before any investor deck or public page uses her name, face, or story, confirm consent/anonymization with the family — an investor will ask, and care-sector partners will care deeply.
2. **Claims:** the thesis says "slowing the progression" — academic context. The company never makes that claim publicly (MDR; see 09-vision-and-roadmap.md).
