# Recall Archive — the home service, rethought

*Written 17 September 2026 for Andy. Every price has a source next to it. Where the three drafts disagreed, I decided, and the reason is on the same line.*

---

## Start here: the six decisions I made for you

1. **The name is Recall Archive.** Not "Archive Day". A day is what you deliver, not what you sell.
2. **The price is €850 for a full day, and €450 for a four hour morning.** The morning is the front door, not the emergency plan, because a careful family says yes to four hours faster than to a whole Saturday.
3. **No money before the work.** You are paid in the room at the end of the day. A stranger asking for money up front, to a foreign bank account, is the exact shape of the fraud warning that gets posted through those letterboxes.
4. **No included year, no included months, except the first one free.** Your own pricing note already says never to promise prepaid service, because it creates a refund argument the day someone cancels (`docs/company/15-product-ladder.md:25`).
5. **The family leaves the day holding a USB drive with everything on it.** One draft wanted a printed hardcover book included instead. I chose the drive: it costs about €10, it needs no printer, no supplier and no delivery date, and it answers the same fear, which is "what if you stop".
6. **The subscription is €25 a month, or €275 a year with one month free.** Two of the three drafts said €20. They were out of date. I checked the code: migration `057_two_ways_to_hold_it.sql`, committed today (2b6ba4d), sets two configurations, Recall and Recall Dock, both 2500 cents a month and 27500 cents a year, and `backend/src/routes/owner.ts:853` bills from that table. Your sheet must say what the website says.

---

## The offer, in one paragraph, at a door

**English.** Good afternoon, sorry to disturb you. My name is Andy, I live in [your own street], just round the corner. I am not selling anything at the door. I built something for a neighbour of mine who has dementia. Her photographs are on a screen and she opens them herself by typing one number. I come to your home for a day. In the morning I record your mother telling you, in her own voice, who is in the photographs, while she still can. Then I scan the photographs at her own table. Nothing leaves the house. By the end of the day it is all on her screen, in groups with a number on each, and you go away with everything on a memory stick that is yours to keep, even if you stop later. Every month a real printed card lands in her letterbox. A full day is 850 euro, a half morning is 450 euro, and you pay at the end of the day, once you have seen it working. May I come by for half an hour to show you?

**Nederlands.** Goedemiddag, sorry dat ik stoor. Ik ben Andy, ik woon in [uw eigen straat], hier vlakbij. Ik verkoop niets aan de deur. Ik heb iets gemaakt voor een buurvrouw van mij die dementie heeft. Haar foto's staan op een scherm en ze opent ze zelf door één nummer te typen. Ik kom een dag bij u thuis. In de voormiddag neem ik op hoe uw moeder zelf vertelt wie er op de foto's staat, in haar eigen stem, nu het nog kan. Daarna scan ik de foto's aan haar eigen tafel. Niets verlaat het huis. Op het einde van de dag staat alles op haar scherm, in groepjes met elk een nummer, en u krijgt alles mee op een stick. Die is van u, ook als u later stopt. Elke maand valt er een echte gedrukte kaart in haar brievenbus. Een volledige dag kost 850 euro, een halve voormiddag 450 euro, en u betaalt pas op het einde van de dag, als u het hebt zien werken. Mag ik eens een half uur langskomen om het te tonen?

### What is included, word for word on the sheet

- One day at your home, roughly 09:30 to 17:30. One person: me.
- A morning of your mother talking. I record her telling the stories behind the photographs she is holding, in the hour she is brightest. As many as she gives. I ask her permission first, in front of you, and I accept a no.
- Her photographs scanned for as long as the day allows. Nothing leaves the house.
- The backs of the photographs where somebody has written a name, a place or a date. That handwriting is usually the most valuable thing in the box.
- The photographs sorted with you into groups, each with a number, a title and a description in your words, not mine. Most days end with six to ten numbers.
- Her screen set up and working on a device you already own, with a number keypad, and all the boring settings done so it stays on.
- A large print card with her numbers on it, fixed next to the screen.
- Your own family account, on your own email, with your own password, set before lunch, and I watch one of you log in on your own phone before I leave.
- The first printed card, chosen and written with you on the day, posted by me within 48 hours.
- A memory stick in your hand before I leave, with every scan, every recording, and a printed list of the numbers. It works without me and without any subscription.
- One printed page saying where your files are kept, who can see them, and how to have everything deleted.
- A phone call 30 days later to fix whatever went wrong.
- Your first month of Recall is free. After that it is €25 a month, cancel any month.

---

## 1. What are these scanning tools?

First, one word you need. **dpi** means dots per inch. It is simply how much fine detail a scan captures. A normal 10 by 15 cm printed photo only holds about 360 dpi of real detail, so anything at or above that is good enough for a screen.

**Google PhotoScan.** A free app from Google, for iPhone and Android. You hold the phone flat above a printed photo. Four white dots appear on the screen. You move the phone over each dot, so it takes four pictures from slightly different angles, then joins them into one straight, cropped picture with the shine removed. The shine is the white reflection you get when you photograph a glossy print under a lamp. The app can remove it because the reflection sits in a different place in each of the four shots.
*Price:* free. *Speed:* about 10 to 25 seconds per photo. One reviewer did 150 photos in 20 minutes (everpresent.com). A measured UK test in 2026 got about 25 seconds each including lining up (eachmoment.co.uk). *Quality:* that test measured about 380 dpi of real detail, so it is genuinely fine for a screen and thin for a large print. *Limits:* it cannot scan the back automatically, and your arm gets tired. Source: research.google blog on PhotoScan, everpresent.com, eachmoment.co.uk.

**A copy stand.** This is the tool nobody put in the original draft and it is the cheapest thing on this page. A copy stand is a small frame or tripod that holds your phone flat, face down, a fixed distance above the table. You put a photo underneath, near a window, flash off, one shot straight down. Two to four seconds each, and more real detail than the four stitched shots of PhotoScan. It is also the only method that handles an album page with the photos glued in: you photograph the whole open page in one shot, four to six photos at a time, and cut them apart afterwards. Nothing gets peeled off glue.
*Price:* roughly €25 to €40. That is a general market figure, not a Belgian shop price I checked. **Buy this before your first paid visit.**

