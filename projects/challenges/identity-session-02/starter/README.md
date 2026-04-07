# Session fixation: renovação de sessão

Challenge focado em reduzir risco de session fixation em fluxo de autenticação.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/session-fixation-no-rotate-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Objetivo

- Identificar quando uma sessão pré-login pode ser reaproveitada.
- Aplicar rotação/regeneração de `sessionId` no login.
- Definir hardening para impedir reuso indevido.

## Evidência esperada

- Explicação do ataque de fixation.
- Descrição da rotação de sessão e invalidação da sessão antiga.
- Teste de regressão cobrindo autenticação e troca de sessão.
