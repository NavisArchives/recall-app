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
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden pb-[30px] pt-2">
      <OverviewMasthead />
      <OverviewBento />
    </div>
  );
}
