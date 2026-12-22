# Maintainer guide — adding challenges end-to-end

## 1. Copy templates

Use `templates/challenge-fix-it/` as a base (`npm run ctf -- templates generate` copies it) and place the result at:

```text
projects/challenges/<challengeId>/
  challenge.json          # manifest aligned with the catalog schema
  starter/                # initial copy for the workspace
  validator/              # validator.js (contract in CHALLENGE-PACKAGE-SPEC)
  lab-tests/              # run.js, at least 3 malicious cases and 1 legitimate case
  hints/                  # 1.md to 3.md, written as questions
  solution/               # WRITEUP.md and fixed/ (reference fix)
```

## 2. Register in the catalog

Edit `projects/catalog/master-challenge-matrix.json`:

- Add the `challengeId` to the correct `projectId` in `projects[].challengeIds`.
- Add the challenge block in `challenges[]` with `id`, `projectId`, `title`, `format` (`mission`), `category`, `difficulty`, `severity`, `technicalTags`, `validator.entry`, matching `challenge.json`.

## 3. Validate locally

```bash
npm run validate-catalog
npm run quality:check
npm run ctf -- bootstrap
npm run ctf -- profile set "Your Name"
npm run ctf -- catalog list
npm run ctf -- challenge start <challengeId>
npm run ctf -- challenge validate <challengeId>
```

Iterate on the validator starter until `pass` with a reference solution **in your workspace**; do not commit the solution into `starter/` (only the initial vulnerable state).

## 4. Tests

- Prefer a unit test of the validator or a minimal integration test in `platform/validation-runtime` when the challenge is canonical.
- `npm run test` and `npm run typecheck` must pass.

## 5. Documentation

- Update [CHANGELOG.md](../CHANGELOG.md) if the catalog or UX changes.
- If you change the validator contract, update [05-challenges/CHALLENGE-PACKAGE-SPEC.md](./05-challenges/CHALLENGE-PACKAGE-SPEC.md).

## 6. Reusable policies and tests

- Cross-cutting executable policies: packs in `policies/packs/` (e.g., `secure-config-baselines`).
- `templates/policy/` is only scaffolding/documentation support, not the runtime's operational source.
- Reusable tests: `templates/test/`.

## Security checklist

- No secrets, no production domains, no offensive instructions.
- Validator must be **lab-only**, deterministic, with no network calls by default.
