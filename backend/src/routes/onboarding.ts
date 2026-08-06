import { Router } from "express";
import rateLimit from "express-rate-limit";
import { randomBytes } from "node:crypto";
import { supabase } from "../config/supabase.js";
import {
  issueDeviceCookie,
  issueProfileCookie,
  requireRole,
  requireArchive,
} from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE, LANDING_PATH } from "../services/accessCodes.js";
import { hashPin, isValidPinFormat } from "../services/pins.js";
import {
  generateInviteCode,
  hashInviteCode,
  inviteExpiry,
  normaliseInviteCode,
  hashVerificationCode,
  verificationExpiry,
} from "../services/inviteCodes.js";
import { sendInviteEmail, sendVerificationEmail } from "../services/email.js";
import { logActivity, actorName } from "../services/activityLog.js";
import { fail } from "../lib/errors.js";
import argon2 from "argon2";

export const onboardingRouter = Router();

/**
 * The front door of the product: creating an archive and joining one.
 *
 * Both halves end the same way — an account, a person on the family's
 * shelf, a membership tying them together, and a signed-in session — so
 * whoever finishes either flow lands on the Overview of their own archive
 * and nobody else's.
 */

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0];
}

function validDate(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getTime() > Date.now()) return null;
  return value;
}

/**
 * A browser that just signed up is a trusted context for this archive. It is
 * recorded as an installation so it appears in the family's list and can be
 * revoked like any other machine — the secret is random and thrown away, the
 * session cookie being the actual credential.
 */
async function createWebInstallation(archiveId: string, label: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("installations")
    .insert({
      name: label,
      username: `web-${randomBytes(6).toString("hex")}`,
      secret_hash: await argon2.hash(randomBytes(32).toString("hex"), { type: argon2.argon2id }),
      archive_id: archiveId,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[onboarding] could not record the web installation:", error.message);
    return null;
  }
  return data.id;
}

/** Undo a half-finished sign-up so a retry does not trip over its debris. */
async function rollback(ids: { account?: string; archive?: string }) {
  if (ids.archive) await supabase.from("archives").delete().eq("id", ids.archive);
  if (ids.account) await supabase.from("accounts").delete().eq("id", ids.account);
}

/*
 * Email verification — the founder proves their address the same way an
 * invitee always has: by holding the code that was sent to it.
 *
 * The code travels only in the email. Returning it in the response would
 * turn "prove you can read this inbox" into "prove you can read this
 * response", which is nothing at all.
 */
onboardingRouter.post("/verify-email/send", publicLimiter, async (req, res) => {
  const { email, name } = req.body ?? {};
  if (typeof email !== "string" || !EMAIL_SHAPE.test(email.trim())) {
    return res.status(400).json({ error: "A valid email address is required." });
  }
  const normalisedEmail = email.trim().toLowerCase();

  const { data: existing } = await supabase
    .from("accounts")
    .select("id")
    .ilike("email", normalisedEmail)
    .maybeSingle();
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const code = generateInviteCode();

  // A fresh send replaces any code still in flight for this address.
  await supabase.from("email_verifications").delete().eq("email", normalisedEmail);

  const { error } = await supabase.from("email_verifications").insert({
    email: normalisedEmail,
    code_hash: hashVerificationCode(code),
    expires_at: verificationExpiry(),
  });
  if (error) return fail(res, 500, "The code could not be prepared.", error);

  const emailed = await sendVerificationEmail(
    normalisedEmail,
    typeof name === "string" && name.trim() ? firstName(name) : "there",
    code
  );

  if (!emailed.success) {
    return res.status(502).json({
      error: "The code could not be emailed. Check the address and try again.",
    });
  }
  res.json({ ok: true });
});

onboardingRouter.post("/verify-email/check", publicLimiter, async (req, res) => {
  const code = normaliseInviteCode(req.body?.code);
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!code || !EMAIL_SHAPE.test(email)) {
    return res.status(400).json({ error: "That is not a valid code." });
  }

  const { data: row } = await supabase
    .from("email_verifications")
    .select("id, expires_at")
    .eq("email", email)
    .eq("code_hash", hashVerificationCode(code))
    .is("verified_at", null)
    .maybeSingle();

  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(404).json({ error: "This code is not valid any more." });
  }

  await supabase
    .from("email_verifications")
    .update({ verified_at: new Date().toISOString() })
    .eq("id", row.id);

  res.json({ ok: true });
});

