import { OverviewMasthead } from "@/components/admin/OverviewMasthead";
import { OverviewBento } from "@/components/admin/OverviewBento";
import { MobileOverview } from "@/mobile/MobileOverview";
import { useIsMobile } from "@/mobile/useIsMobile";

/**
 * The homepage of the management area, in the 20a system.
 *
 * Two pieces: the masthead — who is back, whose archive, how far along —
 * and the bento, which answers what her screen is doing, how long she sat
 * with it, and what the family could do next.
 *
 * The page's own data preparation is gone. Each card in the bento reads what
 * it needs, so a card can be moved or dropped without unpicking a shared
 * block of derived values at the top of the file.
 */
export function OverviewPage() {
  const isMobile = useIsMobile();
  return isMobile ? <MobileOverview /> : <OverviewDesktop />;
}

function OverviewDesktop() {
  return (
    /*
      The page fits its height first, and scrolls only as a last resort.

      The bento's rows stretch to fill whatever the viewport offers (see the
      minmax note in OverviewBento), so on any normal desktop the whole
      Overview is on screen at once, the way the frame draws it. The
      `overflow-y-auto` stays as the floor for genuinely short screens —
      below the rows' minimums the page scrolls rather than clipping, which
      is what kept the bottom row reachable on a 720px laptop (M113).
    */
    <div className="scroll-thin ring-room flex h-full min-h-0 flex-col gap-6 overflow-y-auto pb-[30px] pr-1 pt-2">
      <OverviewMasthead />
      <OverviewBento />
    </div>
  );
}
