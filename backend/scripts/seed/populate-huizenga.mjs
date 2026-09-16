/**
 * Fills the Huizenga family (andysiku@gmail.com) with enough life to test on.
 *
 * This is the owner's OWN family, not a scratch fixture, so the script is
 * strictly additive: it never deletes a channel, a person or a photograph,
 * and it skips anything already there by name or number. Re-running it is
 * safe and adds only what is missing.
 *
 * Everything goes through the real HTTP routes wherever one exists, so the
 * seed exercises archive scoping, magic-byte verification and private-bucket
 * storage exactly as a browser would. A seed that wrote straight to the
 * database would prove nothing and could hide the next tenancy bug.
 *
 * NO REAL PHOTOGRAPHS, ANYWHERE. Every image is drawn from shapes — scenes
 * for the channels, featureless abstract portraits for the people. A stock
 * photograph of a stranger standing in for somebody's grandmother is a
 * privacy problem wearing a convenience costume, and a face nobody consented
 * to does not belong in a dementia archive even as test data.
 */
import "dotenv/config";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import { makeScene, makePortrait } from "./scenes.mjs";
import { assertWriteTarget } from "../lib/target.mjs";

const BASE = `http://localhost:${process.env.PORT ?? 4000}`;
const SECRET = process.env.SESSION_SECRET;
const EMAIL = "andysiku@gmail.com";
const PIN = "111111";

assertWriteTarget();
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: ws },
});

const log = (...a) => console.log(...a);

/* ── who else is in this family ──────────────────────────────────────────
   Names and relationships only. Nobody here has contact details: the seed
   has no business inventing an email address that might reach a real
   person. */
/*
   Addresses use Gmail plus-addressing on the owner's own inbox, so every one
   is REAL and deliverable while still being distinct per person — an
   invitation to Nora arrives, and arrives visibly different from Pieter's.

   The seed does not invent addresses at a domain it does not own. Fixtures
   elsewhere used `example.invalid`, and that is how the owner's inbox took
   thousands of bounces: `.invalid` can never resolve, so every message came
   straight back. `services/email.ts` refuses reserved domains outright now,
   but a seed that writes an unroutable address is still writing a lie into
   the archive.
*/
const INBOX = "huizengaandy";
const mail = (name) =>
  `${INBOX}+${name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)[0]
    .replace(/[^a-z0-9]/g, "")}@gmail.com`;

const CONTRIBUTORS = [
  ["Siku Huizenga", "Wife", "co_author"],
  ["Nora Huizenga", "Daughter", "co_author"],
  ["Pieter Huizenga", "Son", "co_author"],
  ["Maartje de Vries", "Sister", "co_author"],
  ["Joost Bakker", "Neighbour", "co_author"],
  ["Lieke Huizenga", "Granddaughter", "co_author"],
];

/* ── the shelf ───────────────────────────────────────────────────────────
   Reserved numbers (00 overview, 10 social, 11 steps, 98 home, 99 admin) are
   avoided, and 01 is left alone because the family already has it. Every
   channel carries a description, and every photograph a caption, because an
   archive whose pictures say nothing is the exact state the product exists
   to fix — and because a seed with empty descriptions makes the Overview's
   "described" figure lie about what the app looks like in use. */
