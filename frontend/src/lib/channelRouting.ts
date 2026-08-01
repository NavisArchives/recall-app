// Maps a 2-digit channel number to its route. A handful of numbers are
// reserved for special pages instead of pointing at /channel/:number.
export function resolveChannelPath(rawNumber: string): string {
  const number = rawNumber.padStart(2, "0");

  switch (number) {
    case "00":
      return "/overview";
    case "98":
      return "/";
    case "99":
      return "/admin";
    case "10":
      return "/social";
    case "11":
      return "/steps";
    default:
      return `/channel/${number}`;
  }
}
