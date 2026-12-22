# Architecture decisions (lightweight ADRs)

A **concise** record of decisions that guide incremental implementation. Each entry: context, decision, consequences.

---

## ADR-001 — npm workspaces monorepo (no package publication)

**Context:** A single repository for docs, versioned data, core, CLI, and UI.

**Decision:** Keep `workspaces` in the root `package.json`; internal packages with version `0.1.0` and local references.

**Consequences:** CI and devs work with a single `npm install` at the root; releases can version the repo as a whole or per-package in the future.

---

## ADR-002 — Contracts in `shared/contracts` with Zod

**Context:** CLI, UI, scoring, and persistence share JSON.

**Decision:** Zod schemas as the source of types and runtime validation for persisted data and internal APIs.

**Consequences:** Contract changes are explicit (schema + inferred types); avoids silently reading corrupted state.

---

## ADR-003 — Local persistence in JSON (no SQLite at the foundation)

**Context:** Windows/Linux support without compiling native extensions; zero traffic to the cloud.

**Decision:** JSON files in the participant's state directory, with atomic writes when applicable.

**Consequences:** Scale limited to local educational use (acceptable); future migration to another store while keeping the same contracts.

---

## ADR-004 — Static-first validation; opt-in dynamic execution in the future

**Context:** Safe-by-default; participant code is not trusted.

**Decision:** Default validators inspect artifacts; executing binaries/code will require an explicit phase with a sandbox and a documented policy.

**Consequences:** Some "real" pipeline challenges may arrive later, with their own ADR.

**Status:** superseded in part. Missions now run participant code through `lab-tests/run.js` in a separate child process with a timeout and a clean environment; this is not a sandbox (see [LAB_TESTS.md](./LAB_TESTS.md)).

---

## ADR-005 — Scoring only from `ValidationResult`

**Context:** Avoid duplicating rules between validator and scoring.

**Decision:** `scoring/engine` (`@appsec/scoring-engine`) receives the validated output, manifest metadata (format, difficulty, severity) and the optional evidence bundle, used only for the completeness bonus and deductions.

**Consequences:** If the report is wrong, the score reflects that; corrections happen in the validation pipeline, not in scoring.

---

## ADR-006 — Complementary UI; operationally complete CLI

**Context:** Product requirement: CLI is mandatory; UI is on localhost.

**Decision:** Every operation supported by the UI must exist in the application layer consumable by the CLI; the UI is not the source of truth.

**Consequences:** Integration tests can focus on CLI + core; the UI can be smoke-tested via local HTTP.

---

## ADR-007 — Bind `127.0.0.1` for the UI server

**Context:** Reduce surface on local networks; reinforce "lab-only".

**Decision:** The Express server listens only on loopback by default; port via `PORT`.

**Consequences:** Access only from the same machine (or an explicit tunnel set up by the operator — outside the default scope).

---

## ADR-008 — `npm run ctf` / `test` scripts via `node .../cli.mjs` paths

**Context:** Project paths on Windows can contain `&`, breaking npm's `.cmd` wrappers.

**Decision:** Scripts invoke `node "node_modules/.../entry"` directly.

**Consequences:** Documentation logs should use these scripts; behavior is portable.

---

## ADR-009 — Challenge packages in `projects/challenges`, catalog in `projects/catalog`

**Context:** Contributors add challenges without changing the core.

**Decision:** Content versioned under `projects/challenges/`; `projects/catalog/master-challenge-matrix.json` lists the inventory; `templates/` for safe copying.

**Consequences:** CI can validate referential integrity (`scripts/validate-catalog.ts` — matrix via `checkMasterMatrixIntegrity` and `projects/challenges/<id>` folders; `scripts/quality-check.ts` for full packages).

---

## ADR-010 — Source-of-truth for the leaderboard for external consumption

**Context:** The repository has two related representations of the leaderboard:
- the incremental store (`leaderboard-store`, file `leaderboard.json`) updated during the submission flow;
- the derived read-model (`buildLocalLeaderboardView`) computed from validated submissions + catalog.

This may create ambiguity about which representation should be consumed by CLI/UI and by future integrations.

**Decision:** Define the **derived read-model** (`LeaderboardView`) as the canonical source for **external consumption** (CLI/UI/read APIs).  
The incremental store remains the internal mechanism for persistence/compatibility of the submission flow.

**Consequences:**
- The CLI and the leaderboard endpoint stay aligned with a deterministic derived view.
- The incremental store should not be treated as a canonical public read API.
- Future changes must preserve coherence between persisted submissions and the derived projection, with focused tests.