**Epson FastFoto FF-680W.** A box about the size of a loaf of bread with a slot in the top. You put a stack of up to 36 loose photos in the slot and press one button. It pulls them through one at a time, saves each as its own file, and scans the back at the same time where it finds handwriting. "Sheet fed" just means the machine feeds the paper itself, like a printer in reverse.
*Price:* €571.94 including VAT at dustin.be, in stock, checked 17 Sept 2026. Epson Belgium's own shop lists €614.99. 123inkt.be lists €581.50. *Speed:* Epson says 30 photos in 30 seconds, and reviewers confirm about one a second. In a real house, expect 100 photos in 10 to 15 minutes. *Limits:* loose photos only. Nothing glued in an album, nothing badly torn or curled, unless you use the clear carrier sheet one at a time. *Rental:* €112.50 a week in Den Haag (gearbooker.com). I found no Belgian rental.

**Fujitsu ScanSnap (now sold as Ricoh ScanSnap), model iX1600.** The same shape of box, but built for office paper. 50 sheets at a time, 40 pages a minute, both sides. Excellent document scanner. About €484 to €516 in the Netherlands (knibble.nl price comparison, 17 Sept 2026).
**Do not buy it for this work.** Ricoh's own support page says feeding photographs directly may scratch their surface and that correct feeding is not guaranteed, and tells you to use a one at a time carrier sheet. Scratching a stranger's 1948 wedding photo in their own kitchen is the worst thing that can happen on one of these days. The old draft named this one. That was a mistake.

**A flatbed scanner.** A flat sheet of glass with a lid, like a small photocopier. You lay three or four photos face down, or one whole open album page, and it scans them with nothing pulled or bent. Slow, about a minute per four photos, so it is never your main tool. The classic choice was the Epson Perfection V600 at €436.99, but Epson Belgium has marked it discontinued (epson.be, 17 Sept 2026). A basic A4 flatbed is roughly €90 to €130 new, which is my estimate and not a checked price. Second hand is fine.

**Plustek ePhoto Z300.** A small upright scanner. You push one photo at a time into a slot by hand. €199 at kamera-express.nl. About two seconds each, no backs. A fallback, not a plan.

**MEDIAFIX Antwerp.** Not a machine, a company. You post them a box and they scan it. €0.35 per photo at 600 dpi up to 500 photos, so about €105 for 300 (mediafix.be, 17 Sept 2026). DigiDat in Belgium charges €0.40 to €0.60 (digidat.be). This is not your competitor, it is part of your offer. See question 6.

**What you do not do, and you must say so.** Slides and negatives. A wealthy Belgian family of that generation often has several hundred slides and a projector in the cellar, and none of these tools touch them. Find one Belgian lab that does slides this week and carry the name. Be the man who told them.

### What to buy, and when

- **This week, before any visit:** the copy stand, roughly €25 to €40. Nothing else.
- **After the first or second paid day, so €850 to €1,300 in hand:** the Epson FastFoto at €571.94, or rent it for €112.50 a week if the drive makes sense. It turns two hours of arm work into forty minutes and captures the backs by itself.
- **Never:** the ScanSnap.
- **Not as your main tool:** the flatbed. Pick a cheap one up later for glued albums.

One draft said buy the scanner in week two, another said wait until November. I split it: buy it out of money a family has already paid you, not out of money you hope for. And measure it yourself on the rehearsal visit. Time three methods on the same twenty photos and write down seconds per photo. Those numbers, not this page, are what you say at a kitchen table.

---

## 2. The workflow, step by step

### 2a. Before you knock at all: the gate

Do not knock until these are done. A day that goes wrong in front of a stranger costs you the street.

1. **Prove the emails arrive.** Sign up cannot finish without a six digit code, and that code travels only in the email by design (`backend/src/routes/onboarding.ts`). Test it to four providers: Telenet, Proximus or Skynet, Outlook, Gmail. Look in the junk folder of each. Your own checklist still has "no email has ever left production" unticked (`docs/company/19-launch-readiness-checklist.md:11`).
2. **Solve the family password before the first visit.** A newly created family has no password of its own. Sign up does not set one. The route that sets one exists (`backend/src/routes/family.ts`, `POST /family/password`, which only asks for the current password when one already exists), but **no page in the workspace calls it.** So today the only path is the emailed reset link. Either have your builder add a small "choose your family password" screen, which is a short job, or make the reset email work and use it on the day. Without a password their phone cannot sign in and their screen cannot be paired, and half of what you sold does not happen.
3. **Run the migrations and deploy.** The fix that stops her screen expiring after 30 days landed today (migrations 056 to 058, commits c35df5c and afb7db0). Your memory note says the deploy has been held since 21 August with 044 and 045 unrun. A family set up on 3 October would go dark on 3 November, the week after your check in call. Voice recording needs migration 051, which is what allows a channel to be a "stories" one at all. Postcards need 047 to 050 and 053.
4. **Find the upload limit with your own hands.** Production refuses a single request over about 32 MB and the server refuses more than 20 files in one request (`backend/src/middleware/upload.ts`). The desktop create page puts every photo of a group into one request (`frontend/src/pages/AdminUpload.tsx:395`). The phone flow uploads one file per request (`frontend/src/mobile/AddFlow.tsx:209`) and is safe. So on the day: use the phone flow, or keep desktop batches to six files. Test it on home internet, not on your own machine.
5. **Two written questions to the accountant, today.** One, for before the first sale is invoiced (Nobody has been invoiced yet, so no company is needed today (owner, 26 Sep 2026)): which entity invoices €850 for a service performed in a Belgian home, is Belgian VAT due on it, into which Belgian (SEPA) account is it paid, and does the monthly subscription need its own registration. Two: does selling a service door to door to consumers in Belgium need an itinerant trade authorisation, and what exactly must a customer sign for me to do the work inside the 14 day withdrawal period. Question one is worth about €1,000 to this plan.
6. **Test the money route.** Recall has no legal entity yet, so there is no Mollie or Stripe account in its name (`docs/company/20-product-backlog.md:6`). Nobody has been invoiced yet, so no company is needed today (owner, 26 Sep 2026). Before the first sale, the accountant decides which entity invoices and into which Belgian (SEPA) account. Once that account is decided, send yourself a real transfer from a Belgian bank app to the account that will receive the money, and time it.
7. **Build the demo you are allowed to show.** Christine's name and face may not appear anywhere public without the signed consent page (`docs/company/19-launch-readiness-checklist.md:23`). Build a small archive from your own family: five numbers, two voice recordings. Carry it on your phone.
8. **One rehearsal visit**, unpaid or half price, with Serge or a friendly family. Four hours. Measure everything.

