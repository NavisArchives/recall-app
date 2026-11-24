import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  FileCheck2,
  Mail,
  MonitorSmartphone,
  PanelsTopLeft,
  Sparkles,
  User,
} from "lucide-react";
import { api } from "@/lib/api";
import { LockedNotice } from "@/components/admin/LockedNotice";
import { ConsentPanel } from "@/components/admin/ConsentPanel";
import { PageFrame, PageHeader } from "@/components/admin/kit";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth, isSubjectDevice } from "@/context/AuthContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { useChannels } from "@/hooks/useAdminData";
import { thumb } from "@/lib/thumb";
import type { SubjectProfile } from "@/types";
import { IMAGE_ACCEPT } from "@/lib/mediaTypes";
import { useDisplay } from "@/lib/DisplayContext";
import {
  SOLID_THEMES,
  THEME_SWATCH,
  cacheWorkspaceBackdrop,
  cacheWorkspaceTheme,
  cachedWorkspaceTheme,
  isFrostedTheme,
  isWorkspaceTheme,
  type SolidTheme,
  type WorkspaceTheme,
} from "@/lib/workspaceTheme";
import { useWorkspaceBackdrop } from "@/lib/useWorkspaceTheme";

const FIELD =
  "mt-1.5 w-full rounded-[12px] bg-[rgba(var(--ink),0.05)] px-4 py-2.5 text-[15px] outline-none focus:border-accent";
const LABEL = "font-mono text-[11px] tracking-[0.16em] text-fg-muted";
const BORDER = { border: "1px solid var(--input)" };
const PANEL = "ws-glass rounded-[20px] p-6 sm:p-7";

type SettingsSection = "profile" | "appearance" | "email" | "devices" | "consent";

const SECTIONS: {
  id: SettingsSection;
  label: string;
  hint: string;
  icon: typeof User;
}[] = [
  { id: "profile", label: "Subject profile", hint: "Name, address & notes", icon: User },
  { id: "appearance", label: "Appearance", hint: "Frosted or solid theme", icon: Sparkles },
  { id: "email", label: "Email", hint: "Invitations & test mail", icon: Mail },
  { id: "devices", label: "Devices & screen", hint: "Displays & sign out", icon: MonitorSmartphone },
  { id: "consent", label: "Consent", hint: "Standing declaration", icon: FileCheck2 },
];

/**
 * Workspace & archive settings, organised by a clear left sidebar instead of
 * one endless scroll. Every control stays one click away.
 */
