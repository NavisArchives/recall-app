import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type DisplayMode = "album" | "guide" | "home" | "overview";

const ALBUM_PHOTOS = [
  {
    src: "/site/sicily.jpg",
    caption: "Afternoon by the water in Sicily — colourful boats lined up along the beach.",
    meta: "SUMMER 1994 · PHOTO 1 OF 3",
  },
  {
    src: "/site/christine-window.jpg",
    caption: "Standing by the white curtains in the soft morning light.",
    meta: "AT HOME · PHOTO 2 OF 3",
  },
  {
    src: "/site/geraldine-8.jpg",
    caption: "A quiet afternoon together on the terrace.",
    meta: "FAMILY · PHOTO 3 OF 3",
  },
];

const GUIDE_STEPS = [
  {
    step: 1,
    text: "Fill the kettle with fresh water and press the switch down.",
    src: "/site/christine-window.jpg",
  },
  {
    step: 2,
    text: "Place a tea bag in your favourite mug while the water heats.",
    src: "/site/geraldine-7.jpg",
  },
  {
    step: 3,
    text: "Pour the hot water slowly, let it steep for two minutes, and enjoy.",
    src: "/site/geraldine-11.jpg",
  },
];

const OVERVIEW_CHANNELS = [
  { num: "01", title: "Summer in Sicily", count: "9 photos", src: "/site/sicily.jpg" },
  { num: "02", title: "By the window", count: "12 photos", src: "/site/christine-window.jpg" },
  { num: "03", title: "Family afternoons", count: "7 photos", src: "/site/geraldine-8.jpg" },
  { num: "11", title: "Morning tea", count: "3 steps", src: "/site/geraldine-11.jpg" },
];

/**
 * Faithful 16:9 (1600×900 living-room format) presentation of Recall's real
 * person-facing display screens (Home 98, Album, Guide 24h, Overview 00),
 * built with the real display layout rules and public sanitized imagery.
 */
