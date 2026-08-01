import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Step } from "@/types";

export function Steps() {
  const { data: steps, isLoading } = useQuery({
    queryKey: ["steps"],
    queryFn: () => api.get<Step[]>("/steps"),
  });

  return (
    <div className="h-full overflow-y-auto px-[4vw] pb-10">
      <h1 className="mb-6 text-3xl font-bold">Étapes</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}

      <div className="flex flex-col gap-8">
        {steps?.map((step) => (
          <section key={step.id}>
            <h2 className="mb-1 text-2xl font-semibold">{step.name}</h2>
            {step.description_whole && (
              <p className="mb-4 text-muted-foreground">{step.description_whole}</p>
            )}

            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {step.step_items.map((item, i) => (
                <li key={item.id} className="flex flex-col gap-2 rounded-lg border p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt=""
                      className="aspect-video w-full rounded-md object-cover"
                    />
                  )}
                  {item.description && <p>{item.description}</p>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
