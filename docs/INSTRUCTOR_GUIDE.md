# Instructor guide

## Goal

Lead a **local** session focused on defensive analysis, evidence, and remediation, using the CLI as the operational reference.

## Before the session

1. Ask participants for Node LTS + a clone of the repo + `npm install`.
2. Confirm `npm run validate-catalog` and `npm run ctf -- bootstrap`.
3. Have them set profiles with agreed names (no sensitive data).
4. Tell them the reference fixes (`solution/`) and write-ups (`WRITEUP.md`) are in the clone, and agree that nobody opens them before their own fix passes. For a competitive event, distribute the challenge packages without those files.

## During the session

- **Workshop:** use the flow described in [WORKSHOP_GUIDE.md](./WORKSHOP_GUIDE.md) — steps `plan → workspace → validate → submit` without duplicating core logic.
- **Tracks (new):** create and activate a track to select subsets by filters (project/difficulty/severity/tags/status) and to monitor the local cohort.

```bash
npm run ctf -- workshop tracks create --id ws-foundations --title "Foundations" --project web-monolith-security --severity high
npm run ctf -- workshop tracks activate ws-foundations
npm run ctf -- workshop status-cohort
npm run ctf -- dashboard cohort
```

- **Export (new):** export local results (track + cohort + leaderboard) for conscious sharing.

```bash
npm run ctf -- workshop export --out workshop-export.json
```

  The file is written to the `exports` folder of the local state (`~/.appsec-ctf/exports/` by default).

- **Encourage:** root cause, citable evidence, the minimum necessary remediation.
- **Forbid** using these materials against unauthorized systems (see [SECURITY_GUARDRAILS.md](./SECURITY_GUARDRAILS.md)).

## Per-challenge materials

Each package lives in `projects/challenges/<id>/` (the Expert operation in `projects/expert/<id>/`): the brief is `starter/README.md`; validators must not depend on the Internet.

## After the session

- Optional: collect leaderboard exports (local JSON file from each machine) for discussion — without mandatory centralization in the current core.

## Current limitations

A rich dashboard and global policies are still incremental; see [ROADMAP.md](./ROADMAP.md).
