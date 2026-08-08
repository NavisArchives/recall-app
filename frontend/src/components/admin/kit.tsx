import { Search } from "lucide-react";

/**
 * The 20a kit.
 *
 * Every core page is this handful of primitives arranged differently, so they
 * live here once. The alternative — each page carrying its own rounded card
 * and its own cream panel — is how a design system becomes six design systems
 * that almost agree.
 *
 * Values are the design file's, not approximations: the surfaces, radii and
 * borders below are lifted from the frames rather than eyeballed.
 */

/**
 * The dark rounded surface every bento cell and page card sits on.
 *
 * It forwards whatever else it is given to the element. That is not
 * politeness: a card tagged `data-placeholder` had its tag swallowed here,
 * so three registered holders on Insights were invisible to
 * `document.querySelectorAll("[data-placeholder]")` — the audit that is
 * supposed to be the last word on what is real. A wrapper that quietly eats
 * attributes can make the register lie.
 */
export function BentoCard({
  className = "",
  children,
  style,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={`box-border rounded-[26px] ${className}`}
      style={{
        background: "rgba(255,255,255,.045)",
        border: "1px solid rgba(255,255,255,.09)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * A light panel on the dark ground — "a list within a card".
 *
 * The frames use it for the thing being celebrated or worked through: the
 * mission list, a finished mission, the invite code, a nudge. It is the one
 * place the palette inverts, which is what makes it read as important.
 */
export function CreamInset({
  className = "",
  children,
  style,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={`box-border rounded-[18px] ${className}`}
      style={{ background: "#efeae2", color: "var(--on-cream)", ...style }}
    >
      {children}
    </div>
  );
}

/** The page's name, what it is, and its one primary action. */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  /*
    On a phone the actions drop under the title rather than fighting it for
    the row (M101). The 44px title is a desktop size — at 375 it filled the
    width on its own and pushed the actions off the right edge, so the
    primary action of the page was unreachable. Smaller type and a stacked
    row cost nothing on the desktop, where the `md:` values are the frame's.
  */
  return (
    <div className="flex flex-none flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
      <div className="min-w-0">
        <h1
          className="text-[30px] font-light leading-[1.05] md:text-[44px]"
          style={{ color: "var(--cream)", letterSpacing: "-.01em" }}
        >
          {title}
        </h1>
        {subtitle && (
          <div className="mt-2 text-[13px] md:mt-3" style={{ color: "rgba(242,241,238,.6)" }}>
            {subtitle}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 md:flex-none md:flex-nowrap">
          {actions}
        </div>
      )}
    </div>
  );
}

/** The cream call to action — one per page, as the frames have it. */
export function PrimaryPill({
  children,
  onClick,
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="rounded-full px-5 py-[13px] text-[13px] font-medium leading-none disabled:opacity-40"
      style={{ background: "var(--cream)", color: "var(--on-cream)" }}
    >
      {children}
    </button>
  );
}

/** A quiet bordered pill — the secondary verb beside the primary one. */
export function GhostPill({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full px-5 py-[13px] text-[13px] leading-none"
      style={{ border: "1px solid rgba(255,255,255,.16)", color: "rgba(242,241,238,.85)" }}
    >
      {children}
    </button>
  );
}

/** The rounded find-a-thing field. */
export function SearchField({
  placeholder,
  value,
  onChange,
  width = 280,
}: {
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
  width?: number;
}) {
  return (
    <label
      className="flex h-[46px] items-center gap-2.5 rounded-full px-[18px]"
      style={{
        width,
        background: "rgba(255,255,255,.06)",
        border: "1px solid rgba(255,255,255,.14)",
      }}
    >
      <Search size={14} strokeWidth={1.7} style={{ color: "rgba(242,241,238,.6)" }} aria-hidden />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-[13px] outline-none placeholder:font-light placeholder:italic"
        style={{ color: "var(--cream)" }}
      />
    </label>
  );
}

/** A labelled stat, in one of the frames' three weights. */
export function StatPill({
  label,
  children,
  tone = "quiet",
  width,
  pushRight = false,
}: {
  label: string;
  children: React.ReactNode;
  tone?: "accent" | "quiet" | "outline";
  width?: number;
  pushRight?: boolean;
}) {
  const tones = {
    accent: { background: "var(--accent)", color: "#fff" },
    quiet: { background: "rgba(255,255,255,.09)", color: "var(--cream)" },
    outline: { border: "1px solid rgba(255,255,255,.16)", color: "rgba(242,241,238,.85)" },
  } as const;

  return (
    <div
      style={{
        ...(width ? { width, flex: "none" } : null),
        ...(pushRight ? { marginLeft: "auto" } : null),
      }}
    >
      <div
        className="px-1 pb-2 font-mono text-[9px] tracking-[0.14em]"
        style={{ color: "rgba(242,241,238,.6)" }}
      >
        {label}
      </div>
      <div
        className="rounded-full px-5 py-[13px] text-[13px] font-medium leading-none"
        style={tones[tone]}
      >
        {children}
      </div>
    </div>
  );
}

/** The small mono caption the frames use above a group. */
export const CAPS = "font-mono text-[10px] tracking-[0.16em]";
