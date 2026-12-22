# UI Guide

## Scope

- Server in `ui/localhost-ui/src/server.ts`.
- Listens on **127.0.0.1** and the `PORT` (default `3000`).
- Static assets in `ui/localhost-ui/src/public/`.
- In-browser routing via hash (`#/...`) to make startup easy without a bundler.

## Design system (tokens and components)

- **Documentation:** [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — palette, ramps, semantic tokens, severity, focus, theming, accessibility floor and governance. Covers this UI.
- **Source of truth:** `design-system/tokens/source.json` — the only hand-authored colour file. Regenerate with `npm run design:build`; verify with `npm run design:verify`.
- **Generated tokens:** `ui/localhost-ui/src/public/tokens.css` — build output, do not edit.
- **Implementation:** `ui/localhost-ui/src/public/styles.css` — component classes only, naming semantic tokens; no CSS framework.
- **Living style guide:** run `npm run ui` and open <http://127.0.0.1:3000/styleguide.html>. It links the real stylesheets, so every component shown is the shipping artefact.

## E2E tests (Playwright)

- **Command:** `npm run test:e2e` — starts the UI on `127.0.0.1:3100` (via Playwright's `webServer`) and runs every `e2e/*.spec.ts`.
- **Progression and mission complete:** [`e2e/progression.spec.ts`](../e2e/progression.spec.ts) covers the progress page, the submit → mission-complete flow, calm mode and reduced motion, the no-request-outside-localhost rule and the 375px layout. `GET /api/progression` and the progression part of the submit response are mocked with `page.route` in the contract shapes ([`e2e/progressionFixtures.ts`](../e2e/progressionFixtures.ts)), so the specs exercise the UI on its own.
- **Untrusted text:** [`e2e/security.spec.ts`](../e2e/security.spec.ts) checks that API error text, progression strings and mission-complete strings render as text, never as markup.
- **Chromium installation (one-off per machine/CI):** `npm run test:e2e:install`.
- **Interactive UI mode:** `npm run test:e2e:ui`.
- **CORS:** the server accepts the `Origin` matching the effective port (`PORT`); required for the browser to talk to the API on the same origin on ports ≠ 3000.
- **Validation:** [`e2e/ui-localhost.spec.ts`](../e2e/ui-localhost.spec.ts) (Playwright) and [`docs/RELEASE_SMOKE_POLICY.md`](./RELEASE_SMOKE_POLICY.md) for the manual smoke rule.
- **Accessibility:** [`e2e/design-system-a11y.spec.ts`](../e2e/design-system-a11y.spec.ts) walks the rendered DOM on every route in both themes, checking contrast, focus indicators and target sizes. It catches what token-level checking cannot — CSS specificity regressions.

## Principle

Every UI action must map to the **same** application layer as the CLI (`@appsec/platform-core`), with no validation or scoring logic duplicated on the client.

## Incremental modularization (current state)

- `ui/localhost-ui/src/public/apiClient.js` centralizes HTTP calls and the local mutation token.
- `ui/localhost-ui/src/public/router.js` centralizes parsing/validation of the hash route (`#/name?query`, plus one optional path segment: `#/complete/<challengeId>` → `params.pathId`).
- `ui/localhost-ui/src/public/pixel.js` holds the shared pixel helpers: fixed pixel icons, zero-padded counters, the segmented XP bar, difficulty pips and the severity whitelist used for class names (`appsecPixel`).
- `ui/localhost-ui/src/public/formWiring.js` centralizes the HTML and event handlers for the mission board filters, the challenge start/validate actions and the submission form, including "Submit evidence" (`createFormWiring` → `appsecFormWiring`).
- `ui/localhost-ui/src/public/workshopWiring.js` centralizes the start/validate/export handlers for the workshop (`createWorkshopWiring` → `appsecWorkshopWiring`).
- `ui/localhost-ui/src/public/views.js` centralizes views extracted by domain (`home`, `health`, `projects`, `challenges`, `challenge details`, `dashboard`, `leaderboard`, `workshop`).
- `ui/localhost-ui/src/public/progressionViews.js` renders the Progress page and the Mission Complete screen (`createProgressionViews` → `appsecProgressionViews`). The last submission result is kept in memory only.
- `ui/localhost-ui/src/public/theme.js` handles the theme toggle (system / light / dark) and the **Calm** toggle that turns off grid, scanlines, glow and animation.
- `ui/localhost-ui/src/public/app.js` remains the orchestrator for routing/rendering and wiring (actions, tabs, header status, title).
- Light QoL / accessibility: skip link, visible focus, `aria-busy` / `aria-current`, per-route title.
- Every API string is rendered through `esc()` or `textContent`; class names built from data are whitelisted.

## Views (amber on ink, v2)

| Route | Tab | Screen |
|---|---|---|
| `#/home` | Home | Operator card (name, `LVL n · TITLE`, XP bar), last-validation terminal, stat tiles (score, cleared, in progress, hit rate), sectors, doctor strip |
| `#/challenges` | Missions | Mission board: search, format chips (missions / all, plus concept when the catalog has concept cards), one row of chips each for difficulty, severity and the player's mission status (rows combine; each chip shows how many missions it would leave), "More filters" (project, challenge ID, catalog status, tags), mission cards with severity ribbon and status, and concept cards (`CONCEPT · 0 PTS`) when there are any |
| `#/challenge?id=` | Briefing | Breadcrumb, chips, briefing with objectives, start/validate actions, the folder of a started mission (where to edit the code), last-run terminal, run stats, write-up locked until the first pass |
| `#/submission` | Submit | How to create the bundle with `ctf submission init`, bundle validation, score preview and **Submit evidence** (`POST /api/challenges/:id/submit`) |
| `#/complete/<id>` | Submit | Submission result. Mission complete: points, score breakdown, lab test, unlocked badges / write-up / rank, XP before → after. When the last validation failed the screen says **Submission not counted** instead and lists what to do next |
| `#/progress` | Progress | Level card, XP bar, progress by sector (bars of cleared, in-progress and not-started missions; `?by=difficulty` or `?by=severity` regroups them and `?view=table` shows the same numbers as a table), activity over the last 30 days with a timeline of the latest events, an **Open report** button, and the badge grid (locked badges show how to earn them) |
| `/report` | (Progress, new tab) | The progress report from `ctf report`, served as one self-contained HTML page with `Content-Security-Policy: default-src 'none'` so it loads nothing else; print it to save as PDF |
| `#/leaderboard` | Ranking | High scores table |
| `#/workshop` | Workshop | Workshop sessions and export |
| `#/health` | System | Doctor checks |
| `#/projects`, `#/dashboard` | (Missions, Progress) | Project catalog and per-project stats, linked from the board and the progress page |

Below 640px the navigation becomes a bottom bar: Home, Missions, Ranking and System stay one tap
away and the other routes move into **More**.

## Supported filters in the challenge catalog

- `project`
- `challenge` (challenge ID)
- `severity`
- `difficulty`
- `tag` (technical profile tags; can repeat)
- `status`
- `state` (the player's mission status: `new`, `progress` or `cleared`; applied in the browser)
- `q` (search on title, id, project and tags; applied in the browser)
- `format` (`missions` or `concepts`; applied in the browser)

## Local API (thin layer)

See `ui/localhost-ui/src/server.ts` for the current list. Main endpoints:

- `GET /api/overview`
- `GET /api/catalog/projects`
- `GET /api/catalog/challenges`
- `GET /api/challenges/:challengeId`
- `GET /api/progress`
- `GET /api/dashboard`
- `GET /api/dashboard/cohort`
- `GET /api/leaderboard`
- `GET /api/workshop`
- `GET /api/workshop/status`
- `GET /api/workshop/:challengeId`
- `POST /api/workshop/export`
- `POST /api/workshop/:challengeId/start`
- `POST /api/workshop/:challengeId/validate`
- `POST /api/submission/validate`
- `POST /api/submission/score`
- `POST /api/challenges/:challengeId/start`
- `POST /api/challenges/:challengeId/validate`
- `POST /api/challenges/:challengeId/submit` (body `{ evidenceBundlePath }`; the success response carries `score` and `progression`, see `shared/contracts/src/progression.ts`)
- `GET /api/progression` (level, XP and badges for the active profile)
- `GET /api/activity` (the active profile's activity, newest first: mission starts, latest validations, flag captures, best passing submissions and badge unlocks; see `shared/contracts/src/activity.ts`)
- `GET /api/system/health`

### Contract note for the leaderboard

- `GET /api/leaderboard` returns the **canonical read-model for reads** (derived `LeaderboardView`).
- `GET /api/overview` uses quick counts for a summary; it does not replace the canonical ranking contract.
- Formal decision: `docs/DECISIONS.md` (ADR-010).

## Local startup

```bash
npm run ui
```

Open `http://127.0.0.1:3000`.

## Operational security

- Do not expose the UI to the public Internet.
- The bind is explicitly on loopback (`127.0.0.1`) to avoid accidental exposure.
- Mutating endpoints (`POST`) accept optional hardening with `APPSEC_CTF_UI_TOKEN`; when set, the client must send `x-appsec-ui-token`. **When the variable is unset or empty the guard allows every mutation** — it is opt-in hardening, not a default control.
- The frontend automatically sends `x-appsec-ui-token` if `localStorage.appsecUiToken` exists.
- **Filesystem paths from the request body are confined to the state directory.** `POST /api/workshop/export` resolves `outPath` and refuses anything outside `<stateDir>/exports`; `POST /api/submission/validate` and `/api/submission/score` apply the same rule to `bundlePath` and reject with `400` otherwise. The CLI is deliberately not constrained this way — there the path comes from the user's own shell.
- The server binds loopback, validates the `Host` header (so a rebound DNS name is refused), and restricts browser origins to the effective port. A cross-origin page cannot reach the API: the JSON content type forces a preflight the origin allowlist rejects.
- Still set `APPSEC_CTF_UI_TOKEN` on a shared or multi-user machine — without it, any local process can drive the mutating endpoints.
- In shared environments, stop the process after the lab.

## Cross-platform notes

- Works on Linux/macOS/Windows with Node 22.12+ (`package.json` `engines`; `ctf doctor` enforces the same floor).
- Paths with spaces are supported because the UI uses Node/Express APIs and not shell commands for domain logic.
- When local paths are needed (e.g., bundle validation), use absolute paths to reduce ambiguity between shells.
