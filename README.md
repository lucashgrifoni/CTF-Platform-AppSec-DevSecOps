# AppSec & DevSecOps CTF Platform (lab-only)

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

## Estrutura do repositório

```
docs/           Documentação do produto e governança
templates/      Modelos para challenges, findings, policies, testes, etc.
projects/       Catálogo (`catalog/`) e pacotes de desafio (`challenges/`)
platform/       Core, validation-runtime, leaderboard-store
scoring/        Motor de pontuação (consome ValidationReport)
shared/         Contratos (schemas/tipos)
cli/            Interface linha de comando (operacionalmente completa)
ui/             Interface web localhost-only
scripts/        Automação local
tests/          Testes de integração / smoke (além de testes por pacote)
examples/       Exemplos mínimos para extensão
local-data/     Placeholder opcional; estado real padrão em ~/.appsec-ctf
.github/        Workflows de qualidade
```

## Comandos comuns

```bash
npm install
npm run ctf -- bootstrap
npm run ctf -- profile-set-name "Seu Nome"
npm run ctf -- list
npm run ui
npm run typecheck
npm run test
npm run validate-catalog
```

## Estado implementado hoje

Monorepo funcional: bootstrap, catálogo em `projects/catalog/`, um desafio exemplo em `projects/challenges/`, validação lab-only, scoring local, leaderboard JSON, CLI e UI. Itens futuros estão descritos no [docs/ROADMAP.md](docs/ROADMAP.md) sem serem apresentados como concluídos.
