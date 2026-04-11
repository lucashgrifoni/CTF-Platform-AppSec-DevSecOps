# unsafe-nosql-filter-lab-v1

Exemplo mínimo de **NoSQL injection por filtro**: o objecto passado ao motor de consulta **replica** as chaves e valores vindos do pedido **sem** validação de esquema nem lista branca de operadores.

Este módulo **não** contacta MongoDB nem outro backend; apenas constrói o filtro para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`api-security-05`](../../challenges/api-security-05/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeNosqlFilter.js` — padrão intencionalmente fraco para discussão em laboratório.
