import { useEffect } from "react";
import { NotebookPen } from "lucide-react";
import { useDisplay } from "@/lib/DisplayContext";

/**
 * Placeholder for the observation notebook — where caregivers will note how
 * Christine responds to each channel. Deliberately not linked from anywhere
 * yet; it exists so the route is real before the feature is.
 */
export function ObservationsPage() {
  const { setStatus } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "OBSERVATIONS" });
    return () => setStatus(null);
  }, [setStatus]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-[4vw] text-center">
      <NotebookPen className="h-12 w-12 text-fg-faint" aria-hidden />
      <h1 className="t-title uppercase">Observation notebook</h1>
      <p className="t-body max-w-xl text-fg-muted">
        A place to note how Christine responds to each channel — which memories
        light her up, and which days are harder. Coming soon.
      </p>
    </div>
  );
}
