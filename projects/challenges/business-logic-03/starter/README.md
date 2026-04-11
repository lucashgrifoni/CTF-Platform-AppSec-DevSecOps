# Workflow bypass: step skipping

Objetivo: impedir bypass de etapas obrigatórias do fluxo de negócio (**workflow**).

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/workflow-step-skip-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Abordagem esperada

- Modelar o fluxo como **state machine server-side** (transições só com pré-condições verificadas no servidor).

## Evidência esperada

- Reprodução de step skipping no **workflow**.
- Controles server-side por pré-condição de etapa alinhados à **state machine**.
- Teste de regressão do fluxo completo.
