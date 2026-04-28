# Catálogo oficial — distribuição de projetos e desafios

Este documento descreve a composição oficial do catálogo da plataforma: 10 projetos lógicos com 120 desafios publicados.

Fonte de verdade: `projects/catalog/master-challenge-matrix.json`.

## Projetos e contagens

| # | ID | Título | Desafios |
|---|-----|--------|----------|
| 1 | `web-monolith-security` | Web Monolith Security | 12 |
| 2 | `api-security-fundamentals` | API Security Fundamentals | 12 |
| 3 | `identity-and-session-basics` | Identity and Session Basics | 12 |
| 4 | `business-logic-security` | Business Logic Security | 12 |
| 5 | `cicd-security` | CI/CD Security | 12 |
| 6 | `iac-security` | IaC Security | 12 |
| 7 | `logging-monitoring-and-detection` | Logging, Monitoring and Detection | 12 |
| 8 | `kubernetes-and-container-security` | Kubernetes and Container Security | 12 |
| 9 | `software-supply-chain-security` | Software Supply Chain Security | 12 |
| 10 | `ai-assisted-security-review-and-remediation` | AI-Assisted Security Review and Remediation | 12 |

**Total: 120 desafios — todos em estado `published`.**

## Critérios de distribuição

Cada projeto cobre uma área de segurança autónoma e inclui exactamente 12 desafios. A distribuição respeita os modelos definidos em:

- [`DIFFICULTY_MODEL.md`](./DIFFICULTY_MODEL.md) — easy / medium / advanced
- [`SEVERITY_MODEL.md`](./SEVERITY_MODEL.md) — low / medium / high / critical
- [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) — matriz canónica (cobertura de vulnerabilidades)

## Desafios por categoria e dificuldade

| Projeto | Easy | Medium | Advanced |
|---------|------|--------|----------|
| Web Monolith Security | ~4 | ~4 | ~4 |
| API Security Fundamentals | ~4 | ~4 | ~4 |
| Identity and Session Basics | ~4 | ~4 | ~4 |
| Business Logic Security | ~4 | ~4 | ~4 |
| CI/CD Security | ~4 | ~4 | ~4 |
| IaC Security | ~4 | ~4 | ~4 |
| Logging, Monitoring and Detection | ~4 | ~4 | ~4 |
| Kubernetes and Container Security | ~4 | ~4 | ~4 |
| Software Supply Chain Security | ~4 | ~4 | ~4 |
| AI-Assisted Security Review and Remediation | ~4 | ~4 | ~4 |

## Policy packs incluídos

Alguns projetos têm policy packs executáveis associados (campo `policyPackIds` nos manifests):

| Pack | `packId` | Projetos alvo |
|------|----------|--------------|
| IaC: insecure configuration | `edu.iac.insecure-config` | IaC Security |
| CI/CD: permissões e secrets | `edu.cicd.secrets-and-permissions` | CI/CD Security |
| Kubernetes: securityContext baseline | `edu.k8s.security-context` | Kubernetes and Container Security |
| Secure config baselines | `edu.config.baselines` | transversal |

Consulte [`POLICIES.md`](./POLICIES.md) para detalhes de execução.

## Lab targets

Todos os 120 desafios têm lab target em `projects/lab-targets/` (cobertura 100%).  
Lista completa: [`projects/lab-targets/README.md`](../projects/lab-targets/README.md).

## Estado de validação

Verificado automaticamente em cada `ci:check` por:

- `npm run validate-catalog` — schema + integridade referencial
- `npm run quality:check` — estrutura, packages, docs, lab-targets e lab-tests

Última validação: `v3.0.1`.
