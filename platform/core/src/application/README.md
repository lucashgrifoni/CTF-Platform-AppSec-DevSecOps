# Application (`platform/core/src/application`)

Orquestração dos casos de uso: bootstrap, catálogo, workspaces, validação, evidence, leaderboard.

- **`index.ts`**: reexporta a implementação em `services/` até refactors por arquivo (ex.: `bootstrapLab.ts`, `validateChallenge.ts`).

Interfaces (`cli/`, `ui/`) devem depender apenas desta API (ou do barrel `platform/core/src/index.ts`), não de detalhes de infraestrutura.
