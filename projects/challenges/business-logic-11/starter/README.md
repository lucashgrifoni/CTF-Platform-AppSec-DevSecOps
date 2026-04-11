# Admin actions: dual control e logging

Objetivo: reduzir risco de **admin** **actions** críticas com **dual** **control** (maker-checker ou aprovação independente) e **logging** de auditoria imutável, correlacionável e revisto.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/admin-privileged-no-dual-approve-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Inventário de operações privilegiadas e modelo de aprovação em dois passos.
- Política de **logging** (quem, o quê, quando, antes/depois) e retenção.
- Testes ou checks que impedem efeito imediato sem trilho de auditoria e sem **control** de segundo factor humano quando aplicável.
