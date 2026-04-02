# Contribuir

Obrigado por considerar contribuir. Este projeto é **lab-only** e **defensivo**; contribuições devem respeitar [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md) e [SECURITY.md](./SECURITY.md).

## Antes de começar

1. Leia [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) e [docs/MODULE_BOUNDARIES.md](docs/MODULE_BOUNDARIES.md).
2. Use [docs/MAINTAINER_GUIDE.md](docs/MAINTAINER_GUIDE.md) para adicionar desafios ou alterar o catálogo.
3. Consulte [docs/CROSS_PLATFORM_CONTRIBUTOR_CHECKLIST.md](docs/CROSS_PLATFORM_CONTRIBUTOR_CHECKLIST.md) para fluxo operacional em Windows/Linux/macOS.
4. Execute `npm run ci:check` antes de abrir PR.

## Fluxo sugerido

1. Fork / branch a partir do estado atual do repositório.
2. Alterações pequenas e focadas (uma capacidade ou um desafio por PR, quando possível).
3. Atualize [CHANGELOG.md](./CHANGELOG.md) para mudanças visíveis ao utilizador ou mantenedor.
4. Documentação: se mudar fluxo CLI/UI/catálogo, atualize os guias em `docs/` correspondentes.

## Guardrails automáticos (obrigatório em PR)

- `npm run validate-catalog` — integridade da matriz (`checkMasterMatrixIntegrity`), pastas `projects/challenges/<id>` e `challenge.json` por package (Zod `ChallengeManifestInputSchema`)
- `npm run quality:check` — valida estrutura de projeto, limites arquiteturais básicos, consistência matrix/packages/docs
- `npm run typecheck` — contrato de tipos
- `npm run test` — regressão funcional
- `npm run format:check` — consistência de formatação
- `npm run test:e2e` — E2E da UI localhost (Playwright; requer `npm run test:e2e:install` na primeira vez). O CI executa estes testes no job `e2e-ui-localhost` (não faz parte de `ci:check` local para manter o ciclo rápido).

Atalho recomendado: `npm run ci:check`

## Regras para evolução segura

- Source of truth do catálogo: `projects/catalog/master-challenge-matrix.json`
- `challenge.json` de cada package deve refletir o manifest correspondente no matrix.
- Evite acoplamento de `platform/core` com `ui`/`cli`.
- Mudanças em comportamento de CLI/UI exigem atualização de docs no mesmo PR.

## Estilo de código

- TypeScript estrito onde aplicável.
- Sem segredos, URLs de produção ou instruções ofensivas em exemplos.
- Comentários só quando clarificam decisão não óbvia.

## Conduta

Veja [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
