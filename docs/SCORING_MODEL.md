# Modelo de pontuação

## Princípio

- A **validação** produz um `ValidationResult` (`finalDecision`, fases, `feedback`).
- O **scoring** (`scoring/engine`) consome `ValidationResult` + `ChallengeManifest` e, quando disponível, o `EvidenceBundle`.
- As regras de scoring são **explícitas e determinísticas**; não escondem outcomes de validação.
- **Não** duplicar regras de validação dentro do scoring (o scoring usa sinais já normalizados).

## Comportamento actual (implementado)

### 1) Gate de validação

- Se `ValidationResult.finalDecision !== "pass"`: **0** pontos.

### 2) Base (severity × difficulty)

Pesos de severidade:

- `critical`: 100
- `high`: 70
- `medium`: 40
- `low`: 20

Multiplicadores de dificuldade:

- `easy`: 1
- `medium`: 1.5
- `advanced`: 2

Fórmula:

\[
\text{basePoints} = \mathrm{round}(\text{severityWeight} \times \text{difficultyMultiplier})
\]

### 3) Evidence completeness e qualidade (transparente)

Quando existe `EvidenceBundle`, o scoring aplica:

- **Bónus de completude**:
  - +10 se evidence/rootCause/remediation/hardening estão preenchidos
  - +4 se há evidence parcial
- **Bónus heurísticos (explicáveis)**:
  - +6 root-cause specificity
  - +6 remediation quality (resolve + boundary)
  - +4 hardening quality (test/guardrails/policy)
- **Deduções**:
  - -5 por campo vazio (evidence/rootCause/remediation/hardening)
  - -2 sem anexos (opcional, incentivo)
  - -3 evidência demasiado curta

### 4) Policy e lab-tests (quando aplicável)

Se o `ValidationResult` indicar falha de política/testes:

- -20 por `policy.phaseStatus === "failed"`
- -20 por `executableTest.phaseStatus === "failed"`

Nota: na validação em camadas, uma falha nessas fases normalmente implica `finalDecision="fail"` (logo 0); ainda assim a regra é explícita para transparência.

Consulte o código em `scoring/engine/src/scoring.ts` para a fórmula exacta; esta documentação não substitui o código.

## Evolução possível

- Critérios adicionais baseados em **findings** parciais ou tempo — só se forem derivados de campos já presentes no `ValidationResult`, mantendo uma única fonte de verdade na validação.

## Submissão e leaderboard

Submissões com evidence podem actualizar o leaderboard após validação bem-sucedida, conforme lógica em `platform/core`. Ver [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md).
