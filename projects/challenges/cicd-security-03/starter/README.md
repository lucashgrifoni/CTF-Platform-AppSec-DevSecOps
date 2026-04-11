# Dependency scanning gate (educacional)

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/dependency-scan-gate-always-pass-lab-v1/` (cenário de leitura; critérios de **gate** continuam a ser documentados aqui).

Challenge focado em critérios de gate de segurança para **dependency** scan no CI.

## Objetivo

- Avaliar risco de findings de dependency scan.
- Definir threshold proporcional para bloqueio de pipeline.
- Registrar exceções com rastreabilidade.

## Evidência esperada

- Explicação de risco por severidade/CVE.
- Regra de gate clara (quando bloquear e quando permitir com justificativa).
- Proposta de hardening para reduzir bypass manual.
