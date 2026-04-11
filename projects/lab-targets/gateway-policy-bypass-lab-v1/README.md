# gateway-policy-bypass-lab-v1

Exemplo mínimo de **gateway sem guardrails**: existe um hook que deveria aplicar **policies** (rate limit, JWT, path allowlist, etc.), mas a decisão é **sempre** `allow` — o *policy pack* é ignorado.

## Uso

- Apoio ao desafio [`api-security-12`](../../challenges/api-security-12/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/gatewayPolicyStub.js` — padrão intencionalmente fraco para discussão em laboratório.
