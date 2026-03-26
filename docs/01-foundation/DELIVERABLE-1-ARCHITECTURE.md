# Entregável 1: Arquitetura da Fundação

Documentação canônica consolidada: [ARCHITECTURE.md](../ARCHITECTURE.md), [MODULE_BOUNDARIES.md](../MODULE_BOUNDARIES.md), [LOCAL_EXECUTION_MODEL.md](../LOCAL_EXECUTION_MODEL.md).

Este documento define a arquitetura do monorepo e os contratos centrais para uma plataforma educacional **defensiva** (lab-only), **local-first**, com **CLI obrigatório** e **UI em localhost**.

## 1) Proposta do Monorepo

Estratégia:
- Separar domínios de negócio e “interface/infrastructure” em pacotes diferentes.
- Manter fronteiras claras por camada: **Domain**, **Application**, **Infrastructure**, **Interface**.
- Centralizar contratos e esquemas em um pacote dedicado para evitar drift entre CLI, UI e serviços de validação/scoring.

Monorepo (estrutura actual):
- `shared/contracts`: zod schemas e tipos compartilhados.
- `platform/core`: aplicação e domínio (catálogo de desafios, bootstrap, progress, contrato de validação/evidence, orquestração).
- `platform/validation-runtime`: runtime/driver para executar validadores de desafios (lab-only, determinístico).
- `scoring/engine`: motor de scoring a partir de relatórios de validação.
- `platform/leaderboard-store`: persistência e agregação de leaderboard (local).
- `cli`: CLI local (core operacional).
- `ui`: servidor web local + UI em localhost (apenas navegação local).

## 2) Decisões de Tecnologia (com racional)

- **TypeScript**: contratos tipados e manutenção sustentável.
- **zod** em `shared/contracts`: validação e serialização de payloads (relatórios, evidence, estado).
- **express**: servidor local da UI e API interna.
- **node builtin** para execução/rotinas determinísticas:
  - evita dependências nativas (melhor para Windows).
- **Persistência em JSON atômico** no estado local:
  - evita SQLite nativo e mantém compatibilidade forte entre Windows/Linux.
  - adequado para a fundação (escala futura pode migrar para DB sem quebrar contratos).
- **Validação “static-first”** na fundação:
  - por default, validadores evitam executar código do participante; fazem checks estáticos nos artefatos do lab.
  - reduz risco e mantém “safe-by-default”.

## 3) Folder Structure (gerada)

Raiz:
- `docs/`
- `projects/catalog` e `projects/challenges` (master matrix e pacotes de desafio)
- `templates/` (esqueleto de packages de challenge)
- `shared/`, `platform/`, `scoring/` (bibliotecas)
- `cli/` e `ui/` (interfaces)

Exemplo de pastas chave:
- `shared/contracts/src/`
- `platform/core/src/domain/`
- `platform/core/src/application/`
- `platform/core/src/infrastructure/`
- `platform/validation-runtime/src/`
- `cli/src/`
- `ui/src/`

## 4) Boundaries de Domínio

Domínios principais:
- **Challenges / Catalog**: leitura do master challenge matrix e metadados.
- **Workshop Mode**: estado do participante por desafio (passos e progresso local).
- **Validation**: execução/obtenção de `ValidationReport`.
- **Evidence**: contrato e empacotamento de evidence bundle.
- **Scoring**: mapeamento de `ValidationReport` -> `ScoreResult`.
- **Leaderboard**: agregação e persistência local de melhores pontuações.
- **Dashboard**: composição de dados para UI (resumo e histórico).

Regras de separação:
- Domain não deve importar express/FS direto (exceto tipos puros).
- Infrastructure lida com IO (arquivos, diretórios e estado).
- Interface (CLI/UI) chama Application services.

## 5) Core Data Contracts

Contratos (zod):
- `ChallengeId`, `ProjectId` como strings com padrões.
- `ChallengeManifest`: metadados do desafio (id, tags, dificuldade, severidade, paths).
- `ValidationReport`:
  - status (`pass`/`fail`)
  - findings (lista de observações determinísticas)
  - validatorId, executedAt
  - evidenceHints (quais evidências foram necessárias)
- `EvidenceBundle`:
  - submissionId
  - participant profile snapshot (nome local, opcional)
  - `validationReportHash`
  - evidence files list + `evidenceDigest`
  - `answers` (explicação de root-cause/remediação)
- `ProgressState`:
  - workshop step atual
  - último `ValidationReport` (ou hash)
  - tentativas e carimbo de tempo

Esses contratos vivem em `shared/contracts`.

## 6) Bootstrap Strategy

