import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Author } from "@/types";

export function Social() {
  const {
    data: authors,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["authors"],
    queryFn: () => api.get<Author[]>("/authors"),
  });

  return (
    <div className="h-full overflow-y-auto px-[4vw] pb-10">
      <h1 className="mb-6 text-3xl font-bold">Famille et amis</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}
      {isError && (
        <p role="alert" className="text-destructive">
          Impossible de charger la liste pour le moment.
        </p>
      )}
      {authors?.length === 0 && (
        <p className="text-muted-foreground">Personne n'a encore été ajouté.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {authors?.map((author) => (
          <div key={author.id} className="flex items-center gap-4 rounded-lg border p-4">
            {author.profile_picture_url ? (
              <img
                src={author.profile_picture_url}
                alt={`Photo de ${author.name}`}
                className="h-20 w-20 flex-shrink-0 rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden
                className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-muted text-2xl font-semibold"
              >
                {author.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xl font-semibold">{author.name}</p>
              {author.relationship && (
                <p className="text-muted-foreground">{author.relationship}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
