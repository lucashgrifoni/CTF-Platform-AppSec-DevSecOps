# Especificação do Challenge Package (Fix-it)

Na fundação, cada desafio é um “lab package” com estrutura previsível.

## Estrutura

Um challenge package vive em:

- `projects/challenges/<challengeId>/`

e contém:

- `challenge.json` (manifest do desafio)
- `starter/` (arquivos iniciais para o workspace do participante)
- `validator/`
  - `validator.js` (validador lab-only, sem endpoints externos)
- `docs/`
  - `README.md` (orientação de remediação e evidências)

## Manifest: `challenge.json`

Campos obrigatórios:
- `id`: `challengeId`
- `projectId`
- `title`
- `difficulty`: `easy | medium | advanced`
- `severity`: `low | medium | high | critical`
- `tags`: string[]
- `validator`:
  - `entry`: caminho relativo dentro de `validator/`

## Validador lab-only: `validator/validator.js`

Contrato do módulo:

export (CommonJS):
- `validate(workspacePath: string): { ok: boolean, findings: string[], details?: any }`

O `validate` não deve:
- chamar redes externas
- depender de domínios/protocolos externos
- executar código do participante (na fundação)

## Validador de submissão (opcional): `validator/submissionValidator.js`

Contrato do módulo (CommonJS):

- `validateSubmission({ bundle, manifest, workspacePath? }) -> { ok, findings, evidenceHints? }`

Objetivo: checks **challenge-specific** sobre o conteúdo do evidence bundle (cobertura, alinhamento, adequação, critérios).

## Testes lab-only executáveis (opcional): `lab-tests/run.js`

Contrato do módulo (CommonJS):

- `runLabTests({ workspacePath, bundle, manifest }) -> { ok, findings }`

Objetivo: validar comportamento do fix/hardening no workspace de forma local e segura.

Ver também: `docs/LAB_TESTS.md`.

## Workspace

Quando o participante inicia um desafio:
- o `starter/` é copiado para `state/workspaces/<challengeId>/`
- o validador inspeciona os arquivos nesse workspace

