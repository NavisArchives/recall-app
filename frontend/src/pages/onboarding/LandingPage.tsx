import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Radio, Tv, Users } from "lucide-react";
import { PublicNav, PublicSiteFooter } from "./components/PublicShell";
import { RealDisplayFrame, type DisplayMode } from "./components/RealDisplayFrame";
import "./publicSite.css";

const HERO_CHANNELS: { mode: DisplayMode; num: string; label: string }[] = [
  { mode: "home", num: "98", label: "Home" },
  { mode: "album", num: "03", label: "Photos" },
  { mode: "guide", num: "07", label: "Recipe" },
  { mode: "voice", num: "11", label: "Voice" },
  { mode: "overview", num: "00", label: "Every channel" },
];

export function LandingPage() {
  const [heroMode, setHeroMode] = useState<DisplayMode>("home");

  useEffect(() => {
    document.title = "Recall — A personal life archive for people living with dementia";
  }, []);

  return (
    <div className="relative h-dvh overflow-y-auto scroll-smooth bg-[#0c0d10] text-white antialiased">
      {/* ── 1. HERO: Darkened blurred horizon with grain + live interactive display ── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[880px] overflow-hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, #000 0%, #000 58%, transparent 100%)",
          }}
        >
          <img
            src="/site/hero-horizon.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
            style={{ filter: "blur(14px) saturate(1.06) brightness(0.74)", transform: "scale(1.08)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,14,20,0.48) 0%, rgba(10,16,22,0.34) 40%, rgba(12,13,16,0.82) 82%, #0c0d10 100%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
              backgroundSize: "180px 180px",
            }}
          />
        </div>

        <PublicNav overlay />

        <div className="relative z-10 mx-auto max-w-[920px] px-6 pb-10 pt-12 text-center sm:pb-12 sm:pt-16">
          <p className="font-mono text-[11px] tracking-[0.22em] text-white/80">
            PERSONAL LIFE ARCHIVE · DESIGNED FOR DEMENTIA
          </p>

          <h1
            className="pub-editorial mt-5 font-normal text-white"
            style={{
              fontSize: "clamp(38px, 5.2vw, 66px)",
              lineHeight: 1.06,
              textShadow: "0 4px 28px rgba(8, 16, 24, 0.35)",
            }}
          >
            No one should lose access
            <br />
            <span className="pub-serif-italic text-white/95">to their own life.</span>
          </h1>

          <p
            className="mx-auto mt-6 max-w-[650px] text-[16.5px] leading-[1.65] text-white/85 sm:text-[18px]"
            style={{ textShadow: "0 2px 14px rgba(8, 16, 24, 0.28)" }}
          >
            Recall is a personal life archive for people living with dementia. Families fill it
            from anywhere; the person opens photos, voices, recipes, and routines on a familiar
            screen at home — with a simple remote or a printed card.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/request"
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-white/20"
              style={{
                background: "rgba(255, 255, 255, 0.14)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                backdropFilter: "blur(14px)",
              }}
            >
              Request an invitation
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-5 text-[14.5px] font-medium text-white/85 transition-colors hover:text-white"
            >
              See what they see
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>

        {/* Authentic Living-Room Display + interactive channel pills */}
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 pb-14 sm:px-10">
          <RealDisplayFrame mode={heroMode} />

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {HERO_CHANNELS.map((c) => {
              const active = c.mode === heroMode;
              return (
                <button
                  key={c.num}
                  type="button"
                  onClick={() => setHeroMode(c.mode)}
                  className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] transition-all"
                  style={{
                    background: active ? "rgba(200, 121, 65, 0.2)" : "rgba(255, 255, 255, 0.04)",
                    border: active
                      ? "1px solid rgba(226, 154, 104, 0.55)"
                      : "1px solid rgba(255, 255, 255, 0.1)",
                    color: active ? "#ffffff" : "rgba(255, 255, 255, 0.65)",
                  }}
                >
                  <span className="font-mono text-[11px] font-bold text-[#e29a68]">{c.num}</span>
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 2. TWO SIDES, ONE CALM SYSTEM: What they see vs What you see ─── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-[1200px]">
          <div className="max-w-[680px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              HOW RECALL WORKS
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              One side for them.{" "}
              <span className="pub-serif-italic text-white/90">One side for the family.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Link
              to="/how-it-works"
              className="pub-luxe-card group flex flex-col justify-between rounded-[24px] p-8 transition-all hover:border-[#e29a68]/45"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.05] text-[#e29a68]">
                  <Tv size={20} />
                </span>
                <p className="mt-6 font-mono text-[10.5px] tracking-[0.18em] text-[#e29a68]">
                  01 · WHAT THEY SEE
                </p>
                <h3 className="mt-2 text-[24px] font-medium text-white">
                  A calm living-room screen with numbered channels
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white/68">
                  No smartphones, no folders, no logins. Every memory, voice message, and recipe
                  lives on a simple two-digit channel — opened with a tactile remote or by laying a
                  printed photo card on the dock.
                </p>
              </div>
              <div className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-medium text-[#e29a68]">
                Explore what they see
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              to="/family"
              className="pub-luxe-card group flex flex-col justify-between rounded-[24px] p-8 transition-all hover:border-[#e29a68]/45"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.05] text-[#e29a68]">
                  <Users size={20} />
                </span>
                <p className="mt-6 font-mono text-[10.5px] tracking-[0.18em] text-[#e29a68]">
                  02 · WHAT YOU SEE
                </p>
                <h3 className="mt-2 text-[24px] font-medium text-white">
                  One shared workspace for children, family & carers
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white/68">
                  Add pictures, voice notes, recipes, and daily instructions from your own phone or
                  laptop. Everything syncs quietly to the living-room screen so you never have to
                  play tech support.
                </p>
              </div>
              <div className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-medium text-[#e29a68]">
                Explore what you see
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3. PHYSICAL HARDWARE PREVIEW: Remote + NFC Card ──────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0a0b0e] px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-[1200px]">
          <div className="max-w-[680px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              TACTILE BY DESIGN
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              Familiar hands already know{" "}
              <span className="pub-serif-italic text-white/90">how to use Recall.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="pub-luxe-card overflow-hidden rounded-[22px]">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0b0c0f]">
                <img
                  src="/site/recall-remote.jpg"
                  alt="Minimalist Recall living-room remote"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-7">
                <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#e29a68]">
                  THE REMOTE
                </p>
                <h3 className="mt-2 text-[20px] font-medium text-white">
                  Press two numbers — it opens immediately
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-white/65">
                  Big, clear digits and arrows — nothing else. Channel 03 opens Sicily, Channel 11
                  plays a daughter’s voice, Channel 98 returns calmly home.
                </p>
              </div>
            </div>

            <div className="pub-luxe-card overflow-hidden rounded-[22px]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0c0f]">
                <img
                  src="/site/recall-card-dock.jpg"
                  alt="Printed Recall NFC photo card on the living-room dock"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2"
                >
                  <span className="pub-nfc-ripple block h-24 w-24 rounded-full border border-[#e29a68]/50" />
                </div>
              </div>
              <div className="p-6 sm:p-7">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.18em] text-[#e29a68]">
                  <Radio size={11} />
                  PRINTED NFC CARDS
                </p>
                <h3 className="mt-2 text-[20px] font-medium text-white">
                  Lay a printed photo card on the dock
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-white/65">
                  A tiny NFC chip inside each keepsake card tells the screen which memory to open
                  the instant it touches the dock — no batteries, no pairing, no menus.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. REAL-WORLD VALIDATION & STORY BRIDGE ──────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              PROVEN IN A REAL LIVING ROOM
            </p>
            <blockquote
              className="pub-editorial mt-4 font-normal text-white"
              style={{ fontSize: "clamp(26px, 3.3vw, 42px)", lineHeight: 1.18 }}
            >
              “It’s as if I were using{" "}
              <span className="pub-serif-italic text-[#f0c29e]">my television.”</span>
            </blockquote>
            <p className="mt-5 max-w-[600px] text-[15.5px] leading-[1.7] text-white/70">
              Recall has been used for six months in a real home by a person living with dementia,
              with 15 personalised channels created and used by her. Two voice assistants failed
              her. Familiar keys on a familiar screen did not.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/story"
                className="inline-flex h-[44px] items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.05] px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/10"
              >
                Read our story
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex h-[44px] items-center gap-2 px-3 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
              >
                See pricing
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="pub-luxe-card rounded-[20px] p-6">
              <div className="font-mono text-[32px] font-light text-white">6 mo</div>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-white/60">
                Daily use in a real living room — not a lab demo.
              </p>
            </div>
            <div className="pub-luxe-card rounded-[20px] p-6">
              <div className="font-mono text-[32px] font-light text-[#e29a68]">15</div>
              <p className="mt-2 text-[13.5px] leading-[1.55] text-white/60">
                Personalised family channels built and opened independently.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. CLOSING INVITATION CTA ────────────────────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0a0b0e] px-6 py-24 text-center sm:px-10">
        <div className="mx-auto max-w-[700px]">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
            FOUNDING FAMILIES · BELGIUM & EUROPE
          </p>
          <h2
            className="pub-editorial mt-4 font-normal text-white"
            style={{ fontSize: "clamp(30px, 4vw, 48px)", lineHeight: 1.1 }}
          >
            Bring Recall home{" "}
            <span className="pub-serif-italic text-white/92">for someone you love.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[540px] text-[15.5px] leading-[1.68] text-white/65">
            We onboard each founding family personally — starting on a screen you already own or
            with a dedicated living-room Recall Dock.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/request"
              className="inline-flex h-[48px] items-center gap-2 rounded-[11px] bg-[#c87941] px-7 text-[15px] font-medium text-white transition-all hover:bg-[#d5864e]"
            >
              Request an invitation
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex h-[48px] items-center gap-2 rounded-[11px] border border-white/15 bg-white/[0.05] px-6 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>

      <PublicSiteFooter />
    </div>
  );
}
