import { useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

/**
 * The one frame every profile selector is drawn in (owner-directed, frame 2a).
 *
 * Both roads to the chooser — the living-room device and a member's own
 * phone — render through this, so they are the same screen: the wordmark and
 * a circled back-arrow at the head, the family's screen status in the right
 * corner (never a clock), the question, the body, and one foot carrying the
 * sign-out. What differs between the two is only what each is *allowed* to
 * show (her card lives on her device alone), never the design.
 */

/** The 20a ground, brought along because the chooser renders outside the layout. */
export const GROUND = {
  background: "#0B0B0C",
  backgroundImage:
    "radial-gradient(900px 520px at 88% -12%, rgba(200,121,65,.16), transparent 62%), radial-gradient(760px 460px at 4% 112%, rgba(200,121,65,.09), transparent 60%)",
} as const;

/** The way back — an arrow in a soft grey disc (owner-directed), never a word. */
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/[0.06]"
      style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.14)" }}
    >
      <ArrowLeft size={18} strokeWidth={1.9} style={{ color: "rgba(242,241,238,.8)" }} />
    </button>
  );
}

/**
 * The family's screen, stated once in the corner — its status, not the hour.
 *
 * `current_channel_number` carries three answers, not two: a number (playing
 * that channel), `null` (known to be quiet), or `undefined` (this caller
 * cannot see what is playing — the name alone, no invented status). The
 * device knows; a remote phone knows only the name (M146), and must not
 * claim "quiet" for a screen it cannot read.
 */
export function ScreenPill({
  screen,
}: {
  screen?: { display_name: string | null; current_channel_number?: number | null } | null;
}) {
  if (!screen) return null;
  const name = screen.display_name?.trim() || "The family screen";
  const known = screen.current_channel_number !== undefined;
  const playing = known && screen.current_channel_number !== null;
  return (
    <div
      className="flex items-center gap-2.5 rounded-full px-4 py-2.5"
      style={{ border: "1px solid rgba(255,255,255,.13)" }}
    >
      <span
        className="h-[7px] w-[7px] rounded-full"
        style={{ background: playing ? "#57B26B" : "rgba(242,241,238,.35)" }}
      />
      <span className="text-[12px]" style={{ color: "rgba(242,241,238,.75)" }}>
        {name}
        {!known
          ? ""
          : playing
            ? ` · playing CH ${String(screen.current_channel_number).padStart(2, "0")}`
            : " · quiet right now"}
      </span>
    </div>
  );
}

