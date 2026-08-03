import { PROFILE_PICTURES_BUCKET, signUrl } from "./media.js";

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
 * Swaps the private storage path for a short-lived signed URL. Contact details
 * (email, phone) are only present when the route selected the admin columns.
 */
export async function toPublicPerson<T extends PersonRow | null>(person: T) {
  if (!person) return null;

  const { profile_picture_path, ...rest } = person;
  return {
    ...rest,
    profile_picture_url: await signUrl(PROFILE_PICTURES_BUCKET, profile_picture_path ?? null),
  };
}

export async function toPublicPeople(people: PersonRow[]) {
  return Promise.all(people.map((person) => toPublicPerson(person)));
}
