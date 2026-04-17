# Guia da CLI

## Papel

A CLI é o **núcleo operacional** do laboratório: a UI e outros clientes reutilizam os mesmos **serviços de aplicação** expostos por `@appsec/platform-core`. Os ficheiros em `cli/ctf-cli/src/commands/` **não** contêm regras de domínio — apenas parsing de argumentos, formatação e chamadas aos serviços.

## Invocação

Na raiz do monorepo (após `npm install`):

```bash
npm run ctf -- <comando> [subcomando] [opções]
```

- **`--json`** (flag global): emite dados estruturados em JSON no stdout, adequado a scripts e CI.
- **`--verbose`** (flag global): activa output detalhado para debugging. Equivalente a `CTF_DEBUG=1`.
- **`APPSEC_CTF_HOME`**: directório de estado local (por omissão `~/.appsec-ctf`).
- **`CTF_DEBUG=1`**: activa output de debugging (equivalente a `--verbose`).
- **`CTF_LANG`**: língua da interface; `en` (padrão) ou `pt`. Detecta automaticamente via `LANG` do sistema se não definida.
- **`NO_COLOR=1`**: desactiva cor na saída do CLI.

## Comandos

### Estado e diagnóstico

| Comando                           | Descrição                                                              |
| --------------------------------- | ---------------------------------------------------------------------- |
| `bootstrap`                       | Cria/atualiza estado local e cache do master matrix.                   |
| `doctor`                          | Health-check (Node 18+, pastas, integridade do matrix, cache vs repo). |
| `health-check` / `health`         | Alias de `doctor`.                                                     |
| `matrix validate [--file <path>]` | Validação determinística do ficheiro matrix (Zod + invariantes).       |

### Catálogo e desafios

| Comando                                            | Descrição                                                                                                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog list`                                     | Lista projectos e desafios. Filtros: `--project`, `--challenge`, `--severity`, `--difficulty`, `--status`, `--tag` (repetir; OR; **case-insensitive**). |
| `catalog show <id>`                                | Detalhe de um **projecto** ou **desafio** por id.                                                                                                       |
| `challenge show <challengeId>`                     | Metadados completos do desafio.                                                                                                                         |
| `challenge start <challengeId>`                    | Copia `starter/` para o workspace do perfil.                                                                                                            |
| `challenge validate <challengeId>`                 | Executa o validador do pacote; grava `lastValidation` no progresso. Mostra tentativa actual.                                                            |
| `challenge submit <challengeId> --evidence <path>` | Evidence bundle + leaderboard (quando aplicável).                                                                                                       |
| `challenge reset <challengeId>`                    | Reinicia workspace para o estado inicial do starter. `--keep-progress` preserva histórico de tentativas.                                                |

### Submissão (sem persistir placar)

| Comando                                                        | Descrição                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `submission init --challenge <id> --out <path>`                | **Geração assistida** de `EvidenceBundle` alinhado a `@appsec/contracts`: usa `lastValidation` do progresso (exige `challenge validate` prévio), preenche texto placeholder e `validationResultHash` coerente. Opções: `--submission-id`, `--created-at`, `--local-alias`.     |
| `submission validate --bundle <path>`                          | Valida schema + `validationResultHash` determinístico.                                                                                                                                                                                                                         |
| `submission score --bundle <path>`                             | Calcula `ScoreResult` sem gravar ficheiros.                                                                                                                                                                                                                                    |
| `submission validate-full --bundle <path> [--workspace <dir>]` | Validação em **4 camadas**: (1) estrutural — schema JSON do bundle; (2) challenge — qualidade da evidência (root cause, remediation, referências técnicas); (3) policy — conformidade com policy packs associados ao desafio; (4) lab-tests — execução dos testes automáticos. |

Fluxo mínimo (bundle assistido → submeter): `challenge start` → `challenge validate` → `submission init --challenge <id> --out evidence.json` → editar campos de texto/anexos no JSON → `submission validate` / `validate-full` → `challenge submit <id> --evidence evidence.json`. Ver também [QUICKSTART.md](../QUICKSTART.md).

### Placar e agregados

| Comando            | Descrição                                                                            |
| ------------------ | ------------------------------------------------------------------------------------ |
| `leaderboard show` | `LeaderboardView` derivado (source-of-truth de leitura), ordenado por `totalPoints`. |
| `dashboard build`  | `DashboardAggregate` para o perfil activo.                                           |
| `dashboard cohort` | Visão de coorte local (`DashboardCohortView`).                                       |

### Workshop e progresso

| Comando                                                      | Descrição                                                                                                                                                                                      |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workshop init <challengeId>`                                | Igual a `challenge start` (orquestração workshop).                                                                                                                                             |
| `workshop status [challengeId]`                              | Vê `WorkshopSession` derivado do progresso.                                                                                                                                                    |
| `workshop status-cohort`                                     | Resumo de coorte + desafios do track ativo.                                                                                                                                                    |
| `workshop export --out <path>`                               | Exporta snapshot local (track/coorte/leaderboard). **O caminho deve estar dentro de `~/.appsec-ctf/exports/`** (restrição de segurança). Exemplo: `--out ~/.appsec-ctf/exports/workshop.json`. |
| `workshop tracks list`                                       | Lista tracks locais.                                                                                                                                                                           |
| `workshop tracks create --id <id> --title <title> [filtros]` | Cria track com filtros de catálogo e/ou challenge IDs explícitos.                                                                                                                              |
| `workshop tracks activate <trackId>`                         | Define o track ativo.                                                                                                                                                                          |
| `progress show`                                              | Lista progresso do perfil; filtros `--challenge`, `--project`.                                                                                                                                 |

