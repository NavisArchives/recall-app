import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";

const FIELD =
  "w-full rounded-md border border-input bg-white/[0.03] px-3 py-2.5 text-base text-fg placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const RELATIONSHIPS = ["Famille", "Ami", "Médecin", "Soignant", "Personnel", "Autre"];

interface CreatedPerson {
  id: string;
  name: string;
  /** Returned once at creation and never again. */
  pin: string | null;
}

export function CreateAuthor() {
  const navigate = useNavigate();
  const { setStatus } = useDisplay();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<"co_author" | "user">("co_author");
  const [created, setCreated] = useState<CreatedPerson | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setStatus({ hint: "NOUVEAU PROCHE" });
    return () => setStatus(null);
  }, [setStatus]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    formData.set("role", role);

    try {
      setCreated(await api.post<CreatedPerson>("/people", formData));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  // The PIN exists in readable form exactly once, here. After this it is only
  // a hash, so it has to be written down now.
  if (created) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 px-[4vw] text-center">
        <h1 className="t-title uppercase">{created.name} est ajouté·e</h1>

        {created.pin ? (
          <>
            <p className="t-body max-w-lg">
              Voici son code personnel. Notez-le maintenant : il ne pourra plus être affiché.
            </p>
            <p className="font-mono text-6xl tracking-[0.3em] text-accent">{created.pin}</p>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(created.pin!);
                setCopied(true);
              }}
              className="rounded-md border border-line px-5 py-2.5 hover:border-accent"
            >
              {copied ? "Copié" : "Copier le code"}
            </button>
          </>
        ) : (
          <p className="t-body max-w-lg">Ce profil s'ouvre sans code.</p>
        )}

        <button
          type="button"
          onClick={() => navigate("/admin")}
          className="mt-4 rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground"
        >
          Terminé
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto h-full max-w-2xl overflow-y-auto px-6 pb-10 pt-[2vh]">
      <h1 className="t-title uppercase">Ajouter un proche</h1>

      <form onSubmit={handleSubmit} className="mt-[3vh] space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label-caps" htmlFor="name">
              Nom complet *
            </label>
            <input id="name" name="name" required className={`${FIELD} mt-2`} />
          </div>

          <div>
            <label className="label-caps" htmlFor="relationship">
              Relation
            </label>
            <select id="relationship" name="relationship" className={`${FIELD} mt-2`}>
              <option value="">—</option>
              {RELATIONSHIPS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-caps" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" className={`${FIELD} mt-2`} />
          </div>

          <div>
            <label className="label-caps" htmlFor="contact_number">
              Téléphone
            </label>
            <input id="contact_number" name="contact_number" type="tel" className={`${FIELD} mt-2`} />
          </div>

          <div>
            <label className="label-caps" htmlFor="birthday">
              Date de naissance
            </label>
            <input id="birthday" name="birthday" type="date" className={`${FIELD} mt-2`} />
          </div>

          <div>
            <span className="label-caps">Rôle</span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {(
                [
                  ["co_author", "Co-auteur"],
                  ["user", "Utilisateur"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={role === value}
                  onClick={() => setRole(value)}
                  className="rounded-md border px-3 py-2.5 transition-colors"
                  style={{
                    borderColor: role === value ? "var(--accent)" : "var(--line)",
                    background:
                      role === value ? "oklch(0.32 0.05 55 / 0.55)" : "rgba(255,255,255,.03)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm text-fg-faint">
          {role === "co_author"
            ? "Un co-auteur ajoute des souvenirs et modifie les siens. Il ne peut rien supprimer."
            : "Un profil utilisateur ouvre l'écran sans code. Réservé à la personne dont il s'agit."}
          {" Un administrateur se définit directement dans la base, jamais depuis ce formulaire."}
        </p>

        <div>
          <label className="label-caps" htmlFor="description">
            Description
          </label>
          <textarea id="description" name="description" rows={3} className={`${FIELD} mt-2`} />
        </div>

        <div>
          <label className="label-caps" htmlFor="profile_picture">
            Photo
          </label>
          <input
            id="profile_picture"
            name="profile_picture"
            type="file"
            accept="image/*"
            className={`${FIELD} mt-2`}
          />
        </div>

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="rounded-md border border-line px-5 py-3"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-accent px-6 py-3 font-medium text-accent-foreground disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Ajouter"}
          </button>
        </div>
      </form>
    </div>
  );
}
