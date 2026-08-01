import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * The blurred photo behind every screen. Channels set it to their current
 * media, so the background follows whatever Christine is looking at.
 */
interface BackdropContextValue {
  image: string | null;
  setImage: (url: string | null) => void;
}

const BackdropContext = createContext<BackdropContextValue | null>(null);

export function BackdropProvider({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<string | null>(null);

  return (
    <BackdropContext.Provider value={{ image, setImage }}>
      {image && <div className="recall-backdrop" style={{ backgroundImage: `url(${image})` }} />}
      <div className="recall-scrim" />
      {children}
    </BackdropContext.Provider>
  );
}

export function useBackdrop() {
  const ctx = useContext(BackdropContext);
  if (!ctx) throw new Error("useBackdrop must be used within a BackdropProvider");
  return ctx;
}
