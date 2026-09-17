import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Response } from "express";
import archiver from "archiver";
import { supabase } from "../config/supabase.js";
import { openMedia } from "./mediaCache.js";
import { CHANNEL_MEDIA_BUCKET } from "./media.js";

/**
 * The archive they keep (M241).
 *
 * The Recall Archive home service promises the family leaves the day holding
 * everything on a drive, "working without me and without any subscription".
 * This builds that drive: one zip, streamed, containing the family's whole
 * archive as ordinary files plus a page that reads them.
 *
 * TWO DELIVERABLES IN ONE ZIP, and the second is not a fallback nobody
 * thought about:
 *
 *   1. `Begin hier.html` — the experience. One file, everything inline.
 *   2. The folder tree — `Foto's/21 - Onze bruiloft/01 - <caption>.jpg`.
 *      If the page is never opened, or opens on some browser in 2034 that
 *      refuses it, the family still finds a labelled archive in Finder. That
 *      is why the files are not a media/ dump of opaque ids: the filenames
 *      ARE the archive when the software is gone.
 *
 * THE CONSTRAINT THAT SHAPES EVERYTHING: the page is opened by
 * double-clicking it, so it runs on a `file://` origin, and browsers block
 * `fetch()` there. A separate data.json would render a blank page on the
 * family's kitchen table and pass every test run over http://localhost. So
 * the archive's data is written INTO the HTML in a script tag, and the page
 * loads nothing at all — no CDN, no font host, no remote image.
 *
 * ORDER OF ASSEMBLY. Media is streamed into the zip first and the manifest is
 * built from what actually arrived; the page and the readme are appended
 * afterwards from strings. A photograph the storage bucket cannot produce is
 * then simply absent from both the page and the tree, rather than being a
 * broken image in a family's only copy. Zip readers do not care about order.
 */

const here = path.dirname(fileURLToPath(import.meta.url));

/** Names the family will read in Finder. The service is sold in Dutch. */
export const ROOT_PREFIX = "Het archief van";
export const MEDIA_DIR = "Foto's";
export const PAGE_NAME = "Begin hier.html";
export const README_NAME = "Over dit archief.txt";

export interface ExportMedia {
  id: string;
  storage_path: string;
  file_type: string;
  caption: string | null;
  taken_on: string | null;
  display_order: number;
}

export interface ExportChannel {
  id: string;
  number: number;
  title: string;
  description: string | null;
  date: string | null;
  content_type: string;
  media: ExportMedia[];
}

/**
 * Makes one path segment safe for a filesystem while keeping it readable.
 *
 * The characters stripped are the union of what Windows, macOS and Linux
 * refuse; a channel called "Mama / Oma" must not open a directory. Names are
 * capped so a long caption cannot overflow a path limit, and a name that
 * sanitises down to nothing still gets something to be called.
 */
