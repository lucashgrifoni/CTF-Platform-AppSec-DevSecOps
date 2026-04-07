# sql-string-concat-lab-v1

Exemplo mínimo de **SQL injection por construção de string**: o identificador (ou filtro) do pedido é **incorporado directamente** na consulta **sem** parametrização nem escaping adequado.

Este código **não** contacta qualquer base de dados; apenas devolve a string SQL para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`web-monolith-07`](../../challenges/web-monolith-07/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeSqlString.js` — padrão intencionalmente fraco para discussão em laboratório.
