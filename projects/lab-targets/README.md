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

