# Quick Start — AppSec & DevSecOps CTF Platform

Goal: get your first score in under 10 minutes, without depending on external services.

## Prerequisites

- Node.js **22.12+**
- Git

## Step 1 — Install

```bash
npm install
```

## Step 2 — Initialize the platform

```bash
npm run ctf -- bootstrap
```

Expected output: `Bootstrap ok. stateDir=<your home>/.appsec-ctf catalogVersion=2`

The CLI itself writes commands as `ctf ...` in hints and messages. Type `npm run ctf -- ...`
instead, or create the `ctf` alias described in [Tab completion](#tab-completion-autocompletion).

If something fails, run `npm run ctf -- doctor` to see which checks failed.

## Step 3 — Create your profile

```bash
npm run ctf -- profile set "Your Name"
```

## Step 4 — Verify integrity

```bash
npm run ctf -- doctor
```

Every check should report `[OK]`; the command exits non-zero if any fails. Each failure
names the file or directory at fault; for a `state-file:*` failure the message tells you
which state file is unreadable.

## Step 5 — Explore the catalog

```bash
# List all 163 challenge packages (13 projects)
npm run ctf -- catalog list

# Filter by difficulty
npm run ctf -- catalog list --difficulty easy

# Filter by technical tag (case-insensitive; repeat --tag for OR)
npm run ctf -- catalog list --tag appsec
npm run ctf -- catalog list --tag api-security
npm run ctf -- catalog list --tag devsecops --tag supply-chain

# Show details of a challenge
npm run ctf -- catalog show fix-path-traversal-01
```

## Step 6 — Tutorial: your first challenge

### 6.1 Start the challenge

```bash
npm run ctf -- challenge start fix-path-traversal-01
```

The workspace will be created at `~/.appsec-ctf/workspaces/<profileId>/fix-path-traversal-01/`.

### 6.2 Validate before fixing (to see the feedback)

```bash
npm run ctf -- challenge validate fix-path-traversal-01
```

You should see `✗ fail | points=0` with the issues listed.

### 6.3 Fix the vulnerability

Open the workspace and fix the vulnerable code as described in the validation feedback.
The `fix-path-traversal-01` challenge has a vulnerable `path.join()` in `lib/pathResolver.js`.

### 6.4 Validate after fixing

```bash
npm run ctf -- challenge validate fix-path-traversal-01
```

Expected output: `✓ pass | points=70`

### 6.5 Create the evidence bundle

```bash
npm run ctf -- submission init --challenge fix-path-traversal-01 --out ~/.appsec-ctf/bundles/fix-path-traversal-01.json
```

**Important:** edit the generated file and fill in `evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`, and `references` with your real analysis before submitting. Bundles with placeholders or text that is too short do not receive the evidence bonus and lose points (the unedited bundle for this mission scores 45 instead of 70).

### 6.6 Submit

```bash
npm run ctf -- challenge submit fix-path-traversal-01 --evidence ~/.appsec-ctf/bundles/fix-path-traversal-01.json
```

The submission counts for your score and the ranking only when your last validation passed.

### 6.7 View the leaderboard

```bash
npm run ctf -- leaderboard show
```

## Step 7 — Workshop mode (for instructors)

```bash
# Create a track with all challenges in a project
npm run ctf -- workshop tracks create --id my-track --title "Web Security" --project web-monolith-security

npm run ctf -- workshop tracks activate my-track

# View cohort status
npm run ctf -- workshop status-cohort

# Start sequential mode
npm run ctf -- workshop start web-monolith-security
```

## Difference between `validate` and `validate-full`

| Command                             | What it checks                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `challenge validate`                | Package validator (security logic), including the package's lab tests                                   |
| `submission validate --bundle`      | Evidence bundle JSON schema                                                                             |
| `submission validate-full --bundle` | Schema + evidence quality (root cause, remediation, technical references) + policies + lab tests       |

The recommended minimal flow:

```
challenge start → challenge validate → (pass) → submission init → edit bundle → challenge submit
```

## Web UI (localhost)

```bash
npm run ui
# Open http://127.0.0.1:3000
```

The UI has the mission board, your progress with charts and an activity timeline, the ranking,
the workshop and a printable report. You can start, validate and submit a mission from it; the
code is edited in your own editor, and the hunt and operation steps run in the CLI.

## Tab completion (autocompletion)

The generated script completes a command named `ctf`, and this package declares no `bin`,
so first give yourself one — from the repository root:

```bash
alias ctf='npm run --silent ctf --'
```

`--silent` matters: without it `npm run` prints its own two-line banner on stdout, which
lands inside the `eval` (or inside the redirected fish file) and is not shell syntax.

```bash
# bash — add to ~/.bashrc
eval "$(npm run --silent ctf -- completions bash)"

# zsh — add to ~/.zshrc
eval "$(npm run --silent ctf -- completions zsh)"

# fish
npm run --silent ctf -- completions fish > ~/.config/fish/completions/ctf.fish
```

## Interface language

By default the CLI uses English. To switch to Portuguese:

```bash
export CTF_LANG=pt
npm run ctf -- catalog list
```

Or per session: `CTF_LANG=pt npm run ctf -- catalog list`.

## Environment variables

| Variable          | Description                                                          |
| ----------------- | -------------------------------------------------------------------- |
| `APPSEC_CTF_HOME` | Alternative state directory (default: `~/.appsec-ctf`)               |
| `CTF_DEBUG=1`     | Enable detailed output for debugging (equivalent to `--verbose`)     |
| `CTF_LANG`        | Interface language: `en` (default) or `pt`                           |
| `NO_COLOR=1`      | Disable color in CLI output                                          |
| `PORT`            | UI port (default: 3000)                                              |

## More information

- `docs/CLI_GUIDE.md`
- `docs/UI_GUIDE.md`
- `docs/contracts/SCHEMAS.md`
