import { useState } from "react";
import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";

export type DisplayMode = "home" | "album" | "guide" | "voice" | "overview";

const ALBUM_PHOTOS = [
  {
    src: "/site/sicily.jpg",
    title: "Summer in Sicily",
    caption: "Afternoon by the water in Sicily — colourful boats lined up along the beach.",
    meta: "AUGUST 1994 · ADDED BY ANDY",
  },
  {
    src: "/site/christine-window.jpg",
    title: "Morning light at home",
    caption: "Standing by the white curtains before breakfast.",
    meta: "SPRING 2024 · ADDED BY GÉRALDINE",
  },
  {
    src: "/site/geraldine-8.jpg",
    title: "Sunday on the terrace",
    caption: "A quiet afternoon together after lunch.",
    meta: "JULY 2024 · ADDED BY ANDY",
  },
];

const GUIDE_STEPS = [
  {
    step: 1,
    title: "Grandma's lemon cake",
    text: "Warm the oven to 180°C and butter the round tin on the counter.",
    src: "/site/christine-window.jpg",
  },
  {
    step: 2,
    title: "Grandma's lemon cake",
    text: "Whisk three eggs with sugar and grated lemon zest until pale and light.",
    src: "/site/geraldine-7.jpg",
  },
  {
    step: 3,
    title: "Grandma's lemon cake",
    text: "Fold in the flour slowly, pour into the tin, and bake for thirty-five minutes.",
    src: "/site/geraldine-11.jpg",
  },
];

const OVERVIEW_CHANNELS = [
  { num: "01", title: "Family Sundays", type: "album", src: "/site/geraldine-8.jpg" },
  { num: "03", title: "Summer in Sicily", type: "album", src: "/site/sicily.jpg", active: true },
  { num: "07", title: "Lemon cake recipe", type: "step by step", src: "/site/christine-window.jpg" },
  { num: "11", title: "Voice from Géraldine", type: "voice message", src: "/site/geraldine-11.jpg" },
];

const WAVE_HEIGHTS = [34, 62, 48, 86, 70, 96, 58, 82, 44, 92, 68, 52, 76, 40, 64, 88, 50, 72];

/**
 * Faithful 16:9 living-room presentation of Recall's real person-facing screen:
 * - 98 Home (calm greeting + card/number cues)
 * - 03 Photo album (ambient blurred backdrop + crisp framed photograph + caption)
 * - 07 Recipe / step-by-step guide (single calm instruction per step)
 * - 11 Voice message (warm animated waveform + familiar face + transcript)
 * - 00 Every channel (centered vertical card shelf with warm amber focus ring)
 */
