import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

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
}

const DisplayContext = createContext<DisplayContextValue | null>(null);

export function DisplayProvider({ children }: { children: ReactNode }) {
  const [backdrop, setBackdrop] = useState<string | null>(null);
  const [status, setStatus] = useState<DisplayStatus | null>(null);

  const value = useMemo(
    () => ({ backdrop, setBackdrop, status, setStatus }),
    [backdrop, status]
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
