# openapi-drift-ignored-lab-v1

Exemplo mínimo de **schema drift não observado**: existe um “gate” que deveria comparar **resposta/handlers** com o **contrato OpenAPI**, mas **nunca** marca divergência — o documento e o código podem afastar-se sem alarme.

## Uso

- Apoio ao desafio [`api-security-09`](../../challenges/api-security-09/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/openapiDriftStub.js` — padrão intencionalmente fraco para discussão em laboratório.
