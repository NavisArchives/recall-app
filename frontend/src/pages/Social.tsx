import { useQuery } from "@tanstack/react-query";
import { Phone, Mail } from "lucide-react";
import { api } from "@/lib/api";
import type { Author } from "@/types";

export function Social() {
  const { data: authors, isLoading } = useQuery({
    queryKey: ["authors"],
    queryFn: () => api.get<Author[]>("/authors"),
  });

  return (
    <div className="px-6 pb-8">
      <h1 className="mb-6 text-3xl font-bold">Famille et amis</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {authors?.map((author) => (
          <div key={author.id} className="flex items-center gap-4 rounded-lg border p-4">
            {author.profile_picture_url ? (
              <img
                src={author.profile_picture_url}
                alt=""
                className="h-16 w-16 flex-shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xl font-semibold">
                {author.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{author.name}</p>
              {author.relationship && (
                <p className="text-sm text-muted-foreground">{author.relationship}</p>
              )}
              {author.contact_number && (
                <p className="mt-1 flex items-center gap-1.5 text-sm">
                  <Phone className="h-4 w-4 flex-shrink-0" /> {author.contact_number}
                </p>
              )}
              {author.email && (
                <p className="flex items-center gap-1.5 truncate text-sm">
                  <Mail className="h-4 w-4 flex-shrink-0" /> {author.email}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
