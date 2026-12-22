# Workshop mode

## Principle

The workshop **does not** duplicate core logic. It orchestrates pedagogical steps that call the **same** application services as the CLI (`bootstrap`, `start`, `validate`, `submit`).

## Steps (conceptual model)

| Step | Description | Typical operation |
|-------|-----------|-----------------|
| `plan` | Read the brief and plan evidence | (UX; no required core state today) |
| `workspace` | Starter is available after `start` | `start <challengeId>` |
| `validate` | Report stored in `progress.json` | `validate <challengeId>` |
| `submit` | Evidence bundle + leaderboard | `submit …` when available |

The `workshopStep` field in `shared/contracts` reflects the last step reached; the UI can show the same state via the API.

## Instructor

See [INSTRUCTOR_GUIDE.md](./INSTRUCTOR_GUIDE.md). Do not fork the repository just for "workshop mode"; use flags/state in `platform/core` as it evolves.

## Tracks, cohort, and export

In addition to `init/status`, workshop mode supports local orchestration by tracks:

```bash
npm run ctf -- workshop tracks create --id ws-api --title "API Focus" --project api-security-fundamentals --severity high
npm run ctf -- workshop tracks activate ws-api
npm run ctf -- workshop status-cohort
npm run ctf -- workshop export --out ws-api.json
```

- `tracks create`: defines a subset by filters (`project`, `difficulty`, `severity`, `status`, `tag`) and/or `--challenge`.
- `status-cohort`: aggregates local progress for participant comparison.
- `export`: writes the local result to `APPSEC_CTF_HOME/exports` (local security guardrail).

## Sequential per-project workshop (checkpoints)

Lets a participant walk through every challenge of a project sequentially — checkpoint by checkpoint — without forking the core.

### Flow

```
workshop start <projectId>   →  prepares the session at checkpoint 1
ctf challenge start <id>     →  prepares the workspace for the current challenge
ctf challenge validate <id>  →  validates the current challenge (does not change the checkpoint)
workshop next <projectId>    →  moves to the next checkpoint
workshop project-status      →  shows progress for every project
```

### Commands

**Start a project workshop:**
```bash
npm run ctf -- workshop start api-security-fundamentals
# Output:
# Workshop started for project: api-security-fundamentals
# Checkpoint 1/17: api-security-01
# Use "ctf challenge start api-security-01" to prepare the workspace.
```

**Advance to the next checkpoint:**
```bash
npm run ctf -- workshop next api-security-fundamentals
# Output:
# Checkpoint 2/17: api-security-02
# Use "ctf challenge start api-security-02" to prepare the workspace.
```

**View project workshop status:**
```bash
# Status for a specific project:
npm run ctf -- workshop project-status api-security-fundamentals

# All projects with an active session:
npm run ctf -- workshop project-status
```

### UI API (project endpoints)

```
GET /api/workshop/project/sessions
  → Lists all project sessions for the active profile

GET /api/workshop/project/:projectId/status
  → Detailed status: current checkpoint, N/total progress, completed?
```

### State contract

`WorkshopProjectSession` (in `shared/contracts/src/workshop.ts`):

```typescript
{
  contractVersion: 1;
  sessionId: string;          // "<profileId>::project::<projectId>"
  profileId: string;
  projectId: string;
  checkpoints: string[];      // challengeIds in order, derived from the catalog
  currentIndex: number;       // 0-based index of the current checkpoint
  startedAt: string;          // ISO date
  updatedAt: string;
}
```

### Architectural guarantees

- Zero core forks: uses only `queryCatalogShow` + `jsonFileStore` + existing Zod schemas
- Session persisted to `APPSEC_CTF_HOME/workshop-project-sessions.json`
- Idempotent restart: `workshop start <projectId>` resets the index to 0 if a session already exists
- Checkpoints are the project's challengeIds, sorted lexicographically (natural id order)
