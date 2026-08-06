# Recall — project skills and subagents

**Date:** 2026-08-06
**Goal:** cut the tokens a Claude session spends re-deriving things it could have been told, and keep verbose output out of the main context window.

---

## The problem being solved

Recall has no `CLAUDE.md`, no `.claude/agents/`, and no `.claude/skills/`. Every
session starts by reading `README.md`, `CHATGPT_HANDOFF.md`, a file listing, and
a handful of route files before it can answer anything. That rediscovery is
paid again on every new session, and again after every compaction.

A second, quieter cost: test output, `tsc` output, and eleven migration files
are large to read and small to conclude from. Once they are in the main
context they stay there, pushing the session toward compaction.

## What each mechanism actually does

This distinction drives every choice below.

| | Where it lives | What it costs | What it buys |
|---|---|---|---|
| `CLAUDE.md` | Main context, **every turn** | Its own length, permanently | No rediscovery |
| Skill | Main context, only when triggered | Nothing until used | Procedure without re-derivation |
| Subagent | **Separate** context window | A cold start — it re-reads what you already have | Verbose output never enters your context |

Subagents do not reduce *total* tokens. They often increase them, because the
agent starts cold. What they reduce is main-context pressure, which is what
actually forces compaction. So a subagent earns its place only when **the
reading is large and the answer is small** — and it earns more when a cheaper
model does the reading.

That rule is why this design has three subagents and not eight.

## Scope

Eight domains were requested: backend, front-end, security, UX, testing,
database, deployment, product. Phase 1 covers seven; deployment is deferred.

| Domain | Covered by | Phase |
|---|---|---|
| Product | `CLAUDE.md` | 1 |
| Testing | `recall-test-runner` subagent | 1 |
| Database | `recall-db` subagent + `recall-migrations` skill | 1 |
| Security | `recall-security` subagent + invariants in `CLAUDE.md` | 1 |
| Backend | `recall-api` skill | 1 |
| Front-end | `recall-ui` skill | 1 |
| UX | `recall-ux` skill | 1 |
| Deployment | — | 2 |

**Why deployment is deferred:** there is no deploy target yet. A checklist
written against an imagined host is a checklist that will be wrong when a real
one exists. Revisit once hosting is chosen.

**Why product gets no dedicated skill:** the product facts are short, always
relevant, and belong in `CLAUDE.md`. Anything longer already lives in
`docs/wireframes.md` and `CHATGPT_HANDOFF.md`, which `CLAUDE.md` points to.

---

## Components

### `CLAUDE.md` — the foundation

Loaded on every turn, so length is a permanent tax. **Hard cap: 80 lines.**

Contents: the three-way layout; the trust boundary (the browser never holds
Supabase credentials); the two-audience rule; reserved channel numbers; the
two-tier session model; and the dev/test/typecheck commands. Everything else is
a pointer to `README.md`, `docs/wireframes.md`, or `CHATGPT_HANDOFF.md`.

**Not** in it: anything derivable from a file listing, anything that changes
weekly, or any count that will silently go stale (test totals, migration
numbers, file counts).

### Subagents — `.claude/agents/`

**`recall-test-runner`** (haiku). Runs `npm run typecheck`, `npm test`, and
`npm run build` across `backend/` and `frontend/`; returns a pass/fail line per
command and the output of failures only. Purely mechanical, so the cheapest
model is right. Read-only tools plus Bash — it reports, it does not fix.

**`recall-db`** (sonnet). Answers questions about schema, RLS, and migration
history by reading `supabase/schema.sql` and `supabase/migrations/*.sql`, which
together are large. Returns the answer and the file:line that supports it, not
the SQL. Needs judgment about SQL semantics, so not haiku. Read-only — it never
applies a migration.

**`recall-security`** (sonnet). Audits changed code against Recall's stated
invariants: no credential reaching the browser, every write requiring a session,
every archive-scoped query filtered, contact details never reaching the display,
uploads validated by magic bytes, no `select("*")`. Reads widely, returns a short
verdict. Read-only.

All three are read-only by construction. A subagent whose findings you cannot
see the reasoning for should not also be editing files.

### Skills — `.claude/skills/`

**`recall-migrations`** — sequential numbering, the RLS-enabled-with-no-policies
rule, the self-verifying-checklist convention used from 006 onward, and applying
via `backend/scripts/run-migration.mjs` with `SUPABASE_ACCESS_TOKEN`.

**`recall-api`** — adding a backend route: `requireDevice` / `requireRole` /
`requireArchive`, explicit column lists from `services/dto.ts` (never
`select("*")`), errors through `fail()`, registration in `app.ts`, French
user-facing messages.

**`recall-ui`** — the CSS-variable token system, `cn()`, `components/ui/` vs
`components/admin/`, the `api` client in `lib/api.ts`, React Query, and the
fixed-viewport kiosk rule.

**`recall-ux`** — the constraints that must survive: sofa-distance legibility,
no mouse on the display, French for Christine and English for management, the
reserved numbers, and admin being unreachable by scan or keypad.

---

## How they fit together

```
CLAUDE.md ──── always loaded, ~80 lines
   │
   ├── skills ─── loaded on demand when the work matches
   │                 recall-migrations, recall-api, recall-ui, recall-ux
   │
   └── subagents ─ dispatched when reading is large and the answer is small
                     recall-test-runner, recall-db, recall-security
```

`CLAUDE.md` names all seven so a session knows they exist without loading them.

## Error handling and failure modes

**Staleness.** The real risk. Every file states facts that can drift from the
code. Mitigation: no counts, no exhaustive lists, and a pointer to the source
file so a reader can check. Anything volatile is looked up, not stated.

**Subagent misuse.** Dispatching one for a small question costs more than doing
it inline. Each agent's `description` states when *not* to use it.

**Over-triggering skills.** A skill that loads when it is not needed is pure
cost. Descriptions name concrete triggers rather than broad topics.

## Testing

There is nothing to unit-test — these are prompt files. Verification is
behavioural, run once after writing:

1. `recall-test-runner` on a clean tree returns pass/fail per command and no
   file dumps.
2. `recall-db` answers "which migrations enable RLS on `settings`?" with
   file:line and no SQL pasted back.
3. `recall-security` on the working diff returns a verdict, not a file listing.
4. `CLAUDE.md` is under 80 lines and every claim in it is true of the code today.

## Out of scope

Deployment skill; CI wiring; hooks; any change to application code. This work
adds documentation and agent definitions only.
