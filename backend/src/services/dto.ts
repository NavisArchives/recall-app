import { env } from "../config/env.js";

// Explicit column lists. Never use select("*") in routes: it silently leaks any
// column added later.
export const PERSON_COLUMNS =
  "id, name, relationship, description, birthday, profile_picture_path, created_at";
export const PERSON_ADMIN_COLUMNS = `${PERSON_COLUMNS}, email, contact_number, role, status, last_seen_at`;
export const CHANNEL_COLUMNS =
  "id, number, title, description, content_type, date, author_id, created_by, privacy_level, created_at";
export const MEDIA_FILE_COLUMNS =
  "id, channel_id, storage_path, file_type, display_order, caption, taken_on";

interface PersonRow {
  profile_picture_path?: string | null;
  [key: string]: unknown;
}

/**
 * Hides the private storage path behind a URL served by this backend.
 *
 * A signed Supabase URL would expire in an hour and stop working offline; this
 * one is stable, cacheable forever, and backed by the on-disk media cache.
 * Contact details (email, phone) are only present when the route selected the
 * admin columns.
 */
export async function toPublicPerson<T extends PersonRow | null>(person: T) {
  if (!person) return null;

  const { profile_picture_path, id, ...rest } = person;
  return {
    id,
    ...rest,
    profile_picture_url: profile_picture_path
      ? `${env.publicUrl}/api/media/person/${id}/photo`
      : null,
  };
}

export async function toPublicPeople(people: PersonRow[]) {
  return Promise.all(people.map((person) => toPublicPerson(person)));
}
