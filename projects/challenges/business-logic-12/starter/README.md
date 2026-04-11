# Negative testing: abuse cases pack

Objetivo: tratar **abuse** **cases** como cidadãos de primeira classe no **pack** de testes — **negative** **testing** automatizado (e não só documentado) para falhas esperadas, limites e fluxos maliciosos.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/abuse-case-pack-happy-only-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Lista de **cases** de abuso mapeados a testes que devem falhar ou rejeitar.
- Critérios mínimos de cobertura (ex.: pelo menos N **negative** paths por módulo crítico).
- Integração na CI: o **pack** não pode passar só com happy path.
