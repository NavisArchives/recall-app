import { Router } from "express";
import rateLimit from "express-rate-limit";
import { supabase } from "../config/supabase.js";
import {
  clearSessionCookie,
  issueSessionCookie,
  readSession,
  requireRole,
} from "../middleware/auth.js";
import {
  CAN_MANAGE_PEOPLE,
  generateAccessCode,
  parseAccessCode,
  verifySecret,
  type Role,
} from "../services/accessCodes.js";
import { fail } from "../lib/errors.js";

export const authRouter = Router();

const signInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de tentatives. Réessayez plus tard." },
});

authRouter.post("/sign-in", signInLimiter, async (req, res) => {
  const parsed = parseAccessCode(req.body?.code);

  // Same response for a malformed code, an unknown code and a wrong secret, so
  // the endpoint never reveals which codes exist.
  const reject = () => res.status(401).json({ error: "Code invalide." });
  if (!parsed) return reject();

  const { data: code, error } = await supabase
    .from("access_codes")
    // Disambiguated: access_codes has two foreign keys to people
    // (person_id and created_by), so the relationship must be named.
    .select(
      "id, person_id, secret_hash, revoked_at, people!access_codes_person_id_fkey(name, role, status, archived_at)"
    )
    .eq("lookup", parsed.lookup)
    .maybeSingle();

  if (error) return fail(res, 500, "Connexion impossible.", error);
  if (!code || code.revoked_at) return reject();

  const person = (
    code as unknown as {
      people: {
        name: string;
        role: Role;
        status: string;
        archived_at: string | null;
      } | null;
    }
  ).people;

  // A deactivated or archived person cannot sign in even with a live code.
  if (!person || person.archived_at || person.status === "deactivated") return reject();

  if (!(await verifySecret(code.secret_hash, parsed.secret))) return reject();

  const now = new Date().toISOString();
  await supabase.from("access_codes").update({ last_used_at: now }).eq("id", code.id);
  // First successful sign-in flips an invited person to active.
  await supabase
    .from("people")
    .update({ status: "active", last_seen_at: now })
    .eq("id", code.person_id);

  const session = {
    personId: code.person_id,
    name: person.name,
    role: person.role,
    codeId: code.id,
  };

  issueSessionCookie(res, session);
  res.json({ name: session.name, role: session.role });
});

authRouter.get("/session", (req, res) => {
  const session = readSession(req);
  if (!session) return res.json({ authenticated: false });

  res.json({ authenticated: true, name: session.name, role: session.role });
});

authRouter.post("/sign-out", (_req, res) => {
  clearSessionCookie(res);
  res.json({ authenticated: false });
});

// ---------------------------------------------------------------- management

authRouter.get("/codes", requireRole(CAN_MANAGE_PEOPLE), async (_req, res) => {
  const { data, error } = await supabase
    .from("access_codes")
    .select(
      "id, person_id, lookup, label, created_at, last_used_at, revoked_at, people!access_codes_person_id_fkey(name, role)"
    )
    .order("created_at");

  if (error) return fail(res, 500, "Impossible de charger les codes.", error);
  res.json(data);
});

authRouter.post("/codes", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { person_id, label } = req.body;

  if (typeof person_id !== "string" || !person_id) {
    return res.status(400).json({ error: "Personne manquante." });
  }

  const { data: person } = await supabase
    .from("people")
    .select("id")
    .eq("id", person_id)
    .is("archived_at", null)
    .maybeSingle();

  if (!person) return res.status(404).json({ error: "Personne introuvable." });

  const code = await generateAccessCode();

  const { data, error } = await supabase
    .from("access_codes")
    .insert({
      person_id,
      lookup: code.lookup,
      secret_hash: code.secretHash,
      label: label || null,
      created_by: req.session?.personId ?? null,
    })
    .select("id, person_id, lookup, label, created_at")
    .single();

  if (error) return fail(res, 500, "Impossible de créer le code.", error);

  // The only time the full code is ever returned; it cannot be recovered later.
  res.status(201).json({ ...data, code: code.plaintext });
});

authRouter.post("/codes/:id/revoke", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  if (req.session?.codeId === req.params.id) {
    return res.status(400).json({ error: "Vous ne pouvez pas révoquer votre propre code." });
  }

  const { error } = await supabase
    .from("access_codes")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("revoked_at", null);

  if (error) return fail(res, 500, "Impossible de révoquer le code.", error);
  res.status(204).end();
});
