# Guia da UI

## Âmbito

- Servidor em `ui/localhost-ui/src/server.ts`.
- Escuta **127.0.0.1** e porta `PORT` (default `3000`).
- Assets estáticos em `ui/localhost-ui/src/public/`.
- Roteamento local no browser por hash (`#/...`) para facilitar startup sem bundler.

## Design system (tokens e componentes)

- **Documentação:** `docs/UI_LOCALHOST_DESIGN_SYSTEM.md` (cores da paleta oficial, espaçamento, padrões de botão/cartão/alerts).
- **Implementação:** `ui/localhost-ui/src/public/styles.css` — custom properties em `:root` e classes reutilizáveis; sem framework CSS adicional.

## Testes E2E (Playwright)

- **Comando:** `npm run test:e2e` — sobe a UI em `127.0.0.1:3100` (via `webServer` do Playwright) e executa `e2e/ui-localhost.spec.ts`.
- **Instalação do Chromium (uma vez por máquina/CI):** `npm run test:e2e:install`.
- **Modo UI interactivo:** `npm run test:e2e:ui`.
- **CORS:** o servidor aceita `Origin` correspondente à porta efectiva (`PORT`); necessário para o browser falar com a API na mesma origem em portas ≠ 3000.
- **Validação / relatório:** `docs/UI_REFINEMENT_VALIDATION.md`.

## Princípio

Cada acção da UI deve mapear para a **mesma** camada de aplicação que a CLI (`@appsec/platform-core`), sem lógica de validação ou pontuação duplicada no cliente.

## Modularização incremental (estado atual)

- `ui/localhost-ui/src/public/apiClient.js` concentra chamadas HTTP e token de mutação local.
- `ui/localhost-ui/src/public/router.js` concentra parse/validação de rota hash (`#/...`).
- `ui/localhost-ui/src/public/formWiring.js` concentra HTML e event handlers de filtros do catálogo e do formulário de submissão (`createFormWiring` → `appsecFormWiring`).
- `ui/localhost-ui/src/public/workshopWiring.js` concentra handlers de start/validate/export do workshop (`createWorkshopWiring` → `appsecWorkshopWiring`).
- `ui/localhost-ui/src/public/views.js` concentra views extraídas por domínio (atual: `home`, `health`, `projects`, `challenges`, `challenge details`, `dashboard`, `leaderboard`, `workshop`).
- `ui/localhost-ui/src/public/app.js` permanece como orquestrador de rotas/renderização e wiring (workshop actions, tabs, título).
- Objetivo: reduzir acoplamento sem alterar comportamento público da UI.
- QoL / acessibilidade leve (skip link, foco visível, `aria-busy` / `aria-current`, título por rota): ver `docs/PA018_UI_QOL_ACCESSIBILITY.md`.

## Views da v1

- Home / Overview
- Projects Catalog
- Challenge Catalog
- Challenge Details
- Submission Validation Result
- Progress Dashboard
- Local Leaderboard
- Workshop Overview
- System Health / Setup Status

## Filtros suportados no catálogo de challenges

- `project`
- `severity`
- `difficulty`
- `tag` (technical profile tags; pode repetir)
- `status`

## API local (camada fina)

Consulte `ui/localhost-ui/src/server.ts` para lista actual. Endpoints principais:

- `GET /api/overview`
- `GET /api/catalog/projects`
- `GET /api/catalog/challenges`
- `GET /api/challenges/:challengeId`
- `GET /api/progress`
- `GET /api/dashboard`
- `GET /api/dashboard/cohort`
- `GET /api/leaderboard`
- `GET /api/workshop`
- `GET /api/workshop/status`
- `GET /api/workshop/:challengeId`
- `POST /api/workshop/export`
- `POST /api/workshop/:challengeId/start`
- `POST /api/workshop/:challengeId/validate`
- `POST /api/submission/validate`
- `POST /api/submission/score`
- `GET /api/system/health`

### Nota de contrato para leaderboard

- `GET /api/leaderboard` devolve o **read-model canônico de leitura** (`LeaderboardView` derivado).
- `GET /api/overview` usa contagens rápidas para resumo; não substitui o contrato canônico de ranking.
- Decisão formal: `docs/DECISIONS.md` (ADR-010).

## Startup local

```bash
npm run ui
```

Abra `http://127.0.0.1:3000`.

## Segurança operacional

- Não exponha a UI à Internet pública.
- O bind é explícito em loopback (`127.0.0.1`) para evitar exposição acidental.
- Endpoints mutáveis (`POST`) aceitam hardening opcional com `APPSEC_CTF_UI_TOKEN`; quando definido, o cliente deve enviar `x-appsec-ui-token`.
- O frontend envia automaticamente `x-appsec-ui-token` se `localStorage.appsecUiToken` existir.
- Em ambientes partilhados, pare o processo após o laboratório.

## Notas cross-platform

- Funciona em Linux/macOS/Windows com Node 18+.
- Caminhos com espaços são suportados porque a UI usa APIs Node/Express e não comandos shell para lógica de domínio.
- Quando precisar de caminhos locais (ex.: validação de bundle), use caminho absoluto para reduzir ambiguidades entre shells.
