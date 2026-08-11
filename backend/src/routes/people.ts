import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { readUpload, upload, uploadGate } from "../middleware/upload.js";
import { requireRole, actingProfile, requireDevice, requireArchive } from "../middleware/auth.js";
import { CAN_MANAGE_PEOPLE, CAN_DELETE, ROLES } from "../services/accessCodes.js";
import {
  PERSON_COLUMNS,
  PERSON_MEMBER_COLUMNS,
  PERSON_SELF_COLUMNS,
  PERSON_ADMIN_COLUMNS,
  toPublicPerson,
  toPublicPeople,
} from "../services/dto.js";
import {
  PROFILE_PICTURES_BUCKET,
  buildStoragePath,
  removeFromBucket,
  uploadToBucket,
  verifyFile,
} from "../services/media.js";
import { generatePin, hashPin } from "../services/pins.js";
import { sendWelcomeEmail, sendPinResetEmail, sendTestEmail } from "../services/email.js";
import { fail } from "../lib/errors.js";
import { logActivity, actorName } from "../services/activityLog.js";

export const peopleRouter = Router();

// Contact details are only selected for someone who can manage people; the
// display never receives an email or phone number.
// Public: the Social page lists family for Christine. Contact details and
// account state are only added for someone who can manage people.
peopleRouter.get("/", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  // Family-session members are people, not the display (M125/F39).
  const profile = await actingProfile(req);
  const canManage = !!profile && CAN_MANAGE_PEOPLE.includes(profile.role);
  const columns = canManage
    ? PERSON_ADMIN_COLUMNS
    : profile
      ? PERSON_MEMBER_COLUMNS
      : PERSON_COLUMNS;

  const { data, error } = await supabase
    .from("people")
    .select(columns)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .order("name");

  if (error) return fail(res, 500, "The contributors could not be loaded.", error);
  res.json(await toPublicPeople(data as unknown as Record<string, unknown>[]));
});

peopleRouter.get("/:id", requireDevice, async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;
  // Family-session members are people, not the display (M125/F39).
  const profile = await actingProfile(req);
  const canManage = !!profile && CAN_MANAGE_PEOPLE.includes(profile.role);
  // Reading yourself is not reading somebody else: My Info has to be able to
  // show you the phone number and address you entered.
  const isSelf = !!profile && profile.personId === req.params.id;
  const columns = canManage
    ? PERSON_ADMIN_COLUMNS
    : isSelf
      ? PERSON_SELF_COLUMNS
      : profile
        ? PERSON_MEMBER_COLUMNS
        : PERSON_COLUMNS;

  const { data, error } = await supabase
    .from("people")
    .select(columns)
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (error) return fail(res, 500, "This person could not be loaded.", error);
  if (!data) return res.status(404).json({ error: "Person not found." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

peopleRouter.post(
  "/",
  requireRole(CAN_MANAGE_PEOPLE),
  uploadGate,
  upload.single("profile_picture"),
  async (req, res) => {
    const archive = requireArchive(req, res);
    if (!archive) return;
    const { name, relationship, email, contact_number, description, birthday, role } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "The name is required." });
    }
    // An admin cannot be created from the form; that is set deliberately.
    if (role !== undefined && role !== "co_author" && role !== "user") {
      return res.status(400).json({ error: "Invalid role." });
    }

    // The person the archive is about never needs a PIN: the app exists
    // because she cannot reliably recall things.
    const pin = (role || "co_author") === "user" ? null : generatePin();

    let profile_picture_path: string | null = null;

    if (req.file) {
      const verified = await verifyFile(await readUpload(req.file), "image");
      if (!verified) {
        return res.status(400).json({ error: "Invalid image or unsupported format." });
      }

      profile_picture_path = buildStoragePath("people", verified.extension);
      try {
        await uploadToBucket(PROFILE_PICTURES_BUCKET, profile_picture_path, verified);
      } catch (err) {
        return fail(res, 500, "The photo could not be uploaded.", err);
      }
    }

    const { data, error } = await supabase
      .from("people")
      .insert({
        name: name.trim(),
        relationship: relationship || null,
        email: email || null,
        contact_number: contact_number || null,
        description: description || null,
        birthday: birthday || null,
        role: role || "co_author",
        // A user profile opens without a PIN; everyone else gets one.
        pin_hash: pin ? await hashPin(pin) : null,
        pin_set_at: pin ? new Date().toISOString() : null,
        profile_picture_path,
        archive_id: archive,
      })
      .select(PERSON_ADMIN_COLUMNS)
      .single();

    if (error) {
      if (profile_picture_path) {
        await removeFromBucket(PROFILE_PICTURES_BUCKET, [profile_picture_path]).catch(() => {});
      }
      return fail(res, 500, "The person could not be created.", error);
    }

    // Email is a courtesy: the PIN is returned either way, so a mail outage
    // never leaves an admin unable to pass the code on.
    const emailed = pin
      ? await sendWelcomeEmail({ name: name.trim(), email: email || null }, pin)
      : { success: false, reason: "This profile opens without a PIN." };

    logActivity(
      req.profile,
      "contributor_added",
      `${actorName(req.profile)} added ${name.trim()} as a contributor`
    );

    // The only time the PIN is ever returned; it is hashed and unrecoverable.
    res.status(201).json({
      ...(await toPublicPerson(data as unknown as Record<string, unknown>)),
      pin,
      emailed,
    });
  }
);