### 2b. Door to door, numbered

1. **Write the letter, do not drop a leaflet.** Handwritten, addressed to the house, in a sealed envelope with your name and street on the back, hand delivered on a weekday evening. A printed sales page through a letterbox is advertising and annoys exactly the person you want. A letter is not.
2. **Say which street you actually live in.** You live next to that street, not on it. On a street where everyone knows who lives there, "I live on your street" makes you a salesman in one second.
3. **Invite them to your house first.** Sunday afternoon, 15:00 to 18:00, your own kitchen table, your own demo on your own screen. This is the single biggest change from the first draft and it came straight from the buyer's own objection: let me come to you before you come to us. Five families in three hours beats fifty doors, and it kills the stranger problem completely.
4. **Knock on Saturday morning, 10:00 to 12:30, in daylight.** Not weekday evenings in late October. Knocking on an old person's door after dark is the profile people are warned about.
5. **Have two scripts, because mostly the older person opens the door.** To her: "Good morning, I am Andy, I live in [street], one street over. I make family photo archives, so the photographs come out of the boxes and onto a screen your children and grandchildren can add to. Would your daughter be the right person to talk to?" Nothing about dementia, at her own front door, in front of her neighbours. To the adult child: "Can I ask you one thing. Do you have a parent whose photographs are still sitting in boxes?"
6. **Show, do not tell.** Take out your phone, type two digits, a number opens, a voice plays. Say nothing while it plays.
7. **Hand over one printed card whatever they say.** It goes on the hall table. It is the only paper you leave.
8. **Never sell at the door.** Ask for half an hour at their kitchen table, or invite them to Sunday. €850 is not a doorstep decision, and if the itinerant trade answer is no, selling at the door is not allowed at all.
9. **Ask where the parent lives, early.** On a wealthy street the buyer often lives there and the parent lives twenty kilometres away. That changes the whole job.
10. **At the kitchen table, half an hour, in this order.** Five minutes about their mother, writing it down. Ten minutes on the screen, including playing a recorded voice out loud. Five minutes on the printed card. Ten minutes on what the day looks like hour by hour. Open every box and count what is really in there: loose prints, album prints and which kind of album, slides, negatives.
11. **Check the screen with your own eyes.** Which device will be hers, does it sleep, does it have keys, who else uses it.
12. **Answer the four questions before they are asked.** Do the photographs leave the house: the prints never leave her table and I hand each one back as I finish it, the scans go to our system which is held in the European Union, and it is written on recall.family/privacy. What if we stop paying: you have everything on the stick from the day itself. If she dies: the subscription stops the day you tell me, I do not invoice a bereaved family. Do we have to buy anything: no, and if her screen has no keys I bring a keyboard and it is in the price.
13. **Say the price once and stop talking.** "€850 for the day, €450 for a morning, first month of Recall free, then €25 a month." Then silence. The silence is the technique.
14. **Take no deposit.** All three drafts fought about this. The deposit protects one Saturday and costs you the careful families, who are the ones with the money. Paid in the room, at the end, by instant transfer or Payconiq.
15. **Get the paperwork signed before you unpack the car.** A contract made at a kitchen table carries a 14 day right to withdraw. What protects you is their written request to start inside those 14 days and their written acknowledgement of what they lose once the work is done. Get the exact wording from the accountant. One withdrawal after a delivered day is €850.
16. **Send the confirmation email the same evening.** Date, hours, both prices, what is included, what you need from them, the page attached, and one line saying payment is on the day and how long a transfer takes.
17. **Send the preparation note.** Get the boxes down and leave them unsorted, because the sorting is what we do together. Invite whoever remembers the names. Clear one big table. Have the wifi password ready. And ask every family member to send their twenty best photos from the last ten years, because the last fifteen years of her life are on their phones, not in the cupboard, and those are the faces she recognises fastest.
18. **On a no, one follow up and no more.** A second chase on your own street costs more than the sale.
19. **Keep the sheet.** Every door, name, answer, next step. It is the only honest conversion data your company will ever own.

### 2c. The day itself, numbered, with times

Everything that needs her happens before 13:00. Late afternoon is when people with dementia are most often tired and agitated. The old draft put her voice at 14:15, which is her worst hour. One job at a time: you have one pair of hands.

**Equipment, packed the night before.** Laptop and charger. Extension lead. Phone with PhotoScan and 20 GB free, plus a power bank. A second phone as backup. A 4G hotspot, because the household wifi is the most likely thing to fail. The copy stand and a small LED light panel, because a Belgian living room in October is dark. The sheet fed scanner if you own or rented one, with its cable and carrier sheet. A USB number keypad with big numbers, a wireless keyboard as backup, and the adapter their device needs. An HDMI cable. A portable drive for your own backup. One new USB stick for them, labelled. A microfibre cloth and a soft brush, because one speck of dust puts a line through every photo of the day. Cotton gloves. Sticky notes and a thick marker. An SD card reader. Five printed cards. Your ID, the one page privacy sheet, the signature sheet, the offer printed twice. A blank large print card for her numbers.

**Before you ring the bell:** turn photo cloud sync off on your phone, or scan into an album that does not sync. Whatever you scan today is a stranger's family and it must not land in your personal backup. Say this out loud in the first five minutes.

