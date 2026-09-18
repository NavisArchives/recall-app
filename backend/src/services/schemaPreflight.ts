import { supabase } from "../config/supabase.js";
import {
  PERSON_COLUMNS,
  PERSON_MEMBER_COLUMNS,
  PERSON_ADMIN_COLUMNS,
  PERSON_SELF_COLUMNS,
  PROFILE_AUTH_COLUMNS,
  CHANNEL_COLUMNS,
  MEDIA_FILE_COLUMNS,
  PLACE_COLUMNS,
  TAG_COLUMNS,
  CARD_COLUMNS,
  OWNER_FAMILY_COLUMNS,
  OWNER_CHANNEL_COLUMNS,
  OWNER_PERSON_COLUMNS,
  OWNER_MEDIA_COLUMNS,
  OWNER_INSTALLATION_COLUMNS,
  FAMILY_SCREEN_COLUMNS,
  OWNER_ACTIVITY_COLUMNS,
  OWNER_VISIT_COLUMNS,
  SETTINGS_DISPLAY_COLUMNS,
  SETTINGS_MEMBER_COLUMNS,
  SETTINGS_ADMIN_COLUMNS,
  FAMILY_PAYMENT_COLUMNS,
  CONSENT_COLUMNS,
} from "./dto.js";

/**
 * Does the database actually have the columns this build asks for?
 *
 * Twice in one evening (20 Aug 2026) a commit shipped a column list ahead of
 * the migration that creates the column, and both times the product simply
 * broke with a sentence that pointed somewhere else. `admin_note` went into
 * `PERSON_ADMIN_COLUMNS` while the column did not exist, so every admin load
 * of the people list answered 500 "The contributors could not be loaded" —
 * which reads as a data problem, or a bug in the page, or the network. The
 * owner reported it as "contributors don't work at all". Nobody looks for an
 * unrun migration, because the failure never says migration.
 *
 * So the process asks at boot, and refuses to start if the answer is no. A
 * server that will 500 every admin request is not healthy, and saying so at
 * startup — once, loudly, naming the column — costs one round trip and saves
 * an evening of looking in the wrong place. On Cloud Run a failed boot keeps
 * the previous revision serving, which is exactly the right outcome: the last
 * build that matched the database goes on working.
 *
 * WHY A MAP RATHER THAN A LIST OF COLUMN NAMES: the pairs below are derived
 * from the DTO constants themselves, not retyped. A hand-maintained list of
 * columns would share the blind spot that let this through — someone adds a
 * column to a DTO and forgets the checklist, which is the same mistake one
 * layer along. Here the constant IS the check, and `schemaPreflight.test.ts`
 * fails if a newly exported `*_COLUMNS` is not registered here, so a new list
 * cannot be quietly omitted either.
 */
