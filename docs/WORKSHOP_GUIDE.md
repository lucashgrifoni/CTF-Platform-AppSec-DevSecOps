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

Ver [INSTRUCTOR_GUIDE.md](./INSTRUCTOR_GUIDE.md). Não forkar repositório só para "modo workshop"; usar flags/estado em `platform/core` conforme evolução.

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

## Workshop sequencial por projecto (checkpoints)

Permite percorrer todos os desafios de um projecto em sequência — checkpoint a checkpoint — sem fork do core.

### Fluxo

```
workshop start <projectId>   →  prepara sessão no checkpoint 1
ctf challenge start <id>     →  prepara workspace do desafio actual
ctf challenge validate <id>  →  valida e avança internamente
workshop next <projectId>    →  move para o checkpoint seguinte
workshop project-status      →  mostra progresso de todos os projectos
```

### Comandos

**Iniciar workshop de projecto:**
```bash
npm run ctf -- workshop start api-security-fundamentals
# Output:
# Workshop iniciado para projecto: api-security-fundamentals
# Checkpoint 1/12: api-security-01
# Use "ctf challenge start api-security-01" para preparar o workspace.
```

**Avançar para o próximo checkpoint:**
```bash
npm run ctf -- workshop next api-security-fundamentals
# Output:
# Checkpoint 2/12: api-security-02
# Use "ctf challenge start api-security-02" para preparar o workspace.
```

**Ver estado do workshop de projecto:**
```bash
# Estado de um projecto específico:
npm run ctf -- workshop project-status api-security-fundamentals

# Todos os projectos com sessão activa:
npm run ctf -- workshop project-status
```

### API da UI (endpoints de projecto)

```
GET /api/workshop/project/sessions
  → Lista todas as sessões de projecto do perfil activo

GET /api/workshop/project/:projectId/status
  → Estado detalhado: checkpoint actual, progresso N/total, completado?
```

### Contrato de estado

`WorkshopProjectSession` (em `shared/contracts/src/workshop.ts`):

```typescript
{
  sessionId: string;          // "<profileId>::project::<projectId>"
  profileId: string;
  projectId: string;
  checkpoints: string[];      // challengeIds em ordem, derivados do catálogo
  currentIndex: number;       // índice 0-based do checkpoint actual
  startedAt: string;          // ISO date
  updatedAt: string;
}
```

### Garantias de arquitectura

- Zero fork do core: usa apenas `queryCatalogShow` + `jsonFileStore` + schemas Zod existentes
- Sessão persistida em `APPSEC_CTF_HOME/workshop-project-sessions.json`
- Reinício idempotente: `workshop start <projectId>` repõe o índice a 0 se já existir sessão
- Checkpoints são os challengeIds do projecto, ordenados lexicograficamente (ordem natural por id)
