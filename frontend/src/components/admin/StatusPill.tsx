/** A member's state as a small colored pill: active, pending, or inactive. */
export function StatusPill({ status }: { status?: string }) {
  if (!status) return null;
  /*
    The access axis, in the admin's words (043 / frame 12h).

    `remembered` is a contributor who has died, and the owner chose the warm
    amber treatment for it. It deliberately does NOT reuse the grey of
    `deactivated`: greying somebody out says "switched off, probably by
    mistake, probably fixable". This state is a fact about a person, and it
    should read as the house holding them rather than as a setting.

    The stored value and the word shown differ on purpose — `pending` is
    "invited", `deactivated` is "paused" — because the database keeps its own
    vocabulary and the family reads theirs.
  */
  const styles: Record<string, { background: string; color: string }> = {
    active: { background: "oklch(0.72 0.16 150 / .25)", color: "oklch(0.85 0.12 150)" },
    pending: { background: "var(--accent-tint)", color: "var(--accent-soft)" },
    deactivated: { background: "rgba(255,255,255,.08)", color: "var(--fg-faint)" },
    remembered: { background: "oklch(0.68 0.13 55 / 0.22)", color: "oklch(0.78 0.1 55)" },
  };
  const label: Record<string, string> = {
    active: "active",
    pending: "invited",
    deactivated: "paused",
    remembered: "remembered",
  };
  return (
    <span className="rounded-full px-3 py-1 text-xs" style={styles[status] ?? styles.pending}>
      {label[status] ?? status}
    </span>
  );
}