export function RealDisplayFrame({
  mode,
  interactive = true,
}: {
  mode: DisplayMode;
  interactive?: boolean;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  const activePhoto = ALBUM_PHOTOS[photoIdx] ?? ALBUM_PHOTOS[0];
  const activeStep = GUIDE_STEPS[stepIdx] ?? GUIDE_STEPS[0];

  const channelNumber =
    mode === "album" ? "03" : mode === "guide" ? "11" : mode === "home" ? "98" : "00";

  const backdropSrc =
    mode === "album"
      ? activePhoto.src
      : mode === "guide"
        ? activeStep.src
        : mode === "home"
          ? "/site/sicily.jpg"
          : "/site/geraldine-8.jpg";

  const statusHint =
    mode === "album"
      ? `PHOTO ${photoIdx + 1} OF ${ALBUM_PHOTOS.length}`
      : mode === "guide"
        ? `STEP ${stepIdx + 1} OF ${GUIDE_STEPS.length}`
        : null;

  return (
    <div
      className="pub-frame relative w-full select-none overflow-hidden text-white"
      style={{
        aspectRatio: "16 / 9",
        background: "#0d0c0b",
        fontFamily: "Roboto, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Living-room full-bleed blurred photo backdrop */}
      <img
        src={backdropSrc}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{
          filter: "blur(36px) saturate(1.22) brightness(0.42)",
          transform: "scale(1.16)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,9,8,0.48) 0%, rgba(10,9,8,0.22) 45%, rgba(10,9,8,0.68) 100%)",
        }}
      />

      {/* Real Recall Display layout (fixed 16:9 viewport, never scrolls) */}
      <div className="relative z-10 flex h-full flex-col justify-between p-[3.2%]">
        {/* Top Display Header (exact Recall Header.tsx structure) */}
        <div className="grid grid-cols-3 items-start">
          <div>
            <div
              className="font-mono uppercase"
              style={{
                fontSize: "clamp(7px, 0.9vw, 11px)",
                letterSpacing: "0.16em",
                color: "rgba(242,241,238,0.58)",
              }}
            >
              CHANNEL
            </div>
            <div
              className="font-black italic leading-none"
              style={{
                fontSize: "clamp(20px, 3.6vw, 48px)",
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
                fontSize: "clamp(14px, 2.2vw, 30px)",
                letterSpacing: "-0.02em",
                color: "#f2f1ee",
              }}
            >
              19 : 42
            </div>
            <div
              className="mt-1"
              style={{
                fontSize: "clamp(8px, 0.95vw, 12.5px)",
                color: "rgba(242,241,238,0.62)",
              }}
            >
              Sunday 15 November
            </div>
          </div>

          <div
            className="text-right font-mono leading-[1.55]"
            style={{
              fontSize: "clamp(7px, 0.85vw, 11px)",
              color: "rgba(242,241,238,0.58)",
            }}
          >
            {statusHint ? (
              <div style={{ color: "#e29a68", fontWeight: 500 }}>{statusHint}</div>
            ) : (
              <>
                <div>00 — every channel</div>
                <div>10 — family</div>
              </>
            )}
          </div>
        </div>

        {/* Center Display Body */}
        {mode === "home" && (
          <div className="my-auto flex flex-col items-center text-center">
            <p
              className="font-mono uppercase"
              style={{
                fontSize: "clamp(7px, 0.85vw, 11px)",
                letterSpacing: "0.34em",
                color: "rgba(242,241,238,0.55)",
              }}
            >
              WELCOME TO RECALL
            </p>
            <div
              className="mt-2 font-light leading-[1.06]"
              style={{ fontSize: "clamp(22px, 4.1vw, 56px)", color: "#f2f1ee" }}
            >
              Good evening, <span style={{ color: "#e29a68" }}>Margaret</span>
            </div>
            <p
              className="mt-2 font-light"
              style={{
                fontSize: "clamp(10px, 1.3vw, 17px)",
                color: "rgba(242,241,238,0.66)",
              }}
            >
              How would you like to begin?
            </p>
            <div className="mt-[3.5%] grid w-full max-w-[66%] grid-cols-2 gap-[2.2%] text-left">
              <div
                className="rounded-[12px] p-[6%]"
                style={{
                  background: "rgba(18, 20, 24, 0.56)",
                  border: "1px solid rgba(242,241,238,0.16)",
                }}
              >
                <span
                  aria-hidden
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: "#e29a68" }}
                />
                <div
                  className="mt-1.5 font-normal"
                  style={{ fontSize: "clamp(9px, 1.25vw, 16px)", color: "#f2f1ee" }}
                >
                  Place a card on the reader
                </div>
                <div
                  className="mt-0.5 font-mono uppercase"
                  style={{
                    fontSize: "clamp(6px, 0.72vw, 9.5px)",
                    letterSpacing: "0.14em",
                    color: "rgba(242,241,238,0.52)",
                  }}
                >
                  IT OPENS BY ITSELF
                </div>
              </div>
              <div
                className="rounded-[12px] p-[6%]"
                style={{
                  background: "rgba(18, 20, 24, 0.56)",
                  border: "1px solid rgba(242,241,238,0.16)",
                }}
              >
                <div
                  className="font-mono italic"
                  style={{ fontSize: "clamp(9px, 1.1vw, 14px)", color: "#e29a68" }}
                >
                  02
                </div>
                <div
                  className="mt-1 font-normal"
                  style={{ fontSize: "clamp(9px, 1.25vw, 16px)", color: "#f2f1ee" }}
                >
                  Type a channel number
                </div>
                <div
                  className="mt-0.5 font-mono uppercase"
                  style={{
                    fontSize: "clamp(6px, 0.72vw, 9.5px)",
                    letterSpacing: "0.14em",
                    color: "rgba(242,241,238,0.52)",
                  }}
                >
                  TWO DIGITS, LIKE ON THE CARDS
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === "album" && (
          <div className="my-auto flex min-h-0 flex-1 flex-col items-center justify-center gap-[3%] py-[2%]">
            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
              {interactive && (
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setPhotoIdx((i) => (i - 1 + ALBUM_PHOTOS.length) % ALBUM_PHOTOS.length)
                  }
                  className="absolute left-0 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white transition-colors hover:bg-white hover:text-black"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}

              <div className="flex h-full max-w-[78%] flex-col items-center justify-center">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="max-h-[66%] w-auto rounded-[10px] object-contain shadow-2xl sm:max-h-[76%]"
                />
                <p
                  className="mt-1.5 line-clamp-1 text-center font-light leading-[1.3] sm:mt-2.5 sm:line-clamp-2"
                  style={{
                    fontSize: "clamp(9px, 1.3vw, 17px)",
                    color: "rgba(242,241,238,0.92)",
                  }}
                >
                  {activePhoto.caption}
                </p>
              </div>

              {interactive && (
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setPhotoIdx((i) => (i + 1) % ALBUM_PHOTOS.length)}
                  className="absolute right-0 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white transition-colors hover:bg-white hover:text-black"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Thumbnail strip with active amber ring */}
            <div className="flex items-center justify-center gap-2">
              {ALBUM_PHOTOS.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => interactive && setPhotoIdx(i)}
                  className="overflow-hidden rounded-[6px]"
                  style={{
                    width: "clamp(36px, 4.5vw, 60px)",
                    height: "clamp(24px, 3vw, 40px)",
                    boxShadow: i === photoIdx ? "0 0 0 2px #e29a68" : "none",
                    opacity: i === photoIdx ? 1 : 0.55,
                  }}
                >
                  <img src={p.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "guide" && (
          <div className="my-auto grid min-h-0 flex-1 grid-cols-[5fr_6fr] items-center gap-[4%] py-[2%]">
            <div className="flex flex-col justify-center">
              <div
                className="font-bold leading-[1.06]"
                style={{
                  fontSize: "clamp(16px, 2.8vw, 38px)",
                  letterSpacing: "-0.025em",
                  color: "#f2f1ee",
                }}
              >
                Morning tea
              </div>
              <div
                className="mt-2 font-mono uppercase"
                style={{
                  fontSize: "clamp(8px, 1vw, 13px)",
                  letterSpacing: "0.14em",
                  color: "#e29a68",
                }}
              >
                Step {activeStep.step}
              </div>
              <p
                className="mt-2 font-light leading-[1.38]"
                style={{
                  fontSize: "clamp(11px, 1.75vw, 24px)",
                  color: "rgba(242,241,238,0.92)",
                }}
              >
                {activeStep.text}
              </p>

              {interactive && (
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                    className="rounded-full border border-white/25 px-3 py-1 text-[11px] text-white/85 disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={stepIdx === GUIDE_STEPS.length - 1}
                    onClick={() => setStepIdx((s) => Math.min(GUIDE_STEPS.length - 1, s + 1))}
                    className="rounded-full px-3 py-1 text-[11px] font-medium text-white disabled:opacity-30"
                    style={{ background: "#c87941" }}
                  >
                    Next step
                  </button>
                </div>
              )}
            </div>

            <div className="flex h-full flex-col justify-center gap-2.5">
              {/* Numbered step line above the photograph (Guide.tsx frame 24h) */}
              <div className="flex items-center gap-2">
                {GUIDE_STEPS.map((st, i) => (
                  <div key={st.step} className="flex items-center gap-2">
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px]"
                      style={
                        i === stepIdx
                          ? { background: "#c87941", color: "#ffffff" }
                          : i < stepIdx
                            ? {
                                background: "rgba(200,121,65,0.28)",
                                color: "#e29a68",
                              }
                            : {
                                border: "1px solid rgba(242,241,238,0.25)",
                                color: "rgba(242,241,238,0.5)",
                              }
                      }
                    >
                      {st.step}
                    </span>
                    {i < GUIDE_STEPS.length - 1 && (
                      <span
                        className="h-[1px] w-6"
                        style={{ background: "rgba(242,241,238,0.2)" }}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="overflow-hidden rounded-[12px]" style={{ aspectRatio: "4 / 3" }}>
                <img
                  src={activeStep.src}
                  alt={activeStep.text}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        )}

        {mode === "overview" && (
          <div className="my-auto grid grid-cols-2 gap-[2.5%] py-[2%] sm:grid-cols-4">
            {OVERVIEW_CHANNELS.map((ch) => (
              <div
                key={ch.num}
                className="relative overflow-hidden rounded-[12px]"
                style={{
                  aspectRatio: "4 / 5",
                  border: "1px solid rgba(242,241,238,0.18)",
                }}
              >
                <img src={ch.src} alt="" className="h-full w-full object-cover" />
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10,9,8,0.88) 0%, rgba(10,9,8,0.2) 55%, transparent 100%)",
                  }}
                />
                <div className="absolute inset-x-[10%] bottom-[8%]">
                  <div
                    className="font-bold italic leading-none"
                    style={{ fontSize: "clamp(12px, 1.5vw, 20px)", color: "#e29a68" }}
                  >
                    {ch.num}
                  </div>
                  <div
                    className="mt-1 truncate font-medium"
                    style={{ fontSize: "clamp(10px, 1.15vw, 15px)", color: "#f2f1ee" }}
                  >
                    {ch.title}
                  </div>
                  <div
                    className="font-mono"
                    style={{
                      fontSize: "clamp(7px, 0.78vw, 10px)",
                      color: "rgba(242,241,238,0.62)",
                    }}
                  >
                    {ch.count}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quiet bottom line */}
        <div
          className="flex items-center justify-between font-mono uppercase"
          style={{
            fontSize: "clamp(6.5px, 0.78vw, 10px)",
            letterSpacing: "0.14em",
            color: "rgba(242,241,238,0.45)",
          }}
        >
          <span>RECALL LIVING-ROOM DISPLAY · 16:9</span>
          <span>98 — HOME</span>
        </div>
      </div>
    </div>
  );
}
