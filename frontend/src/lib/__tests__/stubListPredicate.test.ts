import { describe, expect, it } from "vitest";
import { isKnownList } from "@/dev/stateStub";

/**
 * F89/M207 — the one predicate the harness's warrant rests on.
 *
 * `/dev/pages` is trusted by construction: readings taken through it are
 * reported as fact. The banner is what makes that defensible — it says what
 * the stub actually served. So a case where the banner says **covered** and
 * the stub answered with the **wrong shape** is worse than one where it
 * answers nothing, because nothing looks like nothing and a wrong answer
 * looks like coverage.
 *
 * That is exactly what happened. The predicate matched by prefix, so
 * `/people/dev-id` — **one person object** — was served `[]` and counted as
 * `emptied`. Three pages rendered a blank screen, and a mission was nearly
 * cut against `InitialsAvatar` for a crash the harness had manufactured.
 *
 * The harness is dev-only and its own screen cannot be regression-tested by
 * the suite, so this predicate is pinned here instead. It is the seam where
 * being wrong is invisible.
 */
describe("a list endpoint is the exact path, never a prefix of it", () => {
  it("serves the lists it knows", () => {
    for (const path of ["/channels", "/people", "/missions", "/nfc-cards", "/activity"]) {
      expect(isKnownList(path)).toBe(true);
    }
  });

  /*
   * The bug, as its cases. Each of these returns a single object, and each
   * would have been flattened into an array by the prefix rule.
   */
  it("refuses a sub-resource, which is a different shape entirely", () => {
    expect(isKnownList("/people/dev-id")).toBe(false);
    expect(isKnownList("/channels/detail/dev-id")).toBe(false);
    expect(isKnownList("/missions/some-id")).toBe(false);
    expect(isKnownList("/nfc-cards/some-id")).toBe(false);
  });

  /*
   * The control that keeps the rule honest in the other direction: nested
   * paths that ARE lists carry their own entries, so exact matching must
   * still admit them. Without this, "refuse everything nested" would pass
   * the test above while quietly breaking Recently deleted.
   */
  it("still admits nested paths that are genuinely lists", () => {
    expect(isKnownList("/channels/archived/list")).toBe(true);
    expect(isKnownList("/media-files/archived/list")).toBe(true);
  });

  it("does not match an unrelated endpoint that merely starts the same way", () => {
    expect(isKnownList("/channels-summary")).toBe(false);
    expect(isKnownList("/peoplex")).toBe(false);
  });
});
