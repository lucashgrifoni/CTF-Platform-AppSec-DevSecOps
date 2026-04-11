# csrf-synchronizer-omitted-lab-v1

Exemplo de **protecção CSRF ausente** em fluxo com **sessão por cookie**: a decisão de autorizar uma mutação (ex.: POST) baseia-se **só** na presença do cookie de sessão, **ignorando** token no corpo (synchronizer) e o par cookie/campo do **double submit**.

## Uso

- Apoio ao desafio [`identity-session-05`](../../challenges/identity-session-05/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakCsrfGate.js` — padrão intencionalmente fraco para discussão em laboratório.
