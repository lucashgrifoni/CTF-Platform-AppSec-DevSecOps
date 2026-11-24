# Participant guide

## Preparation

1. Follow [QUICKSTART.md](../QUICKSTART.md).
2. Set a local profile (`profile-set-name`) — used only **on your machine**.

The current catalog includes **120** `published` challenges (see `projects/catalog/master-challenge-matrix.json`). Not all of them have an optional folder under `projects/lab-targets/`; most use only the package in `projects/challenges/<id>/`.

## Typical flow

1. `bootstrap` — initializes state and the catalog cache.
2. `list` — pick a challenge.
3. `start <challengeId>` — copies the **starter** to the workspace at `~/.appsec-ctf/workspaces/<profileId>/<challengeId>/`.
4. Edit the workspace files to **patch** / **harden** as described in the challenge brief (defensive content).
5. `validate <challengeId>` — runs **lab-only** validators; review the findings in the terminal.
6. When the full flow is available: `submit` with a valid evidence bundle.

## Hints and write-ups

In a mission built from the new template, read `starter/README.md` for the brief.
Use `ctf challenge hint <challengeId> [n]` for a free question. Start with hint 1
(the default) and ask for 2 or 3 if needed. Reading a hint costs no points.

Edit your workspace and run `ctf challenge validate <challengeId>`. After a pass,
`ctf challenge writeup <challengeId>` shows what caused the problem and how the
reference fix works. The CLI checks the latest validation for this mission and
your active profile each time. The five existing missions are awaiting migration
and may report missing content.

## UI

Optional: `npm run ui` and use **only** `http://127.0.0.1:<port>`. The UI delegates to the same logic as the CLI.

## Tips

- Read the `README` inside the challenge package at `projects/challenges/<id>/`.
- Do not introduce real secrets; always use fictional data.

## Scoring

In Hunt + Fix missions (see `ctf challenge hunt` in the CLI guide), capturing the
flag earns 40% of the base points and a passing fix earns the other 60%. Bonuses and deductions apply to
the edit. A discovery write-up requires both capture and a passing validation.
Your installation key and code are on your own disk, so you can compute your
own token. Local results carry no ranking value.

Summary: [SCORING_MODEL.md](./SCORING_MODEL.md). Local leaderboard: [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md).
