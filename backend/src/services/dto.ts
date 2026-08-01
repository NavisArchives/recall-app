import { PROFILE_PICTURES_BUCKET, signUrl } from "./media.js";

// Explicit column lists. Never use select("*") in routes: it silently leaks any
// column added later.
export const AUTHOR_COLUMNS =
  "id, name, relationship, description, birthday, profile_picture_path, created_at";
export const AUTHOR_ADMIN_COLUMNS = `${AUTHOR_COLUMNS}, email, contact_number`;
export const CHANNEL_COLUMNS =
  "id, number, title, description, content_type, date, author_id, created_at";
export const MEDIA_FILE_COLUMNS =
  "id, channel_id, storage_path, file_type, display_order, caption, taken_on";

interface AuthorRow {
  profile_picture_path?: string | null;
  [key: string]: unknown;
}

/**
 * Swaps the private storage path for a short-lived signed URL. Contact details
 * (email, phone) are only present when the route selected the admin columns.
 */
export async function toPublicAuthor<T extends AuthorRow | null>(author: T) {
  if (!author) return null;

  const { profile_picture_path, ...rest } = author;
  return {
    ...rest,
    profile_picture_url: await signUrl(PROFILE_PICTURES_BUCKET, profile_picture_path ?? null),
  };
}

export async function toPublicAuthors(authors: AuthorRow[]) {
  return Promise.all(authors.map((author) => toPublicAuthor(author)));
}
