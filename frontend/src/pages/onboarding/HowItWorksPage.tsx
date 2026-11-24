import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";
import { RealDisplayFrame } from "./components/RealDisplayFrame";

const RESERVED = [
  { num: "00", label: "Every channel", detail: "Opens the visual shelf of every memory channel." },
  { num: "10", label: "Family & friends", detail: "Faces and names of the people who matter most." },
  { num: "98", label: "Home screen", detail: "Returns gently to the time, date, and greeting." },
];

const WAYS_IN = [
  {
    num: "01",
    title: "Type a two-digit number",
    body: "On a familiar keypad or remote, press 01, 02, or 11. Each channel opens full-screen with large type and zero menus.",
  },
  {
    num: "02",
    title: "Lay a printed Recall card on the dock",
    body: "Each channel can be linked to a physical printed card — with its photograph and number right on the front — so touching it opens that memory immediately.",
  },
  {
    num: "03",
    title: "Browse with left & right arrows",
    body: "Inside a photo album or everyday routine, left and right move one calm step at a time. Nothing scrolls away or gets lost.",
  },
];

export function HowItWorksPage() {
  useEffect(() => {
    document.title = "How it works — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1140px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">HOW IT WORKS</p>
        <h1
          className="mt-4 max-w-[820px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.5vw, 56px)", lineHeight: 1.08 }}
        >
          Archive → Channels → Screen.
          <br />
          Simple by design.
        </h1>
        <p className="mt-5 max-w-[620px] text-[17px] leading-[1.65] text-white/65">
          Recall separates two worlds that ordinary technology mixes together: a private workspace
          where the family curates from anywhere, and a calm screen at home that opens with a single
          number or printed card.
        </p>
      </section>

      {/* Part 1: Three ways the person opens a channel */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
            PART 1 · AT HOME
          </p>
          <h2 className="mt-3 text-[28px] font-normal text-white sm:text-[36px]">
            Three familiar ways in. Zero menus.
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WAYS_IN.map((item) => (
              <div
                key={item.num}
                className="rounded-[20px] p-7"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                  {item.num}
                </span>
                <h3 className="mt-3 text-[19px] font-medium text-white">{item.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-white/60">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Interactive Channel 00 Overview */}
          <div className="mt-12">
            <div
              className="overflow-hidden rounded-[22px]"
              style={{
                border: "1px solid rgba(255, 255, 255, 0.14)",
                boxShadow: "0 36px 90px rgba(0, 0, 0, 0.6)",
              }}
            >
              <RealDisplayFrame mode="overview" />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {RESERVED.map((r) => (
                <div
                  key={r.num}
                  className="flex items-start gap-4 rounded-[16px] p-4"
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <span className="font-mono text-[18px] font-medium text-[#e29a68]">{r.num}</span>
                  <div>
                    <div className="text-[14.5px] font-medium text-white">{r.label}</div>
                    <p className="mt-0.5 text-[13px] leading-[1.5] text-white/55">{r.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Part 2: Everyday routines & step-by-step guides */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                MORE THAN PHOTOGRAPHS
              </p>
              <h2 className="mt-3 text-[28px] font-normal leading-[1.16] text-white sm:text-[34px]">
                Everyday routines, one calm step at a time.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[16px] leading-[1.7] text-white/65">
                Channels are not only photo albums. Families also build quiet visual guides for
                making morning tea, using the coffee machine, or recognising visitors — plus video
                messages and favourite songs. Try stepping through Channel 11 below.
              </p>
            </div>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[22px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "0 36px 90px rgba(0, 0, 0, 0.6)",
            }}
          >
            <RealDisplayFrame mode="guide" />
          </div>
        </div>
      </section>

      {/* Part 3: Behind the scenes — the private family workspace */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                PART 2 · FOR THE FAMILY
              </p>
              <h2 className="mt-3 text-[28px] font-normal leading-[1.16] text-white sm:text-[34px]">
                Curate remotely. Syncs automatically.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[16px] leading-[1.7] text-white/65">
                Relatives sign in from their own phone or computer, upload photographs, write short
                captions, link printed Recall cards, or send a monthly postcard straight to her
                letterbox. The living-room screen stays updated automatically and keeps a local copy
                so an internet hiccup never interrupts her.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div
              className="overflow-hidden rounded-[20px]"
              style={{ border: "1px solid rgba(255, 255, 255, 0.12)" }}
            >
              <img
                src="/site/captures/workspace-overview.png"
                alt="Recall family workspace overview showing live screen status and family missions"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
            <div
              className="overflow-hidden rounded-[20px]"
              style={{ border: "1px solid rgba(255, 255, 255, 0.12)" }}
            >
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
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-white/18"
              style={{
                background: "rgba(226, 154, 104, 0.22)",
                border: "1px solid rgba(226, 154, 104, 0.48)",
              }}
            >
              See pricing
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/family"
              className="inline-flex h-[46px] items-center gap-2 px-4 text-[14.5px] font-medium text-white/78 transition-colors hover:text-white"
            >
              Read more for families
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
