/**
 * Creates (or removes) a throwaway family, so screens that need a session can
 * actually be looked at.
 *
 * Every management screen in this product is behind a family session, which
 * means "does this look right on a phone?" is unanswerable without one — and
 * the alternative, borrowing a real family's account, means changing a real
 * person's password to see a layout. This makes a disposable one instead, with
 * its own archive, its own founding invitation, and nothing in it that
 * belongs to anybody.
 *
 *   node scripts/scratch-family.mjs create   # prints email + password
 *   node scripts/scratch-family.mjs remove   # takes it all back out
 *
 * The password is generated here and printed once; it is never stored in a
 * file. Scratch families are named so `remove` can find every one of them.
 */
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { createHmac, randomBytes } from "node:crypto";
import argon2 from "argon2";
import ws from "ws";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const MARK = "scratch-ux";
const EMAIL = `${MARK}@example.invalid`;

/*
 * Where the credentials live between runs.
 *
 * Two sessions share this fixture — the builder verifies a screen, the
 * advisor verifies it again — and each `create` used to mint a fresh
 * password, silently locking the other one out mid-pass. So `create` now
 * reuses the standing family and its password when one is already there, and
 * `--fresh` is how you say you actually want a new one.
 *
 * Gitignored: it holds a working password, and a scratch password in the
 * history is still a password in the history.
 */
const CREDENTIALS = new URL("../.scratch-family.json", import.meta.url).pathname;

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: ws },
});

/** Same domain separation the app uses; a founder token is not an invite. */
const hashFounder = (token) =>
  createHmac("sha256", process.env.CODE_PEPPER).update(`founder:${token}`).digest("hex");
const hashReceipt = (receipt) =>
  createHmac("sha256", process.env.CODE_PEPPER).update(`receipt:${receipt}`).digest("hex");

async function remove() {
  const { data: families } = await supabase
    .from("families")
    .select("id, archive_id")
    .ilike("email", `%${MARK}%`);

  for (const family of families ?? []) {
    if (family.archive_id) await supabase.from("archives").delete().eq("id", family.archive_id);
    await supabase.from("family_sessions").delete().eq("family_id", family.id);
    await supabase.from("families").delete().eq("id", family.id);
  }
  await supabase.from("founding_invitations").delete().ilike("email", `%${MARK}%`);
  await supabase.from("email_verifications").delete().ilike("email", `%${MARK}%`);
  await supabase.from("invitation_requests").delete().ilike("email", `%${MARK}%`);

  if (existsSync(CREDENTIALS)) unlinkSync(CREDENTIALS);
  console.log(`Removed ${families?.length ?? 0} scratch famil${families?.length === 1 ? "y" : "ies"}.`);
}

