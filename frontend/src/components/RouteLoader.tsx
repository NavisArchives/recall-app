import { Wordmark } from "@/components/Wordmark";

/**
 * Calm breathing loading state for lazy route boundaries.
 *
 * Delayed by 120ms in CSS so preloaded/cached navigations never flash a loader,
 * while genuine cold loads feel intentional and refined.
 */
export function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="recall-loader-wrap flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-4"
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        <span
          aria-hidden
          className="recall-loader-ring absolute inset-0 rounded-full"
          style={{ border: "1.5px solid rgba(var(--accent-channels), 0.35)" }}
        />
        <span
          aria-hidden
          className="recall-loader-dot h-2.5 w-2.5 rounded-full"
          style={{ background: "var(--accent, #e29a68)" }}
        />
      </div>
      <Wordmark size={14} style={{ color: "var(--cream, #f5f4f0)", opacity: 0.72 }} />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
