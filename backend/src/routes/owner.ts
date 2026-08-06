import { Router } from "express";
import { supabase } from "../config/supabase.js";
import { requirePlatformOwner } from "../middleware/auth.js";
import {
  founderTokenExpiry,
  generateFounderToken,
  hashFounderToken,
} from "../services/inviteCodes.js";
import { sendFoundingInviteEmail } from "../services/email.js";
import { env } from "../config/env.js";
import {
  OWNER_ACTIVITY_COLUMNS,
  OWNER_CHANNEL_COLUMNS,
  OWNER_FAMILY_COLUMNS,
  OWNER_INSTALLATION_COLUMNS,
  OWNER_MEDIA_COLUMNS,
  OWNER_PERSON_COLUMNS,
  OWNER_VISIT_COLUMNS,
} from "../services/dto.js";

/**
 * The platform owner's dashboard (M55) — information, never content.
 *
 * This is the **single sanctioned exception** to per-archive scoping in the
 * whole codebase: aggregating across families is the entire point of the
 * page. That is exactly why every route here sits behind
 * `requirePlatformOwner`, why all three are `GET`, and why the columns they
 * may read are named constants in `dto.ts` rather than written inline.
 * Nothing else may copy this pattern; a route that needs family data and is
 * not this page must filter on `archiveId` like everything else.
 *
 * The boundary is structural, not a matter of what the page happens to
 * render. These queries select ids, counts, timestamps and the family's own
 * account email. They cannot return a channel title, a member's name, a
 * media path or a memory, because they never ask for one.
 *
 * There is also no owner override anywhere else: `platform_owner` satisfies
 * none of the media routes' checks, so the owner's own session is refused
 * another family's pictures exactly like any other stranger's would be.
 *
 * The dashboard reads are strictly `GET`. The doorstep below writes, because
 * minting and revoking an invitation is the one thing this surface is *for*
 * — and it writes only to tables that hold no family's content.
 */
export const ownerRouter = Router();

ownerRouter.use(requirePlatformOwner());

/**
 * What kind of failure this is (M68).
 *
 * The dashboard used to answer `database: "down"` for *any* query error,
 * which meant a renamed column or a permission refusal arrived on screen as
 * a calm red "unreachable" — the owner reading an outage where the truth was
 * a bug in this file. They need different reactions: an outage is waited out,
 * a fault is fixed, and telling them apart is the difference between staring
 * at a status light and reading a stack trace.
 *
 * Postgres and PostgREST hand back a `code` for faults they understood well
 * enough to refuse (42703 undefined column, 42501 insufficient privilege, and
 * their kin). A genuinely unreachable database produces a transport failure
 * with no such code.
 */
function classify(error: { code?: string; message?: string } | null): "up" | "down" | "error" {
  if (!error) return "up";
  return error.code ? "error" : "down";
}

/** Newest of several timestamps, ignoring the ones that are absent. */
function latest(...times: (string | null | undefined)[]): string | null {
  const real = times.filter((t): t is string => !!t);
  if (real.length === 0) return null;
  return real.reduce((a, b) => (a > b ? a : b));
}

/** Counts one column of rows into a map keyed by archive. */
function tally(rows: { archive_id: string | null }[] | null) {
  const counts = new Map<string, number>();
  for (const row of rows ?? []) {
    if (!row.archive_id) continue;
    counts.set(row.archive_id, (counts.get(row.archive_id) ?? 0) + 1);
  }
  return counts;
}

/** Newest timestamp per archive. */
function newest(rows: (Record<string, unknown> & { archive_id: string | null })[] | null, field: string) {
  const times = new Map<string, string>();
  for (const row of rows ?? []) {
    const at = row[field] as string | null;
    if (!row.archive_id || !at) continue;
    const current = times.get(row.archive_id);
    if (!current || at > current) times.set(row.archive_id, at);
  }
  return times;
}

/**
 * One row per family: who they are, how big they are, whether anyone is
 * actually using it.
 */
