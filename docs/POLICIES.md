# Políticas executáveis (lab-only)

Objetivo: validar localmente (sem cloud, sem contas reais) regras educacionais para:

- CI/CD
- IaC
- Kubernetes
- secure configuration
- standards/project rules

## Contratos

- `PolicyPackManifest` + `PolicyRunResult` em `shared/contracts/src/policy.ts`
- Runner: `@appsec/policy-runtime` (`platform/policy-runtime/src/runner.ts`)

`PolicyRunResult` é estruturado e pode ser consumido por:

- CLI (`ctf policies run`)
- validação de submissões (camada `policy` do `ValidationResult`)
- scoring/dashboards (via `ValidationResult.policy.*` e/ou resultados standalone)

## Packs incluídos (starter)

Diretório: `policies/packs/`

| Diretório | `packId` | Desafios alvo |
|-----------|----------|--------------|
| `cicd-secrets-and-permissions/` | `edu.cicd.secrets-and-permissions` | `cicd-security-*` |
| `iac-insecure-config/` | `edu.iac.insecure-config` | `iac-security-*` |
| `kubernetes-security-context/` | `edu.k8s.security-context` | `k8s-container-*` |
| `secure-config-baselines/` | `edu.config.baselines` | transversal |

Cada pack tem:

- `pack.json` (manifest com `packId` e `version`)
- `*.policy.json` (um ou mais ficheiros com regras)

## Campo `policyPackIds` no manifest do desafio

Os desafios de categorias IaC, CI/CD e Kubernetes declaram explicitamente os packs a executar via `policyPackIds` em `challenge.json`:

```json
{
  "id": "iac-security-01",
  "policyPackIds": ["edu.iac.insecure-config"]
}
```

Regras de integridade:
- Cada `packId` em `policyPackIds` deve existir em `policies/packs/` com `pack.json` válido.
- Verificado por `npm run validate-catalog` em cada `ci:check`.
- Desafios sem `policyPackIds` usam apenas o validador estático (`validator.js`).

## Executar via CLI

```bash
npm run ctf -- policies run --pack ./policies/packs/cicd-secrets-and-permissions --workspace ~/.appsec-ctf/workspaces/<profile>/<challenge>
```

## Adicionar uma nova policy

1. Crie/edite um pack em `policies/packs/<pack-name>/`.
2. Atualize `pack.json` com `packId` único e `version`.
3. Adicione um ficheiro `*.policy.json` com `rules`.
4. Referencie o `packId` em `policyPackIds` nos `challenge.json` relevantes.
5. Se precisar de um novo tipo de regra:
   - adicione ao union em `platform/policy-runtime/src/rules.ts`
   - implemente avaliação em `platform/policy-runtime/src/runner.ts`
   - adicione teste em `platform/policy-runtime/src/runner.test.ts`

Regras devem ser:

- determinísticas
- locais (sem rede)
- educativas (mensagens explicam o porquê)

