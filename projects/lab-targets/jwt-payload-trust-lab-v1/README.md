# jwt-payload-trust-lab-v1

Exemplo mínimo de **JWT inseguro**: o serviço **lê o segmento de payload** (Base64URL) e trata o JSON como autenticado, **sem** verificar assinatura nem rejeitar `alg` ambíguos ou tokens expirados.

## Uso

- Apoio ao desafio [`identity-session-03`](../../challenges/identity-session-03/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/unsafeJwtPayload.js` — padrão intencionalmente fraco para discussão em laboratório.