/**
 * Edits a person's own details. An admin may edit anyone; everyone else only
 * themselves — attribution and roles stay under the stricter routes below.
 */
peopleRouter.patch(
  "/:id",
  requireRole(["admin", "co_author"]),
  uploadGate,
  upload.single("profile_picture"),
  async (req, res) => {
    if (req.profile!.role !== "admin" && req.params.id !== req.profile!.personId) {
      return res.status(403).json({ error: "You can only edit your own profile." });
    }

    const archive = requireArchive(req, res);
    if (!archive) return;

    const { name, relationship, email, contact_number, description, birthday, address } =
      req.body;

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({ error: "Name cannot be empty." });
    }

    let profile_picture_path: string | undefined;

    if (req.file) {
      const verified = await verifyFile(await readUpload(req.file), "image");
      if (!verified) {
        return res.status(400).json({ error: "That image format is not supported." });
      }
      profile_picture_path = buildStoragePath("people", verified.extension);
      try {
        await uploadToBucket(PROFILE_PICTURES_BUCKET, profile_picture_path, verified);
      } catch (err) {
        return fail(res, 500, "The photo could not be uploaded.", err);
      }
    }

    const { data, error } = await supabase
      .from("people")
      .update({
        ...(name !== undefined && { name: name.trim() }),
        ...(relationship !== undefined && { relationship: relationship || null }),
        ...(email !== undefined && { email: email || null }),
        ...(contact_number !== undefined && { contact_number: contact_number || null }),
        ...(description !== undefined && { description: description || null }),
        ...(birthday !== undefined && { birthday: birthday || null }),
        // Where they live — asked for on My Info, and the column has existed
        // since 012; the route simply never accepted it.
        ...(address !== undefined && { address: address || null }),
        ...(profile_picture_path && { profile_picture_path }),
        updated_at: new Date().toISOString(),
      })
      .eq("id", req.params.id)
      .eq("archive_id", archive)
      .is("archived_at", null)
      .select(PERSON_ADMIN_COLUMNS)
      .maybeSingle();

    if (error) return fail(res, 500, "The changes could not be saved.", error);
    if (!data) return res.status(404).json({ error: "Person not found." });

    logActivity(
      req.profile,
      "contributor_edited",
      `${actorName(req.profile)} updated ${(data as { name?: string }).name ?? "a contributor"}'s profile`
    );
    res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
  }
);

