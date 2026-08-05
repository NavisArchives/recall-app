import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import type { Author } from "@/types";

/**
 * The people in her life.
 *
 * Faces are the point, so each person is a large round photograph with a name
 * and who they are to her — nothing else. The public list never contains
 * contact details, so there is nothing here to leak.
 */
export function Social() {
  const { setBackdrop } = useDisplay();

  const { data: people, isLoading, isError } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  // Skip the subject herself: this screen is about the people around her.
  const others = (people ?? []).filter((p) => p.role !== "user");

  // A warm face behind the row rather than a black void.
  useEffect(() => {
    const first = others.find((p) => p.profile_picture_url);
    if (first?.profile_picture_url) setBackdrop(first.profile_picture_url);
    return () => setBackdrop(null);
  }, [others, setBackdrop]);

  if (isLoading) {
    return <p className="flex h-full items-center justify-center text-fg-muted">Chargement…</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="flex h-full items-center justify-center text-destructive">
        Impossible de charger les proches.
      </p>
    );
  }

  if (others.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <p className="t-title">Personne pour le moment.</p>
        <p className="t-body text-fg-muted">Vos proches apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-[6vh] px-[4vw] pb-[3vh]">
      <h1 className="t-title uppercase">Les personnes de votre vie</h1>

      <div className="thumb-strip flex max-w-full items-start gap-[4vw] overflow-x-auto px-4 py-2">
        {others.map((person) => (
          <div key={person.id} className="flex w-[24vh] flex-none flex-col items-center gap-[2vh] text-center">
            {person.profile_picture_url ? (
              <img
                src={person.profile_picture_url}
                alt={`Photo de ${person.name}`}
                className="h-[24vh] w-[24vh] rounded-full border border-line-soft object-cover"
                style={{ boxShadow: "0 18px 50px rgba(0,0,0,.45)" }}
              />
            ) : (
              <span
                aria-hidden
                className="flex h-[24vh] w-[24vh] items-center justify-center rounded-full border border-dashed border-line bg-white/[0.04] text-4xl font-medium"
              >
                {person.name.charAt(0)}
              </span>
            )}

            <div>
              <p className="t-person-name text-2xl">{person.name}</p>
              {person.relationship && (
                <p className="t-subtitle mt-[0.8vh]">{person.relationship}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
