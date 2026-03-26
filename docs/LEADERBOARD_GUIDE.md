# Leaderboard (local)

## Status de contrato (consumo)

- **Fonte canônica de leitura para CLI/UI:** `LeaderboardView` derivado por `buildLocalLeaderboardView`.
- **Store incremental (`leaderboard.json`):** persistência interna usada no fluxo de submissão e compatibilidade; não é a fonte canônica para consumo externo.
- Decisão formal: `docs/DECISIONS.md` (ADR-010).

## Comportamento actual (implementado)

O leaderboard exibido pela CLI/UI é um **read-model determinístico** derivado de:

- bundles em `stateDir/submissions/*.json` (EvidenceBundle validado)
- catálogo (`master-challenge-matrix.json` / cache)
- scoring engine (`calculateScore`)

Isso evita rankings “mock” e garante rastreabilidade: cada ponto vem de submissões reais.

## O que mostra

- **ranking por total score**
- score por:
  - participante
  - projeto
  - severidade
  - dificuldade
  - technical tag
- **completed challenges** (melhor score por desafio)
- **validation success rate** (passes/submissions)

## UI / exportação

A UI pode ler as mesmas entradas via API interna. Para partilhar resultados numa turma, exporte o JSON local de forma consciente (sem PII desnecessária).

## Documentação relacionada

- [SCORING_MODEL.md](./SCORING_MODEL.md)
