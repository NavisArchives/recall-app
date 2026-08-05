import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScanLine, Hash } from "lucide-react";
import { api } from "@/lib/api";
import { useDisplay } from "@/lib/DisplayContext";
import { LAST_CHANNEL_KEY } from "@/lib/lastChannel";
import type { ChannelWithMedia } from "@/types";

export function Home() {
  const { setBackdrop } = useDisplay();

  const hour = new Date().getHours();
  const greeting = hour >= 18 ? "Bonsoir, Christine" : "Bonjour, Christine";

  // The last memory she looked at glows behind the welcome, so this screen
  // feels like a room she has been in rather than an empty one.
  const lastNumber = localStorage.getItem(LAST_CHANNEL_KEY);

  const { data: last } = useQuery({
    queryKey: ["channel", lastNumber],
    queryFn: () => api.get<ChannelWithMedia>(`/channels/${lastNumber}`),
    enabled: !!lastNumber,
    retry: false,
  });

  useEffect(() => {
    const photo = last?.media?.find((m) => m.file_type === "image");
    if (photo?.url) setBackdrop(photo.url);
    return () => setBackdrop(null);
  }, [last, setBackdrop]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4vh] px-[4vw] text-center">
      <div className="space-y-[1.5vh]">
        <p className="t-subtitle not-italic">{greeting}</p>
        <h1 className="t-hero uppercase">Bienvenue sur Recall</h1>
        <p className="t-body">Par quoi souhaitez-vous commencer ?</p>
      </div>

      <div className="grid w-full max-w-4xl gap-6 sm:grid-cols-2">
        <div className="surface-card flex items-start gap-4 p-7 text-left">
          <ScanLine className="mt-1 h-8 w-8 flex-shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-xl font-medium">Option 1</p>
            <p className="mt-1 text-lg leading-relaxed text-fg-muted">
              Posez un de vos objets sur le lecteur pour ouvrir ses souvenirs.
            </p>
          </div>
        </div>

        <div className="surface-card flex items-start gap-4 p-7 text-left">
          <Hash className="mt-1 h-8 w-8 flex-shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-xl font-medium">Option 2</p>
            <p className="mt-1 text-lg leading-relaxed text-fg-muted">
              Tapez un numéro de canal pour parcourir.
            </p>
          </div>
        </div>
      </div>

      {last && (
        <p className="label-caps">
          Vu récemment — canal {String(last.number).padStart(2, "0")} · {last.title}
        </p>
      )}
    </div>
  );
}
