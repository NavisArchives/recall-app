/**
 * Builds — or rebuilds — the public demo family. Idempotent: every run takes
 * the demo family out completely (rows and storage objects) and puts it back
 * exactly as manifest.mjs describes it, so the same command is both the
 * one-time provisioning and the nightly reset.
 *
 *   RECALL_TARGET=<project ref> node scripts/demo/demo-family.mjs           # build / reset
 *   RECALL_TARGET=<project ref> node scripts/demo/demo-family.mjs remove    # take it out
 *   node scripts/demo/demo-family.mjs check                                 # what it would use, writes nothing
 *
 * Touches ONLY the family whose email is DEMO_FAMILY_EMAIL (default
 * demo@recall.family): its families row, its archive and everything that
 * cascades from it, its sessions, and its objects in the channel-media and
 * profile-pictures buckets. No other family is read or written.
 *
 * Photographs come from ./photos/<channel folder>/<file> and portraits from
 * ./photos/people/<file>, as listed in manifest.mjs. A missing file falls
 * back to the drawn placeholder scene, so the demo always builds; dropping
 * the generated photographs into that folder is the only step to swap them.
 *
 * The backend must run with the same DEMO_FAMILY_EMAIL for "Try the demo"
 * and for the server-side limits (middleware/demoGuard.ts).
 */
import { existsSync, readFileSync } from "node:fs";
import { createHmac, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import argon2 from "argon2";
import ws from "ws";
import { config } from "dotenv";
import { assertWriteTarget } from "../lib/target.mjs";
import {
  CAST,
  CHANNELS,
  DEMO_EMAIL_DEFAULT,
  DEMO_PASSWORD,
  DEMO_PIN,
  FAMILY,
  MISSIONS,
} from "./manifest.mjs";

config({ path: ".env.local" });
config();

const EMAIL = (process.env.DEMO_FAMILY_EMAIL || DEMO_EMAIL_DEFAULT).trim().toLowerCase();
const PHOTOS = new URL("./photos/", import.meta.url).pathname;
const SCENES = new URL("../lib/scenes/", import.meta.url).pathname;
const command = process.argv[2] ?? "build";

/** A photograph from the demo folder, or its placeholder scene. */
function image(file, placeholder) {
  const real = `${PHOTOS}${file}`;
  if (existsSync(real)) return { bytes: readFileSync(real), source: "photo" };
  const scene = placeholder.startsWith("people/") ? placeholder : placeholder;
  const fallback = existsSync(`${SCENES}${scene}.jpg`) ? `${SCENES}${scene}.jpg` : `${SCENES}people/${scene}.jpg`;
  return { bytes: readFileSync(fallback), source: "placeholder" };
}

function isJpeg(bytes) {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

if (command === "check") {
  let photos = 0;
  let placeholders = 0;
  for (const channel of CHANNELS) {
    for (const photo of channel.photos) {
      const path = `${channel.folder}/${photo.file}`;
      const got = image(path, photo.placeholder);
      if (got.source === "photo") photos++;
      else placeholders++;
      if (got.source === "photo" && !isJpeg(got.bytes)) console.log(`  NOT A JPEG: photos/${path}`);
    }
  }
  for (const person of [FAMILY.subject, ...CAST.filter((c) => c.portrait)]) {
    const got = image(person.portrait.file, person.portrait.placeholder);
    if (got.source === "photo") photos++;
    else placeholders++;
  }
  console.log(`Demo family ${EMAIL}: ${CHANNELS.length} channels, ${photos} real photographs, ${placeholders} placeholders.`);
  process.exit(0);
}

assertWriteTarget();
if (!process.env.CODE_PEPPER) {
  console.error("CODE_PEPPER is not set: the demo PIN and household receipt would not match the server's.");
  process.exit(2);
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: ws },
});

/** The same domain separation the app uses (services/inviteCodes.ts). */
const hashFounder = (token) =>
  createHmac("sha256", process.env.CODE_PEPPER).update(`founder:${token}`).digest("hex");
const hashReceipt = (receipt) =>
  createHmac("sha256", process.env.CODE_PEPPER).update(`receipt:${receipt}`).digest("hex");
