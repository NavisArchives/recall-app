import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { Wordmark } from "@/components/Wordmark";

const INK = "#181715";
const PAPER = "#faf9f6";
const FIELD_BG = "#f0efeb";
const ACCENT = "#c87941";
const DOOR_PHOTO = "/site/login-horizon.jpg";

export function SignInPage() {
  const navigate = useNavigate();
  const { signInFamily, signInDemo } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  const [code, setCode] = useState("");

  /*
   * The public demo, when this server has one (DEMO_FAMILY_EMAIL). Asked, not
   * assumed: a family's own server shows no demo button at all.
   */
  const [demoAvailable, setDemoAvailable] = useState(false);
  useEffect(() => {
    let live = true;
    api
      .get<{ enabled: boolean }>("/family/demo")
      .then((res) => live && setDemoAvailable(res.enabled === true))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  async function handleDemo() {
    setBusy(true);
    setError(null);
    try {
      const { next } = await signInDemo();
      navigate(next || "/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The demo is not available right now.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const typed = needsCode ? code.replace(/\s+/g, "") : undefined;
      const { next } = await signInFamily(email.trim(), password, typed);
      navigate(next || "/profiles", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      if ((err as { code?: string } | null)?.code === "needs_code") {
        setNeedsCode(true);
        setCode("");
      } else {
        setPassword("");
        setNeedsCode(false);
        setCode("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="relative isolate flex h-full min-h-0 w-full flex-col overflow-y-auto"
      style={{ ["--accent" as string]: ACCENT, background: "#142430" }}
    >
      {/* Full-bleed blurred horizon backdrop matching the crisp artwork inside the card */}
      <img
        src={DOOR_PHOTO}
        alt=""
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover object-center"
        style={{
          filter: "blur(18px) saturate(1.12) brightness(0.95)",
          transform: "scale(1.08)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(110% 90% at 50% 45%, rgba(16, 30, 42, 0.08) 0%, rgba(12, 22, 32, 0.34) 100%)",
        }}
      />

      {/* Top-left corner: in normal flow so it never collides with the card on square/narrow screens */}
      <header className="relative z-20 flex w-full flex-none items-center gap-3 px-4 pt-4 sm:gap-4 sm:px-7 sm:pt-6">
        <Link
          to="/welcome"
          aria-label="Back to home"
          title="Back"
          className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-white/85 transition-all hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.9} aria-hidden />
        </Link>
        <div
          className="flex min-w-0 items-center gap-3.5"
          style={{ textShadow: "0 1px 12px rgba(0, 0, 0, 0.35)" }}
        >
          <Wordmark size={22} style={{ color: "#ffffff", ["--accent" as string]: "#e29a68" }} />
          <span
            className="hidden text-[11.5px] leading-[1.3] text-white/75 sm:inline"
            style={{
              fontFamily: 'Georgia, "Iowan Old Style", "Palatino Linotype", Palatino, serif',
            }}
          >
            A living memory archive.
            <br />
            One archive. One family.
          </span>
        </div>
      </header>

      {/* Main centered region: floats cleanly below the header with guaranteed breathing room */}
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-6 sm:px-8 sm:py-8">
        {/* Centered white-framed floating split card matching the reference */}
        <div
          className="grid w-full max-w-[920px] overflow-hidden rounded-[26px] p-2.5 sm:p-3 lg:min-h-[540px] lg:grid-cols-[46fr_54fr]"
          style={{
            background: PAPER,
            boxShadow: "0 34px 90px rgba(10, 22, 34, 0.36)",
          }}
        >
          {/* Left half: crisp artwork framed inside the white mat border */}
          <div className="relative h-[180px] w-full overflow-hidden rounded-[18px] sm:h-[220px] lg:h-full">
            <img
              src={DOOR_PHOTO}
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </div>

        {/* Right half: airy editorial login panel */}
        <div
          className="relative flex flex-col justify-between px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10"
          style={{ color: INK }}
        >
          {/* Middle block: headline + clean inputs */}
          <div className="my-auto py-4">
            <p
              className="text-[15.5px] font-medium"
              style={{ color: "rgba(24, 23, 21, 0.82)" }}
            >
              Sign in to
            </p>
            <h1
              className="mt-1.5 text-[36px] font-normal leading-[1.06] sm:text-[42px]"
              style={{
                color: INK,
                fontFamily: 'Georgia, "Iowan Old Style", "Palatino Linotype", Palatino, serif',
                letterSpacing: "-0.025em",
              }}
            >
              Where Memories
              <br />
              Come Alive
            </h1>

            <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3">
              <div>
                <label className="sr-only" htmlFor="email">
                  Family email
                </label>
                <input
                  id="email"
                  type="email"
                  autoFocus
                  required
                  autoComplete="email"
                  inputMode="email"
                  spellCheck={false}
                  placeholder="Enter family email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[44px] w-full rounded-[10px] border border-transparent px-4 text-[14.5px] outline-none transition-colors placeholder:text-[color:rgba(24,23,21,0.4)] focus:border-[#c87941]"
                  style={{ background: FIELD_BG, color: INK }}
                />
              </div>

              <div className="relative">
                <label className="sr-only" htmlFor="password">
                  Family password
                </label>
                <input
                  id="password"
                  type={reveal ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter family password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-[44px] w-full rounded-[10px] border border-transparent pl-4 pr-16 text-[14.5px] outline-none transition-colors placeholder:text-[color:rgba(24,23,21,0.4)] focus:border-[#c87941]"
                  style={{ background: FIELD_BG, color: INK }}
                />
                <button
                  type="button"
                  onClick={() => setReveal((r) => !r)}
                  aria-label={reveal ? "Hide the password" : "Show the password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-80"
                  style={{ color: "rgba(24, 23, 21, 0.48)" }}
                >
                  {reveal ? "Hide" : "Show"}
                </button>
              </div>

              {needsCode && (
                <div>
                  <label className="sr-only" htmlFor="code">
                    Authenticator code
                  </label>
                  <input
                    id="code"
                    autoFocus
                    required
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    pattern="[0-9 ]*"
                    maxLength={7}
                    placeholder="Authenticator code (123 456)"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="h-[44px] w-full rounded-[10px] border border-transparent px-4 font-mono text-[14.5px] tracking-[0.22em] outline-none transition-colors placeholder:font-sans placeholder:tracking-normal placeholder:text-[color:rgba(24,23,21,0.4)] focus:border-[#c87941]"
                    style={{ background: FIELD_BG, color: INK }}
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="text-[13px] leading-[1.45]" style={{ color: "#b33620" }}>
                  {error}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-end gap-2.5">
                {demoAvailable && (
                  <button
                    type="button"
                    onClick={handleDemo}
                    disabled={busy}
                    className="pressable h-[40px] rounded-full px-6 text-[14px] font-medium transition-colors hover:bg-black/5 disabled:opacity-45"
                    style={{ color: INK, border: "1px solid rgba(24, 23, 21, 0.22)" }}
                  >
                    Try the demo
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="pressable h-[40px] rounded-full px-7 text-[14px] font-medium text-white transition-opacity hover:opacity-92 disabled:opacity-45"
                  style={{ background: ACCENT }}
                >
                  {busy ? "Signing in…" : "Sign in"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Quiet secondary actions written in white directly beneath the card */}
      <div
        className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-white/85"
        style={{ textShadow: "0 1px 10px rgba(0, 0, 0, 0.45)" }}
      >
        <span>
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-white underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </span>
        <span aria-hidden className="text-white/40">
          ·
        </span>
        <button
          type="button"
          onClick={() => navigate("/forgot-password")}
          className="text-white/90 underline-offset-4 transition-colors hover:text-white hover:underline"
        >
          Forgot password?
        </button>
      </div>
      </div>
    </div>
  );
}
