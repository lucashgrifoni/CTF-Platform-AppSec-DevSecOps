# Access tiers: entitlement checks

Objetivo: garantir **access** coerente entre **tiers** de produto com **entitlement** resolvido no servidor e **checks** repetidos em cada operação sensível (não só na camada de apresentação).

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/entitlement-declared-tier-trust-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Cenário de escalada por confiar em tier ou flags enviadas pelo cliente.
- Modelo de **entitlements** com fonte de verdade server-side (subscrição, catálogo de features, políticas IAM).
- Testes que provam negação quando o servidor não concede o tier, independentemente do payload do cliente.
