# Roadmap (incremental)

Itens **não reclamados** como concluídos até estarem no código e testados.

## Curto prazo

- [ ] Pipeline de validação unificado: estrutural → políticas → desafio → testes declarados (onde aplicável).
- [ ] Geração assistida de `EvidenceBundle` na CLI alinhada a `shared/contracts`.
- [ ] `npm run validate-catalog` evoluído: existência de pastas `projects/challenges/<id>`, schema Zod opcional.
- [ ] Read-model de dashboard (agregação de `progress.json` + últimas validações).

## Médio prazo

- [ ] Preencher **projetos vulneráveis** sob `projects/` (código alvo) e ligar desafios ao código correspondente.
- [ ] Políticas executáveis referenciadas no manifest.
- [ ] Suporte a testes executáveis isolados (sandbox documentado por SO).

## Longo prazo (visão de produto)

- [ ] Escala completa: 10 projetos, 120 desafios, distribuições de dificuldade e severidade conforme [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md).
- [ ] Modo workshop avançado (checkpoints) sem fork da lógica do core — apenas orquestração UX.

## Estável hoje

- Bootstrap, catálogo, um desafio fix-it, validação estática, scoring, leaderboard JSON, CLI, UI localhost, testes unitários em `scoring/engine` e `platform/validation-runtime`.
