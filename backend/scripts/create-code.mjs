/**
 * Creates a person (if needed) and issues them an access code.
 *
 * This is how the very first admin is created — a fresh install has no codes,
 * so nobody could otherwise sign in. Running it requires shell access to the
 * server, which is the trust boundary for bootstrapping.
 *
 * Usage:
 *   node scripts/create-code.mjs "Andy" admin
 *   node scripts/create-code.mjs "Christine" viewer
 *   node scripts/create-code.mjs "Marc" contributor --relationship "Fils"
 *
 * The code is printed once and cannot be recovered afterwards.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import argon2 from "argon2";
import { randomInt } from "node:crypto";

config();

const [, , name, role, ...rest] = process.argv;
const ROLES = ["admin", "contributor", "viewer"];

if (!name || !ROLES.includes(role)) {
  console.error(`Usage: node scripts/create-code.mjs "<name>" <${ROLES.join("|")}> [--relationship "..."]`);
  process.exit(1);
}

const relationshipIndex = rest.indexOf("--relationship");
const relationship = relationshipIndex >= 0 ? rest[relationshipIndex + 1] : null;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);

// Same alphabet and shape the server uses: no easily-confused characters.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const pick = (n) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

const { data: existing } = await supabase
  .from("people")
  .select("id, name")
  .ilike("name", name)
  .is("archived_at", null)
  .maybeSingle();

let person = existing;

if (!person) {
  const { data, error } = await supabase
    .from("people")
    .insert({ name, relationship })
    .select("id, name")
    .single();

  if (error) {
    console.error("Could not create the person:", error.message);
    process.exit(1);
  }
  person = data;
  console.log(`Created person: ${person.name}`);
} else {
  console.log(`Using existing person: ${person.name}`);
}

const lookup = pick(4);
const secret = pick(8);

const { error } = await supabase.from("access_codes").insert({
  person_id: person.id,
  lookup,
  secret_hash: await argon2.hash(secret, { type: argon2.argon2id }),
  role,
});

if (error) {
  console.error("Could not create the code:", error.message);
  process.exit(1);
}

console.log(`\n  ${person.name} — ${role}`);
console.log(`  Code: ${lookup}-${secret}\n`);
console.log("Write this down now. It is hashed in the database and cannot be shown again.");
