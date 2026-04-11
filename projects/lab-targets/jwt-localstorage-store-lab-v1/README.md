# jwt-localstorage-store-lab-v1

Exemplo de **storage inseguro** para JWT: o access token é escrito num mapa que **simula** `localStorage` (mesma semântica de exposição a scripts). Em produção isto facilita **exfiltração via XSS**; alternativas discutidas no desafio incluem cookie **httpOnly**, **BFF**, ou memória de curta duração.

## Uso

- Apoio ao desafio [`identity-session-09`](../../challenges/identity-session-09/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakJwtStorage.js` — padrão intencionalmente fraco para discussão em laboratório.
