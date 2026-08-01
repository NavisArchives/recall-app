import { Link } from "react-router-dom";
import { Moon } from "lucide-react";
import { useGlobalKeyboardControls } from "@/hooks/useGlobalKeyboardControls";
import { useNfcListener } from "@/hooks/useNfcListener";
import { useDarkMode } from "@/lib/DarkModeContext";

export function Header() {
  const { typedDigits } = useGlobalKeyboardControls();
  const { isDark } = useDarkMode();
  useNfcListener();

  return (
    <>
      <header className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Recall
        </Link>
        {isDark && <Moon className="h-5 w-5 text-muted-foreground" aria-hidden />}
      </header>

      {typedDigits.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <span className="text-[12rem] font-bold leading-none text-white tabular-nums">
            {typedDigits}
          </span>
        </div>
      )}
    </>
  );
}
