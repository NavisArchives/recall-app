import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import heicConvert from "heic-convert";
import { supabase } from "../config/supabase.js";

export const CHANNEL_MEDIA_BUCKET = "channel-media";
export const PROFILE_PICTURES_BUCKET = "profile-pictures";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/quicktime", "video/webm"]);

/**
 * Formats that are accepted but cannot be stored as they arrive.
 *
 * HEIC is what an iPhone and macOS Photos produce by default, so refusing it
 * refuses most of the camera roll — but no browser renders it, so keeping the
 * original would put a file on her screen that shows nothing. It is converted
 * on arrival instead, and JPEG is what gets stored.
 */
const CONVERT_TO_JPEG_MIME = new Set(["image/heic", "image/heif"]);

/** Visually lossless at photograph sizes, and roughly a third of the bytes. */
const JPEG_QUALITY = 0.92;

export interface VerifiedFile {
  buffer: Buffer;
  mime: string;
  extension: string;
  kind: "image" | "video";
}

/**
 * Determines the real type from the file's magic bytes. The client-supplied
 * mimetype and filename are never trusted, so a renamed executable or an SVG
 * carrying script content cannot slip through.
 *
 * A HEIC photograph is converted to JPEG here rather than in each route, so
 * every path that accepts a file — channel media, profile photos, step images
 * — gets the same treatment and stores something a browser can draw.
 */
export async function verifyFile(
  buffer: Buffer,
  allow: "image" | "media"
): Promise<VerifiedFile | null> {
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected) return null;

  if (CONVERT_TO_JPEG_MIME.has(detected.mime)) {
    try {
      // Decoding holds the bitmap in memory alongside the original, so this
      // roughly triples peak usage for the file being converted. The upload
      // limits (50 MB each, 20 at a time) are what keep that bounded.
      const jpeg = await heicConvert({
        buffer: new Uint8Array(buffer),
        format: "JPEG",
        quality: JPEG_QUALITY,
      });

      return {
        buffer: Buffer.from(jpeg),
        mime: "image/jpeg",
        extension: "jpg",
        kind: "image",
      };
    } catch (err) {
      // A file that says HEIC and will not decode is not a photograph we can
      // show, whatever it is. Refused like any other unsupported file.
      console.error("[media] HEIC could not be converted", err);
      return null;
    }
  }

  const isImage = ALLOWED_IMAGE_MIME.has(detected.mime);
  const isVideo = allow === "media" && ALLOWED_VIDEO_MIME.has(detected.mime);

  if (!isImage && !isVideo) return null;

  return {
    buffer,
    mime: detected.mime,
    extension: detected.ext,
    kind: isVideo ? "video" : "image",
  };
}

export function buildStoragePath(prefix: string, extension: string): string {
  return `${prefix}/${randomUUID()}.${extension}`;
}

export async function uploadToBucket(
  bucket: string,
  path: string,
  file: VerifiedFile
): Promise<void> {
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file.buffer, { contentType: file.mime });

  if (error) throw new Error(`Upload failed: ${error.message}`);
}

export async function removeFromBucket(bucket: string, paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { error } = await supabase.storage.from(bucket).remove(paths);
  if (error) throw new Error(`Storage delete failed: ${error.message}`);
}

/** Buckets are private, so readable URLs are minted per request and expire. */
export async function signUrl(bucket: string, path: string | null): Promise<string | null> {
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return null;
  return data.signedUrl;
}

export async function signUrls(
  bucket: string,
  paths: string[]
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (!paths.length) return result;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return result;

  for (const entry of data) {
    if (entry.signedUrl && entry.path) result.set(entry.path, entry.signedUrl);
  }
  return result;
}