export function RealDisplayFrame({
  mode,
  interactive = true,
  compact = false,
}: {
  mode: DisplayMode;
  interactive?: boolean;
  compact?: boolean;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  const activePhoto = ALBUM_PHOTOS[photoIdx] ?? ALBUM_PHOTOS[0];
  const activeStep = GUIDE_STEPS[stepIdx] ?? GUIDE_STEPS[0];

  const channelNumber =
    mode === "home"
      ? "98"
      : mode === "album"
        ? "03"
        : mode === "guide"
          ? "07"
          : mode === "voice"
            ? "11"
            : "00";

  const backdropSrc =
    mode === "album"
      ? activePhoto.src
      : mode === "guide"
        ? activeStep.src
        : mode === "voice"
          ? "/site/geraldine-11.jpg"
          : mode === "home"
            ? "/site/sicily.jpg"
            : null;

  const statusHint =
    mode === "album"
      ? `PHOTO ${photoIdx + 1} OF ${ALBUM_PHOTOS.length}`
      : mode === "guide"
        ? `STEP ${stepIdx + 1} OF ${GUIDE_STEPS.length}`
        : mode === "voice"
          ? "PLAYING · 0:42"
          : mode === "overview"
            ? "ARROWS TO BROWSE · OK TO OPEN"
            : null;

  return (
    <div
      className="relative w-full select-none overflow-hidden rounded-[20px] text-white"
      style={{
        aspectRatio: "16 / 9",
        background: "#0d0c0b",
        fontFamily: "Roboto, -apple-system, BlinkMacSystemFont, sans-serif",
        border: "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow: "0 36px 96px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
      }}
    >
      {/* Living-room ambient backdrop */}
      {backdropSrc ? (
        <img
          src={backdropSrc}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          style={{
            filter: "blur(38px) saturate(1.22) brightness(0.38)",
            transform: "scale(1.18)",
          }}
        />
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 55% at 50% 48%, rgba(200, 121, 65, 0.16) 0%, rgba(13, 12, 11, 0.98) 100%)",
          }}
        />
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,9,8,0.44) 0%, rgba(10,9,8,0.18) 48%, rgba(10,9,8,0.72) 100%)",
        }}
      />

      {/* Fixed 16:9 viewport layout matching Header.tsx + Display screens */}
      <div className="relative z-10 flex h-full flex-col justify-between p-[3.4%]">
        {/* Top Display Header */}
        <div className="grid grid-cols-3 items-start">
          <div>
            <div
              className="font-mono uppercase"
              style={{
                fontSize: compact ? "clamp(7px, 0.75vw, 9.5px)" : "clamp(7px, 0.85vw, 10.5px)",
                letterSpacing: "0.18em",
                color: "rgba(242,241,238,0.52)",
              }}
            >
              CHANNEL
            </div>
            <div
              className="font-black italic leading-none"
              style={{
                fontSize: compact ? "clamp(18px, 2.4vw, 34px)" : "clamp(20px, 3.2vw, 44px)",
                letterSpacing: "-0.03em",
                color: "#f2f1ee",
              }}
            >
              {channelNumber}
            </div>
          </div>

          <div className="text-center">
            <div
              className="font-mono font-medium leading-none"
              style={{
                fontSize: compact ? "clamp(12px, 1.55vw, 22px)" : "clamp(14px, 2vw, 27px)",
                letterSpacing: "-0.02em",
                color: "#f2f1ee",
              }}
            >
              19 : 42
            </div>
            <div
              className="mt-0.5"
              style={{
                fontSize: compact ? "clamp(7.5px, 0.75vw, 10.5px)" : "clamp(8px, 0.9vw, 12px)",
                color: "rgba(242,241,238,0.58)",
              }}
            >
              Sunday 15 November
            </div>
          </div>

          <div className="text-right font-mono leading-[1.5]">
            {statusHint ? (
              <span
                style={{
                  fontSize: compact ? "clamp(6.5px, 0.7vw, 9.5px)" : "clamp(7px, 0.8vw, 10.5px)",
                  letterSpacing: "0.12em",
                  color: "#e29a68",
                }}
              >
                {statusHint}
              </span>
            ) : (
              <div
                style={{
                  fontSize: compact ? "clamp(6.5px, 0.7vw, 9.5px)" : "clamp(7px, 0.82vw, 10.5px)",
                  letterSpacing: "0.08em",
                  color: "rgba(242,241,238,0.5)",
                }}
              >
                <div>00 — every channel</div>
                <div>10 — family</div>
              </div>
            )}
          </div>
        </div>

        {/* Center Stage — keyed by mode so transitions glide cleanly */}
        <div
          key={mode}
          className="pub-channel-enter flex min-h-0 flex-1 flex-col items-center justify-center py-[1.5%]"
        >
          {mode === "home" && (
            <div className="flex w-full max-w-[82%] flex-col items-center text-center">
              <div
                className="font-mono uppercase"
                style={{
                  fontSize: compact ? "clamp(7px, 0.7vw, 9.5px)" : "clamp(7.5px, 0.82vw, 11px)",
                  letterSpacing: "0.34em",
                  color: "rgba(242,241,238,0.52)",
                }}
              >
                WELCOME TO RECALL
              </div>
              <div
                className="mt-[1.4%] font-light tracking-[-0.02em] text-[#f2f1ee]"
                style={{
                  fontSize: compact ? "clamp(18px, 2.8vw, 40px)" : "clamp(22px, 4vw, 56px)",
                  lineHeight: 1.06,
                }}
              >
                Good evening, <span className="text-[#e29a68]">Margaret</span>
              </div>
              <div
                className="mt-[1.4%] font-light text-white/65"
                style={{
                  fontSize: compact ? "clamp(9.5px, 1vw, 14px)" : "clamp(10px, 1.25vw, 17px)",
                }}
              >
                How would you like to begin?
              </div>

              <div className="mt-[4.2%] grid w-full max-w-[78%] grid-cols-2 gap-[3%]">
                <div
                  className="rounded-[12px] p-[6.5%] text-left"
                  style={{
                    background: "rgba(11,11,12,0.52)",
                    border: "1px solid rgba(242,241,238,0.22)",
                  }}
                >
                  <span className="inline-block h-2 w-2 rounded-full bg-[#c87941]" />
                  <div
                    className="mt-[6%] font-normal text-[#f2f1ee]"
                    style={{
                      fontSize: compact ? "clamp(9px, 0.95vw, 13px)" : "clamp(10px, 1.15vw, 16px)",
                    }}
                  >
                    Place a card on the dock
                  </div>
                  <div
                    className="mt-[3%] font-mono uppercase text-white/50"
                    style={{
                      fontSize: compact ? "clamp(6px, 0.6vw, 8.5px)" : "clamp(6.5px, 0.68vw, 9.5px)",
                      letterSpacing: "0.14em",
                    }}
                  >
                    IT OPENS BY ITSELF
                  </div>
                </div>
                <div
                  className="rounded-[12px] p-[6.5%] text-left"
                  style={{
                    background: "rgba(11,11,12,0.52)",
                    border: "1px solid rgba(242,241,238,0.22)",
                  }}
                >
                  <span
                    className="block font-normal italic leading-none text-[#e29a68]"
                    style={{
                      fontSize: compact ? "clamp(10px, 1.1vw, 15px)" : "clamp(11px, 1.3vw, 18px)",
                    }}
                  >
                    03
                  </span>
                  <div
                    className="mt-[6%] font-normal text-[#f2f1ee]"
                    style={{
                      fontSize: compact ? "clamp(9px, 0.95vw, 13px)" : "clamp(10px, 1.15vw, 16px)",
                    }}
                  >
                    Type a channel number
                  </div>
                  <div
                    className="mt-[3%] font-mono uppercase text-white/50"
                    style={{
                      fontSize: compact ? "clamp(6px, 0.6vw, 8.5px)" : "clamp(6.5px, 0.68vw, 9.5px)",
                      letterSpacing: "0.14em",
                    }}
                  >
                    TWO DIGITS ON THE REMOTE
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === "album" && (
            <div className="relative flex h-full w-full items-center justify-center px-[6%]">
              {interactive && (
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIdx((i) => (i - 1 + ALBUM_PHOTOS.length) % ALBUM_PHOTOS.length)
                  }
                  aria-label="Previous photograph"
                  className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/80 backdrop-blur transition-all hover:border-white/35 hover:text-white"
                >
                  <ChevronLeft size={16} />
                </button>
              )}

              <div className="flex h-full w-full max-w-[78%] flex-col items-center justify-center gap-[3.5%]">
                <div className="relative flex min-h-0 flex-1 w-full items-center justify-center">
                  <img
                    key={activePhoto.src}
                    src={activePhoto.src}
                    alt={activePhoto.title}
                    className="pub-channel-enter max-h-full max-w-full rounded-[12px] object-contain shadow-[0_22px_60px_rgba(0,0,0,0.65)]"
                    style={{ border: "1px solid rgba(255,255,255,0.14)" }}
                  />
                </div>
                <div className="shrink-0 text-center">
                  <div
                    className="font-mono uppercase text-[#e29a68]/90"
                    style={{
                      fontSize: compact ? "clamp(6.5px, 0.65vw, 9px)" : "clamp(7px, 0.75vw, 10px)",
                      letterSpacing: "0.16em",
                    }}
                  >
                    {activePhoto.meta}
                  </div>
                  <p
                    className="mt-1 line-clamp-1 font-light text-white/90"
                    style={{
                      fontSize: compact ? "clamp(9.5px, 1vw, 13.5px)" : "clamp(10px, 1.15vw, 15.5px)",
                    }}
                  >
                    {activePhoto.caption}
                  </p>
                </div>
              </div>

              {interactive && (
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i + 1) % ALBUM_PHOTOS.length)}
                  aria-label="Next photograph"
                  className="absolute right-0 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/80 backdrop-blur transition-all hover:border-white/35 hover:text-white"
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          )}

          {mode === "guide" && (
            <div className="grid h-full w-full max-w-[86%] grid-cols-12 items-center gap-[4.5%]">
              <div className="col-span-5 h-full max-h-[82%] overflow-hidden rounded-[12px] border border-white/15 shadow-2xl">
                <img
                  key={activeStep.src}
                  src={activeStep.src}
                  alt={activeStep.title}
                  className="pub-channel-enter h-full w-full object-cover"
                />
              </div>
              <div className="col-span-7 text-left">
                <div
                  className="font-mono uppercase text-[#e29a68]"
                  style={{
                    fontSize: compact ? "clamp(7px, 0.7vw, 9.5px)" : "clamp(7.5px, 0.8vw, 10.5px)",
                    letterSpacing: "0.18em",
                  }}
                >
                  RECIPE · STEP {activeStep.step} OF {GUIDE_STEPS.length}
                </div>
                <div
                  className="mt-[2%] font-light leading-[1.28] text-white"
                  style={{
                    fontSize: compact ? "clamp(12px, 1.55vw, 21px)" : "clamp(14px, 1.9vw, 26px)",
                  }}
                >
                  {activeStep.text}
                </div>
                {interactive && (
                  <div className="mt-[5%] flex items-center gap-2">
                    {GUIDE_STEPS.map((s, idx) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className="rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.1em] transition-all"
                        style={{
                          background:
                            idx === stepIdx ? "rgba(226,154,104,0.2)" : "rgba(255,255,255,0.06)",
                          border:
                            idx === stepIdx
                              ? "1px solid rgba(226,154,104,0.55)"
                              : "1px solid rgba(255,255,255,0.12)",
                          color: idx === stepIdx ? "#f3c7a7" : "rgba(255,255,255,0.65)",
                        }}
                      >
                        STEP {s.step}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === "voice" && (
            <div className="flex w-full max-w-[78%] flex-col items-center text-center">
              <div className="flex items-center gap-3.5">
                <img
                  src="/site/geraldine-11.jpg"
                  alt="Géraldine"
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-[#e29a68]/60 sm:h-14 sm:w-14"
                />
                <div className="text-left">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#e29a68]">
                    <Volume2 size={12} />
                    VOICE MESSAGE FROM GÉRALDINE
                  </div>
                  <div className="mt-0.5 text-[14px] font-medium text-white sm:text-[17px]">
                    Sunday lunch reminder
                  </div>
                </div>
              </div>

              {/* Animated voice waveform */}
              <div className="mt-[5%] flex h-10 items-center justify-center gap-1.5 sm:h-12">
                {WAVE_HEIGHTS.map((h, i) => (
                  <span
                    key={i}
                    className="pub-wave-bar w-1 rounded-full bg-[#e29a68]"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${(i % 6) * 0.14}s`,
                      opacity: 0.45 + (h / 100) * 0.55,
                    }}
                  />
                ))}
              </div>

              <p
                className="mt-[4.5%] max-w-[88%] font-light italic text-white/88"
                style={{
                  fontSize: compact ? "clamp(10.5px, 1.15vw, 15.5px)" : "clamp(12px, 1.35vw, 18.5px)",
                }}
              >
                “Hi Mum, we’re coming by on Sunday at one o’clock with the lemon cake. See you
                soon — love you.”
              </p>
            </div>
          )}

          {mode === "overview" && (
            <div className="grid w-full max-w-[92%] grid-cols-4 items-center gap-[2.8%]">
              {OVERVIEW_CHANNELS.map((ch) => (
                <div
                  key={ch.num}
                  className="relative overflow-hidden rounded-[12px] transition-transform"
                  style={{
                    aspectRatio: "3 / 4",
                    border: ch.active
                      ? "2px solid #e29a68"
                      : "1px solid rgba(255,255,255,0.16)",
                    boxShadow: ch.active ? "0 0 28px rgba(226,154,104,0.32)" : "none",
                    transform: ch.active ? "scale(1.04)" : "scale(0.96)",
                    opacity: ch.active ? 1 : 0.72,
                  }}
                >
                  <img src={ch.src} alt={ch.title} className="h-full w-full object-cover" />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.82) 100%)",
                    }}
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#e29a68] backdrop-blur">
                    {ch.num}
                  </span>
                  <div className="absolute inset-x-2 bottom-2 text-left">
                    <div className="truncate text-[10px] font-medium text-white sm:text-[11.5px]">
                      {ch.title}
                    </div>
                    <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-white/60">
                      {ch.type}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quiet bottom hint bar */}
        <div
          className="flex items-center justify-between font-mono uppercase text-white/35"
          style={{
            fontSize: compact ? "clamp(6.5px, 0.65vw, 8.5px)" : "clamp(7px, 0.75vw, 9.5px)",
            letterSpacing: "0.14em",
          }}
        >
          <span>RECALL LIVING-ROOM DISPLAY</span>
          <span>98 — HOME · 00 — EVERY CHANNEL</span>
        </div>
      </div>
    </div>
  );
}
