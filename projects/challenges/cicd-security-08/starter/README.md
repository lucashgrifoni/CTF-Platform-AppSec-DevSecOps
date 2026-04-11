# OIDC e tokens de curta duração

Objetivo: substituir segredos de longa duração no CI por **OIDC** (workload identity) e **tokens** de **curta** **duração**, com validação de emissor, **audience** e âmbito mínimo.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/oidc-workflow-static-secret-lab-v1/` (cenário de leitura; evidência e desenho de **OIDC** continuam neste `starter/`).

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- Como demonstrar que o pipeline só obtém credenciais efémeras (sem PAT de conta de serviço de longa duração no repo).
