import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const TIERS = [
  {
    key: "recall",
    name: "Recall",
    badge: null,
    subtitle: "For a screen you already own at home.",
    setup: "€75 one-time setup",
    monthly: "€25",
    annual: "€275",
    featured: false,
    points: [
      "Private family archive with unlimited relatives & carers",
      "Numbered channels for photos, videos, music, and routines",
      "Printed Recall card mailed to her letterbox every month",
      "Complete offline archive export included anytime",
    ],
  },
  {
    key: "dock",
    name: "Recall Dock",
    badge: "COMPLETE HOME SETUP",
    subtitle: "Dedicated living-room hub, tactile keypad & card reader.",
    setup: "Hardware charge confirmed at invoice",
    monthly: "€25",
    annual: "€275",
    featured: true,
    points: [
      "Everything in Recall, pre-configured before arrival",
      "Plug-and-play Recall Dock with tactile numeric keypad",
      "Physical Recall cards linked directly to numbered channels",
      "Personal onboarding and living-room setup support",
    ],
  },
] as const;

const GUARANTEES = [
  { label: "Personal invoice", detail: "Founding families are onboarded one by one — never automated checkout traps." },
  { label: "21% VAT included", detail: "Every price shown is final, with zero hidden storage or contributor fees." },
  { label: "You own the archive", detail: "Export every photograph, caption, and date as an offline archive at any time." },
];

export function PricingPage() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  useEffect(() => {
    document.title = "Pricing — Recall";
  }, []);

  return (
    <PublicPageShell>
      {/* Centered compact editorial hero so pricing cards sit immediately above the fold */}
      <section className="mx-auto max-w-[1120px] px-6 pb-20 pt-10 sm:px-10 sm:pt-14">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#e29a68]">PRICING</p>
          <h1
            className="pub-editorial mt-3.5 font-normal text-white"
            style={{ fontSize: "clamp(34px, 4.4vw, 54px)", lineHeight: 1.06 }}
          >
            One private archive.{" "}
            <span className="pub-serif-italic text-white/90">Two ways home.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[540px] text-[15.5px] leading-[1.6] text-white/62">
            Same private family archive, same monthly subscription — on a screen you already own, or
            with the dedicated Recall Dock.
          </p>

          {/* Billing cadence segmented toggle */}
          <div
            role="tablist"
            aria-label="Billing cadence"
            className="mt-7 inline-flex items-center gap-1 rounded-full p-1"
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(12px)",
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={billing === "monthly"}
              onClick={() => setBilling("monthly")}
              className="rounded-full px-4 py-2 text-[13px] font-medium transition-all"
              style={
                billing === "monthly"
                  ? { background: "rgba(255, 255, 255, 0.14)", color: "#ffffff" }
                  : { color: "rgba(255, 255, 255, 0.6)" }
              }
            >
              Monthly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billing === "annual"}
              onClick={() => setBilling("annual")}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all"
              style={
                billing === "annual"
                  ? { background: "rgba(255, 255, 255, 0.14)", color: "#ffffff" }
                  : { color: "rgba(255, 255, 255, 0.6)" }
              }
            >
              <span>Annual</span>
              <span className="rounded-full bg-[#e29a68]/20 px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#e29a68]">
                1 MONTH FREE
              </span>
            </button>
          </div>
        </div>

        {/* Two luminous pricing cards — immediately visible above the fold */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {TIERS.map((tier) => (
            <div
              key={tier.key}
              className={`${tier.featured ? "pub-luxe-card-featured" : "pub-luxe-card"} flex flex-col rounded-[24px] p-8 sm:p-9`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[24px] font-medium tracking-[-0.02em] text-white">
                    {tier.name}
                  </h2>
                  <p className="mt-1 text-[14px] text-white/58">{tier.subtitle}</p>
                </div>
                {tier.badge && (
                  <span className="inline-flex flex-none items-center gap-1.5 rounded-full bg-[#e29a68]/18 px-3 py-1 font-mono text-[9.5px] tracking-[0.14em] text-[#f0c3a0]">
                    <Sparkles size={11} aria-hidden />
                    {tier.badge}
                  </span>
                )}
              </div>

              <div className="mt-7 flex items-baseline gap-2.5 border-y border-white/[0.08] py-6">
                <span className="text-[44px] font-light tracking-[-0.03em] text-white">
                  {billing === "monthly" ? tier.monthly : tier.annual}
                </span>
                <span className="text-[14px] text-white/52">
                  {billing === "monthly" ? "/ month · incl. 21% VAT" : "/ year · incl. 21% VAT"}
                </span>
              </div>

              <p className="mt-4 font-mono text-[11px] tracking-[0.1em] text-[#e29a68]">
                {tier.setup.toUpperCase()}
              </p>

              <ul className="mt-6 flex flex-1 flex-col gap-3">
                {tier.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-[14.5px] text-white/78">
                    <Check
                      size={15}
                      className="mt-1 flex-none text-[#e29a68]"
                      strokeWidth={2.2}
                      aria-hidden
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link
                  to="/request-invitation"
                  className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] text-[14px] font-medium text-white transition-all hover:brightness-110"
                  style={
                    tier.featured
                      ? {
                          background:
                            "linear-gradient(180deg, rgba(226,154,104,0.38) 0%, rgba(226,154,104,0.22) 100%)",
                          border: "1px solid rgba(226, 154, 104, 0.58)",
                        }
                      : {
                          background: "rgba(255, 255, 255, 0.08)",
                          border: "1px solid rgba(255, 255, 255, 0.16)",
                        }
                  }
                >
                  Request an invitation
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Home Archive Service callout */}
        <div className="pub-luxe-card mt-8 flex flex-col items-start justify-between gap-6 rounded-[22px] p-7 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#e29a68]">
              OPTIONAL ADD-ON · €450 ONE-TIME
            </p>
            <h3 className="mt-1.5 text-[20px] font-medium text-white">Home Archive Service</h3>
            <p className="mt-1.5 max-w-[600px] text-[14.5px] leading-[1.6] text-white/60">
              Have boxes of printed photographs? We sit with your family, scan them carefully,
              capture the names and stories behind them, and deliver them straight into Recall.
            </p>
          </div>
          <Link
            to="/archive-service"
            className="inline-flex h-[42px] flex-none items-center gap-2 rounded-[10px] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-white/14"
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.18)",
            }}
          >
            Explore archive service
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        {/* Hairline guarantees ledger */}
        <div className="mt-16 grid gap-8 border-t border-white/[0.08] pt-10 md:grid-cols-3">
          {GUARANTEES.map((g) => (
            <div key={g.label}>
              <h3 className="text-[15px] font-medium text-white">{g.label}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-white/55">{g.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </PublicPageShell>
  );
}
