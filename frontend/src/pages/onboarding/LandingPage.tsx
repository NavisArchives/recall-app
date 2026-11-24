import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, Keyboard, Users } from "lucide-react";
import { PublicNav, PublicSiteFooter } from "./components/PublicShell";
import { RealDisplayFrame } from "./components/RealDisplayFrame";
import "./publicSite.css";

const ARCHITECTURE = [
  {
    num: "01",
    icon: Users,
    title: "Family curates from anywhere",
    body: "Children, grandchildren, and carers add photographs, captions, video messages, music, and everyday routines from their own phone or computer.",
  },
  {
    num: "02",
    icon: Keyboard,
    title: "Organised into numbered channels",
    body: "Everything lives on simple two-digit channels — 01 for Summer in Sicily, 02 for the family, 11 for morning tea. No folders, no feeds, no clutter.",
  },
  {
    num: "03",
    icon: CreditCard,
    title: "Opened with one familiar action",
    body: "At home, she types a two-digit number on a simple keypad — or lays a printed Recall card on the dock. The memory fills the screen immediately.",
  },
];

export function LandingPage() {
  useEffect(() => {
    document.title = "Recall — A personal life archive for people living with dementia";
  }, []);

  return (
    <div className="relative h-dvh overflow-y-auto scroll-smooth bg-[#0c0d10] text-white antialiased">
      {/* ── 1. HERO: Instant clarity + rising Recall Home Screen ────────── */}
      <section className="relative overflow-hidden">
        {/* Darkened, softly blurred blue-to-peach horizon with fine film grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[860px] overflow-hidden"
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

        <div className="relative z-10 mx-auto max-w-[920px] px-6 pb-12 pt-14 text-center sm:pb-14 sm:pt-20">
          <p className="font-mono text-[11px] tracking-[0.2em] text-white/80">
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
            Recall is a personal life archive for people living with dementia. Families build it
            remotely; the person opens photos, voices, and daily routines on a familiar screen at
            home — with no apps, no menus, and no passwords.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/request-invitation"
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
              See how it works
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>

        {/* Real Recall Home Screen rising cleanly into the obsidian canvas */}
        <div className="relative z-10 mx-auto max-w-[1140px] px-5 pb-10 sm:px-10">
          <div
            className="overflow-hidden rounded-[24px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "0 40px 100px rgba(0, 0, 0, 0.72)",
            }}
          >
            <RealDisplayFrame mode="home" />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 font-mono text-[11px] tracking-[0.18em] text-white/45">
            <span>NO SMARTPHONES</span>
            <span aria-hidden>·</span>
            <span>NO APPS</span>
            <span aria-hidden>·</span>
            <span>NO MENUS</span>
            <span aria-hidden>·</span>
            <span>NO PASSWORDS</span>
          </div>
        </div>
      </section>

      {/* ── 2. THE PROBLEM: Why Recall Exists ──────────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto grid max-w-[1140px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">THE PROBLEM</p>
            <h2
              className="mt-3 font-normal tracking-[-0.025em] text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              The memories still exist.
              <br />
              Access is what breaks.
            </h2>
          </div>

          <div className="flex flex-col gap-5 text-[16.5px] leading-[1.72] text-white/68 lg:col-span-7">
            <p>
              Every ordinary device assumes you remember how to navigate: what you are looking for,
              which app holds it, which password unlocks it, and which menu leads there. Dementia
              progressively removes those exact steps.
            </p>
            <p>
              So a family member quietly becomes the human interface — finding the photographs,
              playing the music, answering the same questions, explaining routines. When they leave
              the room, access leaves with them.
            </p>
            <p className="font-medium text-white">
              Recall reverses that model: the family curates the context once, and the person
              reaches their own world independently.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. HOW IT WORKS: Archive → Channels → Screen ──────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1140px]">
          <div className="max-w-[620px]">
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">HOW IT WORKS</p>
            <h2
              className="mt-3 font-normal tracking-[-0.025em] text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              Built by the family.
              <br />
              Effortless in the living room.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {ARCHITECTURE.map(({ num, icon: Icon, title, body }) => (
              <div
                key={num}
                className="pub-luxe-card flex flex-col rounded-[22px] p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                    {num}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/75">
                    <Icon size={16} strokeWidth={1.7} aria-hidden />
                  </span>
                </div>
                <h3 className="mt-6 text-[19px] font-medium text-white">{title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-white/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. LIVE EXPERIENCE: Try a Real Channel ────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1140px]">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-[580px]">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
                THE SCREEN AT HOME
              </p>
              <h2
                className="mt-3 font-normal tracking-[-0.025em] text-white"
                style={{ fontSize: "clamp(28px, 3.6vw, 42px)", lineHeight: 1.12 }}
              >
                One memory at a time, at her pace.
              </h2>
              <p className="mt-3 text-[16px] leading-[1.65] text-white/60">
                Use the arrows below to step through a real Recall photo channel — large type,
                clear captions, and nothing competing for attention.
              </p>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-white/80 transition-colors hover:text-white"
            >
              Explore every screen
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[24px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "0 36px 90px rgba(0, 0, 0, 0.65)",
            }}
          >
            <RealDisplayFrame mode="album" />
          </div>
        </div>
      </section>

      {/* ── 5. REAL-WORLD VALIDATION: Six Months in a Real Home ───────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[960px] text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
            VALIDATED IN A REAL HOME
          </p>

          <blockquote
            className="mt-6 font-normal italic text-white"
            style={{
              fontFamily: 'Georgia, "Cormorant Garamond", "Iowan Old Style", serif',
              fontSize: "clamp(28px, 4vw, 46px)",
              lineHeight: 1.24,
            }}
          >
            “It’s as if I were using my television.”
          </blockquote>

          <p className="mx-auto mt-6 max-w-[680px] text-[16px] leading-[1.7] text-white/65">
            Recall has been used for six months in a real home by a person living with dementia,
            with 15 personalised channels created and used by her. Two voice assistants failed her —
            familiar keys on a familiar screen did not.
          </p>

          <p className="mt-8 text-[15px] font-medium text-[#e29a68]">
            We don’t ask the person to become better at technology. We make technology better at
            knowing the person.
          </p>
        </div>
      </section>

      {/* ── 6. THE FAMILY WORKSPACE ───────────────────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1140px]">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-[560px]">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
                THE FAMILY WORKSPACE
              </p>
              <h2
                className="mt-3 font-normal tracking-[-0.025em] text-white"
                style={{ fontSize: "clamp(28px, 3.6vw, 42px)", lineHeight: 1.12 }}
              >
                Shared across the family. Private to one home.
              </h2>
              <p className="mt-3 text-[16px] leading-[1.65] text-white/60">
                Relatives and carers sign in with their own PIN, add photos and stories to channels,
                and link printed Recall cards — while keeping full ownership of the archive.
              </p>
            </div>
            <Link
              to="/family"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-white/80 transition-colors hover:text-white"
            >
              For families &amp; carers
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[22px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 30px 80px rgba(0, 0, 0, 0.58)",
            }}
          >
            <img
              src="/site/captures/workspace-shelf.png"
              alt="Recall family workspace showing numbered memory channels"
              loading="lazy"
              className="block w-full object-cover"
              style={{ aspectRatio: "16 / 10" }}
            />
          </div>
        </div>
      </section>

      {/* ── 7. CLOSING INVITATION ─────────────────────────────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10">
        <div
          className="mx-auto flex max-w-[1140px] flex-col items-start justify-between gap-8 rounded-[26px] p-8 sm:flex-row sm:items-center sm:p-12"
          style={{
            background:
              "linear-gradient(145deg, rgba(226,154,104,0.12) 0%, rgba(255,255,255,0.03) 100%)",
            border: "1px solid rgba(226, 154, 104, 0.28)",
          }}
        >
          <div className="max-w-[560px]">
            <h2 className="text-[28px] font-normal leading-[1.15] text-white sm:text-[34px]">
              Bring Recall into your family’s home.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-white/65">
              We onboard founding families one by one — on a screen you already own, or with a
              dedicated Recall Dock.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/request-invitation"
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-white/20"
              style={{
                background: "rgba(226, 154, 104, 0.24)",
                border: "1px solid rgba(226, 154, 104, 0.55)",
              }}
            >
              Request an invitation
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-5 text-[14.5px] font-medium text-white/80 transition-colors hover:text-white"
              style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
              }}
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>

      <PublicSiteFooter />
    </div>
  );
}
