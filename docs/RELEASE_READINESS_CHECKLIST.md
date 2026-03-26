# Release Readiness Checklist

Use esta checklist antes de marcar uma release local do projeto.

## Qualidade de engenharia

- [x] `npm run ci:check` passou (matrix + quality + typecheck + tests + format)
- [x] Sem falhas críticas abertas de lint/diagnósticos relevantes
- [x] Sem divergência conhecida entre matrix e challenge packages

## Arquitetura e consistência

- [x] Mudanças respeitam limites entre `platform/core`, `cli` e `ui`
- [x] Contratos atualizados quando necessário (`shared/contracts`)
- [x] CLI e UI refletem comportamento real do core

## Catálogo e desafios

- [x] `projects/catalog/master-challenge-matrix.json` é a fonte atual e válida
- [x] Challenges `published` têm package mínimo funcional e consistente
- [x] Matriz de catálogo sem `draft` pendente (120/120 `published` no ciclo atual)

## Documentação

- [x] Guias impactados foram atualizados (`docs/*`)
- [x] Mudanças visíveis constam no `CHANGELOG.md`
- [x] `CONTRIBUTING.md` permanece alinhado com o workflow real

## Segurança educacional

- [x] Conteúdo permanece lab-only e defensivo
- [x] Sem segredos reais em exemplos/fixtures
- [x] Mensagens de erro são acionáveis e não incentivam uso indevido
