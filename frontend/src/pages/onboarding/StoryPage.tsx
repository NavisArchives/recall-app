import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HeartHandshake, ShieldOff, Sparkles } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const PRINCIPLES = [
  {
    icon: ShieldOff,
    title: "No cameras. No passive monitoring.",
    body: "Recall is not a surveillance system and never tracks, scores, or diagnoses health. It is a calm living-room archive — nothing more, nothing less.",
  },
  {
    icon: Sparkles,
    title: "Only real memories from real people.",
    body: "We never generate synthetic faces or fabricated stories. Everything on her screen was chosen and placed there by the people who love her.",
  },
  {
    icon: HeartHandshake,
    title: "Evidence over trends.",
    body: "We tested two voice assistants in a real home — one demanded step-by-step confirmations, the other couldn’t follow half-sentences. Familiar keys and printed cards worked.",
  },
];

export function StoryPage() {
  useEffect(() => {
    document.title = "Our story — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* ── 1. HERO: Authentic Founder Origin ────────────────────────────── */}
      <section className="px-6 pb-20 pt-8 sm:px-10 sm:pt-12">
        <div className="mx-auto grid max-w-[1220px] items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              OUR STORY · BELGIUM
            </p>
            <h1
              className="pub-editorial mt-4 font-normal text-white"
              style={{ fontSize: "clamp(36px, 4.7vw, 58px)", lineHeight: 1.08 }}
            >
              Three years ago, my neighbour started losing her memory —{" "}
              <span className="pub-serif-italic text-white/92">
                and with it, access to her own life.
              </span>
            </h1>
            <p className="mt-6 max-w-[620px] text-[16.5px] leading-[1.75] text-white/72">
              Her photographs, her music, her family’s messages — all of it still existed. She just
              couldn’t reach it anymore. Every modern device assumes you remember which app, which
              folder, which password, and which menu. Dementia removes exactly that.
            </p>
            <p className="mt-4 max-w-[620px] text-[16.5px] leading-[1.75] text-white/85">
              The memories still exist. Access is what breaks.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="pub-luxe-card overflow-hidden rounded-[24px] p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px]">
                <img
                  src="/site/christine-window.jpg"
                  alt="Morning light through white curtains in a quiet living room"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 55%, rgba(10, 12, 16, 0.84) 100%)",
                  }}
                />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#e29a68]">
                    THE FIRST HOME · 6 MONTHS
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.5] text-white/85">
                    15 personalised channels built and opened independently in a real living room.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. SIX MONTHS IN A REAL HOME ─────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1000px]">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
            LIVING WITH IT EVERY DAY
          </p>
          <blockquote
            className="pub-editorial mt-4 font-normal text-white"
            style={{ fontSize: "clamp(28px, 3.8vw, 48px)", lineHeight: 1.15 }}
          >
            “It’s as if I were using{" "}
            <span className="pub-serif-italic text-[#f0c29e]">my television.”</span>
          </blockquote>

          <div className="mt-8 grid gap-8 text-[15.5px] leading-[1.78] text-white/70 md:grid-cols-2">
            <p>
              Instead of guessing in a lab, we built Recall and lived with it in a real home for
              six months. Over time, her family created fifteen personal channels — holidays,
              favourite songs, family afternoons, and gentle daily notes — each assigned a simple
              two-digit number.
            </p>
            <p>
              We also learned honestly what fails. Two mainstream voice assistants failed her: one
              kept asking for step-by-step confirmations while she spoke in full sentences, and the
              other couldn’t follow her half-sentences. Familiar keys on a familiar screen — and a
              printed photograph she could hold in her hand — did not fail.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. WHAT WE REFUSE TO BUILD ───────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1220px]">
          <div className="max-w-[660px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              OUR CONVICTIONS
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.5vw, 42px)", lineHeight: 1.12 }}
            >
              Built with dignity,{" "}
              <span className="pub-serif-italic text-white/90">never like medical software.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="pub-luxe-card rounded-[22px] p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.05] text-[#e29a68]">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 text-[19px] font-medium text-white">{p.title}</h3>
                  <p className="mt-3 text-[14.5px] leading-[1.7] text-white/66">{p.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. CLOSING INVITATION ────────────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10">
        <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-6 rounded-[24px] border border-white/10 bg-white/[0.02] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
              FOUNDING FAMILIES
            </p>
            <h2 className="pub-editorial mt-2 text-[26px] font-normal text-white sm:text-[32px]">
              Proven in one home. Now opening to founding families.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/request"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] bg-[#c87941] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-[#d5864e]"
            >
              Request an invitation
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] border border-white/15 bg-white/[0.05] px-5 text-[14.5px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
