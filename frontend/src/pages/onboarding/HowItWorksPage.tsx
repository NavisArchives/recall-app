import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";
import { RealDisplayFrame } from "./components/RealDisplayFrame";

const REQUIREMENTS = [
  {
    title: "Display or device",
    body: "A living-room screen, tablet, or dedicated Recall display running the kiosk view.",
  },
  {
    title: "Remote or NFC cards",
    body: "A standard numeric keypad/remote, or physical NFC cards tapped on a USB reader.",
  },
  {
    title: "Internet connection",
    body: "Syncs new family additions automatically while keeping a local snapshot ready.",
  },
  {
    title: "Private family accounts",
    body: "One private family key plus personal PIN-protected profiles for relatives and carers.",
  },
];

export function HowItWorksPage() {
  useEffect(() => {
    document.title = "How it works — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">HOW IT WORKS</p>
        <h1
          className="mt-4 max-w-[760px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.4vw, 56px)", lineHeight: 1.08 }}
        >
          A familiar screen.
          <br />
          A simpler way to stay connected.
        </h1>
        <p className="mt-5 max-w-[580px] text-[17px] leading-[1.6] text-white/62">
          Families gather memories in a private workspace. Recall turns them into numbered channels
          that open effortlessly at home.
        </p>
      </section>

      {/* Step 01 */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1160px] gap-8 px-6 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
              01 · CREATE THE ARCHIVE
            </p>
            <h2 className="mt-3 text-[26px] font-normal leading-[1.2] text-white sm:text-[32px]">
              One private family key.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[16px] leading-[1.7] text-white/65">
              Recall is set up family by family. Once invited, you create your private archive, add
              the person Recall is for, and invite relatives or carers with their own PIN-protected
              profiles. Nothing is ever public.
            </p>
            <Link
              to="/request-invitation"
              className="mt-6 inline-flex items-center gap-2 text-[14.5px] font-medium text-[#e29a68] transition-opacity hover:opacity-80"
            >
              Request an invitation
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Step 02 */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                02 · ADD CONTENT
              </p>
              <h2 className="mt-3 text-[26px] font-normal leading-[1.2] text-white sm:text-[32px]">
                Photos, videos, and everyday guides.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[16px] leading-[1.7] text-white/65">
                Each channel holds one kind of memory: a captioned photo album, a video message from
                a relative, or a calm step-by-step routine. Family members upload from any phone or
                computer.
              </p>
            </div>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[22px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 30px 80px rgba(0, 0, 0, 0.55)",
            }}
          >
            <img
              src="/site/captures/workspace-overview.png"
              alt="Recall family workspace Overview showing channels, memories, and missions"
              loading="lazy"
              className="block w-full object-cover"
              style={{ aspectRatio: "16 / 10" }}
            />
          </div>
        </div>
      </section>

      {/* Step 03 */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                03 · PHYSICAL ACCESS
              </p>
              <h2 className="mt-3 text-[26px] font-normal leading-[1.2] text-white sm:text-[32px]">
                Numbered channels &amp; NFC cards.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[16px] leading-[1.7] text-white/65">
                Every channel carries a two-digit number (01, 03, 11). Link a channel to a physical
                NFC card — or send a printed monthly postcard — so laying the card on the reader
                opens that memory immediately.
              </p>
            </div>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[22px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 30px 80px rgba(0, 0, 0, 0.55)",
            }}
          >
            <img
              src="/site/captures/workspace-cards.png"
              alt="Recall Connected Cards registry showing NFC cards linked to numbered channels"
              loading="lazy"
              className="block w-full object-cover"
              style={{ aspectRatio: "16 / 10" }}
            />
          </div>
        </div>
      </section>

      {/* Step 04 */}
      <section className="border-t border-white/[0.08] py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                04 · AT HOME
              </p>
              <h2 className="mt-3 text-[26px] font-normal leading-[1.2] text-white sm:text-[32px]">
                Built for comfort across the room.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[16px] leading-[1.7] text-white/65">
                The living-room screen never scrolls like a webpage, never shows passwords or admin
                menus, and never exposes private contact details. Just calm, high-contrast memories.
              </p>
            </div>
          </div>

          <div
            className="mt-10 overflow-hidden rounded-[22px]"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "0 36px 90px rgba(0, 0, 0, 0.62)",
            }}
          >
            <RealDisplayFrame mode="overview" />
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
            05 · WHAT YOU NEED
          </p>
          <h2 className="mt-3 text-[26px] font-normal text-white sm:text-[34px]">
            Simple setup at home.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {REQUIREMENTS.map((item) => (
              <div
                key={item.title}
                className="rounded-[20px] p-6"
                style={{
                  background: "rgba(255, 255, 255, 0.035)",
                  border: "1px solid rgba(255, 255, 255, 0.09)",
                }}
              >
                <h3 className="text-[17px] font-medium text-white">{item.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-white/58">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link
              to="/pricing"
              className="inline-flex h-[44px] items-center gap-2 rounded-[10px] px-6 text-[14px] font-medium text-white transition-all hover:bg-white/16"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
              }}
            >
              See pricing
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              to="/request-invitation"
              className="inline-flex h-[44px] items-center gap-2 px-4 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
            >
              Request an invitation
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
