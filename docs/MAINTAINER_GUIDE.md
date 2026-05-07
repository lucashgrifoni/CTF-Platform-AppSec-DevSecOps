# Maintainer guide — adding challenges end-to-end

## 1. Copy templates

Use `templates/challenge/` as a base (or the legacy `templates/challenge-fix-it/`) and place the result at:

```text
projects/challenges/<challengeId>/
  challenge.json          # manifest aligned with the catalog schema
  starter/                # initial copy for the workspace
  validator/              # e.g., validator.js (contract in CHALLENGE-PACKAGE-SPEC)
  docs/                   # defensive guidance
```

## 2. Register in the catalog

Edit `projects/catalog/master-challenge-matrix.json`:

- Add the `challengeId` to the correct `projectId` in `projects[].challengeIds`.
- Add the challenge block in `challenges[]` with `id`, `title`, `difficulty`, `severity`, `tags`, `validator.entry`.

## 3. Validate locally

```bash
npm run validate-catalog
npm run ctf -- bootstrap
npm run ctf -- list
npm run ctf -- start <challengeId>
npm run ctf -- validate <challengeId>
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
