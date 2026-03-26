# Session fixation: renovação de sessão

Challenge focado em reduzir risco de session fixation em fluxo de autenticação.

## Objetivo

- Identificar quando uma sessão pré-login pode ser reaproveitada.
- Aplicar rotação/regeneração de `sessionId` no login.
- Definir hardening para impedir reuso indevido.

## Evidência esperada

- Explicação do ataque de fixation.
- Descrição da rotação de sessão e invalidação da sessão antiga.
- Teste de regressão cobrindo autenticação e troca de sessão.
