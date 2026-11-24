import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const ROLES = [
  {
    badge: "ADMIN",
    title: "Primary family administrator",
    body: "Creates and organises channels, invites relatives and carers, links printed Recall cards, manages screen settings, and can export the complete offline archive anytime.",
  },
  {
    badge: "CO-AUTHOR",
    title: "Relatives & caregivers",
    body: "Join by personal invitation and 6-digit PIN. Upload photos from their phone, add captions, record brief video messages, and pick up small family missions.",
  },
  {
    badge: "AT HOME",
    title: "The person at the screen",
    body: "Opens numbered channels by keypad or printed card. Never sees admin menus, settings, passwords, or anyone’s private email or phone number.",
  },
];

const PRIVACY = [
  "Private to one family — never indexed, never public, never social media.",
  "Contact details (emails, phone numbers) stay strictly inside admin views and never reach the living-room screen.",
  "No cameras, no surveillance scoring, no health claims — just the memories your family places there.",
  "Full offline archive export included so your family always owns every photograph and caption.",
];

export function FamilyPage() {
  useEffect(() => {
    document.title = "For families — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1140px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
          FOR FAMILIES &amp; CAREGIVERS
        </p>
        <h1
          className="mt-4 max-w-[800px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.5vw, 56px)", lineHeight: 1.08 }}
        >
          You became curator, caregiver,
          <br />
          and tech support at once.
        </h1>
        <p className="mt-5 max-w-[620px] text-[17px] leading-[1.65] text-white/65">
          Recall gives the whole family a calm, shared way to contribute — and gives the person at
          home a measure of independence to revisit their own life whenever they wish.
        </p>
      </section>

      {/* Roles */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
            CLEAR ROLES FOR EVERY GENERATION
          </p>
          <h2 className="mt-3 text-[28px] font-normal text-white sm:text-[36px]">
            Everyone contributes. Nobody gets overwhelmed.
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ROLES.map((role) => (
              <div
                key={role.badge}
                className="rounded-[22px] p-7"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <span className="inline-block rounded-full bg-white/[0.08] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#e29a68]">
                  {role.badge}
                </span>
                <h3 className="mt-4 text-[19px] font-medium text-white">{role.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-white/60">{role.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real workspace showcase */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="max-w-[620px]">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
              SHARED ACROSS DISTANCES
            </p>
            <h2 className="mt-3 text-[28px] font-normal text-white sm:text-[36px]">
              Small missions keep the archive alive.
            </h2>
            <p className="mt-3 text-[16px] leading-[1.65] text-white/62">
              A daughter in another city can caption five old holiday photos on Sunday afternoon; a
              grandson can add a two-minute video hello. Within seconds, both are ready on the
              living-room screen.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div
              className="overflow-hidden rounded-[20px]"
              style={{ border: "1px solid rgba(255, 255, 255, 0.12)" }}
            >
              <img
                src="/site/captures/workspace-shelf.png"
                alt="Recall Memory Shelf showing numbered family channels"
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
                alt="Recall Overview showing live display status and shared family missions"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & ownership */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div
            className="rounded-[24px] p-8 sm:p-10"
            style={{
              background: "rgba(255, 255, 255, 0.035)",
              border: "1px solid rgba(255, 255, 255, 0.09)",
            }}
          >
            <div className="flex items-center gap-3 text-[#e29a68]">
              <ShieldCheck size={20} strokeWidth={1.8} aria-hidden />
              <span className="font-mono text-[11px] tracking-[0.18em]">
                PRIVACY &amp; OWNERSHIP
              </span>
            </div>
            <h2 className="mt-3 text-[26px] font-normal text-white sm:text-[32px]">
              Your family’s memories stay yours.
            </h2>

            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {PRIVACY.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-3 text-[15px] leading-[1.6] text-white/70"
                >
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#e29a68]" />
                  <span>{line}</span>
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
                Request an invitation
                <ArrowRight size={15} aria-hidden />
              </Link>
              <Link
                to="/archive-service"
                className="inline-flex h-[46px] items-center gap-2 px-4 text-[14.5px] font-medium text-white/78 transition-colors hover:text-white"
              >
                Need help scanning old photo boxes?
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
