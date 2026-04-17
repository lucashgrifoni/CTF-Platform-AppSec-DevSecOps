# Notas de manutenibilidade

Este documento regista decisões e padrões que facilitam a manutenção do projecto a longo prazo.

## Contratos e compatibilidade

- Todos os contratos públicos estão em `shared/contracts/src/` como schemas Zod.
- Campos novos são adicionados como opcionais (`z.optional()`) para não quebrar leitores existentes.
- O campo `contractVersion` em todos os schemas permite versionar leituras futuras.
- `policyPackIds` em `ChallengeManifestSchema` é opcional e tem `default([])` — retrocompatível.

## Adição de policy packs

1. Crie `policies/packs/<nome>/pack.json` com `packId` único e estável.
2. Adicione `*.policy.json` com regras.
3. Referencie o `packId` em `challenge.json` dos desafios relevantes.
4. Verifique com `npm run validate-catalog`.

## Lab-tests: contrato e isolamento

- Novos `run.js` devem retornar `LabTestRunResult` (novo contrato).
- Para execução isolada, use `isolated: true` em `runChallengeLabTests`.
- `legacyLabTestsAllowList` em `quality-check.ts` contém os 5 desafios com formato legado.

## Workshop por projecto

- `WorkshopProjectSession` persiste em `APPSEC_CTF_HOME/workshop-project-sessions.json`.
- Não forkar o core; usar apenas `queryCatalogShow` + `jsonFileStore`.
- Checkpoints derivados do catálogo em tempo de execução (não armazenados separadamente).

## Boundary de arquitectura

Verificado em `npm run quality:check`:

- `platform/core` não pode importar `cli/` nem `ui/`
- `shared/contracts` não pode importar pacotes de plataforma
- `platform/core/src/domain` não pode importar camadas superiores

## Scripts de manutenção

| Script                     | Uso                                       |
| -------------------------- | ----------------------------------------- |
| `npm run validate-catalog` | Integridade do catálogo + policyPackIds   |
| `npm run quality:check`    | Estrutura, arquitetura, docs, lab-targets |
| `npm run typecheck`        | TypeScript sem emissão                    |
| `npm run test`             | Vitest (52 testes)                        |
| `npm run ci:check`         | Gate completo (todos os acima)            |
