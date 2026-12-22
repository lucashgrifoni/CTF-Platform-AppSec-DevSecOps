# Challenge Package Specification (Fix-it)

At the foundation level, each challenge is a "lab package" with a predictable structure.

## Structure

A challenge package lives at:

- `projects/challenges/<challengeId>/` (Expert operations: `projects/expert/<challengeId>/`)

and contains:

- `challenge.json` (the challenge manifest)
- `starter/` (initial files for the participant's workspace, with the brief in `README.md`)
- `validator/`
  - `validator.js` (lab-only validator, no external endpoints)
- `lab-tests/`
  - `run.js` (at least 3 malicious cases and 1 legitimate case)
- `hints/`
  - `1.md` to `3.md` (question-style hints)
- `solution/`
  - `WRITEUP.md` and `fixed/` (reference fix)

## Manifest: `challenge.json`

Required fields:
- `id`: `challengeId`
- `projectId`
- `title`
- `difficulty`: `easy | medium | advanced | expert`
- `severity`: `low | medium | high | critical`
- `format`: `mission | concept | operation` (defaults to `concept`, which awards no points)
- `technicalTags`: string[] (optional, kebab-case; `tags` is accepted as a legacy alias)
- `validator`:
  - `entry`: relative path inside `validator/`

## Lab-only validator: `validator/validator.js`

Module contract:

export (CommonJS):
- `validate(workspacePath: string): { ok: boolean, findings: Array<{ code: string, message: string, severity: string, evidence?: unknown }>, evidenceHints?: string[], details?: unknown }` (may return a promise)

`validate` must not:
- call external networks
- depend on external domains/protocols
- run participant code inside the platform process (run it in a separate `node` process with a reduced environment and a timeout)

## Submission validator (optional): `validator/submissionValidator.js`

Module contract (CommonJS):

- `validateSubmission({ bundle, manifest, workspacePath? }) -> { ok, findings, evidenceHints? }`

Goal: **challenge-specific** advice on the contents of the evidence bundle (coverage, alignment, suitability, criteria). Its findings are shown at low severity and do not fail the submission; the platform's generic checks decide it.

## Executable lab-only tests (required for missions and operations): `lab-tests/run.js`

Module contract (CommonJS):

- `runLabTests({ workspacePath, bundle?, manifest }) -> LabTestRunResult`

Goal: validate the behavior of the fix/hardening in the workspace locally and safely.

See also: `docs/LAB_TESTS.md`.

## Workspace

When the participant starts a challenge:
- `starter/` is copied to `<stateDir>/workspaces/<profileId>/<challengeId>/` (`stateDir` is `APPSEC_CTF_HOME` or `~/.appsec-ctf`)
- the validator inspects the files in that workspace
