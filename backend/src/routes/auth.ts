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
import { fail } from "../lib/errors.js";

export const authRouter = Router();

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de tentatives. Réessayez plus tard." },
});

// ---------------------------------------------------------------- level 1

/** Signs the machine in. Long-lived, so the display is never interrupted. */
authRouter.post("/installation/sign-in", strictLimiter, async (req, res) => {
  const { username, secret } = req.body ?? {};
  const normalised = normaliseSecret(secret);

  // One message for every failure, so the endpoint never reveals which half
  // was wrong or which installations exist.
  const reject = () => res.status(401).json({ error: "Identifiants invalides." });
  if (typeof username !== "string" || !username.trim() || !normalised) return reject();

  const { data, error } = await supabase
    .from("installations")
    .select("id, secret_hash, revoked_at, archive_id")
    .ilike("username", username.trim())
    .maybeSingle();

  if (error) return fail(res, 500, "Connexion impossible.", error);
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

  if (error) return fail(res, 500, "Impossible de charger les profils.", error);

  const profiles = await Promise.all(
    data.map(async (p) => ({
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

  if (error) return fail(res, 500, "Connexion impossible.", error);
  if (!person || person.status === "deactivated") {
    return res.status(404).json({ error: "Profil introuvable." });
  }

  if (isLocked(person.locked_until)) {
    return res.status(429).json({ error: "Profil temporairement bloqué. Réessayez plus tard." });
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
        error: lock ? "Trop de tentatives. Profil bloqué 15 minutes." : "Code incorrect.",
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

authRouter.get("/session", (req, res) => {
  const device = readDevice(req);
  const profile = readProfile(req);

  res.json({
    device: !!device,
    profile: profile ? { id: profile.personId, name: profile.name, role: profile.role } : null,
  });
});

/** Leaves the machine trusted so the next person only needs their PIN. */
authRouter.post("/profiles/sign-out", (_req, res) => {
  clearSessions(res, { device: false });
  res.json({ ok: true });
});

/** Signs the whole installation out; the next use needs level 1 again. */
authRouter.post("/sign-out", (_req, res) => {
  clearSessions(res);
  res.json({ ok: true });
});
