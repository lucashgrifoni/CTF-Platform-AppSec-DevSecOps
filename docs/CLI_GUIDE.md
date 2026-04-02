# Guia da CLI

## Papel

A CLI é o **núcleo operacional** do laboratório: a UI e outros clientes reutilizam os mesmos **serviços de aplicação** expostos por `@appsec/platform-core`. Os ficheiros em `cli/ctf-cli/src/commands/` **não** contêm regras de domínio — apenas parsing de argumentos, formatação e chamadas aos serviços.

## Invocação

Na raiz do monorepo (após `npm install`):

```bash
npm run ctf -- <comando> [subcomando] [opções]
```

- **`--json`** (flag global): emite dados estruturados em JSON no stdout, adequado a scripts e CI.
- **`APPSEC_CTF_HOME`**: directório de estado local (por omissão `~/.appsec-ctf`).

## Comandos

### Estado e diagnóstico

| Comando | Descrição |
|---------|-----------|
| `bootstrap` | Cria/atualiza estado local e cache do master matrix. |
| `doctor` | Health-check (Node 18+, pastas, integridade do matrix, cache vs repo). |
| `health-check` / `health` | Alias de `doctor`. |
| `matrix validate [--file <path>]` | Validação determinística do ficheiro matrix (Zod + invariantes). |

### Catálogo e desafios

| Comando | Descrição |
|---------|-----------|
| `catalog list` | Lista projectos e desafios. Filtros: `--project`, `--challenge`, `--severity`, `--difficulty`, `--status`, `--tag` (repetir; OR). |
| `catalog show <id>` | Detalhe de um **projecto** ou **desafio** por id. |
| `challenge show <challengeId>` | Metadados completos do desafio. |
| `challenge start <challengeId>` | Copia `starter/` para o workspace do perfil. |
| `challenge validate <challengeId>` | Executa o validador do pacote; grava `lastValidation` no progresso. |
| `challenge submit <challengeId> --evidence <path>` | Evidence bundle + leaderboard (quando aplicável). |

### Submissão (sem persistir placar)

| Comando | Descrição |
|---------|-----------|
| `submission init --challenge <id> --out <path>` | **Geração assistida** de `EvidenceBundle` alinhado a `@appsec/contracts`: usa `lastValidation` do progresso (exige `challenge validate` prévio), preenche texto placeholder e `validationResultHash` coerente. Opções: `--submission-id`, `--created-at`, `--local-alias`. |
| `submission validate --bundle <path>` | Valida schema + `validationResultHash` determinístico. |
| `submission score --bundle <path>` | Calcula `ScoreResult` sem gravar ficheiros. |
| `submission validate-full --bundle <path> [--workspace <dir>]` | Validação em camadas: estrutural + challenge-specific + policy + lab-tests. O pack de políticas é **resolvido automaticamente** (pacote `projects/challenges/<id>/policy/` quando existe, senão fallback em `policies/packs/` do repo). |

Fluxo mínimo (bundle assistido → submeter): `challenge start` → `challenge validate` → `submission init --challenge <id> --out evidence.json` → editar campos de texto/anexos no JSON → `submission validate` / `validate-full` → `challenge submit <id> --evidence evidence.json`. Ver também [QUICKSTART.md](../QUICKSTART.md).

### Placar e agregados

| Comando | Descrição |
|---------|-----------|
| `leaderboard show` | `LeaderboardView` derivado (source-of-truth de leitura), ordenado por `totalPoints`. |
| `dashboard build` | `DashboardAggregate` para o perfil activo. |
| `dashboard cohort` | Visão de coorte local (`DashboardCohortView`). |

### Workshop e progresso

| Comando | Descrição |
|---------|-----------|
| `workshop init <challengeId>` | Igual a `challenge start` (orquestração workshop). |
| `workshop status [challengeId]` | Vê `WorkshopSession` derivado do progresso. |
| `workshop status-cohort` | Resumo de coorte + desafios do track ativo. |
| `workshop export --out <path>` | Exporta snapshot local (track/coorte/leaderboard) para `APPSEC_CTF_HOME/exports`. |
| `workshop tracks list` | Lista tracks locais. |
| `workshop tracks create --id <id> --title <title> [filtros]` | Cria track com filtros de catálogo e/ou challenge IDs explícitos. |
| `workshop tracks activate <trackId>` | Define o track ativo. |
| `progress show` | Lista progresso do perfil; filtros `--challenge`, `--project`. |

### Políticas, testes e templates

| Comando | Descrição |
|---------|-----------|
| `policies run --workspace <dir> [--pack <dir>]` | Executa policy pack no workspace local e devolve findings estruturados. |
| `tests run [args...]` | `vitest run` via `node` (sem shell); repasse: `npm run ctf -- tests run -- shared/contracts`. |
| `templates generate` | Gera pacote a partir de `templates/challenge-fix-it` (`--out`, `--challenge-id`, `--project-id`, `--title`, `--kind challenge-fix-it`). |

### Perfil

| Comando | Descrição |
|---------|-----------|
| `profile set <displayName>` | Cria ou activa perfil local. |

### Compatibilidade (legado)

`list`, `start`, `validate`, `submit`, `profile-set-name` mantêm comportamento anterior e avisam para usar os nomes novos.

## Estrutura do pacote CLI

```
cli/ctf-cli/
  README.md
  src/
    main.ts           # entrada Commander
    registerCli.ts    # registo de comandos
    output.ts         # --json vs texto
    commandUtils.ts   # filtros, argv helper
    commands/         # um módulo por área funcional
```

## Documentação relacionada

- [QUICKSTART.md](../QUICKSTART.md)
- [contracts/SCHEMAS.md](./contracts/SCHEMAS.md)
