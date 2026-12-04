import { useEffect, useRef, useState } from "react";
import { NOTICE_EVENT } from "@/lib/notice";

/** The toast behind `showNotice`: one line, top centre, gone after a few seconds. */
export function NoticeToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    function onNotice(event: Event) {
      const text = (event as CustomEvent<string>).detail;
      if (!text) return;
      setMessage(text);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(null), 3200);
    }
    window.addEventListener(NOTICE_EVENT, onNotice);
    return () => {
      window.removeEventListener(NOTICE_EVENT, onNotice);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-5 z-[1000] flex justify-center px-4"
    >
      {message && (
        <div
          role="status"
          className="pointer-events-auto rounded-full px-5 py-2.5 text-[14px] font-medium text-white shadow-lg"
          style={{ background: "rgba(24, 23, 21, 0.92)", backdropFilter: "blur(12px)" }}
        >
          {message}
        </div>
      )}
    </div>
  );
}
