# debit-check-then-act-race-lab-v1

Exemplo de **condição de corrida** em lógica financeira: `tryDebitUnsafe` implementa **ler → validar → escrever** em passos separados. Com pedidos paralelos, dois fluxos podem observar saldo suficiente **antes** de qualquer escrita — **double spend** até o modelo ser tornado atómico (BD transaccional, optimistic locking, idempotency keys, etc.).

## Uso

- Apoio ao desafio [`business-logic-01`](../../challenges/business-logic-01/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakDebit.js` — padrão intencionalmente fraco para discussão em laboratório.
