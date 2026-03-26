# Kubernetes: securityContext baseline (Fix-it)

## Cenário (lab-only, educativo)

Um manifest Kubernetes de Deployment foi criado sem um `securityContext` mínimo.

## Componente afetado

- `deployment.yaml`

## O que revisar

- `securityContext` do container (ou pod)
- `runAsNonRoot`, `allowPrivilegeEscalation`, `privileged`

## O que você deve fazer

Adicione um baseline seguro no YAML:

- `runAsNonRoot: true`
- `allowPrivilegeEscalation: false`
- `privileged: false`

## Critérios de aceitação

- O YAML contém as flags acima (baseline educativo)

