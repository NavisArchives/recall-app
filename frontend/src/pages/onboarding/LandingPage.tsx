import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Wordmark } from "@/components/Wordmark";

export function LandingPage() {
  useEffect(() => {
    document.title = "Recall — We are updating our website";
  }, []);

  return (
    <div className="relative isolate flex h-dvh w-full flex-col justify-between overflow-hidden bg-[#10202b] text-white antialiased">
      {/* Full-bleed horizon artwork with the lone silhouette figure */}
      <img
        src="/site/login-horizon.jpg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      {/* Gentle atmospheric vignette keeping the silhouette crisp and text legible */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(10, 22, 32, 0.42) 0%, rgba(10, 22, 32, 0.16) 44%, rgba(10, 20, 30, 0.28) 78%, rgba(8, 16, 24, 0.56) 100%)",
        }}
      />

      {/* Top bar: RECALL. left, frosted-glass Log in right */}
      <header className="relative z-10 mx-auto flex h-[84px] w-full max-w-[1360px] items-center justify-between px-6 sm:px-10">
        <Wordmark
          size={23}
          style={{
            color: "#ffffff",
            ["--accent" as string]: "#e29a68",
          }}
        />

        <Link
          to="/login"
          className="inline-flex h-[38px] items-center rounded-[10px] px-5 text-[13.5px] font-medium text-white transition-all hover:bg-white/20"
          style={{
            background: "rgba(255, 255, 255, 0.12)",
            border: "1px solid rgba(255, 255, 255, 0.26)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
          }}
        >
          Log in
        </Link>
      </header>

      {/* Center message positioned cleanly in the upper sky above the figure */}
      <div className="relative z-10 mx-auto -mt-28 flex max-w-[760px] flex-1 flex-col items-center justify-start px-6 pt-[10vh] text-center sm:pt-[12vh]">
        <p
          className="font-mono text-[11px] tracking-[0.24em] text-white/80"
          style={{ textShadow: "0 1px 12px rgba(8, 18, 28, 0.35)" }}
        >
          RECALL · PERSONAL LIFE ARCHIVE
        </p>

        <h1
          className="mt-4 font-light tracking-[-0.025em] text-white"
          style={{
            fontSize: "clamp(34px, 5vw, 60px)",
            lineHeight: 1.08,
            textShadow: "0 4px 28px rgba(8, 18, 28, 0.38)",
          }}
        >
          We are updating{" "}
          <span
            className="italic"
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontWeight: 400,
            }}
          >
            our website.
          </span>
        </h1>

        <p
          className="mt-4 max-w-[480px] text-[15.5px] leading-[1.65] text-white/85 sm:text-[17px]"
          style={{ textShadow: "0 2px 14px rgba(8, 18, 28, 0.32)" }}
        >
          We’ll be back shortly. Existing families can sign in anytime.
        </p>
      </div>

      {/* Quiet bottom bar */}
      <footer className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between px-6 py-6 text-[12.5px] text-white/65 sm:px-10">
        <span>Recall · Private family memory archive</span>
        <nav aria-label="Footer links" className="flex items-center gap-5">
          <Link to="/privacy" className="transition-colors hover:text-white">
            Privacy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-white">
            Terms
          </Link>
          <Link to="/login" className="font-medium text-white transition-opacity hover:opacity-80">
            Log in
          </Link>
        </nav>
      </footer>
    </div>
  );
}