export function SettingsPage() {
  const { subjectName } = useDisplay();
  const who = subjectName ?? "she";

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { isAdmin, signOut, profile, refresh: refreshSession } = useAuth();
  const { data: channels } = useChannels();
  const chosenBackdrop = useWorkspaceBackdrop();

  const [searchParams, setSearchParams] = useSearchParams();
  const rawSection = searchParams.get("section");
  const section: SettingsSection = SECTIONS.some((s) => s.id === rawSection)
    ? (rawSection as SettingsSection)
    : "profile";
  const setSection = (next: SettingsSection) => {
    setSearchParams(next === "profile" ? {} : { section: next }, { replace: true });
  };

  const [form, setForm] = useState({
    display_name: "",
    full_name: "",
    birth_date: "",
    residence: "",
    delivery_address: "",
    note: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mailResult, setMailResult] = useState<string | null>(null);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const [workspaceTheme, setWorkspaceThemeState] = useState<WorkspaceTheme>(() => {
    const t = isWorkspaceTheme(profile?.workspace_theme)
      ? profile.workspace_theme
      : cachedWorkspaceTheme();
    return t === "paper" ? "dark" : t;
  });
  const [lastSolid, setLastSolid] = useState<SolidTheme>(() =>
    workspaceTheme === "green" ? "green" : "blue"
  );
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeError, setThemeError] = useState<string | null>(null);
  const loaded = useRef(false);

  const backdropOptions = useMemo(
    () => (channels ?? []).filter((c) => Boolean(c.cover_url)),
    [channels]
  );

  async function chooseWorkspaceTheme(next: WorkspaceTheme) {
    if (!profile?.id || next === workspaceTheme) return;
    if (next === "blue" || next === "green") setLastSolid(next);
    const previous = workspaceTheme;
    setWorkspaceThemeState(next);
    cacheWorkspaceTheme(next);
    setSavingTheme(true);
    setThemeError(null);
    try {
      await api.patch(`/people/${profile.id}/theme`, { workspace_theme: next });
      await refreshSession();
    } catch (err) {
      setWorkspaceThemeState(previous);
      cacheWorkspaceTheme(previous);
      setThemeError(err instanceof Error ? err.message : "That appearance could not be saved.");
    } finally {
      setSavingTheme(false);
    }
  }

  async function handleInstallationSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  const {
    data: subject,
    isPending: subjectPending,
    isError: subjectFailed,
    refetch: refetchSubject,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });

  const { data: mail, isError: mailFailed } = useQuery({
    queryKey: ["settings-email"],
    queryFn: () => api.get<{ from: string | null; configured: boolean }>("/settings/email"),
  });

  useEffect(() => {
    if (subject && !loaded.current) {
      loaded.current = true;
      setForm({
        display_name: subject.display_name,
        full_name: subject.full_name ?? "",
        birth_date: subject.birth_date ?? "",
        residence: subject.residence ?? "",
        delivery_address: subject.delivery_address ?? "",
        note: subject.note ?? "",
      });
    }
  }, [subject]);

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.display_name.trim()) {
      setError("The display name cannot be empty.");
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (photo) {
        const body = new FormData();
        body.set("photo", photo);
        await api.post("/settings/photo", body);
        setPhoto(null);
      }
      await api.put("/settings", form);
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      await queryClient.invalidateQueries({ queryKey: ["activity"] });
      setMessage("Saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The changes could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    setMailResult("Sending…");
    try {
      const result = await api.post<{ to: string; success: boolean; reason?: string }>(
        "/people/test-email"
      );
      setMailResult(
        result.success ? `Sent to ${result.to}.` : (result.reason ?? "The email was not sent.")
      );
    } catch (err) {
      setMailResult(err instanceof Error ? err.message : "The email was not sent.");
    }
  }

  if (subjectPending || subjectFailed) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[17px]">
          {subjectPending ? "Opening…" : "This profile could not be loaded"}
        </p>
        {subjectFailed && (
          <>
            <p className="max-w-[400px] text-[13px] leading-[1.6] text-fg-muted">
              Saving now would replace the profile with an empty one — the name her screen greets
              her by among it. Nothing has been changed.
            </p>
            <button
              type="button"
              onClick={() => void refetchSubject()}
              className="pressable rounded-full px-5 py-2.5 text-[13px] font-medium"
              style={{ background: "var(--chip-on)", color: "var(--on-chip-on)" }}
            >
              Try again
            </button>
          </>
        )}
      </div>
    );
  }

  const currentPhoto = preview ?? subject?.photo_url ?? null;
  const frostedActive = isFrostedTheme(workspaceTheme);

  return (
    <PageFrame
      type="roster"
      header={
        <PageHeader
          title="Settings"
          subtitle="Who this archive is for, how your workspace looks, and how it reaches the family"
        />
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row lg:gap-6">
        {/* ── Sidebar navigation ──────────────────────────────────────────── */}
        <aside className="flex-none lg:w-[248px]">
          <nav
            aria-label="Settings sections"
            className="ws-glass flex flex-row gap-1.5 overflow-x-auto rounded-[18px] p-2 lg:flex-col lg:overflow-visible"
          >
            {SECTIONS.map(({ id, label, hint, icon: Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  aria-current={active ? "page" : undefined}
                  className="flex flex-none items-center gap-3 rounded-[13px] px-3.5 py-2.5 text-left transition-colors lg:w-full"
                  style={
                    active
                      ? {
                          background: "rgba(var(--accent-channels), 0.18)",
                          border: "1px solid rgba(var(--accent-channels), 0.42)",
                          color: "var(--cream)",
                        }
                      : {
                          background: "transparent",
                          border: "1px solid transparent",
                          color: "rgba(var(--ink-cream), 0.72)",
                        }
                  }
                >
                  <span
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px]"
                    style={{
                      background: active
                        ? "rgba(var(--accent-channels), 0.22)"
                        : "rgba(var(--ink), 0.06)",
                      color: active ? "var(--accent-soft)" : "var(--fg-soft)",
                    }}
                  >
                    <Icon size={15} strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-[13.5px] font-medium leading-tight">
                      {label}
                    </span>
                    <span
                      className="mt-0.5 hidden truncate text-[11px] leading-tight lg:block"
                      style={{ color: "var(--fg-faint)" }}
                    >
                      {hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Active section pane ─────────────────────────────────────────── */}
        <div className="scroll-thin -mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-1">
          <div className="w-full">
            {section === "profile" && (
              <section className={PANEL}>
                <p className={LABEL}>SUBJECT PROFILE</p>

                {!isAdmin && (
                  <div className="mt-4">
                    <LockedNotice what="You can read everything here. Changing the family's details is an administrator's to do." />
                  </div>
                )}

                {!isAdmin ? (
                  <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-9">
                    <div className="flex flex-none flex-col items-center gap-3">
                      {currentPhoto ? (
                        <img
                          src={currentPhoto}
                          alt=""
                          className="h-32 w-32 rounded-full object-cover"
                        />
                      ) : (
                        <InitialsAvatar
                          name={form.full_name || form.display_name || "?"}
                          size={128}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          ["DISPLAY NAME", form.display_name],
                          ["FULL NAME", form.full_name],
                          [
                            "BORN",
                            form.birth_date
                              ? new Date(form.birth_date).toLocaleDateString("en-GB", {
                                  dateStyle: "long",
                                })
                              : "",
                          ],
                          ["LIVING PLACE", form.residence],
                          ["POSTCARDS GO TO", form.delivery_address],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <span className={LABEL}>{label}</span>
                            <p
                              className="mt-1.5 text-[15px]"
                              style={{ color: value ? "var(--fg)" : "var(--fg-faint)" }}
                            >
                              {value || "—"}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4">
                        <span className={LABEL}>NOTES FOR CONTRIBUTORS</span>
                        <p
                          className="mt-1.5 text-[15px] leading-[1.6]"
                          style={{ color: form.note ? "var(--fg)" : "var(--fg-faint)" }}
                        >
                          {form.note || "Nothing noted yet."}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={save}
                    className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-9"
                  >
                    <div className="flex flex-none flex-col items-center gap-3">
                      {currentPhoto ? (
                        <img
                          src={currentPhoto}
                          alt=""
                          className="h-32 w-32 rounded-full object-cover"
                        />
                      ) : (
                        <InitialsAvatar
                          name={form.full_name || form.display_name || "?"}
                          size={128}
                        />
                      )}
                      <label
                        className="ws-chip cursor-pointer rounded-full px-4 py-2 text-sm transition-colors hover:border-accent"
                        style={{ color: "var(--cream)" }}
                      >
                        Change photo
                        <input
                          type="file"
                          accept={IMAGE_ACCEPT}
                          className="hidden"
                          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                        />
                      </label>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label>
                          <span className={LABEL}>DISPLAY NAME</span>
                          <input
                            className={FIELD}
                            style={BORDER}
                            value={form.display_name}
                            onChange={set("display_name")}
                            required
                          />
                        </label>
                        <label>
                          <span className={LABEL}>FULL NAME</span>
                          <input
                            className={FIELD}
                            style={BORDER}
                            value={form.full_name}
                            onChange={set("full_name")}
                          />
                        </label>
                        <label>
                          <span className={LABEL}>BORN</span>
                          <input
                            type="date"
                            max={new Date().toISOString().slice(0, 10)}
                            className={FIELD}
                            style={BORDER}
                            value={form.birth_date}
                            onChange={set("birth_date")}
                          />
                        </label>
                        <label>
                          <span className={LABEL}>LIVING PLACE</span>
                          <input
                            className={FIELD}
                            style={BORDER}
                            value={form.residence}
                            onChange={set("residence")}
                          />
                        </label>
                      </div>

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className={LABEL}>POSTCARDS GO TO — POSTAL ADDRESS</span>
                          <textarea
                            rows={3}
                            className={`${FIELD} resize-none`}
                            style={BORDER}
                            placeholder={"Full name\nStreet and number\nPostcode and town"}
                            value={form.delivery_address}
                            onChange={set("delivery_address")}
                          />
                          <span className="mt-1 block text-[12px] text-fg-faint">
                            As it should appear on the envelope. Change it once and every card
                            follows.
                          </span>
                        </label>

                        <label className="block">
                          <span className={LABEL}>NOTES FOR CONTRIBUTORS</span>
                          <textarea
                            rows={3}
                            className={`${FIELD} resize-none`}
                            style={BORDER}
                            value={form.note}
                            onChange={set("note")}
                          />
                        </label>
                      </div>

                      <p
                        className="mt-3 h-5 text-sm"
                        style={{
                          visibility: error || message ? "visible" : "hidden",
                          color: error ? "var(--destructive-soft)" : "oklch(0.8 0.13 150)",
                        }}
                        role={error ? "alert" : "status"}
                      >
                        {error || message || " "}
                      </p>

                      <button
                        type="submit"
                        disabled={busy}
                        className="min-h-[44px] rounded-full px-7 py-2.5 text-[14px] font-medium disabled:opacity-50 sm:min-h-0"
                        style={{ background: "var(--chip-on)", color: "var(--on-chip-on)" }}
                      >
                        {busy ? "Saving…" : "Save changes"}
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}

            {section === "appearance" && (
              <section className={PANEL}>
                <p className={LABEL}>WORKSPACE DESIGN</p>
                <p className="mt-2.5 text-[14.5px] leading-[1.55] text-fg-muted">
                  Choose how your workspace looks. It applies only to your profile — nothing changes
                  for anyone else in the family, or on {who === "she" ? "her" : `${who}'s`} screen.
                </p>

                {/* ── Mode selector: Frosted vs Solid ──────────────────── */}
                <div
                  className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label="Workspace design mode"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={frostedActive}
                    disabled={savingTheme}
                    onClick={() => void chooseWorkspaceTheme("dark")}
                    className="ws-glass-inset flex items-start gap-3.5 rounded-[16px] p-4 text-left transition-all disabled:opacity-60"
                    style={{
                      border: frostedActive
                        ? "1.5px solid var(--accent)"
                        : "1px solid var(--line-soft)",
                      background: frostedActive
                        ? "rgba(var(--accent-channels), 0.14)"
                        : undefined,
                    }}
                  >
                    <span
                      aria-hidden
                      className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-[12px]"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(226,154,104,0.45), rgba(30,40,56,0.9))",
                        border: "1px solid rgba(255,255,255,0.22)",
                      }}
                    >
                      <Sparkles size={16} color="#ffffff" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-[15px] font-medium text-fg">
                        Frosted
                        {frostedActive && (
                          <Check size={15} style={{ color: "var(--accent-soft)" }} aria-hidden />
                        )}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-[1.45] text-fg-muted">
                        Blurred memory photograph behind smoked glass surfaces.
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={!frostedActive}
                    disabled={savingTheme}
                    onClick={() => void chooseWorkspaceTheme(lastSolid)}
                    className="ws-glass-inset flex items-start gap-3.5 rounded-[16px] p-4 text-left transition-all disabled:opacity-60"
                    style={{
                      border: !frostedActive
                        ? "1.5px solid var(--accent)"
                        : "1px solid var(--line-soft)",
                      background: !frostedActive
                        ? "rgba(var(--accent-channels), 0.14)"
                        : undefined,
                    }}
                  >
                    <span
                      aria-hidden
                      className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-[12px]"
                      style={{
                        background: `linear-gradient(135deg, ${THEME_SWATCH[lastSolid].accent}73, ${THEME_SWATCH[lastSolid].ground})`,
                        border: "1px solid rgba(255,255,255,0.22)",
                      }}
                    >
                      <PanelsTopLeft size={16} color="#ffffff" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-[15px] font-medium text-fg">
                        Solid
                        {!frostedActive && (
                          <Check size={15} style={{ color: "var(--accent-soft)" }} aria-hidden />
                        )}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-[1.45] text-fg-muted">
                        Clean opaque surfaces in Marine Blue or Forest Green.
                      </span>
                    </span>
                  </button>
                </div>

                {/* ── Contextual options: Frosted backdrop picker OR Solid palette ── */}
                {frostedActive ? (
                  <div className="mt-6 border-t pt-6" style={{ borderColor: "var(--line-soft)" }}>
                    <p className={LABEL}>FROSTED BACKGROUND</p>
                    <p className="mt-1.5 text-[13px] text-fg-muted">
                      Pick which photograph glows behind the glass across your workspace.
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2.5 lg:grid-cols-5">
                      <button
                        type="button"
                        onClick={() => cacheWorkspaceBackdrop("auto")}
                        className="ws-glass-inset relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[12px] p-2.5 text-left transition-all"
                        style={{
                          border:
                            chosenBackdrop === "auto"
                              ? "1.5px solid var(--accent)"
                              : "1px solid var(--line-soft)",
                        }}
                      >
                        <span className="flex items-center justify-between">
                          <span
                            className="rounded-full px-2 py-0.5 font-mono text-[9.5px] tracking-[0.1em]"
                            style={{
                              background: "rgba(var(--accent-channels), 0.2)",
                              color: "var(--accent-soft)",
                            }}
                          >
                            AUTO
                          </span>
                          {chosenBackdrop === "auto" && (
                            <span
                              className="flex h-5 w-5 items-center justify-center rounded-full"
                              style={{ background: "var(--accent)", color: "var(--on-chip-on)" }}
                            >
                              <Check size={12} strokeWidth={2.6} />
                            </span>
                          )}
                        </span>
                        <span>
                          <span className="block text-[13px] font-medium text-fg">
                            Live channel
                          </span>
                          <span className="mt-0.5 block text-[11px] text-fg-faint">
                            Matches {who === "she" ? "her" : `${who}'s`} screen
                          </span>
                        </span>
                      </button>

                      {backdropOptions.map((ch) => {
                        const selected = chosenBackdrop === ch.id;
                        const num = String(ch.number).padStart(2, "0");
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => cacheWorkspaceBackdrop(ch.id)}
                            className="group relative aspect-[4/3] overflow-hidden rounded-[12px] text-left transition-all"
                            style={{
                              border: selected
                                ? "2px solid var(--accent)"
                                : "1px solid rgba(255, 255, 255, 0.14)",
                            }}
                          >
                            <img
                              src={thumb(ch.cover_url, 320)}
                              alt=""
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <span
                              aria-hidden
                              className="absolute inset-0"
                              style={{
                                background:
                                  "linear-gradient(180deg, rgba(10,12,16,0.18) 0%, rgba(10,12,16,0.82) 100%)",
                              }}
                            />
                            <span className="relative flex h-full flex-col justify-between p-2.5">
                              <span className="flex items-center justify-between">
                                <span
                                  className="rounded-md px-1.5 py-0.5 font-mono text-[10px]"
                                  style={{
                                    background: "rgba(12, 14, 18, 0.65)",
                                    color: "#f5f4f0",
                                  }}
                                >
                                  {num}
                                </span>
                                {selected && (
                                  <span
                                    className="flex h-5 w-5 items-center justify-center rounded-full"
                                    style={{
                                      background: "var(--accent)",
                                      color: "var(--on-chip-on)",
                                    }}
                                  >
                                    <Check size={12} strokeWidth={2.6} />
                                  </span>
                                )}
                              </span>
                              <span className="truncate text-[11.5px] font-medium text-white">
                                {ch.title}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 border-t pt-6" style={{ borderColor: "var(--line-soft)" }}>
                    <p className={LABEL}>SOLID PALETTE</p>
                    <p className="mt-1.5 text-[13px] text-fg-muted">
                      Choose between Headquarters Marine Blue and Forest Green.
                    </p>

                    <div
                      className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
                      role="radiogroup"
                      aria-label="Solid palette"
                    >
                      {SOLID_THEMES.map((t) => {
                        const swatch = THEME_SWATCH[t];
                        const active = workspaceTheme === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={savingTheme}
                            onClick={() => void chooseWorkspaceTheme(t)}
                            className="flex items-center gap-3.5 rounded-[16px] p-4 text-left transition-all disabled:opacity-60"
                            style={{
                              background: swatch.ground,
                              border: active
                                ? `1.5px solid ${swatch.accent}`
                                : "1px solid var(--line)",
                            }}
                          >
                            <span
                              aria-hidden
                              className="flex h-11 w-11 flex-none items-center justify-center rounded-[12px]"
                              style={{
                                background: swatch.card,
                                border: `1px solid ${swatch.accent}`,
                              }}
                            >
                              <span
                                className="h-4 w-4 rounded-full"
                                style={{ background: swatch.accent }}
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2 text-[14.5px] font-medium text-white">
                                {swatch.label}
                                {active && (
                                  <Check
                                    size={15}
                                    style={{ color: swatch.accent }}
                                    aria-hidden
                                  />
                                )}
                              </span>
                              <span className="mt-0.5 block text-[12px] text-white/65">
                                {swatch.hint}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {themeError && (
                  <p
                    role="alert"
                    className="mt-3 text-sm"
                    style={{ color: "var(--destructive-soft)" }}
                  >
                    {themeError}
                  </p>
                )}
              </section>
            )}

            {section === "email" && (
              <section className={PANEL}>
                <p className={LABEL}>EMAIL</p>
                <p className="mt-3 text-[15px]">
                  {mail?.configured ? (
                    <>
                      Sent from <span className="font-mono text-sm">{mail.from}</span>
                    </>
                  ) : (
                    <span className="text-fg-muted">
                      {mailFailed
                        ? "The mail setting could not be loaded."
                        : "No mail service is configured — PINs are shown on screen only."}
                    </span>
                  )}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={sendTest}
                    disabled={!mail?.configured}
                    className="ws-chip min-h-[44px] rounded-full px-5 py-2.5 text-sm transition-colors hover:border-accent disabled:opacity-40 sm:min-h-0"
                    style={{ color: "var(--cream)" }}
                  >
                    Send test email
                  </button>
                  <span className="text-sm text-fg-muted" role="status">
                    {mailResult}
                  </span>
                </div>
              </section>
            )}

            {section === "devices" && (
              <div className="flex flex-col gap-4">
                <section className={PANEL}>
                  <p className={LABEL}>DEVICES</p>
                  <p className="mt-2.5 text-[15px] text-fg-muted">
                    {who === "she" ? "Her" : `${who}'s`} screens, the card reader and the hub have
                    their own page.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/devices")}
                    className="ws-chip mt-4 min-h-[44px] rounded-full px-5 py-2.5 text-sm transition-colors hover:border-accent sm:min-h-0"
                    style={{ color: "var(--cream)" }}
                  >
                    Open Devices
                  </button>
                </section>

                <section className={PANEL}>
                  <p className={LABEL}>THIS SCREEN</p>
                  {confirmingSignOut ? (
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                      <span className="text-fg-muted">
                        Sign this screen out of the archive? It will need the family password to
                        come back
                        {isSubjectDevice() ? ` — ${who}'s display stops until then` : ""}.
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmingSignOut(false)}
                        className="text-fg-faint hover:text-fg"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleInstallationSignOut()}
                        style={{ color: "var(--destructive-soft)" }}
                      >
                        Sign out this screen
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingSignOut(true)}
                      className="ws-chip mt-3 min-h-[44px] rounded-full px-5 py-2.5 text-sm transition-colors hover:border-accent sm:min-h-0"
                      style={{ color: "var(--cream)" }}
                    >
                      Sign this screen out of the archive
                    </button>
                  )}
                  <p className="mt-2.5 text-xs text-fg-faint">
                    It will ask for the family email and password the next time anyone uses it.
                  </p>
                </section>
              </div>
            )}

            {section === "consent" && (
              <ConsentPanel
                isAdmin={isAdmin}
                subjectName={form.full_name || form.display_name}
              />
            )}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
