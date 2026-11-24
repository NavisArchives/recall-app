import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Image as ImageIcon,
  Layers,
  Mail,
  Mic,
  Radio,
  Sparkles,
} from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";
import { RealDisplayFrame, type DisplayMode } from "./components/RealDisplayFrame";

const CHANNELS: {
  num: string;
  label: string;
  detail: string;
  mode: DisplayMode;
}[] = [
  { num: "98", label: "Home", detail: "Calm greeting & time of day", mode: "home" },
  { num: "03", label: "Summer in Sicily", detail: "Photo album with captions", mode: "album" },
  { num: "07", label: "Lemon cake", detail: "Step-by-step recipe guide", mode: "guide" },
  { num: "11", label: "From Géraldine", detail: "Familiar voice message", mode: "voice" },
  { num: "00", label: "Every channel", detail: "Browse the whole shelf", mode: "overview" },
];

const CHANNEL_TYPES = [
  {
    icon: ImageIcon,
    num: "03",
    mode: "album" as DisplayMode,
    title: "Photographs & stories",
    body: "Full-screen family photos with one calm caption and who added it. No cluttered grids, no tiny dates, no ads.",
  },
  {
    icon: Mic,
    num: "11",
    mode: "voice" as DisplayMode,
    title: "Voice messages & music",
    body: "Hear a daughter's voice or a favourite song from 1968 the moment the channel opens — familiar, reassuring, and unhurried.",
  },
  {
    icon: BookOpen,
    num: "07",
    mode: "guide" as DisplayMode,
    title: "Recipes & daily routines",
    body: "Step-by-step visual guides for making tea, baking a favourite cake, or everyday comfort — one clear step at a time.",
  },
  {
    icon: Mail,
    num: "10",
    mode: "overview" as DisplayMode,
    title: "Family postcards",
    body: "Channel 10 gathers recent notes and photos sent by children and grandchildren from wherever they live.",
  },
];

