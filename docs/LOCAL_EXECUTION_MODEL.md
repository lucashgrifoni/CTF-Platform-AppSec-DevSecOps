# Local execution model

## Processes

| Process | Command | Purpose |
|----------|---------|--------|
| CLI | `npm run ctf -- …` | Operational core. |
| UI | `npm run ui` | Companion on **127.0.0.1**. |

They share the same state under `APPSEC_CTF_HOME` or `~/.appsec-ctf`.

## Bootstrap

1. Validates and caches `projects/catalog/master-challenge-matrix.json`.
2. Ensures the base state files (`profiles.json`, `progress.json`, …).

## Challenge flow

1. `start` copies `projects/challenges/<id>/starter/` → `workspaces/<profileId>/<id>/`.
2. `validate` runs the package validator; updates `progress.json`.
3. `submit` (when used) writes evidence and may update `leaderboard.json`.

## Localhost-only

- UI: host **127.0.0.1**, port `PORT` (default 3000).
- No SaaS dependency for the core documented here.

## State artifacts

See the participant's runtime folder (not versioned by default). Optional: [../local-data/README.md](../local-data/README.md).
