# Changelog

All notable changes to the project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/) and versioning is semantic when applicable to the monorepo as a whole.

Older entries cite internal working reports under `docs/` by name. Those reports were never part of the public repository.

## [Unreleased]

## [4.1.1] — 2026-12-22

### Fixed

- **The progress report no longer shows local paths.** When the code in a workspace did not load, the list of failing lab cases copied the raw error, with local folder names (the operating system user name among them) or a piece of the player's code, although the report says it holds neither. The list now shows only case titles, and one fixed line for a lab test that ended with an error; `ctf challenge validate` still prints the full error. If you shared a report made with 4.1.0 while a mission was failing this way, check it for paths.

### Changed

- **The repository wiki describes the current version.** The pages under `openwiki/` were rewritten against the 4.1.0 code, with a new page on progress, badges and the report.
- **Development tools updated.** `@playwright/test` 1.66.1, `@types/node` 22.20.8, `prettier` 3.10.3, `tsx` 4.23.16 and `typescript` 7.1.2.
- **More time for the CLI smoke tests.** Their limit is now 60 seconds, because the default of 5 seconds failed on a slow CI runner.

## [4.1.0] — 2026-12-22

### Added

- **Player progression: XP, levels and badges.** XP is the player's score (best points per challenge, the number the leaderboard shows), so concept cards add none. Eight levels run from Recruit (0 XP) to Warden (2800 XP), and 18 badges cover the first clear, a clean first-try run, the first Hunt + Fix flag, every Hunt + Fix mission, the Expert operation, the full catalog and each of the 12 sectors. Everything is derived from data the platform already stores, so existing players see their level at once and no state file is added. `ctf profile show` prints it, `ctf challenge submit` adds the level and any new badge, and the localhost UI reads it from `GET /api/progression`.
- **105 more missions: the whole catalog is playable.** Every concept card became a mission, in all ten sectors. Each mission ships vulnerable code or configuration, a lab that models the real behavior locally (IAM and RBAC evaluation, NetworkPolicy, TLS policies, npm registries, semver ranges, SPDX expressions), three hints and a write-up. With the two new sectors below, the catalog has 163 playable packages (162 missions and the Expert operation) and no concept cards.
- **Cloud Security sector: 12 missions.** A new sector played entirely in memory, with fictional AWS-style policies and services and no cloud account: instance metadata reachable through a link preview, a role trust policy open to any principal, a cross-account role without an external ID, presigned download URLs, bucket CORS with a wildcard origin, a key policy that lets its administrator decrypt, a function with a pasted secret and a shared role, a snapshot and image shared with everyone, privilege escalation through `iam:PassRole`, a queue and topic open to anyone, an organization guardrail for the audit trail and approved regions, and a Hunt + Fix mission on silent persistence in the audit trail. Each lab evaluates the policy or configuration with a small local evaluator. The sector has its own badge, Cloud Warden.
- **LLM Application Security sector: 12 missions.** Defensive labs for applications built on language models, with a deterministic simulated model and no real model or API: secrets and authority in the system prompt, retrieval that leaks other tenants' documents, RAG ingestion from unapproved sources, conversation memory shared between users, unbounded token and agent-step consumption, model weights from an unverified source, data exfiltration through a markdown image, a guardrail that lives only in the prompt, installing a package the model made up, a text-to-SQL gate that only checks the first word, an email that tells an agent what to do next, and a Hunt + Fix mission on prompt extraction the chat log never flags. The sector has its own badge, LLM Security Warden.
- **Progress report in HTML, ready to print as PDF.** `ctf report --out <file>` writes one self-contained HTML file with the player's level, XP, rank, mastery by sector and category, frequent failures (missions that took the most validations and lab cases still failing), missions cleared with their points, and badges. The localhost UI opens the same report from an **Open report** button on the Progress page (`/report`). The page declares and is served with a policy that blocks every request, so it opens offline; it never carries flags, hunt inputs, workspace paths or submitted code.
- **Progress by sector and an activity timeline.** The Progress page shows one bar per sector with cleared, in-progress and not-started missions (stripes mark the in-progress part, so it never depends on colour alone), regrouped by difficulty or severity and available as a table. A 30-day activity strip and a timeline list mission starts, validations, flag captures, cleared missions with their points and badge unlocks, from data the platform already stores (`GET /api/activity`).
- **Mission board chips for difficulty, severity and status.** Each row selects one value, the rows combine, and every chip shows how many missions it would leave; the choice lives in the URL. Severity and difficulty moved out of "More filters".
- **Mission complete screen.** The localhost UI can submit an evidence bundle from the Submit view and then shows the result: points and score breakdown, the lab test, new badges, the write-up unlock, the leaderboard rank, and the XP bar before and after.

### Changed

- **The localhost UI uses the "amber on ink" visual identity.** Pixel frames, a background grid and low-strength scanlines and glow, which turn off with `prefers-reduced-motion` and with the new Calm toggle. The dark theme moves to the amber-on-ink palette and the light theme keeps the same layout; both pass the contrast gate (290 enforced pairs). Home, mission board, briefing, high scores, a new Progress page and the mobile layout were rebuilt. The design system moves to 2.0.0.
- **The mission board hides the concept section when the catalog has no concept cards.** The Concept filter and the concept count on the home page appear only when there are concept cards; `?format=concepts` says that every package is a mission.
- **Projects keep the catalog order.** `ctf catalog list` and the catalog API list projects in catalog order (Web first, Expert last) instead of alphabetically.
- **The UI says where to work and how to submit.** The briefing of a started mission shows the folder with the files to edit, and the Submit view shows the `ctf submission init` command that creates the evidence bundle.
- **The guides match the code again.** The user, technical and release documents were checked against the CLI, the UI and the catalog: commands, counts, contract field names, policy pack selection, the scoring of hunt steps and operations, and the difficulty table. The README shows the UI.

### Upgrading from 4.0

- Commands and state files stay compatible, and progress is kept.
- If you started one of the 105 concept cards that became missions, your old workspace is kept and does not have the mission files. Run `ctf challenge reset <id>` to get them.
- A concept card submitted in 4.0 was worth 0 points. It is now scored as a mission, so it can add points, a cleared mission and badges.

### Fixed

- **The localhost UI no longer shows the wrong page after a quick click.** A view that finished loading after the user had moved on (for example a slow Home after clicking Missions) replaced the page the user asked for. Each navigation is now numbered and late results are discarded.
- **An upgrade shows the new missions right away.** `bootstrap` copied the catalog to the state directory and everything read the copy, so a player coming from an older version kept the old catalog, with the new missions "not found", until they ran `bootstrap` again. The catalog is now always read from the installed version. The old `catalog-cache.json` is ignored and can be deleted, and `doctor` no longer has the `catalog-cache` check.
- **A submission whose validation failed no longer looks like a cleared mission.** The UI showed the Mission complete screen, with the trophy and the write-up as open, for a submission that does not count. It now says "Submission not counted" and lists what to do next, and `ctf challenge submit` prints a warning. Scoring and ranking were already correct.
- **Paths with `~/` work in every terminal.** The guides and the CLI hints use `~/.appsec-ctf/...`, but cmd and Windows PowerShell 5.1 do not expand the tilde, so the bundle went to a folder named `~` and the UI could not find it. The CLI now expands it for bundles, evidence, workspaces, hunt and stage inputs, the workshop export and the report.
- **`expert` works as a difficulty filter.** `ctf catalog list --difficulty expert` was rejected and `GET /api/catalog/challenges?difficulty=expert` ignored the filter.
- **The old command names no longer promise removal in v4.0.** `list`, `start`, `validate`, `submit` and `profile-set-name` still work and now say they will go in a future major version.
- **The title of `web-monolith-04` is in English.**

## [4.0.1] — 2026-12-09

### Fixed

- **`ctf --version` works.** The CLI had no version flag; `--version` and `-V` now print the platform version from the root `package.json`, the same value the localhost UI health endpoint reports.
- **`doctor` and its alias are described in English** in `ctf --help`; two descriptions were still in Portuguese.

### Dependencies

- CI actions: `actions/setup-node` 7.2.0 and `step-security/harden-runner` 2.24.0.
- Development tools: `@playwright/test` 1.65.2 and `prettier` 3.10.2.

## [4.0.0] — 2026-12-04

### Added

- **Missions and concepts.** Challenges now have a `format`: `mission` (vulnerable code that runs, a lab test with at least three malicious and one legitimate case, three free question hints, a reference fix and a write-up) or `concept` (study material worth 0 points). `ctf challenge hint` and `ctf challenge writeup` (unlocked after a passing validation) are new, and the mission gate in `quality:check` rejects a mission whose starter passes untouched or whose reference fix fails. 15 base challenges were promoted to missions.
- **Hunt + Fix missions.** A mission can declare `hunt`: `ctf challenge hunt <id> --input <file>` runs the package's harness against the original starter in a separate `node` process (empty environment, no shell, 3 s timeout, 8 KB caps) and shows a per-profile flag computed in memory from an install key and a per-reset nonce; `ctf challenge flag` verifies it in constant time. Validation replays the input that revealed the flag against the fixed workspace (`hunt-replay-reveals`). Capture is worth 40% of base and the fix 60%.
- **18 new missions**, numbered from `-13` in their projects: BFLA, prototype pollution, ReDoS, GraphQL limits and webhook signatures (API); command injection, archive extraction, template injection and XML entities (web); predictable reset tokens, constant-time comparison and MD5 migration (identity); workflow input handling (CI/CD); secrets in image layers and in git history (forensics with a hunt step); log forging; indirect prompt injection and over-powered agent tools (AI). All labs run in memory with simulated shells, parsers, models and networks.
- **Expert operations.** New `expert` difficulty (3×) and `operation` format in `projects/expert/<id>/`: an ordered chain of stage checkers run with `ctf challenge stage <id> <n> --input <file>`, HMAC receipts chained stage to stage, scenario values drawn on every reset, later stages encrypted in the workspace until earned, validation that replays every stage input, unlock after three advanced challenges pass. First operation: **Glass Bank**, eight stages with two forced detours.

### CI

