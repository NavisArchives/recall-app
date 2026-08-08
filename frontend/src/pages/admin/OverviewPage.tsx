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
      The page scrolls (M113).

      It was `overflow-hidden` on a fixed-height workspace, which is fine at
      the 1440x900 the frame was drawn for and cuts the bottom row off at
      anything shorter — the accordions, the week strip and the mission list
      were unreachable on a 720px laptop, with nothing to scroll. M76's rule
      is an anchored frame *and* a bounded scroll region; this had the first
      and not the second.

      Whole-page scroll rather than a scrolling bento: the masthead is only
      two rows, and keeping it pinned while the cards move costs more height
      than it earns on exactly the short screens this is fixing.
    */
    <div className="scroll-thin ring-room flex h-full min-h-0 flex-col gap-6 overflow-y-auto pb-[30px] pr-1 pt-2">
      <OverviewMasthead />
      <OverviewBento />
    </div>
  );
}
