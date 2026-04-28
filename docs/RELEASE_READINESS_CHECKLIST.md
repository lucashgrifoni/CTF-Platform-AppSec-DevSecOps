# Release readiness checklist

Checklist a verificar antes de cada release (tag + GitHub Release).

## Gates automáticos (obrigatórios)

- [ ] `npm run validate-catalog` passa sem erros
- [ ] `npm run quality:check` passa sem erros
- [ ] `npm run typecheck` passa sem erros
- [ ] `npm run test` — 97 testes em 27 ficheiros passam (0 falhas)
- [ ] `npm run format:check` passa sem erros
- [ ] `npm run ci:check` completo passa (equivale a todos os itens acima em sequência)
- [ ] `npm run test:e2e` — 9 testes Playwright passam (ou `npm run ci:full` para ci:check + e2e)
- [ ] `gitpage/`: `npm run test` (43 testes) + `npm run build:gh` passam sem erros

## Conteúdo e catálogo

- [ ] 120 desafios em estado `published` no catálogo
- [ ] `master-challenge-matrix.json` atualizado (`generatedAt`, `version`)
- [ ] `policyPackIds` corretos nos 36 desafios afetados (iac-security, cicd-security, k8s-container)
- [ ] Lab targets 100% linkados (`labTargetProjectId` em todos os challenge.json)

## Documentação

- [ ] `CHANGELOG.md` atualizado com a nova versão e itens relevantes
- [ ] `README.md` reflete o estado atual
- [ ] `docs/ROADMAP.md` com itens concluídos marcados `[x]`
- [ ] `docs/OFFICIAL_CATALOG_DISTRIBUTION.md` lista todos os 10 projectos
- [ ] Docs afetados por mudanças de comportamento actualizados

## Segurança e higiene

- [ ] Sem secrets ou credenciais no código ou histórico
- [ ] Sem ficheiros `.cursor`, `.env`, logs ou artefactos locais commitados
- [ ] Dependências vulneráveis críticas resolvidas (verificar `npm audit` raiz e `gitpage/`)
- [ ] Workflows CI/CD corretos (github-ci-cd, security-ci-cd, deploy-github-pages — este último
      constrói `gitpage/` com `build:gh` e publica `gitpage/dist`)
- [ ] Contrato de Node coerente: `engines.node >= 22` em `package.json` raiz e `gitpage/`,
      badge README, `NODE_VERSION: "22"` nos workflows e `doctor` com mínimo 22

## Git

- [ ] Branch `main` actualizado e limpo
- [ ] Tag semântica criada (ex.: `v3.1.1`)
- [ ] GitHub Release criado com notas de versão
- [ ] `CHANGELOG.md` tem entrada para a versão tagada

## Após release

- [ ] CI/CD verde no GitHub Actions
- [ ] GitHub Pages publicado (se aplicável)
- [ ] Versão em `package.json` raiz actualizada
