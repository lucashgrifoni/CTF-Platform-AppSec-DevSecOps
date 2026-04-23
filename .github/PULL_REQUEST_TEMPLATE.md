<!--
Obrigado por contribuir para a AppSec & DevSecOps CTF Platform.

Antes de abrir: confirme que leu CONTRIBUTING.md, CODE_OF_CONDUCT.md e SECURITY.md.
Para vulnerabilidades, NÃO abra um PR público — siga as instruções em SECURITY.md.
-->

## Sumário

<!-- 1–3 frases sobre o que este PR faz e porquê. -->

## Tipo de mudança

- [ ] Bug fix (sem quebrar contratos públicos)
- [ ] Nova funcionalidade (sem quebrar contratos públicos)
- [ ] Breaking change (requer entrada em CHANGELOG + migração documentada)
- [ ] Refactor interno (sem impacto externo observável)
- [ ] Documentação / conteúdo de desafio
- [ ] Infra / CI / release

## Áreas afetadas

<!-- Marque as áreas relevantes. -->

- [ ] CLI (`cli/ctf-cli/`)
- [ ] UI localhost (`ui/localhost-ui/`)
- [ ] Core / serviços (`platform/core/`)
- [ ] Catálogo / desafios (`projects/`)
- [ ] Policy packs (`policies/`)
- [ ] Contratos (`shared/contracts/`)
- [ ] CI/CD (`.github/workflows/`)
- [ ] Documentação (`docs/`)
- [ ] Outro:

## Validação executada

<!-- Marque apenas o que foi efetivamente executado neste PR. -->

- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run format:check`
- [ ] `npm run validate-catalog`
- [ ] `npm run quality:check`
- [ ] Smoke manual do fluxo afetado
- [ ] Testes E2E (Playwright) — quando aplicável

## Impacto em contratos públicos

<!-- Marque "não aplicável" se o PR não toca em contratos públicos. -->

- [ ] Nenhum contrato público alterado
- [ ] Schema de desafio / validation report alterado — migração documentada
- [ ] Rotas / payloads da UI API alterados — documentados em `docs/UI_GUIDE.md`
- [ ] Flags / comandos da CLI alterados — documentados em `docs/CLI_GUIDE.md`

## Segurança

- [ ] Sem introdução de novos segredos, credenciais ou tokens no código
- [ ] Revi se há risco de path traversal, injection, SSRF, deserialização insegura
- [ ] Validei entradas em *boundaries* (CLI args, HTTP payloads, JSON do utilizador)
- [ ] Não degradei nenhum guard-rail existente (localhost-only, export path, sandbox)

## Checklist final

- [ ] Atualizei `CHANGELOG.md` com entrada sob `## [Unreleased]` quando aplicável
- [ ] Atualizei documentação relevante em `docs/`
- [ ] Mensagens de commit seguem a convenção do repositório
- [ ] PR está focado num único tema — sem *drive-by refactors* não solicitados

## Notas adicionais

<!-- Contexto, links para issues, decisões arquitectónicas, trade-offs. -->
