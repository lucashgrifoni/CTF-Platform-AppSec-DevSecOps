# unsafe-upload-filename-lab-v1

Exemplo mínimo de **upload inseguro**: o destino de armazenamento incorpora o **nome de ficheiro** enviado pelo cliente **sem** normalização de caminho, **sem** allowlist de extensão e **sem** validação de tipo real (magic bytes).

Este código **não** escreve no disco; apenas devolve o caminho planeado para discussão.

## Uso

- Leitura de apoio ao desafio [`web-monolith-06`](../../challenges/web-monolith-06/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeUploadPath.js` — padrão intencionalmente fraco para discussão em laboratório.
