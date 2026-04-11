# Refund abuse: regras e auditoria

Objetivo: modelar **abuse** de **refund** (reembolsos duplicados, montantes indevidos) e fechar com **regras** de negócio no servidor mais trilha de **auditoria** reprodutível.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/refund-double-apply-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Cenário de **abuse** e impacto financeiro / operacional.
- **Regras** explícitas (elegibilidade, limites, prazos) e eventos de **auditoria** (quem, quando, o quê).
- Teste de regressão para idempotência e duplicados.
