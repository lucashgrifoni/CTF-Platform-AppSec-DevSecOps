# Roadmap (incremental)

Itens **não reclamados** como concluídos até estarem no código e testados.

## Curto prazo

- [x] Cobertura E2E dos `published` no loop `start -> validate -> validate-full -> score -> submit` com projeções (`leaderboard`/`dashboard`).
- [ ] Pipeline de validação unificado: estrutural → políticas → desafio → testes declarados (onde aplicável).
- [ ] Geração assistida de `EvidenceBundle` na CLI alinhada a `shared/contracts`.
- [ ] `npm run validate-catalog` evoluído: existência de pastas `projects/challenges/<id>`, schema Zod opcional.
- [ ] Read-model de dashboard (agregação de `progress.json` + últimas validações).

## Médio prazo

- [ ] Preencher **projetos vulneráveis** sob `projects/` (código alvo) e ligar desafios ao código correspondente.
- [ ] Políticas executáveis referenciadas no manifest.
- [ ] Suporte a testes executáveis isolados (sandbox documentado por SO).

## Longo prazo (visão de produto)

- [x] Escala completa: 10 projetos, 120 desafios, distribuições de dificuldade e severidade conforme [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md).
- [ ] Modo workshop avançado (checkpoints) sem fork da lógica do core — apenas orquestração UX.

## Execução incremental de conteúdo

- [x] Tracker de evolução criado em `docs/PRODUCT_EVOLUTION_EXECUTION_TRACKER.md`.
- [x] Wave 1 de conteúdo (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) concluída com promoção controlada para `published`.
- [x] Wave 2 de conteúdo (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) concluída com promoção controlada para `published`.

## Estável hoje

- Bootstrap, catálogo 10x12 (120/120 publicados), validação em camadas, scoring, leaderboard JSON, CLI, UI localhost, suíte de testes e `ci:check`.
