/**
 * ⚠ RETIRED — this script cannot run, and has not been able to since M111.
 *
 * It seeded demo content from a Contentful asset export by signing in at
 * `POST /admin/login` with an `ADMIN_PASSWORD`. Both are gone: there is no
 * `/admin/login` route in `backend/src/routes/` any more, and `ADMIN_PASSWORD`
 * is read by nothing in the codebase. The single-admin-password model was
 * replaced by the family identity corridor — a family email and password, a
 * profile, and a PIN (`docs/specs/identity-model.md`).
 *
 * It is kept for the CSV-parsing and channel-shaping logic below, which is
 * still the record of how the original archive was imported. **Do not run it**
 * expecting it to work; the sign-in call at the bottom will 404.
 *
 * If you need seeded content today, use `scripts/seed/` (the scene seeders) or
 * `scripts/scratch-family.mjs`, which talk to the current model. Porting this
 * importer would mean giving it a family session and an admin PIN.
 *
 * Original usage, for the record:
 *   node scripts/seed.mjs <export.csv> [--dry-run]
 */
import { readFileSync } from "node:fs";
import { config } from "dotenv";

config();

const API = process.env.SEED_API_URL ?? `http://localhost:${process.env.PORT ?? 4000}`;
const csvPath = process.argv[2];
const dryRun = process.argv.includes("--dry-run");

if (!csvPath) {
  console.error("Usage: node scripts/seed.mjs <export.csv> [--dry-run]");
  process.exit(1);
}

// ---------------------------------------------------------------- parse CSV

/** Pulls the embedded asset JSON out of each row, keyed by filename to dedupe. */
function parseAssets(csv) {
  const assets = new Map();

  for (const line of csv.split(/\r?\n/).slice(1)) {
    const match = line.match(
      /\{""url"":""([^"]+)"".*?""fileName"":""([^"]+)"",""contentType"":""([^"]+)""/
    );
    if (!match) continue;

    const [, url, fileName, contentType] = match;
    if (!assets.has(fileName)) {
      assets.set(fileName, { url: `https:${url}`, fileName, contentType });
    }
  }

  return [...assets.values()];
}

const assets = parseAssets(readFileSync(csvPath, "utf8"));
const pick = (re) =>
  assets.filter((a) => re.test(a.fileName)).sort((a, b) => a.fileName.localeCompare(b.fileName, undefined, { numeric: true }));

const geraldine = pick(/^Geraldine_\d+\.jpg$/);
const christine = pick(/^05_Christine_\d+\.jpg$/);
const breakfast = pick(/^11_MonPetitDej_\d+\.jpg$/);
const videos = pick(/\.mp4$/);
const portrait = assets.find((a) => a.fileName === "selected_7.jpg");

// ---------------------------------------------------------------- seed plan
// Channel numbers follow the old export's filename prefixes where present
// (05_Christine -> 5). 10, 11, 98 and 99 are reserved by the display.

const authors = [
  {
    key: "geraldine",
    name: "Géraldine",
    relationship: "Fille",
    description: "Sa fille aînée, qui vit à Bruxelles.",
    picture: geraldine[0],
  },
  {
    key: "suzanne",
    name: "Suzanne",
    relationship: "Amie",
    description: "Une amie de longue date.",
    picture: portrait,
  },
  {
    key: "andy",
    name: "Andy",
    relationship: "Petit-fils",
    description: "Son petit-fils, qui a rassemblé ces souvenirs.",
    picture: christine[0],
  },
];

const channels = [
  {
    number: 5,
    title: "Christine",
    description:
      "Quelques portraits de Christine, pris lors d'un après-midi ensoleillé à la maison.",
    content_type: "album",
    date: "2024-08-27",
    author: "andy",
    media: christine,
  },
  {
    number: 6,
    title: "Géraldine",
    description:
      "Des moments passés avec Géraldine — promenades, repas de famille et éclats de rire.",
    content_type: "album",
    date: "2024-08-28",
    author: "geraldine",
    media: geraldine,
  },
  {
    number: 7,
    title: "Un message de Suzanne",
    description: "Suzanne a enregistré ce petit message pour toi.",
    content_type: "video",
    date: "2024-08-17",
    author: "suzanne",
    media: videos,
  },
];

// 11_MonPetitDej -> the breakfast routine, which the display shows under Steps.
const steps = [
  {
    name: "Mon petit-déjeuner",
    description_whole:
      "Les étapes pour préparer le petit-déjeuner, une image à la fois.",
    items: [
      "Sortir une tasse et une assiette.",
      "Mettre l'eau à chauffer.",
      "Préparer le café ou le thé.",
      "Prendre le pain et le beurre.",
      "Tartiner le pain.",
      "S'asseoir et prendre le temps de savourer.",
    ].map((description, i) => ({ description, image: breakfast[i], display_order: i })),
  },
];

// ---------------------------------------------------------------- API client

let cookie = "";

async function api(path, { method = "GET", json, form } = {}) {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      ...(cookie ? { Cookie: cookie } : {}),
      ...(json ? { "Content-Type": "application/json" } : {}),
    },
    body: json ? JSON.stringify(json) : form,
  });

  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${method} ${path} -> ${res.status}: ${body}`);
  }

  return res.status === 204 ? null : res.json();
}

async function fetchAsset(asset) {
  const res = await fetch(asset.url);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${asset.fileName}`);
  return new Blob([await res.arrayBuffer()], { type: asset.contentType });
}