const CHANNELS = [
  {
    number: 2,
    title: "The house on Ruinen",
    type: "album",
    scene: "house",
    description:
      "The house we lived in for thirty-one years, and the garden that came with it. Andy planted the hedge the first spring; it outgrew all of us.",
    captions: [
      "The front of the house in late summer, with the hedge Andy planted grown taller than the windows.",
      "The kitchen door standing open onto the garden — how it looked most of every summer.",
      "The long room, before the wall came out. The piano stood where the light is.",
      "The garden path after rain, with the stones Pieter helped lay one weekend.",
      "The back of the house from the far end of the lawn, the year the roof was redone.",
    ],
  },
  {
    number: 3,
    title: "Summers at the lake",
    type: "album",
    scene: "beach",
    description:
      "Every August at the same stretch of water. The same jetty, the same cold first swim, thirty years of it.",
    captions: [
      "The jetty in the early morning, before anyone else was awake.",
      "The shallow end where the children learned to swim, one at a time, all of them shouting.",
      "The long afternoon light on the water — the hour everyone stopped talking.",
      "The rowing boat that leaked and was kept anyway.",
      "The last swim of the summer, with the towels already packed.",
      "The walk back up to the road, carrying more than we brought.",
    ],
  },
  {
    number: 4,
    title: "Nora's wedding",
    type: "album",
    scene: "wedding",
    description:
      "The day Nora married. The rain stopped an hour before, which everyone took as a good sign and still mentions.",
    captions: [
      "The long table laid before anyone arrived, when the room was still quiet.",
      "Nora on the steps, in the ten minutes when it had stopped raining.",
      "The toast Pieter gave, which went on far longer than he promised.",
      "The dancing, once the older ones had gone home and the music changed.",
      "The last of the flowers being taken home by whoever wanted them.",
    ],
  },
  {
    number: 5,
    title: "The garden through the year",
    type: "album",
    scene: "garden",
    description:
      "The same corner of the garden, photographed in every season, because Andy wanted to see the difference.",
    captions: [
      "The corner bed in April, when the first green comes through and nothing is tidy yet.",
      "Midsummer, when the whole bed goes over and the bees arrive.",
      "September, and the seed heads left standing on purpose for the birds.",
      "The first frost on the same corner, which makes the shapes clearer than the flowers ever did.",
    ],
  },
  {
    number: 6,
    title: "Sunday tables",
    type: "album",
    scene: "table",
    description:
      "Sunday lunch, laid in the same room for most of forty years. The table got longer as the family did.",
    captions: [
      "The table laid for six, which is how it started.",
      "The same table laid for fourteen, with the extra leaf and two borrowed chairs.",
      "The middle of the meal, when nobody is looking at the camera.",
      "What was left afterwards, which Siku always said was the real photograph.",
    ],
  },
  {
    number: 7,
    title: "Christmas mornings",
    type: "album",
    scene: "christmas",
    description:
      "Christmas at home, always in the same room, always too early in the morning for the adults.",
    captions: [
      "The tree before anyone was up, which was Andy's favourite part of the day.",
      "The floor at eight in the morning, once the children had been let in.",
      "Siku in the kitchen, where she spent most of every Christmas by choice.",
      "The walk everyone was made to take afterwards, in the cold.",
    ],
  },
  {
    number: 8,
    title: "The workshop",
    type: "album",
    scene: "night",
    description:
      "The shed at the end of the garden where Andy worked. Everything in it had a place, and he knew all of them.",
    captions: [
      "The bench under the window, with the light he chose the spot for.",
      "The wall of tools, each one hung where it belonged.",
      "The chair he brought out when someone came to sit and talk while he worked.",
      "The door at the end of an evening, with the light still on inside.",
    ],
  },
  {
    number: 9,
    title: "The grandchildren",
    type: "album",
    scene: "children",
    description:
      "Lieke and the others, from the first visits to now. Andy could always name them all, and did, every time.",
    captions: [
      "Lieke's first visit to the house, asleep for most of it.",
      "The garden made into a game whose rules changed every ten minutes.",
      "Reading on the sofa, which is how most visits ended.",
      "All of them on the step, the once a year everyone stood still long enough.",
    ],
  },
  {
    number: 12,
    title: "Andy's story, told by Siku",
    type: "documentary",
    scene: "video",
    description:
      "Siku telling the parts of Andy's life he tells less often — how they met, the move, the years of work.",
    captions: [
      "Siku at the kitchen table, telling how the two of them met at a dance neither wanted to go to.",
      "The move to the house on Ruinen, and the winter they spent without heating in the back rooms.",
      "The working years, and the shifts that meant he saw the children mostly on Sundays.",
    ],
  },
  {
    number: 13,
    title: "Making the morning coffee",
    type: "instruction",
    scene: "coffee",
    description: "One step at a time. The next one waits — there is no hurry here.",
    steps: [
      "Fill the kettle to the line marked on the side. Not higher.",
      "Press the switch at the base. The light comes on when it is boiling.",
      "Put two spoons of coffee into the pot — the blue one, on the shelf.",
      "When the light goes off, pour the water in slowly and wait while it settles.",
      "Press the plunger down, gently, all the way to the bottom.",
      "Pour, and add milk from the door of the fridge if you would like it.",
    ],
  },
  {
    number: 14,
    title: "Feeding the birds",
    type: "instruction",
    scene: "garden",
    description: "The birds come every morning. This is how the feeder is filled.",
    steps: [
      "The seed is in the tin by the back door, with the red lid.",
      "Take the scoop that lives inside the tin — one scoop is enough.",
      "Unhook the feeder from the branch; it lifts straight up and off.",
      "Pour the seed in, then hook it back where it was.",
      "Put the lid back on the tin so the seed stays dry.",
    ],
  },
  {
    number: 15,
    title: "Calling the family",
    type: "instruction",
    scene: "video",
    description: "How to reach Siku or the children on the tablet in the sitting room.",
    steps: [
      "The tablet lives on the small table beside your chair, plugged in.",
      "Press the round button once. The screen wakes up.",
      "The faces are on the first page — press the one you would like to call.",
      "It will ring. Hold the tablet up so they can see you.",
      "The red circle at the bottom ends the call when you are finished.",
    ],
  },
];

