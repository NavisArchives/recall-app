const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:4000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${backendUrl}/api${path}`, {
      ...options,
      // Sends the httpOnly session cookies.
      credentials: "include",
      headers:
        options?.body && !(options.body instanceof FormData)
          ? { "Content-Type": "application/json", ...options.headers }
          : options?.headers,
    });
  } catch {
    // fetch only rejects when the request never reached a server, which in
    // practice means the backend is not running. Saying so beats a generic
    // failure that sends someone hunting through their own form.
    throw new Error(
      "Le serveur ne répond pas. Vérifiez qu'il est démarré (npm run dev dans backend)."
    );
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `La requête a échoué (${res.status}).`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
