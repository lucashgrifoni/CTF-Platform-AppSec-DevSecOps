# Leaderboard (local)

## Contract status (consumption)

- **Canonical read source for CLI/UI:** `LeaderboardView` derived by `buildLocalLeaderboardView`.
- **Incremental store (`leaderboard.json`):** internal persistence used in the submission flow and for compatibility; it is not the canonical source for external consumption.
- Formal decision: `docs/DECISIONS.md` (ADR-010).

## Current behavior (implemented)

The leaderboard shown by the CLI/UI is a **deterministic read-model** derived from:

- bundles in `stateDir/submissions/*.json` (validated EvidenceBundle)
- the catalog (`master-challenge-matrix.json` / cache)
- the scoring engine (`calculateScore`)

This avoids "mock" rankings and ensures traceability: every point comes from real submissions.

## What it shows

- **ranking by total score**
- score by:
  - participant
  - project
  - severity
  - difficulty
  - technical tag
- **completed challenges** (best score per challenge)
- **validation success rate** (passes/submissions)

## UI / export

The UI can read the same entries via the internal API. To share results in a class, export the local JSON consciously (no unnecessary PII).

## Related documentation

- [SCORING_MODEL.md](./SCORING_MODEL.md)
