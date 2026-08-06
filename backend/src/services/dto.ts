import { env } from "../config/env.js";

// Explicit column lists. Never use select("*") in routes: it silently leaks any
// column added later.
export const PERSON_COLUMNS =
  "id, name, relationship, description, birthday, profile_picture_path, created_at";

/**
 * What one member of the family may know about another.
 *
 * A helper sees the whole workspace, so the Contributors page has to say who
 * is an admin and who is still to accept — otherwise it renders a column of
 * names above nothing, which is what a co-author saw. Role and status are
 * facts about the *archive*, not about the person.
 *
 * `joined_at` joins them: whether somebody has accepted an invitation is the
 * difference between a face an admin put on the shelf and a person who can
 * sign in, and the invite flow (M41) has to be able to tell them apart. It is
 * a timestamp about the archive, like the other two — not a contact detail.
 *
 * `email` and `contact_number` stay out, deliberately and permanently:
 * contact details reach an authenticated admin only, and never the display.
 */
export const PERSON_MEMBER_COLUMNS = `${PERSON_COLUMNS}, role, status, joined_at`;

export const PERSON_ADMIN_COLUMNS = `${PERSON_MEMBER_COLUMNS}, email, contact_number, address, last_seen_at`;

/**
 * What a person may know about themselves.
 *
 * Identical to the admin set minus the surveillance: you see your own phone,
 * email and address — you typed them — but `last_seen_at` is a record kept
 * *about* you and belongs with the admin's view of the family, not with
 * "my info".
 */
export const PERSON_SELF_COLUMNS = `${PERSON_MEMBER_COLUMNS}, email, contact_number, address`;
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
