# Validation architecture (layered)

**Orchestration order** (submission): aligned with `validateSubmissionAllLayers` in `platform/validation-runtime/src/submissionValidation.ts` and the overview in [ARCHITECTURE.md](./ARCHITECTURE.md) (§ Validation — pipeline A vs. `ci:check` gates).

Goal: validate submissions in a way that is **strong, explainable, deterministic, and local-first**, with a clear separation between:

- **orchestration** (common runtime)
- **challenge-specific content** (pluggable per package)
- **reusable policies** (isolated from challenge rules)
- **lab-only tests** (safe by default)

## Output contract

All validations produce a `ValidationResult` (see `shared/contracts/src/validation-result.ts`) with 4 layers:

- `structural`
- `challengeSpecific`
- `policy`
- `executableTest`

Each layer produces a `PhaseValidationBlock` with:

- `phaseStatus`: `passed | failed | skipped`
- `findings`: normalized items (`code`, `message`, `severity`)
- `executedAt` when applicable

The final result includes:

- **`finalDecision`**: `pass | fail`
- **`feedback`**: aggregated, explainable list with `phase` for the UI/CLI.

## Runtime (orchestration)

Implementation in `platform/validation-runtime/src/submissionValidation.ts`:

1. **Structural** (fail-fast)
   - validates `EvidenceBundleSchema`
   - validates the deterministic `validationResultHash`
2. **Challenge-specific**
   - always applies the generic checks: the bundle names the right challenge, the referenced validation is `pass`, and each narrative field has at least 80 characters of the participant's own text (the template sentence does not count). These decide the phase.
   - then loads `validator/submissionValidator.js` from the challenge package, when present; its findings and hints come back as low-severity advice and never fail the phase. A validator that cannot run still fails it.
3. **Policy**
   - runs a policy pack (JSON files) against the local workspace (when provided)
   - supports the rule types listed under the executable packs below
4. **Executable lab-only tests**
   - tries to load `lab-tests/run.js` from the challenge package and run safe tests on the workspace

Layers are **composable**: if a layer does not have enough inputs (e.g., no `workspacePath`), it returns `skipped`.

## Dynamic execution guardrails (current state)

- Timeouts applied to dynamic phases (challenge-specific/policy/executable tests).
- Execution/load failures return findings with explicit codes (e.g., `validator-execution-failed`, `policy-execution-failed`), keeping the `ValidationResult` intact.
- On operational error, the default behavior is `fail` with actionable per-phase feedback.
- Known limit: lab tests run in a separate child process, but there is no OS sandbox, and package validators still run in the same Node process.

## How to add submission-specific validation to a challenge

In the package `projects/challenges/<challengeId>/`, create:

### `validator/submissionValidator.js` (optional)

CommonJS export:

- `validateSubmission({ bundle, manifest, workspacePath? })`

Return:

- `{ ok: boolean, findings: Array<{code,message,severity}>, evidenceHints?: string[] }`

The result is advice: every finding and hint is shown to the participant at low severity, and the phase is decided by the generic checks.

Rules:

- deterministic (no network, no randomness)
- lab-only and safe by default
- do not run external commands via shell (unless isolated and justified)

### `lab-tests/run.js` (optional)

CommonJS export:

- `runLabTests({ workspacePath, bundle, manifest })`

Return:

- `LabTestRunResult` (see [LAB_TESTS.md](./LAB_TESTS.md)). `npm run quality:check` rejects the legacy `{ ok, findings }` shape.

The tests should:

- validate the behavior of the fix/hardening
- reduce regression risk
- stay **local** (no network)

## Policies

Executable packs live in `policies/packs/*` and are reusable across challenges.
`templates/policy/*` is only a base for modeling/scaffolding, not the operational execution path.

Challenges can list related packs in `policyPackIds` in `challenge.json`. The field is metadata and does not select the pack that runs:

```json
{ "policyPackIds": ["edu.iac.insecure-config"] }
```

The pack that runs is the challenge's own `policy/` directory when it contains a `pack.json`, otherwise `policies/packs/secure-config-baselines` (see [POLICIES.md](./POLICIES.md)).
The referential integrity of `policyPackIds` is verified by `npm run validate-catalog`.

Supported rule types:

- `forbidden_regex` — searches for a regex pattern in filtered files
- `terraform_open_ingress` — detects `0.0.0.0/0` in `.tf` files
- `k8s_security_context_baseline` — checks securityContext flags in YAML
- `github_actions_permissions` — detects `write-all` or `contents: write` in workflows

See [`POLICIES.md`](./POLICIES.md) for details and how to add new packs.

## Automated tests

Base:

- `platform/validation-runtime/src/submissionValidation.test.ts`

They cover:

- structural failure due to invalid schema
- structural failure due to invalid hash
- loading `submissionValidator.js` when present
