import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
  const { pathname } = useLocation();
  const [typedDigits, setTypedDigits] = useState("");
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Channel shortcuts belong to the display. In the management area a stray
  // digit would navigate away mid-form, so they are inert there.
  const enabled = !pathname.startsWith("/admin");

  useEffect(() => {
    if (!enabled) {
      setTypedDigits("");
      return;
    }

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
  }, [enabled]);

  useEffect(() => {
    if (typedDigits.length !== 2) return;

    const timeout = setTimeout(() => {
      const path = resolveChannelPath(typedDigits);
      // The card reader types these digits exactly as a hand does, so both
      // arrive here and are recorded the same way.
      if (path) navigate(path, { state: { entry: "keyboard" } });
      setTypedDigits("");
    }, NAVIGATE_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [typedDigits, navigate]);

  return { typedDigits };
}