1. **09:30, coffee, 20 minutes, bag closed.** Meet her, sit at her height, talk to her and not about her. Explain the shape of the day so nobody is anxious.
2. **09:50, the account, 30 minutes, nothing else running.** Do it **on the device that will be her screen**, not on your laptop. The browser that signs up becomes the family's only trusted screen, and pairing a second device later is refused. The adult child reads the six digit code off their own phone and types it. They choose the six digit PIN. They enter her full name and tick the consent declaration themselves, which names who consents: herself, a guardian, or someone holding a care mandate. Say out loud whose name goes in it and why.
3. **10:20, the family password, then log in on their phone while you watch.** Do not leave the house until one of them has signed in on their own phone in front of you. This is the most likely way for a good day to embarrass you a week later.
4. **10:30, sorting, 40 minutes, done by them.** Tip the photos onto the table. Piles by story, not by date: the house on the corner, the shop, the wedding, the Ardennes, the grandchildren. One sticky note per pile, in their handwriting. Those piles become the numbers on her screen. Your only job is to ask "what would you call this one?" Holding the photographs is also what starts the talking.
5. **11:10, her voice, 75 minutes, uncapped.** This is the centre of the day and the only part that cannot be done later. Ask her permission in front of her family and accept a no. One photo, one recording. Ask "tell me about this one, who is in it and what happened that day". Never "do you remember", because that is a test and it can hurt. Sixty to ninety seconds each. Take as many as she gives. If the browser refuses the microphone, record in the phone's ordinary voice recorder and upload the file. Put the phone down when somebody cries.
6. **12:25, build two numbers live, 30 minutes.** From the piles she just talked about, so something real is on her screen before lunch. Use numbers that mean something: 21 for the wedding year, 11 for the eldest child. Never 00, 10, 98 or 99, which the system keeps for itself (`backend/src/lib/channelNumbers.ts`). Upload in small batches and watch each one land.
7. **12:55, her first look at the screen, 25 minutes, while she is still fresh.** Her own chair, her own screen, the keypad plugged in. Type two numbers, her wedding opens. Three times, slowly. Hand her the large print card. Then say the honest sentence to the family: "some people in her stage go on to do this alone and many do not, and it works either way, because you and the carers can open it with her."
8. **13:20, lunch, 30 minutes.** They will feed you. Eat. Copy the morning's recordings to your portable drive while the kettle boils, so the day already exists in two places.
9. **13:50, scanning, about two hours, one job.** The family can drift away now, which is the point. Loose prints and album pages on the copy stand. Glossy prints under a lamp with PhotoScan. Any photo with writing on the back gets its back captured. Keep the piles in order. Copy each folder to the drive as you go. Wipe the glass or lens between piles.
10. **15:50, build the rest, 45 minutes.** One pile at a time, small batches. Six to ten numbers is a good day. If they want an eleventh, make it free.
11. **16:35, the first printed card, 20 minutes.** Put the postal address into Settings first, because the workspace will not start a card without it (`backend/src/routes/settings.ts`). She picks the photo, a daughter writes the line. Tell them the date it will land.
12. **16:55, the handover test, 25 minutes.** The adult child takes out their own phone and adds one photo while you sit on your hands. If they can do it unaided, the archive will still be growing in a year. If not, teach it again and skip whatever is left.
13. **17:20, the handover itself.** The USB stick into their hands: every scan, every recording, a printed list of the numbers. Say it out loud: "whatever happens to me, you keep everything." Fix the large print card next to the screen. Hand over the privacy page. Do the boring settings: sleep off, auto lock off, brightness up, her page open, guided or kiosk mode if the device has it, charger secured.
14. **17:35, payment and paperwork.** Paid in the room. Sign whatever the accountant told you to sign. Put the 30 day call in the calendar in front of them.
15. **That evening, two hours.** Check every upload opens. Fix the captions you typed badly. Print and post the card. Delete the day's photos from your phone. Send one short email: the list of numbers, the card date, the call date. Then write down two numbers in your own sheet: how many photos you really scanned, and how many hours you really worked, selling included. After three visits those two numbers set the price, not this document.

**The morning version, €450, 09:30 to 13:30.** Coffee 15, account and password 25, sorting 30, her voice 75, three numbers built live 30, her first look at the screen 25, handover test 20. Scanning is whatever the last half hour allows and the rest goes to the postal top up. Plus one hour that evening.

**If she becomes upset.** It happens with photographs of people who have died, because she may learn of the death again, in that room. Stop. Close the laptop. Let the family handle her, not you. Be willing to end at 15:00 and come back free. Because the voices are recorded in the morning, a day that ends early still ends with the irreplaceable part done.

---

## 3. Should the price go up? What price makes sense?

**Yes. €850 for the day, up from €690. And a €450 morning next to it.**

Here is the honest arithmetic, because the old draft's version was wrong. It said €690 is €50 to €70 an hour. It only counted the hours inside the house.

Count everything a sale costs you: the preparation call, packing, travel, eight hours in the house, two hours that evening, printing and posting the card, the 30 day call. That is about 12.25 hours of delivery. Then add finding the customer: a share of the letters, the doors, two kitchen table meetings. Call it another 6.5 hours. About 18.7 hours per sale.

- €690 over 18.7 hours is **€37 an hour**.
- €850 over 18.7 hours is **€45 an hour**.
- If Belgian VAT at 21% turns out to be due, €850 becomes €702 kept, which is **€37 an hour**.

Now the comparisons, and only use ones where a person comes to the house, because that is what you are selling:

- A Dutch photo organiser who sorts photographs with the family at home: €75 an hour including VAT, three hour minimum, €475 for a six hour package (structuuraanbrengen.nl, 17 Sept 2026).
- Belgian digital help at home, by an IT student: €49 an hour plus €8 travel (beego.be, 17 Sept 2026).
- Dutch commercial computer help at home: €50 to €90 an hour (instantit.nl).
- Compaan charges €59 just to come and set up a tablet (`docs/company/17-signup-fee-research.md`).

So a day of skilled home labour in this market is €400 to €700. At €850 you are a little above that, and the extra is the voices, the archive, her screen and the card every month. At €690 you would be working below a student's rate once selling is counted.

Above you, for the comparison you say out loud: a Dutch life story writer who visits two or three times and delivers a printed book charges €3,200 to €7,450 (saskialensink.nl). A Belgian genealogist charges €400 to €900 for a family tree on paper, no visit, no software (genealeo.com).

