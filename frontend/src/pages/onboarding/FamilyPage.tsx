import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, ShieldCheck, Sliders, Users } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";
import { FamilyWorkspaceShowcase } from "./components/FamilyWorkspaceShowcase";

const PILLARS = [
  {
    icon: Users,
    title: "The whole family builds it together",
    body: "Invite brothers, sisters, grandchildren, and trusted carers. Everyone adds photographs, voice notes, and stories from their own phone — while one family admin keeps the screen calm and uncluttered.",
  },
  {
    icon: Sliders,
    title: "Channels & cards organised in seconds",
    body: "Assign any memory a simple two-digit number, link it to a printed NFC card with one tap, and update captions or photos remotely whenever you like — no visits needed for tech support.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design, exportable forever",
    body: "No public profiles, no algorithms, no ads, and no cloud lock-in. Your family owns every photograph and voice recording, and can export a standalone offline archive anytime.",
  },
];

export function FamilyPage() {
  useEffect(() => {
    document.title = "What you see — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* ── 1. HERO: Creator, caregiver, and tech support at once ────────── */}
      <section className="px-6 pb-14 pt-8 sm:px-10 sm:pt-12">
        <div className="mx-auto max-w-[1260px]">
          <div className="max-w-[820px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              WHAT YOU SEE · THE FAMILY WORKSPACE
            </p>
            <h1
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(36px, 4.8vw, 60px)", lineHeight: 1.06 }}
            >
              You become creator, caregiver,{" "}
              <span className="pub-serif-italic text-white/92">and tech support at once.</span>
            </h1>
            <p className="mt-5 max-w-[680px] text-[16.5px] leading-[1.68] text-white/70">
              When someone you love is living with dementia, you shouldn’t also have to maintain
              fragile tablets and passwords. Recall gives the whole family one quiet workspace —
              add pictures, voice messages, recipes, and instructions from anywhere, and her
              living-room screen stays effortless.
            </p>
          </div>

          {/* Interactive crisp workspace showcase (replaces blurry static screenshot) */}
          <div className="mt-10">
            <FamilyWorkspaceShowcase />
          </div>
        </div>
      </section>

      {/* ── 2. THREE PILLARS FOR FAMILIES ────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[1260px]">
          <div className="max-w-[660px]">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              BUILT FOR REAL FAMILIES
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
            >
              Simple enough for a busy Sunday evening.{" "}
              <span className="pub-serif-italic text-white/90">Calm enough for every day.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="pub-luxe-card rounded-[22px] p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.05] text-[#e29a68]">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 text-[19px] font-medium text-white">{pillar.title}</h3>
                  <p className="mt-3 text-[14.5px] leading-[1.7] text-white/65">{pillar.body}</p>
                </div>
              );
            })}
          </div>

          {/* Quiet offline ownership note */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-white/[0.08] bg-white/[0.02] px-6 py-4 text-[13.5px] text-white/65">
            <span className="inline-flex items-center gap-2.5">
              <Download size={15} className="text-[#e29a68]" />
              Every family archive can be downloaded as a self-contained offline keepsake at any
              time — it always belongs to you.
            </span>
            <Link
              to="/privacy"
              className="font-mono text-[11px] tracking-[0.14em] text-[#e29a68] hover:underline"
            >
              READ PRIVACY PROMISE →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3. NEXT STEP BRIDGE ──────────────────────────────────────────── */}
      <section className="border-t border-white/[0.07] px-6 py-20 sm:px-10">
        <div className="mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-6 rounded-[24px] border border-white/10 bg-white/[0.02] p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">WHY WE BUILT IT</p>
            <h2 className="pub-editorial mt-2 text-[26px] font-normal text-white sm:text-[32px]">
              Born in one living room, lived with for six months.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/story"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] bg-[#c87941] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-[#d5864e]"
            >
              Read our story
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex h-[46px] items-center gap-2 rounded-[11px] border border-white/15 bg-white/[0.05] px-5 text-[14.5px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
