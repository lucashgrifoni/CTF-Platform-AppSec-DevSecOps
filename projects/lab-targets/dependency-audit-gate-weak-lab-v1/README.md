# dependency-audit-gate-weak-lab-v1

Exemplo mínimo de **triagem fraca** em cadeia de fornecimento: uma função de decisão **rebaixa ou ignora** severidades que deveriam bloquear o pipeline até haver patch validado.

Este módulo **não** executa `npm audit` nem modifica dependências reais; apenas modela o anti-pattern para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`web-monolith-12`](../../challenges/web-monolith-12/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/weakAuditPolicy.js` — padrão intencionalmente fraco para discussão em laboratório.
