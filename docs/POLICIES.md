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

Challenges in the IaC, CI/CD, and Kubernetes categories declare `policyPackIds` in
`challenge.json`:

```json
{
  "id": "iac-security-01",
  "policyPackIds": ["edu.iac.insecure-config"]
}
```

**This field is declarative metadata today; it does not select the pack that runs.**
Nothing in the platform reads it for selection — `resolvePolicyPackDir`
(`platform/core/src/services/submissionValidationApplication.ts`) picks the pack by
location, in this order:

1. an explicit pack directory passed by the caller;
2. the challenge's own `policy/` directory, when it contains a `pack.json`;
3. otherwise the default pack, `policies/packs/secure-config-baselines`.

Two consequences follow, and both are the opposite of what this page used to claim:

- Adding a `packId` here does **not** cause that pack to execute. To make a specific pack
  run for a challenge, give the challenge a `policy/` directory containing its `pack.json`.
- A challenge **without** `policyPackIds` does **not** skip the policy layer. Step 3 always
  resolves, because the default pack exists, so the policy phase runs for it too.

Integrity rules that do hold:
- Each `packId` in `policyPackIds` must exist in `policies/packs/` with a valid `pack.json`.
- Verified by `npm run validate-catalog` on every `ci:check` (`scripts/validate-catalog.ts`).

Wiring `policyPackIds` into selection would change which rules run for the challenges that
declare it, so it is a deliberate product decision rather than a documentation fix, and is
left open here.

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