Below you, and **say it first before they find it**: a family can post 300 photos to MEDIAFIX and get files back for about €105 (mediafix.be). Say: "the scanning is the cheap part and you can buy it by post for a hundred euro. What you are paying me for is your mother's voice, recorded this morning, and a day that only works while she can still tell you the stories."

**Do not go to €1,500.** It is defensible on value, but it moves the decision from "yes, book it" to "let me ask my brother", and you cannot afford a two week think.

**Never move the €850.** On a street where neighbours talk, a price that moved once moves again. If a family hesitates, the only concession is the €450 morning.

One more thing. A booking that arrives warm, from Serge or from Hajar, costs you about 1.5 hours of selling instead of 13. That makes it worth about €68 an hour instead of €45. **One warm introduction is worth more than the entire price rise.** Be sceptical of the doors, not of the price.

---

## 4. Is one year of access too short? Should it be two years? What happens after?

**Neither. Stop selling years. Give the first month free and start billing in month two.**

The question is the mistake, because "access" is two different things that got mixed together.

1. **The files.** The scans, the voice recordings, the descriptions. These are yours permanently, from the day we make them. You walk away from the day holding them on a stick. They are your family's photographs. I am not renting them back to you.
2. **The service.** Her screen, the workspace where the family adds things from their phones, and the printed card every month. That runs while the subscription runs. €25 a month, cancel any month.

So the price sheet is one line: **€850 for the day. First month free. Then €25 a month, cancel any month.**

**Why no included year.** Your own pricing note forbids promising prepaid service on a page, because it creates a refund argument the day somebody cancels (`docs/company/15-product-ladder.md:25`). Your customers are families of people with dementia, with a modelled lifetime of 18 to 30 months (`docs/company/17-signup-fee-research.md:43`). Some of these people will die in month four. A prepaid year is an argument waiting to happen with a grieving family, and it collides with your own promise that billing stops the day she dies. Nothing prepaid means nothing to refund and nothing to argue about.

**Why not two years.** A second free year is €300 of list price given to the five most loyal households you will ever have, and it is a two year tail of obligations from a one person business that is not launched yet. If at month eleven the family is still adding photographs, waive the second year then and tell them why: "you are still using it, so I am not going to start billing you now." That also gives you a reason to telephone at month eleven, which you would otherwise not have.

**Correct a number from the old draft.** It said a free year costs you €240. That is list price, not cost. This family would not be a subscriber otherwise, so you lose nothing. What a free year actually consumes is twelve printed cards at about €2.10 each, so about €25, plus a couple of euro a month of hosting (`docs/company/15-product-ladder.md:54`).

**What happens after, and say this at the kitchen table before they ask.** If you stop paying, at any time: you already have everything on the stick, nothing has to be requested and nothing costs extra. If you lost the stick I make you another one, free, for two years. Her screen stops and the cards stop, which is the part you were paying for. Nothing is deleted straight away: the archive sleeps for 90 days in case you change your mind, then it is deleted, or sooner if you ask. And if she dies, the subscription stops the day you tell me. No notice period, no final month, no invoice.

Say that last sentence out loud. It is what her brother will repeat back to her on the phone.

---

## 5. Should you mention the device? Should you mention the Recall Book?

### The device

**At the door: no.** The moment you say "keypad" or "device", you are a man selling a gadget and the conversation becomes "does my mother really need another thing".

**But there is a fact you cannot dodge.** Her screen only reacts to typed digits (`frontend/src/hooks/useGlobalKeyboardControls.ts`). There is no number pad drawn on the screen to tap. So a tablet with no keyboard cannot open anything, and a television needs something with keys plugged into it. The honest door sentence is: "It runs on a screen you already own. She types one number, and if that screen has no keys, I bring one that suits her and it is in the price." A plain USB number keypad is €15 to €25 and comes out of the €850. That is cheaper than losing the sale and far cheaper than being caught out at 16:00.

**The Recall Control: say what it is, do not name a price yet.** If her hands clearly need something simpler, say only: "there is a version made for her hands, big numbers, labelled, nothing else on it. It is made to order. I will send you the price tonight." The reason you cannot say a number is that your own documents contradict each other: `docs/company/15-product-ladder.md:34` says €160 and line 94 of the same file says €99, while the landed cost appears as €25 to €30 at line 106 and €8 to €10 at line 147. And migration 057, today, retired the Control tier entirely. Reconcile that file before any hardware price leaves your mouth.

**The Dock: never mention it.** Its production cost is not settled and your own document calls €390 a floor rather than a target (`docs/company/15-product-ladder.md:128`). You cannot ship one in five weeks.

**Do not count hardware in the €4,000.** Two keypads is not a bridge, it is a rounding error.

### The Recall Book

**Do not sell it. Do not put it on the sheet. Do not take a deposit.** It does not exist. Your backlog puts it after ten paying families or a first bereavement request (`docs/company/20-product-backlog.md`).

This is the thing that would hurt you worst. A family loves the idea of a printed book of their mother's life and they will remember hearing about it. Nine months later, at the funeral, somebody says "Andy is making the book". If there is no book you are not a man whose product was delayed. You are the man who took €850 and did not deliver, two hundred metres from your own front door.

**When they raise it, and they will, say exactly this:** "The book is not built yet, so I cannot sell it to you and I am not going to take your money for something that does not exist. What I can do today is capture everything a book would need, including the backs of the photographs and the dates your mother says out loud. When it exists, you are first." Then write their name down in front of them.

**And do the silent part.** Build every archive so a book is possible later: best setting the tool allows, capture every back with writing, type real descriptions, write down dates when they say them. It costs nothing on the day and it is the whole difference between an archive a book can be made from and one it cannot.

Say the honest scanning line in the same breath: "today I am scanning for her screen, and it is good for her screen. If you ever want a printed book, we take the twenty best and scan those again properly." Families trust a man who tells them what his own work is not good enough for.

---

## 6. The "15 channels" logic. Rethink the units.

**Delete all three counted units: the 15 channels, the €25 per extra channel, and the 150 photos.** Here is why, and what replaces them.

