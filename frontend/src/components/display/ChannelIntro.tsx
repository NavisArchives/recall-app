import { px } from "@/lib/designSpace";
import type { Author } from "@/types";

/**
 * The words column every content channel shares — spec 24, §6.
 *
 * One ramp, one order, on the film screen, the album and the voice message:
 *
 *   **type · date** — one mono line, not two
 *   **title** — as the family authored it
 *   an optional **accent line** — the one amber thing on the screen
 *   **description**
 *   **who it is from**
 *
 * The order is the correction. This column used to run type → title → date →
 * text, with the date on its own line under the title, which reads as a
 * subtitle to the memory rather than as a fact about it. In the design the
 * date sits **next to the type** in the same small mono line — the two pieces
 * of filing information together, above the thing itself.
 *
 * Shared rather than copied because 24d, 24e and 24b are the same column with
 * different words. Two copies drift, and the drift shows up as one screen's
 * title being a size the other's is not.
 */

const CREAM = "#F2F1EE";
const MUTED = "rgba(242,241,238,.55)";
const BODY = "rgba(242,241,238,.72)";
const ACCENT_TEXT = "#E29A68";

/** `AUGUST 2024` — the month a memory belongs to, never the exact day. */
export function monthOf(date: string | null | undefined): string | null {
  if (!date) return null;
  const when = new Date(date);
  if (Number.isNaN(when.getTime())) return null;
  return when.toLocaleDateString("en-GB", { month: "long", year: "numeric" }).toUpperCase();
}

/** `A FILM · AUGUST 2024`, or just `A FILM` when nothing dates it. */
export function eyebrow(kind: string, date: string | null | undefined): string {
  const month = monthOf(date);
  return month ? `${kind} · ${month}` : kind;
}

export function ChannelIntro({
  eyebrow: eyebrowText,
  title,
  titleSize = 48,
  accent,
  description,
  author,
  chipTop,
}: {
  eyebrow: string;
  title: string;
  /** 48 on the film, 56 on the album — the spec's own two sizes. */
  titleSize?: number;
  /** The one amber line: the album's per-photograph date. */
  accent?: string | null;
  description?: string | null;
  author?: Author | null;
  /**
   * The chip's y **within the column**, straight from the spec.
   *
   * Not the frame's y minus the column's: the column is already positioned at
   * its own `top`, so subtracting again puts the chip 262px too high — which
   * on the film screen dropped it straight through the title and the
   * description and left a face floating over the words.
   */
  chipTop: number;
}) {
  return (
    <>
      <p
        className="font-mono uppercase"
        style={{ fontSize: px(12), letterSpacing: ".26em", color: MUTED }}
      >
        {eyebrowText}
      </p>

      {/* As the family wrote it — their language, their capitals. */}
      <h1
        style={{
          font: `700 ${px(titleSize)}/1.12 Roboto, sans-serif`,
          color: CREAM,
          marginTop: px(20),
        }}
      >
        {title}
      </h1>

      {/* Amber is spent on exactly one thing per screen: the thing that
          changes. On the album that is the date, which moves with the
          photograph — so it is never given to something that sits still. */}
      {accent && (
        <p
          className="italic"
          style={{
            font: `300 ${px(24)}/1.3 Roboto, sans-serif`,
            color: ACCENT_TEXT,
            marginTop: px(14),
          }}
        >
          {accent}
        </p>
      )}

      {description && (
        <p
          style={{
            font: `300 ${px(20)}/1.55 Roboto, sans-serif`,
            color: BODY,
            marginTop: px(18),
            maxWidth: "24ch",
            textWrap: "pretty",
          }}
        >
          {description}
        </p>
      )}

      {/*
        Pinned at the spec's y rather than following the text above it. A long
        description must not push the sender's face down the panel — the
        display never scrolls, so "further down" means "gone". And the person
        who made this is not a footnote to their own description.

        Name and how she knows them. Never an email, never a phone number:
        contact details reach an authenticated admin and nothing else.
      */}
      {author && (
        <div className="absolute flex items-center" style={{ top: px(chipTop), gap: px(16) }}>
          {author.profile_picture_url ? (
            <img
              src={author.profile_picture_url}
              alt={`Photo of ${author.name}`}
              className="flex-none rounded-full object-cover"
              style={{
                width: px(60),
                height: px(60),
                border: "1px solid rgba(242,241,238,.3)",
              }}
            />
          ) : (
            <span
              aria-hidden
              className="flex flex-none items-center justify-center rounded-full"
              style={{
                width: px(60),
                height: px(60),
                border: "1px solid rgba(242,241,238,.3)",
                background: "rgba(242,241,238,.06)",
                font: `300 ${px(22)}/1 Roboto, sans-serif`,
                color: CREAM,
              }}
            >
              {author.name.charAt(0)}
            </span>
          )}
          <span>
            <span className="block" style={{ font: `400 ${px(19)}/1.2 Roboto, sans-serif`, color: CREAM }}>
              {author.name}
            </span>
            {author.relationship && (
              <span
                className="block"
                style={{
                  font: `300 ${px(13)}/1.2 Roboto, sans-serif`,
                  color: MUTED,
                  marginTop: px(7),
                }}
              >
                {author.relationship}
              </span>
            )}
          </span>
        </div>
      )}
    </>
  );
}