export function safeName(raw: string, fallback = "zonder naam"): string {
  const cleaned = raw
    .replace(/[/\\:*?"<>|]/g, " ")
    // Control characters would be legal in some filesystems and a nightmare
    // in all of them.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    // A trailing dot or space is silently dropped by Windows, which turns
    // two distinct names into one collision.
    .replace(/[. ]+$/, "");
  const capped = cleaned.slice(0, 100).trim().replace(/[. ]+$/, "");
  return capped || fallback;
}

/** Keeps every name in one directory distinct, without hiding what it is. */
export function uniqueName(taken: Set<string>, name: string): string {
  const key = name.toLowerCase();
  if (!taken.has(key)) {
    taken.add(key);
    return name;
  }
  const dot = name.lastIndexOf(".");
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  for (let n = 2; n < 1000; n += 1) {
    const candidate = `${stem} (${n})${ext}`;
    if (!taken.has(candidate.toLowerCase())) {
      taken.add(candidate.toLowerCase());
      return candidate;
    }
  }
  taken.add(key);
  return name;
}

const FALLBACK_EXT: Record<string, string> = { image: ".jpg", video: ".mp4", audio: ".m4a" };

/** The stored file's own extension, or one that matches what it is. */
export function extensionFor(storagePath: string, fileType: string): string {
  const base = storagePath.split("/").pop() ?? "";
  const dot = base.lastIndexOf(".");
  const ext = dot > 0 ? base.slice(dot).toLowerCase() : "";
  if (/^\.[a-z0-9]{1,5}$/.test(ext)) return ext;
  return FALLBACK_EXT[fileType] ?? "";
}

/**
 * Everything in one archive, in the order the family reads it.
 *
 * Both queries filter on `archive_id` (the project's invariant): a second
 * family's photographs can never reach this zip, and the media query is
 * scoped by archive as well as by channel so it cannot be widened by a bad
 * channel id.
 */
export async function gatherArchive(archiveId: string): Promise<{
  subjectName: string;
  contributorCount: number;
  channels: ExportChannel[];
}> {
  const [{ data: settings }, { data: channelRows, error: channelError }, { count: people }] = await Promise.all([
    supabase.from("settings").select("display_name").eq("archive_id", archiveId).maybeSingle(),
    supabase
      .from("channels")
      .select("id, number, title, description, date, content_type")
      .eq("archive_id", archiveId)
      .is("archived_at", null)
      .order("number", { ascending: true }),
    // Only the count: the overview shows how many people fed the archive, and
    // nothing about who they are belongs in a file that leaves the platform.
    supabase
      .from("people")
      .select("id", { count: "exact", head: true })
      .eq("archive_id", archiveId)
      .is("archived_at", null),
  ]);
  if (channelError) throw channelError;

  const channels = (channelRows ?? []) as Omit<ExportChannel, "media">[];
  if (channels.length === 0) {
    return {
      subjectName: (settings as { display_name?: string } | null)?.display_name ?? "de familie",
      contributorCount: people ?? 0,
      channels: [],
    };
  }

  const { data: mediaRows, error: mediaError } = await supabase
    .from("media_files")
    .select("id, channel_id, storage_path, file_type, caption, taken_on, display_order")
    .eq("archive_id", archiveId)
    .in(
      "channel_id",
      channels.map((c) => c.id)
    )
    .order("display_order", { ascending: true });
  if (mediaError) throw mediaError;

  const byChannel = new Map<string, ExportMedia[]>();
  for (const row of (mediaRows ?? []) as (ExportMedia & { channel_id: string })[]) {
    const list = byChannel.get(row.channel_id) ?? [];
    list.push(row);
    byChannel.set(row.channel_id, list);
  }

  return {
    subjectName: (settings as { display_name?: string } | null)?.display_name ?? "de familie",
    contributorCount: people ?? 0,
    channels: channels.map((c) => ({ ...c, media: byChannel.get(c.id) ?? [] })),
  };
}

/**
 * Embeds JSON in a script tag without letting it end the tag early.
 *
 * `</script>` inside a string literal closes the element no matter where it
 * appears, and `<!--` opens a comment; a caption containing either would
 * otherwise break the page a family cannot repair.
 */
export function inlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** A relative href the page can follow from beside it, on any OS. */
export function relativeHref(...segments: string[]): string {
  return segments.map((s) => encodeURIComponent(s)).join("/");
}

/** "AUGUSTUS 1978" — the archive card beside a plate, in the design's voice. */
export function dutchStamp(iso: string | null): string | null {
  if (!iso) return null;
  const at = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(at.getTime())) return null;
  return at
    .toLocaleDateString("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" })
    .toUpperCase();
}

interface PageChannel {
  number: number;
  title: string;
  description: string | null;
  date: string | null;
  items: { kind: string; href: string; caption: string | null; taken_on: string | null }[];
}

export function readmeText(subjectName: string, madeOn: string, counts: { channels: number; files: number; missing: number }): string {
  const lines = [
    `Het archief van ${subjectName}`,
    "",
    `Gemaakt op ${madeOn}.`,
    `${counts.channels} kanalen, ${counts.files} bestanden.`,
    "",
    "Wat is dit?",
    "Dit is de volledige inhoud van het Recall-archief: elke foto, elke",
    "opname en elke beschrijving, als gewone bestanden.",
    "",
    "Hoe open ik het?",
    `Dubbelklik op "${PAGE_NAME}". Die opent in elke browser.`,
    "Er is geen internet nodig en geen abonnement. Niets in dit archief",
    "haalt iets op van een website — alles staat op deze schijf.",
    "",
    `U kunt de foto's ook gewoon in de map "${MEDIA_DIR}" bekijken.`,
    "Elke map is een kanaal, met het nummer dat op de kaartjes staat.",
    "De bestandsnamen zijn de onderschriften.",
    "",
    "Maak een kopie.",
    "Een USB-stick is één kopie. Zet deze map ook op een computer of",
    "een tweede schijf, zodat één kapotte stick niet het archief is.",
    "",
    "Recall — recall.family",
  ];
  if (counts.missing > 0) {
    lines.splice(
      5,
      0,
      `Let op: ${counts.missing} bestand(en) konden niet worden meegenomen.`,
      "Neem contact op met Recall als u die mist.",
      ""
    );
  }
  return lines.join("\n") + "\n";
}

