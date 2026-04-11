# Pipeline permissions: least privilege

Objetivo: aplicar **least** **privilege** na **pipeline** de CI/CD: **permissions** explícitas e mínimas por job, evitando tokens ou scopes largos “por conveniência”.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/workflow-token-overprivileged-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Inventário de jobs e **permissions** reais vs necessárias.
- Política de `GITHUB_TOKEN` (read-only por defeito quando possível) e PATs com scope mínimo.
- Teste ou revisão que falha quando novos scopes **privilege** são adicionados sem justificação.
