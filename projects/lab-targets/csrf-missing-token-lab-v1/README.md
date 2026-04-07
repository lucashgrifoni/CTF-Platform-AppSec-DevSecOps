# csrf-missing-token-lab-v1

Exemplo mínimo de **superfície CSRF**: uma operação que altera estado aceita input **sem** token anti-CSRF, **sem** validação de `Origin` / `Referer` e **sem** outro binding forte ao contexto do utilizador.

## Uso

- Leitura de apoio ao desafio [`web-monolith-05`](../../challenges/web-monolith-05/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeStateChange.js` — padrão intencionalmente fraco para discussão em laboratório.