**First, never say "channel" to a family. Say "a number".** It is one number on her screen. She types 21 and her wedding appears. To the family it is a drawer with a number on the front.

**Why "15 channels" is wrong.**
- It is not a limit of anything. The system allows 95 numbers. Only four are reserved: 00, 10, 98 and 99 (`backend/src/lib/channelNumbers.ts`). So no family will ever hit a wall.
- It is bad for her. Fifteen numbers is a lot to find your way through when you are losing your way through the day. Six to ten numbers, each obviously different, is a screen she can actually use.
- It counts the wrong scarce thing. Making a number costs you thirty seconds. Your seven hours in her living room is what is scarce.

**Why "€25 for an extra channel" is worse than useless.**
- **It has no time in it.** Your question is the right one and there is no good answer. Does €25 buy the sixteenth number for a month, a year, or forever? Nobody can say, because the thing being charged for has no ongoing cost. The family will assume the worse answer.
- **It contradicts your own product.** Every configuration includes channels with no cap (`docs/company/15-product-ladder.md:38`). A charge on the day for something that is free the next day looks like a trick, and a trick is what stops a referral.
- **It pays you to make her screen worse.** If numbers cost money, a family says "let us put the holidays in with the grandchildren then", and her screen gets harder to use to save money you do not need. That is the strongest argument on this page.

**Why the photo count goes too.** A number with no consequence attached is not a limit, it is a promise waiting to be tested. A family with 260 photos will say "you said 150". And you would never actually invoice a family for the extra twenty five you scanned, so it was never a price at all.

### The units, rewritten

- **Unit one: time.** A full day, roughly 09:30 to 17:30, €850. Or a morning, 09:30 to 13:30, €450. That is the only thing on the invoice.
- **Photographs:** "we scan for as long as the day allows, and anything we do not finish, you post to me afterwards." No count, no per photo charge inside the visit.
- **Numbers on her screen:** "we normally end a day with six to ten, and a morning with three." That is a sentence describing what happens, never a quantity, never an allowance, never a line on an invoice. If they want an eleventh at half past four, make it free in thirty seconds and let them tell the neighbour you did.
- **Years:** there are none. See question 4.
- **Unit two: the postal top up.** They post photographs to you afterwards, you scan, caption and file them into the right numbers, and post the originals back registered. **€0.60 each, minimum 100 photographs.** That is above MEDIAFIX at €0.35 because they send back a folder of files and you put every photograph in the right place with a caption. The minimum stops you driving to the post office for €12. This is the only part of the offer where originals leave the house, so use registered post both ways with a declared value, and never push it at a family who seems nervous about you.

**And offer the honest choice out loud at the kitchen table.** A family with four shoeboxes hears "one day" and thinks "sampler", and they can do the MEDIAFIX arithmetic in ten seconds. So say: "Option one, everything stays in the house and we do the best ones together with her at the table naming faces. Option two, the bulk boxes go to a Belgian scanning company in a tracked box, in your name, at their price, about €105 for 300, and we spend the whole day on her voice and her screen. I will tell you exactly which photographs leave the house and which never do, and you decide." Most careful families choose option two and think more of you for having offered it. What they were buying from you was never the scanning.

---

## 7. The name

**The offer is called Recall Archive.** Not "Recall Archive Day", not "Archive Day".

Three reasons, short. The day is how it is delivered, not what it is. A name with "Day" in it sells a Saturday, and what you actually sell lasts longer than a Saturday. And a second product name forces your website, your invoices and your funding pack to explain two things instead of one.

On the invoice and the sheet: **Recall Archive, one day at your home, €850.** The word "day" is a description, in lower case, in the sentence. It is not part of the name. Rename `docs/company/24-archive-day-service.md` when you next touch it.

---

## 8. How do postcards fit?

The printed card does three jobs, and only one of them is a feature.

**Job one: the thing in your hand at the door.** Do not print a leaflet. Print thirty real cards from your demo archive, front and back, on proper card, to the A6 spec in `docs/company/21-postcard-design-brief.md`. Hand one over whatever they say. A leaflet goes in the bin in front of you. A card with a photograph on it goes on the hall table and the husband picks it up. At about €2.10 each, thirty cards is €63 and it is the best money in this plan.

**Job two: the second delivery, four days after you leave.** At about 16:35 she picks her favourite photograph from everything scanned that day and a daughter writes the line on the back. You print and post it that evening. It lands about four days later, when you are not in the room. A service that only delights while the supplier is present is a performance. One that delights four days later is a product, and that is the day they tell a neighbour.

**Job three: the heartbeat.** One card a month, included in the €25. In month eight, when nobody has opened the workspace for a while, a card lands on her mat and somebody remembers the archive exists. That is exactly the argument your own business model is built on (`docs/company/15-product-ladder.md:9-15`). It costs you about €25 a year per family.

**One thing to fix before the first visit, because the old draft promised something impossible.** You cannot choose a photograph from a family's archive yourself. There is no owner override into a family's content anywhere in the system: your platform login satisfies none of the media checks (`backend/src/routes/owner.ts`). Your dashboard lists families and prints and marks the queue; it cannot open their archive or compose a card. So pick one of these, before you sell anything, and say the true version at the table:

- **Option A, recommended.** Each month you send one short message: "shall I print this month's card? Send me the photograph and the line for the back." Fifteen minutes per family per month. Five families is an hour and a quarter, and it is a reason to talk to them every month, which is how you learn what to build next. It is also completely honest about your access, because you have none.
- **Option B.** On the day, they add you as a co author of their archive, you explain plainly what that lets you see, you write it on the privacy sheet, and you tell them how to switch it off. Then you can make the card yourself.

Do not promise both "I hold no keys" and "I write your card every month" in the same afternoon. They cannot both be true.

**The stopping rules, printed on the sheet.** One phone call stops the cards the same day, no reason needed. One call pauses them for a month. If she moves into a care home, tell me and they follow her. If she dies, they stop that day, and I will offer you one last card, chosen by you, as the final one. A card arriving four weeks after the funeral is not a heartbeat, it is a wound delivered by post.

