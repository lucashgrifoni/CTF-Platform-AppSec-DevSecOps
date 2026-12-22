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
| Linux / macOS | Node.js 22.12+ (no external dependencies) |
| Windows | Node.js 22.12+ (no external dependencies) |

Isolated mode uses only native Node APIs (`child_process.spawn`, `fs`, `os.tmpdir`), with no dependency on Docker, WSL, or any OS-specific sandbox.

> **Known limitation:** the sandbox protects against crashes and timeouts, but does **not** isolate filesystem or network access. The code in `run.js` can read files outside `workspacePath`. Use only with trusted code (packages from this repository).

## Execution

- **CLI**: `npm run ctf -- lab-tests run --challenge <id>` (also `--project`, `--severity`, `--difficulty`, `--status`, `--tag`)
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

## Discovery contract

A mission may declare the following metadata. Concepts with this field fail schema validation.

```json
{
  "hunt": {
    "harness": "hunt/harness.js",
    "referenceInput": "solution/reference-input.txt"
  }
}
```

The author interface is `run({ targetDir, input, token })`, returning
`{ output: string }`. Simulate the lesson in plain JavaScript, in process.
Use local exercise data only. Exclude child processes, shell commands, `eval`,
`vm`, network calls and filesystem writes. The template shows a fictional note
whose visibility is controlled by one JSON field.

The platform runs the harness in a separate `node` process with an empty environment,
no shell and a 3 s timeout; the token reaches it on stdin and the output is capped at 8 KB.
`targetDir` is the package's original `starter/` in the hunt step and the player's workspace
when validation replays the captured request.

The mission gate (`scripts/missionGate.ts`) checks, for every package that declares `hunt`:

| Code | Meaning |
|---|---|
| `hunt-harness-missing` | the declared harness file does not exist |
| `hunt-reference-input-missing` | the declared reference input does not exist |
| `hunt-token-literal` | a file in the package contains a literal `CTF{<32 hex>}` |
| `hunt-reference-misses` | the reference input does not reveal a random test token on `starter/` |
| `hunt-fix-still-reveals` | the reference input still reveals it with `solution/fixed/` overlaid |

The pilot is `projects/challenges/api-security-13/`.

## Operations

Expert Operations belong to the catalog project `expert-operations`. Each package lives in `projects/expert/<id>/`. Set `difficulty` to `expert` and `format` to `operation`. Supply an ordered `operation.stages` list with 2–12 unique IDs. Each entry has an `id`, a `title` and a package-relative `checker` path. An operation omits `hunt`. Each entry of `operation.randomize` names a scenario field and lists its possible string values.

Include a question in `hints/<stageId>/1.md` for every stage. Questions 2 and 3 are optional. Put reference inputs in `solution/stage-inputs/<stageId>.txt`, the reference edits in `solution/fixed/`, and the explanation in `solution/WRITEUP.md`. The package check reports missing components and literal flags by stage or issue code.

A stage checker exports `run({ targetDir, input, scenario, previous, token })` and returns `{ output, solved, stamps? }` (it may return a promise). `previous` is the previous stage's `{ stamps, solvedAt }` or `null`; `token` reaches the last stage only. The platform runs checkers in a separate `node` process with an empty environment, stdin input, a 3 s timeout and 8 KB caps. Checkers build their data in memory and use no `child_process`, `eval`, `vm`, network or file writes.

The package gate runs the reference inputs in order against `starter/` with the first value of each `randomize` list: every stage must solve and the last must reveal a random test token (`operation-reference-fails`). The same inputs against `starter/` with `solution/fixed/` overlaid must solve no stage (`operation-fix-still-solves`). The validator must refuse the untouched starter and accept the reference fix, and the lab needs at least 3 malicious and 1 legitimate case.

A stage may list `layer`: starter-relative files (its briefing, the code it involves) that the student's workspace keeps encrypted until the previous stage is solved. On start and on every reset the platform replaces each layer file `x` with `x.locked` (AES-256-GCM, key derived from the installation key, the reset nonce and the stage id) and opens it when the stage before it is recorded; `--keep-progress` reopens what the records have earned. The first stage's layer is ignored. The gate reports `operation-layer-missing` for a layer file absent from `starter/`. Local-mode limit: someone who reads the installation key on their own disk can derive the keys, and the package in the repository is in clear text; layers keep later stages out of view while playing, they are not a guarantee.

The test-only three-stage fixture is under `platform/core/src/services/__tests__/fixtures/operation/`.
