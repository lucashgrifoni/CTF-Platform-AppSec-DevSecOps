# Challenge Package Specification (Fix-it)

At the foundation level, each challenge is a "lab package" with a predictable structure.

## Structure

A challenge package lives at:

- `projects/challenges/<challengeId>/`

and contains:

- `challenge.json` (the challenge manifest)
- `starter/` (initial files for the participant's workspace)
- `validator/`
  - `validator.js` (lab-only validator, no external endpoints)
- `docs/`
  - `README.md` (remediation and evidence guidance)

## Manifest: `challenge.json`

Required fields:
- `id`: `challengeId`
- `projectId`
- `title`
- `difficulty`: `easy | medium | advanced`
- `severity`: `low | medium | high | critical`
- `tags`: string[]
- `validator`:
  - `entry`: relative path inside `validator/`

## Lab-only validator: `validator/validator.js`

Module contract:

export (CommonJS):
- `validate(workspacePath: string): { ok: boolean, findings: string[], details?: any }`

`validate` must not:
- call external networks
- depend on external domains/protocols
- run participant code (at the foundation level)

## Submission validator (optional): `validator/submissionValidator.js`

Module contract (CommonJS):

- `validateSubmission({ bundle, manifest, workspacePath? }) -> { ok, findings, evidenceHints? }`

Goal: **challenge-specific** advice on the contents of the evidence bundle (coverage, alignment, suitability, criteria). Its findings are shown at low severity and do not fail the submission; the platform's generic checks decide it.

## Executable lab-only tests (optional): `lab-tests/run.js`

Module contract (CommonJS):

- `runLabTests({ workspacePath, bundle, manifest }) -> { ok, findings }`

Goal: validate the behavior of the fix/hardening in the workspace locally and safely.

See also: `docs/LAB_TESTS.md`.

## Workspace

When the participant starts a challenge:
- `starter/` is copied to `state/workspaces/<challengeId>/`
- the validator inspects the files in that workspace
