/**
 * Grants the platform-owner role to one family row, and sets its password.
 *
 * The platform owner is whoever runs Recall itself — **not** a family owner,
 * who administers one archive. This row owns no archive on purpose: no shelf,
 * no profiles, no memories, and therefore no way to reach a family's content
 * even by accident. Its password opens exactly one page, `/owner`.
 *
 * There is deliberately no route and no screen that does this. A form that
 * could grant platform ownership would be a form worth attacking, so the
 * grant lives here, needs the service-role key, and is run by hand.
 *
 * Usage — the password is read from the environment, never from a flag, so
 * it stays out of shell history and out of this file:
 *
 *   OWNER_EMAIL=you@example.com OWNER_NAME="Your Name" \
 *   OWNER_PASSWORD='…' node scripts/grant-platform-owner.mjs
 *
 * Re-running is safe: it updates the row it made last time.
 */
import { createClient } from "@supabase/supabase-js";
import argon2 from "argon2";
import ws from "ws";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
const name = process.env.OWNER_NAME?.trim();
const password = process.env.OWNER_PASSWORD;

if (!email || !name || !password) {
  console.error("Set OWNER_EMAIL, OWNER_NAME and OWNER_PASSWORD in the environment.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("That password is too short for the one account that sees every family.");
  process.exit(1);
}

// Node 20 has no native WebSocket; the realtime client insists on one even
// though nothing here subscribes to anything.
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: ws },
});

const password_hash = await argon2.hash(password.normalize("NFKC"), { type: argon2.argon2id });
const now = new Date().toISOString();

const { data: existing } = await supabase
  .from("families")
  .select("id, archive_id, platform_owner")
  .ilike("email", email)
  .maybeSingle();

if (existing?.archive_id) {
  console.error(
    `Refusing: ${email} already owns archive ${existing.archive_id}. The platform owner must ` +
      `own no archive, so that the role can never be a way into a family's memories. Use an ` +
      `address that is not already a family.`
  );
  process.exit(1);
}

// At most one platform owner (the index in 030 enforces it); stand any other
// one down first so this is a move, not a collision.
await supabase.from("families").update({ platform_owner: false }).neq("email", email);

const row = {
  email,
  display_name: name,
  password_hash,
  password_set_at: now,
  platform_owner: true,
  status: "active",
  email_verified_at: now,
  archive_id: null,
};

const { data, error } = existing
  ? await supabase.from("families").update(row).eq("id", existing.id).select("id").single()
  : await supabase.from("families").insert(row).select("id").single();

if (error) {
  console.error(`Could not grant it: ${error.message}`);
  process.exit(1);
}

// The password is never printed, and never written anywhere but the hash.
console.log(`${email} is the platform owner (family ${data.id}). It owns no archive.`);
console.log("Sign in at /login with that address, then open /owner.");
