import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

interface DarkModeContextValue {
  isDark: boolean;
  toggle: () => void;
  backgroundImage: string | null;
  setBackgroundImage: (url: string | null) => void;
}

const DarkModeContext = createContext<DarkModeContextValue | null>(null);

export function DarkModeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((prev) => !prev), []);

  return (
    <DarkModeContext.Provider value={{ isDark, toggle, backgroundImage, setBackgroundImage }}>
      {isDark && backgroundImage && (
        <div className="dark-backdrop" style={{ backgroundImage: `url(${backgroundImage})` }} />
      )}
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  const ctx = useContext(DarkModeContext);
  if (!ctx) throw new Error("useDarkMode must be used within a DarkModeProvider");
  return ctx;
}
