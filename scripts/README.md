# Local automation scripts

| Script | Description |
|--------|-----------|
| `validate-catalog.ts` | Reads `projects/catalog/master-challenge-matrix.json`, validates integrity with `@appsec/contracts` (`checkMasterMatrixIntegrity`), `projects/challenges/<id>` folders (`challengePackageDirs.ts`) and `challenge.json` with Zod (`challengeManifestGate.ts`). |
| `challengePackageDirs.ts` | `collectMissingChallengePackageDirs` — package folders. |
| `challengeManifestGate.ts` | `collectChallengeJsonZodErrors` — `ChallengeManifestInputSchema` + `id` aligned with the folder. |
| `quality-check.ts` | Repository structure, matrix, challenge packages, import guardrails, etc. |
| `missionGate.ts` | Mission and operation package checks used by `quality-check.ts`. |
| `labTargetIntegrity.ts` | Lab target ↔ challenge links used by `quality-check.ts`. |
| `onboard.ts` | `npm run onboard`: doctor, matrix check, bootstrap and next steps. |

Usage:

```bash
npm run validate-catalog
npm run quality:check
```