**Three things not to do.** Do not sell card packs at the door. Do not label anything "with postcard", because every plan has one (`docs/company/15-product-ladder.md:42`). And do not carry a family's own card to their neighbours' doors without three written permissions, ticked separately on the day: may I show your card, may I use your name, may I give your number to one neighbour. That card has their mother's face on it and it tells the street she has dementia.

**One warning from your own backlog.** Card automation does not exist yet. Every card you promise in October is a card you personally print. Five families is fine. Fifteen is not, and that is a good reason not to oversell in November.

---

## 9. How exactly do you reach €4,000 by 25 October?

Today is Thursday 17 September. The deadline is Sunday 25 October. The last safe banking day is Friday 23 October.

### The arithmetic, including the part that could break it

No deposits, so nothing counts until a visit is delivered and paid. And there may be 21% VAT. Until the accountant answers, set aside 21% of everything you collect. **To keep €4,000 you may need to collect about €4,840.**

**Target: four full days and three mornings.** 4 × €850 plus 3 × €450 is **€4,750 collected**.
- If no Belgian VAT is due: €4,750 collected, about €400 of costs, so about **€4,350 kept**. Clears it.
- If VAT is due: €4,750 becomes €3,926 kept, minus costs, so about **€3,575**. Short. One extra morning or one second visit closes the gap.

Costs before the first euro arrives: copy stand €25 to €40, keypad and adapter €12 to €25, backup keyboard about €25, a USB stick per family about €15, portable drive €60 to €90 if you do not own one, cloth, brush, power bank and lead about €40, printing about €40, thirty cards about €63, fuel about €60. Call it **€300 to €400**.

### Week by week

**Week 1, 17 to 20 September. The gate. No selling.**
Send the accountant the two questions. Test the money route with a real transfer. Test the three emails to Belgian addresses. Find the upload limit. Run migrations 044 to 058 and deploy. Buy the copy stand, keypad, sticks and drive. Saturday 19: the rehearsal visit with Serge, four hours, stopwatch on every block, and ask for permission to use their name and number. Sunday 20: write the one page, print 80, write the letters, build your demo.
**Cash: €0.** This week will feel like wasting your most valuable week. Skipping it buys you a disaster in front of a stranger.

**Week 2, 21 to 27 September. First contact.**
Monday to Wednesday evenings: hand deliver 60 addressed handwritten letters. All week: the warm channels, which will probably beat the street. Serge. Hajar, three named families, not a notice on a board. One post in Dutch on LinkedIn and Facebook and in the mantelzorger groups. Every name on the request invite list, written to personally. Sanne and Ingrid. Email a Rotary or Lions president offering a free twenty minute talk. Saturday 26 morning: knock the doors you wrote to. Sunday 27, 15:00 to 18:00: the open afternoon at your own kitchen table.
**Target: six kitchen table conversations, three sold. Cash: €0 to €850.**

**Week 3, 28 September to 4 October.** Saturday 3: full day. Sunday 4: morning. Weekday evenings: 40 more letters.
**Cumulative: about €1,300 to €2,150.**

**Week 4, 5 to 11 October.** The club talk if it is offered. Saturday 10: full day. Sunday 11: morning. **Sunday 5 is the checkpoint, see below.**
**Cumulative: about €2,600 to €3,450.**

**Week 5, 12 to 18 October.** One weekday morning if booked. Saturday 17: full day. Sunday 18: morning. This is the last safe delivery weekend. Before you pack the car at every visit, ask whether the boxes justify a second morning at €450. That is your best paid work: no selling cost at all, about €90 an hour.
**Cumulative: €4,750.**

**Week 6, 19 to 25 October. Nothing new is sold.** Chase every transfer on Monday and again on Wednesday. This week is the buffer for the visit that moved and the family who went on holiday. Build it in now and you will not need it at the end.

### Where the families come from, in order of speed

1. Your own kitchen table on a Sunday afternoon. Five families in three hours, and it kills the stranger objection.
2. Serge and Christine's family. One paid visit and, more importantly, two names.
3. Hajar's care home. The most motivated buyers in Belgium. Three named families, not a poster.
4. A Rotary or Lions talk. Twenty minutes to a room full of wealthy people in their fifties who all have this parent and are short of decent speakers.
5. Addressed handwritten letters, then Saturday morning doors.
6. The request invite list on recall.family. Telephone them, do not email.
7. One post in Dutch, after your first real visit, so it is true.
8. Second visits to families you have already served. Zero selling cost.
9. The pharmacy, the GP waiting room, the physio, the parish hall. Cards with tear off numbers, never a poster.

### The honest paragraph

Everything above is arithmetic. This is the truth. There is no conversion figure anywhere in your documents for selling an €850 home service door to door in Belgium, because nobody has ever done it. My planning assumption is that of 100 doors about 40 open, about 10 listen for two minutes, and 2 to 4 book a kitchen table meeting, of which roughly half buy. On those numbers seven sales needs 250 to 350 contacts, which is more than four Saturdays of knocking can produce while you are also delivering. I am telling you these are guesses, because if you plan on them as facts and they turn out to be half as good, you will find that out on 15 October with nothing left to do about it. **The most likely honest outcome is three to five sales, €2,500 to €4,000 collected, and short of €4,000 kept if VAT applies.** Expect the warm channels to carry it. If five of the seven come from Serge, Hajar, the club and your own network, and two from the street, the plan works and you have tested a channel for November. That is not a disappointment. That is the good version.

**Checkpoint, Sunday 5 October, in the calendar now.** If fewer than three visits are sold by then, stop arguing with the plan and switch, in this order: stop knocking and put every hour into warm introductions and the open afternoon; go back to every family you have already visited and sell the second morning at €450; sell the postal top up at €0.60 a photo to the families who said no to a visit; and only fourth, sell more €450 mornings to strangers, remembering that nine mornings is more delivery work than four full days.

**What this plan must not become.** Do not spend €571.94 on the scanner before a visit is paid. Do not drop the price to close a hesitant family, because the family who needed €600 will also need a free second visit. Do not take money for the Recall Book. Do not perform a visit without the signed request to start early. Do not count a booking as money.

**One last thing, worth more than the €4,000.** Whatever happens, you will finish October holding something your company has never had: real numbers from real strangers, three or four families who paid full price, and the recorded voices of three or four people who will not be able to record them next year. Keep the door sheet.

