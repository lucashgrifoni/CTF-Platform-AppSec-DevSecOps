# Roadmap (incremental)

Itens **não reclamados** como concluídos até estarem no código e testados.

**Limites V6 vs temas médio/longo prazo:** [`ROADMAP_THEME_BOUNDARIES.md`](./ROADMAP_THEME_BOUNDARIES.md) — lab-target slices **não** substituem políticas no manifest, sandbox OS, workshop avançado nem CY3-003 sem critérios.

**Alvo de release (planeamento):** **v3.0.0** — higiene **H1** antes de **CY6-004** — [`V3_TRANSITION_REPORT.md`](./V3_TRANSITION_REPORT.md).

## Curto prazo

- [x] Cobertura E2E dos `published` no loop `start -> validate -> validate-full -> score -> submit` com projeções (`leaderboard`/`dashboard`).
- [x] Pipeline de validação **documentado de forma unificada**: ordem real de submissão (estrutural → desafio → políticas → testes executáveis) + ordem dos gates `ci:check` — ver `docs/ARCHITECTURE.md` § Validação (Ciclo 4 / CY4-005).
- [x] Geração assistida de `EvidenceBundle` na CLI alinhada a `shared/contracts` — `ctf submission init` + `generateEvidenceBundleTemplate` (`EvidenceBundleSchema.parse`); documentado em `docs/CLI_GUIDE.md` e [QUICKSTART.md](../QUICKSTART.md) (Ciclo 4 / CY4-006).
- [x] `npm run validate-catalog`: existência de pastas `projects/challenges/<id>` por id na matriz (Ciclo 4 / CY4-003; `scripts/challengePackageDirs.ts` + testes).
- [x] `npm run validate-catalog`: validação Zod de `projects/challenges/<id>/challenge.json` com `ChallengeManifestInputSchema` + check `id` vs pasta (`scripts/challengeManifestGate.ts`; Ciclo 4 / CY4-008). O `quality-check` mantém checagens adicionais (matrix vs ficheiro, starter, validator).
- [x] Read-model de dashboard (agregação de `progress.json` + `lastValidation` + submissões) — implementado em `dashboardApplication` / `dashboardBuilders`; documentado em `docs/DASHBOARD_GUIDE.md` e `docs/ARCHITECTURE.md` (Ciclo 4 / CY4-007).

## Médio prazo

- [x] Primeira onda: **lab targets** em `projects/lab-targets/` com ligação explícita (`labTargetProjectId`) — ver [`V5_CLOSURE_REPORT.md`](./V5_CLOSURE_REPORT.md) e [`V5_LINKING_STRATEGY.md`](./V5_LINKING_STRATEGY.md).
- [ ] Expandir lab targets a mais desafios / categorias (incremental).
- [ ] Políticas executáveis referenciadas no manifest.
- [ ] Suporte a testes executáveis isolados (sandbox documentado por SO).

## Longo prazo (visão de produto)

- [x] Escala completa: 10 projetos, 120 desafios, distribuições de dificuldade e severidade conforme [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md).
- [ ] Modo workshop avançado (checkpoints) sem fork da lógica do core — apenas orquestração UX.

## Execução incremental de conteúdo

- [x] Evolução de conteúdo por ondas documentada neste roadmap (tracker legado removido na higienização v1.0.0).
- [x] Wave 1 de conteúdo (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) concluída com promoção controlada para `published`.
- [x] Wave 2 de conteúdo (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) concluída com promoção controlada para `published`.

## Estável hoje

- Bootstrap, catálogo 10x12 (120/120 publicados), validação em camadas, scoring, leaderboard JSON, CLI, UI localhost, suíte de testes e `ci:check`.
