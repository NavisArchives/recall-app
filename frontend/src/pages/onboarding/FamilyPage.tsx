import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const ROLES = [
  {
    badge: "ADMIN",
    title: "Administrators",
    body: "Create and edit any channel, invite family members, link NFC cards, manage display settings, and export the complete archive at any time.",
  },
  {
    badge: "CO-AUTHOR",
    title: "Family & carers",
    body: "Join with a personal invitation and PIN. Add photographs, captions, video messages, and guides from any phone or laptop.",
  },
  {
    badge: "AT HOME",
    title: "The person at the screen",
    body: "Opens numbered channels by remote, keypad, or NFC card. Never sees administrative menus, passwords, or private contact details.",
  },
];

const MOMENTS = [
  {
    title: "Caption a photograph from another city",
    body: "A short note written from abroad appears right beneath the photograph at home, in large clear type.",
  },
  {
    title: "Record a brief video hello",
    body: "Familiar voices and faces stay a single tap away — without needing to answer a call.",
  },
  {
    title: "Keep everyday routines reassuring",
    body: "Step-by-step visual guides turn small daily tasks into calm, one-step-at-a-time screens.",
  },
];

export function FamilyPage() {
  useEffect(() => {
    document.title = "For families — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">FOR FAMILIES</p>
        <h1
          className="mt-4 max-w-[740px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.4vw, 56px)", lineHeight: 1.08 }}
        >
          A family archive,
          <br />
          built together.
        </h1>
        <p className="mt-5 max-w-[580px] text-[17px] leading-[1.6] text-white/62">
          Everyone in the family holds a piece of the story. Recall brings those contributions into
          one calm, private place — wherever everyone lives.
        </p>
      </section>

      {/* Roles */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
            ROLES &amp; PERMISSIONS
          </p>
          <h2 className="mt-3 text-[26px] font-normal text-white sm:text-[34px]">
            Clear boundaries for everyone.
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ROLES.map((role) => (
              <div
                key={role.badge}
                className="rounded-[20px] p-6"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <span className="inline-block rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#e29a68]">
                  {role.badge}
                </span>
                <h3 className="mt-4 text-[19px] font-medium text-white">{role.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-white/60">{role.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real workspace captures */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">THE WORKSPACE</p>
          <h2 className="mt-3 text-[26px] font-normal text-white sm:text-[34px]">
            Organised around channels, not folders.
          </h2>
          <p className="mt-3 max-w-[600px] text-[16px] leading-[1.65] text-white/60">
            Browse the Memory Shelf, open any channel to add photos and captions, or pick up a
            shared family mission.
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div
              className="overflow-hidden rounded-[20px]"
              style={{ border: "1px solid rgba(255, 255, 255, 0.12)" }}
            >
              <img
                src="/site/captures/workspace-shelf.png"
                alt="Recall Memory Shelf showing numbered channels"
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
                src="/site/captures/workspace-overview.png"
                alt="Recall Overview showing live display status and missions"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Moments */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-8 md:grid-cols-3">
            {MOMENTS.map((m) => (
              <div key={m.title} className="border-t border-white/10 pt-6">
                <h3 className="text-[18px] font-medium text-white">{m.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-white/58">{m.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link
              to="/request-invitation"
              className="inline-flex h-[44px] items-center gap-2 rounded-[10px] px-6 text-[14px] font-medium text-white transition-all hover:bg-white/16"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
              }}
            >
              Request an invitation
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex h-[44px] items-center gap-2 px-4 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
            >
              See how it works
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
