import { Router } from "express";
import rateLimit from "express-rate-limit";
import { supabase } from "../config/supabase.js";
import {
  clearSessions,
  issueDeviceCookie,
  issueProfileCookie,
  readDevice,
  readProfile,
  requireArchive,
  requireDevice,
  type Role,
} from "../middleware/auth.js";
import { normaliseSecret, verifySecret, LANDING_PATH } from "../services/accessCodes.js";
import {
  isLocked,
  isValidPinFormat,
  lockoutUntil,
  verifyPin,
  MAX_FAILED_ATTEMPTS,
} from "../services/pins.js";
import { PROFILE_PICTURES_BUCKET, signUrl } from "../services/media.js";
import {
  readFamilySession,
  revokeSession,
  demoteSession,
  FAMILY_COOKIE,
} from "../services/familyAuth.js";
import { fail } from "../lib/errors.js";

export const authRouter = Router();

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

// ---------------------------------------------------------------- level 1

/** Signs the machine in. Long-lived, so the display is never interrupted. */
authRouter.post("/installation/sign-in", strictLimiter, async (req, res) => {
  const { username, secret } = req.body ?? {};
  const normalised = normaliseSecret(secret);

  // One message for every failure, so the endpoint never reveals which half
  // was wrong or which installations exist.
  const reject = () => res.status(401).json({ error: "Invalid credentials." });
  if (typeof username !== "string" || !username.trim() || !normalised) return reject();

  const { data, error } = await supabase
    .from("installations")
    .select("id, secret_hash, revoked_at, archive_id")
    .ilike("username", username.trim())
    .maybeSingle();

  if (error) return fail(res, 500, "Could not sign in.", error);
  if (!data || data.revoked_at) return reject();
  if (!(await verifySecret(data.secret_hash, normalised))) return reject();

  await supabase
    .from("installations")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", data.id);

    // The archive travels with the machine, so every later request knows whose
  // home it is answering without asking the database again.
  issueDeviceCookie(res, {
    installationId: data.id,
    archiveId: (data.archive_id as string | null) ?? undefined,
  });
  res.json({ ok: true });
});

// ---------------------------------------------------------------- level 2

/**
 * The profile chooser. Requires a trusted device but no profile yet, and
 * returns only what a chooser needs to draw a card — never a PIN hash, an
 * email or a phone number.
 */
authRouter.get("/profiles", requireDevice, async (req, res) => {
  // The chooser draws the faces of *this* household. Without the archive it
  // drew every household on the server — every name and relationship in the
  // database, handed to any machine that could reach the port.
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("people")
    .select("id, name, relationship, role, status, profile_picture_path, pin_hash, locked_until")
    .eq("archive_id", archive)
    .is("archived_at", null)
    .neq("status", "deactivated")
    .order("name");

  if (error) return fail(res, 500, "The profiles could not be loaded.", error);

  /*
   * Her face lives in one place (M42).
   *
   * The subject's whole world is one screen in one room; everyone else's is
   * anywhere. So her profile appears only on the family's trusted device —
   * and not greyed or disabled elsewhere, simply absent, because a face you
   * cannot open is an invitation to try.
   */
  const trusted = req.device?.isTrusted === true;
  const visible = trusted ? (data ?? []) : (data ?? []).filter((p) => p.role !== "user");

  const profiles = await Promise.all(
    visible.map(async (p) => ({
      id: p.id,
      name: p.name,
      relationship: p.relationship,
      role: p.role as Role,
      // Whether a PIN is needed, never the PIN itself.
      requires_pin: !!p.pin_hash,
      locked: isLocked(p.locked_until),
      photo_url: await signUrl(PROFILE_PICTURES_BUCKET, p.profile_picture_path),
    }))
  );

  res.json(profiles);
});