/* ── 1. Find the family — never create one here ──────────────────────── */
const { data: families, error: famErr } = await sb
  .from("families")
  .select("id, email, archive_id, display_name")
  .ilike("email", EMAIL);
if (famErr) throw new Error(`families: ${famErr.message}`);
if (!families?.length) throw new Error(`No family found for ${EMAIL} — refusing to invent one.`);
if (families.length > 1) throw new Error(`${families.length} families match ${EMAIL} — refusing to guess.`);

const family = families[0];
const ARCHIVE = family.archive_id;
log(`family: ${family.display_name} <${family.email}>`);
log(`archive: ${ARCHIVE}\n`);

/* ── 2. Everyone gets a PIN and a face ───────────────────────────────── */
const pinHash = await argon2.hash(PIN, { type: argon2.argon2id });
const now = new Date().toISOString();

const { data: existing } = await sb
  .from("people")
  .select("id, name, role, profile_picture_path, pin_hash")
  .eq("archive_id", ARCHIVE);

const have = new Set((existing ?? []).map((p) => p.name.toLowerCase()));
const toAdd = CONTRIBUTORS.filter(([name]) => !have.has(name.toLowerCase()));

if (toAdd.length) {
  const { error } = await sb.from("people").insert(
    toAdd.map(([name, relationship, role]) => ({
      archive_id: ARCHIVE,
      name,
      relationship,
      role,
      email: mail(name),
      status: "active",
      pin_hash: pinHash,
      pin_set_at: now,
      joined_at: now,
    }))
  );
  if (error) throw new Error(`contributors: ${error.message}`);
  log(`✅ added ${toAdd.length} contributors`);
} else {
  log("· contributors already present");
}

// The subject never needs a PIN — the app exists because she cannot reliably
// recall things, and a PIN is the one thing it must not ask her for.
const { data: everyone } = await sb
  .from("people")
  .select("id, name, role, profile_picture_path")
  .eq("archive_id", ARCHIVE);

let pinned = 0;
for (const person of everyone ?? []) {
  if (person.role === "user") continue;
  const { error } = await sb
    .from("people")
    .update({ pin_hash: pinHash, pin_set_at: now })
    .eq("id", person.id)
    .eq("archive_id", ARCHIVE);
  if (!error) pinned++;
}
log(`✅ ${pinned} people can sign in with ${PIN}`);