export const CHECKED_SELECTS: ReadonlyArray<{ table: string; columns: string; label: string }> = [
  { table: "people", columns: PERSON_COLUMNS, label: "PERSON_COLUMNS" },
  { table: "people", columns: PERSON_MEMBER_COLUMNS, label: "PERSON_MEMBER_COLUMNS" },
  { table: "people", columns: PERSON_ADMIN_COLUMNS, label: "PERSON_ADMIN_COLUMNS" },
  { table: "people", columns: PERSON_SELF_COLUMNS, label: "PERSON_SELF_COLUMNS" },
  { table: "people", columns: PROFILE_AUTH_COLUMNS, label: "PROFILE_AUTH_COLUMNS" },
  { table: "channels", columns: CHANNEL_COLUMNS, label: "CHANNEL_COLUMNS" },
  { table: "media_files", columns: MEDIA_FILE_COLUMNS, label: "MEDIA_FILE_COLUMNS" },
  { table: "places", columns: PLACE_COLUMNS, label: "PLACE_COLUMNS" },
  { table: "tags", columns: TAG_COLUMNS, label: "TAG_COLUMNS" },
  { table: "nfc_cards", columns: CARD_COLUMNS, label: "CARD_COLUMNS" },
  { table: "families", columns: OWNER_FAMILY_COLUMNS, label: "OWNER_FAMILY_COLUMNS" },
  { table: "channels", columns: OWNER_CHANNEL_COLUMNS, label: "OWNER_CHANNEL_COLUMNS" },
  { table: "people", columns: OWNER_PERSON_COLUMNS, label: "OWNER_PERSON_COLUMNS" },
  { table: "media_files", columns: OWNER_MEDIA_COLUMNS, label: "OWNER_MEDIA_COLUMNS" },
  { table: "installations", columns: OWNER_INSTALLATION_COLUMNS, label: "OWNER_INSTALLATION_COLUMNS" },
  { table: "installations", columns: FAMILY_SCREEN_COLUMNS, label: "FAMILY_SCREEN_COLUMNS" },
  { table: "activity_log", columns: OWNER_ACTIVITY_COLUMNS, label: "OWNER_ACTIVITY_COLUMNS" },
  { table: "channel_visits", columns: OWNER_VISIT_COLUMNS, label: "OWNER_VISIT_COLUMNS" },
  { table: "settings", columns: SETTINGS_DISPLAY_COLUMNS, label: "SETTINGS_DISPLAY_COLUMNS" },
  { table: "settings", columns: SETTINGS_MEMBER_COLUMNS, label: "SETTINGS_MEMBER_COLUMNS" },
  { table: "settings", columns: SETTINGS_ADMIN_COLUMNS, label: "SETTINGS_ADMIN_COLUMNS" },
  { table: "families", columns: FAMILY_PAYMENT_COLUMNS, label: "FAMILY_PAYMENT_COLUMNS" },
  { table: "archive_consents", columns: CONSENT_COLUMNS, label: "CONSENT_COLUMNS" },
];

export interface PreflightFailure {
  label: string;
  table: string;
  message: string;
}

/**
 * Ask the database for each column list, cheapest possible question.
 *
 * `limit(0)` returns no rows and still validates every column name — the
 * planner resolves the select list before it decides there is nothing to
 * return. A missing column comes back as an error rather than as empty data,
 * which is the distinction that matters: absent and broken must not look
 * alike (the same rule the display's own guards live by).
 */
export async function checkSchema(): Promise<PreflightFailure[]> {
  const failures: PreflightFailure[] = [];

  for (const { table, columns, label } of CHECKED_SELECTS) {
    const { error } = await supabase.from(table).select(columns).limit(0);
    if (error) failures.push({ label, table, message: error.message });
  }

  return failures;
}

/** The sentence a person reads at 2am, written for the person who did not write this. */
export function describeFailures(failures: PreflightFailure[]): string {
  const lines = failures.map((f) => `  ${f.label} (table "${f.table}") — ${f.message}`);
  return [
    "This build asks the database for columns it does not have.",
    "",
    ...lines,
    "",
    "Almost always this means a migration in supabase/migrations/ has not been",
    "run yet. Apply the outstanding migrations. Until then, every route that",
    "uses the column above answers 500 — and that failure does not look like a",
    "migration, which is why this says so here instead.",
  ].join("\n");
}

/**
 * Must a mismatched build refuse to serve?
 *
 * Yes in production, where a refusal is protective: Cloud Run keeps the
 * previous revision serving, so the last build that matched the database goes
 * on working. No on a laptop, where there is no previous revision — refusing
 * preserves nothing, it just means no server, and the developer cannot reach
 * the product to fix the very thing being complained about. The first version
 * of this guard refused everywhere and took the development server down
 * within the hour (M223).
 *
 * The signal is explicit and greppable — `RECALL_ENV`, set in package.json's
 * dev script — and its ABSENCE means refuse. The dangerous direction is a
 * production deploy quietly deciding it is a laptop; the harmless direction
 * is a laptop being told to set a variable.
 */
export function mustRefuseOnMismatch(
  env: { RECALL_ENV?: string; NODE_ENV?: string } = process.env
): boolean {
  return !(env.RECALL_ENV === "development" || env.NODE_ENV === "test");
}
