import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const STEPS = [
  {
    num: "01",
    title: "Sit together with the photographs",
    body: "Scanning alone only saves paper. We sit with your family to capture the names, places, years, and small stories while they are still remembered.",
  },
  {
    num: "02",
    title: "High-resolution scanning",
    body: "Loose prints, delicate albums, and handwritten notes on the back of photographs are digitised carefully and grouped into clear numbered channels.",
  },
  {
    num: "03",
    title: "Delivered into Recall + offline export",
    body: "Every photograph arrives captioned and dated in your private Recall archive, alongside a standalone offline archive your family keeps forever.",
  },
];

const INCLUDED = [
  "Guided family story session to capture names, places, and dates",
  "High-resolution scanning of printed albums and loose photographs",
  "Structured into ready-to-open numbered Recall channels",
  "Standalone offline archive export yours to keep permanently",
];

export function ArchiveServicePage() {
  useEffect(() => {
    document.title = "Home Archive Service — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Split Editorial Hero: Message (left) + Tactile Story-Captured Card (right) */}
      <section className="mx-auto max-w-[1220px] px-6 pb-20 pt-10 sm:px-10 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              HOME ARCHIVE SERVICE · €450
            </p>
            <h1
              className="pub-editorial mt-3.5 font-normal text-white"
              style={{ fontSize: "clamp(34px, 4.2vw, 54px)", lineHeight: 1.07 }}
            >
              A photograph outlives{" "}
              <span className="pub-serif-italic text-white/90">the memory of it.</span>
            </h1>
            <p className="mt-5 text-[16px] leading-[1.68] text-white/65">
              Scanning a shoebox of prints only saves half of what a family thinks it is preserving.
              We sit with you to capture both the pictures and the stories behind them — delivered
              straight into Recall.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/archive-service/book"
                className="inline-flex h-[46px] items-center gap-2 rounded-[12px] px-6 text-[14px] font-medium text-white transition-all hover:brightness-110"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(226,154,104,0.34) 0%, rgba(226,154,104,0.2) 100%)",
                  border: "1px solid rgba(226, 154, 104, 0.52)",
                }}
              >
                Book a conversation
                <ArrowRight size={15} aria-hidden />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex h-[46px] items-center gap-2 px-4 text-[14px] font-medium text-white/78 transition-colors hover:text-white"
              >
                See Recall pricing
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </div>

          {/* Right: Archival record specimen showing photograph + captured metadata */}
          <div className="lg:col-span-6">
            <div className="pub-luxe-card-featured overflow-hidden rounded-[24px] p-5">
              <div className="overflow-hidden rounded-[16px]">
                <img
                  src="/site/room-terracotta.jpg"
                  alt="Digitised family photograph with preserved story context"
                  className="block h-[260px] w-full object-cover sm:h-[290px]"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4 font-mono text-[10.5px]">
                <div>
                  <span className="block text-white/40">CHANNEL</span>
                  <span className="mt-1 block text-[#e29a68]">02 · AT HOME</span>
                </div>
                <div>
                  <span className="block text-white/40">PRESERVED</span>
                  <span className="mt-1 block text-white/85">WHO · WHERE · YEAR</span>
                </div>
                <div>
                  <span className="block text-white/40">SESSION</span>
                  <span className="mt-1 block text-white/85">€450 ONE-TIME</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="border-t border-white/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.num} className="pub-luxe-card rounded-[22px] p-7">
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                  {step.num}
                </span>
                <h2 className="mt-3 text-[19px] font-medium text-white">{step.title}</h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-white/60">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What is included */}
      <section className="border-t border-white/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
                INCLUDED IN EVERY SESSION
              </p>
              <h2
                className="pub-editorial mt-3 font-normal text-white"
                style={{ fontSize: "clamp(28px, 3.4vw, 38px)", lineHeight: 1.14 }}
              >
                Every story kept{" "}
                <span className="pub-serif-italic text-white/88">beside its photograph.</span>
              </h2>

              <ul className="mt-7 flex flex-col gap-3.5">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] text-white/78">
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
            </div>

            <div className="lg:col-span-6">
              <div className="pub-frame">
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
