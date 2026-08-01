// Maps a 2-digit channel number to its route. A few numbers are reserved for
// special display pages. Admin is deliberately NOT reachable this way: scanner
// and keyboard input must never be able to open the management UI.
export function resolveChannelPath(rawNumber: string): string | null {
  if (!/^\d{1,2}$/.test(rawNumber)) return null;

  const number = rawNumber.padStart(2, "0");

  switch (number) {
    case "00":
      return "/overview";
    case "98":
      return "/";
    case "10":
      return "/social";
    case "11":
      return "/steps";
    default:
      return `/channel/${number}`;
  }
}
