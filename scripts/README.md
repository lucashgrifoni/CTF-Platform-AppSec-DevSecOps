# Scripts de automação local

| Script | Descrição |
|--------|-----------|
| `validate-catalog.ts` | Lê `projects/catalog/master-challenge-matrix.json`, valida integridade com `@appsec/contracts` (`checkMasterMatrixIntegrity`), pastas `projects/challenges/<id>` (`challengePackageDirs.ts`) e `challenge.json` com Zod (`challengeManifestGate.ts`). |
| `challengePackageDirs.ts` | `collectMissingChallengePackageDirs` — pastas de package. |
| `challengeManifestGate.ts` | `collectChallengeJsonZodErrors` — `ChallengeManifestInputSchema` + `id` alinhado à pasta. |
| `quality-check.ts` | Estrutura do repo, matriz, packages de desafio, guardrails de imports, etc. |

Uso:

```bash
npm run validate-catalog
npm run quality:check
```
