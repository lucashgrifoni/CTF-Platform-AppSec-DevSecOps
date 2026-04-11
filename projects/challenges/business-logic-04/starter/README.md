# Limits: per-user quotas e burst

Objetivo: definir **limits** justos **per user**, com **quotas** claras e política de **burst** (ex.: token bucket ou leaky bucket) verificada no servidor.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/per-user-quota-burst-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Cenário de abuso (quota bypass ou **burst** excessivo) e impacto.
- **Per user** quotas com janela e métricas no servidor (sem confiar no cliente para a janela).
- Proposta de remediação e teste de regressão.
