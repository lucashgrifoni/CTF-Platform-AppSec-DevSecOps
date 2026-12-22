# Participant guide

## Preparation

1. Follow [QUICKSTART.md](../QUICKSTART.md).
2. Set a local profile (`ctf profile set "Your Name"`) — used only **on your machine**.

Commands below are written as `ctf ...`. Without the alias from the QUICKSTART, type `npm run ctf -- ...` instead.

The current catalog includes **163** `published` challenge packages (see `projects/catalog/master-challenge-matrix.json`). **120** of them also have an optional folder under `projects/lab-targets/`; the other 43 use only their own package.

## Typical flow

1. `ctf bootstrap` — initializes the local state.
2. `ctf catalog list` — pick a challenge.
3. `ctf challenge start <challengeId>` — copies the **starter** to the workspace at `~/.appsec-ctf/workspaces/<profileId>/<challengeId>/`.
4. Edit the workspace files to **patch** / **harden** as described in the challenge brief (defensive content).
5. `ctf challenge validate <challengeId>` — runs **lab-only** validators; review the findings in the terminal.
6. `ctf submission init --challenge <challengeId> --out <file>` — creates the evidence bundle; fill it in with your own analysis.
7. `ctf challenge submit <challengeId> --evidence <file>` — records the score. A submission counts for the ranking only when the last validation passed.

## Hints and write-ups

Read the `README.md` in your workspace for the brief.
Use `ctf challenge hint <challengeId> [n]` for a free question. Start with hint 1
(the default) and ask for 2 or 3 if needed. Reading a hint costs no points.

Edit your workspace and run `ctf challenge validate <challengeId>`. After a pass,
`ctf challenge writeup <challengeId>` shows what caused the problem and how the
reference fix works. The CLI checks the latest validation for this mission and
your active profile each time.

## UI

Optional: `npm run ui` and use **only** `http://127.0.0.1:<port>`. The UI delegates to the same logic as the CLI.

## Tips

- The brief is the `README.md` in your workspace (the package keeps it at `projects/challenges/<id>/starter/README.md`).
- Do not introduce real secrets; always use fictional data.

## Scoring

In Hunt + Fix missions (see `ctf challenge hunt` in the CLI guide), capturing the
flag earns 40% of the base points and a passing fix earns the other 60%. Bonuses and deductions apply to
the edit. A discovery write-up requires both capture and a passing validation.
Your installation key and code are on your own disk, so you can compute your
own token. Local results carry no ranking value.

Summary: [SCORING_MODEL.md](./SCORING_MODEL.md). Local leaderboard: [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md).

## Operations

Pass three different advanced challenges with the same profile to unlock expert operations. Your most recent validation on each challenge counts. Start an operation to get your scenario. Read a free question with `ctf challenge hint <id> 1 --stage 1` and check your stage history with `ctf challenge progress <id>`.

Run each stage with `ctf challenge stage <id> <n> --input <file>`. A solved stage gives a receipt and opens the next one; going back to an earlier stage clears the stages after it, so you redo them. Later stages' briefings and code arrive encrypted in your workspace (`.locked` files) and open as you solve the stage before them.

With a critical expert operation, the base is 300 points. The stages share 40% of it (in an eight-stage operation, 15 points each). A passing edit is worth another 180 before adjustments; validation replays every input you used and fails if any still works. Local practice scores have no ranking value. A regular reset clears stage history and draws a fresh scenario. Use `--keep-progress` to restore the starter while keeping your history.