### Políticas, testes e templates

| Comando                                         | Descrição                                                                                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `policies run --workspace <dir> [--pack <dir>]` | Executa policy pack no workspace local e devolve findings estruturados.                                                                 |
| `tests run [args...]`                           | `vitest run` via `node` (sem shell); repasse: `npm run ctf -- tests run -- shared/contracts`.                                           |
| `templates generate`                            | Gera pacote a partir de `templates/challenge-fix-it` (`--out`, `--challenge-id`, `--project-id`, `--title`, `--kind challenge-fix-it`). |

### Shell Completions

| Comando              | Descrição                                                    |
| -------------------- | ------------------------------------------------------------ |
| `completions [shell]` | Gera script de autocompletion; `shell`: `bash`, `zsh`, `fish`. |

Instalação:
```bash
# bash: adicionar ao ~/.bashrc
eval "$(ctf completions bash)"
# zsh: adicionar ao ~/.zshrc
eval "$(ctf completions zsh)"
# fish
ctf completions fish > ~/.config/fish/completions/ctf.fish
```

### Perfil

| Comando                     | Descrição                    |
| --------------------------- | ---------------------------- |
| `profile set <displayName>` | Cria ou activa perfil local. |

### Compatibilidade (legado)

`list`, `start`, `validate`, `submit`, `profile-set-name` mantêm comportamento anterior e avisam para usar os nomes novos.

### Legado

`list`, `start`, `validate`, `submit`, `profile-set-name` mantêm comportamento anterior e avisam para usar os nomes novos. Serão removidos na v4.0.

## Estrutura do pacote CLI

```
cli/ctf-cli/
  README.md
  src/
    main.ts              # entrada Commander
    registerCli.ts       # registo de comandos
    output.ts            # --json vs texto, --verbose/debug
    format.ts            # chalk — cores, separadores, decisões
    errors.ts            # DomainError (mensagens limpas sem stack trace)
    commandUtils.ts      # filtros, argv helper
    messages/
      index.ts           # resolução de língua via CTF_LANG
      en.ts              # mensagens em inglês (padrão)
      pt.ts              # mensagens em português
    commands/            # um módulo por área funcional
```

### Tags do Catálogo

Todas as `technicalTags` nos challenge.json e no master-challenge-matrix.json usam **kebab-case** (e.g. `api-security`, `secure-coding`). A filtragem é case-insensitive. O gate `scripts/validate-catalog.ts` rejeita tags fora da convenção.

## Documentação relacionada

- [QUICKSTART.md](../QUICKSTART.md)
- [contracts/SCHEMAS.md](./contracts/SCHEMAS.md)
