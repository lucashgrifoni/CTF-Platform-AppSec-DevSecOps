# Template: challenge fix-it (lab-only)

Use this template to create a new package in `projects/challenges/<challengeId>/`.

## Steps

1. Copy this folder to `projects/challenges/<challengeId>/` (without the `challenge-fix-it` prefix in the final path).
2. Rename and edit `challenge.manifest.example.json` → save as `challenge.json` in the package (the current repo also lists challenges in the master matrix — keep both aligned).
3. Add `starter/`, `validator/`, `docs/` and `lab-tests/` as described in [CHALLENGE-PACKAGE-SPEC](../../docs/05-challenges/CHALLENGE-PACKAGE-SPEC.md).
4. Use `lab-tests/run.js` on the **new contract** (`LabTestRunResult`), as described in `docs/LAB_TESTS.md`.
5. Register the `challengeId` in `projects/catalog/master-challenge-matrix.json`.
6. Run `npm run ctf -- bootstrap` and validate with `npm run ctf -- list`.

## Security

- No real secrets, no production domains, no offensive instructions.
- Validators must be deterministic and **lab-only** (no network).
