# Release Readiness Checklist

Use esta checklist antes de marcar uma release local do projeto.

## Qualidade de engenharia

- [ ] `npm run ci:check` passou (matrix + quality + typecheck + tests + format)
- [ ] Sem falhas críticas abertas de lint/diagnósticos relevantes
- [ ] Sem divergência conhecida entre matrix e challenge packages

## Arquitetura e consistência

- [ ] Mudanças respeitam limites entre `platform/core`, `cli` e `ui`
- [ ] Contratos atualizados quando necessário (`shared/contracts`)
- [ ] CLI e UI refletem comportamento real do core

## Catálogo e desafios

- [ ] `projects/catalog/master-challenge-matrix.json` é a fonte atual e válida
- [ ] Challenges `published` têm package mínimo funcional e consistente
- [ ] Challenges `draft` estão explicitamente scaffolded/planned

## Documentação

- [ ] Guias impactados foram atualizados (`docs/*`)
- [ ] Mudanças visíveis constam no `CHANGELOG.md`
- [ ] `CONTRIBUTING.md` permanece alinhado com o workflow real

## Segurança educacional

- [ ] Conteúdo permanece lab-only e defensivo
- [ ] Sem segredos reais em exemplos/fixtures
- [ ] Mensagens de erro são acionáveis e não incentivam uso indevido