ownerRouter.get("/families", async (_req, res) => {
  const [families, people, channels, media, installations, activity, visits] = await Promise.all([
    supabase.from("families").select(OWNER_FAMILY_COLUMNS).order("created_at"),
    supabase.from("people").select(OWNER_PERSON_COLUMNS),
    supabase.from("channels").select(OWNER_CHANNEL_COLUMNS),
    supabase.from("media_files").select(OWNER_MEDIA_COLUMNS),
    supabase.from("installations").select(OWNER_INSTALLATION_COLUMNS),
    supabase.from("activity_log").select(OWNER_ACTIVITY_COLUMNS),
    supabase.from("channel_visits").select(OWNER_VISIT_COLUMNS),
  ]);

  if (families.error) {
    console.error("[owner] families query failed:", families.error.message);
    return res.status(200).json({
      families: [],
      database: classify(families.error),
      detail: families.error.message,
    });
  }

  const memberCount = tally(people.data);
  const channelCount = tally(channels.data);
  const mediaCount = tally(media.data);

  /*
   * `last_activity` is the max across all three, not whichever one was
   * convenient. A family that only ever watches leaves rows in
   * `channel_visits`; one that only ever uploads leaves them in
   * `media_files`; management leaves them in `activity_log`. Reading one
   * source would report a living family as idle.
   */
  const lastVisit = newest(visits.data, "started_at");
  const lastAction = newest(activity.data, "created_at");
  const lastUpload = newest(media.data, "created_at");

  const rows = (families.data ?? []).map((family) => {
    const archive = family.archive_id as string | null;
    const screens = (installations.data ?? []).filter(
      (i) => i.archive_id === archive && !i.revoked_at
    );
    const trusted = screens.find((i) => i.is_trusted);

    return {
      archive_id: archive,
      family_name: family.display_name,
      email: family.email,
      created_at: family.created_at,
      is_platform_owner: family.platform_owner === true,
      members: archive ? (memberCount.get(archive) ?? 0) : 0,
      channels: archive ? (channelCount.get(archive) ?? 0) : 0,
      media_files: archive ? (mediaCount.get(archive) ?? 0) : 0,
      // Not knowable yet: nothing records a file's size. A seam, like
      // subscription below, rather than a fabricated number.
      storage_bytes: null,
      last_activity: archive
        ? latest(lastVisit.get(archive), lastAction.get(archive), lastUpload.get(archive))
        : null,
      screen_paired: !!trusted,
      screen_last_seen: trusted?.last_used_at ?? null,
      // The billing seam. The column exists so the page needs no redesign
      // when pricing lands.
      subscription: "—",
    };
  });

  res.json({ families: rows, database: "up" });
});

/**
 * Is the platform itself alright?
 *
 * Answered live, never cached, and — importantly — this route does not error
 * when the database is unreachable. A health check that 500s during an
 * outage tells you nothing you did not already know and takes the page down
 * with it; the outage *is* the answer, so it is reported as one.
 */
