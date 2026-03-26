# Arquitetura (monorepo)

Plataforma **lab-only**, **local-first**, **CLI obrigatória**, **UI complementar em localhost**. Este documento alinha-se à **estrutura real** do repositório.

## Topologia do repositório

| Área | Conteúdo |
|------|-----------|
| `docs/` | Documentação de produto, modelos, guias. |
| `templates/` | Esqueletos para novos artefatos (challenge, policy, test, …). |
| `projects/catalog/` | `master-challenge-matrix.json` validado. |
| `projects/challenges/` | Pacotes versionados por `challengeId`. |
| `shared/contracts/` | Schemas Zod e tipos partilhados (`@appsec/contracts`). |
| `platform/core/` | Orquestração: bootstrap, perfil, workspaces, integração validação ↔ estado (`@appsec/platform-core`). |
| `platform/validation-runtime/` | Execução de validadores declarados pelo pacote (`@appsec/validation-runtime`). |
| `platform/leaderboard-store/` | Persistência do leaderboard local (`@appsec/leaderboard-store`). |
| `scoring/engine/` | Pontuação a partir de `ValidationReport` (`@appsec/scoring-engine`). |
| `cli/` | Interface linha de comando. |
| `ui/` | Servidor HTTP em **127.0.0.1** + assets. |
| `scripts/` | Ferramentas locais (ex.: `validate-catalog.mjs`). |
| `tests/` | Testes que atravessam módulos (além de `*.test.ts` nos pacotes). |
| `examples/` | Exemplos mínimos para extensões. |
| `local-data/` | Documentação de estado opcional no repo; estado padrão do participante **fora** do git. |

## Clean Architecture (camadas)

- **Domínio (puro):** `platform/core/src/domain` — invariantes sem IO (o legado `domain/policyPack.ts` foi removido na remediação).
- **Aplicação:** `platform/core/src/application` + `services/` — casos de uso; a CLI e a UI chamam esta API.
- **Infraestrutura:** `platform/core/src/infrastructure`, runners e stores em `platform/*`.
- **Interfaces:** `cli/`, `ui/` — sem regras de negócio duplicadas.

**Dependências:** `cli` / `ui` → `platform/core` → `shared/contracts`, `platform/validation-runtime`, `scoring/engine`, `platform/leaderboard-store`. Ver [MODULE_BOUNDARIES.md](./MODULE_BOUNDARIES.md).

## Validação (pipeline conceptual)

1. **Estrutural:** integridade do catálogo e paths (scripts + bootstrap).
2. **Específica do desafio:** módulo em `projects/challenges/<id>/validator/`.
3. **Políticas:** packs executáveis em `policies/packs/*` (fonte operacional atual).
4. **Testes executáveis lab-only:** execução local via `platform/lab-tests-runtime` e `projects/challenges/<id>/lab-tests/run.js` (quando presente).

O **scoring** consome apenas o **ValidationReport** (e metadados do manifest), não re-implementa validadores.

## Localhost-only

A UI escuta em **127.0.0.1**. Não há requisito de exposição pública. Ver [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md) e [UI_GUIDE.md](./UI_GUIDE.md).

## Documentação histórica

[01-foundation/DELIVERABLE-1-ARCHITECTURE.md](./01-foundation/DELIVERABLE-1-ARCHITECTURE.md) descreve a primeira iteração; este ficheiro substitui path `packages/` / `apps/` / `data/`.

## Dívida arquitetural conhecida

- `appsecCtfPlatform.ts` ainda concentra responsabilidades amplas; a decomposição em slices segue no backlog.
- A base segue funcional e testada, mas "estrita" Clean Architecture ainda está em evolução incremental.
