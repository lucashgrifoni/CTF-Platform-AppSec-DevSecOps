<!--
Thanks for contributing to the AppSec & DevSecOps CTF Platform.

Before opening: confirm that you have read CONTRIBUTING.md, CODE_OF_CONDUCT.md, and SECURITY.md.
For vulnerabilities, DO NOT open a public PR — follow the instructions in SECURITY.md.
-->

## Summary

<!-- 1–3 sentences about what this PR does and why. -->

## Type of change

- [ ] Bug fix (no breaking of public contracts)
- [ ] New feature (no breaking of public contracts)
- [ ] Breaking change (requires CHANGELOG entry + documented migration)
- [ ] Internal refactor (no externally observable impact)
- [ ] Documentation / challenge content
- [ ] Infra / CI / release

## Affected areas

<!-- Check the relevant areas. -->

- [ ] CLI (`cli/ctf-cli/`)
- [ ] Localhost UI (`ui/localhost-ui/`)
- [ ] Core / services (`platform/core/`)
- [ ] Catalog / challenges (`projects/`)
- [ ] Policy packs (`policies/`)
- [ ] Contracts (`shared/contracts/`)
- [ ] CI/CD (`.github/workflows/`)
- [ ] Documentation (`docs/`)
- [ ] Other:

## Validation performed

<!-- Check only what was actually executed in this PR. -->

- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run format:check`
- [ ] `npm run validate-catalog`
- [ ] `npm run quality:check`
- [ ] Manual smoke of the affected flow
- [ ] E2E tests (Playwright) — when applicable

## Impact on public contracts

<!-- Check "not applicable" if the PR does not touch public contracts. -->

- [ ] No public contract changed
- [ ] Challenge schema / validation report changed — migration documented
- [ ] UI API routes / payloads changed — documented in `docs/UI_GUIDE.md`
- [ ] CLI flags / commands changed — documented in `docs/CLI_GUIDE.md`

## Security

- [ ] No new secrets, credentials, or tokens introduced in the code
- [ ] Reviewed for path traversal, injection, SSRF, unsafe deserialization
- [ ] Validated inputs at *boundaries* (CLI args, HTTP payloads, user JSON)
- [ ] Did not weaken any existing guardrail (localhost-only, export path, sandbox)

## Final checklist

- [ ] Updated `CHANGELOG.md` with an entry under `## [Unreleased]` when applicable
- [ ] Updated relevant documentation under `docs/`
- [ ] Commit messages follow the repository convention
- [ ] PR is focused on a single theme — no unrequested *drive-by refactors*

## Additional notes

<!-- Context, links to issues, architectural decisions, trade-offs. -->
