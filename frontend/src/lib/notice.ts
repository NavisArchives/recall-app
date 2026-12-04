/**
 * A short, passing notice for the whole app — "Disabled in the demo." and the
 * like — shown as a toast by <NoticeToast />, never as an error page.
 *
 * An event rather than a context so `api.ts`, which is not a component, can
 * raise one the moment the server refuses.
 */
export const NOTICE_EVENT = "recall:notice";

export function showNotice(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(NOTICE_EVENT, { detail: message }));
}
