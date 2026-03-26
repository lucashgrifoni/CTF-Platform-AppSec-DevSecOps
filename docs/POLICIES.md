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

- `cicd-secrets-and-permissions/`
- `iac-insecure-config/`
- `kubernetes-security-context/`
- `secure-config-baselines/`

Cada pack tem:

- `pack.json` (manifest)
- `*.policy.json` (um ou mais ficheiros com regras)

## Executar via CLI

```bash
npm run ctf -- policies run --pack ./policies/packs/cicd-secrets-and-permissions --workspace ~/.appsec-ctf/workspaces/<profile>/<challenge>
```

## Adicionar uma nova policy

1. Crie/edite um pack em `policies/packs/<pack-name>/`.
2. Atualize `pack.json` (id + version).
3. Adicione um ficheiro `*.policy.json` com `rules`.
4. Se precisar de um novo tipo de regra:
   - adicione ao union em `platform/policy-runtime/src/rules.ts`
   - implemente avaliação em `platform/policy-runtime/src/runner.ts`
   - adicione teste em `platform/policy-runtime/src/runner.test.ts`

Regras devem ser:

- determinísticas
- locais (sem rede)
- educativas (mensagens explicam o porquê)