/** Unlocks a profile. A profile with no PIN opens straight away. */
authRouter.post("/profiles/:id/unlock", strictLimiter, requireDevice, async (req, res) => {
  const { pin } = req.body ?? {};

  // Scoped to the device's archive, so a person from another family is simply
  // not found. Answering "wrong code" instead would confirm they exist — and
  // the failed attempt below would advance *their* lockout, which is a way to
  // bar a stranger's household from its own screen.
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: person, error } = await supabase
    .from("people")
    .select("id, name, role, status, archive_id, pin_hash, failed_pin_attempts, locked_until")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (error) return fail(res, 500, "Could not sign in.", error);
  if (!person || person.status === "deactivated") {
    return res.status(404).json({ error: "Profile not found." });
  }

  /*
   * The rule, not merely its appearance (M42).
   *
   * Hiding the subject's face on other devices is presentation; this is the
   * part that holds. Her profile opens on the family's trusted screen and
   * nowhere else — so somebody who knows her PIN and reaches this endpoint
   * from a phone gets the same answer as somebody asking after a person who
   * does not exist, which is also the honest one: on this device, she does
   * not.
   */
  if (person.role === "user" && req.device?.isTrusted !== true) {
    return res.status(404).json({ error: "Profile not found." });
  }

  if (isLocked(person.locked_until)) {
    return res.status(429).json({ error: "This profile is temporarily locked. Try again later." });
  }

  if (person.pin_hash) {
    if (!isValidPinFormat(pin) || !(await verifyPin(person.pin_hash, pin))) {
      const attempts = person.failed_pin_attempts + 1;
      const lock = attempts >= MAX_FAILED_ATTEMPTS;

      await supabase
        .from("people")
        .update({
          failed_pin_attempts: lock ? 0 : attempts,
          locked_until: lock ? lockoutUntil() : null,
        })
        .eq("id", person.id)
        .eq("archive_id", archive);

      return res.status(401).json({
        error: lock ? "Too many attempts. Profile locked for 15 minutes." : "Incorrect code.",
      });
    }
  }

  const now = new Date().toISOString();
  await supabase
    .from("people")
    .update({ failed_pin_attempts: 0, locked_until: null, status: "active", last_seen_at: now })
    .eq("id", person.id)
    .eq("archive_id", archive);

  const role = person.role as Role;
  issueProfileCookie(res, {
    personId: person.id,
    name: person.name,
    role,
    archiveId: (person.archive_id as string | null) ?? undefined,
  });

  res.json({ id: person.id, name: person.name, role, redirect_to: LANDING_PATH[role] });
});

// ---------------------------------------------------------------- state

/**
 * Who the browser is, as far as the frontend needs to know.
 *
 * Three ways of being somebody here, and this used to report only two. A
 * **family session** — signed in from anywhere with the family password — was
 * invisible: the backend accepted it on every protected route (M40) and the
 * browser had no way to discover it existed. So `AuthGuard` saw no device,
 * sent the person to sign in, and they signed in again into the same
 * invisibility. That is why no sign-in page was ever built: there was nothing
 * a page could have done with the result.
 *
 * `family` is deliberately its own field rather than folded into `device`.
 * They are different powers: a device is a machine the family trusts and can
 * show the subject's own profile; a family session is a person somewhere else
 * and never can.
 */
authRouter.get("/session", async (req, res) => {
  const device = readDevice(req);
  const profile = readProfile(req);
  const family = await readFamilySession(req.cookies?.[FAMILY_COOKIE]);

  // A family session that has reached a profile carries the person on it;
  // one that has only cleared the password does not, and that difference is
  // exactly the chooser step.
  let person = profile;

  if (!person && family?.personId && family.role) {
    /*
     * The name is read, not left blank.
     *
     * A family session stores who you are as an id; every screen that greets
     * somebody wants the name. Leaving it empty here is what made the phone's
     * profile chip render as an unlabelled empty circle — the session was
     * perfectly valid and looked broken. One read, only when a family session
     * has actually reached a profile.
     */
    const { data: who } = await supabase
      .from("people")
      .select("name")
      .eq("id", family.personId)
      .eq("archive_id", family.archiveId)
      .maybeSingle();

    person = {
      personId: family.personId,
      name: who?.name ?? "",
      role: family.role as Role,
    };
  }

  res.json({
    device: !!device,
    family: !!family,
    profile: person ? { id: person.personId, name: person.name, role: person.role } : null,
  });
});

/**
 * Leaves the machine trusted so the next person only needs their PIN.
 *
 * On the family's screen that is the whole story — the profile cookie is who
 * you are, and dropping it is the switch. A remote family session carries its
 * person on the session row instead, so clearing the cookie there left the
 * server still naming whoever just stepped away (M90). It is stepped back to
 * its chooser state: family still signed in, nobody chosen.
 */
authRouter.post("/profiles/sign-out", async (req, res) => {
  const family = await readFamilySession(req.cookies?.[FAMILY_COOKIE]);
  if (family?.personId) await demoteSession(res, family);
  clearSessions(res, { device: false });
  res.json({ ok: true });
});

/**
 * Signs the whole installation out; the next use needs level 1 again.
 *
 * The family session is opaque and lives server-side, so clearing its cookie
 * only makes *this* browser forget it — the row stays usable to anyone
 * holding the value. A screen that has just promised to need the access code
 * again should not leave a live session behind it, so this revokes the row as
 * well, exactly as `/family/logout` does. Cookie-clearing is `clearSessions`'
 * job; the revocation needs a database round trip and belongs here.
 */
authRouter.post("/sign-out", async (req, res) => {
  const family = await readFamilySession(req.cookies?.[FAMILY_COOKIE]);
  if (family) await revokeSession(family.id);
  clearSessions(res);
  res.json({ ok: true });
});
