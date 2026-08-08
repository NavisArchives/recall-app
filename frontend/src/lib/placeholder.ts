/**
 * Design elements that are drawn but not yet fed.
 *
 * The owner's instruction: build the 20a frames completely, including the
 * parts whose data does not exist yet — but remember they are holders, and
 * raise a mission for each so the real source gets built.
 *
 * The danger with a placeholder is that it stops looking like one. A number
 * typed straight into a component is indistinguishable from a real number six
 * weeks later, which is how a dashboard comes to greet a family with a
 * confident fact nobody measured. So every one of them goes through here:
 *
 *   - `PLACEHOLDERS` is the register. One entry per unfed element, naming
 *     what it shows, why there is no source, and the mission that owes it.
 *   - `placeholderProps()` tags the rendered element `data-placeholder`, so
 *     the browser can be asked "what on this screen is not real yet?" and
 *     answer honestly.
 *
 * To find them all: `grep -rn "placeholderProps\|PLACEHOLDERS" frontend/src`,
 * or in a browser, `document.querySelectorAll("[data-placeholder]")`.
 */

export interface PlaceholderNote {
  /** What the element shows. */
  shows: string;
  /** Why there is no live value. */
  because: string;
  /** The mission that owes the real source. */
  owedBy: string;
}

export const PLACEHOLDERS: Record<string, PlaceholderNote> = {
  "archive.synced": {
    shows: "“synced 2 min ago” on the archive line",
    because: "nothing records when an archive last synchronised with the display",
    owedBy: "M103 · device stream",
  },
  "content.described": {
    shows: "DESCRIBED — the share of photographs carrying a caption",
    because: "every media row has a caption, but no endpoint aggregates them",
    owedBy: "M103 · content stream",
  },
  "content.weekPhotos": {
    shows: "THIS WEEK +N photographs",
    because: "the channels list carries no per-photograph dates",
    owedBy: "M103 · content stream",
  },
  "engagement.watchedToday": {
    shows: "“Nh NN watched today” and the ring",
    because: "channel_visits holds the durations; nothing sums them for a day",
    owedBy: "M103 · engagement stream",
  },
  "engagement.longestSit": {
    shows: "“Longest sit: NN min · Channel NN”",
    because: "same source as watched-today, not yet aggregated",
    owedBy: "M103 · engagement stream",
  },
  "screen.photoIndex": {
    shows: "“NOW SHOWING · PHOTO n OF m” and the dot strip",
    because: "screen state records the channel, not which photograph is up",
    owedBy: "M103 · subject stream",
  },
  "device.software": {
    shows: "the display's software version",
    because: "no version is reported by the installation",
    owedBy: "M103 · device stream",
  },
  "device.storage": {
    shows: "Storage & backup figures",
    because: "no storage or backup state is measured",
    owedBy: "M103 · device stream",
  },
  "ask.retrieval": {
    shows: "the ask bar and its mic on the Overview",
    because: "nothing answers a question about the archive yet",
    owedBy: "M104 · ask-bar archive search",
  },
  "insights.watchRhythm": {
    shows: "the Mon–Sun bars and “sits down after lunch, around 14:00”",
    because: "channel_visits holds start times; nothing buckets them by day or hour",
    owedBy: "M103 · engagement stream",
  },
  "insights.additions": {
    shows: "the by-month additions bars",
    because: "no endpoint returns photographs grouped by the month they arrived",
    owedBy: "M103 · content stream",
  },
  "insights.nudge": {
    shows: "this week's nudge, and “Make it a mission”",
    because: "nothing derives a pattern from the last four weeks",
    owedBy: "no mission yet — flagged in the M107 · 1g build report",
  },
  "cards.orderMore": {
    shows: "the “Order more cards” action on NFC Cards",
    because: "no ordering flow or supplier link exists yet",
    owedBy: "no mission yet — flagged in the M107 · 1e build report",
  },
};

/**
 * Spread onto the element that shows an unfed value.
 *
 * ```tsx
 * <span {...placeholderProps("content.described")}>71%</span>
 * ```
 */
export function placeholderProps(key: keyof typeof PLACEHOLDERS) {
  const note = PLACEHOLDERS[key];
  return {
    "data-placeholder": key,
    title: `Placeholder — ${note.because}. Owed by ${note.owedBy}.`,
  } as const;
}
