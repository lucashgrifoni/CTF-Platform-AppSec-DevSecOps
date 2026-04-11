# entitlement-declared-tier-trust-lab-v1

Exemplo de **falha de entitlement** em **access tiers**: `resolveEffectiveTierUnsafe` aceita **prioridade** a um tier **declarado** pelo cliente — bypass de **checks** server-side e escalada para funcionalidades premium.

## Uso

- Apoio ao desafio [`business-logic-09`](../../challenges/business-logic-09/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakEntitlements.js` — padrão intencionalmente fraco para discussão em laboratório.
