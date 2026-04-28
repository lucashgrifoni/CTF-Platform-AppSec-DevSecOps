# Roadmap (incremental)

Itens **não reclamados** como concluídos até estarem no código e testados.

**Limites V6 vs temas médio/longo prazo:** [`ROADMAP_THEME_BOUNDARIES.md`](./ROADMAP_THEME_BOUNDARIES.md) — lab-target slices **não** substituem políticas no manifest, sandbox OS, workshop avançado nem CY3-003 sem critérios.

**Release actual:** **v3.1.0** — OSS scaffolding, CLI help, README badges, CI hardening (Snyk opcional), 97 testes root + 43 testes gitpage, E2E Playwright (9 testes) verde.

**Próximo planeamento:** backlog abaixo (pós v3.1.0) + estabilização contínua.

## Backlog de melhorias (pós v3.1.0)

Itens identificados mas sem data de release comprometida. Retomar quando houver capacidade ou necessidade.

- [ ] **Novas categorias de desafios** — expandir além dos 10 projetos actuais com temas emergentes: cloud-native security (AWS/GCP/Azure misconfigs), LLM/AI red-team (prompt injection, model abuse, data exfiltration via LLM), secure-by-default frameworks. Considerar um novo ciclo de lab targets (CY7+).
- [ ] **Modo multi-player / leaderboard compartilhado** — suporte a sessões de equipa com leaderboard em tempo real (WebSocket ou SSE na UI localhost) e exportação de rankings. Requer design de identidade e sincronização de estado.
- [ ] **Export de relatórios de progresso (PDF/HTML)** — gerar relatório personalizado por utilizador com desafios concluídos, pontuação, categorias dominadas e falhas frequentes. Útil para workshops e certificações internas.
- [ ] **Melhorias na UI localhost** — evolução do dashboard visual: gráficos de progresso por categoria (radar/bar chart), timeline de actividade, filtros por dificuldade e severidade, dark mode consistente.
- [ ] **Publicação OSS formal** — preparar repositório para release público: README orientado a contribuidores, CONTRIBUTING.md, CODE_OF_CONDUCT.md, issue templates, licença explícita, remoção de referências internas. Usar `/oss-publication-readiness` + `/repository-governance-enforcer`.

## Curto prazo

- [x] Cobertura E2E dos `published` no loop `start -> validate -> validate-full -> score -> submit` com projeções (`leaderboard`/`dashboard`).
- [x] Pipeline de validação **documentado de forma unificada**: ordem real de submissão (estrutural → desafio → políticas → testes executáveis) + ordem dos gates `ci:check` — ver `docs/ARCHITECTURE.md` § Validação (Ciclo 4 / CY4-005).
- [x] Geração assistida de `EvidenceBundle` na CLI alinhada a `shared/contracts` — `ctf submission init` + `generateEvidenceBundleTemplate` (`EvidenceBundleSchema.parse`); documentado em `docs/CLI_GUIDE.md` e [QUICKSTART.md](../QUICKSTART.md) (Ciclo 4 / CY4-006).
- [x] `npm run validate-catalog`: existência de pastas `projects/challenges/<id>` por id na matriz (Ciclo 4 / CY4-003; `scripts/challengePackageDirs.ts` + testes).
- [x] `npm run validate-catalog`: validação Zod de `projects/challenges/<id>/challenge.json` com `ChallengeManifestInputSchema` + check `id` vs pasta (`scripts/challengeManifestGate.ts`; Ciclo 4 / CY4-008). O `quality-check` mantém checagens adicionais (matrix vs ficheiro, starter, validator).
- [x] Read-model de dashboard (agregação de `progress.json` + `lastValidation` + submissões) — implementado em `dashboardApplication` / `dashboardBuilders`; documentado em `docs/DASHBOARD_GUIDE.md` e `docs/ARCHITECTURE.md` (Ciclo 4 / CY4-007).

## Médio prazo

- [x] Primeira onda: **lab targets** em `projects/lab-targets/` com ligação explícita (`labTargetProjectId`) — cobertura 100% ligada em v3.0.0 (listagem em [`../projects/lab-targets/README.md`](../projects/lab-targets/README.md)).
- [x] Expandir lab targets a mais desafios / categorias (incremental) — 120/120 concluídos em v3.0.0 (CY6-004 → CY6-118).
- [x] Políticas executáveis referenciadas no manifest — campo `policyPackIds[]` em `challenge.json` + verificação em `validate-catalog`; 36 desafios (iac-security, cicd-security, k8s-container) referenciados (v3.0.1).
- [x] Suporte a testes executáveis isolados (sandbox documentado por SO) — `isolated: true` em `runChallengeLabTests`; processo filho com timeout, env limpo e stdin fechado; documentado em `docs/LAB_TESTS.md` (v3.0.1).

## Longo prazo (visão de produto)

- [x] Escala completa: 10 projetos, 120 desafios, distribuições de dificuldade e severidade conforme [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json).
- [x] Modo workshop avançado (checkpoints) sem fork da lógica do core — `WorkshopProjectSession`, comandos `ctf workshop start/next/project-status`, API `/api/workshop/project/*`; documentado em `docs/WORKSHOP_GUIDE.md` (v3.0.1).

## Execução incremental de conteúdo

- [x] Evolução de conteúdo por ondas documentada neste roadmap (tracker legado removido na higienização v1.0.0).
- [x] Wave 1 de conteúdo (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) concluída com promoção controlada para `published`.
- [x] Wave 2 de conteúdo (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) concluída com promoção controlada para `published`.

## Estável hoje

- Bootstrap, catálogo 10x12 (120/120 publicados), validação em camadas, scoring, leaderboard JSON, CLI, UI localhost, suíte de testes e `ci:check`.
- `policyPackIds[]` nos manifests de 36 desafios (iac-security, cicd-security, k8s-container) com verificação automática em `validate-catalog`.
- Sandbox de lab-tests isolado (`isolated: true` no runner), com processo filho, timeout e ambiente limpo.
- Workshop sequencial por projecto: `ctf workshop start/next/project-status` + API `/api/workshop/project/*`.
