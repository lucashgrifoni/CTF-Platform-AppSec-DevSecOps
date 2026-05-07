# Estado actual — AppSec & DevSecOps CTF Platform

> Snapshot informal do projecto para colaboradores externos. Para detalhe formal ver [`CHANGELOG.md`](./CHANGELOG.md), [`docs/ROADMAP.md`](./docs/ROADMAP.md) e [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

**Repo:** https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps
**Branch principal:** `main`
**Última release:** **v3.1.2** (2026-05-05)
**Licença:** MIT
**Âmbito:** plataforma educacional **defensiva**, **lab-only**, **local-first**. Não é SaaS nem ferramenta ofensiva.

## Stack

- Node **≥ 22**, TypeScript strict, monorepo via npm workspaces (`shared/`, `platform/`, `scoring/`, `cli/`, `ui/`)
- Express + Zod, Vitest, Playwright (E2E), Prettier
- Frontend adicional em `gitpage/` (Vite + React, Three.js)

## O que está implementado e estável

- **Catálogo:** 10 projectos × 12 desafios = **120 desafios `published`** ([`projects/catalog/master-challenge-matrix.json`](./projects/catalog/master-challenge-matrix.json))
- **Lab targets:** cobertura **100%** (120/120 ligados via `labTargetProjectId`)
- **CLI (`ctf-cli`):** bootstrap, doctor, profile, catalog, challenge start/validate/submit/reset, submission init/validate/validate-full, workshop, leaderboard, completions (bash/zsh/fish), i18n EN/PT (default EN), `--verbose`, `chalk` com `NO_COLOR` honrado
- **UI localhost:** dashboard, catálogo, leaderboard, workshop em `http://127.0.0.1:3000`. Endpoints POST protegidos por token (`APPSEC_CTF_UI_TOKEN`)
- **Validação em camadas:** estrutural → desafio → políticas (`policyPackIds[]` em 36 desafios) → lab-tests executáveis isolados (processo filho, timeout, env limpo)
- **Scoring + leaderboard:** local, JSON, com breakdown (base + bónus + deduções) visível no `submit`
- **Workshop mode:** tracks por projecto, sequencial, com checkpoints

## Qualidade & CI

- **Gates:** `validate-catalog → quality:check → typecheck → vitest → format:check → playwright e2e` (`npm run ci:full`)
- **Testes:** 97 root + 43 gitpage + 9 E2E Playwright
- **Segurança em CI** ([`.github/workflows/security-ci-cd.yml`](./.github/workflows/security-ci-cd.yml)): Semgrep, Snyk Code, CodeQL, Snyk Open Source, Trivy (vuln/misconfig/secret), Gitleaks, Dependency Review, actionlint, `npm audit --audit-level=low`
- **CTF-aware:** scanners excluem por desenho `projects/challenges/**`, `projects/lab-targets/**`, `templates/**` (vulnerabilidades intencionais). Plataforma real continua sob análise estrita
- `npm audit` em **0 vulnerabilidades** root + gitpage desde v3.1.1

## Trabalho recente (resumo)

- **v3.1.2** — fix do path do `starter/` em validators dos 120 desafios + UX/i18n CLI (breakdown de score no `submit`, `workshop next` sem argumento, `catalog show` enriquecido, fallback `/api/*` 404 estruturado)
- **v3.1.1** — restauro dos gates de segurança CTF-aware, bump `postcss`, code-splitting da hero scene 3D
- **v3.1.0** — OSS scaffolding, error boundaries CLI, i18n EN/PT, completions, `submit --dry-run`, depreciação com versão de remoção (v4.0.0)

## Próximos passos (backlog sem data — `docs/ROADMAP.md`)

- Novas categorias de desafios: cloud-native (AWS/GCP/Azure misconfigs), LLM/AI red-team (prompt injection, model abuse), secure-by-default frameworks
- Modo multi-player / leaderboard partilhado em tempo real (WebSocket/SSE)
- Export de relatórios de progresso (PDF/HTML)
- Evolução visual do dashboard (radar/bar charts, timeline, dark mode consistente)
- Formalização da publicação OSS

## Quickstart

```bash
git clone https://github.com/lucashgrifoni/CTF-Platform-AppSec-DevSecOps.git
cd CTF-Platform-AppSec-DevSecOps
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Nome"
npm run ctf -- doctor          # 14/14 checks devem passar
npm run ctf -- catalog list
npm run ui                      # http://127.0.0.1:3000
```

Detalhe completo em [`QUICKSTART.md`](./QUICKSTART.md) e [`docs/`](./docs/) (`ARCHITECTURE.md`, `CLI_GUIDE.md`, `UI_GUIDE.md`, `ROADMAP.md`).

## Notas operacionais

- Idioma: docs/CHANGELOG em **PT-PT**, CLI default **EN** (mudar com `CTF_LANG=pt`)
- Estado opcional vai para `~/.appsec-ctf` (override via `APPSEC_CTF_HOME`)
- Cores desligadas automaticamente em pipes/CI ou com `NO_COLOR=1`
- **Inconsistência conhecida:** `package.json` ainda em `"version": "3.1.1"` apesar da tag/changelog `v3.1.2` — alinhar num próximo bump

## Onde colaborar

- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — fluxo de contribuição
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — backlog priorizado
- [`SECURITY.md`](./SECURITY.md) — política de divulgação e âmbito CTF-aware
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