/** Changes someone's level. Their existing codes keep working at the new level. */
peopleRouter.patch("/:id/role", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { role } = req.body;

  if (!ROLES.includes(role)) {
    return res.status(400).json({ error: "Invalid role." });
  }
  if (req.params.id === req.profile!.personId) {
    return res.status(400).json({ error: "You cannot change your own role." });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("people")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(PERSON_ADMIN_COLUMNS)
    .maybeSingle();

  if (error) return fail(res, 500, "The role could not be changed.", error);
  if (!data) return res.status(404).json({ error: "Person not found." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

/** Blocks sign-in without touching their memories or their codes. */
peopleRouter.patch("/:id/status", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { status } = req.body;

  /*
    The access axis (043). `remembered` joins the two it had — a contributor
    who has died — and it withdraws sign-in exactly as `deactivated` does
    (`middleware/auth.ts`). `pending` is not settable here: it is what an
    invitation leaves behind, and an admin cannot un-join somebody.
  */
  if (status !== "active" && status !== "deactivated" && status !== "remembered") {
    return res.status(400).json({ error: "Invalid status." });
  }
  if (req.params.id === req.profile!.personId) {
    /*
      One guard, two truths. It already refused self-deactivation; it now
      also refuses marking yourself remembered, which is not a hypothetical
      to be tidy about — it is the misclick that locks an admin out of their
      own family's archive with no way back in.
    */
    return res.status(400).json({
      error:
        status === "remembered"
          ? "You cannot mark yourself as remembered."
          : "You cannot deactivate yourself.",
    });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("people")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(PERSON_ADMIN_COLUMNS)
    .maybeSingle();

  if (error) return fail(res, 500, "The status could not be changed.", error);
  if (!data) return res.status(404).json({ error: "Person not found." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

/**
 * The visibility axis (043) — does her screen show this face.
 *
 * A separate route from `/status` on purpose. They were one control for most
 * of this product's life, which meant an admin who wanted a face off the
 * display had to take away that person's sign-in to manage it. Two verbs, two
 * endpoints; a UI that wants to change both makes two calls and says so.
 *
 * No self-guard here, unlike status: hiding your own face from her screen
 * costs you nothing you cannot undo in one press, and there are real reasons
 * to do it — a helper who is not family, a carer who would rather not appear.
 */
peopleRouter.patch("/:id/visibility", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { show_on_display } = req.body;
  if (typeof show_on_display !== "boolean") {
    return res.status(400).json({ error: "Visibility must be true or false." });
  }

  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("people")
    .update({ show_on_display, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(PERSON_ADMIN_COLUMNS)
    .maybeSingle();

  if (error) return fail(res, 500, "The visibility could not be changed.", error);
  if (!data) return res.status(404).json({ error: "Person not found." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

/**
 * Lets somebody back in early (frame 12m).
 *
 * A lockout already clears itself — 037 sets `locked_until` and time does the
 * rest. This is for the case the clock cannot help with: the person is on the
 * phone now, they have their code, and fifteen minutes of "wrong PIN" is a
 * punishment for a typo. Clearing it is not granting access; their PIN still
 * has to be right on the next try.
 *
 * The attempt counter goes with it. Leaving it at four would put them one
 * mistake from being locked out again, which is the same wall with a shorter
 * run-up.
 */
peopleRouter.post("/:id/clear-lockout", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data, error } = await supabase
    .from("people")
    .update({ locked_until: null, failed_pin_attempts: 0, updated_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .select(PERSON_ADMIN_COLUMNS)
    .maybeSingle();

  if (error) return fail(res, 500, "The lockout could not be cleared.", error);
  if (!data) return res.status(404).json({ error: "Person not found." });

  res.json(await toPublicPerson(data as unknown as Record<string, unknown>));
});

/** Issues a new PIN. Shown once, then only its hash is kept. */
peopleRouter.post("/:id/reset-pin", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { data: person, error: findError } = await supabase
    .from("people")
    .select("id, name, email, role")
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null)
    .maybeSingle();

  if (findError) return fail(res, 500, "The code could not be reset.", findError);
  if (!person) return res.status(404).json({ error: "Person not found." });
  if (person.role === "user") {
    return res.status(400).json({ error: "This profile opens without a code." });
  }

  const pin = generatePin();

  const { error } = await supabase
    .from("people")
    .update({
      pin_hash: await hashPin(pin),
      pin_set_at: new Date().toISOString(),
      failed_pin_attempts: 0,
      locked_until: null,
    })
    .eq("id", person.id)
    .eq("archive_id", archive);

  if (error) return fail(res, 500, "The code could not be reset.", error);

  const emailed = await sendPinResetEmail(
    { name: person.name as string, email: (person.email as string | null) ?? null },
    pin
  );

  res.json({ pin, emailed });
});

/** Checks the mail configuration by sending to the address on file. */
peopleRouter.post("/test-email", requireRole(CAN_MANAGE_PEOPLE), async (req, res) => {
  const { data: person } = await supabase
    .from("people")
    .select("email")
    .eq("id", req.profile!.personId)
    .maybeSingle();

  const to = (req.body?.to as string) || (person?.email as string | null);
  if (!to) {
    return res.status(400).json({
      error: "No email address. Add one to your profile or provide one.",
    });
  }

  res.json({ to, ...(await sendTestEmail(to)) });
});

// Archived rather than deleted, so their memories stay in the archive.
peopleRouter.delete("/:id", requireRole(CAN_DELETE), async (req, res) => {
  const archive = requireArchive(req, res);
  if (!archive) return;

  const { error } = await supabase
    .from("people")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("archive_id", archive)
    .is("archived_at", null);

  if (error) return fail(res, 500, "This person could not be archived.", error);
  res.status(204).end();
});
