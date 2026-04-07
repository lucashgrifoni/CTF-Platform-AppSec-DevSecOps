# Lab targets (`projects/lab-targets/`)

Projectos de código **fictícios / educativos** usados como alvo de leitura ou exploração local, ligados a desafios via `labTargetProjectId` na matriz e `manifest.json` em cada pasta.

- **Âmbito:** localhost, laboratório; não são aplicações de produção.
- **Contrato:** ver `docs/V5_TARGET_PROJECT_MODEL.md` e `docs/V5_LINKING_STRATEGY.md`.
- **Verificação:** `npm run quality:check` valida ligações matriz ↔ `challenge.json` ↔ `manifest.json`.

## Exemplos actuais

| Pasta | Desafio ligado |
|-------|----------------|
| `path-traversal-lab-v1` | `fix-path-traversal-01` |
| `web-output-encoding-lab-v1` | `web-monolith-02` |
| `api-bola-lab-v1` | `api-security-01` |
| `reflected-xss-lab-v1` | `web-monolith-03` |
| `mass-assignment-lab-v1` | `api-security-02` |
| `session-cookie-flags-lab-v1` | `identity-session-01` |
| `no-rate-limit-lab-v1` | `api-security-03` |
| `ssrf-unsafe-fetch-lab-v1` | `web-monolith-04` |
| `session-fixation-no-rotate-lab-v1` | `identity-session-02` |
| `csrf-missing-token-lab-v1` | `web-monolith-05` |
| `unsafe-upload-filename-lab-v1` | `web-monolith-06` |
| `sql-string-concat-lab-v1` | `web-monolith-07` |
| `open-redirect-query-lab-v1` | `web-monolith-08` |
| `unsafe-json-parse-lab-v1` | `web-monolith-09` |
| `missing-security-headers-lab-v1` | `web-monolith-10` |
| `ssr-overexposed-context-lab-v1` | `web-monolith-11` |
| `dependency-audit-gate-weak-lab-v1` | `web-monolith-12` |
| `api-token-querystring-lab-v1` | `api-security-04` |

