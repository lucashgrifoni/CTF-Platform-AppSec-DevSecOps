# CLI guide

## Role

The CLI is the **operational core** of the lab: the UI and other clients reuse the same **application services** exposed by `@appsec/platform-core`. Files under `cli/ctf-cli/src/commands/` **do not** contain domain rules — only argument parsing, formatting, and calls to the services.

## Invocation

At the monorepo root (after `npm install`):

```bash
npm run ctf -- <command> [subcommand] [options]
```

- **`--json`** (global flag): emits structured JSON data on stdout, suitable for scripts and CI.
- **`--verbose`** (global flag): enables detailed debugging output. Equivalent to `CTF_DEBUG=1`.
- **`--version`** / **`-V`** (global flag): prints the platform version, the same one the localhost UI health endpoint reports.
- **`APPSEC_CTF_HOME`**: local state directory (defaults to `~/.appsec-ctf`).
- **`CTF_DEBUG=1`**: enables debugging output (equivalent to `--verbose`).
- **`CTF_LANG`**: interface language; `en` (default) or `pt` (European Portuguese). The default is unconditional — the ambient `LANG`/`LC_ALL` is deliberately ignored, so the same command produces the same output on every machine. **Partial coverage:** only the messages in the CLI message catalogue (`src/messages/`) are translated; several commands (for example `bootstrap`, `leaderboard show`, `dashboard build` and `matrix validate`) print English only, and errors raised by the platform services (for example "Challenge not found" from `challenge start`) are surfaced verbatim and are English-only, because service errors carry a message rather than a code. `challenge show` and `catalog show` reject an unknown id through the CLI's own message and therefore do translate.
- **`NO_COLOR=1`**: disables color in CLI output.

## Exit codes

The CLI is scriptable, so the exit status is part of its public contract. Every
command follows the same convention:

| Code | Meaning                    | Typical cause                                                                             |
| ---- | -------------------------- | ----------------------------------------------------------------------------------------- |
| `0`  | Success                    | The command completed. With `--json`, stdout holds the result document.                    |
| `1`  | Operation failed at runtime | The command was accepted and attempted, but the underlying service threw — for example `challenge start` on an id that is not in the catalog, or `challenge validate` on a challenge that was never started. |
| `2`  | Precondition not met       | The command was rejected before doing any work — no active profile, unknown catalog id, evidence file not found, no active workshop session. |

A non-zero exit always prints an actionable message and never a stack trace. With
`--json`, failures are emitted on stdout as `{"ok": false, "error": "<message>"}`
so a script can parse the reason without scraping stderr. `ctf doctor --json` is the
exception: it returns `{"ok": false, "checks": [...]}` with no `error` field.

Use `--verbose` (or `CTF_DEBUG=1`) to add diagnostic detail; it does not change
the exit code.

## Commands

### State and diagnostics

| Command                           | Description                                                              |
| --------------------------------- | ------------------------------------------------------------------------ |
| `bootstrap`                       | Creates the local state and its directories.                              |
| `doctor`                          | Health check (Node 22.12+, folders, matrix integrity, state files parse). |
| `health-check` / `health`         | Alias for `doctor`.                                                      |
| `matrix validate [--file <path>]` | Deterministic validation of the matrix file (Zod + invariants).          |

### Catalog and challenges

