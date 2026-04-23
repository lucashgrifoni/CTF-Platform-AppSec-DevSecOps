# AppSec & DevSecOps CTF Platform (lab-only)

[![CI/CD](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/github-ci-cd.yml)
[![Security](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml/badge.svg?branch=main)](https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops/actions/workflows/security-ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%E2%89%A522-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Challenges](https://img.shields.io/badge/challenges-120-blue)](./projects/catalog/master-challenge-matrix.json)
[![Lab-only](https://img.shields.io/badge/scope-lab--only-orange)](./SECURITY.md)

Plataforma educacional **defensiva**, **local-first**, com **CLI obrigatória** e **UI em localhost**. Não é ferramenta de exploração ofensiva contra sistemas reais.

## Início rápido

Veja [QUICKSTART.md](./QUICKSTART.md).

## Documentação

| Recurso | Link |
|--------|------|
| Visão geral do CTF | [docs/CTF_OVERVIEW.md](docs/CTF_OVERVIEW.md) |
| Arquitetura | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Roadmap | [docs/ROADMAP.md](docs/ROADMAP.md) |
| Índice `docs/` | [docs/README.md](docs/README.md) |
| Contribuir | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| Segurança | [SECURITY.md](./SECURITY.md) |
| Código de conduta | [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) |
| Changelog | [CHANGELOG.md](./CHANGELOG.md) |
| Licença | [LICENSE](./LICENSE) (MIT) |
| Lançamento / versão | [docs/RELEASE_VERSIONING.md](docs/RELEASE_VERSIONING.md) |

## Estrutura do repositório

```
docs/           Documentação do produto e governança
templates/      Modelos para challenges, findings, policies e testes
projects/       Catálogo (`catalog/`) e pacotes de desafio (`challenges/`)
platform/       Core, validation-runtime, leaderboard-store
scoring/        Motor de pontuação (consome ValidationReport)
shared/         Contratos TypeScript (schemas/tipos)
cli/            Interface de linha de comando
ui/             Interface web localhost-only
scripts/        Automação e validação local
policies/       Policy packs (IaC, CI/CD, Kubernetes, config)
local-data/     Estado local opcional; padrão em ~/.appsec-ctf
.github/        Workflows de CI/CD
```

## Comandos comuns

```bash
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Seu Nome"
npm run ctf -- catalog list
npm run ui
npm run typecheck
npm run test
npm run validate-catalog
```

Idioma da CLI: por omissão **inglês**. Para Português Europeu use `CTF_LANG=pt npm run ctf -- catalog list`.
Cores desligadas automaticamente em pipes/CI ou com `NO_COLOR=1`.

## Estado implementado hoje

Monorepo funcional **local-first / lab-only**: bootstrap, catálogo em `projects/catalog/master-challenge-matrix.json` com **10** projectos lógicos e **120** desafios em estado **`published`** (pacotes em `projects/challenges/<id>/`), validação em camadas, scoring local, leaderboard e dashboard, CLI e UI **localhost**. Não é produto enterprise nem SaaS.

**Lab targets (opcional):** **cento e vinte** desafios têm código de referência adicional em `projects/lab-targets/` ligado por `labTargetProjectId` — cobertura **100%** (lista em [projects/lab-targets/README.md](projects/lab-targets/README.md)).

Itens futuros estão no [docs/ROADMAP.md](docs/ROADMAP.md) sem serem apresentados como concluídos.
