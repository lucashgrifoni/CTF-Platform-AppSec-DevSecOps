# Local automation scripts

| Script | Description |
|--------|-----------|
| `validate-catalog.ts` | Reads `projects/catalog/master-challenge-matrix.json`, validates integrity with `@appsec/contracts` (`checkMasterMatrixIntegrity`), `projects/challenges/<id>` folders (`challengePackageDirs.ts`) and `challenge.json` with Zod (`challengeManifestGate.ts`). |
| `challengePackageDirs.ts` | `collectMissingChallengePackageDirs` — package folders. |
| `challengeManifestGate.ts` | `collectChallengeJsonZodErrors` — `ChallengeManifestInputSchema` + `id` aligned with the folder. |
| `quality-check.ts` | Repository structure, matrix, challenge packages, import guardrails, etc. |

Usage:

```bash
npm run validate-catalog
npm run quality:check
```