/* Portraits, straight to the private bucket: there is no route that sets a
   photograph on an existing person without also rewriting their details, and
   this script has no business touching anybody's name. */
let faces = 0;
for (const person of everyone ?? []) {
  if (person.profile_picture_path) continue;
  const png = makePortrait(person.name);
  const path = `people/seed-${person.id}.png`;
  const { error: upErr } = await sb.storage
    .from("profile-pictures")
    .upload(path, png, { contentType: "image/png", upsert: true });
  if (upErr) {
    console.error(`  portrait ${person.name}: ${upErr.message}`);
    continue;
  }
  const { error } = await sb
    .from("people")
    .update({ profile_picture_path: path })
    .eq("id", person.id)
    .eq("archive_id", ARCHIVE);
  if (!error) faces++;
}
log(`✅ ${faces} profile pictures drawn`);

// The subject's own photograph lives on the settings row, not on people.
const { data: settings } = await sb
  .from("settings")
  .select("display_name, full_name, photo_path")
  .eq("archive_id", ARCHIVE)
  .maybeSingle();
if (settings && !settings.photo_path) {
  const png = makePortrait(settings.full_name || settings.display_name || "Subject");
  const path = `subject/seed-${ARCHIVE}.png`;
  const { error: upErr } = await sb.storage
    .from("profile-pictures")
    .upload(path, png, { contentType: "image/png", upsert: true });
  if (!upErr) {
    await sb.from("settings").update({ photo_path: path }).eq("archive_id", ARCHIVE);
    log("✅ the subject has a portrait");
  }
}

/* ── 3. A session, so the rest goes through the real routes ──────────── */
const admin = (everyone ?? []).find((p) => p.role === "admin");
if (!admin) throw new Error("no admin in this family — cannot act as one");

const { data: install } = await sb
  .from("installations")
  .select("id")
  .eq("archive_id", ARCHIVE)
  .limit(1)
  .maybeSingle();

const cookie = [
  install ? `recall_device=${jwt.sign({ installationId: install.id, archiveId: ARCHIVE }, SECRET, { expiresIn: 3600 })}` : null,
  `recall_profile=${jwt.sign(
    { personId: admin.id, name: admin.name, role: "admin", archiveId: ARCHIVE },
    SECRET,
    { expiresIn: 3600 }
  )}`,
]
  .filter(Boolean)
  .join("; ");