/** True when this address echoed a code back within the last half hour. */
async function isEmailVerified(email: string): Promise<boolean> {
  const { data } = await supabase
    .from("email_verifications")
    .select("id")
    .eq("email", email)
    .not("verified_at", "is", null)
    .gte("verified_at", new Date(Date.now() - 30 * 60 * 1000).toISOString())
    .limit(1)
    .maybeSingle();
  return !!data;
}

/*
 * Sign up — one call creates the whole household.
 *
 * `about` decides whose archive this is: "me" makes the signer the subject
 * as well as the owner; "someone" records the subject separately and the
 * signer's relationship to them. Either way the signer owns the archive and
 * manages it — your rule: the first contributor is the admin.
 */
onboardingRouter.post("/sign-up", publicLimiter, async (req, res) => {
  const { about, your_name, email, subject, relationship } = req.body ?? {};

  if (about !== "me" && about !== "someone") {
    return res.status(400).json({ error: "Say whose archive this is." });
  }
  if (typeof your_name !== "string" || !your_name.trim()) {
    return res.status(400).json({ error: "Your name is required." });
  }
  if (typeof email !== "string" || !EMAIL_SHAPE.test(email.trim())) {
    return res.status(400).json({ error: "A valid email address is required." });
  }

  const subjectName =
    about === "me" ? your_name.trim() : (subject?.full_name as string | undefined)?.trim();
  if (!subjectName) {
    return res.status(400).json({ error: "The person's name is required." });
  }
  const birthDate = validDate(subject?.birth_date);
  const location = typeof subject?.location === "string" ? subject.location.trim() : "";

  const normalisedEmail = email.trim().toLowerCase();

  const { data: existing } = await supabase
    .from("accounts")
    .select("id")
    .ilike("email", normalisedEmail)
    .maybeSingle();
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  // The founder proves their address like everyone else does.
  if (!(await isEmailVerified(normalisedEmail))) {
    return res.status(403).json({ error: "Verify your email address first." });
  }

  const ids: { account?: string; archive?: string } = {};
  try {
    const { data: account, error: accountError } = await supabase
      .from("accounts")
      .insert({
        email: normalisedEmail,
        display_name: your_name.trim(),
        email_verified_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (accountError) throw accountError;
    ids.account = account.id;

    const { data: archive, error: archiveError } = await supabase
      .from("archives")
      .insert({ name: `${firstName(subjectName)}'s archive`, owner_account_id: account.id })
      .select("id")
      .single();
    if (archiveError) throw archiveError;
    ids.archive = archive.id;

    const { error: settingsError } = await supabase.from("settings").insert({
      archive_id: archive.id,
      display_name: firstName(subjectName),
      full_name: subjectName,
      birth_date: birthDate,
      residence: location || null,
      // The column default is a relic of the first, French-speaking archive;
      // a new family states their language themselves, in Settings.
      preferred_language: null,
    });
    if (settingsError) throw settingsError;

    // The signer's own profile on the shelf. About-me signers are the subject
    // and the manager at once; their profile opens without a PIN, like
    // Christine's, until they choose one.
    const { data: adminPerson, error: adminError } = await supabase
      .from("people")
      .insert({
        archive_id: archive.id,
        name: your_name.trim(),
        email: normalisedEmail,
        role: "admin",
        status: "active",
        relationship: about === "someone" ? (relationship ?? null) : null,
      })
      .select("id, name, role")
      .single();
    if (adminError) throw adminError;

    // A separate profile for the subject when the signer is not them, so the
    // profile chooser at their screen has their face on it from day one.
    if (about === "someone") {
      const { error: subjectError } = await supabase.from("people").insert({
        archive_id: archive.id,
        name: subjectName,
        role: "user",
        status: "active",
        birthday: birthDate,
      });
      if (subjectError) throw subjectError;
    }

    const { error: membershipError } = await supabase.from("archive_memberships").insert({
      archive_id: archive.id,
      account_id: account.id,
      person_id: adminPerson.id,
      role: "admin",
      status: "active",
    });
    if (membershipError) throw membershipError;

    const installationId = await createWebInstallation(
      archive.id,
      `${firstName(your_name)}'s browser`
    );

    if (installationId) issueDeviceCookie(res, { installationId, archiveId: archive.id });
    issueProfileCookie(res, {
      personId: adminPerson.id,
      name: adminPerson.name,
      role: "admin",
      archiveId: archive.id,
    });

    logActivity(
      { personId: adminPerson.id, name: adminPerson.name, role: "admin", archiveId: archive.id },
      "contributor_added",
      `${firstName(your_name)} created this archive`
    );

    // The verification did its one job.
    await supabase.from("email_verifications").delete().eq("email", normalisedEmail);

    res.status(201).json({ ok: true, redirect_to: LANDING_PATH.admin });
  } catch (err) {
    await rollback(ids).catch(() => {});
    return fail(res, 500, "The archive could not be created.", err);
  }
});

/*
 * Invitations — sent by an admin from inside their archive.
 *
 * The response always carries each code so the admin can hand it over in
 * person when the email does not arrive; the code is single-use either way.
 */
onboardingRouter.post("/invites", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const invites = req.body?.invites;
  if (!Array.isArray(invites) || invites.length === 0 || invites.length > 10) {
    return res.status(400).json({ error: "Send between one and ten invitations." });
  }

  const { data: subjectRow } = await supabase
    .from("settings")
    .select("display_name")
    .eq("archive_id", archive)
    .maybeSingle();
  const subjectName = subjectRow?.display_name ?? "their";

  const results = [];
  for (const invite of invites) {
    const name = typeof invite?.name === "string" ? invite.name.trim() : "";
    const email = typeof invite?.email === "string" ? invite.email.trim().toLowerCase() : "";
    const rel = typeof invite?.relationship === "string" ? invite.relationship.trim() : null;

    if (!name || !EMAIL_SHAPE.test(email)) {
      results.push({ email, sent: false, error: "A name and a valid email are needed." });
      continue;
    }

    const code = generateInviteCode();
    const { error } = await supabase.from("invitations").insert({
      archive_id: archive,
      email,
      name,
      relationship: rel,
      role: "co_author",
      code_hash: hashInviteCode(code),
      expires_at: inviteExpiry(),
      invited_by: req.profile!.personId,
    });

    if (error) {
      // The partial unique index: one live invitation per address.
      const duplicate = (error as { code?: string }).code === "23505";
      results.push({
        email,
        sent: false,
        error: duplicate ? "Already invited." : "The invitation could not be saved.",
      });
      continue;
    }

    const emailed = await sendInviteEmail({ name, email }, code, {
      subjectName,
      inviterName: actorName(req.profile),
    });

    logActivity(
      req.profile,
      "contributor_added",
      `${actorName(req.profile)} invited ${name}`
    );

    results.push({ email, sent: emailed.success, code, reason: emailed.reason });
  }

  res.status(201).json({ results });
});

/** Everything the join screen needs to say whose archive this is. */
async function findLiveInvitation(code: string) {
  const { data } = await supabase
    .from("invitations")
    .select("id, archive_id, email, name, relationship, role, expires_at, invited_by")
    .eq("code_hash", hashInviteCode(code))
    .is("accepted_at", null)
    .is("revoked_at", null)
    .maybeSingle();

  if (!data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) return null;
  return data;
}

onboardingRouter.post("/join/lookup", publicLimiter, async (req, res) => {
  const code = normaliseInviteCode(req.body?.code);
  if (!code) return res.status(400).json({ error: "That is not a valid code." });

  const invitation = await findLiveInvitation(code);
  if (!invitation) {
    return res.status(404).json({ error: "This code is not valid any more." });
  }

  const [{ data: subjectRow }, { data: inviter }] = await Promise.all([
    supabase
      .from("settings")
      .select("display_name, full_name, birth_date, residence")
      .eq("archive_id", invitation.archive_id)
      .maybeSingle(),
    invitation.invited_by
      ? supabase.from("people").select("name").eq("id", invitation.invited_by).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  res.json({
    invitee_name: invitation.name,
    relationship: invitation.relationship,
    subject: {
      display_name: subjectRow?.display_name ?? "",
      full_name: subjectRow?.full_name ?? subjectRow?.display_name ?? "",
      birth_date: subjectRow?.birth_date ?? null,
      residence: subjectRow?.residence ?? null,
    },
    inviter_name: inviter?.name ?? null,
  });
});

/*
 * Joining: the code proves the email, the PIN protects the profile on shared
 * screens, and the name is theirs to correct — the inviter only guessed it.
 */
onboardingRouter.post("/join/complete", publicLimiter, async (req, res) => {
  const code = normaliseInviteCode(req.body?.code);
  if (!code) return res.status(400).json({ error: "That is not a valid code." });

  const { pin, name, address } = req.body ?? {};
  if (!isValidPinFormat(pin)) {
    return res.status(400).json({ error: "Choose a 6-digit PIN." });
  }
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Your name is required." });
  }

  const invitation = await findLiveInvitation(code);
  if (!invitation) {
    return res.status(404).json({ error: "This code is not valid any more." });
  }

  try {
    // One account per email, across every archive they will ever help with.
    const { data: existingAccount } = await supabase
      .from("accounts")
      .select("id")
      .ilike("email", invitation.email)
      .maybeSingle();

    let accountId = existingAccount?.id as string | undefined;
    if (!accountId) {
      const { data: account, error } = await supabase
        .from("accounts")
        .insert({
          email: invitation.email,
          display_name: name.trim(),
          // Possession of the emailed code is the verification.
          email_verified_at: new Date().toISOString(),
        })
        .select("id")
        .single();
      if (error) throw error;
      accountId = account.id;
    }

    const { data: member } = await supabase
      .from("archive_memberships")
      .select("id")
      .eq("archive_id", invitation.archive_id)
      .eq("account_id", accountId)
      .maybeSingle();
    if (member) {
      return res.status(409).json({ error: "You have already joined this archive." });
    }

    const { data: person, error: personError } = await supabase
      .from("people")
      .insert({
        archive_id: invitation.archive_id,
        name: name.trim(),
        email: invitation.email,
        relationship: invitation.relationship,
        address: typeof address === "string" && address.trim() ? address.trim() : null,
        role: invitation.role === "admin" ? "admin" : "co_author",
        status: "active",
        pin_hash: await hashPin(pin),
        pin_set_at: new Date().toISOString(),
      })
      .select("id, name, role")
      .single();
    if (personError) throw personError;

    const { error: membershipError } = await supabase.from("archive_memberships").insert({
      archive_id: invitation.archive_id,
      account_id: accountId,
      person_id: person.id,
      role: person.role,
      status: "active",
    });
    if (membershipError) throw membershipError;

    await supabase
      .from("invitations")
      .update({ accepted_at: new Date().toISOString(), accepted_account_id: accountId })
      .eq("id", invitation.id);

    const installationId = await createWebInstallation(
      invitation.archive_id,
      `${firstName(name)}'s browser`
    );

    const role = person.role as "admin" | "co_author";
    if (installationId) {
      issueDeviceCookie(res, { installationId, archiveId: invitation.archive_id });
    }
    issueProfileCookie(res, {
      personId: person.id,
      name: person.name,
      role,
      archiveId: invitation.archive_id,
    });

    logActivity(
      { personId: person.id, name: person.name, role, archiveId: invitation.archive_id },
      "contributor_added",
      `${firstName(person.name)} joined the archive`
    );

    res.status(201).json({ ok: true, redirect_to: LANDING_PATH[role] });
  } catch (err) {
    return fail(res, 500, "Joining did not work. Try the code again.", err);
  }
});
