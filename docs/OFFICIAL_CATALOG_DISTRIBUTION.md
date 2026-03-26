# Catálogo oficial (fundação)

## Princípios

- **Source of truth**: `projects/catalog/master-challenge-matrix.json`
- **Sem implementação “fake”**: challenges com `status="draft"` são **scaffolded** (starter + validator placeholder) apenas para permitir iniciar o workspace e manter o fluxo local.
- **Startável a partir de qualquer challenge**: o bootstrap garante um package mínimo em `projects/challenges/<challengeId>/`.
- **Learning paths sugeridos**: podem ser comunicados via docs/track workshop, mas **não** impõem ordem; o catálogo não codifica pré-requisitos.

## Conjunto oficial de projetos (10)

Cada projeto tem **12 slots** \(\(10 \times 12 = 120\)\) no master matrix:

1. Web Monolith Security
2. API Security Fundamentals
3. Identity and Session Basics
4. Business Logic Security
5. CI/CD Security
6. IaC Security
7. Logging, Monitoring and Detection
8. Kubernetes and Container Security
9. Software Supply Chain Security
10. AI-Assisted Security Review and Remediation

## Distribuição (difficulty/severity)

Nesta fundação, a distribuição é **intencionalmente uniforme por projeto** (para facilitar workshops e planeamento):

- **Difficulty por projeto (12)**: 5× `easy`, 4× `medium`, 3× `advanced`
- **Severity por projeto (12)**: 2× `low`, 4× `medium`, 4× `high`, 2× `critical`

> Nota: a implementação real de cada challenge pode ajustar `severity/difficulty`, mas essa alteração deve ser feita **no master matrix** e acompanhada por testes de integridade.

## Tags técnicas oficiais (exemplos)

Os manifests usam `technicalTags[]` para filtros de catálogo e learning paths, incluindo (não-exaustivo):

- AppSec, DevSecOps, Product Security, Security Champion, Platform Security, Secure Coding
- API Security, CI/CD, IaC, Kubernetes, Supply Chain, Identity, Observability, AI Governance

## Status: implemented vs scaffolded vs planned

- **Implemented**: `status="published"` e package real em `projects/challenges/<id>/`
- **Scaffolded/Planned**: `status="draft"` e package mínimo gerado/garantido no bootstrap
- **Deprecated**: `status="deprecated"` (mantém histórico, não recomendado)