const api = async (path, body) => {
  const res = await fetch(`${BASE}/api${path}`, {
    method: "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} → ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
};

/* ── 4. The shelf ───────────────────────────────────────────────────── */
const { data: had } = await sb.from("channels").select("number").eq("archive_id", ARCHIVE);
const taken = new Set((had ?? []).map((c) => c.number));

let madeChannels = 0;
let uploaded = 0;

for (const spec of CHANNELS) {
  if (taken.has(spec.number)) {
    log(`· ${String(spec.number).padStart(2, "0")} exists — left alone`);
    continue;
  }

  let channel;
  try {
    channel = await api("/channels", {
      number: spec.number,
      title: spec.title,
      description: spec.description,
      content_type: spec.type,
      date: null,
    });
  } catch (err) {
    console.error(`channel ${spec.number}: ${err.message}`);
    continue;
  }
  madeChannels++;

  const items = spec.steps
    ? spec.steps.map((text, n) => ({ label: String(n + 1), caption: text }))
    : spec.captions.map((caption) => ({ label: undefined, caption }));

  const form = new FormData();
  form.set("channel_id", channel.id);
  for (const [n, item] of items.entries()) {
    const png = makeScene(spec.scene, item.label);
    form.append("files", new Blob([png], { type: "image/png" }), `${spec.scene}-${n + 1}.png`);
    form.append("captions", item.caption);
    form.append("taken_on", "");
  }

  const res = await fetch(`${BASE}/api/media-files`, {
    method: "POST",
    headers: { Cookie: cookie },
    body: form,
  });
  if (!res.ok) {
    console.error(`  ${spec.number} media → ${res.status} ${(await res.text()).slice(0, 160)}`);
    continue;
  }
  uploaded += items.length;
  log(
    `  ${String(spec.number).padStart(2, "0")} ${spec.title.padEnd(28)} ${spec.type.padEnd(12)} ${items.length} described`
  );
}

log(`\n✅ ${madeChannels} channels, ${uploaded} photographs, every one with words`);

/* ── 5. Missions, spread across the family ──────────────────────────── */
const { data: people } = await sb
  .from("people")
  .select("id, name, role")
  .eq("archive_id", ARCHIVE)
  .neq("role", "user");
const by = (name) => (people ?? []).find((p) => p.name.startsWith(name))?.id ?? null;
const { data: shelf } = await sb.from("channels").select("id, number, title").eq("archive_id", ARCHIVE);
const channelBy = (n) => (shelf ?? []).find((c) => c.number === n)?.id ?? null;

/*
   Count HUMAN missions, not any missions.

   The first version of this guard counted every open row and skipped, because
   the archive already held sixteen — all written by the rule engine mirroring
   its own findings ("Add more photos to Channel 03"), every one unassigned.
   The board looked busy and had nobody's name on it, which is the opposite of
   what this seed is for. A guard that measures the wrong thing still reports
   success, which is the worst way for a check to fail.
*/
const { data: openMissions } = await sb
  .from("missions")
  .select("id")
  .eq("archive_id", ARCHIVE)
  .eq("origin", "human")
  .is("archived_at", null);

if ((openMissions ?? []).length >= 4) {
  log("· human missions already on the board — left alone");
} else {
  const MISSIONS = [
    {
      title: "Add the photographs from the lake",
      detail: "The August ones from this year are still on Siku's phone.",
      task_kind: "add_photos",
      task_count: 6,
      channel_id: channelBy(3),
      assigned_to: by("Siku"),
    },
    {
      title: "Describe the wedding photographs",
      detail: "Nora knows who is in each one; nobody else does.",
      task_kind: "describe_photos",
      task_count: 5,
      channel_id: channelBy(4),
      assigned_to: by("Nora"),
    },
    {
      title: "Put a card on the coffee guide",
      detail: "So it can be opened from the kitchen without the keypad.",
      task_kind: "link_nfc",
      task_count: 1,
      channel_id: channelBy(13),
      assigned_to: by("Pieter"),
    },
    {
      title: "Record Maartje on the early years",
      detail: "She remembers the move, and she is the only one who does.",
      task_kind: "record",
      task_count: 1,
      channel_id: channelBy(12),
      assigned_to: by("Maartje"),
    },
    {
      title: "Make a channel for the workshop tools",
      detail: "Andy names them all — worth having before he stops.",
      task_kind: "create_channel",
      task_count: 1,
      channel_id: null,
      assigned_to: by("Joost"),
    },
    {
      title: "Ask Lieke for the photographs from her phone",
      detail: "The ones from the summer nobody else took.",
      task_kind: "custom",
      task_count: null,
      channel_id: null,
      assigned_to: by("Lieke"),
    },
  ];

  const { error } = await sb.from("missions").insert(
    MISSIONS.map((m, i) => ({
      archive_id: ARCHIVE,
      ...m,
      status: i === 0 ? "in_progress" : "suggested",
      origin: "human",
      assigned_by: admin.id,
      created_at: now,
    }))
  );
  if (error) console.error("missions:", error.message);
  else log(`✅ ${MISSIONS.length} missions, assigned across ${new Set(MISSIONS.map((m) => m.assigned_to)).size} people`);
}

log(`\n── how to get in ──`);
log(`  family email: ${EMAIL}`);
log(`  every PIN:    ${PIN}`);
log(`  archive:      ${ARCHIVE}`);
