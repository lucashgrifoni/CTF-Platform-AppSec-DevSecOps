# Lab-only executable tests

Goal: locally executable tests to:

- validate fixes
- validate hardening
- check minimum compliance
- reduce regression risk

## Contract (challenge package)

In `projects/challenges/<challengeId>/lab-tests/run.js` (CommonJS), export:

- `runLabTests({ workspacePath, bundle?, manifest })`

It can return:

1) **New contract (preferred)**: `LabTestRunResult` (see `shared/contracts/src/lab-tests.ts`)
2) **Legacy** (compatible): `{ ok: boolean, findings: Array<{code,message,severity}> }`

> Evolution rule: for **new challenges**, use only the new contract (`LabTestRunResult`).
> The legacy format is kept temporarily only for compatibility with already-existing packages.

### Mission packages

A mission declares `"format": "mission"` in `challenge.json`. Its `starter/`
contains runnable code and a briefing, `validator/` contains the package
validator, and `lab-tests/run.js` exercises the workspace code. Each new
mission reports at least three cases with `kind: "malicious"` (inputs the fix
must reject) and one with `kind: "legitimate"` (behavior the fix must preserve).
`kind` is optional when reading older results. Each case's `ok` describes
whether the observed behavior met the expectation, including for rejected inputs.

Place three free question-style hints in `hints/1.md` through `hints/3.md`.
Put replacement files in `solution/fixed/` at their starter-relative paths.
The quality gate validates a temporary starter copy with these files overlaid.
Put the root cause, fix, rationale and regression guidance in `solution/WRITEUP.md`.
Players use `ctf challenge hint <challengeId> [n]` and, after their latest
validation passes, `ctf challenge writeup <challengeId>`.

## Reusable runner

`@appsec/lab-tests-runtime` (`platform/lab-tests-runtime`) loads and normalizes the result:

- converts legacy → `LabTestRunResult`
- deterministic, structured output

### Execution modes

**Default mode (isolated child process):**

```typescript
const result = await runChallengeLabTests({
  manifest,
  challengePackagePath,
  workspacePath,
});
```

**Explicit timeout for isolated mode:**

```typescript
const result = await runChallengeLabTests({
  manifest,
  challengePackagePath,
  workspacePath,
  isolated: true,
  timeoutMs: 30_000, // default: 30s
});
```

## Sandbox (`isolated: true` mode)

When `isolated: true`, the runner executes `run.js` in a **child process** with:

- **Separate process** — a crash or unexpected exit does not affect the parent process
- **stdin closed** — no interactive input
- **Clean environment variables** — only `PATH`, `HOME`, and `WORKSPACE_PATH` are inherited; credentials and secrets from the parent environment are not exposed
- **Forced timeout** (`SIGKILL` when `timeoutMs` is reached) — default 30 seconds
- **Stdout limited** to 512 KB — prevents excessive memory use from huge output
- **Temporary files** are cleaned up after execution (success or failure)

### Per-OS requirements

| OS | Requirement |
|----|-----------|
| Linux / macOS | Node.js 22+ (no external dependencies) |
| Windows | Node.js 22+ (no external dependencies) |

Isolated mode uses only native Node APIs (`child_process.spawn`, `fs`, `os.tmpdir`), with no dependency on Docker, WSL, or any OS-specific sandbox.

> **Known limitation:** the sandbox protects against crashes and timeouts, but does **not** isolate filesystem or network access. The code in `run.js` can read files outside `workspacePath`. Use only with trusted code (packages from this repository).

## Execution

- **CLI**: `npm run ctf -- lab-tests run [filters...]`
- **Validation pipeline**: the `executableTest` phase of the layered `ValidationResult`
- **Workshop**: uses the same workspace; can be invoked from the CLI with the active profile

## Security rules (lab-only)

- no network
- no real cloud/accounts
- no dependency on production systems
- avoid the shell; prefer Node APIs and local workspace inspection

## How to add a new test

1. Create `lab-tests/run.js` in the challenge package.
2. Implement small, focused checks (cases).
3. Return a `LabTestRunResult` with explicit cases, severity, and educational messages.
4. Keep determinism (no randomness, no time, no network).
