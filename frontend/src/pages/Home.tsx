import { useEffect, useState } from "react";

export function Home() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);

  const time = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-8xl font-bold tabular-nums">{time}</p>
      <p className="text-2xl capitalize text-muted-foreground">{date}</p>
      <p className="mt-8 max-w-md text-lg text-muted-foreground">
        Approchez une carte du lecteur, ou tapez un numéro à deux chiffres pour ouvrir un canal.
      </p>
    </div>
  );
}
