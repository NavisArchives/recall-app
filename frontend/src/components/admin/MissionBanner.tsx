import type { Mission } from "@/hooks/useAdminData";

/**
 * Mission direction — the one place that knows, for every kind of mission,
 * where it happens and what to say while it is happening.
 *
 * The guidance is a banner that floats over the top of the workspace,
 * position fixed, so nothing on the page moves to make room for it: the
 * rule that every element keeps its place survives even being guided.
 */

/** Where pressing a mission takes you. */
export function missionDestination(mission: Mission): { path: string; state: object } | null {
  if (mission.task_kind === "link_nfc") {
    return { path: "/admin/cards", state: { missionId: mission.id } };
  }
  if (mission.channel_id) {
    return { path: `/admin/edit-channel/${mission.channel_id}`, state: { missionId: mission.id } };
  }
  if (mission.task_kind === "record" || mission.task_kind === "add_photos") {
    // No channel yet: the mission is to make one.
    return {
      path: "/admin/create-channel",
      state: {
        missionId: mission.id,
        presetType: mission.task_kind === "record" ? "video" : "album",
      },
    };
  }
  return null;
}

export function MissionBanner({
  title,
  instruction,
  action,
  onAction,
  onExit,
}: {
  title: string;
  instruction: string;
  action?: string;
  onAction?: () => void;
  onExit: () => void;
}) {
  return (
    <div
      className="mission-target fixed left-1/2 top-3 z-[90] flex w-[640px] max-w-[90vw] -translate-x-1/2 items-center gap-4 rounded-[14px] px-5 py-3.5"
      style={{ boxShadow: "0 16px 40px rgba(0,0,0,.6)", backdropFilter: "blur(6px)" }}
      role="status"
    >
      <span
        className="flex-none font-mono text-[10px] tracking-[0.16em]"
        style={{ color: "var(--accent)" }}
      >
        MISSION
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        <span className="block text-xs leading-[1.5] text-fg-muted">{instruction}</span>
      </span>
      {action && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="pressable flex-none rounded-md px-3.5 py-2 text-xs font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          {action}
        </button>
      )}
      <button
        type="button"
        onClick={onExit}
        className="flex-none font-mono text-[10px] tracking-[0.1em] text-fg-faint"
      >
        EXIT · ESC
      </button>
    </div>
  );
}
