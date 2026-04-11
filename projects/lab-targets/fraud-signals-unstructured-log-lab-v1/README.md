# fraud-signals-unstructured-log-lab-v1

Exemplo de **fraud signals** mal implementados: `logPaymentAttemptUnsafe` escreve mensagens ad hoc (difíceis de agregar) e `runVelocityChecksUnsafe` ignora histórico — não há base sólida para **logging** operacional nem para **detecção** de padrões.

## Uso

- Apoio ao desafio [`business-logic-06`](../../challenges/business-logic-06/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakFraudSignals.js` — padrão intencionalmente fraco para discussão em laboratório.
