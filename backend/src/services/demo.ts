import { supabase } from "../config/supabase.js";

/**
 * The public demo family.
 *
 * Recruiters and anyone else reading the README can sign in to one family and
 * look at everything a real family sees: the workspace, the channels, the
 * channel previews. The family is named by its email in DEMO_FAMILY_EMAIL;
 * with that variable unset there is no demo at all — no one-click sign-in and
 * no guard — so a deployment opts in on purpose.
 *
 * The family row is the truth, as everywhere else: the email only finds it,
 * and the archive it owns is what `demoGuard` compares every request with.
 */

export interface DemoFamily {
  familyId: string;
  archiveId: string;
  sessionVersion: number;
  status: string;
}

/** Read at call time, so a test (or a restart with new env) sees the change. */
export function demoEmail(): string {
  return (process.env.DEMO_FAMILY_EMAIL ?? "").trim().toLowerCase();
}

export function demoEnabled(): boolean {
  return demoEmail().length > 0;
}

export function isDemoEmail(value: unknown): boolean {
  return demoEnabled() && typeof value === "string" && value.trim().toLowerCase() === demoEmail();
}

/** Uploads from the demo are capped; nobody should be able to fill the bucket. */
export function demoUploadLimitBytes(): number {
  const raw = Number(process.env.DEMO_UPLOAD_LIMIT_BYTES);
  return Number.isFinite(raw) && raw > 0 ? raw : 5 * 1024 * 1024;
}

/*
 * The nightly reset rebuilds the family, so its archive id changes. A short
 * cache keeps the guard from reading `families` on every request without
 * letting a rebuilt demo stay unguarded for more than a minute — and a miss
 * (no demo family yet) is cached for the same minute.
 */
const CACHE_MS = 60_000;
let cached: { at: number; email: string; family: DemoFamily | null } | null = null;

export function forgetDemoFamily() {
  cached = null;
}

export async function demoFamily(): Promise<DemoFamily | null> {
  const email = demoEmail();
  if (!email) return null;
  if (cached && cached.email === email && Date.now() - cached.at < CACHE_MS) return cached.family;

  const { data, error } = await supabase
    .from("families")
    .select("id, email, archive_id, session_version, status")
    .eq("email", email)
    .maybeSingle();

  // An unreadable answer is not cached: the next request asks again.
  if (error) throw new Error(`demo family unreadable: ${error.message}`);

  const family: DemoFamily | null =
    data && data.archive_id
      ? {
          familyId: data.id as string,
          archiveId: data.archive_id as string,
          sessionVersion: (data.session_version as number) ?? 0,
          status: (data.status as string) ?? "active",
        }
      : null;
  cached = { at: Date.now(), email, family };
  return family;
}

/**
 * The profile the one-click demo opens: the family's first active, claimed
 * administrator. Never the subject (`user`), whose profile lives only on the
 * family screen.
 */
export async function demoAdmin(
  archiveId: string
): Promise<{ id: string; name: string; role: "admin" } | null> {
  const { data } = await supabase
    .from("people")
    .select("id, name, role, status, archived_at, pin_hash, created_at")
    .eq("archive_id", archiveId)
    .eq("role", "admin")
    .eq("status", "active")
    .order("created_at", { ascending: true });

  const admin = (data ?? []).find((p) => !p.archived_at && p.pin_hash);
  return admin ? { id: admin.id as string, name: admin.name as string, role: "admin" } : null;
}
