# Domain (`platform/core/src/domain`)

**Pure** layer: types and functions without `fs`, HTTP or processes.

- **`workshop.ts`**: workshop steps and nominal string validation.

Rules: nothing here imports `infrastructure/` or `cli/` / `ui/`. Future evolution: evidence invariants, policies expressed as data + a pure interpreter.