| Command                                            | Description                                                                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog list`                                     | Lists projects and challenges. Filters: `--project`, `--challenge`, `--severity`, `--difficulty`, `--status`, `--tag` (repeat; OR; **case-insensitive**). |
| `catalog show <id>`                                | Detail of a **project** or **challenge** by id.                                                                                                         |
| `challenge show <challengeId>`                     | Full challenge metadata.                                                                                                                                |
| `challenge start <challengeId>`                    | Copies `starter/` to the profile workspace.                                                                                                             |
| `challenge validate <challengeId>`                 | Runs the package validator; writes `lastValidation` to progress. Shows current attempt.                                                                 |
| `challenge submit <challengeId> --evidence <path>` | Evidence bundle + leaderboard (when applicable).                                                                                                        |
| `challenge reset <challengeId>`                    | Resets the workspace to the starter's initial state. `--keep-progress` preserves attempt history.                                                       |

For missions, `ctf challenge hint <challengeId> [n]` reads a free hint from
`hints/<n>.md`. The number defaults to 1 and ranges from 1 to 3. No profile
is required. With `--json`, the response includes `challengeId`, `n` and `hint`.

`ctf challenge writeup <challengeId>` reads `solution/WRITEUP.md` when the active
profile's latest validation for that mission has `finalDecision: "pass"`.
With `--json`, the response includes `challengeId` and `writeup`. A locked
write-up, unknown challenge, concept, invalid hint number or missing file exits 2.
See [Lab-only executable tests](LAB_TESTS.md) for the mission layout and case kinds.

### Submission (without persisting to the leaderboard)

| Command                                                        | Description                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `submission init --challenge <id> --out <path>`                | **Assisted generation** of an `EvidenceBundle` aligned with `@appsec/contracts`: uses `lastValidation` from progress (requires a prior `challenge validate`), fills placeholder text and a coherent `validationResultHash`. Options: `--submission-id`, `--created-at`, `--local-alias`. |
| `submission validate --bundle <path>`                          | Validates schema + deterministic `validationResultHash`.                                                                                                                                                                                                                                     |
| `submission score --bundle <path>`                             | Computes `ScoreResult` without writing files.                                                                                                                                                                                                                                                |
| `submission validate-full --bundle <path> [--workspace <dir>]` | **4-layer** validation: (1) structural — bundle JSON schema; (2) challenge — evidence quality (root cause, remediation, technical references); (3) policy — conformance with policy packs associated with the challenge; (4) lab tests — execution of the automated tests.                  |

Minimal flow (assisted bundle → submit): `challenge start` → `challenge validate` → `submission init --challenge <id> --out evidence.json` → edit text/attachment fields in the JSON → `submission validate` / `validate-full` → `challenge submit <id> --evidence evidence.json`. See also [QUICKSTART.md](../QUICKSTART.md).

### Leaderboard and aggregates

| Command            | Description                                                                          |
| ------------------ | ------------------------------------------------------------------------------------ |
| `leaderboard show` | Derived `LeaderboardView` (read source-of-truth), sorted by `totalPoints`.           |
| `dashboard build`  | `DashboardAggregate` for the active profile.                                         |
| `dashboard cohort` | Local cohort view (`DashboardCohortView`).                                           |

### Workshop and progress

| Command                                                      | Description                                                                                                                                                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `workshop init <challengeId>`                                | Same as `challenge start` (workshop orchestration).                                                                                                                                                    |
| `workshop status [challengeId]`                              | View `WorkshopSession` derived from progress.                                                                                                                                                          |
| `workshop status-cohort`                                     | Cohort summary + active track challenges.                                                                                                                                                              |
| `workshop export --out <path>`                               | Exports a local snapshot (track/cohort/leaderboard). **The path must be inside `~/.appsec-ctf/exports/`** (security restriction). Example: `--out ~/.appsec-ctf/exports/workshop.json`.                |
| `workshop tracks list`                                       | Lists local tracks.                                                                                                                                                                                    |
| `workshop tracks create --id <id> --title <title> [filters]` | Creates a track with catalog filters and/or explicit challenge IDs.                                                                                                                                    |
| `workshop tracks activate <trackId>`                         | Sets the active track.                                                                                                                                                                                 |
| `progress show`                                              | Lists profile progress; filters `--challenge`, `--project`.                                                                                                                                            |

### Policies, tests, and templates

| Command                                         | Description                                                                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `policies run --workspace <dir> [--pack <dir>]` | Runs the policy pack against the local workspace and returns structured findings.                                                                 |
| `tests run [args...]`                           | `vitest run` via `node` (no shell); pass-through: `npm run ctf -- tests run -- shared/contracts`.                                                 |
| `templates generate`                            | Generates a package from `templates/challenge-fix-it` (`--out`, `--challenge-id`, `--project-id`, `--title`, `--kind challenge-fix-it`).          |

### Shell completions

| Command              | Description                                                  |
| -------------------- | ------------------------------------------------------------ |
| `completions [shell]` | Generates an autocompletion script; `shell`: `bash`, `zsh`, `fish`. |

The script completes a command named `ctf`. This package declares no `bin`, so that name
does not exist until you make it — `alias ctf='npm run --silent ctf --'` from the
repository root. The forms below assume that alias.

Without an alias, invoke through npm and keep `--silent`: `npm run` otherwise prints a
two-line banner on stdout that ends up inside the `eval`, producing
`bash: line 2: ctf: command not found` and two stray files in the working directory.

Installation:
```bash
# bash: add to ~/.bashrc
eval "$(ctf completions bash)"          # or: eval "$(npm run --silent ctf -- completions bash)"
# zsh: add to ~/.zshrc
eval "$(ctf completions zsh)"           # or: eval "$(npm run --silent ctf -- completions zsh)"
# fish
ctf completions fish > ~/.config/fish/completions/ctf.fish
```

### Profile

| Command                     | Description                  |
| --------------------------- | ---------------------------- |
| `profile set <displayName>` | Creates or activates a local profile. |
| `profile show`              | Active profile's level and title, XP and XP to the next level, missions cleared/total, unlocked badges and the locked count. `--json` emits the `PlayerProgression` document. No active profile: exit `2`. |
| `report [--out <file>]`     | Writes the active profile's progress report as one self-contained HTML file (default `ctf-report.html`): level, XP, rank, mastery by sector and category, frequent failures (missions that took the most validations and lab cases still failing), missions cleared with points, and badges. It loads nothing from anywhere; print it from the browser to save as PDF. It never contains flags, hunt inputs, workspace paths or submitted code; a lab test that ended with an error appears as one fixed line. `--json` adds `{ ok, path, report }`. No active profile: exit `2`. |

### Progression (XP, levels, badges)

Progression is derived from data the platform already stores (submissions, progress and the catalog); there is no
separate state file. `ctf profile show` and the localhost UI `GET /api/progression` return it.

- **XP** is the player's score: the sum of the best points per challenge, the same number `ctf leaderboard show`
  shows. Concept cards award 0 points, so 0 XP.
- **Cleared** means the challenge has a passing submission for the profile (best points above 0). A **mission** is a
  challenge with `format` `mission` or `operation`; concept cards never count.

| Level | Title      | Minimum XP |
| ----- | ---------- | ---------- |
| 1     | Recruit    | 0          |
| 2     | Trainee    | 100        |
| 3     | Analyst    | 250        |
| 4     | Defender   | 500        |
| 5     | Hunter     | 900        |
| 6     | Specialist | 1400       |
| 7     | Architect  | 2000       |
| 8     | Warden     | 2800       |

`progressToNext` is `(xp - minXp) / (nextLevelXp - minXp)`, and `1` at level 8.

All 18 badges are always listed, locked or unlocked, in this order:

| Badge id                        | Name                        | Unlocked when                                                                                    |
| ------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| `first-blood`                   | First Blood                 | The first mission is cleared.                                                                    |
| `clean-run`                     | Clean Run                   | A mission is cleared while its progress shows exactly 1 validation attempt.                      |
| `flag-hunter`                   | Flag Hunter                 | The first Hunt + Fix flag is captured.                                                           |
| `hunt-master`                   | Hunt Master                 | Every mission with a Hunt + Fix step in the catalog is cleared.                                  |
| `glass-bank`                    | Glass Bank                  | The Expert operation is cleared.                                                                 |
| `full-clear`                    | Full Clear                  | Every mission and operation in the catalog is cleared.                                           |
| `sector-<projectId>` (12 badges) | `<Sector>` Warden          | Every mission of that project is cleared. One per project with missions, except Expert operations. |

The sector badges follow the catalog's project order: Web Monolith, API Security, Identity & Session, Business Logic,
CI/CD, IaC, Logging & Detection, Kubernetes & Containers, Supply Chain, AI Review, Cloud and LLM Security (for example
`sector-web-monolith-security`, "Web Monolith Warden").

`unlockedAt` is the submission time that completed the condition (the flag capture time for Flag Hunter), and is
omitted when the data cannot tell.

`ctf challenge submit` prints the new level and XP after its usual lines (with `LEVEL UP` when the level rose) and
one line per badge the submission unlocked. Its `--json` document gains a `progression` field
(`SubmissionProgressionDelta`: progression before and after, `newBadges`, `leveledUp`, and the leaderboard rank
before and after).

### Compatibility (legacy)

`list`, `start`, `validate`, `submit`, `profile-set-name` keep their previous behavior and warn to use the new names. They will be removed in a future major version.

## CLI package structure

```
cli/ctf-cli/
  README.md
  src/
    main.ts              # Commander entry point
    registerCli.ts       # command registration
    output.ts            # --json vs text, --verbose/debug
    format.ts            # chalk — colors, separators, decisions
    errors.ts            # DomainError (clean messages without stack trace)
    commandUtils.ts      # filters, argv helper
    messages/
      index.ts           # language resolution via CTF_LANG
      en.ts              # English messages (default)
      pt.ts              # Portuguese messages
    commands/            # one module per functional area