/** PINs are hashed over an HMAC keyed with CODE_PEPPER (services/pins.ts). */
const pepperedPin = (pin) => createHmac("sha256", process.env.CODE_PEPPER).update(`pin:${pin}`).digest("hex");

async function must(promise, what) {
  const { data, error } = await promise;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

async function remove() {
  const families = await must(
    supabase.from("families").select("id, archive_id").eq("email", EMAIL),
    "find the demo family"
  );

  for (const family of families ?? []) {
    if (family.archive_id) {
      // Storage first, while the rows that name the objects still exist.
      const media = await must(
        supabase.from("media_files").select("storage_path").eq("archive_id", family.archive_id),
        "list demo media"
      );
      const mediaPaths = (media ?? []).map((m) => m.storage_path).filter(Boolean);
      if (mediaPaths.length) await supabase.storage.from("channel-media").remove(mediaPaths);

      const people = await must(
        supabase.from("people").select("profile_picture_path").eq("archive_id", family.archive_id),
        "list demo people"
      );
      const settings = await must(
        supabase.from("settings").select("photo_path").eq("archive_id", family.archive_id),
        "read demo settings"
      );
      const pictures = [
        ...(people ?? []).map((p) => p.profile_picture_path),
        ...(settings ?? []).map((s) => s.photo_path),
      ].filter(Boolean);
      if (pictures.length) await supabase.storage.from("profile-pictures").remove(pictures);

      await must(supabase.from("archives").delete().eq("id", family.archive_id), "delete the demo archive");
    }
    await must(supabase.from("family_sessions").delete().eq("family_id", family.id), "end demo sessions");
    await must(supabase.from("families").delete().eq("id", family.id), "delete the demo family");
  }
  await supabase.from("founding_invitations").delete().eq("email", EMAIL);
  await supabase.from("email_verifications").delete().eq("email", EMAIL);
  return families?.length ?? 0;
}

async function upload(bucket, path, bytes) {
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: "image/jpeg" });
  if (error) throw new Error(`upload ${path}: ${error.message}`);
}

