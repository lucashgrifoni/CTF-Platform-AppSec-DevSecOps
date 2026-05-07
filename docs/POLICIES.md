# Executable policies (lab-only)

Goal: locally validate (no cloud, no real accounts) educational rules for:

- CI/CD
- IaC
- Kubernetes
- secure configuration
- standards/project rules

## Contracts

- `PolicyPackManifest` + `PolicyRunResult` in `shared/contracts/src/policy.ts`
- Runner: `@appsec/policy-runtime` (`platform/policy-runtime/src/runner.ts`)

`PolicyRunResult` is structured and can be consumed by:

- the CLI (`ctf policies run`)
- submission validation (the `policy` layer of `ValidationResult`)
- scoring/dashboards (via `ValidationResult.policy.*` and/or standalone results)

## Included packs (starter)

Directory: `policies/packs/`

| Directory | `packId` | Target challenges |
|-----------|----------|--------------|
| `cicd-secrets-and-permissions/` | `edu.cicd.secrets-and-permissions` | `cicd-security-*` |
| `iac-insecure-config/` | `edu.iac.insecure-config` | `iac-security-*` |
| `kubernetes-security-context/` | `edu.k8s.security-context` | `k8s-container-*` |
| `secure-config-baselines/` | `edu.config.baselines` | cross-cutting |

Each pack has:

- `pack.json` (manifest with `packId` and `version`)
- `*.policy.json` (one or more files with rules)

## The `policyPackIds` field in the challenge manifest

Challenges in the IaC, CI/CD, and Kubernetes categories explicitly declare which packs to run via `policyPackIds` in `challenge.json`:

```json
{
  "id": "iac-security-01",
  "policyPackIds": ["edu.iac.insecure-config"]
}
```

Integrity rules:
- Each `packId` in `policyPackIds` must exist in `policies/packs/` with a valid `pack.json`.
- Verified by `npm run validate-catalog` on every `ci:check`.
- Challenges without `policyPackIds` use only the static validator (`validator.js`).

## Run via the CLI

```bash
npm run ctf -- policies run --pack ./policies/packs/cicd-secrets-and-permissions --workspace ~/.appsec-ctf/workspaces/<profile>/<challenge>
```

## Adding a new policy

1. Create/edit a pack in `policies/packs/<pack-name>/`.
2. Update `pack.json` with a unique `packId` and `version`.
3. Add a `*.policy.json` file with `rules`.
4. Reference the `packId` in `policyPackIds` in the relevant `challenge.json` files.
5. If you need a new rule type:
   - add it to the union in `platform/policy-runtime/src/rules.ts`
   - implement evaluation in `platform/policy-runtime/src/runner.ts`
   - add a test in `platform/policy-runtime/src/runner.test.ts`

Rules must be:

- deterministic
- local (no network)
- educational (messages explain the why)
