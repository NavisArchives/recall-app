import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const TIERS = [
  {
    name: "Recall",
    subtitle: "On a screen you already own",
    setup: "€75 one-time setup",
    monthly: "€25 / month",
    annual: "or €275 / year (1 month free, incl. 21% VAT)",
    featured: false,
    points: [
      "Private family archive with unlimited relatives & carers",
      "Numbered channels for photos, videos, music, and routines",
      "A printed Recall card mailed to her letterbox every month",
      "Full offline archive export included anytime",
    ],
  },
  {
    name: "Recall Dock",
    subtitle: "With dedicated living-room hub, keypad & card reader",
    setup: "Hardware charge confirmed at invoice",
    monthly: "€25 / month",
    annual: "or €275 / year (1 month free, incl. 21% VAT)",
    featured: true,
    points: [
      "Everything in Recall, pre-configured for the living room",
      "Plug-and-play Recall Dock with tactile keypad and card reader",
      "Printed Recall cards linked directly to numbered channels",
      "Personal onboarding and setup support for your family",
    ],
  },
];

export function PricingPage() {
  useEffect(() => {
    document.title = "Pricing — Recall";
  }, []);

  return (
    <PublicPageShell>
      <section className="mx-auto max-w-[1140px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">PRICING</p>
        <h1
          className="mt-4 max-w-[780px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.5vw, 56px)", lineHeight: 1.08 }}
        >
          One private archive.
          <br />
          Two simple ways to bring it home.
        </h1>
        <p className="mt-5 max-w-[600px] text-[17px] leading-[1.65] text-white/65">
          Both options include the exact same private archive and monthly subscription. Founding
          families are onboarded personally by invoice — no automated checkout traps.
        </p>
      </section>

      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div className="grid gap-6 lg:grid-cols-2">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className="flex flex-col rounded-[24px] p-8 sm:p-10"
                style={{
                  background: tier.featured
                    ? "linear-gradient(160deg, rgba(226,154,104,0.12) 0%, rgba(255,255,255,0.03) 100%)"
                    : "rgba(255, 255, 255, 0.035)",
                  border: tier.featured
                    ? "1px solid rgba(226, 154, 104, 0.36)"
                    : "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <h2 className="text-[26px] font-medium text-white">{tier.name}</h2>
                <p className="mt-1 text-[14.5px] text-white/58">{tier.subtitle}</p>

                <div className="mt-7 border-y border-white/[0.08] py-6">
                  <div className="text-[32px] font-normal tracking-[-0.02em] text-white">
                    {tier.monthly}
                  </div>
                  <p className="mt-1 text-[13.5px] text-white/55">{tier.annual}</p>
                  <p className="mt-3 font-mono text-[11.5px] tracking-[0.08em] text-[#e29a68]">
                    {tier.setup}
                  </p>
                </div>

                <ul className="mt-7 flex flex-1 flex-col gap-3.5">
                  {tier.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-[15px] text-white/75">
                      <Check
                        size={16}
                        className="mt-1 flex-none text-[#e29a68]"
                        strokeWidth={2.2}
                        aria-hidden
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9">
                  <Link
                    to="/request-invitation"
                    className="inline-flex h-[46px] items-center gap-2 rounded-[10px] px-6 text-[14.5px] font-medium text-white transition-all hover:bg-white/18"
                    style={{
                      background: tier.featured
                        ? "rgba(226, 154, 104, 0.22)"
                        : "rgba(255, 255, 255, 0.08)",
                      border: tier.featured
                        ? "1px solid rgba(226, 154, 104, 0.48)"
                        : "1px solid rgba(255, 255, 255, 0.18)",
                    }}
                  >
                    Request an invitation
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Optional Home Archive Service banner */}
          <div
            className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[22px] p-7 sm:flex-row sm:items-center sm:p-8"
            style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.09)",
            }}
          >
            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#e29a68]">
                OPTIONAL · €450 ONE-TIME
              </p>
              <h3 className="mt-1.5 text-[20px] font-medium text-white">Home Archive Service</h3>
              <p className="mt-1.5 max-w-[600px] text-[14.5px] leading-[1.6] text-white/60">
                Have boxes of printed photographs? We sit with your family, scan them carefully,
                capture the names and stories behind them, and deliver them straight into Recall.
              </p>
            </div>
            <Link
              to="/archive-service"
              className="inline-flex h-[42px] flex-none items-center gap-2 rounded-[10px] px-5 text-[14px] font-medium text-white/85 transition-colors hover:bg-white/12 hover:text-white"
              style={{
                background: "rgba(255, 255, 255, 0.07)",
                border: "1px solid rgba(255, 255, 255, 0.16)",
              }}
            >
              Learn more
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
