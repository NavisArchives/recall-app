import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";
import { RealDisplayFrame, type DisplayMode } from "./components/RealDisplayFrame";

const KEYPAD_CHANNELS: { num: string; title: string; subtitle: string; mode: DisplayMode }[] = [
  { num: "98", title: "Home screen", subtitle: "Calm greeting, time & date", mode: "home" },
  { num: "03", title: "Summer in Sicily", subtitle: "Captioned photo album", mode: "album" },
  { num: "11", title: "Morning tea", subtitle: "Step-by-step daily guide", mode: "guide" },
  { num: "00", title: "Every channel", subtitle: "Visual shelf of all memories", mode: "overview" },
];

export function HowItWorksPage() {
  const [selected, setSelected] = useState<DisplayMode>("album");

  useEffect(() => {
    document.title = "How it works — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Split Interactive Hero: Tactile Recall Keypad (left) + Live Real Display (right) */}
      <section className="mx-auto max-w-[1260px] px-6 pb-20 pt-10 sm:px-10 sm:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">HOW IT WORKS</p>
            <h1
              className="pub-editorial mt-3.5 font-normal text-white"
              style={{ fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.07 }}
            >
              Press two digits.{" "}
              <span className="pub-serif-italic text-white/90">The memory opens.</span>
            </h1>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-white/65">
              Every family memory lives on a numbered channel. Tap any channel below to try the real
              living-room display yourself — no menus, no apps, no passwords.
            </p>

            {/* Tactile interactive channel keypad */}
            <div className="pub-luxe-card mt-7 rounded-[20px] p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] tracking-[0.18em] text-white/45">
                  TRY A CHANNEL
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#e29a68]">
                  LIVE DISPLAY
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {KEYPAD_CHANNELS.map((ch) => {
                  const active = selected === ch.mode;
                  return (
                    <button
                      key={ch.num}
                      type="button"
                      data-active={active ? "true" : undefined}
                      onClick={() => setSelected(ch.mode)}
                      className="pub-key flex flex-col items-start rounded-[14px] p-3.5 text-left"
                    >
                      <span className="font-mono text-[15px] font-medium tracking-[0.06em] text-[#e29a68]">
                        {ch.num}
                      </span>
                      <span className="mt-1.5 text-[13.5px] font-medium text-white">
                        {ch.title}
                      </span>
                      <span className="mt-0.5 text-[11.5px] text-white/52">{ch.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="pub-frame">
              <RealDisplayFrame mode={selected} />
            </div>
            <p className="mt-3 text-center font-mono text-[10.5px] tracking-[0.14em] text-white/40">
              INTERACTIVE PREVIEW · USE THE ARROWS INSIDE THE SCREEN TO STEP THROUGH
            </p>
          </div>
        </div>
      </section>

      {/* Architectural 2-Part Breakdown: At Home vs For the Family */}
      <section className="border-t border-white/[0.08] py-20 sm:py-28">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
                01 · THE ARCHITECTURE
              </p>
              <h2
                className="pub-editorial mt-3 font-normal text-white"
                style={{ fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: 1.12 }}
              >
                Two calm halves,{" "}
                <span className="pub-serif-italic text-white/88">strictly separated.</span>
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              <div className="pub-luxe-card rounded-[20px] p-6">
                <span className="font-mono text-[10.5px] tracking-[0.16em] text-[#e29a68]">
                  AT HOME
                </span>
                <h3 className="mt-2.5 text-[18px] font-medium text-white">
                  A screen that never surprises
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-white/60">
                  Type two digits on a tactile keypad or lay a printed Recall card on the dock.
                  Reserved keys keep orientation familiar: 00 shows every channel, 10 opens family,
                  and 98 returns home.
                </p>
              </div>
              <div className="pub-luxe-card rounded-[20px] p-6">
                <span className="font-mono text-[10.5px] tracking-[0.16em] text-[#e29a68]">
                  FROM ANYWHERE
                </span>
                <h3 className="mt-2.5 text-[18px] font-medium text-white">
                  A private family workspace
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-white/60">
                  Relatives sign in with a personal PIN from any phone or laptop to add photos,
                  captions, videos, and routines. Changes sync automatically while a local snapshot
                  keeps the screen working even if Wi-Fi drops.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <div className="pub-frame">
              <img
                src="/site/captures/workspace-overview.png"
                alt="Recall workspace overview showing live screen status and shared missions"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
            <div className="pub-frame">
              <img
                src="/site/captures/workspace-cards.png"
                alt="Recall Cards registry showing printed cards linked to numbered channels"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link
              to="/pricing"
              className="inline-flex h-[46px] items-center gap-2 rounded-[12px] px-6 text-[14px] font-medium text-white transition-all hover:brightness-110"
              style={{
                background:
                  "linear-gradient(180deg, rgba(226,154,104,0.34) 0%, rgba(226,154,104,0.2) 100%)",
                border: "1px solid rgba(226, 154, 104, 0.52)",
              }}
            >
              See pricing
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/family"
              className="inline-flex h-[46px] items-center gap-2 px-4 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
            >
              Explore for families
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
