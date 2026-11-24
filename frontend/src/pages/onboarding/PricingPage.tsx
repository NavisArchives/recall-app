import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PublicPageShell } from "./components/PublicShell";

const TIERS = [
  {
    name: "Recall",
    subtitle: "On a screen you already own",
    setup: "€75",
    setupNote: "one-time setup",
    monthly: "€25 / month",
    annual: "or €275 / year (1 month free, incl. 21% VAT)",
    featured: false,
    points: [
      "Private family archive with unlimited contributors",
      "Numbered channels for photos, videos, and everyday guides",
      "Monthly printed postcard mailed straight to their door",
      "Full offline archive export included anytime",
    ],
  },
  {
    name: "Recall Dock",
    subtitle: "With dedicated living-room hub & card reader",
    setup: "Confirmed at invoice",
    setupNote: "hardware + setup",
    monthly: "€25 / month",
    annual: "or €275 / year (1 month free, incl. 21% VAT)",
    featured: true,
    points: [
      "Everything in Recall, pre-configured for the living room",
      "Plug-and-play media hub with connected NFC card reader",
      "Physical NFC cards linked to numbered channels",
      "Direct setup support for your family",
    ],
  },
];

export function PricingPage() {
  useEffect(() => {
    document.title = "Pricing — Recall";
  }, []);

  return (
    <PublicPageShell>
      <section className="mx-auto max-w-[1160px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#e29a68]">PRICING</p>
        <h1
          className="mt-4 max-w-[760px] font-normal tracking-[-0.028em] text-white"
          style={{ fontSize: "clamp(34px, 4.4vw, 56px)", lineHeight: 1.08 }}
        >
          One private archive.
          <br />
          Two simple ways to bring it home.
        </h1>
        <p className="mt-5 max-w-[580px] text-[17px] leading-[1.6] text-white/62">
          Both options include the same private family archive and monthly subscription. Payment is
          handled by personal invoice — no surprise renewals.
        </p>
      </section>

      <section className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-[1160px] px-6 sm:px-10">
          <div className="grid gap-6 lg:grid-cols-2">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className="flex flex-col rounded-[24px] p-8 sm:p-10"
                style={{
                  background: tier.featured
                    ? "linear-gradient(160deg, rgba(226,154,104,0.11) 0%, rgba(255,255,255,0.03) 100%)"
                    : "rgba(255, 255, 255, 0.035)",
                  border: tier.featured
                    ? "1px solid rgba(226, 154, 104, 0.36)"
                    : "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="text-[26px] font-medium text-white">{tier.name}</h2>
                    <p className="mt-1 text-[14.5px] text-white/58">{tier.subtitle}</p>
                  </div>
                </div>

                <div className="mt-8 border-y border-white/[0.08] py-6">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[32px] font-normal tracking-[-0.02em] text-white">
                      {tier.monthly}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-white/55">{tier.annual}</p>
                  <p className="mt-3 font-mono text-[11.5px] tracking-[0.08em] text-[#e29a68]">
                    {tier.setup} · {tier.setupNote}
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
                    className="inline-flex h-[44px] items-center gap-2 rounded-[10px] px-6 text-[14px] font-medium text-white transition-all hover:bg-white/18"
                    style={{
                      background: tier.featured
                        ? "rgba(226, 154, 104, 0.2)"
                        : "rgba(255, 255, 255, 0.08)",
                      border: tier.featured
                        ? "1px solid rgba(226, 154, 104, 0.45)"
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

          <p className="mt-10 text-[14px] text-white/48">
            Need help digitising shoeboxes of printed photographs?{" "}
            <Link to="/archive-service" className="text-white/80 underline-offset-4 hover:underline">
              Explore the Archive Service →
            </Link>
          </p>
        </div>
      </section>
    </PublicPageShell>
  );
}