async function build() {
  const removed = await remove();

  const receipt = randomBytes(32).toString("base64url");
  const founder = randomBytes(32).toString("base64url");
  const soon = new Date(Date.now() + 3_600_000).toISOString();

  await must(
    supabase.from("email_verifications").insert({
      email: EMAIL,
      code_hash: "demo",
      expires_at: soon,
      purpose: "signup",
      receipt_hash: hashReceipt(receipt),
      receipt_expires_at: soon,
      verified_at: new Date().toISOString(),
    }),
    "verification"
  );
  await must(
    supabase.from("founding_invitations").insert({
      email: EMAIL,
      note: "public demo family",
      token_hash: hashFounder(founder),
      expires_at: soon,
    }),
    "founding invitation"
  );

  const admin = CAST.find((c) => c.role === "admin");
  const household = await must(
    supabase.rpc("create_household", {
      p_receipt_hash: hashReceipt(receipt),
      p_email: EMAIL,
      p_display_name: FAMILY.displayName,
      p_admin_name: admin.name,
      p_admin_pin_hash: await argon2.hash(pepperedPin(DEMO_PIN), { type: argon2.argon2id }),
      p_relationship: admin.relation,
      p_about: "her",
      p_subject_name: FAMILY.subject.name,
      p_birth_date: FAMILY.subject.birthDate,
      p_residence: FAMILY.subject.residence,
      p_install_name: "Demo screen",
      p_install_username: `web-${randomBytes(6).toString("hex")}`,
      p_install_secret: await argon2.hash(randomBytes(16).toString("hex"), { type: argon2.argon2id }),
      p_password_hash: await argon2.hash(DEMO_PASSWORD, { type: argon2.argon2id }),
      p_founder_hash: hashFounder(founder),
    }),
    "create the household"
  );
  const row = Array.isArray(household) ? household[0] : household;
  const archiveId = row.archive_id;
  const adminId = row.person_id;

  // The rest of the family: on the shelf, never able to sign in (no PIN).
  const others = CAST.filter((c) => c.role === "co_author");
  const added = await must(
    supabase
      .from("people")
      .insert(
        others.map((c) => ({
          archive_id: archiveId,
          name: c.name,
          role: "co_author",
          status: "active",
          relationship: c.relation.replace(/ \(.*\)$/, ""),
        }))
      )
      .select("id, name"),
    "add the family"
  );
  const personId = (key) => {
    const person = CAST.find((c) => c.key === key);
    if (person?.role === "admin") return adminId;
    return added.find((p) => p.name === person?.name)?.id ?? null;
  };

  let photos = 0;
  let placeholders = 0;

  // Portraits: the people on the shelf, and her own photograph.
  for (const person of CAST.filter((c) => c.portrait && c.role !== "subject")) {
    const id = personId(person.key);
    if (!id) continue;
    const got = image(person.portrait.file, person.portrait.placeholder);
    got.source === "photo" ? photos++ : placeholders++;
    const path = `people/${id}/${randomBytes(12).toString("hex")}.jpg`;
    await upload("profile-pictures", path, got.bytes);
    await must(supabase.from("people").update({ profile_picture_path: path }).eq("id", id), "portrait");
  }
  {
    const got = image(FAMILY.subject.portrait.file, FAMILY.subject.portrait.placeholder);
    got.source === "photo" ? photos++ : placeholders++;
    const path = `subject/${randomBytes(12).toString("hex")}.jpg`;
    await upload("profile-pictures", path, got.bytes);
    await must(supabase.from("settings").update({ photo_path: path }).eq("archive_id", archiveId), "her photograph");
  }

  // The seven channels, and every photograph in them.
  for (const spec of CHANNELS) {
    const [channel] = await must(
      supabase
        .from("channels")
        .insert({
          archive_id: archiveId,
          number: spec.number,
          title: spec.title,
          description: spec.description,
          content_type: spec.type,
          date: spec.date,
          created_by: adminId,
          author_id: adminId,
          privacy_level: 3,
        })
        .select("id"),
      `channel ${spec.number}`
    );

    const rows = [];
    for (const [index, photo] of spec.photos.entries()) {
      const got = image(`${spec.folder}/${photo.file}`, photo.placeholder);
      got.source === "photo" ? photos++ : placeholders++;
      const path = `channels/${channel.id}/${randomBytes(16).toString("hex")}.jpg`;
      await upload("channel-media", path, got.bytes);
      rows.push({
        archive_id: archiveId,
        channel_id: channel.id,
        storage_path: path,
        file_type: "image",
        caption: photo.caption,
        taken_on: photo.takenOn,
        display_order: index,
        created_by: adminId,
      });
    }
    await must(supabase.from("media_files").insert(rows), `photographs of channel ${spec.number}`);
  }

  await must(
    supabase.from("missions").insert(
      MISSIONS.map((m) => ({ archive_id: archiveId, status: "suggested", origin: "recall", ...m }))
    ),
    "missions"
  );

  // Channel 01 on her screen, so the overview shows a live display.
  await must(
    supabase
      .from("settings")
      .update({
        current_channel_number: 1,
        current_photo_index: 0,
        current_photo_count: CHANNELS[0].photos.length,
        screen_synced_at: new Date().toISOString(),
      })
      .eq("archive_id", archiveId),
    "screen state"
  );

  // The receipts were single-use scaffolding for create_household.
  await supabase.from("founding_invitations").delete().eq("email", EMAIL);
  await supabase.from("email_verifications").delete().eq("email", EMAIL);

  console.log(`${removed ? "Rebuilt" : "Built"} the demo family ${EMAIL} (archive ${archiveId}).`);
  console.log(`  ${CHANNELS.length} channels · ${photos} photographs · ${placeholders} placeholders`);
  console.log(`  sign in: ${EMAIL} / ${DEMO_PASSWORD} · ${admin.name}, PIN ${DEMO_PIN} · or "Try the demo"`);
}

try {
  if (command === "remove") {
    const n = await remove();
    console.log(`Removed ${n} demo famil${n === 1 ? "y" : "ies"} (${EMAIL}).`);
  } else if (command === "build") {
    await build();
  } else {
    console.error("Usage: node scripts/demo/demo-family.mjs [build|remove|check]");
    process.exit(1);
  }
} catch (err) {
  console.error(`Demo family: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