```

### Catalog tags

All `technicalTags` in challenge.json and master-challenge-matrix.json use **kebab-case** (e.g. `api-security`, `secure-coding`). Filtering is case-insensitive. The `scripts/validate-catalog.ts` gate rejects tags outside the convention.

## Hunt + Fix missions

Missions whose `challenge.json` declares `hunt` have a first step before the fix:

```bash
ctf challenge hunt <id> --input request.json   # run one request against the original module
ctf challenge flag <id> 'CTF{...}'             # submit the flag found in the answer
```

`hunt` reads a file of up to 8 KB, runs the mission's own harness against the package's original
`starter/` in a separate `node` process (empty environment, no shell, 3 s timeout) and prints the
answer, capped at 8 KB. It also records the request. `flag` accepts the flag only for the active
profile and the current reset, and stores the recorded request. On `ctf challenge validate`, that
request is replayed against your workspace and must no longer reveal the flag
(`hunt-replay-reveals`). Exit codes: 0 on success, 2 for a wrong flag or a rejected input.
`ctf doctor` reports only whether the installation key exists, never its value.

## Related documentation

- [QUICKSTART.md](../QUICKSTART.md)
- [contracts/SCHEMAS.md](./contracts/SCHEMAS.md)

## Operations

An expert operation unlocks after the active profile's latest validation passes for three distinct advanced challenges. A locked `ctf challenge start <id>` reports the current count and exits with code 1.

- `ctf challenge start <id>` initializes the workspace and draws the scenario.
- `ctf challenge hint <id> [n] --stage <s>` reads a free question for stage `s`. Stage and hint numbers start at 1.
- `ctf challenge stage <id> <n> --input <file>` runs stage `n` against the operation's original lab (separate `node` process, empty environment, 3 s timeout, 8 KB caps) and prints the answer. A solved stage prints a receipt and records the stage; solving an earlier stage again removes the records of every later stage. Stage `n` needs stage `n − 1` recorded. A solved stage also opens the next stage's encrypted files (`.locked`) in the workspace. Exit 2 for a refused input or a missing previous stage.
- `ctf challenge flag <id> <value>` verifies the flag for an existing set of signed stage records. A reset invalidates the previous attempt.
- `ctf challenge progress <id> --json` returns stage titles, completion times and run counts.
- `ctf challenge reset <id> --keep-progress` restores the starter while retaining the scenario and records. A regular reset draws again and clears progress.
- `ctf challenge writeup <id>` requires a passing validation, the captured flag and records for all stages.

The scoring model splits an expert base (severity weight × 3) into 40% for the stages and 60% for the passing edit, before edit bonuses and deductions. Local scores are for practice and carry no ranking value. On `ctf challenge validate`, every recorded stage input is replayed against your workspace; a stage that still solves fails validation with `operation-replay-solves`.
