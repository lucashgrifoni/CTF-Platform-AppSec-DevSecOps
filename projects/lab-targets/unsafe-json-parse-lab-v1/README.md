# unsafe-json-parse-lab-v1

Exemplo mínimo de **deserialização frágil** em ecossistema JavaScript: o corpo do pedido é convertido com `JSON.parse` **sem** validação estrutural (schema), **sem** rejeição de chaves inesperadas e **sem** normalização de tipos antes de ser usado pela aplicação.

Este código **não** executa eval nem carrega formatos binários; foca o anti-pattern típico de confiar no resultado do parse.

## Uso

- Leitura de apoio ao desafio [`web-monolith-09`](../../challenges/web-monolith-09/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeJsonParse.js` — padrão intencionalmente fraco para discussão em laboratório.
