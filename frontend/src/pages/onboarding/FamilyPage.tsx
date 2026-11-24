import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const ROLES = [
  {
    badge: "ADMIN",
    title: "Primary administrator",
    body: "Creates and organises channels, invites relatives and carers, links printed Recall cards, manages screen settings, and exports the complete offline archive anytime.",
  },
  {
    badge: "CO-AUTHOR",
    title: "Relatives & caregivers",
    body: "Join by personal invitation and 6-digit PIN. Upload photographs from their phone, add captions, record brief video messages, and complete small family missions.",
  },
  {
    badge: "AT HOME",
    title: "The person at the screen",
    body: "Opens numbered channels by keypad or printed card. Never sees admin menus, passwords, settings, or anyone’s private email or phone number.",
  },
];

const PRIVACY = [
  "Private to one household — never indexed, never public, never social media.",
  "Private contact details stay strictly inside admin views and never reach the living-room screen.",
  "No cameras, no surveillance scoring, no health claims — only the memories your family places there.",
  "Complete offline archive export included so your family always owns every photograph and caption.",
];

export function FamilyPage() {
  useEffect(() => {
    document.title = "For families — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Split Editorial Hero: Clear family story (left) + Tactile Archive Prints (right) */}
      <section className="mx-auto max-w-[1220px] px-6 pb-20 pt-10 sm:px-10 sm:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">
              FOR FAMILIES &amp; CAREGIVERS
            </p>
            <h1
              className="pub-editorial mt-3.5 font-normal text-white"
              style={{ fontSize: "clamp(34px, 4.2vw, 54px)", lineHeight: 1.07 }}
            >
              You became curator, caregiver,{" "}
              <span className="pub-serif-italic text-white/90">and tech support at once.</span>
            </h1>
            <p className="mt-5 text-[16px] leading-[1.68] text-white/65">
              Recall shares that work gently across the whole family — and gives the person at home
              the independence to revisit their own memories whenever they wish.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/request-invitation"
                className="inline-flex h-[46px] items-center gap-2 rounded-[12px] px-6 text-[14px] font-medium text-white transition-all hover:brightness-110"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(226,154,104,0.34) 0%, rgba(226,154,104,0.2) 100%)",
                  border: "1px solid rgba(226, 154, 104, 0.52)",
                }}
              >
                Request an invitation
                <ArrowRight size={15} aria-hidden />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex h-[46px] items-center gap-2 px-4 text-[14px] font-medium text-white/78 transition-colors hover:text-white"
              >
                See how it works
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </div>

          {/* Right: Tactile family memory card preview (real sanitized archive photos) */}
          <div className="lg:col-span-6">
            <div className="pub-luxe-card overflow-hidden rounded-[24px] p-4 sm:p-5">
              <div className="overflow-hidden rounded-[16px]">
                <img
                  src="/site/sicily.jpg"
                  alt="Summer in Sicily family archive photograph"
                  className="block h-[280px] w-full object-cover sm:h-[320px]"
                />
              </div>
              <div className="mt-4 flex items-end justify-between gap-4 px-1">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#e29a68]">
                    CHANNEL 03 · ADDED BY DAUGHTER · SUMMER 1994
                  </span>
                  <p className="mt-1.5 text-[15px] leading-[1.5] text-white/88">
                    “Afternoon by the water in Sicily — colourful boats lined up along the beach.”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="border-t border-white/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
            CLEAR ROLES FOR EVERY GENERATION
          </p>
          <h2
            className="pub-editorial mt-3 font-normal text-white"
            style={{ fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: 1.12 }}
          >
            Everyone contributes.{" "}
            <span className="pub-serif-italic text-white/88">Nobody gets overwhelmed.</span>
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ROLES.map((role) => (
              <div key={role.badge} className="pub-luxe-card rounded-[22px] p-7">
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

      {/* Real workspace captures */}
      <section className="border-t border-white/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="max-w-[600px]">
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">
              SHARED ACROSS DISTANCES
            </p>
            <h2
              className="pub-editorial mt-3 font-normal text-white"
              style={{ fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: 1.12 }}
            >
              Small missions keep{" "}
              <span className="pub-serif-italic text-white/88">the archive alive.</span>
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-white/62">
              A daughter in another city can caption five old holiday photos on Sunday afternoon; a
              grandson can add a short video hello. Within seconds, both appear on the living-room
              screen.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="pub-frame">
              <img
                src="/site/captures/workspace-shelf.png"
                alt="Recall Memory Shelf showing numbered family channels"
                loading="lazy"
                className="block w-full object-cover"
                style={{ aspectRatio: "16 / 10" }}
              />
            </div>
            <div className="pub-frame">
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
      <section className="border-t border-white/[0.08] py-20 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="pub-luxe-card rounded-[24px] p-8 sm:p-10">
            <div className="flex items-center gap-2.5 text-[#e29a68]">
              <ShieldCheck size={18} strokeWidth={1.8} aria-hidden />
              <span className="font-mono text-[11px] tracking-[0.18em]">
                PRIVACY &amp; OWNERSHIP
              </span>
            </div>
            <h2 className="pub-editorial mt-3 text-[26px] font-normal text-white sm:text-[32px]">
              Your family’s memories{" "}
              <span className="pub-serif-italic text-white/88">stay yours.</span>
            </h2>

            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {PRIVACY.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-3 text-[14.5px] leading-[1.65] text-white/70"
                >
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#e29a68]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
