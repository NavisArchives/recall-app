import { ScanLine, Hash } from "lucide-react";

export function Home() {
  const hour = new Date().getHours();
  const greeting = hour >= 18 ? "Bonsoir, Christine" : "Bonjour, Christine";

  return (
    <div className="flex min-h-content flex-col items-center justify-center gap-10 px-10 text-center">
      <div className="space-y-4">
        <p className="text-3xl text-fg-muted">{greeting}</p>
        <h1 className="text-7xl font-bold uppercase leading-none tracking-tight">
          Bienvenue sur Recall
        </h1>
        <p className="text-2xl text-fg-muted">Par quoi souhaitez-vous commencer ?</p>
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
              Tapez un numéro de canal sur la télécommande pour parcourir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