export function ChooserShell({
  title,
  subtitle,
  onBack,
  screen,
  onSignOut,
  footNote,
  children,
}: {
  title: string;
  subtitle: ReactNode;
  onBack?: () => void;
  screen?: { display_name: string | null; current_channel_number?: number | null } | null;
  onSignOut?: () => void;
  /** The quiet line under the foot — "Recall is invitation-only", etc. */
  footNote?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col overflow-hidden px-8 pb-6 pt-6 md:px-10" style={GROUND}>
      {/* head: wordmark + circled back on the left, the screen's status right */}
      <div className="flex flex-none items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div
            className="flex items-baseline gap-2.5 rounded-full px-5 py-[11px]"
            style={{ border: "1px solid rgba(255,255,255,.13)" }}
          >
            <span className="text-[16px] font-medium" style={{ color: "var(--cream, #F2F1EE)" }}>
              Recall
            </span>
            <span className="text-[11px] font-light italic" style={{ color: "rgba(242,241,238,.6)" }}>
              A living archive
            </span>
          </div>
          {onBack && <BackButton onClick={onBack} />}
        </div>
        <ScreenPill screen={screen} />
      </div>

      {/* the question and the profiles */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <p
          className="text-[44px] font-light"
          style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em", lineHeight: 1.05 }}
        >
          {title}
        </p>
        <p className="mt-3.5 text-center text-[13px]" style={{ color: "rgba(242,241,238,.6)" }}>
          {subtitle}
        </p>

        <div className="mt-11 flex w-full items-stretch justify-center">{children}</div>
      </div>

      {/* one foot: the sign-out, and the note beneath it */}
      <div className="flex flex-none flex-col items-center gap-2 pb-1">
        {/*
          The sign-out is a bubble, like every other standing control on this
          screen — the wordmark, the back circle, the screen pill (owner).
          As a bare line of mono text it was the one thing here that did not
          look pressable, which is a strange shape for the most consequential
          control on the page.

          Grey rather than the accent: it is a way out, not the thing to do.
          The consequence stays in the label, because this hands the machine
          back and only the family password returns it — a bubble reading
          just "Log out" would be a smaller promise than the act.
        */}
        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-full px-5 py-[9px] font-mono text-[11px] tracking-[0.14em] transition-colors hover:bg-white/[.07]"
            style={{
              background: "rgba(255,255,255,.05)",
              border: "1px solid rgba(255,255,255,.13)",
              color: "rgba(242,241,238,.6)",
            }}
          >
            LOG OUT — THE FAMILY PASSWORD SIGNS THIS DEVICE BACK IN
          </button>
        )}
        {footNote && (
          <p className="text-[12px]" style={{ color: "rgba(242,241,238,.4)" }}>
            {footNote}
          </p>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────── the cards ─────────────────────────────── */

const TILE_CHIP = "rounded-full px-2.5 py-[5px] font-mono text-[9px] leading-none tracking-[0.08em]";

/**
 * A face, framed the way the whole product frames faces. Initials are the
 * honest fallback for a profile with no picture — and for one whose picture
 * fails to load, since a broken-image glyph on a sign-in screen is worse
 * than the letter it replaces.
 */
function CardFace({
  name,
  photoUrl,
  size,
  adminRing,
}: {
  name: string;
  photoUrl: string | null;
  size: number;
  adminRing?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const ring = adminRing ? { boxShadow: "0 0 0 4px var(--accent-tint)" } : {};
  if (photoUrl && !failed) {
    return (
      <img
        src={photoUrl}
        alt=""
        onError={() => setFailed(true)}
        style={{ width: size, height: size, ...ring }}
        className="flex-none rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size / 3, ...ring }}
      className="flex flex-none items-center justify-center rounded-full bg-white/10 font-medium"
    >
      {name.charAt(0)}
    </span>
  );
}

export interface ChooserPerson {
  id: string;
  name: string;
  relationship: string | null;
  role: "admin" | "co_author";
  photoUrl: string | null;
  locked: boolean;
  /** Invited but not set up yet (M67) — a real state with a real next step. */
  pending: boolean;
  isYou: boolean;
}

/**
 * The subject's hand-back card — her screen, returned to her (M29). Larger
 * and warm-bordered, sitting left of the divider. Only ever rendered where
 * her face is allowed: the trusted device, never a remote phone.
 */
export function SubjectCard({
  name,
  photoUrl,
  held,
  onHold,
  onPick,
}: {
  name: string;
  photoUrl: string | null;
  held: boolean;
  onHold: () => void;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      onMouseEnter={onHold}
      onFocus={onHold}
      aria-label={`${name} — her main screen, opens with one touch`}
      /* Wider than the profile tiles by design, and wider again at the
         owner's ask: this card is the whole left column, and its sentence
         ("Back to her channels, just as she left them.") was wrapping to
         three lines inside 236px. */
      className="flex w-[300px] flex-none flex-col items-center justify-center gap-4 rounded-[26px] px-7 py-9"
      style={{
        background: "rgba(200,121,65,.06)",
        border: held ? "1.5px solid rgba(200,121,65,.7)" : "1.5px solid rgba(200,121,65,.38)",
      }}
    >
      <CardFace name={name} photoUrl={photoUrl} size={104} />
      <span className="flex flex-col items-center gap-[5px] text-center">
        <span
          className="text-[20px] font-semibold leading-[1.15]"
          style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
        >
          {name}
        </span>
        <span className="text-[11px]" style={{ color: "rgba(242,241,238,.6)" }}>
          Her main screen
        </span>
      </span>
      <span className={TILE_CHIP} style={{ background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }}>
        MAIN SCREEN
      </span>
      <span className="max-w-[220px] text-center text-[11px] leading-[1.5]" style={{ color: "rgba(242,241,238,.45)" }}>
        Back to her channels, just as she left them.
      </span>
    </button>
  );
}

/** A family member's card — the grid unit, identical on every route. */
export function ProfileTile({
  person,
  held,
  onHold,
  onPick,
}: {
  person: ChooserPerson;
  held: boolean;
  onHold: () => void;
  onPick: () => void;
}) {
  const chip = person.locked
    ? "LOCKED"
    : person.pending
      ? "INVITED"
      : person.role === "admin"
        ? "ADMIN"
        : "CONTRIBUTOR";
  return (
    <button
      type="button"
      disabled={person.locked}
      onClick={onPick}
      onMouseEnter={onHold}
      onFocus={onHold}
      aria-label={
        person.pending
          ? `${person.name} — invited, not joined yet`
          : `${person.name}${person.relationship ? ` — ${person.relationship}` : ""}`
      }
      className="flex w-[212px] flex-none flex-col items-center gap-3 rounded-[26px] px-5 py-6 disabled:opacity-40"
      style={{
        background: "rgba(255,255,255,.045)",
        border: held ? "1.5px solid rgba(200,121,65,.65)" : "1px solid rgba(255,255,255,.09)",
      }}
    >
      <CardFace name={person.name} photoUrl={person.photoUrl} size={84} adminRing={person.role === "admin"} />
      <span className="flex flex-col items-center gap-[5px] text-center">
        <span
          className="text-[17px] font-semibold leading-[1.2]"
          style={{ color: "var(--cream, #F2F1EE)", letterSpacing: "-.01em" }}
        >
          {person.name}
        </span>
        <span className="text-[11px]" style={{ color: "rgba(242,241,238,.6)" }}>
          {person.relationship ?? (person.role === "admin" ? "Administrator" : "Co-author")}
        </span>
      </span>
      <span
        className={TILE_CHIP}
        style={
          person.locked || person.pending
            ? { border: "1px solid rgba(255,255,255,.16)", color: "var(--fg-faint)" }
            : person.role === "admin"
              ? { background: "rgba(200,121,65,.16)", color: "var(--accent-soft)" }
              : { background: "rgba(255,255,255,.08)", color: "rgba(242,241,238,.85)" }
        }
      >
        {chip}
      </span>
      {person.isYou && (
        <span className="font-mono text-[9px] tracking-[0.2em]" style={{ color: "var(--accent)" }}>
          YOU
        </span>
      )}
    </button>
  );
}

/** The dashed door for the invited-but-not-set-up — the same tile everywhere. */
export function FirstTimeTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-[212px] flex-none flex-col items-center justify-center gap-3 rounded-[26px] px-5 py-6"
      style={{ border: "1px dashed rgba(255,255,255,.22)" }}
    >
      <span
        className="flex h-[84px] w-[84px] items-center justify-center rounded-full text-[30px] font-light"
        style={{ border: "1px dashed rgba(255,255,255,.3)", color: "rgba(242,241,238,.6)" }}
      >
        +
      </span>
      <span className="text-center">
        <span className="block text-[15px] font-medium" style={{ color: "rgba(242,241,238,.85)" }}>
          First time here?
        </span>
        <span className="mt-[5px] block text-[11px] leading-[1.4]" style={{ color: "rgba(242,241,238,.55)" }}>
          Find your name +<br />enter your code.
        </span>
      </span>
    </button>
  );
}