- **The CI workflows can pass again.** `ubuntu-latest` moved to Ubuntu 26.04, where Playwright cannot install Chromium, so `ci:full` stopped before running any test; all jobs now pin `ubuntu-24.04`. The gitpage scripts called `node node_modules/<pkg>/...` from `gitpage/`, but npm workspaces hoist most of its dependencies to the root `node_modules`, so `npm run test` failed in CI and locally; they now go through `gitpage/scripts/bin.mjs`, which finds the package wherever it was installed and still calls the entry file through Node.
- **Security CI/CD keeps Gitleaks and actionlint only.** The repository ships deliberately vulnerable code in its challenge packages, and code scanning is not run on this repository, so the SAST, SCA and IaC jobs (Semgrep, Snyk, CodeQL, Trivy, npm audit, Dependency Review) failed on every run without telling regressions apart. Dependency alerts stay with GitHub Dependabot.

### Changed

- **Node type definitions match the supported floor.** `@types/node` moves from 26 to 22, the lowest Node major the project supports (`engines.node` is `>=22.12.0`), so `tsc` flags any API that only exists in newer Node releases. Dependabot no longer proposes major updates for it.
- **The localhost UI runs on Express 5.** Express 5 matches routes with path-to-regexp 8, so the `path-to-regexp` 0.1.13 override that kept Express 4 on a patched release is gone, and the catch-all routes are now `/api/{*splat}` and `/{*splat}`, which match the same paths as before. A failed `listen` (port in use, no permission) now exits with code 1 instead of logging success. The API's query parser is now Express 5's simple parser: `?tag=a&tag=b` still filters the catalog, while the bracket form `?tag[]=a` no longer does.
- **Prepared for a public repository.** `SECURITY.md` and the Code of Conduct now point to GitHub private vulnerability reporting instead of public issues. Removed `STATUS.md` (the README carries the status), `docs/PUBLIC_LAUNCH_CHECKLIST.md`, the unused scanner configs `.github/codeql/config.yml`, `.semgrepignore` and `.snyk`, and two one-off scripts (`scripts/fixStarterPathInValidators.cjs`, `scripts/promote-all-drafts-wave.ts`). The README and the instructor guide say that reference fixes and write-ups ship with the repository. Catalog counts in the guides now match the 139 packages, and Dependabot uses its default labels.
- **Type checking follows Node's module resolution.** `tsconfig.base.json` moves from `module: CommonJS` and `moduleResolution: Node` (node10) to `NodeNext` for both. TypeScript 7 removed node10, and node10 ignores a package's `exports` map, so it cannot find the types of chalk 6. NodeNext reads `exports` and still rejects top-level `await` and `import.meta` in files that tsx runs as CommonJS. One test import gains its `.js` extension. Runtime is unchanged: `tsc` only runs with `--noEmit`.
- **Node 22.12 or newer is now required.** The CLI moves to commander 15, which is ESM-only and is loaded through `require(esm)`, available from Node 22.12. `engines.node`, `ctf doctor` and the guides state the new floor.
- **Study material for the 11 official projects.** `HINTS.md`, `LEARNING_OBJECTIVES.md` and `REMEDIATION_CHECKLIST.md` held only "(scaffold)". Each project now has guiding questions and the command for the per-mission hints, the learning objectives of its missions and concept cards (built from their `challenge.json`), and a checklist of what a fix in that domain should leave in place.
- **The SSRF lab target no longer makes a real request.** `egress-control-ssrf-mitigation-weak-lab-v1` called `fetch(url)`; it now answers from an in-memory network, so the weak code shows the metadata exposure without leaving the machine.
- **The evidence template no longer scores.** The four placeholder sentences that `ctf submission init` writes counted as filled-in fields, so a solved mission submitted with the untouched template earned the completeness bonus (79 points on `fix-path-traversal-01`, against 70 with no bundle). A narrative field now counts only with at least 80 characters of the participant's own text, template sentence excluded; the template scores as four empty fields.
- **No more keyword bonuses.** The root-cause, remediation and hardening bonuses (+6, +6, +4) matched path-traversal words (`base` + `join`, `resolve` + `startsWith`) on every challenge. They are gone; the completeness bonus remains.
- **Generic submission checks always run.** A package's `submissionValidator.js` replaced them, and every one of them was a single-keyword match (132 of 138 packages). The generic checks now decide the challenge-specific phase, and the package's findings come back as low-severity advice.
- **`fix-path-traversal-01` no longer asks for `startsWith(`.** The static validator required it and its hint taught `startsWith(baseDir)`, the prefix comparison that the mission's sibling-directory lab case defeats. The lab tests decide; a fix built on `path.relative` passes.

### Removed

- **Azure DevOps pipeline.** The project no longer uses Azure DevOps; the repository and CI live on GitHub. `pipelines/` (the Azure pipeline definition and its README) is gone, along with its links in the README and the architecture guide.
- **Empty project documents.** `ARCHITECTURE.md`, `FINDINGS_MATRIX.md`, `VALIDATION_NOTES.md` and `TAGS.md` in each official project held only "(scaffold)" (44 files). They are gone, and the catalog scaffold no longer creates them.
- **The `gitpage/` landing site is gone.** The project no longer publishes a GitHub Pages site. Removed with it: the `gitpage` workspace, the Deploy GitHub Pages workflow, the GitPage job in GitHub CI/CD, the `/gitpage` Dependabot entry, the `package` stage of the Azure pipeline, and the gitpage outputs of the design-system generator (`tokens.css` and the Tailwind scale). The localhost UI tokens are unchanged.

### Security

- **zod 4.** All workspaces move from zod 3.25 to 4.6.7, which clears the last production advisory (`npm audit --omit=dev` reports none). Records keyed by an enum use `z.partialRecord`, records with one argument now name their string keys, and an oversized bundle array is rejected before its items are parsed.
- **Dependencies of the localhost UI updated.** express 4.22.3 with body-parser 1.20.9, proxy-addr 2.0.8 and qs 6.16.2. Regression tests in `scripts/dependencySecurity.test.ts` reproduce the fixed behaviours (a mapped IPv6 prefix trusting any IPv4 address, an attacker-controlled `isBuffer`, a comma array limit that was not enforced) and fail on the previous versions. `npm audit --omit=dev` goes from 4 advisories to 1; the remaining one is zod, which needs the zod 4 upgrade.
- **Evidence bundles cap `attachments` and `references` at 1000 items each.**
- **End-to-end tests for untrusted error text.** The view error card and the submission banner must show HTML from the API as text.
- **Lab-tests now run isolated by default.** `runIsolated()` (child process, SIGKILL timeout, reduced environment, capped stdout) existed but no production caller ever requested it, so every challenge `lab-tests/run.js` — and the participant workspace code it `require()`s — executed inside the CLI or UI server process. The 30s `withTimeout()` wrapper is a `Promise.race` and cannot interrupt synchronous blocking code. `isolated` now defaults to `true`, with `isolated: false` kept as an explicit opt-out. Added `runner.isolation.test.ts` covering the properties in-process execution cannot provide.
- **`npm audit` clean again in root and `gitpage/`.** Cleared 7 root advisories (1 critical, 2 high, 3 moderate, 1 low) and 5 in `gitpage/` (1 critical, 2 high, 2 low), which were failing the `npm audit --audit-level=low` gate in `security-ci-cd.yml`. Patch/minor bumps plus an `esbuild ^0.28.1` override for GHSA-g7r4-m6w7-qqqr (advisory covers `esbuild serve`, which this project never runs).

- **Localhost UI hardening.** The server registered no Express error handler and 19 of its 25 routes awaited service calls with no `try/catch`; Express 4 does not forward async rejections, so those requests hung, and where an error did surface the default handler rendered the stack trace — with absolute filesystem paths — into the response. Added a route wrapper and a terminal error handler. Added `Host` validation (a rebound DNS name resolving to 127.0.0.1 produces a same-origin request that the loopback bind and CORS allowlist both accept) and disabled `x-powered-by`.
- **`bundlePath` confined to the state directory.** `POST /api/submission/validate` and `/api/submission/score` passed the request-supplied path straight to `fs.readFile`, and the returned JSON parse error embeds the start of the file — a read oracle for anything the process could open, reachable by any local process because the mutation token is opt-in. `workshopExport` already constrained its write path; both submission endpoints now apply the same rule.
- **`.gitignore` covers `.env`, `.env.*` and `.npmrc`** (with a `!.env.example` negation). The repository has a public origin, so such a file would previously have been untracked-but-not-ignored and picked up by `git add .`.

### Fixed

- Submission keywords repaired in three concept cards: `cicd-security-08` (split "short-lived"), `cicd-security-10` (Portuguese "ambiente") and `supply-chain-06` (the fragment "encies").
- **Machine-translation damage repaired across `projects/lab-targets/`.** Commit `717d08f` ran a naive substring replacement that matched inside words and left much of the source untranslated. Identifiers and string literals were restored against `f196874^`: `criticall` → `critical` (21 sites), `finalezeOrderUnsafe`, the `Rotation`/`expiration` family, `explicitavelOutput`, `_implementationSnapshot`. One of these was functional, not cosmetic — `dependency-audit-gate-weak-lab-v1` compared `severity === 'criticall'`, which matches no real severity, so the fixture blocked on nothing and contradicted its own README. Prose was rewritten in context across 229 files, and four entries in the lab-targets index that pointed at non-existent directories were corrected.
- **The Portuguese locale actually translates again.** `cli/ctf-cli/src/messages/pt.ts` was byte-identical to `en.ts`, so `CTF_LANG=pt` — advertised in README, QUICKSTART, STATUS and CLI_GUIDE — returned English for all 48 keys.
- **CLI contract defects:** `submission init` with no profile exited 2 having printed nothing in human mode; `tests run --json` reported `ok:true` before awaiting the suite; the legacy `start`/`validate`/`submit` aliases printed raw stack traces where their canonical counterparts printed clean messages; `workshop` used exit code 2 for runtime failures while `challenge` used 1; `submission validate`/`score` emitted `errors` instead of the documented `error` envelope.
- **Test suites no longer write an `undefined/` directory into the repository root.** Seven test files restored `process.env.APPSEC_CTF_HOME = prevHome` in a `finally` block; assigning `undefined` to a `process.env` property stores the string `"undefined"`, so `getStateDir()` resolved to `<cwd>/undefined` and subsequent tests shared that polluted state instead of the real default.
- **CLI smoke tests are hermetic and assert the real contract.** They read the developer's actual `~/.appsec-ctf`, so the outcome depended on whether that machine had an active profile; two cases claimed to check exit code `1` for an unknown challenge id but stopped at the profile precondition, which exits `2` by design.
- **Playwright specs are deterministic.** `e2e/global-setup.ts` seeds a disposable state directory and pins `APPSEC_CTF_HOME` for the UI server under test, so the dashboard, workshop and projects specs assert the populated view instead of branching on ambient machine state. Fixed two strict-mode locator violations and added coverage for the `/api` 400 and 404 error paths.
- **Skipping lab-tests no longer costs a process spawn.** The runner resolves `lab-tests/run.js` before choosing a strategy, so the 115 challenges without lab-tests are skipped without launching Node.
- `package.json` version aligned to `3.1.2`, matching the released tag and changelog.

