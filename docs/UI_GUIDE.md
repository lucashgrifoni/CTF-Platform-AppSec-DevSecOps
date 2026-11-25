# UI Guide

## Scope

- Server in `ui/localhost-ui/src/server.ts`.
- Listens on **127.0.0.1** and the `PORT` (default `3000`).
- Static assets in `ui/localhost-ui/src/public/`.
- In-browser routing via hash (`#/...`) to make startup easy without a bundler.

## Design system (tokens and components)

- **Documentation:** [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — palette, ramps, semantic tokens, severity, focus, theming, accessibility floor and governance. Covers this UI and `gitpage/`.
- **Source of truth:** `design-system/tokens/source.json` — the only hand-authored colour file. Regenerate with `npm run design:build`; verify with `npm run design:verify`.
- **Generated tokens:** `ui/localhost-ui/src/public/tokens.css` — build output, do not edit.
- **Implementation:** `ui/localhost-ui/src/public/styles.css` — component classes only, naming semantic tokens; no CSS framework.
- **Living style guide:** run `npm run ui` and open <http://127.0.0.1:3000/styleguide.html>. It links the real stylesheets, so every component shown is the shipping artefact.

## E2E tests (Playwright)

- **Command:** `npm run test:e2e` — starts the UI on `127.0.0.1:3100` (via Playwright's `webServer`) and runs `e2e/ui-localhost.spec.ts`.
- **Chromium installation (one-off per machine/CI):** `npm run test:e2e:install`.
- **Interactive UI mode:** `npm run test:e2e:ui`.
- **CORS:** the server accepts the `Origin` matching the effective port (`PORT`); required for the browser to talk to the API on the same origin on ports ≠ 3000.
- **Validation:** [`e2e/ui-localhost.spec.ts`](../e2e/ui-localhost.spec.ts) (Playwright) and [`docs/RELEASE_SMOKE_POLICY.md`](./RELEASE_SMOKE_POLICY.md) for the manual smoke rule.
- **Accessibility:** [`e2e/design-system-a11y.spec.ts`](../e2e/design-system-a11y.spec.ts) walks the rendered DOM on every route in both themes, checking contrast, focus indicators and target sizes. It catches what token-level checking cannot — CSS specificity regressions.

## Principle

Every UI action must map to the **same** application layer as the CLI (`@appsec/platform-core`), with no validation or scoring logic duplicated on the client.

## Incremental modularization (current state)

- `ui/localhost-ui/src/public/apiClient.js` centralizes HTTP calls and the local mutation token.
- `ui/localhost-ui/src/public/router.js` centralizes parsing/validation of the hash route (`#/...`).
- `ui/localhost-ui/src/public/formWiring.js` centralizes the HTML and event handlers for the catalog filters and the submission form (`createFormWiring` → `appsecFormWiring`).
- `ui/localhost-ui/src/public/workshopWiring.js` centralizes the start/validate/export handlers for the workshop (`createWorkshopWiring` → `appsecWorkshopWiring`).
- `ui/localhost-ui/src/public/views.js` centralizes views extracted by domain (currently: `home`, `health`, `projects`, `challenges`, `challenge details`, `dashboard`, `leaderboard`, `workshop`).
- `ui/localhost-ui/src/public/app.js` remains the orchestrator for routing/rendering and wiring (workshop actions, tabs, title).
- Goal: reduce coupling without changing the public behavior of the UI.
- Light QoL / accessibility: skip link, visible focus, `aria-busy` / `aria-current`, per-route title.

## v1 views

- Home / Overview
- Projects Catalog
- Challenge Catalog
- Challenge Details
- Submission Validation Result
- Progress Dashboard
- Local Leaderboard
- Workshop Overview
- System Health / Setup Status

## Supported filters in the challenge catalog

- `project`
- `severity`
- `difficulty`
- `tag` (technical profile tags; can repeat)
- `status`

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

- Works on Linux/macOS/Windows with Node 22+ (`package.json` `engines`; `ctf doctor` enforces the same floor).
- Paths with spaces are supported because the UI uses Node/Express APIs and not shell commands for domain logic.
- When local paths are needed (e.g., bundle validation), use absolute paths to reduce ambiguity between shells.