ownerRouter.get("/health", async (_req, res) => {
  const probe = await supabase.from("families").select("id").limit(1);
  const database = classify(probe.error);

  if (database !== "up") {
    console.error("[owner] health probe failed:", probe.error?.message);
    return res.json({
      database,
      detail: probe.error?.message ?? null,
      families: null,
      memories: null,
      subscriptions: null,
      errors_24h: null,
      storage: null,
    });
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  /*
   * The three the owner asked for by name — "the active families, how many
   * memories are created, how many subscriptions" — plus errors as a quieter
   * fourth. Counted with `head: true`, so none of these reads a single row of
   * anybody's content to produce its number.
   */
  const [families, memories, subscriptions, errors] = await Promise.all([
    supabase.from("families").select("id", { count: "exact", head: true }).eq("platform_owner", false),
    supabase.from("media_files").select("id", { count: "exact", head: true }),
    supabase
      .from("families")
      .select("id", { count: "exact", head: true })
      .not("subscription", "is", null),
    supabase
      .from("activity_log")
      .select("id", { count: "exact", head: true })
      .eq("action_type", "error")
      .gte("created_at", since),
  ]);

  res.json({
    database: "up",
    detail: null,
    // The platform owner's own row is not a family on the platform.
    families: families.count ?? 0,
    memories: memories.count ?? 0,
    // Honestly zero until plans exist; the seam is in place (034) so this
    // needs no redesign when they do.
    subscriptions: subscriptions.count ?? 0,
    errors_24h: errors.count ?? 0,
    // Both buckets are private and nothing records a file's size, so total
    // storage is not answerable from here today.
    storage: null,
  });
});

/**
 * What has happened lately, newest first.
 *
 * Sourced from records that already exist. Founding invitations (M44) are
 * not built yet, so the feed simply has fewer kinds of thing in it — no new
 * event plumbing is added here for events that cannot happen.
 */
ownerRouter.get("/events", async (_req, res) => {
  const [families, installations] = await Promise.all([
    supabase.from("families").select(OWNER_FAMILY_COLUMNS).order("created_at", { ascending: false }).limit(50),
    supabase
      .from("installations")
      .select(OWNER_INSTALLATION_COLUMNS)
      .order("last_used_at", { ascending: false })
      .limit(50),
  ]);

  if (families.error) return res.json({ events: [], database: classify(families.error) });

  const events = [
    ...(families.data ?? []).map((f) => ({
      kind: "family_created" as const,
      at: f.created_at as string,
      archive_id: f.archive_id as string | null,
      detail: f.display_name as string,
    })),
    ...(installations.data ?? [])
      .filter((i) => i.is_trusted && i.last_used_at)
      .map((i) => ({
        kind: "screen_paired" as const,
        at: i.last_used_at as string,
        archive_id: i.archive_id as string | null,
        detail: "Trusted screen",
      })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 50);

  res.json({ events, database: "up" });
});

// ──────────────────────────────────────────── the doorstep: who gets in (M44)

/**
 * Everything waiting at the door: people who asked, and invitations already
 * out.
 *
 * Both are about strangers and prospects, not about families — no archive is
 * named here and none could be, so this stays inside the boundary the rest of
 * the surface keeps.
 */
ownerRouter.get("/door", async (_req, res) => {
  const [requests, invitations] = await Promise.all([
    supabase
      .from("invitation_requests")
      .select("id, email, name, note, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("founding_invitations")
      .select("id, email, note, created_at, expires_at, accepted_at, revoked_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (requests.error || invitations.error) {
    const failure = requests.error ?? invitations.error;
    console.error("[owner] doorstep query failed:", failure?.message);
    return res.json({
      requests: [],
      invitations: [],
      database: classify(failure),
      detail: failure?.message ?? null,
    });
  }

  const now = Date.now();
  res.json({
    requests: requests.data ?? [],
    invitations: (invitations.data ?? []).map((i) => ({
      id: i.id,
      email: i.email,
      note: i.note,
      created_at: i.created_at,
      // One word for the state, computed here so the page never has to
      // work out what an unexpired-unaccepted-unrevoked row means.
      state: i.revoked_at
        ? "revoked"
        : i.accepted_at
          ? "accepted"
          : new Date(i.expires_at).getTime() < now
            ? "expired"
            : "waiting",
      expires_at: i.expires_at,
    })),
    database: "up",
  });
});

/**
 * Mint a founding invitation and send it.
 *
 * The token exists in readable form exactly once, in the email and in this
 * response — the row keeps only its HMAC. That is deliberate: the audit trail
 * records that an invitation was created and to whom, never the secret, so a
 * leaked `founding_invitations` table cannot be used to found anything.
 *
 * The response carries the link so the platform owner can hand it over
 * themselves when mail does not arrive, which is the same accommodation
 * member invitations already make.
 */
ownerRouter.post("/door/invitations", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const note = typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 1000) : null;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: "A valid email address is required." });
  }

  // Somebody who already has a family does not need a founding invitation,
  // and minting one would create a second family under the same address.
  const { data: already } = await supabase
    .from("families")
    .select("id")
    .ilike("email", email)
    .maybeSingle();
  if (already) return res.status(409).json({ error: "That address already has a family." });

  const token = generateFounderToken();
  const { data, error } = await supabase
    .from("founding_invitations")
    .insert({ email, note, token_hash: hashFounderToken(token), expires_at: founderTokenExpiry() })
    .select("id, expires_at")
    .single();

  if (error) {
    // The partial unique index: one live invitation per address.
    const duplicate = (error as { code?: string }).code === "23505";
    return res.status(duplicate ? 409 : 500).json({
      error: duplicate
        ? "That address already has an invitation waiting. Revoke it first."
        : "The invitation could not be created.",
    });
  }

  const link = `${env.frontendOrigin}/invite/${token}`;
  const sent = await sendFoundingInviteEmail(email, link);

  // The request that produced this is answered.
  await supabase
    .from("invitation_requests")
    .update({ status: "invited", handled_at: new Date().toISOString() })
    .ilike("email", email);

  res.status(201).json({ id: data.id, email, link, sent: sent.success, expires_at: data.expires_at });
});

/** Take an invitation back. Spent ones are history and cannot be revoked. */
ownerRouter.post("/door/invitations/:id/revoke", async (req, res) => {
  const { data, error } = await supabase
    .from("founding_invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("accepted_at", null)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();

  if (error) return res.status(500).json({ error: "That could not be revoked." });
  if (!data) return res.status(404).json({ error: "Nothing to revoke." });
  res.json({ ok: true });
});

/** Set a request aside without inviting. It stays on the list, marked. */
ownerRouter.post("/door/requests/:id/dismiss", async (req, res) => {
  const { error } = await supabase
    .from("invitation_requests")
    .update({ status: "dismissed", handled_at: new Date().toISOString() })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: "That could not be dismissed." });
  res.json({ ok: true });
});
