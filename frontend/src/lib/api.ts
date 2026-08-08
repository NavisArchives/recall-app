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
      "The server is not responding. Check that it is running (npm run dev in backend)."
    );
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error(body.error ?? `The request failed (${res.status}).`);
    // Some refusals carry a machine-readable name beside the sentence
    // (e.g. "screen_taken"), so a page can offer the way through instead
    // of string-matching prose that is allowed to change.
    if (typeof body.code === "string") {
      (error as Error & { code?: string }).code = body.code;
    }
    throw error;
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

/**
 * A POST that can say how far along it is.
 *
 * `fetch` cannot report upload progress, and the files here are family videos
 * of up to 50 MB from a phone on home wifi — a save that sits silent for a
 * minute reads as frozen. XHR only for this one job; everything else stays on
 * `request` above.
 */
function upload<T>(
  path: string,
  form: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${backendUrl}/api${path}`);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (xhr.status === 204 || !xhr.responseText) return resolve(undefined as T);
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          resolve(undefined as T);
        }
        return;
      }
      let message = `The request failed (${xhr.status}).`;
      try {
        message = JSON.parse(xhr.responseText).error ?? message;
      } catch {
        /* the status line is the best we have */
      }
      reject(new Error(message));
    };

    xhr.onerror = () =>
      reject(
        new Error(
          "The server is not responding. Check that it is running (npm run dev in backend)."
        )
      );

    xhr.send(form);
  });
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  upload,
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
