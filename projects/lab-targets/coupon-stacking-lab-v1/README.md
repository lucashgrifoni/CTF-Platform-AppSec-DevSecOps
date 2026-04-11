# coupon-stacking-lab-v1

Exemplo de **abuso de regra de negócio** em checkout: `priceAfterCouponsUnsafe` aceita **vários** códigos de cupão e **soma** os descontos sobre o subtotal **sem** tecto máximo, **sem** marcar cupões incompatíveis e **sem** impor uma única política server-side de combinação.

## Uso

- Apoio ao desafio [`business-logic-02`](../../challenges/business-logic-02/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakPricing.js` — padrão intencionalmente fraco para discussão em laboratório.
