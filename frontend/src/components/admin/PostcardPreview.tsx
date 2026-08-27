import type { NfcCard } from "@/hooks/useAdminData";

/**
 * The card itself — front and back, at print proportion (design 18d).
 *
 * This is the object the whole flow exists for, so it is drawn as an object
 * rather than as an interface. It wears the printed identity, not the
 * workspace's tokens: aged stock, Archivo for the number, Cormorant Garamond
 * italic for the title, and the vermillion that belongs to Recall. A card
 * that changed colour with dark mode would be lying about what arrives
 * through the door.
 *
 * The pair is the chosen one — front 22a (the mat: photograph high, number
 * and title beneath it) and back 23a (the bookplate: a stamp, a rule, and the
 * one sentence the channel already knows).
 *
 * Every line is PULLED, never typed. The number, title and description come
 * from the channel; the two names from people. That is the brief's rule —
 * the channel is the source of truth — so correcting a channel's title
 * corrects every card that opens it, including ones already posted.
 *
 * No QR code, no instructions, no medical language: 18d is explicit, and the
 * reason is that this lands in a living room rather than a waiting room.
 */

const STOCK = "#EFE8D6";
const INK = "#14130F";
const VERMILLION = "#C13B22";
const STAMP = "#A93429";

/** The printer's proportion; everything else is a fraction of it. */
const W = 620;
const H = 440;

const shell = (scale: number) => ({
  width: W * scale,
  height: H * scale,
  borderRadius: 8 * scale,
  background: STOCK,
  boxShadow: `0 ${12 * scale}px ${36 * scale}px rgba(0,0,0,.22), inset 0 0 ${60 * scale}px rgba(120,100,60,.09)`,
  boxSizing: "border-box" as const,
  position: "relative" as const,
  flex: "none" as const,
  overflow: "hidden" as const,
});

/** 22a — the mat: the photograph sits high, the number and title beneath. */
export function PostcardFront({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  const n = card.channel?.number;
  const number = typeof n === "number" ? String(n).padStart(2, "0") : "--";
  const photo = card.photo?.url ?? null;

  return (
    <div style={shell(scale)}>
      <div
        style={{
          position: "absolute",
          left: 34 * scale,
          top: 34 * scale,
          width: 446 * scale,
          height: 317 * scale,
          overflow: "hidden",
          background: "rgba(20,19,15,.06)",
        }}
      >
        {photo ? (
          <img src={photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          /* A card with no photograph yet is not an error and does not pretend
             to be one — 18c is where one is chosen. */
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ font: `400 ${12 * scale}px/1 Archivo, sans-serif`, color: "rgba(20,19,15,.4)" }}
            data-placeholder="postcard-front-photo"
          >
            No photograph chosen yet
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: 34 * scale, top: 368 * scale }}>
        <span style={{ font: `700 ${46 * scale}px/1 Archivo, sans-serif`, color: INK, letterSpacing: "-.01em" }}>
          {number}
        </span>
        <p
          style={{
            font: `400 ${14 * scale}px/1 'Roboto Mono', monospace`,
            letterSpacing: ".24em",
            color: "rgba(20,19,15,0.75)",
            marginTop: 10 * scale,
            textTransform: "uppercase",
          }}
        >
          {card.channel?.title ?? "—"}
        </p>
      </div>
    </div>
  );
}

/** 23a — the bookplate: who it is from, what it opens, and a stamp. */
export function PostcardBack({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  const sender = card.sender?.name ?? null;

  return (
    <div style={shell(scale)}>
      <div style={{ position: "absolute", left: 34 * scale, top: 34 * scale, width: "44%" }}>
        {sender && (
          <span
            style={{
              display: "inline-block",
              padding: `${6 * scale}px ${16 * scale}px`,
              background: STAMP,
              borderRadius: 999,
              font: `400 ${8.5 * scale}px/1 'Roboto Mono', monospace`,
              letterSpacing: ".24em",
              color: STOCK,
              textTransform: "uppercase",
            }}
          >
            Card from {sender}
          </span>
        )}

        <p
          style={{
            font: `600 ${42 * scale}px/1.1 'Cormorant Garamond', serif`,
            fontStyle: "italic",
            color: VERMILLION,
            marginTop: 16 * scale,
          }}
        >
          {card.channel?.title ?? "—"}
        </p>

        {card.channel?.description && (
          <p
            style={{
              font: `400 ${12.5 * scale}px/1.65 Roboto, sans-serif`,
              color: "rgba(20,19,15,0.65)",
              marginTop: 14 * scale,
            }}
          >
            {card.channel.description}
          </p>
        )}

        <p
          style={{
            font: `500 ${20 * scale}px/1.2 'Cormorant Garamond', serif`,
            fontStyle: "italic",
            color: "rgba(20,19,15,0.85)",
            marginTop: 18 * scale,
          }}
        >
          From {sender ?? "—"}
        </p>
        <p
          style={{
            font: `400 ${8.5 * scale}px/1 'Roboto Mono', monospace`,
            letterSpacing: ".24em",
            color: "rgba(20,19,15,0.55)",
            marginTop: 8 * scale,
            textTransform: "uppercase",
          }}
        >
          For {card.recipient?.name ?? "—"}
        </p>
      </div>

      {/* The rule that splits the bookplate from the stamp — dotted, because a
          solid line would cut the card in two. */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: "57%",
          top: 38 * scale,
          bottom: 38 * scale,
          width: 1,
          backgroundImage: "linear-gradient(rgba(20,19,15,0.25) 55%, transparent 55%)",
          backgroundSize: `1px ${8 * scale}px`,
        }}
      />

      {/* The stamp, perforated on both edges — the detail that makes it post. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          right: 52 * scale,
          top: 44 * scale,
          width: 88 * scale,
          height: 106 * scale,
          background: STAMP,
          transform: "rotate(-5deg)",
          boxShadow: `0 ${3 * scale}px ${10 * scale}px rgba(0,0,0,.16)`,
        }}
      >
        {(["left", "right"] as const).map((side) => (
          <span
            key={side}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              [side]: -4.5 * scale,
              width: 9 * scale,
              backgroundImage: `radial-gradient(circle ${3.2 * scale}px at center, ${STOCK} ${3 * scale}px, transparent ${3.4 * scale}px)`,
              backgroundSize: `${9 * scale}px ${9 * scale}px`,
            }}
          />
        ))}
        <span
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            font: `600 ${11 * scale}px/1 Archivo, sans-serif`,
            letterSpacing: ".18em",
            color: STOCK,
          }}
        >
          RECALL
        </span>
      </div>
    </div>
  );
}

/** Both faces, as 18d lays them out on the ivory board. */
export function PostcardPreview({ card, scale = 1 }: { card: NfcCard; scale?: number }) {
  return (
    <div
      className="flex flex-wrap items-center justify-center"
      style={{ gap: 36 * scale, background: "#F4F1EA", borderRadius: 20 * scale, padding: 40 * scale }}
    >
      <PostcardFront card={card} scale={scale} />
      <PostcardBack card={card} scale={scale} />
    </div>
  );
}
