import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const STEPS = [
  {
    num: "01",
    title: "Sit together with the photographs",
    body: "Scanning alone only saves the image. We sit with the family to capture the names, places, dates, and small stories while they are still remembered.",
  },
  {
    num: "02",
    title: "High-resolution digitisation",
    body: "Loose prints, albums, and handwritten notes on the back of photos are scanned carefully and organised into clear channels.",
  },
  {
    num: "03",
    title: "Ready on the living-room screen",
    body: "Every photograph arrives in your private Recall archive with its caption, date, and people — plus a complete offline export you keep forever.",
  },
];

export function ArchiveServicePage() {
  useEffect(() => {
    document.title = "Archive service — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">ARCHIVE SERVICE</p>
        <h1
          className="mt-4 max-w-[780px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.4vw, 56px)", lineHeight: 1.08 }}
        >
          A photograph outlives
          <br />
          the memory of it.
        </h1>
        <p className="mt-5 max-w-[600px] text-[17px] leading-[1.6] text-white/62">
          We help families turn boxes of printed photographs into a structured, captioned living
          archive — preserving both the pictures and the stories behind them.
        </p>
      </section>

      {/* Three steps */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-[20px] p-7"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                  {step.num}
                </span>
                <h2 className="mt-3 text-[20px] font-medium text-white">{step.title}</h2>
                <p className="mt-3 text-[14.5px] leading-[1.65] text-white/60">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual example */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                THE FINISHED ARCHIVE
              </p>
              <h2 className="mt-3 text-[28px] font-normal leading-[1.18] text-white sm:text-[34px]">
                Every story kept beside its photograph.
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.7] text-white/62">
                Once digitised, every channel is immediately ready on the living-room screen and in
                the family workspace, and yours to export as a standalone offline archive anytime.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/request-invitation"
                  className="inline-flex h-[44px] items-center gap-2 rounded-[10px] px-6 text-[14px] font-medium text-white transition-all hover:bg-white/16"
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.22)",
                  }}
                >
                  Book a conversation
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex h-[44px] items-center gap-2 px-4 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
                >
                  See pricing
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="overflow-hidden rounded-[22px]"
                style={{
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: "0 30px 80px rgba(0, 0, 0, 0.58)",
                }}
              >
                <img
                  src="/site/captures/workspace-shelf.png"
                  alt="Finished Recall family archive organised into numbered channels"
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
