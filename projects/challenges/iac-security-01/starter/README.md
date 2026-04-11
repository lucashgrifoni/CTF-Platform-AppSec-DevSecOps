# S3/public bucket: bloquear acesso público

Objetivo: **bloquear** **acesso** **público** (**blico**) a dados em object storage (ex.: **bucket** estilo S3): políticas, ACLs e controlos de conta que impeçam leitura/escrita anónima.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/s3-bucket-public-access-weak-lab-v1/` (cenário de leitura; evidência e IaC continuam neste `starter/`).

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- Como auditar que **public** access blocks (ou equivalente) estão activos e que nenhuma policy concede `Principal: *` indevidamente.
