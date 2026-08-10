import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";

/**
 * M104 — the ask bar's roots: read-only retrieval over one archive.
 *
 * One function assembles the searchable text of an archive — channel titles
 * and descriptions, photo captions, the family circle — each snippet
 * carrying its provenance, so a future answer can cite "from her photos and
 * descriptions". Factual questions (counts, dates, usage) are not answered
 * here: they belong to M103's structured streams, one source per fact.
 *
 * Hard rules, by construction:
 *
 * - **Read-only.** Nothing in this file writes. The ask path must never
 *   change her screen — no `screen_state`, no visits, no navigation.
 * - **Archive-scoped.** Every query names the family it means.
 * - **No contact details.** `email` and `contact_number` are never selected
 *   and never built into a snippet.
 * - **Voice notes are a declared gap.** The design promises answers "from
 *   voice notes", but there is no audio media type and no transcripts —
 *   `media_files.file_type` allows only image and video. The corpus says so
 *   rather than pretending; when transcription exists, transcripts join as
 *   one more snippet source below.
 */

export interface SearchSnippet {
  source: "channel" | "photo" | "person";
  text: string;
  matched_terms: string[];
  provenance:
    | {
        channel_id: string;
        channel_number: number;
        channel_title: string;
        media_id?: string;
        /*
          The matched photograph itself, as the stable backend media URL the
          channel routes already hand out (8b draws up to three matched
          thumbnails per channel). Same authenticated door as everywhere
          else — never a storage path.
        */
        media_url?: string;
      }
    | { person_id: string; name: string };
}

export interface SearchResult {
  query: string;
  results: SearchSnippet[];
  corpus: {
    channels: number;
    captioned_photos: number;
    people: number;
    voice_notes: { available: false; reason: string };
  };
}

/** Lowercased, accent-folded, so "église" answers "eglise". */
function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function terms(query: string): string[] {
  return [...new Set(fold(query).split(/[^\p{L}\p{N}]+/u).filter((t) => t.length >= 2))];
}

interface Candidate {
  snippet: SearchSnippet;
  folded: string;
}

const MAX_RESULTS = 20;

export async function searchArchive(archiveId: string, query: string): Promise<SearchResult> {
  const wanted = terms(query);

  const [channelsRes, mediaRes, peopleRes] = await Promise.all([
    supabase
      .from("channels")
      .select("id, number, title, description, date")
      .eq("archive_id", archiveId)
      .is("archived_at", null),
    supabase
      .from("media_files")
      .select("id, channel_id, caption, taken_on")
      .eq("archive_id", archiveId)
      .is("archived_at", null)
      .not("caption", "is", null),
    supabase
      .from("people")
      .select("id, name, relationship, description, birthday")
      .eq("archive_id", archiveId)
      .is("archived_at", null),
  ]);

  for (const [res, what] of [
    [channelsRes, "channels"],
    [mediaRes, "media"],
    [peopleRes, "people"],
  ] as const) {
    if (res.error) throw new Error(`search: ${what}: ${res.error.message}`);
  }

  const channels = (channelsRes.data ?? []) as {
    id: string;
    number: number;
    title: string;
    description: string | null;
    date: string | null;
  }[];
  const media = (mediaRes.data ?? []) as {
    id: string;
    channel_id: string;
    caption: string | null;
    taken_on: string | null;
  }[];
  const people = (peopleRes.data ?? []) as {
    id: string;
    name: string;
    relationship: string | null;
    description: string | null;
    birthday: string | null;
  }[];

  const channelById = new Map(channels.map((c) => [c.id, c]));

  // The corpus: every snippet built from named text fields and nothing else.
  const candidates: Candidate[] = [];

  for (const c of channels) {
    const text = [c.title, c.description, c.date].filter(Boolean).join(" — ");
    candidates.push({
      snippet: {
        source: "channel",
        text,
        matched_terms: [],
        provenance: { channel_id: c.id, channel_number: c.number, channel_title: c.title },
      },
      folded: fold(text),
    });
  }

  for (const m of media) {
    if (!m.caption?.trim()) continue;
    const channel = channelById.get(m.channel_id);
    if (!channel) continue; // an orphaned caption names nothing she can see
    const text = [m.caption, m.taken_on].filter(Boolean).join(" — ");
    candidates.push({
      snippet: {
        source: "photo",
        text,
        matched_terms: [],
        provenance: {
          channel_id: channel.id,
          channel_number: channel.number,
          channel_title: channel.title,
          media_id: m.id,
          media_url: `${env.publicUrl}/api/media/${m.id}/file`,
        },
      },
      folded: fold(text),
    });
  }

  for (const p of people) {
    const text = [p.name, p.relationship, p.description, p.birthday].filter(Boolean).join(" — ");
    candidates.push({
      snippet: {
        source: "person",
        text,
        matched_terms: [],
        provenance: { person_id: p.id, name: p.name },
      },
      folded: fold(text),
    });
  }

  // Rank: how many of the asked-for terms a snippet carries; everything with
  // at least one. Deterministic, explainable, and honest about "no match".
  const results = candidates
    .map((c) => {
      const matched = wanted.filter((t) => c.folded.includes(t));
      return { ...c.snippet, matched_terms: matched };
    })
    .filter((s) => s.matched_terms.length > 0)
    .sort((a, b) => b.matched_terms.length - a.matched_terms.length)
    .slice(0, MAX_RESULTS);

  return {
    query,
    results,
    corpus: {
      channels: channels.length,
      captioned_photos: media.filter((m) => !!m.caption?.trim()).length,
      people: people.length,
      voice_notes: {
        available: false,
        reason:
          "Voice notes are not captured yet: media_files allows only image and video, and no transcripts exist. Transcripts join the corpus as a snippet source when that decision is made.",
      },
    },
  };
}