### Tests

- Replaced tautological cases that could not fail: `workshopTracksApplication.test.ts` was named after a module it never imported; `policy-runtime/runner.test.ts` used one fixture that tripped both pack rules while asserting only `findings.length > 0`; the workshop export guard had no coverage of its accepted path. Added `locale.test.ts` (key parity, arity, and "PT is not a copy of EN") and `runner.isolation.test.ts`.
- Temp directories are cleaned up: a full run previously left roughly twenty behind.

### Documentation

- `docs/CLI_GUIDE.md` documents the exit-code contract (`0` / `1` / `2`) and the `--json` failure shape, corrects the `doctor` Node baseline from 18 to 22, and records that `CTF_LANG` covers CLI-owned messages only — 16 call sites surface service errors verbatim, and those carry a message rather than a code.
- Four documents advertised "Node 18+" against an enforced floor of 22 (`docs/UI_GUIDE.md`, `docs/LAB_TESTS.md`, `gitpage/README.md`).
- Seven prose references in maintained documents pointed at internal reports purged in `e602fd8` and now gitignored; each redirected to a document that exists. `docs/ROADMAP.md` and `docs/RELEASE_VERSIONING.md` were a release behind, and the versioning policy now spells out bump-then-tag ordering.
- Removed `docs/COMPATIBILITY.md`, a stub whose only content was a redirect, along with the `docs/README.md` section that existed to explain it.
- `pipelines/README.md` is now tracked; `README.md` already linked it.
- Removed stale hard-coded counts and the resolved version-mismatch note from `STATUS.md` and `docs/MAINTAINABILITY_NOTES.md`.

## [3.1.2] — 2026-05-05

Patch on the **v3.1.x** line with one important functional fix (validators for the 120 challenges) and a set of CLI/UX/i18n improvements. No breaking changes.

### Fixed

- **Validators — fixed starter path in all 120 challenges** (`projects/challenges/*/validator/validator.js`): the `validate(workspacePath)` function no longer looks for `starter/README.md` inside the workspace — `workspacePath` already points to the starter content copied by the orchestrator, so the extra `"starter"` segment caused `safeRead` to return empty and any real `README.md` to be ignored. Applied mechanically via `scripts/fixStarterPathInValidators.cjs` (auditable, idempotent, validates syntax before writing).

### Added

- **CLI — `submit` shows score breakdown:** after `challenge submit` the CLI prints `base`, each bonus (`+N code: reason`) and each deduction (`-N code: reason`) returned by the scoring engine. Now possible because `submitEvidence` (in `platform/core` and `submissionOrchestrationService`) returns the full `ScoreResult`.
- **CLI — `workshop next` without argument:** when there is exactly one active project session, `ctf workshop next` resolves the `projectId` automatically; with several active, it lists the IDs and asks you to specify one.
- **CLI — enriched `catalog show`:** challenge detail now includes `status`, `lab target`, `learning objectives`, and consistent tabular formatting.
- **CLI — expanded EN/PT i18n:** new keys for `catalog`, `progress`, and `workshop` (`CATALOG_HEADER`, `PROGRESS_ROW`, `WORKSHOP_CHECKPOINT`, `WORKSHOP_NO_ACTIVE_SESSION`, etc.). Hard-coded PT strings migrated to the `messages/` module.
- **UI — structured `/api/*` 404 fallback:** non-existent `/api/...` routes no longer fall back to the SPA (`index.html`); they return `{ error: "API route not found: <method> <path>" }` with status 404.
- **UI — opt-in demo leaderboard:** `GET /api/leaderboard` filters out the demo profile `PlayableCore` (`p-demo-playablecore`) by default; `?include_demo=true` includes it.

### Changed

- **`QUICKSTART.md`:** updated `--tag` examples (kebab-case + repetition for OR — `--tag devsecops --tag supply-chain`); the bundles section references the correct fields of the current schema (`evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`) and clarifies that placeholders or short text do not get the evidence bonus.

## [3.1.1] — 2026-04-28

Stabilization patch for the **v3.1.x** line. Introduces no new functionality — restores security gates, closes one `npm audit` advisory, hardens remote CI, and tidies documentation. The `v3.1.0` tag remains immutable on the original commit; `v3.1.1` represents the actually stabilized state.

### Added

- **CTF-aware security CI restored** ([`.github/workflows/security-ci-cd.yml`](.github/workflows/security-ci-cd.yml)): Semgrep, Snyk Code, CodeQL, Snyk Open Source, Trivy (vuln/misconfig/secret), Gitleaks, Dependency Review (PR), actionlint, and a new `npm audit` job covering root and `gitpage/`. The scanners exclude by design the intentionally vulnerable fixtures (`projects/challenges/**`, `projects/lab-targets/**`, `templates/**`, `docs/05-challenges/**`) via `.semgrepignore`, `.github/codeql/config.yml`, [`.gitleaks.toml`](.gitleaks.toml), `.snyk`, and `TRIVY_SKIP_DIRS`. Real platform code (`cli/`, `platform/`, `shared/`, `scoring/`, `ui/localhost-ui/`, `scripts/`, `.github/`, `gitpage/`) remains under strict analysis.
- **`gitpage/` explicitly validated in CI:** new `gitpage` job in `github-ci-cd.yml` runs `npm ci`, `npm run test` (43 tests), and `npm run build:gh` in the workspace.
- **3D hero scene code-splitting:** `gitpage/vite.config.ts` now splits `three`, `@react-three/*`, and `postprocessing` into vendor chunks (`three-core`, `three-helpers`) via `manualChunks`. The `HeroScene3D` chunk drops to ~8 kB; bundle budget documented with `chunkSizeWarningLimit: 700`.

### Changed

- **`github-ci-cd.yml` — strong gate with `ci:full`:** silent `npm run … --if-present` calls removed. The `quality-and-tests` job runs `npm ci` + `npm run test:e2e:install` (chromium) + `npm run ci:full` (catalog → quality:check → typecheck → vitest → format:check → Playwright e2e). Playwright failures publish `playwright-report/` as an artifact.
- **`SECURITY.md`:** points to the restored security workflow and documents the CTF-aware scope (paths excluded by design).
- **`docs/RELEASE_SMOKE_POLICY.md`:** removed references to already-deleted planning documents (`DEPENDABOT_TRIAGE_*`, `STRICT_GO_*`, `FINAL_RELEASE_DECISION`); cross-references updated to [`RELEASE_READINESS_CHECKLIST.md`](docs/RELEASE_READINESS_CHECKLIST.md), [`RELEASE_VERSIONING.md`](docs/RELEASE_VERSIONING.md), [`SECURITY.md`](SECURITY.md), and the security workflow.
- **`docs/RELEASE_VERSIONING.md`:** added the **3.1.1** milestone and synchronized the "next milestones" reference.

### Fixed

- **`postcss` < 8.5.10 (GHSA-qx2v-qp2m-jg93, moderate):** bumped to `postcss@8.5.12` at the root and in `gitpage/`. `npm audit --audit-level=low` now reports **0 vulnerabilities** in both workspaces.
- **Relative Markdown links:** scanned 423 files, 215 relative links validated — 0 broken after the removal of internal docs in the V3/H1/H2/STRICT_GO/DEPENDABOT_TRIAGE series.

### Security

- The `npm audit` gate is now executed in CI (`npm-audit` job in `security-ci-cd.yml`) with `--audit-level=low`, failing on any `low+` advisory for the real platform and for the GitPage.
- The CTF exclusion policy is documented inline in the workflow YAML ("CTF intentional vulnerable fixtures") and in [`SECURITY.md`](SECURITY.md), reinforcing that findings inside challenge starters / lab-targets are by design — and must not be interpreted as product flaws.

## [3.1.0] — 2026-04-23

### Added

- **CLI — error boundaries with `DomainError`:** expected domain errors (missing profile, challenge not started, missing evidence file) are now caught by the handlers and converted to clean messages via `cliExitFail`, replacing stack traces exposed to the user.
- **CLI — color and formatting via `chalk`:** the `cli/ctf-cli/src/format.ts` module exposes helpers `fmt.success/fail/warn/info/muted/id/path/points`, `fmt.severity`, `fmt.difficulty`, `fmt.decision` (`✓ pass` / `✗ fail`), and prefixes `[OK]/[FAIL]/[SKIP]/[ERR]/[RUN]`. Honors `NO_COLOR` and disables automatically in pipes/CI.
- **CLI — `challenge reset`:** command to restart the workspace from the starter, with `--keep-progress` to preserve attempt history.
- **CLI — global flag `--verbose` / `CTF_DEBUG=1`:** exposes `w.debug()` for non-JSON diagnostics (active profile, resolved paths, internal decisions).
- **CLI — shell completions (`ctf completions <bash|zsh|fish>`):** dynamically generated script that includes challenge and project IDs from the current catalog, installable with `eval "$(ctf completions bash)"`.
- **CLI — EN/PT i18n:** `cli/ctf-cli/src/messages/{en,pt}.ts` module with English as the base language. Selected via `CTF_LANG=pt|en` or `LANG`; defaults to English.
- **CLI — `submit --dry-run`:** simulates submission by computing the score without writing to the leaderboard.
- **CLI — visible attempt count:** `challenge validate` includes `attempt #N` in the output by default.
- **CLI — "next step" messages:** after `challenge start`, `validate` (pass/fail), `submit`, `reset`, and `workshop start/next`, the CLI explicitly indicates the next action.
- **CLI — `submission validate/validate-full` inline documentation:** the `--help` output of both commands now describes the 4 validation layers and clarifies when to use each.
- **UI — POST action endpoints:** `/api/challenges/:id/{start,validate,submit}`, `/api/workshop/project/:projectId/{start,next}`, `/api/profiles` allow mutations from external interfaces. Protected by the `requireUiMutationToken` guard (`APPSEC_CTF_UI_TOKEN`).
- **UI — version in `/api/system/health`:** the response includes `version` read from `package.json` to identify instances in multi-instructor workshops.
- **Catalog — tag normalization:** gate in `scripts/validate-catalog.ts` requires `kebab-case` for all `technicalTags`; 120 manifests migrated.
- **Leaderboard — demo profile filter:** `PlayableCore` is now treated as a demo profile and is hidden from the leaderboard by default.
- **Deprecation with removal version:** legacy aliases (`list`, `start`, `validate`, `submit`, `profile-set-name`) now declare removal in `v4.0.0`.

