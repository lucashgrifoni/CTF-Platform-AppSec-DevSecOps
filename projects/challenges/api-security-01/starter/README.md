# BOLA (Broken Object Level Authorization) — Fix-it

## Cenário (lab-only, educativo)

Você tem uma função de “API” local que retorna pedidos por `orderId`. Hoje, qualquer usuário pode buscar **qualquer** pedido se souber o ID.

Isso demonstra **BOLA**: ausência de checagem de autorização no nível do objeto.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/api-bola-lab-v1/` (cenário de leitura; o fix é no `lib/orders.js` deste starter).

## Componente afetado

- `lib/orders.js`

## O que revisar

- Onde o `orderId` é usado para buscar dados
- Onde deveria existir checagem de **ownership** (ex.: `order.userId === userId`)
- Como evitar “toggles” inseguros de debug/prod

## O que você deve fazer

1. Garanta que `getOrderForUser(userId, orderId)` **não** retorne pedidos de outro usuário.
2. Remova/desative o toggle inseguro `ALLOW_INSECURE_BOLA`.
3. Torne o comportamento seguro o default (secure-by-default).

## Critérios de aceitação

- Um usuário `u-1` não consegue obter `order-2` (que pertence a `u-2`)
- O lab test passa e o validator não encontra findings

## Como validar

- `npm run ctf -- challenge start api-security-01`
- `npm run ctf -- challenge validate api-security-01`

