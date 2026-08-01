import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveChannelPath } from "@/lib/channelRouting";

const INPUT_RESET_DELAY_MS = 2500;
const NAVIGATE_DELAY_MS = 400;

/**
 * Two-digit channel entry. The NFC reader is a keyboard-emulating (HID) device,
 * so a scanned tag arrives here as ordinary keystrokes — the same path as the
 * remote's number keys.
 */
export function useGlobalKeyboardControls() {
  const navigate = useNavigate();
  const [typedDigits, setTypedDigits] = useState("");
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTypingInField =
        target &&
        (["INPUT", "TEXTAREA", "SELECT", "OPTION"].includes(target.tagName) ||
          target.isContentEditable);
      if (isTypingInField) return;

      if (!/^[0-9]$/.test(event.key)) return;

      setTypedDigits((prev) => (prev.length >= 2 ? event.key : prev + event.key));

      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = setTimeout(() => setTypedDigits(""), INPUT_RESET_DELAY_MS);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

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
