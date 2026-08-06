import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { SubjectProfile } from "@/types";

/** Contextual status shown in the top-right of the header, set by the active page. */
export interface DisplayStatus {
  hint?: string;
  current?: number;
  total?: number;
}

interface DisplayContextValue {
  backdrop: string | null;
  setBackdrop: (url: string | null) => void;
  status: DisplayStatus | null;
  setStatus: (status: DisplayStatus | null) => void;
  /**
   * Whose screen this is — her familiar first name, from this archive's own
   * settings.
   *
   * Null while it loads, and null if it cannot be read. Every screen that
   * greets her must cope with that by greeting her without a name, because
   * the one thing worse than an impersonal hello is a hello addressed to
   * somebody else's mother.
   */
  subjectName: string | null;
}

const DisplayContext = createContext<DisplayContextValue | null>(null);

export function DisplayProvider({ children }: { children: ReactNode }) {
  const [backdrop, setBackdrop] = useState<string | null>(null);
  const [status, setStatus] = useState<DisplayStatus | null>(null);

  /*
   * Fetched once, here, rather than by each screen that wants it.
   *
   * The settings row is the archive's own — a device session is enough to
   * read it — and the display asks rarely: the subject's name does not
   * change while she is looking at it.
   */
  const { data: subject } = useQuery({
    queryKey: ["display-subject"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const value = useMemo(
    () => ({
      backdrop,
      setBackdrop,
      status,
      setStatus,
      subjectName: subject?.display_name?.trim() || null,
    }),
    [backdrop, status, subject]
  );

  return (
    <DisplayContext.Provider value={value}>
      {backdrop && (
        <div className="recall-backdrop" style={{ backgroundImage: `url(${backdrop})` }} />
      )}
      <div className="recall-scrim" />
      {children}
    </DisplayContext.Provider>
  );
}

export function useDisplay() {
  const ctx = useContext(DisplayContext);
  if (!ctx) throw new Error("useDisplay must be used within a DisplayProvider");
  return ctx;
}