### Changed

- **Catalog filtering — case-insensitive:** `--tag` in `catalog list`, `lab-tests run`, and `workshop tracks create` normalizes both sides to lowercase. Mixed-case tags (`API Security`, `AppSec`) no longer cause silent empty results.
- **`catalog list` — coherent filtered projects:** the project listing now reflects only those with challenges in the result, eliminating the "10 projects / 50 challenges" discrepancy when filters are applied.
- **`workshop export` — contextualized error:** when the output path violates the security restriction (must be within `~/.appsec-ctf/exports/`), the message indicates the allowed area and a valid example. The command's `addHelpText` documents the restriction.
- **`lab-tests run` — output without ambiguity:** distinct states `[OK]`, `[FAIL]`, `[SKIP]` replace the contradictory `[OK] N/N failures`.
- **CI/CD — hardening of the 3 workflows:** added `step-security/harden-runner` (egress audit), `persist-credentials: false`, `fetch-depth: 1`, and minimum permissions per job. `github-ci-cd.yml` now runs `format:check` and `typecheck` in the `lint` job.
- **Security pipeline — SAST/SCA expansion:** added CodeQL (`javascript-typescript` + `python` matrix), Snyk Code, and Snyk Open Source with SARIF upload. Snyk jobs skip cleanly when `SNYK_TOKEN` is not configured — they don't fail in forks.

### Security

- Isolated lab-test execution still happens via child process with timeout, closed stdin, and stdout limited to 512 KB.
- No new unauthenticated endpoints introduced. Mutating POST endpoints remain covered by `requireUiMutationToken` when `APPSEC_CTF_UI_TOKEN` is set.
- `workshop export` preserves the path restriction (`~/.appsec-ctf/exports/`) against accidental path traversal; the change only covers communicating the limit to the user.

### Repository

