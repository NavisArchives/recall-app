import { CreditCard, ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { Channel } from "@/types";

/**
 * A channel as the 20a shelf draws it: the photograph fills the tile, and
 * everything else sits on top of it.
 *
 * The scrim is what makes that safe. A title laid straight onto a photograph
 * is legible until somebody uploads a bright one, so the gradient is part of
 * the tile rather than a nicety — the same reasoning as the display's own
 * scrim.
 */
export function ChannelTile({
  channel,
  live = false,
  linked = false,
  to,
}: {
  channel: Channel;
  /** On the family's screen right now — the one badge that outranks the rest. */
  live?: boolean;
  /*
    Whether a card opens this channel. It comes from the caller because the
    link lives on the *card* — a channel does not know what points at it, and
    inventing a field on it here would put the same fact in two places.
  */
  linked?: boolean;
  to: string;
}) {
  const count = channel.photo_count ?? channel.media_count ?? 0;

  return (
    <Link
      to={to}
      className="pressable relative block overflow-hidden rounded-[26px]"
      style={{ border: "1px solid rgba(255,255,255,.09)" }}
    >
      {channel.cover_url ? (
        <img src={channel.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-white/[0.03]">
          <ImageIcon className="h-7 w-7" style={{ color: "rgba(242,241,238,.28)" }} aria-hidden />
        </span>
      )}

      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(11,11,12,.85), rgba(11,11,12,.2) 48%, transparent 68%)",
        }}
      />

      <span className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
        <span
          className="rounded-[9px] px-2.5 py-[7px] font-mono text-[12px] font-medium leading-none"
          style={{
            background: "rgba(11,11,12,.55)",
            backdropFilter: "blur(6px)",
            color: "rgba(242,241,238,.9)",
          }}
        >
          {String(channel.number).padStart(2, "0")}
        </span>

        {/*
          The NFC state is a ring, and its border says which state: solid when
          a card opens this channel, dashed when none does. A colour alone
          would not survive somebody printing the page, or a photograph that
          happens to be amber.
        */}
        <span
          aria-label={linked ? "A card opens this channel" : "No card linked"}
          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full"
          style={{
            border: linked
              ? "1.5px solid rgba(242,241,238,.75)"
              : "1.5px dashed rgba(242,241,238,.5)",
            background: "rgba(11,11,12,.35)",
          }}
        >
          <CreditCard size={13} strokeWidth={1.7} style={{ color: "rgba(242,241,238,.8)" }} aria-hidden />
        </span>
      </span>

      {live && (
        <span
          className="absolute left-5 top-[62px] inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 font-mono text-[10px] tracking-[0.16em]"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          <span className="h-[6px] w-[6px] rounded-full" style={{ background: "#fff" }} />
          LIVE · ON SCREEN
        </span>
      )}

      <span className="absolute inset-x-5 bottom-[18px] block">
        <span
          className="block text-[21px] font-semibold leading-[1.15]"
          style={{ color: "var(--cream)", letterSpacing: "-.01em" }}
        >
          {channel.title}
        </span>
        <span
          className="mt-1.5 block text-[12px] leading-[1.4]"
          style={{ color: "rgba(242,241,238,.75)" }}
        >
          {channel.content_type} · {count} {count === 1 ? "photograph" : "photographs"} ·{" "}
          <span style={{ color: linked ? "rgba(242,241,238,.75)" : "var(--accent-soft)" }}>
            {linked ? "card linked" : "no card yet"}
          </span>
        </span>
      </span>
    </Link>
  );
}
