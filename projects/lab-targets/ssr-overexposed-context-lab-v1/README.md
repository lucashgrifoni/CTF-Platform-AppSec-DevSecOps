# ssr-overexposed-context-lab-v1

Exemplo mínimo de **excesso de dados no contexto SSR**: a view recebe o **objecto de domínio completo** (ex.: registo de utilizador) em vez de um DTO mínimo com campos explicitamente seguros para apresentação.

Este módulo **não** invoca motor de templates; apenas constrói o objecto de contexto para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`web-monolith-11`](../../challenges/web-monolith-11/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/overexposedSsrContext.js` — padrão intencionalmente fraco para discussão em laboratório.