---

## Risks, and what you do about each

1. **Her screen expires after 30 days on the code that is live now.** Migration 056 says the cookie that makes a screen her screen was signed for 30 days and never renewed. A family set up on 3 October goes dark on 3 November, silently, the week after your check in call. *Mitigation: run migrations 056 to 058, deploy both halves from a clean worktree, pair a test screen and check its renewal date, before you take one euro.*
2. **No email means no archive.** The six digit sign up code travels only in the email and there is no way round it. *Mitigation: test to Telenet, Proximus, Outlook and Gmail, junk folders included, and fix the sending domain if any of them lands in spam.*
3. **A new family has no password, so their phone cannot sign in and their screen cannot be paired.** The route to set one exists but no page calls it. *Mitigation: either have your builder add a small "choose your family password" screen this week, or prove the reset email works and use it at 10:20 on the day.*
4. **Signing up on your own laptop steals their only screen slot.** The browser that signs up becomes the family's one trusted screen, and a second device is refused later. *Mitigation: do the sign up on the device that will be her screen. Practise once.*
5. **Uploads are refused at exactly the volumes you produce.** Production refuses a request over about 32 MB, the server refuses more than 20 files, and the desktop page sends every photo in one request. The number is created before the upload, so a refusal leaves an empty number on her screen. *Mitigation: use the phone flow, or six files per batch, and find the limit at home first.*
6. **VAT, unresolved, and it is the difference between five sales and seven.** *Mitigation: set aside 21% of everything you collect. One written question to the accountant today.*
7. **Doorstep rules.** A kitchen table contract carries a 14 day right to withdraw, and door to door selling to consumers may need an itinerant trade authorisation you do not have. *Mitigation: ask both in writing this week. Until answered, knock for appointments only, mention no price at the door, and get the written request to start early signed before you unpack.*
8. **The money route is undecided.** Nobody has been invoiced yet, so no company is needed today (owner, 26 Sep 2026). The first sale needs an invoicing entity and a Belgian (SEPA) account. *Mitigation: ask it in writing this week, and test a real transfer once the account is decided.*
9. **You look like the elder fraud warning.** Man knocks, asks about your elderly mother, wants into her house, wants a transfer. *Mitigation: no deposit, invite them to your house first, carry your ID, one named family they can phone, your own street on the page.*
10. **Other people's photographs in your personal cloud.** PhotoScan saves to your camera roll, which syncs by default. *Mitigation: turn sync off or use an album that does not sync, copy to a portable drive before leaving, delete once the upload is verified, and tell them you did.*
11. **The product is in English and she is Flemish.** The display greets her in English and Dutch is still on the backlog. In dementia the second language goes first. *Mitigation: either ship Dutch on the display before the first Flemish visit, which is launch work anyway, or say it at the kitchen table with the screen in front of them, early, and let them judge. Never let them find it at 15:00 on the day.*
12. **The boxes are not what you think.** Glued albums, sticky pages under film, Polaroids and several hundred slides. *Mitigation: open every album at the kitchen table visit and count. Carry the copy stand. Say plainly that slides are not included and carry the name of a lab that does them.*
13. **She has a bad day.** *Mitigation: record in the morning, promise no number of recordings, and offer a free 90 minute return if the day does not deliver. Cap it in writing.*
14. **No insurance, and irreplaceable originals in your hands.** *Mitigation: ask a broker this week, and until then keep the rule "originals never leave the house" and put one plain line in the contract about damage.*
15. **A shared attempt limit can lock the house out mid afternoon.** Twenty attempts per fifteen minutes from one home's connection, shared across login, pairing and PIN entry. *Mitigation: do the sign in work in one early burst, and carry a hotspot, because moving a device onto it gives a fresh count.*
16. **Your own time.** Four full days, three mornings, seven evenings and roughly thirty hours of selling, taken from a product with four open launch blockers. *Mitigation: decide now which launch work is allowed to slip, so you are not choosing at midnight in October.*

---

## Decisions only you can make

1. VAT and the invoicing entity: Nobody has been invoiced yet, so no company is needed today (owner, 26 Sep 2026). Before the first sale, get one written answer from the accountant: which entity invoices EUR 850 for a home service in Belgium, whether Belgian VAT applies to it, and whether the monthly subscription needs its own registration. This decides whether you need five sales or seven.
2. Itinerant trade and doorstep rules: ask an ondernemingsloket (Acerta, Liantis, Xerius, Securex) whether you need an authorisation to sell a service door to door, and get the exact wording a customer must sign to let you start work inside the 14 day withdrawal period. Until you have it, knock for appointments only.
3. Which bank account receives the money, and whether you accept Payconiq or instant transfer in the room. The account follows from the invoicing entity, which the accountant settles before the first sale.
4. Whether to spend builder time this week on two small fixes before selling: a screen that lets a brand new family choose its own family password, and smaller upload batches on the desktop create page. Both are short jobs and both break a paid day if left.
5. Whether Dutch ships on the display before the first Flemish visit, or whether you say the English sentence at the kitchen table and let the family judge.
6. Reconcile docs/company/15-product-ladder.md with the live code. The code says two configurations at EUR 25 a month or EUR 275 a year (migration 057). The document still says four tiers at EUR 20 to EUR 35 and gives two different Control prices, EUR 160 and EUR 99. No hardware price should be spoken until you fix this.
7. How the monthly postcard actually gets made: option A, you message the family each month and they send the photograph and the line, or option B, they add you as a co author of their archive on the day and you compose it. You cannot do it from the owner dashboard, and you cannot promise both 'I hold no keys' and 'I write your card every month'.
8. Whether to do one or two unpaid rehearsal visits before charging anyone, and whether Serge's family is asked to pay.
9. Whether the Epson FastFoto at EUR 571.94 is bought after the first paid day, after the second, or rented at EUR 112.50 a week. My recommendation is to buy it only out of money a family has already paid you.
10. Whether you are willing to accept the realistic outcome of three to five sales, and what your plan B for the rest of the money is if the 5 October checkpoint comes in under three visits sold.