- **OSS scaffolding:** added `.github/dependabot.yml` (npm root + `/gitpage` + github-actions, weekly scheduling), `.github/CODEOWNERS`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/{config,bug_report,feature_request}.yml` with deflection to GitHub Security Advisories.
- **README:** badges for CI, security, license, Node, TypeScript, challenges, and lab-only scope. Note about `CTF_LANG` and `NO_COLOR`.
- **`.gitignore`:** excludes `/melhorias/` (internal improvement-planning drafts).

## [3.0.2] — 2026-04-16

### Changed

- **gitpage — 3D hero redesign (AppSec Control Plane):** the 3D hero scene was completely redesigned. The "Lab node graph" visualization was replaced with a semantic "AppSec Control Plane" with 6 node types (attack, defense, pipeline, artifact, policy, runtime), animated flows via Catmull-Rom curves, 3-layer orbital rings, and HUD labels mapped to security domains. Post-processing with Bloom + Vignette added via `@react-three/postprocessing`.
- **gitpage — modular refactor of `HeroScene3D`:** monolithic component (117 lines) split into 7 focused modules under `hero-control-plane/`: `palette.ts`, `constants.ts`, `SecurityControlPlaneCore`, `OrbitalRings`, `SemanticNodes`, `PipelineFlows`, `HudLabels`, `SecurityPostProcessing`.
- **gitpage — constants extracted to `constants.ts`:** all magic numbers (node radii, counts, mobile threshold, rotation speeds, amplitudes, opacities) centralized in `hero-control-plane/constants.ts`.

### Added

- **gitpage — unit tests for hero pure logic:** `SemanticNodes.logic.test.ts` and `HudLabels.logic.test.ts` cover `colorForType`, `buildSemanticNodes` (desktop/mobile counts, radii, types, angular positioning), and HUD label resolution (`LABEL_TO_TYPE`, type→label mapping, mobile cap). Vitest configured under `gitpage/`.
- **gitpage — dependencies:** `@react-three/postprocessing@^2.16.3` and `postprocessing@^6.39.0` added.

## [3.0.1] — 2026-04-14

### Added

- **policyPackIds in the manifest:** field `policyPackIds?: string[]` added to `ChallengeManifestSchema` (Zod). 36 challenges in the `iac-security`, `cicd-security`, and `k8s-container` categories now reference the associated executable packs (`edu.iac.insecure-config`, `edu.cicd.secrets-and-permissions`, `edu.k8s.security-context`). Integrity verified by `npm run validate-catalog`.
- **Lab-tests sandbox (`isolated: true`):** `runChallengeLabTests` accepts `isolated: true` to run `run.js` in a separate child process with configurable timeout (default 30s), clean environment (no parent credentials), closed stdin, and stdout limited to 512 KB. Documented in `docs/LAB_TESTS.md`.
- **Sequential workshop per project:** `WorkshopProjectSessionSchema`, functions `workshopProjectStart`, `workshopProjectNext`, `workshopProjectStatus`, `workshopProjectList` in core; commands `ctf workshop start <projectId>`, `ctf workshop next <projectId>`, `ctf workshop project-status` in the CLI; endpoints `/api/workshop/project/sessions` and `/api/workshop/project/:projectId/status` in the UI. Documented in `docs/WORKSHOP_GUIDE.md`.
- **docs/OFFICIAL_CATALOG_DISTRIBUTION.md:** mandatory document created with the list of 10 projects, policy pack table, and lab target coverage status.
- **docs/MAINTAINABILITY_NOTES.md:** maintenance notes for contracts, policies, lab-tests, workshop, and boundaries.
- **docs/RELEASE_READINESS_CHECKLIST.md:** pre-release checklist with automatic gates, content, documentation, security, and Git.

### Changed

- **CI/CD:** `ci.yml` and `deploy-gitpage.yml` replaced with three specialized workflows: `github-ci-cd.yml` (general CI), `security-ci-cd.yml` (Semgrep + Trivy + Gitleaks + actionlint), and `deploy-github-pages.yml` (Pages deploy).
- **Challenge metadata refresh:** `challenge.json` and `starter/README.md` updated for categories `api-security-05..12`, `business-logic-01..12`, `cicd-security-01..12`, `iac-security-01..09`, `identity-session-03..12`.
- **master-challenge-matrix.json:** `generatedAt` updated to `2026-04-14`; 36 challenge entries updated with `policyPackIds`.
- **docs/ROADMAP.md:** items "Expand lab targets", "Executable policies in the manifest", "Isolated executable tests", and "Advanced workshop mode" marked as `[x]`.
- **docs/POLICIES.md:** documented the `policyPackIds` field, packs table, and addition instructions.
- **docs/VALIDATION_ARCHITECTURE.md:** documented rule types and resolution by `policyPackIds`.
- **scripts/validate-catalog.ts:** verifies referential integrity of `policyPackIds` — each packId must exist under `policies/packs/`.

## [3.0.0] — 2026-04-11

### Added

- **CY6-118:** lab target `ai-governance-rastreabilidade-auditoria-weak-lab-v1` ↔ `ai-security-12` (`projects/lab-targets/ai-governance-rastreabilidade-auditoria-weak-lab-v1/`); report `docs/CY6_118_EXECUTION_REPORT.md`.
- **CY6-117:** lab target `ai-remediation-qa-verification-weak-lab-v1` ↔ `ai-security-11` (`projects/lab-targets/ai-remediation-qa-verification-weak-lab-v1/`); report `docs/CY6_117_EXECUTION_REPORT.md`.
- **CY6-116:** lab target `secure-prompt-templates-baseline-weak-lab-v1` ↔ `ai-security-10` (`projects/lab-targets/secure-prompt-templates-baseline-weak-lab-v1/`); report `docs/CY6_116_EXECUTION_REPORT.md`.
- **CY6-115:** lab target `ai-cicd-riscos-gates-weak-lab-v1` ↔ `ai-security-09` (`projects/lab-targets/ai-cicd-riscos-gates-weak-lab-v1/`); report `docs/CY6_115_EXECUTION_REPORT.md`.
- **CY6-114:** lab target `human-in-the-loop-approvals-logs-weak-lab-v1` ↔ `ai-security-08` (`projects/lab-targets/human-in-the-loop-approvals-logs-weak-lab-v1/`); report `docs/CY6_114_EXECUTION_REPORT.md`.
- **CY6-113:** lab target `model-output-injection-sanitization-weak-lab-v1` ↔ `ai-security-07` (`projects/lab-targets/model-output-injection-sanitization-weak-lab-v1/`); report `docs/CY6_113_EXECUTION_REPORT.md`.
- **CY6-112:** lab target `data-governance-classification-redaction-weak-lab-v1` ↔ `ai-security-06` (`projects/lab-targets/data-governance-classification-redaction-weak-lab-v1/`); report `docs/CY6_112_EXECUTION_REPORT.md`.
- **CY6-111:** lab target `secure-coding-ai-guardrails-weak-lab-v1` ↔ `ai-security-05` (`projects/lab-targets/secure-coding-ai-guardrails-weak-lab-v1/`); report `docs/CY6_111_EXECUTION_REPORT.md`.
- **CY6-110:** lab target `threat-modeling-ai-assisted-weak-lab-v1` ↔ `ai-security-04` (`projects/lab-targets/threat-modeling-ai-assisted-weak-lab-v1/`); report `docs/CY6_110_EXECUTION_REPORT.md`.
- **CY6-109:** lab target `ai-policy-uso-sdlc-weak-lab-v1` ↔ `ai-security-03` (`projects/lab-targets/ai-policy-uso-sdlc-weak-lab-v1/`); report `docs/CY6_109_EXECUTION_REPORT.md`.
- **CY6-108:** lab target `ai-code-review-triage-explicavel-weak-lab-v1` ↔ `ai-security-02` (`projects/lab-targets/ai-code-review-triage-explicavel-weak-lab-v1/`); report `docs/CY6_108_EXECUTION_REPORT.md`.
- **CY6-107:** lab target `prompt-hygiene-leakage-secrets-weak-lab-v1` ↔ `ai-security-01` (`projects/lab-targets/prompt-hygiene-leakage-secrets-weak-lab-v1/`); report `docs/CY6_107_EXECUTION_REPORT.md`.
- **CY6-106:** lab target `incident-response-dependency-compromise-weak-lab-v1` ↔ `supply-chain-12` (`projects/lab-targets/incident-response-dependency-compromise-weak-lab-v1/`); report `docs/CY6_106_EXECUTION_REPORT.md`.
- **CY6-105:** lab target `third-party-code-review-baseline-weak-lab-v1` ↔ `supply-chain-11` (`projects/lab-targets/third-party-code-review-baseline-weak-lab-v1/`); report `docs/CY6_105_EXECUTION_REPORT.md`.
- **CY6-104:** lab target `package-scripts-risk-mitigation-weak-lab-v1` ↔ `supply-chain-10` (`projects/lab-targets/package-scripts-risk-mitigation-weak-lab-v1/`); report `docs/CY6_104_EXECUTION_REPORT.md`.
- **CY6-103:** lab target `license-policy-allow-deny-weak-lab-v1` ↔ `supply-chain-09` (`projects/lab-targets/license-policy-allow-deny-weak-lab-v1/`); report `docs/CY6_103_EXECUTION_REPORT.md`.
- **CY6-102:** lab target `integrity-signature-verification-weak-lab-v1` ↔ `supply-chain-08` (`projects/lab-targets/integrity-signature-verification-weak-lab-v1/`); report `docs/CY6_102_EXECUTION_REPORT.md`.
- **CY6-101:** lab target `private-registry-config-weak-lab-v1` ↔ `supply-chain-07` (`projects/lab-targets/private-registry-config-weak-lab-v1/`); report `docs/CY6_101_EXECUTION_REPORT.md`.
- **CY6-100:** lab target `dependency-review-policy-pack-weak-lab-v1` ↔ `supply-chain-06` (`projects/lab-targets/dependency-review-policy-pack-weak-lab-v1/`); report `docs/CY6_100_EXECUTION_REPORT.md`.
- **CY6-099:** lab target `dependency-confusion-mitigation-weak-lab-v1` ↔ `supply-chain-05` (`projects/lab-targets/dependency-confusion-mitigation-weak-lab-v1/`); report `docs/CY6_099_EXECUTION_REPORT.md`.
- **CY6-098:** lab target `provenance-build-attestation-weak-lab-v1` ↔ `supply-chain-04` (`projects/lab-targets/provenance-build-attestation-weak-lab-v1/`); report `docs/CY6_098_EXECUTION_REPORT.md`.
- **CY6-097:** lab target `sbom-generation-baseline-weak-lab-v1` ↔ `supply-chain-03` (`projects/lab-targets/sbom-generation-baseline-weak-lab-v1/`); report `docs/CY6_097_EXECUTION_REPORT.md`.
- **CY6-096:** lab target `typosquatting-detection-prevention-weak-lab-v1` ↔ `supply-chain-02` (`projects/lab-targets/typosquatting-detection-prevention-weak-lab-v1/`); report `docs/CY6_096_EXECUTION_REPORT.md`.
- **CY6-095:** lab target `lockfile-hygiene-updates-weak-lab-v1` ↔ `supply-chain-01` (`projects/lab-targets/lockfile-hygiene-updates-weak-lab-v1/`); report `docs/CY6_095_EXECUTION_REPORT.md`.
- **CY6-094:** lab target `cluster-baseline-cis-inspired-weak-lab-v1` ↔ `k8s-container-12` (`projects/lab-targets/cluster-baseline-cis-inspired-weak-lab-v1/`); report `docs/CY6_094_EXECUTION_REPORT.md`.
- **CY6-093:** lab target `egress-control-ssrf-mitigation-weak-lab-v1` ↔ `k8s-container-11` (`projects/lab-targets/egress-control-ssrf-mitigation-weak-lab-v1/`); report `docs/CY6_093_EXECUTION_REPORT.md`.
- **CY6-092:** lab target `serviceaccounts-automount-tokens-weak-lab-v1` ↔ `k8s-container-10` (`projects/lab-targets/serviceaccounts-automount-tokens-weak-lab-v1/`); report `docs/CY6_092_EXECUTION_REPORT.md`.
- **CY6-091:** lab target `container-scanning-gate-weak-lab-v1` ↔ `k8s-container-09` (`projects/lab-targets/container-scanning-gate-weak-lab-v1/`); report `docs/CY6_091_EXECUTION_REPORT.md`.
- **CY6-090:** lab target `runtime-readonly-rootfs-weak-lab-v1` ↔ `k8s-container-08` (`projects/lab-targets/runtime-readonly-rootfs-weak-lab-v1/`); report `docs/CY6_090_EXECUTION_REPORT.md`.
- **CY6-089:** lab target `k8s-secrets-env-var-weak-lab-v1` ↔ `k8s-container-07` (`projects/lab-targets/k8s-secrets-env-var-weak-lab-v1/`); report `docs/CY6_089_EXECUTION_REPORT.md`.
- **CY6-088:** lab target `admission-controls-policies-weak-lab-v1` ↔ `k8s-container-06` (`projects/lab-targets/admission-controls-policies-weak-lab-v1/`); report `docs/CY6_088_EXECUTION_REPORT.md`.
- **CY6-087:** lab target `pod-security-privileged-hostpath-weak-lab-v1` ↔ `k8s-container-05` (`projects/lab-targets/pod-security-privileged-hostpath-weak-lab-v1/`); report `docs/CY6_087_EXECUTION_REPORT.md`.
- **CY6-086:** lab target `networkpolicy-baseline-weak-lab-v1` ↔ `k8s-container-04` (`projects/lab-targets/networkpolicy-baseline-weak-lab-v1/`); report `docs/CY6_086_EXECUTION_REPORT.md`.
- **CY6-085:** lab target `k8s-rbac-least-privilege-weak-lab-v1` ↔ `k8s-container-03` (`projects/lab-targets/k8s-rbac-least-privilege-weak-lab-v1/`); report `docs/CY6_085_EXECUTION_REPORT.md`.
- **CY6-084:** lab target `image-pinning-tags-vs-digests-weak-lab-v1` ↔ `k8s-container-02` (`projects/lab-targets/image-pinning-tags-vs-digests-weak-lab-v1/`); report `docs/CY6_084_EXECUTION_REPORT.md`.
- **CY6-083:** lab target `k8s-security-context-baseline-weak-lab-v1` ↔ `k8s-container-01` (`projects/lab-targets/k8s-security-context-baseline-weak-lab-v1/`); report `docs/CY6_083_EXECUTION_REPORT.md`.
- **CY6-082:** lab target `detection-as-code-workflow-weak-lab-v1` ↔ `observability-12` (`projects/lab-targets/detection-as-code-workflow-weak-lab-v1/`); report `docs/CY6_082_EXECUTION_REPORT.md`.
- **CY6-081:** lab target `authz-failures-logging-weak-lab-v1` ↔ `observability-11` (`projects/lab-targets/authz-failures-logging-weak-lab-v1/`); report `docs/CY6_081_EXECUTION_REPORT.md`.
- **CY6-080:** lab target `incident-timeline-audit-correlation-weak-lab-v1` ↔ `observability-10` (`projects/lab-targets/incident-timeline-audit-correlation-weak-lab-v1/`); report `docs/CY6_080_EXECUTION_REPORT.md`.
- **CY6-079:** lab target `detection-ssrf-egress-anomalies-weak-lab-v1` ↔ `observability-09` (`projects/lab-targets/detection-ssrf-egress-anomalies-weak-lab-v1/`); report `docs/CY6_079_EXECUTION_REPORT.md`.
- **CY6-078:** lab target `threat-modeling-logging-requirements-weak-lab-v1` ↔ `observability-08` (`projects/lab-targets/threat-modeling-logging-requirements-weak-lab-v1/`); report `docs/CY6_078_EXECUTION_REPORT.md`.
- **CY6-077:** lab target `sensitive-actions-no-alerting-lab-v1` ↔ `observability-07` (`projects/lab-targets/sensitive-actions-no-alerting-lab-v1/`); report `docs/CY6_077_EXECUTION_REPORT.md`.
- **CY6-076:** lab target `tamper-evident-logs-baseline-weak-lab-v1` ↔ `observability-06` (`projects/lab-targets/tamper-evident-logs-baseline-weak-lab-v1/`); report `docs/CY6_076_EXECUTION_REPORT.md`.
- **CY6-075:** lab target `structured-logging-no-correlation-ids-lab-v1` ↔ `observability-05` (`projects/lab-targets/structured-logging-no-correlation-ids-lab-v1/`); report `docs/CY6_075_EXECUTION_REPORT.md`.
- **CY6-074:** lab target `alert-fatigue-no-tuning-lab-v1` ↔ `observability-04` (`projects/lab-targets/alert-fatigue-no-tuning-lab-v1/`); report `docs/CY6_074_EXECUTION_REPORT.md`.
- **CY6-073:** lab target `detection-rule-brute-force-missing-lab-v1` ↔ `observability-03` (`projects/lab-targets/detection-rule-brute-force-missing-lab-v1/`); report `docs/CY6_073_EXECUTION_REPORT.md`.
- **CY6-072:** lab target `audit-logging-critical-events-weak-lab-v1` ↔ `observability-02` (`projects/lab-targets/audit-logging-critical-events-weak-lab-v1/`); report `docs/CY6_072_EXECUTION_REPORT.md`.
- **CY6-071:** lab target `log-redaction-secrets-pii-weak-lab-v1` ↔ `observability-01` (`projects/lab-targets/log-redaction-secrets-pii-weak-lab-v1/`); report `docs/CY6_071_EXECUTION_REPORT.md`.
- **CY6-070:** lab target `breakglass-no-expiry-weak-lab-v1` ↔ `iac-security-12` (`projects/lab-targets/breakglass-no-expiry-weak-lab-v1/`); report `docs/CY6_070_EXECUTION_REPORT.md`.
- **CY6-069:** lab target `secrets-manager-no-rotation-weak-lab-v1` ↔ `iac-security-11` (`projects/lab-targets/secrets-manager-no-rotation-weak-lab-v1/`); report `docs/CY6_069_EXECUTION_REPORT.md`.
- **CY6-068:** lab target `tls-min-version-ciphers-weak-lab-v1` ↔ `iac-security-10` (`projects/lab-targets/tls-min-version-ciphers-weak-lab-v1/`); report `docs/CY6_068_EXECUTION_REPORT.md`.
- **CY6-067:** lab target `iac-policy-pack-noop-weak-lab-v1` ↔ `iac-security-09` (`projects/lab-targets/iac-policy-pack-noop-weak-lab-v1/`); report `docs/CY6_067_EXECUTION_REPORT.md`.
- **CY6-066:** lab target `terraform-state-secrets-plaintext-weak-lab-v1` ↔ `iac-security-08` (`projects/lab-targets/terraform-state-secrets-plaintext-weak-lab-v1/`); report `docs/CY6_066_EXECUTION_REPORT.md`.
- **CY6-065:** lab target `private-networking-missing-baseline-weak-lab-v1` ↔ `iac-security-07` (`projects/lab-targets/private-networking-missing-baseline-weak-lab-v1/`); report `docs/CY6_065_EXECUTION_REPORT.md`.
- **CY6-064:** lab target `cloud-audit-logging-disabled-weak-lab-v1` ↔ `iac-security-06` (`projects/lab-targets/cloud-audit-logging-disabled-weak-lab-v1/`); report `docs/CY6_064_EXECUTION_REPORT.md`.
- **CY6-063:** lab target `iac-drift-undetected-weak-lab-v1` ↔ `iac-security-05` (`projects/lab-targets/iac-drift-undetected-weak-lab-v1/`); report `docs/CY6_063_EXECUTION_REPORT.md`.
- **CY6-062:** lab target `iam-wildcard-actions-weak-lab-v1` ↔ `iac-security-04` (`projects/lab-targets/iam-wildcard-actions-weak-lab-v1/`); report `docs/CY6_062_EXECUTION_REPORT.md`.
- **CY6-061:** lab target `encryption-at-rest-disabled-weak-lab-v1` ↔ `iac-security-03` (`projects/lab-targets/iac-encryption-at-rest-disabled-weak-lab-v1/`); report `docs/CY6_061_EXECUTION_REPORT.md`.
- **CY6-060:** lab target `terraform-open-ingress-weak-lab-v1` ↔ `iac-security-02` (`projects/lab-targets/terraform-open-ingress-weak-lab-v1/`); report `docs/CY6_060_EXECUTION_REPORT.md`.
- **CY6-059:** lab target `s3-bucket-public-access-weak-lab-v1` ↔ `iac-security-01` (`projects/lab-targets/s3-bucket-public-access-weak-lab-v1/`); report `docs/CY6_059_EXECUTION_REPORT.md`.
- **CY6-058:** lab target `release-no-provenance-attest-lab-v1` ↔ `cicd-security-12` (`projects/lab-targets/release-no-provenance-attest-lab-v1/`); report `docs/CY6_058_EXECUTION_REPORT.md`.
- **CY6-057:** lab target `policies-as-code-gate-noop-lab-v1` ↔ `cicd-security-11` (`projects/lab-targets/policies-as-code-gate-noop-lab-v1/`); report `docs/CY6_057_EXECUTION_REPORT.md`.
- **CY6-056:** lab target `dast-nonlocal-target-lab-v1` ↔ `cicd-security-10` (`projects/lab-targets/dast-nonlocal-target-lab-v1/`); report `docs/CY6_056_EXECUTION_REPORT.md`.
- **CY6-055:** lab target `build-repro-nonpinned-base-lab-v1` ↔ `cicd-security-09` (`projects/lab-targets/build-repro-nonpinned-base-lab-v1/`); report `docs/CY6_055_EXECUTION_REPORT.md`.
- **CY6-054:** lab target `oidc-workflow-static-secret-lab-v1` ↔ `cicd-security-08` (`projects/lab-targets/oidc-workflow-static-secret-lab-v1/`); report `docs/CY6_054_EXECUTION_REPORT.md`.
- **CY6-053:** lab target `branch-protection-weak-defaults-lab-v1` ↔ `cicd-security-07` (`projects/lab-targets/branch-protection-weak-defaults-lab-v1/`); report `docs/CY6_053_EXECUTION_REPORT.md`.
- **CY6-052:** lab target `sast-gate-no-high-block-lab-v1` ↔ `cicd-security-06` (`projects/lab-targets/sast-gate-no-high-block-lab-v1/`); report `docs/CY6_052_EXECUTION_REPORT.md`.
- **CY6-051:** lab target `ci-runner-weak-isolation-lab-v1` ↔ `cicd-security-05` (`projects/lab-targets/ci-runner-weak-isolation-lab-v1/`); report `docs/CY6_051_EXECUTION_REPORT.md`.
- **CY6-050:** lab target `artifact-checksum-not-verified-lab-v1` ↔ `cicd-security-04` (`projects/lab-targets/artifact-checksum-not-verified-lab-v1/`); report `docs/CY6_050_EXECUTION_REPORT.md`.
- **CY6-049:** lab target `dependency-scan-gate-always-pass-lab-v1` ↔ `cicd-security-03` (`projects/lab-targets/dependency-scan-gate-always-pass-lab-v1/`); report `docs/CY6_049_EXECUTION_REPORT.md`.
- **CY6-048:** lab target `ci-workflow-secret-echo-lab-v1` ↔ `cicd-security-02` (`projects/lab-targets/ci-workflow-secret-echo-lab-v1/`); report `docs/CY6_048_EXECUTION_REPORT.md`.
- **CY6-047:** lab target `workflow-token-overprivileged-lab-v1` ↔ `cicd-security-01` (`projects/lab-targets/workflow-token-overprivileged-lab-v1/`); report `docs/CY6_047_EXECUTION_REPORT.md`.
- **CY6-046:** lab target `abuse-case-pack-happy-only-lab-v1` ↔ `business-logic-12` (`projects/lab-targets/abuse-case-pack-happy-only-lab-v1/`); report `docs/CY6_046_EXECUTION_REPORT.md`.
- **CY6-045:** lab target `admin-privileged-no-dual-approve-lab-v1` ↔ `business-logic-11` (`projects/lab-targets/admin-privileged-no-dual-approve-lab-v1/`); report `docs/CY6_045_EXECUTION_REPORT.md`.
- **CY6-044:** lab target `order-total-invariant-bypass-lab-v1` ↔ `business-logic-10` (`projects/lab-targets/order-total-invariant-bypass-lab-v1/`); report `docs/CY6_044_EXECUTION_REPORT.md`.
- **CY6-043:** lab target `entitlement-declared-tier-trust-lab-v1` ↔ `business-logic-09` (`projects/lab-targets/entitlement-declared-tier-trust-lab-v1/`); report `docs/CY6_043_EXECUTION_REPORT.md`.
- **CY6-042:** lab target `inventory-oversell-check-then-act-lab-v1` ↔ `business-logic-08` (`projects/lab-targets/inventory-oversell-check-then-act-lab-v1/`); report `docs/CY6_042_EXECUTION_REPORT.md`.
- **CY6-041:** lab target `refund-double-apply-lab-v1` ↔ `business-logic-07` (`projects/lab-targets/refund-double-apply-lab-v1/`); report `docs/CY6_041_EXECUTION_REPORT.md`.
- **CY6-040:** lab target `fraud-signals-unstructured-log-lab-v1` ↔ `business-logic-06` (`projects/lab-targets/fraud-signals-unstructured-log-lab-v1/`); report `docs/CY6_040_EXECUTION_REPORT.md`.
- **CY6-039:** lab target `client-declared-price-lab-v1` ↔ `business-logic-05` (`projects/lab-targets/client-declared-price-lab-v1/`); report `docs/CY6_039_EXECUTION_REPORT.md`.
- **CY6-038:** lab target `per-user-quota-burst-lab-v1` ↔ `business-logic-04` (`projects/lab-targets/per-user-quota-burst-lab-v1/`); report `docs/CY6_038_EXECUTION_REPORT.md`.
- **CY6-037:** lab target `workflow-step-skip-lab-v1` ↔ `business-logic-03` (`projects/lab-targets/workflow-step-skip-lab-v1/`); report `docs/CY6_037_EXECUTION_REPORT.md`.
- **CY6-036:** lab target `coupon-stacking-lab-v1` ↔ `business-logic-02` (`projects/lab-targets/coupon-stacking-lab-v1/`); report `docs/CY6_036_EXECUTION_REPORT.md`.
- **CY6-035:** lab target `debit-check-then-act-race-lab-v1` ↔ `business-logic-01` (`projects/lab-targets/debit-check-then-act-race-lab-v1/`); report `docs/CY6_035_EXECUTION_REPORT.md`.
- **CY6-034:** lab target `sso-role-claim-default-admin-lab-v1` ↔ `identity-session-12` (`projects/lab-targets/sso-role-claim-default-admin-lab-v1/`); report `docs/CY6_034_EXECUTION_REPORT.md`.
- **CY6-033:** lab target `session-revoke-without-ownership-lab-v1` ↔ `identity-session-11` (`projects/lab-targets/session-revoke-without-ownership-lab-v1/`); report `docs/CY6_033_EXECUTION_REPORT.md`.
- **CY6-032:** lab target `auth-audit-leaks-pii-lab-v1` ↔ `identity-session-10` (`projects/lab-targets/auth-audit-leaks-pii-lab-v1/`); report `docs/CY6_032_EXECUTION_REPORT.md`.
- **CY6-031:** lab target `jwt-localstorage-store-lab-v1` ↔ `identity-session-09` (`projects/lab-targets/jwt-localstorage-store-lab-v1/`); report `docs/CY6_031_EXECUTION_REPORT.md`.
- **CY6-030:** lab target `oauth-redirect-prefix-only-lab-v1` ↔ `identity-session-08` (`projects/lab-targets/oauth-redirect-prefix-only-lab-v1/`); report `docs/CY6_030_EXECUTION_REPORT.md`.
- **CY6-029:** lab target `password-policy-login-unthrottled-lab-v1` ↔ `identity-session-07` (`projects/lab-targets/password-policy-login-unthrottled-lab-v1/`); report `docs/CY6_029_EXECUTION_REPORT.md`.
- **CY6-028:** lab target `mfa-enrollment-gap-lab-v1` ↔ `identity-session-06` (`projects/lab-targets/mfa-enrollment-gap-lab-v1/`); report `docs/CY6_028_EXECUTION_REPORT.md`.
- **CY6-027:** lab target `csrf-synchronizer-omitted-lab-v1` ↔ `identity-session-05` (`projects/lab-targets/csrf-synchronizer-omitted-lab-v1/`); report `docs/CY6_027_EXECUTION_REPORT.md`.
- **CY6-026:** lab target `logout-no-server-revoke-lab-v1` ↔ `identity-session-04` (`projects/lab-targets/logout-no-server-revoke-lab-v1/`); report `docs/CY6_026_EXECUTION_REPORT.md`.
- **CY6-025:** lab target `jwt-payload-trust-lab-v1` ↔ `identity-session-03` (`projects/lab-targets/jwt-payload-trust-lab-v1/`); report `docs/CY6_025_EXECUTION_REPORT.md`.
- **CY6-024:** lab target `gateway-policy-bypass-lab-v1` ↔ `api-security-12` (`projects/lab-targets/gateway-policy-bypass-lab-v1/`); report `docs/CY6_024_EXECUTION_REPORT.md`.
- **CY6-023:** lab target `sensitive-api-cache-public-lab-v1` ↔ `api-security-11` (`projects/lab-targets/sensitive-api-cache-public-lab-v1/`); report `docs/CY6_023_EXECUTION_REPORT.md`.
- **CY6-022:** lab target `request-log-no-redaction-lab-v1` ↔ `api-security-10` (`projects/lab-targets/request-log-no-redaction-lab-v1/`); report `docs/CY6_022_EXECUTION_REPORT.md`.
- **CY6-021:** lab target `openapi-drift-ignored-lab-v1` ↔ `api-security-09` (`projects/lab-targets/openapi-drift-ignored-lab-v1/`); report `docs/CY6_021_EXECUTION_REPORT.md`.
- **CY6-020:** lab target `cors-origin-echo-lab-v1` ↔ `api-security-08` (`projects/lab-targets/cors-origin-echo-lab-v1/`); report `docs/CY6_020_EXECUTION_REPORT.md`.
- **CY6-019:** lab target `idempotency-key-ignored-lab-v1` ↔ `api-security-07` (`projects/lab-targets/idempotency-key-ignored-lab-v1/`); report `docs/CY6_019_EXECUTION_REPORT.md`.
- **CY6-018:** lab target `api-raw-entity-response-lab-v1` ↔ `api-security-06` (`projects/lab-targets/api-raw-entity-response-lab-v1/`); report `docs/CY6_018_EXECUTION_REPORT.md`.
- **CY6-017:** lab target `unsafe-nosql-filter-lab-v1` ↔ `api-security-05` (`projects/lab-targets/unsafe-nosql-filter-lab-v1/`); report `docs/CY6_017_EXECUTION_REPORT.md`.
- **CY6-016:** lab target `api-token-querystring-lab-v1` ↔ `api-security-04` (`projects/lab-targets/api-token-querystring-lab-v1/`); report `docs/CY6_016_EXECUTION_REPORT.md`.
- **CY6-015:** lab target `dependency-audit-gate-weak-lab-v1` ↔ `web-monolith-12` (`projects/lab-targets/dependency-audit-gate-weak-lab-v1/`); report `docs/CY6_015_EXECUTION_REPORT.md`.
- **CY6-014:** lab target `ssr-overexposed-context-lab-v1` ↔ `web-monolith-11` (`projects/lab-targets/ssr-overexposed-context-lab-v1/`); report `docs/CY6_014_EXECUTION_REPORT.md`.
- **CY6-013:** lab target `missing-security-headers-lab-v1` ↔ `web-monolith-10` (`projects/lab-targets/missing-security-headers-lab-v1/`); report `docs/CY6_013_EXECUTION_REPORT.md`.
- **CY6-012:** lab target `unsafe-json-parse-lab-v1` ↔ `web-monolith-09` (`projects/lab-targets/unsafe-json-parse-lab-v1/`); report `docs/CY6_012_EXECUTION_REPORT.md`.
- **CY6-011:** lab target `open-redirect-query-lab-v1` ↔ `web-monolith-08` (`projects/lab-targets/open-redirect-query-lab-v1/`); report `docs/CY6_011_EXECUTION_REPORT.md`.
- **CY6-010:** lab target `sql-string-concat-lab-v1` ↔ `web-monolith-07` (`projects/lab-targets/sql-string-concat-lab-v1/`); report `docs/CY6_010_EXECUTION_REPORT.md`.
- **CY6-009:** lab target `unsafe-upload-filename-lab-v1` ↔ `web-monolith-06` (`projects/lab-targets/unsafe-upload-filename-lab-v1/`); report `docs/CY6_009_EXECUTION_REPORT.md`.
- **CY6-008:** lab target `csrf-missing-token-lab-v1` ↔ `web-monolith-05` (`projects/lab-targets/csrf-missing-token-lab-v1/`); report `docs/CY6_008_EXECUTION_REPORT.md`.
- **CY6-007:** lab target `session-fixation-no-rotate-lab-v1` ↔ `identity-session-02` (`projects/lab-targets/session-fixation-no-rotate-lab-v1/`); report `docs/CY6_007_EXECUTION_REPORT.md`.
- **CY6-006:** lab target `ssrf-unsafe-fetch-lab-v1` ↔ `web-monolith-04` (`projects/lab-targets/ssrf-unsafe-fetch-lab-v1/`); report `docs/CY6_006_EXECUTION_REPORT.md`.
- **CY6-005:** lab target `no-rate-limit-lab-v1` ↔ `api-security-03` (`projects/lab-targets/no-rate-limit-lab-v1/`); report `docs/CY6_005_EXECUTION_REPORT.md`.
- **CY6-004:** lab target `session-cookie-flags-lab-v1` ↔ `identity-session-01` (`projects/lab-targets/session-cookie-flags-lab-v1/`); report `docs/CY6_004_EXECUTION_REPORT.md`.
- **v3.0.0 planning:** preparation state (`docs/V3_RELEASE_PREPARATION_STATE.md`), scope and criteria (`docs/V3_SCOPE.md`, `docs/V3_SUCCESS_CRITERIA.md`, `docs/V3_RELEASE_THEMES.md`), execution order H1→CY6-004→release (`docs/V3_EXECUTION_ORDER.md`), **H1** plan (`docs/H1_PREPARATION_PLAN.md`), transition report (`docs/V3_TRANSITION_REPORT.md`).
- **v2.0.0 post-release** (documentation hygiene, **not** treated as immediate publication): Dependabot triage (`docs/DEPENDABOT_TRIAGE_v2_0_0.md`), hygiene (`docs/POST_RELEASE_HYGIENE_v2_0_0.md`), v2.0.0 reference notes/checklist (`docs/FINAL_PUBLIC_RELEASE_NOTES_v2_0_0.md`, `docs/RELEASE_PUBLICATION_CHECKLIST_v2_0_0.md`), smoke policy (`docs/RELEASE_SMOKE_POLICY.md`), discipline (`docs/NEXT_CYCLE_DISCIPLINE.md`), CY6-004 plan (`docs/CY6_004_PREPARATION_PLAN.md`), v2 post-release report (`docs/POST_RELEASE_ACTION_REPORT_v2_0_0.md`).

### Changed

- **Strategy:** **deferred** immediate commit/push/publication of the hygiene line; **active release target** documentation: **v3.0.0**; **H1** before **CY6-004** (`docs/NEXT_CONTINUATION_POINT.md`, `docs/V6_EXECUTION_BACKLOG.md`).
- `README.md`, `projects/lab-targets/README.md`: **sixty-nine** challenges with a lab target after CY6-067.

### Fixed

- **H1 (v3):** `path-to-regexp` **0.1.13** via `overrides` in `package.json` — mitigates [GHSA-37ch-88jc-xwx2](https://github.com/advisories/GHSA-37ch-88jc-xwx2); Express remains on **4.x**. See `docs/H1_EXECUTION_REPORT.md`.
- **H2 (v3):** `vitest` **^3.2.4** (from **2.x**) — **Vite/esbuild** chain updated; `npm audit` **0** at the root. See `docs/H2_EXECUTION_REPORT.md`.

## [2.0.0] — 2026-03-30

### Added

- **CY6-002:** lab target `mass-assignment-lab-v1` ↔ `api-security-02` (`projects/lab-targets/mass-assignment-lab-v1/`).
- Reconciliation and continuity artifacts: `docs/POST_V1_RELEASE_DOC_RECONCILIATION.md`, `docs/CURRENT_METRICS_RECONCILIATION.md`, `docs/TECHNICAL_DEBT_RECONCILIATION_POST_PA021.md`, `docs/ROADMAP_THEME_BOUNDARIES.md`, `docs/CY6_002_EXECUTION_REPORT.md`, `docs/CY6_003_HANDOFF.md`, `docs/GENERAL_PROJECT_RAY_X_ACTION_REPORT.md`.
- **E2E** tests of the localhost UI with **Playwright** (`e2e/ui-localhost.spec.ts`, `playwright.config.ts`); scripts `npm run test:e2e`, `test:e2e:ui`, `test:e2e:install`; CI job `e2e-ui-localhost` (Ubuntu + Chromium).
- Documentation in `docs/UI_GUIDE.md` and `docs/UI_REFINEMENT_VALIDATION.md`.

### Changed

- Release **v0.2.0** / strict GO documents: archive banners + current truth (`STRICT_GO_FINAL_REPORT`, `FINAL_RELEASE_*`, `L10_FINAL_CLOSURE`, `LAUNCH_BLOCKER_REMEDIATION_LOG`, `TAG_V0_2_0_RELEASE_STEPS`, `UI_SMOKE_CHECKLIST_V0_2_0`).
- `docs/CURRENT_PROJECT_STATE.md`: Vitest metrics **25** files / **52** tests; cross-reference to `CURRENT_METRICS_RECONCILIATION.md`.
- `docs/FINAL_TECHNICAL_DEBT_REGISTER.md`: post-PA021 reconciliation appendix.
- `README.md`: **five** challenges with lab target; `projects/lab-targets/README.md`, `FINAL_LAUNCH_CHECKLIST.md` aligned.
- `docs/NEXT_CONTINUATION_POINT.md`, `docs/V6_EXECUTION_BACKLOG.md`, `docs/NEXT_ENGINEERING_CYCLE_PLAN_V6.md`, `docs/ROADMAP.md` (link to V6 boundaries).
- `ui/localhost-ui/src/server.ts`: CORS allows `Origin` on `127.0.0.1`/`localhost` on the **same port** as `PORT` (supports E2E on 3100 without colliding with manual UI on 3000).
- `package.json`: version **2.0.0**.

## [1.0.0] — 2026-03-30

### Added

- `docs/DOCUMENTATION_HYGIENE_v1.0.md` — record of documentation hygiene.
- `docs/GITHUB_RELEASE_v1.0_TEMPLATE_EN.md` — template text (English) for the **GitHub Release** form.

### Changed

- Hygiene of `docs/`: removal of duplicated intermediate cycle plans (files `NEXT_ENGINEERING_CYCLE_PLAN_V2.md` … `V5.md`), point-in-time CY2/CY3 artifacts, redundant one-off audit reports, standalone `PA009`/`PA010`, standalone `R005_*`, duplicated UI refinement reports, `STRICT_GO_CLOSURE_PLAN.md`, `GIT_STATUS_RELEASE_CLEANUP.md`. References updated in hub documents (`NEXT_ENGINEERING_CYCLE_PLAN.md`, `CURRENT_PROJECT_STATE.md`, `NEXT_CYCLE_DECISION.md`, etc.).
- `package.json`: version **1.0.0** (release of the **lab-only** product line; no warranty change — see `WHAT_EXISTS_WHAT_DOES_NOT.md`).

## [0.2.0] — 2026-03-30

### Added

- `LICENSE` (MIT) at the root.
- `docs/RELEASE_VERSIONING.md`: version and tag policy for source-code release (`private` npm remains; distribution via clone/source).
- `docs/LAUNCH_BLOCKER_REMEDIATION_LOG.md`, `docs/FINAL_RELEASE_VERIFICATION.md`, `docs/FINAL_RELEASE_DECISION.md`: launch blocker remediation and post-verification decision.

### Changed

- `README.md`, `docs/CTF_OVERVIEW.md`: alignment with the **120×** `published` catalog, **10** projects; **4** challenges with optional lab target under `projects/lab-targets/`.
- `SECURITY.md`: reporting instructions for GitHub repos (Security Advisories or `[security]` issue).
- `QUICKSTART.md`, `docs/PLAYER_GUIDE.md`: catalog scale; Node 18+ vs CI Node 20 note.
- `docs/FINAL_RELEASE_READINESS_ASSESSMENT.md`: removal of fixed obsolete test counts; cross-reference to `FINAL_RELEASE_VERIFICATION.md`.
- `docs/FINAL_AUDIT_SKEPTICAL_REVIEW.md`: §7 — historical context "5/120 published" obsolete vs the current catalog.

## [0.1.0] — 2026-03-25

### Added

- Initial foundation: contracts, core, validation-runtime, scoring, leaderboard, CLI, localhost UI, sample challenge, Vitest tests.

## Work history (pre-consolidation in the changelog)

_The entries below cite `.md` files that may have been removed during **v1.0.0** hygiene; see `docs/DOCUMENTATION_HYGIENE_v1.0.md`._

### Added

- Refinement of the **localhost operational UI** (`ui/localhost-ui/`): CSS tokens (`:root`), identity aligned to the `Paleta_Cores_CTF_Plataform.png` palette, components (alerts, badges, tables, leaderboard, metrics), accessibility improvements, and submission with semantic + JSON summary; documentation in `docs/UI_LOCALHOST_DESIGN_SYSTEM.md` (later one-off refinement reports archived/removed in v1.0.0).
- `docs/NEXT_CYCLE_DECISION.md`, `docs/V5_CANDIDATE_OPTIONS.md`, `docs/V5_RECOMMENDED_DIRECTION.md`: post-CY4 decision (V4 closure, V5 options, recommended direction "lab target realism").
- `docs/NEXT_ENGINEERING_CYCLE_PLAN_V5.md`: Cycle 5 (placeholder) — recommended theme and links to the decision.
- `docs/CY3_CLI_UI_TYPING_INVENTORY.md`: CY3-002 inventory (`any` / TS suppressions in CLI and localhost UI; no findings in TS; `server.ts` aligned with `catch (e: unknown)`).
- `docs/PA021_FOCUSED_REAUDIT_POST_WAVE2.md`: closing opinion for the post-audit backlog **PA-000…PA-020** (GO decision; repository maturity remains *controlled evolution*).
- `docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`: explicit plan for the post-PA cycle (items **CY2-*** — residual typing, optional UI wiring, scope exclusions).
- Monorepo structure aligned with top-level areas: `projects/`, `platform/`, `scoring/`, `shared/`, `cli/`, `ui/`, `tests/`, `examples/`, `local-data/`, `.github/`.
- Foundational documentation: CTF, player, instructor, maintainer, CLI/UI, compatibility guides, master vulnerability matrix (planning), difficulty/severity/scoring models.
- Templates under `templates/` for safe expansion (challenge, finding, remediation, validation, hint, policy, test, project).
- Challenge catalog under `projects/catalog/` and packages under `projects/challenges/`.

### Changed

- Planning: `docs/NEXT_ENGINEERING_CYCLE_PLAN_V4.md` completed; `docs/NEXT_ENGINEERING_CYCLE_PLAN.md` points to Cycle V5 and `docs/NEXT_CYCLE_DECISION.md`.
- Typing: `readJsonFile<unknown>` in settings bootstrap and the catalog cache in `leaderboardApplication` (Cycle 2 / CY2-001); plan in `docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`.
- Typing (CY2-002 — full core scope): `catch (e: unknown)` in `matrixApplication.ts`, `submissionApplication.ts`, `submissionValidationApplication.ts`, `doctorApplication.ts`; previous coverage in `jsonFileStore`, dashboard, readSubmissions, officialCatalogScaffold, and `leaderboard-store`. **CY3-004:** same pattern in `platform/validation-runtime` (`validatorRunner.ts`, `submissionValidation.ts`); deferred CY2-002 closed — `docs/CY2_002_RISK_MAP.md`.
- Localhost UI: catalog filters and submission form moved to `ui/localhost-ui/src/public/formWiring.js` (Cycle 2 / CY2-003).
- Documentation: CY2-004 review of `quality-check` (`docs/CY2_QUALITY_CHECK_REVIEW.md`); **Cycle 2** of plan V2 closed without a new gate rule (`docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`).
- Localhost UI: workshop wiring in `workshopWiring.js` (`appsecWorkshopWiring`); `hashchange` on `globalThis`; Cycle 3 plan in `docs/NEXT_ENGINEERING_CYCLE_PLAN_V3.md` (CY3-001).
- Localhost UI: `ensureBootstrapped` in `ui/localhost-ui/src/server.ts` uses `catch (e: unknown)` and a message consistent with the core (CY3-002).
- **Breaking (structure):** code moved from `packages/*` and `apps/*` to `shared/`, `platform/`, `scoring/`, `cli/`, `ui/`.
- Versioned data paths: from `data/` to `projects/catalog` and `projects/challenges`.
- R-011 remediation completed: `publishedChallengesE2E.test.ts` covers the `start -> validate -> validate-full -> score -> submit` loop for all `published` challenges, with verification of leaderboard/dashboard projections.
- Remediation documentation and release checklist updated to reflect closure of R-001..R-011 and `npm run ci:check` evidence.
- Wave 1 of content promoted to `published` (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) with validation in `validate-catalog`, `test`, and `ci:check`.
- Wave 2 of content promoted to `published` (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) with validation in `validate-catalog`, `publishedChallengesE2E`, and `ci:check`.
- Full content promotion completed: catalog at `projects/catalog/master-challenge-matrix.json` with **120/120** `published` challenges.
- Documentation alignment after scaling completed for central reports (`IMPLEMENTATION_VERIFICATION_REPORT`, `FINAL_POST_REMEDIATION_AUDIT_REPORT`, `FINAL_POST_REMEDIATION_SCORECARD`, `ROADMAP`).
- Documentation policy published in `docs/DOCUMENTATION_STATE_POLICY.md` to separate "current state" from "historical snapshot".
- Post-audit backlog refined with execution slices in `docs/POST_AUDIT_EXECUTION_BACKLOG.md`.
- Post-audit backlog **PA-000…PA-020** marked completed in `docs/POST_AUDIT_EXECUTION_BACKLOG.md`; `PA-002` made explicit in *execution updates*; `POST_AUDIT_ROADMAP.md`, `ARCHITECTURE.md`, `NEXT_ENGINEERING_CYCLE_PLAN.md`, `ROADMAP_DEPENDENCY_MAP.md`, and `ROADMAP_PRIORITIZATION_RATIONALE.md` aligned with closure (2026-03-30).
- Documentation: Cycle V3 formally closed (`NEXT_ENGINEERING_CYCLE_PLAN_V3.md`); Cycle V4 placeholder (`NEXT_ENGINEERING_CYCLE_PLAN_V4.md`); `NEXT_CONTINUATION_POINT.md` and `NEXT_ENGINEERING_CYCLE_PLAN.md` updated.
- Typing (Cycle 4 / CY4-001): `cli/ctf-cli/src/main.ts` — `main().catch((err: unknown) => …)` with `instanceof Error` for stack/message; plan in `docs/NEXT_ENGINEERING_CYCLE_PLAN_V4.md`.
- Typing (Cycle 4 / CY4-002): `shared/contracts/src/matrix-integrity.ts` — `catch (e: unknown)` in `checkMasterMatrixIntegrity` (Zod parse); error messages unchanged.
- `validate-catalog` gate (Cycle 4 / CY4-003): after matrix integrity, verifies existence of `projects/challenges/<id>` directory for each challenge; `scripts/challengePackageDirs.ts` + `scripts/challengePackageDirs.test.ts`; roadmap in `docs/ROADMAP.md`.
- `validate-catalog` gate (Cycle 4 / CY4-008): each `challenge.json` validated with `ChallengeManifestInputSchema` and `id` consistent with the folder; `scripts/challengeManifestGate.ts` + tests; `docs/ROADMAP.md` (optional item closed).
- Documentation (Cycle 4 / CY4-004): `ARCHITECTURE.md`, `DECISIONS.md` (ADR-009), `contracts/SCHEMAS.md` — references to the catalog script aligned with `scripts/validate-catalog.ts` and the folder check (no obsolete `validate-catalog.mjs`).
- Documentation (Cycle 4 / CY4-005): `ARCHITECTURE.md` — "Validation" section with submission pipeline (`validateSubmissionAllLayers`) and `ci:check` gates; `VALIDATION_ARCHITECTURE.md` with cross-reference; `ROADMAP.md` — unified pipeline item marked with evidence.
- Documentation (Cycle 4 / CY4-006): `CLI_GUIDE.md` — `ctf submission init`, minimal assisted flow, removal of the non-existent `--policy-pack` flag in `validate-full`; `ROADMAP.md` — assisted `EvidenceBundle` generation item marked (behavior already in `evidenceTemplateApplication` / `submission init`).
