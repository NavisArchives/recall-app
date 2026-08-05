/**
 * A filled circle of initials when there is no photograph — a person, not a
 * placeholder asking for one.
 */
export function InitialsAvatar({ name, size }: { name: string; size: number }) {
  const initials = name
    .split(/\s+/)
    .filter((part) => part && part.toLowerCase() !== "de")
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");

  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size / 2.8 }}
      className="flex flex-none items-center justify-center rounded-full bg-white/10 font-medium"
    >
      {initials || "?"}
    </span>
  );
}
