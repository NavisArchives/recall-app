import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { LangToggle } from "@/components/login/LangToggle";
import { PublicFooter } from "./PublicFooter";
import { Wordmark } from "@/components/Wordmark";

/**
 * The frame the secondary public pages share: the same 84px header the
 * pricing page wears (wordmark, EN·NL, back), a readable column, the footer.
 * Legal text and help live here; the landing page keeps its own composition.
 */
export function PublicPage({
  eyebrow,
  title,
  lead,
  back,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  back: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="scroll-thin flex h-full flex-col overflow-y-auto">
      <header
        className="flex h-[84px] flex-none items-center justify-between px-6 md:px-14"
        style={{ borderBottom: "1px solid rgba(var(--ink),.12)" }}
      >
        <button type="button" onClick={() => navigate("/")} className="flex items-baseline gap-3.5">
          <Wordmark size={17} />
          <span className="hidden text-[13px] font-light italic text-fg-faint sm:inline">
            A living archive
          </span>
        </button>
        <div className="flex items-center gap-4">
          <LangToggle />
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-[14px] leading-none text-fg-muted transition-colors hover:text-fg"
          >
            {back}
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[760px] flex-1 px-6 py-14 md:px-10">
        <p className="font-mono text-[11px] leading-none tracking-[0.18em] text-accent">{eyebrow}</p>
        <h1
          className="mt-5 text-[32px] font-bold leading-[1.15] md:text-[40px]"
          style={{ letterSpacing: "-.015em", textWrap: "balance" }}
        >
          {title}
        </h1>
        {lead ? (
          <p className="mt-4 text-[16px] leading-[1.65] text-fg-muted" style={{ textWrap: "pretty" }}>
            {lead}
          </p>
        ) : null}
        <div className="legal mt-10">{children}</div>
      </div>

      <PublicFooter />
    </div>
  );
}

/** A titled block of running text; the legal pages are a list of these. */
export function Clause({ n, title, children }: { n?: string; title: string; children: ReactNode }) {
  return (
    <section className="py-6 first:pt-0" style={{ borderTop: "1px solid rgba(var(--ink),.10)" }}>
      <h2 className="flex items-baseline gap-3 text-[18px] font-semibold" style={{ letterSpacing: "-.01em" }}>
        {n ? (
          <span className="font-mono text-[11px] tracking-[0.14em]" style={{ color: "rgba(var(--ink),.4)" }}>
            {n}
          </span>
        ) : null}
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3 text-[15px] leading-[1.7] text-fg-muted" style={{ textWrap: "pretty" }}>
        {children}
      </div>
    </section>
  );
}