Bootstrapping (lab-only e local-first):
- CLI `bootstrap` cria/atualiza o diretório de estado local:
  - `.appsec-ctf/` (ou variável `APPSEC_CTF_HOME` se definida)
- Semeia o catálogo do master matrix e inicializa arquivos JSON:
  - `profiles.json`, `progress.json`, `leaderboard.json`

Sem downloads externos na fundação.

## 7) CLI Strategy

CLI (`npm run ctf -- ...`):
- `bootstrap`: inicializa estado local e catálogo.
- `list`: lista projetos/desafios (com tags e níveis).
- `start <challengeId>`: cria workspace do challenge no estado local.
- `validate <challengeId>`: roda validadores do challenge e grava `ValidationReport`.
- `submit <challengeId> --evidence <path>`: registra evidence bundle e atualiza scoring/leaderboard.
- `profile set-name <name>`: define nome para leaderboard local.

Arquitetura:
- CLI é apenas “interface”; usa `platform-core` como orquestrador.

## 8) Localhost UI Strategy

UI (`npm run ui`):
- Serve UI e API interna em `http://localhost:<port>`.
- Endpoints:
  - `GET /api/challenges`
  - `GET /api/leaderboard`
  - `GET /api/workshop/:challengeId`
  - `POST /api/workshop/:challengeId/validate`
  - `POST /api/workshop/:challengeId/submit`
- Frontend:
  - HTML estático + JS leve (sem dependência de build pipeline na fundação)

## 9) Local Persistence/State Strategy

Estado local em JSON com escrita atômica:
- Diretório: `APPSEC_CTF_HOME/.appsec-ctf/` (ou default no home do usuário)
- Arquivos:
  - `catalog-cache.json` (master matrix)
  - `profiles.json`
  - `progress.json`
  - `leaderboard.json`
  - `submissions/` (um bundle por arquivo)

Vantagens:
- 100% local e determinístico
- sem dependência nativa

## 10) Validation Architecture

Arquitetura de validação:
- `validation-runtime` define uma API comum:
  - `validateWorkspace(workspacePath, challengeManifest, context) -> ValidationReport`
- Validadores do challenge:
  - por padrão, executam checks estáticos (file reads, regex, análise de AST futura)
  - não executam lógica do participante na fundação

## 11) Scoring Architecture

`scoring-engine`:
- Entrada: `ValidationReport` + metadados do desafio
- Saída: `ScoreResult` com:
  - `passed` (boolean)
  - `points` (inteiro determinístico)
  - `breakdown` (por critérios)

Regra base (fundação):
- `pass` -> pontos = `severityWeight * difficultyMultiplier`
- `fail` -> pontos = 0 (com feedback via findings)

## 12) Leaderboard Architecture

`leaderboard-store`:
- Atualiza “melhor pontuação” local por participante (nome local).
- Ordena por pontos e desempata por menor tempo até a validação.
- Persiste em `leaderboard.json`.

## 13) Dashboard Data Architecture

`dashboard` é uma composição (read-model) de:
- progresso por desafio
- último `ValidationReport` (ou status)
- posição no leaderboard

UI chama endpoints que fornecem “view models” já consolidados.

## 14) Workshop Mode Architecture

Workshop Mode é um “state machine” local:
- estado: `plan -> workspace -> validate -> submit`
- transições:
  - `start` -> `workspace`
  - `validate` -> `validate` + update report
  - `submit` -> grava submission e atualiza leaderboard

Foco defensivo:
- instruções e validação orientam correção/remediação.

## 15) Compatibility Strategy (Linux/Ubuntu/Windows)

Princípios:
- Sem dependências nativas (na fundação).
- Paths por `path.join` e normalização.
- Porta UI configurável via env `PORT` (default 3000).
- Recomenda WSL apenas quando o usuário adicionar desafios que exijam tooling adicional fora do Node.

## 16) Contributor/Maintainer Scalability

Padrões para contribuições:
- Cada desafio é um “package” com:
  - `challenge.json` (manifest)
  - `starter/` (workspace inicial)
  - `validator/` (validadores lab-only)
  - `docs/` (orientação de remediação e evidências)
- `master matrix` referencia `challengeId` e `projectId`.
- Validação de integridade:
  - CLI `bootstrap` e/ou `validate-matrix` checam schema + links.

Sem “hardcoding” do catálogo dentro do core:
- o core lê manifests e valida com contratos tipados.

--- 

Evolução (incremental):
- expandir `projects/challenges/` e catálogo conforme [../ROADMAP.md](../ROADMAP.md)
- fortalecer pipeline structural/policy/tests no `platform/validation-runtime`
- manter CLI como núcleo operacional e UI apenas em localhost

