import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicNav, PublicSiteFooter } from "./components/PublicShell";
import { RealDisplayFrame } from "./components/RealDisplayFrame";
import "./publicSite.css";

const STEPS = [
  {
    num: "01",
    title: "Family contributes",
    body: "Photos, video messages, and everyday guides added from any phone or computer.",
  },
  {
    num: "02",
    title: "Organised into channels",
    body: "Familiar numbered channels — never feeds, never algorithms, never clutter.",
  },
  {
    num: "03",
    title: "Opened at home",
    body: "A simple remote or physical NFC card brings any memory straight to the living-room screen.",
  },
];

export function LandingPage() {
  useEffect(() => {
    document.title = "Recall — A living memory archive for the people you love";
  }, []);

  return (
    <div className="relative h-dvh overflow-y-auto scroll-smooth bg-[#0c0d10] text-white antialiased">
      {/* ── Section 1: Horizon Hero with Rising Recall Home Screen ─────── */}
      <section className="relative overflow-hidden">
        {/* Andy's horizon reflection photograph */}
        <img
          src="/site/hero-horizon.jpg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[92vh] min-h-[720px] w-full object-cover object-center"
        />
        {/* Gentle sky contrast + seamless fade into obsidian #0c0d10 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[92vh] min-h-[720px]"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,18,24,0.28) 0%, rgba(10,18,24,0.08) 38%, rgba(12,13,16,0.65) 78%, #0c0d10 100%)",
          }}
        />

        {/* Unified top navigation: bigger RECALL. left, plain links center, invisible glass Log in right */}
        <PublicNav overlay />

        {/* Centered minimal headline */}
        <div className="relative z-10 mx-auto max-w-[920px] px-6 pb-12 pt-16 text-center sm:pb-16 sm:pt-24">
          <h1
            className="font-normal tracking-[-0.028em] text-white"
            style={{
              fontSize: "clamp(36px, 4.8vw, 62px)",
              lineHeight: 1.1,
              textShadow: "0 4px 32px rgba(8, 16, 24, 0.35)",
            }}
          >
            A living memory archive
            <br />
            for the people you love
          </h1>
          <p
            className="mx-auto mt-5 max-w-[540px] text-[16px] leading-[1.6] text-white/80 sm:text-[17px]"
            style={{ textShadow: "0 2px 16px rgba(8, 16, 24, 0.32)" }}
          >
            Private family photographs, stories, and familiar voices — opened effortlessly on a calm
            screen at home.
          </p>
        </div>

        {/* Real Recall Home Screen popping up cleanly out of the horizon */}
        <div className="relative z-10 mx-auto max-w-[1160px] px-5 pb-20 sm:px-10 sm:pb-28">
          <div
            className="overflow-hidden rounded-[24px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow:
                "0 40px 100px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.06) inset",
            }}
          >
            <RealDisplayFrame mode="home" />
          </div>
        </div>
      </section>

      {/* ── Section 2: The Family Workspace (Real Capture) ────────────── */}
      <section className="border-t border-white/[0.08] bg-[#0c0d10] px-6 py-24 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1160px]">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-[520px]">
              <h2
                className="font-normal tracking-[-0.025em] text-white"
                style={{ fontSize: "clamp(28px, 3.4vw, 42px)", lineHeight: 1.12 }}
              >
                Built together by the family
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] text-white/60">
                Relatives and carers add photos, video messages, and guides from their own device.
                Everything stays private to one family archive.
              </p>
            </div>
            <Link
              to="/family"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-white/80 transition-colors hover:text-white"
            >
              Explore for families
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
              alt="Recall family workspace showing numbered channels"
              loading="lazy"
              className="block w-full object-cover"
              style={{ aspectRatio: "16 / 10" }}
            />
          </div>

          {/* Three concise steps */}
          <div className="mt-16 grid gap-8 border-t border-white/[0.08] pt-12 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.num}>
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                  {step.num}
                </span>
                <h3 className="mt-2.5 text-[18px] font-medium text-white">{step.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-white/55">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicSiteFooter />
    </div>
  );
}
