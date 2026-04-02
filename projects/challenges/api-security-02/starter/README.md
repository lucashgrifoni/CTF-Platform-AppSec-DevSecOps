# Mass assignment / schema validation

Challenge focado em proteger APIs contra escrita de campos inesperados.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/mass-assignment-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Objetivo

- Reconhecer risco de mass assignment.
- Aplicar validação de schema com allowlist.
- Garantir deny-by-default para propriedades não autorizadas.

## Evidência esperada

- Explicação do vetor (payload com campos extras).
- Remediação server-side por schema.
- Estratégia de hardening com testes de contrato da API.
