import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Guide } from "@/components/Guide";
import type { Step } from "@/types";

/**
 * The legacy `steps` table, shown through the shared guide (M91).
 *
 * This page owned the only copy of the guide layout, which is why a real
 * instruction channel could not wear it. The layout now lives in `Guide`;
 * what remains here is the fetch and the shape-mapping, and that is all this
 * page ever was besides the presentation.
 *
 * (Channel 11 reaching real guides, and retiring this table, is M92.)
 */
export function Steps() {
  const { data: steps, isLoading, isError } = useQuery({
    queryKey: ["steps"],
    queryFn: () => api.get<Step[]>("/steps"),
  });

  const step = steps?.[0];
  const items = step?.step_items ?? [];

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Loading…</p>;
  }

  if (isError || !step) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <p className="t-title">No guide yet.</p>
      </div>
    );
  }

  return (
    <Guide
      label={step.name}
      steps={items.map((item) => ({
        id: item.id,
        text: item.description,
        imageUrl: item.image_url,
      }))}
    />
  );
}
