# session-fixation-no-rotate-lab-v1

Exemplo mínimo de **session fixation**: após credenciais válidas o servidor **não** emite um **novo** identificador de sessão — reutiliza o `sessionId` já presente antes da autenticação.

## Uso

- Leitura de apoio ao desafio [`identity-session-02`](../../challenges/identity-session-02/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/weakLoginSession.js` — padrão intencionalmente fraco para discussão em laboratório.