async function create({ fresh = false } = {}) {
  if (!fresh && existsSync(CREDENTIALS)) {
    const saved = JSON.parse(readFileSync(CREDENTIALS, "utf8"));
    const { data: alive } = await supabase
      .from("families")
      .select("id, archive_id")
      .ilike("email", EMAIL)
      .maybeSingle();

    if (alive?.archive_id) {
      console.log("Scratch family already standing — reusing it.");
      console.log(`  email    ${EMAIL}`);
      console.log(`  password ${saved.password}`);
      console.log(`  PIN      123456   (Scratch Admin) · 010101 (Marie, co-author)`);
      console.log(`  archive  ${alive.archive_id}`);
      console.log("Rebuild it from scratch with: node scripts/scratch-family.mjs create --fresh");
      return;
    }
  }

  await remove();

  const password = `scratch-${randomBytes(9).toString("base64url")}`;
  const receipt = randomBytes(32).toString("base64url");
  const founder = randomBytes(32).toString("base64url");

  await supabase.from("email_verifications").insert({
    email: EMAIL,
    code_hash: MARK,
    expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    purpose: "signup",
    receipt_hash: hashReceipt(receipt),
    receipt_expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    verified_at: new Date().toISOString(),
  });

  await supabase.from("founding_invitations").insert({
    email: EMAIL,
    note: "scratch, for looking at screens",
    token_hash: hashFounder(founder),
    expires_at: new Date(Date.now() + 3_600_000).toISOString(),
  });

  const { data, error } = await supabase.rpc("create_household", {
    p_receipt_hash: hashReceipt(receipt),
    p_email: EMAIL,
    p_display_name: "Scratch",
    p_admin_name: "Scratch Admin",
    p_admin_pin_hash: await argon2.hash("123456", { type: argon2.argon2id }),
    p_relationship: "Son",
    p_about: "someone",
    p_subject_name: "Scratch Subject",
    p_birth_date: "1948-04-02",
    p_residence: "Nowhere",
    p_install_name: "scratch browser",
    p_install_username: `web-${randomBytes(6).toString("hex")}`,
    p_install_secret: await argon2.hash(randomBytes(16).toString("hex"), { type: argon2.argon2id }),
    p_password_hash: await argon2.hash(password, { type: argon2.argon2id }),
    p_founder_hash: hashFounder(founder),
  });

  if (error) {
    console.error(`Could not create it: ${error.message}`);
    process.exit(1);
  }

  const row = Array.isArray(data) ? data[0] : data;

  // A shelf with something on it, so list screens are not judged empty.
  const channels = [
    { number: 1, title: "The house on Rue Verte", content_type: "album" },
    { number: 2, title: "Sunday lunches", content_type: "album" },
    { number: 3, title: "Making coffee", content_type: "instruction" },
    { number: 12, title: "The wedding film", content_type: "video" },
  ];
  await supabase.from("channels").insert(
    channels.map((c) => ({
      ...c,
      archive_id: row.archive_id,
      created_by: row.person_id,
      author_id: row.person_id,
      date: "1998-06-14",
      privacy_level: 3,
    }))
  );

  /*
   * Marie carries a PIN and Paul does not, on purpose.
   *
   * A co-author who can actually be signed in as is the only way to see the
   * screens a co-author sees — the locks on channels they did not create
   * (M49/M59), the read-only surfaces, the missions scoped to them. Without
   * one, every verification pass runs as an admin, for whom nothing is ever
   * locked, and the locked states ship unlooked-at. Paul stays unclaimed so
   * the "has not joined yet" state has a subject too.
   */
  const mariePin = await argon2.hash("010101", { type: argon2.argon2id });
  const { data: marie } = await supabase
    .from("people")
    .insert([
      {
        archive_id: row.archive_id,
        name: "Marie Scratch",
        role: "co_author",
        status: "active",
        relationship: "Daughter",
        pin_hash: mariePin,
        pin_set_at: new Date().toISOString(),
        joined_at: new Date().toISOString(),
      },
      { archive_id: row.archive_id, name: "Paul Scratch", role: "co_author", status: "pending", relationship: "Son" },
      // Active, on the shelf, but never claimed — the "invited, not joined
      // yet" row (M41/M67). Paul is `pending` and so is filtered out of the
      // chooser entirely; this one is the state that actually renders, and
      // without it that row cannot be looked at.
      { archive_id: row.archive_id, name: "Sophie Scratch", role: "co_author", status: "active", relationship: "Grandchild" },
    ])
    .select("id")
    .limit(1);

  // A channel Marie made, so an admin also has one they did not create — the
  // lock is a two-sided fact and needs both sides present to be seen.
  if (marie?.[0]?.id) {
    await supabase.from("channels").insert({
      number: 4,
      title: "Marie's own album",
      content_type: "album",
      archive_id: row.archive_id,
      created_by: marie[0].id,
      author_id: marie[0].id,
      date: "2001-09-08",
      privacy_level: 3,
    });
  }

  await supabase.from("missions").insert([
    { archive_id: row.archive_id, title: "Describe the photos in Sunday lunches", status: "suggested", task_kind: "describe_photos", origin: "recall" },
    { archive_id: row.archive_id, title: "Add photos to The wedding film", status: "suggested", task_kind: "add_photos", task_count: 4, origin: "recall" },
  ]);

  writeFileSync(CREDENTIALS, JSON.stringify({ email: EMAIL, password }, null, 2) + "\n", {
    mode: 0o600,
  });

  console.log("Scratch family ready — sign in at /login");
  console.log(`  email    ${EMAIL}`);
  console.log(`  password ${password}`);
  console.log(`  PIN      123456   (Scratch Admin) · 010101 (Marie, co-author)`);
  console.log(`  archive  ${row.archive_id}`);
  console.log("Remove it with: node scripts/scratch-family.mjs remove");
  console.log(`Credentials saved to ${CREDENTIALS} so a second session can read them.`);
}

const command = process.argv[2];
if (command === "remove") await remove();
else if (command === "create") await create({ fresh: process.argv.includes("--fresh") });
else {
  console.error("Usage: node scripts/scratch-family.mjs create|remove");
  process.exit(1);
}
