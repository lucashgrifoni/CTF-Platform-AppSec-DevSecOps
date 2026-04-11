# SAST config: evitar noise, focar high

Objetivo: afinar **config** de **SAST** no CI para **evitar** **noise** (falsos positivos documentados, excludes justificados) e **focar** acção em findings **high** (e críticos) com gate reproduzível.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/sast-gate-no-high-block-lab-v1/` (cenário de leitura; evidência e política de **SAST** continuam neste `starter/`).

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- **Config** revisada (baseline, regras, severidades) com teste de regressão no pipeline.
