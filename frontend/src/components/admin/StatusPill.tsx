/** A member's state as a small colored pill: active, pending, or inactive. */
export function StatusPill({ status }: { status?: string }) {
  if (!status) return null;
  const styles: Record<string, { background: string; color: string }> = {
    active: { background: "oklch(0.72 0.16 150 / .25)", color: "oklch(0.85 0.12 150)" },
    pending: { background: "var(--accent-tint)", color: "var(--accent-soft)" },
    deactivated: { background: "rgba(255,255,255,.08)", color: "var(--fg-faint)" },
  };
  const label: Record<string, string> = {
    active: "active",
    pending: "pending",
    deactivated: "inactive",
  };
  return (
    <span className="rounded-full px-3 py-1 text-xs" style={styles[status] ?? styles.pending}>
      {label[status] ?? status}
    </span>
  );
}