export function HowItWorksPage() {
  const [active, setActive] = useState<DisplayMode>("album");

  useEffect(() => {
    document.title = "What they see — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* ── 1. HERO: Realistic living-room screen on left + tactile controls on right ── */}
      <section className="px-6 pb-20 pt-8 sm:px-10 sm:pt-12">
        <div className="mx-auto max-w-[1260px]">
          <div className="max-w-[780px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              WHAT THEY SEE · THE LIVING-ROOM EXPERIENCE
            </p>
            <h1
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(36px, 4.8vw, 60px)", lineHeight: 1.06 }}
            >
              A familiar screen at home.{" "}
              <span className="pub-serif-italic text-white/92">
                Opened with a number or a card.
              </span>
            </h1>
            <p className="mt-4 max-w-[660px] text-[16.5px] leading-[1.68] text-white/70">
              No apps, no menus, no passwords, and nothing to update. Press a channel on the right
              to see exactly what appears on her living-room screen.
            </p>
          </div>

          {/* Interactive Split: Screen Left (7 cols) · Access Controls Right (5 cols) */}
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <RealDisplayFrame mode={active} />
            </div>

            <div className="lg:col-span-4">
              <div className="pub-luxe-card rounded-[22px] p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#e29a68]">
                      TRY THE CHANNELS
                    </p>
                    <p className="mt-0.5 text-[14px] font-medium text-white">
                      She opens it however she wants
                    </p>
                  </div>
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#e29a68] shadow-[0_0_12px_rgba(226,154,104,0.8)]" />
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  {CHANNELS.map((ch) => {
                    const isCurrent = ch.mode === active;
                    return (
                      <button
                        key={ch.num}
                        type="button"
                        data-active={isCurrent}
                        onClick={() => setActive(ch.mode)}
                        className="pub-key flex items-center justify-between gap-3 rounded-[13px] px-3.5 py-3 text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="flex h-9 w-10 shrink-0 items-center justify-center rounded-[9px] font-mono text-[14px] font-bold"
                            style={{
                              background: isCurrent
                                ? "rgba(226, 154, 104, 0.25)"
                                : "rgba(255, 255, 255, 0.06)",
                              color: isCurrent ? "#f5cba8" : "rgba(255, 255, 255, 0.78)",
                            }}
                          >
                            {ch.num}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-medium text-white">
                              {ch.label}
                            </div>
                            <div className="truncate text-[12px] text-white/55">{ch.detail}</div>
                          </div>
                        </div>
                        <ArrowRight
                          size={14}
                          className={
                            isCurrent ? "shrink-0 text-[#e29a68]" : "shrink-0 text-white/30"
                          }
                        />
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-[12px] leading-[1.55] text-white/50">
                  Every channel is just a two-digit number — or a printed card she can hold in her
                  hand and place on the dock.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. TWO PHYSICAL WAYS IN: Remote + NFC Card & Dock ────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1260px]">
          <div className="max-w-[680px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              PHYSICAL ACCESS · ZERO LEARNING CURVE
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              Two familiar objects.{" "}
              <span className="pub-serif-italic text-white/90">Neither looks like a computer.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-7 lg:grid-cols-2">
            {/* Hardware Card 1: The Remote */}
            <div className="pub-luxe-card group overflow-hidden rounded-[24px]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0c0f]">
                <img
                  src="/site/recall-remote.jpg"
                  alt="Minimalist Recall living-room remote with large tactile numbers"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(16, 18, 24, 0.96) 100%)",
                  }}
                />
                <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-white/80 backdrop-blur">
                  01 · THE REMOTE
                </span>
              </div>
              <div className="p-7 sm:p-8">
                <h3 className="text-[22px] font-medium text-white">
                  Type two digits — just like a television
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white/68">
                  Large, high-contrast numbers for older hands. No tiny settings buttons, no input
                  switching, no accidental menus. Type <span className="font-mono text-[#e29a68]">03</span> for
                  Sicily, <span className="font-mono text-[#e29a68]">11</span> for Géraldine’s voice, or{" "}
                  <span className="font-mono text-[#e29a68]">98</span> to come home.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10.5px] tracking-[0.12em] text-white/55">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    NUMBERS 0–9
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    LEFT / RIGHT ARROWS
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    WORKS OFFLINE
                  </span>
                </div>
              </div>
            </div>

            {/* Hardware Card 2: Printed NFC Card & Dock */}
            <div className="pub-luxe-card group overflow-hidden rounded-[24px]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0c0f]">
                <img
                  src="/site/recall-card-dock.jpg"
                  alt="Printed Recall photo card resting on the living-room NFC dock"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {/* Subtle animated NFC tap pulse ring */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2"
                >
                  <span className="pub-nfc-ripple block h-28 w-28 rounded-full border border-[#e29a68]/55" />
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(16, 18, 24, 0.96) 100%)",
                  }}
                />
                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-[#e29a68]/35 bg-black/55 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#f3c7a7] backdrop-blur">
                  <Radio size={11} />
                  02 · PRINTED NFC CARDS
                </span>
              </div>
              <div className="p-7 sm:p-8">
                <h3 className="text-[22px] font-medium text-white">
                  Hold a photograph, lay it on the dock
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white/68">
                  Each printed card looks and feels like a real keepsake photograph — with a tiny,
                  battery-free NFC chip sealed inside. Lay the card on the dock and that exact
                  album, recipe, or voice message opens immediately on screen.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10.5px] tracking-[0.12em] text-white/55">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    TAP TO OPEN
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    NO CHARGING EVER
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    REASSIGNABLE ANYTIME
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. EVERY KIND OF CHANNEL ─────────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[660px]">
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
                CHANNEL TYPES
              </p>
              <h2
                className="pub-editorial mt-3 font-normal text-white"
                style={{ fontSize: "clamp(26px, 3.3vw, 40px)", lineHeight: 1.12 }}
              >
                One calm place for every kind of memory.
              </h2>
            </div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-white/45">
              <Layers size={13} className="text-[#e29a68]" />
              CLICK ANY CARD TO PREVIEW ABOVE
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNEL_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    setActive(item.mode);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="pub-luxe-card group flex flex-col justify-between rounded-[20px] p-6 text-left transition-all hover:border-[#e29a68]/45"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.05] text-[#e29a68]">
                        <Icon size={18} />
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-white/45">
                        CH {item.num}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[18px] font-medium text-white">{item.title}</h3>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-white/65">{item.body}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.14em] text-[#e29a68] opacity-80 transition-opacity group-hover:opacity-100">
                    <Sparkles size={11} />
                    PREVIEW CHANNEL
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. NEXT STEP BRIDGE ──────────────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10">
        <div className="mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-6 rounded-[24px] border border-white/10 bg-white/[0.02] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">NEXT</p>
            <h2 className="pub-editorial mt-2 text-[26px] font-normal text-white sm:text-[32px]">
              Now see how effortlessly the family fills it.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/family"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] bg-[#c87941] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-[#d5864e]"
            >
              What you see
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/request"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] border border-white/15 bg-white/[0.05] px-5 text-[14.5px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              Request an invitation
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
