import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Lock, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { LockedNotice } from "@/components/admin/LockedNotice";
import { useDisplay } from "@/lib/DisplayContext";
import { roleLabel } from "@/lib/labels";
import { InitialsAvatar } from "@/components/admin/InitialsAvatar";
import { StatusPill } from "@/components/admin/StatusPill";
import { PageFrame, PageHeader, CreamInset } from "@/components/admin/kit";
import type { Author, Channel } from "@/types";

/**
 * The cream invite card from frame 1d.
 *
 * The palette inverts here for the same reason it does on the mission list:
 * this is the thing being offered, not another surface among surfaces. The
 * copy says what an invitation actually costs the person receiving it —
 * no password, no app — because that is the objection a family member
 * raises, and answering it is most of the work of getting them in.
 */
function InviteCard() {
  return (
    <CreamInset className="flex flex-col p-6">
      <div className="flex items-center gap-2.5">
        <UserPlus size={16} strokeWidth={1.8} aria-hidden />
        <span className="text-[15px] font-medium">Invite a contributor</span>
      </div>

      <p className="mt-3 text-[13px] leading-[1.5]" style={{ color: "rgba(20,19,17,.7)" }}>
        No passwords, no app store — they join with a six-letter code and add photos from
        their phone.
      </p>

      <Link
        to="/admin/contributors/invite"
        className="mt-auto inline-flex w-fit items-center rounded-full px-5 py-[11px] text-[13px] font-medium"
        style={{ background: "var(--on-cream)", color: "var(--cream)" }}
      >
        Create invite
      </Link>

      {/* Demoted, not deleted — see the note at the call site. */}
      <Link
        to="/admin/create-author"
        className="mt-3 text-[12px] underline"
        style={{ color: "rgba(20,19,17,.6)" }}
      >
        Somebody without an email?
      </Link>
    </CreamInset>
  );
}

export function ContributorsPage() {
  const navigate = useNavigate();
  const { isAdmin, profile } = useAuth();
  const { setStatus, subjectName } = useDisplay();

  useEffect(() => {
    setStatus({ hint: "CONTRIBUTORS" });
    return () => setStatus(null);
  }, [setStatus]);

  const { data: people, isLoading } = useQuery({
    queryKey: ["people"],
    queryFn: () => api.get<Author[]>("/people"),
  });

  const contributors = (people ?? []).filter((p) => p.role !== "user");
  const subject = subjectName?.trim() || null;

  const { data: channels } = useQuery({
    queryKey: ["channels"],
    queryFn: () => api.get<Channel[]>("/channels"),
  });

  const channelsBy = (personId: string) =>
    (channels ?? []).filter((c) => c.author_id === personId || c.created_by === personId).length;

  const photographs = (channels ?? []).reduce(
    (n, c) => n + (c.photo_count ?? c.media_count ?? 0),
    0
  );

  return (
    <PageFrame
      header={
        <PageHeader
          title="Contributors"
          subtitle={
            <>
              The people who feed {subject ? `${subject}'s` : "this"} archive · {photographs}{" "}
              {photographs === 1 ? "photograph" : "photographs"} between them
            </>
          }
          actions={
            !isAdmin ? (
              <LockedNotice what="Everyone helping with this archive. Adding or changing a person is an administrator's to do." />
            ) : undefined
          }
        />
      }
    >
      {isLoading && (
        <p className="mt-8" style={{ color: "rgba(242,241,238,.6)" }}>
          Loading…
        </p>
      )}

      {!isLoading && contributors.length === 0 && (
        <div className="flex flex-1 items-center justify-center">
          <p style={{ color: "rgba(242,241,238,.6)" }}>No contributors yet.</p>
        </div>
      )}

      {contributors.length > 0 && (
        <div className="scroll-thin min-h-0 flex-1 md:overflow-y-auto pr-1">
          {/* Two across at phone width: three gave each card ~130px, which
              broke "Co-author" across a hyphen and stacked every name. */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {contributors.map((person) => (
              <button
                key={person.id}
                type="button"
                /*
                 * Where a card goes depends on who is pressing it (M51/M52).
                 *
                 * Your own card is your own details — My Info, the one page
                 * you may change. Everyone else's opens their profile if you
                 * administer the archive, and otherwise does nothing: the
                 * lock has already said why, and greying the card would say
                 * "broken" instead.
                 */
                onClick={() => {
                  if (person.id === profile?.id) navigate("/admin/my-info");
                  else if (isAdmin) navigate(`/admin/contributors/${person.id}`);
                }}
                className="pressable relative flex flex-col items-center gap-2.5 rounded-[20px] p-4 text-center md:gap-3 md:rounded-[26px] md:p-6"
                style={{
                  background: "rgba(255,255,255,.045)",
                  border: "1px solid rgba(255,255,255,.09)",
                }}
              >
                {!isAdmin && person.id !== profile?.id && (
                  <span
                    title="Only an administrator can open this profile"
                    className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full"
                    style={{ background: "rgba(0,0,0,.5)", color: "rgba(255,255,255,.7)" }}
                  >
                    <Lock className="h-3 w-3" aria-hidden />
                    <span className="sr-only">You cannot open this profile</span>
                  </span>
                )}
                {person.profile_picture_url ? (
                  <img
                    src={person.profile_picture_url}
                    alt=""
                    className="h-16 w-16 rounded-full object-cover md:h-24 md:w-24"
                    style={
                      person.role === "admin"
                        ? { boxShadow: "0 0 0 4px var(--accent-tint)" }
                        : undefined
                    }
                  />
                ) : (
                  <>
                    <span className="md:hidden">
                      <InitialsAvatar name={person.name} size={64} ring={person.role === "admin"} />
                    </span>
                    <span className="hidden md:inline">
                      <InitialsAvatar name={person.name} size={96} ring={person.role === "admin"} />
                    </span>
                  </>
                )}
                <span className="w-full truncate text-[15px] font-medium md:text-lg">
                  {person.name}
                </span>
                {/* One line, never split mid-word: "Co-/author" across a
                    hyphen is the fault M101 names. Truncating is honest;
                    hyphenating a role is not. */}
                <span
                  className="w-full truncate text-[12px] md:text-sm"
                  style={{ color: "rgba(242,241,238,.6)" }}
                >
                  {[person.relationship, roleLabel(person.role)].filter(Boolean).join(" · ")}
                </span>
                <span className="w-full truncate text-[11px] text-fg-faint md:text-xs">
                  {channelsBy(person.id)} channel{channelsBy(person.id) === 1 ? "" : "s"}
                </span>
                <StatusPill status={person.status} />
              </button>
            ))}

            {/*
              The one cream card, and what it is honest about.

              Frame 1d puts a single "Invite a contributor" here instead of
              the two header buttons this page carried. M102 asks for that —
              one action, with the no-email case as a branch *inside* the
              flow. Only the branch does not exist yet: creating a
              display-only shelf member still lives on its own page.

              So the invite card leads, and the second door is demoted to a
              line beneath it rather than deleted. Hiding a door whose
              capability has nowhere else to go would strand the ability to
              add somebody without an email — the same fault as a control
              that does nothing, running the other way. It goes when M102
              moves the branch inside.
            */}
            {isAdmin && <InviteCard />}
          </div>
        </div>
      )}
    </PageFrame>
  );
}
