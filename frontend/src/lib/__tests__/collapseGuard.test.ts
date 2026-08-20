import { describe, expect, it } from "vitest";
import { isCollapsed } from "../collapseGuard";

/**
 * M190 — the guard is calibrated against the bug that shipped.
 *
 * The PIN cells declared `max-w-[54px]` and rendered **3px**, live, on the
 * sign-in screen. Every width check was green because 3px fits. So the first
 * assertion here is not a hypothetical: it is that exact measurement, and if
 * it ever stops being a finding, the guard has stopped guarding.
 */
describe("the guard recognises the collapse that shipped", () => {
  it("calls the live PIN regression a collapse", () => {
    // The numbers Missions read off the deployed page.
    expect(
      isCollapsed({ rendered: 3, maxWidth: 54, flexGrow: 1, parentWidth: 55 })
    ).toBe(true);
  });

  it("leaves the fixed row alone", () => {
    // What the same cells measure now, at 360px.
    expect(
      isCollapsed({ rendered: 41, maxWidth: 54, flexGrow: 1, parentWidth: 286 })
    ).toBe(false);
  });

  it("leaves the desktop row alone", () => {
    expect(
      isCollapsed({ rendered: 54, maxWidth: 54, flexGrow: 1, parentWidth: 500 })
    ).toBe(false);
  });
});

describe("it does not cry wolf", () => {
  /*
   * A guard that fires on ordinary pages gets muted, and a muted guard is
   * worse than none — so the states that merely *look* small must pass.
   */
  it("ignores a subtree that is not laid out at all", () => {
    // Hidden, unmounted, display:none — everything measures zero. That is
    // absence, not collapse, and it would bury every real finding.
    expect(isCollapsed({ rendered: 0, maxWidth: 54, flexGrow: 1, parentWidth: 0 })).toBe(false);
    expect(isCollapsed({ rendered: 0, maxWidth: 54, flexGrow: 1, parentWidth: 300 })).toBe(false);
  });

  it("ignores things that are genuinely meant to be tiny", () => {
    // A 2px caret, a 10px dot, a 1px divider: small on purpose, and none of
    // them asking for more.
    expect(isCollapsed({ rendered: 2, maxWidth: 2, flexGrow: 0, parentWidth: 300 })).toBe(false);
    expect(isCollapsed({ rendered: 10, maxWidth: 10, flexGrow: 0, parentWidth: 300 })).toBe(false);
    expect(isCollapsed({ rendered: 1, maxWidth: null, flexGrow: 0, parentWidth: 300 })).toBe(false);
  });

  it("treats a squeeze as a design question, not a bug", () => {
    // 40 against a wanted 54 is cramped; a person should decide that, not a
    // console. Only a fraction of what was asked for is a defect.
    expect(isCollapsed({ rendered: 40, maxWidth: 54, flexGrow: 1, parentWidth: 260 })).toBe(false);
    expect(isCollapsed({ rendered: 20, maxWidth: 54, flexGrow: 1, parentWidth: 140 })).toBe(false);
  });
});

describe("without a declared ceiling, growth is the statement of intent", () => {
  it("flags a fluid child rendering at a few pixels", () => {
    // No max-width, but told to take a share of the row — and the row had
    // no share to give.
    expect(isCollapsed({ rendered: 3, maxWidth: null, flexGrow: 1, parentWidth: 55 })).toBe(true);
  });

  it("says nothing about a fixed-size child that is simply small", () => {
    expect(isCollapsed({ rendered: 3, maxWidth: null, flexGrow: 0, parentWidth: 300 })).toBe(false);
  });
});
