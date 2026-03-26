# Modo workshop

## Princípio

O workshop **não** duplica a lógica do core. Orquestra passos pedagógicos que chamam os **mesmos** serviços de aplicação que a CLI (`bootstrap`, `start`, `validate`, `submit`).

## Passos (modelo conceptual)

| Passo | Descrição | Operação típica |
|-------|-----------|-----------------|
| `plan` | Leitura do enunciado e plano de evidências | (UX; sem estado obrigatório no core hoje) |
| `workspace` | Starter disponível após `start` | `start <challengeId>` |
| `validate` | Relatório guardado em `progress.json` | `validate <challengeId>` |
| `submit` | Evidence bundle + leaderboard | `submit …` quando disponível |

O campo `workshopStep` em `shared/contracts` reflecte o último passo alcançado; a UI pode mostrar o mesmo estado via API.

## Instrutor

Ver [INSTRUCTOR_GUIDE.md](./INSTRUCTOR_GUIDE.md). Não forkar repositório só para “modo workshop”; usar flags/estado em `platform/core` conforme evolução.

## Tracks, coorte e export

Além de `init/status`, o modo workshop suporta orquestração local por tracks:

```bash
npm run ctf -- workshop tracks create --id ws-api --title "API Focus" --project api-security-fundamentals --severity high
npm run ctf -- workshop tracks activate ws-api
npm run ctf -- workshop status-cohort
npm run ctf -- workshop export --out workshop/ws-api.json
```

- `tracks create`: define subconjunto por filtros (`project`, `difficulty`, `severity`, `status`, `tag`) e/ou `--challenge`.
- `status-cohort`: agrega progresso local para comparação de participantes.
- `export`: grava resultado local em `APPSEC_CTF_HOME/exports` (guardrail de segurança local).
