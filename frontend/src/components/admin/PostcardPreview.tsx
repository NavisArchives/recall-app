import type { NfcCard } from "@/hooks/useAdminData";

/**
 * The card itself — front and back, at print proportion (design 18d).
 *
 * This is the object the whole flow exists for, so it is drawn as an object
 * rather than as an interface. It wears the printed identity (§17a): ivory,
 * Archivo, and the vermillion dot — not the workspace's tokens, which follow
 * a theme this piece of card will never be in. A card that changed colour
 * with dark mode would be lying about what arrives through the door.
 *
 * Every line is PULLED, never typed. The number, title and description come
 * from the channel; the two names come from people. That is the brief's rule
 * — the channel is the source of truth — and it means correcting a channel's
 * title corrects every card that opens it, including ones already made.
 *
 * No QR code, no instructions, no medical language: 18d is explicit, and the
 * reason is that this lands in a living room, not a waiting room.
 */

const IVORY = "#F4F1EA";
const INK = "#14130F";
const VERMILLION = "#C13B22";

/** A6 landscape, the proportion the printer receives. */
const W = 470;
const H = 334;

function Wordmark({ light }: { light?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-[3px]">
      <span
        style={{
          font: "600 12.5px/1 Archivo, sans-serif",
          color: light ? "rgba(244,241,234,.95)" : INK,
          letterSpacing: ".06em",
          marginRight: "-.06em",
        }}
      >
        RECALL
      </span>
      <span
        style={{ width: 2.2, height: 2.2, borderRadius: "50%", background: VERMILLION }}
        aria-hidden
      />
    </span>
  );
}

export function PostcardFront({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  const photo = card.photo?.url ?? null;

  return (
    <div
      style={{
        width: W * scale,
        height: H * scale,
        borderRadius: 10 * scale,
        overflow: "hidden",
        position: "relative",
        background: "#22201d",
        boxShadow: "0 12px 36px rgba(0,0,0,.3)",
        flex: "none",
      }}
    >
      {photo ? (
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        /*
          A card with no photograph yet is not an error and does not pretend
          to be one: 18c is where a photograph is chosen, and until then the
          front is simply the dark stock it is printed on.
        */
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ color: "rgba(244,241,234,.35)", font: `400 ${12 * scale}px/1 Archivo, sans-serif` }}
          data-placeholder="postcard-front-photo"
        >
          No photograph chosen yet
        </div>
      )}
      <div style={{ position: "absolute", left: 18 * scale, bottom: 16 * scale }}>
        <Wordmark light />
      </div>
    </div>
  );
}

export function PostcardBack({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  const n = card.channel?.number;
  const number = typeof n === "number" ? String(n).padStart(2, "0") : "--";
  const sender = card.sender;
  const from = sender
    ? [sender.name, sender.relationship?.toLowerCase()].filter(Boolean).join(", ")
    : null;

  return (
    <div
      style={{
        width: W * scale,
        height: H * scale,
        borderRadius: 10 * scale,
        background: IVORY,
        boxShadow: "0 12px 36px rgba(0,0,0,.3)",
        boxSizing: "border-box",
        padding: 26 * scale,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        flex: "none",
      }}
    >
      {/* The number, with the dot as its full stop — the identity in one mark. */}
      <div className="flex items-end" style={{ gap: 6 * scale }}>
        <span style={{ font: `600 ${84 * scale}px/0.9 Archivo, sans-serif`, color: INK, letterSpacing: "-.01em" }}>
          {number}
        </span>
        <span
          style={{ width: 15 * scale, height: 15 * scale, borderRadius: "50%", background: VERMILLION, marginBottom: 6 * scale }}
          aria-hidden
        />
      </div>

      <p
        style={{
          font: `500 ${9.5 * scale}px/1 Archivo, sans-serif`,
          letterSpacing: ".14em",
          color: "rgba(20,19,15,.55)",
          marginTop: 14 * scale,
        }}
      >
        VISIT CHANNEL {number} TO SEE
      </p>

      <p style={{ font: `600 ${19 * scale}px/1.2 Archivo, sans-serif`, color: INK, marginTop: 8 * scale }}>
        {card.channel?.title ?? "—"}
      </p>

      {card.channel?.description && (
        <p
          style={{
            font: `400 ${11.5 * scale}px/1.5 Archivo, sans-serif`,
            color: "rgba(20,19,15,.62)",
            marginTop: 6 * scale,
            maxWidth: 320 * scale,
          }}
        >
          {card.channel.description}
        </p>
      )}

      <div style={{ marginTop: "auto", paddingTop: 14 * scale }}>
        {from && (
          <p style={{ font: `400 ${11 * scale}px/1.4 Archivo, sans-serif`, color: "rgba(20,19,15,.7)" }}>
            From {from}
          </p>
        )}
        {card.recipient?.name && (
          <p style={{ font: `400 ${11 * scale}px/1.4 Archivo, sans-serif`, color: "rgba(20,19,15,.7)" }}>
            To {card.recipient.name}
          </p>
        )}
      </div>
    </div>
  );
}

/** Both faces, as 18d lays them out. */
export function PostcardPreview({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  return (
    <div
      className="flex flex-wrap items-center justify-center"
      style={{ gap: 36 * scale, background: IVORY, borderRadius: 20 * scale, padding: 40 * scale }}
    >
      <PostcardFront card={card} scale={scale} />
      <PostcardBack card={card} scale={scale} />
    </div>
  );
}
