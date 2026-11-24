import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const STEPS = [
  {
    num: "01",
    title: "Sit together with the photographs",
    body: "Scanning alone only saves paper. We sit with the family to record the names, places, years, and stories while they are still remembered.",
  },
  {
    num: "02",
    title: "Careful high-resolution scanning",
    body: "Loose prints, albums, and handwritten notes on the back of photographs are digitised gently and organised into clear numbered channels.",
  },
  {
    num: "03",
    title: "Delivered into Recall + offline export",
    body: "Every photograph arrives captioned and dated in your private Recall archive, alongside a standalone offline archive your family keeps forever.",
  },
];

const INCLUDED = [
  "In-person or guided family story session to capture names, places, and context",
  "High-resolution digitisation of printed albums and loose photographs",
  "Captions, dates, and people structured into ready-to-open Recall channels",
  "Complete offline archive export yours to keep permanently",
];

export function ArchiveServicePage() {
  useEffect(() => {
    document.title = "Home Archive Service — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1140px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
          HOME ARCHIVE SERVICE · €450
        </p>
        <h1
          className="mt-4 max-w-[820px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.5vw, 56px)", lineHeight: 1.08 }}
        >
          A photograph outlives
          <br />
          the memory of it.
        </h1>
        <p className="mt-5 max-w-[620px] text-[17px] leading-[1.65] text-white/65">
          Scanning a shoebox of photos only preserves half of what a family thinks it is saving. We
          help you capture both the photographs and the stories behind them — and turn them into a
          living Recall archive.
        </p>
      </section>

      {/* Three steps */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-[22px] p-7"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                  {step.num}
                </span>
                <h2 className="mt-3 text-[20px] font-medium text-white">{step.title}</h2>
                <p className="mt-3 text-[14.5px] leading-[1.68] text-white/60">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What is included + price */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                ONE COMPLETE SESSION · €450
              </p>
              <h2 className="mt-3 text-[28px] font-normal leading-[1.16] text-white sm:text-[36px]">
                Every story kept beside its photograph.
              </h2>

              <ul className="mt-7 flex flex-col gap-3.5">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] text-white/75">
                    <Check
                      size={16}
                      className="mt-1 flex-none text-[#e29a68]"
                      strokeWidth={2.2}
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/request-invitation"
                  className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-white/18"
                  style={{
                    background: "rgba(226, 154, 104, 0.22)",
                    border: "1px solid rgba(226, 154, 104, 0.48)",
                  }}
                >
                  Book a conversation
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex h-[46px] items-center gap-2 px-4 text-[14.5px] font-medium text-white/78 transition-colors hover:text-white"
                >
                  See Recall pricing
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div
                className="overflow-hidden rounded-[22px]"
                style={{
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: "0 30px 80px rgba(0, 0, 0, 0.58)",
                }}
              >
                <img
                  src="/site/captures/workspace-shelf.png"
                  alt="Finished Recall archive organised into numbered channels"
                  loading="lazy"
                  className="block w-full object-cover"
                  style={{ aspectRatio: "16 / 10" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
