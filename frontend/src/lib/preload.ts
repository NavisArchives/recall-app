/**
 * Route chunk preloader for instant, zero-flash navigation.
 *
 * Each route's dynamic import is memoized so hovering a link or idling in the
 * workspace warms the exact Vite chunk once and never duplicates work.
 */

type Loader = () => Promise<unknown>;

const ROUTE_LOADERS: Record<string, Loader> = {
  "/admin": () => import("@/pages/admin/OverviewPage"),
  "/admin/shelf": () => import("@/pages/admin/ShelfPage"),
  "/admin/contributors": () => import("@/pages/admin/ContributorsPage"),
  "/admin/cards": () => import("@/pages/admin/CardsPage"),
  "/admin/missions": () => import("@/pages/admin/MissionsPage"),
  "/admin/insights": () => import("@/pages/admin/InsightsPage"),
  "/admin/settings": () => import("@/pages/admin/SettingsPage"),
  "/admin/devices": () => import("@/pages/admin/DevicesPage"),
  "/admin/my-info": () => import("@/pages/admin/MyInfoPage"),
  "/how-it-works": () => import("@/pages/onboarding/HowItWorksPage"),
  "/family": () => import("@/pages/onboarding/FamilyPage"),
  "/pricing": () => import("@/pages/onboarding/PricingPage"),
  "/archive-service": () => import("@/pages/onboarding/ArchiveServicePage"),
};

const warmed = new Set<string>();

/** Preloads a single route chunk once (safe to call on hover or focus). */
export function preloadRoute(path: string): void {
  if (warmed.has(path)) return;
  const load = ROUTE_LOADERS[path];
  if (!load) return;
  warmed.add(path);
  void load().catch(() => {
    warmed.delete(path);
  });
}

const WORKSPACE_ROUTES = [
  "/admin",
  "/admin/shelf",
  "/admin/contributors",
  "/admin/cards",
  "/admin/missions",
  "/admin/insights",
  "/admin/settings",
  "/admin/devices",
];

/** Schedules background preloading of workspace chunks once the main thread is idle. */
export function preloadWorkspaceChunks(): () => void {
  const run = () => {
    for (const path of WORKSPACE_ROUTES) preloadRoute(path);
  };

  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    const id = (
      window as Window & {
        requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback: (id: number) => void;
      }
    ).requestIdleCallback(run, { timeout: 1500 });
    return () =>
      (
        window as Window & { cancelIdleCallback: (id: number) => void }
      ).cancelIdleCallback(id);
  }

  const t = setTimeout(run, 600);
  return () => clearTimeout(t);
}
