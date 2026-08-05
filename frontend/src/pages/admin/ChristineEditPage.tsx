import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { SuccessScreen } from "@/components/admin/SuccessScreen";
import type { SubjectProfile } from "@/types";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.04] px-4 py-2.5 outline-none focus:border-accent";

/** Edits the subject profile: PUT /settings, photo separately via /settings/photo. */
export function ChristineEditPage() {
  const queryClient = useQueryClient();
  const { setStatus } = useDisplay();

  const [form, setForm] = useState({
    display_name: "",
    full_name: "",
    birth_date: "",
    residence: "",
    preferred_language: "",
    care_since: "",
    important_anchors: "",
    note: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    setStatus({ hint: "EDIT PROFILE" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: subject } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get<SubjectProfile | null>("/settings"),
  });

  useEffect(() => {
    if (subject && !loaded.current) {
      loaded.current = true;
      setForm({
        display_name: subject.display_name,
        full_name: subject.full_name ?? "",
        birth_date: subject.birth_date ?? "",
        residence: subject.residence ?? "",
        preferred_language: subject.preferred_language ?? "",
        care_since: subject.care_since ?? "",
        important_anchors: subject.important_anchors ?? "",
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

  if (done) {
    return <SuccessScreen title="Profile updated" to="/admin/christine" />;
  }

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
    try {
      // The photo first, so a photo failure never half-saves the text.
      if (photo) {
        const body = new FormData();
        body.set("photo", photo);
        await api.post("/settings/photo", body);
      }
      await api.put("/settings", form);
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      setDone(true);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "The changes could not be saved.");
    }
  }

  const currentPhoto = preview ?? subject?.photo_url ?? null;

  return (
    <div className="flex h-full min-h-0 flex-col px-[4vw] pb-[2.5vh] pt-[1vh]">
      <div className="flex-none">
        <Link to="/admin/christine" className="t-hint hover:text-fg">
          ← {subject?.full_name || subject?.display_name || "Profile"}
        </Link>
        <h1 className="t-title mt-1 uppercase">Edit profile</h1>
      </div>

      <form
        onSubmit={save}
        className="scroll-thin mt-[3vh] grid min-h-0 flex-1 grid-cols-[minmax(220px,1fr)_2fr] gap-[4vw] overflow-y-auto pr-2"
      >
        <div className="flex flex-col items-center gap-4">
          {currentPhoto ? (
            <img src={currentPhoto} alt="" className="h-40 w-40 rounded-full object-cover" />
          ) : (
            <InitialsAvatar name={form.full_name || form.display_name || "?"} size={160} />
          )}
          <label className="cursor-pointer rounded-md border border-line px-5 py-2.5 transition-colors hover:border-accent">
            Change photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div className="max-w-2xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-caps" htmlFor="s-display">Display name</label>
              <input
                id="s-display"
                className={`${FIELD} mt-1.5`}
                value={form.display_name}
                onChange={set("display_name")}
                required
              />
              <p className="mt-1 text-xs text-fg-faint">How her screen greets her.</p>
            </div>
            <div>
              <label className="label-caps" htmlFor="s-full">Full name</label>
              <input id="s-full" className={`${FIELD} mt-1.5`} value={form.full_name} onChange={set("full_name")} />
            </div>
            <div>
              <label className="label-caps" htmlFor="s-birth">Born</label>
              <input
                id="s-birth"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                className={`${FIELD} mt-1.5`}
                value={form.birth_date}
                onChange={set("birth_date")}
              />
            </div>
            <div>
              <label className="label-caps" htmlFor="s-residence">Living place</label>
              <input
                id="s-residence"
                className={`${FIELD} mt-1.5`}
                value={form.residence}
                onChange={set("residence")}
                placeholder="Brussels 1000"
              />
            </div>
            <div>
              <label className="label-caps" htmlFor="s-lang">Preferred language</label>
              <input
                id="s-lang"
                className={`${FIELD} mt-1.5`}
                value={form.preferred_language}
                onChange={set("preferred_language")}
              />
            </div>
            <div>
              <label className="label-caps" htmlFor="s-care">In care since</label>
              <input
                id="s-care"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                className={`${FIELD} mt-1.5`}
                value={form.care_since}
                onChange={set("care_since")}
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="label-caps" htmlFor="s-anchors">Loves</label>
            <input
              id="s-anchors"
              className={`${FIELD} mt-1.5`}
              value={form.important_anchors}
              onChange={set("important_anchors")}
              placeholder="Coffee on the balcony, Jacques Brel, walks in the park"
            />
            <p className="mt-1 text-xs text-fg-faint">
              The things that reliably reach her, separated by commas.
            </p>
          </div>

          <div className="mt-5">
            <label className="label-caps" htmlFor="s-note">Notes for contributors</label>
            <textarea
              id="s-note"
              rows={3}
              className={`${FIELD} mt-1.5 resize-none`}
              value={form.note}
              onChange={set("note")}
            />
          </div>

          <p
            role="alert"
            className="mt-4 h-6 text-sm text-destructive"
            style={{ visibility: error ? "visible" : "hidden" }}
          >
            {error || " "}
          </p>

          <div className="mt-2 flex gap-4">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-accent px-8 py-3 font-medium text-accent-foreground disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save changes"}
            </button>
            <Link
              to="/admin/christine"
              className="rounded-md border border-line px-8 py-3 transition-colors hover:border-fg"
            >
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