/**
 * Appends one entry and waits for the archive to finish writing it.
 *
 * Without this the loop opens every photograph's storage response before
 * archiver has drained any of them: `append` queues and returns at once, so
 * three hundred files meant three hundred open HTTP bodies, each holding its
 * own read buffer. Waiting for the entry keeps exactly one file in flight,
 * which is what "stream it, do not build it in memory" actually costs.
 */
function appendAndWait(
  archive: archiver.Archiver,
  source: Parameters<archiver.Archiver["append"]>[0],
  options: archiver.EntryData & { store?: boolean }
): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = (err?: Error) => {
      archive.off("entry", onEntry);
      archive.off("error", onError);
      err ? reject(err) : resolve();
    };
    const onEntry = (entry: { name?: string }) => {
      if (entry?.name === options.name) done();
    };
    const onError = (err: Error) => done(err);
    archive.on("entry", onEntry);
    archive.on("error", onError);
    archive.append(source, options);
  });
}

/**
 * Streams the whole archive to `res` as a zip.
 *
 * Streamed rather than assembled: three hundred photographs is 200–400MB, and
 * an owner exporting two families at once must not be two of those in this
 * process's heap. Each media file is piped from storage straight into the
 * archive, one at a time, and `store: true` skips deflate on bytes that are
 * already compressed.
 */
export async function streamArchiveExport(
  res: Response,
  archiveId: string,
  now: Date
): Promise<void> {
  const { subjectName, contributorCount, channels } = await gatherArchive(archiveId);
  const root = safeName(`${ROOT_PREFIX} ${subjectName}`, ROOT_PREFIX);

  const archive = archiver("zip", { zlib: { level: 6 } });
  let failed = false;
  archive.on("error", (err: Error) => {
    failed = true;
    console.error("[export] archive error", err);
    res.destroy(err);
  });
  archive.on("warning", (err: Error) => console.warn("[export] warning", err));
  archive.pipe(res);

  const pageChannels: PageChannel[] = [];
  let fileCount = 0;
  let missing = 0;
  const usedFolders = new Set<string>();

  for (const channel of channels) {
    const folder = uniqueName(
      usedFolders,
      safeName(`${String(channel.number).padStart(2, "0")} - ${channel.title}`, `${channel.number}`)
    );
    const items: PageChannel["items"] = [];
    const usedFiles = new Set<string>();
    let index = 0;

    for (const item of channel.media) {
      index += 1;
      const opened = await openMedia(CHANNEL_MEDIA_BUCKET, item.storage_path);
      if (!opened) {
        // A file the bucket cannot produce is left out of BOTH deliverables,
        // so the page never shows a broken image in a family's only copy.
        missing += 1;
        continue;
      }
      const stem = `${String(index).padStart(2, "0")}${item.caption ? ` - ${item.caption}` : ""}`;
      const name = uniqueName(
        usedFiles,
        `${safeName(stem, String(index).padStart(2, "0"))}${extensionFor(item.storage_path, item.file_type)}`
      );
      await appendAndWait(archive, opened.stream, {
        name: `${root}/${MEDIA_DIR}/${folder}/${name}`,
        store: true,
      });
      items.push({
        kind: item.file_type,
        href: relativeHref(MEDIA_DIR, folder, name),
        caption: item.caption,
        taken_on: dutchStamp(item.taken_on),
      });
      fileCount += 1;
    }

    // A channel with nothing in it is still part of the archive: the number
    // is on a card in the house, and a family looking for it should find the
    // empty shelf rather than wonder whether the export dropped it.
    archive.append("", { name: `${root}/${MEDIA_DIR}/${folder}/` });
    pageChannels.push({
      number: channel.number,
      title: channel.title,
      description: channel.description,
      date: channel.date,
      items,
    });
  }

  const madeOn = now.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const madeIn = `GEMAAKT IN ${now
    .toLocaleDateString("nl-NL", { month: "long", year: "numeric" })
    .toUpperCase()}`;
  const template = await readFile(path.join(here, "..", "templates", "export", "begin-hier.html"), "utf8");
  const page = template
    .replace(/\{\{SUBJECT\}\}/g, escapeHtml(subjectName))
    .replace(/\{\{MADE_ON\}\}/g, escapeHtml(madeOn))
    .replace(
      /\{\{ARCHIVE_JSON\}\}/g,
      inlineJson({
        subject: subjectName,
        made_on: madeOn,
        made_in: madeIn,
        photo_count: fileCount,
        contributor_count: contributorCount,
        channels: pageChannels,
      })
    );

  archive.append(page, { name: `${root}/${PAGE_NAME}` });
  archive.append(
    readmeText(subjectName, madeOn, { channels: pageChannels.length, files: fileCount, missing }),
    { name: `${root}/${README_NAME}` }
  );

  if (!failed) await archive.finalize();
}
