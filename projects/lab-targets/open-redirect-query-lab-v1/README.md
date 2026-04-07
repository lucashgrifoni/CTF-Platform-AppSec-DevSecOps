# open-redirect-query-lab-v1

Exemplo mínimo de **open redirect**: o destino do redireccionamento é copiado **directamente** de um parâmetro (ex.: `next`, `returnUrl`) **sem** allowlist de hosts, verificação de esquema nem canonicalização.

Este módulo **não** envia respostas HTTP; apenas calcula o alvo para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`web-monolith-08`](../../challenges/web-monolith-08/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeRedirectTarget.js` — padrão intencionalmente fraco para discussão em laboratório.