// ---------------------------------------------------------------- run

console.log(`Assets: ${assets.length} unique`);
console.log(
  `Plan: ${authors.length} authors, ${channels.length} channels ` +
    `(${channels.reduce((n, c) => n + c.media.length, 0)} media), ` +
    `${steps.length} step list (${steps[0].items.length} items)\n`
);

if (dryRun) {
  for (const c of channels) {
    console.log(`  [${String(c.number).padStart(2, "0")}] ${c.title} — ${c.media.length} file(s)`);
    c.media.forEach((m) => console.log(`        ${m.fileName}`));
  }
  console.log("\nDry run — nothing was written.");
  process.exit(0);
}

await api("/admin/login", { method: "POST", json: { password: process.env.ADMIN_PASSWORD } });
console.log("Authenticated.");

const authorIds = {};
for (const author of authors) {
  const form = new FormData();
  form.set("name", author.name);
  form.set("relationship", author.relationship);
  form.set("description", author.description);
  if (author.picture) {
    form.set("profile_picture", await fetchAsset(author.picture), author.picture.fileName);
  }

  const created = await api("/authors", { method: "POST", form });
  authorIds[author.key] = created.id;
  console.log(`Author: ${author.name}`);
}

for (const channel of channels) {
  const created = await api("/channels", {
    method: "POST",
    json: {
      number: channel.number,
      title: channel.title,
      description: channel.description,
      content_type: channel.content_type,
      date: channel.date,
      author_id: authorIds[channel.author],
    },
  });

  if (channel.media.length) {
    const form = new FormData();
    form.set("channel_id", created.id);
    for (const asset of channel.media) {
      form.append("files", await fetchAsset(asset), asset.fileName);
    }
    await api("/media-files", { method: "POST", form });
  }

  console.log(
    `Channel ${String(channel.number).padStart(2, "0")}: ${channel.title} (${channel.media.length} media)`
  );
}

for (const step of steps) {
  const created = await api("/steps", {
    method: "POST",
    json: { name: step.name, description_whole: step.description_whole },
  });

  for (const item of step.items) {
    const form = new FormData();
    form.set("description", item.description);
    form.set("display_order", String(item.display_order));
    if (item.image) form.set("image", await fetchAsset(item.image), item.image.fileName);
    await api(`/steps/${created.id}/items`, { method: "POST", form });
  }

  console.log(`Steps: ${step.name} (${step.items.length} items)`);
}

console.log("\nSeed complete.");
