# Domain (`platform/core/src/domain`)

Camada **pura**: tipos e funções sem `fs`, HTTP ou processos.

- **`workshop.ts`**: passos do workshop e validação nominal de strings.

Regras: nada aqui importa `infrastructure/` ou `cli/` / `ui/`. Evolução futura: invariantes de evidence, políticas expressas como dados + interpretador puro.
