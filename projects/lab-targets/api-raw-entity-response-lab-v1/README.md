# api-raw-entity-response-lab-v1

Exemplo mínimo de **excesso de dados na API**: a camada HTTP devolve o **mesmo objecto** que o serviço usa internamente (incluindo metadados, flags administrativas, hashes internos, etc.) em vez de um **view model** explícito.

Este módulo **não** serializa nem envia resposta; apenas prepara o payload para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`api-security-06`](../../challenges/api-security-06/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/rawEntityResponse.js` — padrão intencionalmente fraco para discussão em laboratório.
