# cors-origin-echo-lab-v1

Exemplo mínimo de **CORS permissivo**: o valor de `Access-Control-Allow-Origin` **repete** o `Origin` do pedido sem verificar uma **allowlist** fixa. Qualquer site pode assim obter cabeçalhos que o browser trata como “origem confiável” para leitura cross-origin, quando combinado com rotas sensíveis.

Para o desafio, compare com allowlist explícita e rejeição de origens não previstas.

## Uso

- Apoio ao desafio [`api-security-08`](../../challenges/api-security-08/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/weakCorsAllowOrigin.js` — padrão intencionalmente fraco para discussão em laboratório.
