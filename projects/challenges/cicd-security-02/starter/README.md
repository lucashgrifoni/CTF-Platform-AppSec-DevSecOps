# CI/CD: secrets leakage + permissions hardening (Fix-it)

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/ci-workflow-secret-echo-lab-v1/` (anti-padrões em JS; o exercício continua no `starter/.github/workflows/ci.yml`).

## Cenário (lab-only, educativo)

Este repositório simula um workflow de GitHub Actions com dois problemas comuns:

- **Permissões excessivas** (ex.: `permissions: write-all`)
- **Possível vazamento de secrets em logs** (ex.: interpolar `secrets.*` em `echo`)

## Componentes afetados

- `.github/workflows/ci.yml`

## O que revisar

- Bloco `permissions` (deve ser least privilege)
- Passos que fazem `echo`/logging de variáveis sensíveis

## O que você deve fazer

1. Remover `permissions: write-all` e reduzir permissões (ex.: `contents: read`)
2. Remover qualquer `echo`/logging que exponha `secrets.*`

## Critérios de aceitação

- Workflow não contém `write-all` nem `contents: write`
- Workflow não contém `secrets.` em comandos de echo/log

