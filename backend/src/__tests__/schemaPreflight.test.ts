import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CHECKED_SELECTS, describeFailures } from "../services/schemaPreflight.js";

/**
 * The boot check has to know about every column list, including the next one.
 *
 * A guard that reads a hand-maintained list of columns would share the exact
 * blind spot that let `admin_note` reach production ahead of its migration:
 * somebody adds a column and forgets the other place. So the check consumes
 * the DTO constants themselves — and this file closes the remaining gap by
 * reading `dto.ts` and failing if a newly exported `*_COLUMNS` was never
 * registered. Forgetting to register one is then a red test rather than a
 * silent hole, which is the difference between a backstop and a list.
 */

const DTO_SOURCE = new URL("../services/dto.ts", import.meta.url).pathname;

function exportedColumnLists(): string[] {
  const src = readFileSync(DTO_SOURCE, "utf8");
  return [...src.matchAll(/^export const ([A-Z0-9_]*COLUMNS)\b/gm)].map((m) => m[1]);
}

describe("every column list the code exports is checked at boot", () => {
  it("registers each exported *_COLUMNS constant", () => {
    const registered = new Set(CHECKED_SELECTS.map((s) => s.label));
    const missing = exportedColumnLists().filter((name) => !registered.has(name));

    expect(
      missing,
      `these column lists are exported from dto.ts but never checked at boot: ${missing.join(", ")}`
    ).toEqual([]);
  });

  it("found some lists at all — the reader must not silently match nothing", () => {
    // Guards the guard: if the regex stopped matching, the test above would
    // pass by comparing two empty sets, which is the false-pin shape.
    expect(exportedColumnLists().length).toBeGreaterThan(5);
    expect(CHECKED_SELECTS.length).toBeGreaterThan(5);
  });

  it("names a real table for every list", () => {
    for (const { label, table } of CHECKED_SELECTS) {
      expect(table, `${label} has no table`).toMatch(/^[a-z_]+$/);
    }
  });
});

describe("what a person reads when it refuses", () => {
  it("names the column, the list and the likely cause", () => {
    const message = describeFailures([
      {
        label: "PERSON_ADMIN_COLUMNS",
        table: "people",
        message: "column people.admin_note does not exist",
      },
    ]);

    // The three things somebody needs at 2am: what is missing, where it is
    // asked for, and what to do about it.
    expect(message).toContain("admin_note");
    expect(message).toContain("PERSON_ADMIN_COLUMNS");
    expect(message).toContain("supabase/migrations/");
    // And why the server chose not to start, so the refusal is not mistaken
    // for a crash.
    expect(message).toMatch(/refus/i);
  });
});
