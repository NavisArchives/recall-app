import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveChannelPath } from "@/lib/channelRouting";
import { useDarkMode } from "@/lib/DarkModeContext";

const DOUBLE_ENTER_WINDOW_MS = 500;
const INPUT_RESET_DELAY_MS = 2500;
const NAVIGATE_DELAY_MS = 400;

export function useGlobalKeyboardControls() {
  const navigate = useNavigate();
  const { toggle } = useDarkMode();
  const [typedDigits, setTypedDigits] = useState("");

  const lastEnterAtRef = useRef(0);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    function clearBufferSoon() {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = setTimeout(() => setTypedDigits(""), INPUT_RESET_DELAY_MS);
    }

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTypingInField =
        target &&
        (["INPUT", "TEXTAREA", "SELECT", "OPTION"].includes(target.tagName) ||
          target.isContentEditable);
      if (isTypingInField) return;

      if (event.key === "Enter") {
        const now = Date.now();
        if (now - lastEnterAtRef.current < DOUBLE_ENTER_WINDOW_MS) {
          toggle();
          lastEnterAtRef.current = 0;
        } else {
          lastEnterAtRef.current = now;
        }
        return;
      }

      if (/^[0-9]$/.test(event.key)) {
        setTypedDigits((prev) => (prev.length >= 2 ? event.key : prev + event.key));
        clearBufferSoon();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, [toggle]);

  useEffect(() => {
    if (typedDigits.length !== 2) return;
    const timeout = setTimeout(() => {
      const path = resolveChannelPath(typedDigits);
      if (path) navigate(path);
      setTypedDigits("");
    }, NAVIGATE_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [typedDigits, navigate]);

  return { typedDigits };
}
