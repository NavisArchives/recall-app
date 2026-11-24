import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/Wordmark";
import { preloadRoute } from "@/lib/preload";
import { SELLER, sellerIsRegistered, sellerRegion } from "@/lib/seller";
import "../publicSite.css";

const NAV_ITEMS = [
  { to: "/how-it-works", label: "How it works" },
  { to: "/family", label: "For families" },
  { to: "/archive-service", label: "Archive service" },
  { to: "/pricing", label: "Pricing" },
] as const;

export function PublicNav({ overlay = false }: { overlay?: boolean; tone?: "light" | "dark" }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={overlay ? "relative z-30 w-full" : "sticky top-0 z-30 w-full"}
      style={
        overlay
          ? undefined
          : {
              background: "rgba(12, 13, 16, 0.72)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            }
      }
    >
      <div className="mx-auto grid h-[82px] w-full max-w-[1360px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 sm:px-10">
        {/* Left: bigger RECALL. wordmark directly on the background */}
        <Link
          to="/welcome"
          className="inline-flex w-fit items-baseline gap-2.5"
          aria-current={pathname === "/" || pathname === "/welcome" ? "page" : undefined}
        >
          <Wordmark
            size={23}
            style={{
              color: "#ffffff",
              ["--accent" as string]: "#e29a68",
            }}
          />
        </Link>

        {/* Center: clean plain navigation links — no card/box around them */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => preloadRoute(item.to)}
                onFocus={() => preloadRoute(item.to)}
                aria-current={active ? "page" : undefined}
                className="relative py-1 text-[14px] tracking-[0.01em] transition-colors hover:text-white"
                style={{
                  color: active ? "#ffffff" : "rgba(255, 255, 255, 0.78)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 -bottom-1 h-[1.5px] rounded-full"
                    style={{ background: "#e29a68" }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: ONLY the invisible frosted-glass Log in button (+ mobile menu button) */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="hidden h-[38px] items-center rounded-[10px] px-5 text-[13.5px] font-medium text-white transition-all hover:bg-white/18 lg:inline-flex"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            Log in
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-white lg:hidden"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(12px)",
            }}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          className="border-t border-white/10 px-6 py-5 lg:hidden"
          style={{
            background: "rgba(12, 13, 16, 0.94)",
            backdropFilter: "blur(20px)",
          }}
        >
          <nav aria-label="Main navigation" className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1.5 text-[15px] text-white/85 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-2 inline-flex h-[42px] w-full items-center justify-center rounded-[10px] text-[14px] font-medium text-white"
              style={{
                background: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
              }}
            >
              Log in
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

/**
 * Shared atmospheric dark shell for subpages (/how-it-works, /family, /pricing, /archive-service):
 * subtle blurred horizon glow at top fading into #0c0d10 obsidian.
 */
export function PublicPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-dvh overflow-y-auto scroll-smooth bg-[#0c0d10] text-white antialiased">
      {/* Subtle horizon atmosphere at top of page */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden">
        <img
          src="/site/hero-horizon.jpg"
          alt=""
          aria-hidden
          className="h-full w-full object-cover object-center opacity-35"
          style={{ filter: "blur(18px) saturate(1.08)", transform: "scale(1.08)" }}
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(12,13,16,0.28) 0%, rgba(12,13,16,0.72) 58%, #0c0d10 100%)",
          }}
        />
      </div>

      <PublicNav />

      <main className="relative z-10">{children}</main>

      <PublicSiteFooter />
    </div>
  );
}

export function PublicSiteFooter() {
  const registered = sellerIsRegistered();
  const region = sellerRegion("en");

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#0c0d10] px-6 py-12 sm:px-10">
      <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline gap-3">
            <Wordmark size={18} style={{ color: "#ffffff", ["--accent" as string]: "#e29a68" }} />
            <span className="text-[13px] text-white/45">Private family memory archive.</span>
          </div>
          {registered ? (
            <p className="text-[12px] text-white/35">
              {SELLER.legalName} · {region}
            </p>
          ) : (
            <p className="text-[12px] text-white/35">
              Registered seller details appear here before the first invoice is issued.
            </p>
          )}
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/55"
        >
          <Link to="/welcome" className="transition-colors hover:text-white">
            Home
          </Link>
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} className="transition-colors hover:text-white">
              {item.label}
            </Link>
          ))}
          <Link to="/privacy" className="transition-colors hover:text-white">
            Privacy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-white">
            Terms
          </Link>
          <Link to="/login" className="font-medium text-white transition-opacity hover:opacity-80">
            Log in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
